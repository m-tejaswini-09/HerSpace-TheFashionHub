package com.herspace.service;

import com.herspace.config.JsonUtils;
import com.herspace.dto.CartDtos.AddCartItemRequest;
import com.herspace.entity.*;
import com.herspace.exception.ResourceNotFoundException;
import com.herspace.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final OrderRepository orderRepository;
    private final CatalogService catalogService;
    private final CouponService couponService;
    private final MembershipCalculationService membershipService;

    private final BigDecimal gstRate;
    private final BigDecimal standardDeliveryCharge;
    private final BigDecimal freeDeliveryThreshold;
    private final int firstNFreeOrders;

    public CartService(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            OrderRepository orderRepository,
            CatalogService catalogService,
            CouponService couponService,
            MembershipCalculationService membershipService,
            @Value("${herspace.pricing.gst-rate:18.00}") BigDecimal gstRate,
            @Value("${herspace.pricing.standard-delivery-charge:30.00}") BigDecimal standardDeliveryCharge,
            @Value("${herspace.pricing.free-delivery-threshold:200.00}") BigDecimal freeDeliveryThreshold,
            @Value("${herspace.pricing.first-n-free-orders:3}") int firstNFreeOrders) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.orderRepository = orderRepository;
        this.catalogService = catalogService;
        this.couponService = couponService;
        this.membershipService = membershipService;
        this.gstRate = gstRate;
        this.standardDeliveryCharge = standardDeliveryCharge;
        this.freeDeliveryThreshold = freeDeliveryThreshold;
        this.firstNFreeOrders = firstNFreeOrders;
    }

    public Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            Cart c = new Cart();
            c.setUserId(userId);
            return cartRepository.save(c);
        });
    }

    public Map<String, Object> getCartSummary(Long userId) {
        Cart cart = getOrCreateCart(userId);
        List<CartItem> rows = cartItemRepository.findByCartIdOrderByIdAsc(cart.getId());

        List<Map<String, Object>> items = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        int itemCount = 0;

        for (CartItem row : rows) {
            Product product = productRepository.findById(row.getProductId()).orElse(null);
            if (product == null || !Boolean.TRUE.equals(product.getIsActive())) continue;

            ProductVariant matchedVariant = resolveVariant(row.getProductId(), row.getVariantId(), row.getVariantCode(), row.getVariantLabel());
            BigDecimal unitPrice = matchedVariant != null ? matchedVariant.getPrice() : product.getPrice();
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(row.getQuantity())).setScale(2, RoundingMode.HALF_UP);
            subtotal = subtotal.add(lineTotal);
            itemCount += row.getQuantity();

            Map<String, Object> productMap = catalogService.enrichProduct(product);
            Map<String, Object> itemMap = new LinkedHashMap<>();
            itemMap.put("id", row.getId());
            itemMap.put("productId", row.getProductId());
            itemMap.put("variantId", row.getVariantCode() != null ? row.getVariantCode() : (row.getVariantId() != null ? String.valueOf(row.getVariantId()) : null));
            itemMap.put("variantSku", row.getVariantSku());
            itemMap.put("variantLabel", row.getVariantLabel());
            itemMap.put("variantOptions", JsonUtils.readStringMap(row.getVariantOptionsJson()));
            itemMap.put("variantImageUrl", row.getVariantImageUrl());
            itemMap.put("variantShadeHex", row.getVariantShadeHex());
            itemMap.put("unitPrice", unitPrice);
            itemMap.put("quantity", row.getQuantity());
            itemMap.put("lineTotal", lineTotal);
            itemMap.put("product", productMap);
            items.add(itemMap);
        }

        // Membership tier based on non-cancelled, non-returned orders
        BigDecimal eligibleSpend = calculateEligibleSpend(userId);
        var tierResult = membershipService.evaluateTier(eligibleSpend);
        BigDecimal membershipDiscount = subtotal.multiply(tierResult.discountPercent())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        // Coupon evaluation
        var couponEval = couponService.evaluate(cart.getCouponCode(), subtotal, userId, tierResult.tier());
        BigDecimal couponDiscount = couponEval.valid() ? couponEval.discount() : BigDecimal.ZERO;

        BigDecimal afterDiscounts = subtotal.subtract(membershipDiscount).subtract(couponDiscount).max(BigDecimal.ZERO);

        // Pricing rules: First 3 non-cancelled orders get FREE delivery AND ZERO GST.
        // Afterwards: ₹30 delivery (free above ₹200) and 18% GST.
        long priorOrders = orderRepository.countByUserIdAndOrderStatusNot(userId, Order.OrderStatus.CANCELLED);
        boolean isFirstThreeOrders = priorOrders < firstNFreeOrders;

        BigDecimal deliveryCharge;
        if (subtotal.compareTo(BigDecimal.ZERO) == 0 || isFirstThreeOrders || couponEval.freeShipping() || subtotal.compareTo(freeDeliveryThreshold) > 0) {
            deliveryCharge = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        } else {
            deliveryCharge = standardDeliveryCharge.setScale(2, RoundingMode.HALF_UP);
        }

        BigDecimal appliedGstRate = isFirstThreeOrders ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP) : gstRate.setScale(2, RoundingMode.HALF_UP);
        BigDecimal gstAmount = isFirstThreeOrders
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : afterDiscounts.multiply(gstRate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        BigDecimal total = afterDiscounts.add(deliveryCharge).add(gstAmount).setScale(2, RoundingMode.HALF_UP);

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("items", items);
        summary.put("itemCount", itemCount);
        summary.put("subtotal", subtotal.setScale(2, RoundingMode.HALF_UP));
        summary.put("couponCode", couponEval.valid() ? couponEval.code() : null);
        summary.put("couponMessage", cart.getCouponCode() != null && !cart.getCouponCode().isBlank() ? couponEval.message() : null);
        summary.put("couponDiscount", couponDiscount.setScale(2, RoundingMode.HALF_UP));
        summary.put("membershipTier", tierResult.tier());
        summary.put("membershipDiscountPercent", tierResult.discountPercent());
        summary.put("membershipDiscount", membershipDiscount.setScale(2, RoundingMode.HALF_UP));
        summary.put("deliveryCharge", deliveryCharge);
        summary.put("gstRate", appliedGstRate);
        summary.put("gstAmount", gstAmount);
        summary.put("isFirstThreeOrders", isFirstThreeOrders);
        summary.put("remainingFreeOrders", Math.max(0, firstNFreeOrders - (int) priorOrders));
        summary.put("total", total);
        summary.put("freeDeliveryThreshold", freeDeliveryThreshold);
        return summary;
    }

    @Transactional
    public Map<String, Object> addItem(Long userId, AddCartItemRequest req) {
        Cart cart = getOrCreateCart(userId);
        Product product = productRepository.findById(req.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));

        ProductVariant matchedVariant = resolveVariant(product.getId(), null, req.variantCode() != null ? req.variantCode() : req.variantId(), req.variantLabel());
        String label = (req.variantLabel() != null && !req.variantLabel().isBlank())
                ? req.variantLabel().trim()
                : (matchedVariant != null ? matchedVariant.getLabel() : "Standard");
        int addQty = req.quantity() == null || req.quantity() < 1 ? 1 : req.quantity();

        CartItem item = cartItemRepository.findByCartIdAndProductIdAndVariantLabel(cart.getId(), product.getId(), label)
                .orElseGet(() -> {
                    CartItem ci = new CartItem();
                    ci.setCartId(cart.getId());
                    ci.setProductId(product.getId());
                    ci.setVariantLabel(label);
                    ci.setQuantity(0);
                    return ci;
                });

        if (matchedVariant != null) {
            item.setVariantId(matchedVariant.getId());
            item.setVariantCode(matchedVariant.getVariantCode());
            item.setVariantSku(matchedVariant.getSku());
            item.setVariantShadeHex(matchedVariant.getShadeHex());
        } else {
            item.setVariantCode(req.variantCode() != null ? req.variantCode() : req.variantId());
            item.setVariantSku(req.variantSku());
            item.setVariantShadeHex(req.variantShadeHex());
        }
        if (req.variantOptions() != null && !req.variantOptions().isEmpty()) {
            item.setVariantOptionsJson(JsonUtils.toJson(req.variantOptions()));
        }
        if (req.variantImageUrl() != null && !req.variantImageUrl().isBlank()) {
            item.setVariantImageUrl(req.variantImageUrl().trim());
        }
        item.setQuantity(item.getQuantity() + addQty);
        cartItemRepository.save(item);
        return getCartSummary(userId);
    }

    @Transactional
    public Map<String, Object> updateItemQuantity(Long userId, Long itemId, int quantity) {
        Cart cart = getOrCreateCart(userId);
        CartItem item = cartItemRepository.findByIdAndCartId(itemId, cart.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found."));
        if (quantity <= 0) {
            cartItemRepository.delete(item);
        } else {
            item.setQuantity(quantity);
            cartItemRepository.save(item);
        }
        return getCartSummary(userId);
    }

    @Transactional
    public Map<String, Object> removeItem(Long userId, Long itemId) {
        Cart cart = getOrCreateCart(userId);
        CartItem item = cartItemRepository.findByIdAndCartId(itemId, cart.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found."));
        cartItemRepository.delete(item);
        return getCartSummary(userId);
    }

    @Transactional
    public Map<String, Object> applyCoupon(Long userId, String couponCode) {
        Cart cart = getOrCreateCart(userId);
        if (couponCode == null || couponCode.isBlank()) {
            cart.setCouponCode(null);
        } else {
            cart.setCouponCode(couponCode.trim().toUpperCase());
        }
        cartRepository.save(cart);
        return getCartSummary(userId);
    }

    @Transactional
    public void clearCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        cartItemRepository.deleteByCartId(cart.getId());
        cart.setCouponCode(null);
        cartRepository.save(cart);
    }

    public BigDecimal calculateEligibleSpend(Long userId) {
        List<Order> qualifying = orderRepository.findByUserIdAndOrderStatusNotIn(
                userId,
                List.of(Order.OrderStatus.CANCELLED, Order.OrderStatus.RETURNED)
        );
        return qualifying.stream()
                .map(Order::getTotalAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public ProductVariant resolveVariant(Long productId, Long variantNumericId, String variantCode, String label) {
        if (variantNumericId != null) {
            var opt = variantRepository.findById(variantNumericId);
            if (opt.isPresent()) return opt.get();
        }
        if (variantCode != null && !variantCode.isBlank()) {
            var opt = variantRepository.findByProductIdAndVariantCode(productId, variantCode.trim());
            if (opt.isPresent()) return opt.get();
        }
        if (label != null && !label.isBlank()) {
            return variantRepository.findByProductIdAndLabelIgnoreCase(productId, label.trim()).orElse(null);
        }
        return null;
    }
}
