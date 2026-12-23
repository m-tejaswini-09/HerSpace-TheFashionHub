package com.herspace.service;

import com.herspace.config.JsonUtils;
import com.herspace.dto.OrderDtos.CreateOrderRequest;
import com.herspace.dto.OrderDtos.VerifyPaymentRequest;
import com.herspace.entity.*;
import com.herspace.exception.ResourceNotFoundException;
import com.herspace.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.Year;
import java.util.*;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final InventoryRepository inventoryRepository;
    private final BrandRepository brandRepository;
    private final AddressRepository addressRepository;
    private final CouponRepository couponRepository;
    private final MembershipTransactionRepository membershipTxRepository;
    private final PaymentRepository paymentRepository;
    private final CartService cartService;
    private final UserService userService;
    private final PaymentService paymentService;

    public OrderService(
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            InventoryRepository inventoryRepository,
            BrandRepository brandRepository,
            AddressRepository addressRepository,
            CouponRepository couponRepository,
            MembershipTransactionRepository membershipTxRepository,
            PaymentRepository paymentRepository,
            CartService cartService,
            UserService userService,
            PaymentService paymentService) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.inventoryRepository = inventoryRepository;
        this.brandRepository = brandRepository;
        this.addressRepository = addressRepository;
        this.couponRepository = couponRepository;
        this.membershipTxRepository = membershipTxRepository;
        this.paymentRepository = paymentRepository;
        this.cartService = cartService;
        this.userService = userService;
        this.paymentService = paymentService;
    }

    @Transactional
    @SuppressWarnings("unchecked")
    public Map<String, Object> createOrder(Long userId, CreateOrderRequest req) {
        if (req.couponCode() != null && !req.couponCode().isBlank()) {
            cartService.applyCoupon(userId, req.couponCode());
        }

        Map<String, Object> summary = cartService.getCartSummary(userId);
        List<Map<String, Object>> cartItems = (List<Map<String, Object>>) summary.get("items");
        if (cartItems == null || cartItems.isEmpty()) {
            throw new IllegalArgumentException("Your shopping bag is empty.");
        }

        Address address = resolveAddress(userId, req.addressId());
        Order.PaymentMethod paymentMethod = parsePaymentMethod(req.paymentMethod());

        // Validate stock atomically before decrementing
        Cart cart = cartService.getOrCreateCart(userId);
        List<CartItem> dbCartItems = cartItemRepository.findByCartIdOrderByIdAsc(cart.getId());
        for (CartItem ci : dbCartItems) {
            if (ci.getVariantId() != null) {
                ProductVariant v = variantRepository.findById(ci.getVariantId()).orElse(null);
                if (v != null && v.getStockQuantity() < ci.getQuantity()) {
                    throw new IllegalArgumentException("Insufficient stock for " + v.getLabel() + ".");
                }
            } else {
                Inventory inv = inventoryRepository.findByProductId(ci.getProductId()).orElse(null);
                if (inv != null && inv.getStockQuantity() < ci.getQuantity()) {
                    throw new IllegalArgumentException("Insufficient stock for one or more items in your bag.");
                }
            }
        }

        Order order = new Order();
        order.setOrderNumber(generateOrderNumber());
        order.setUserId(userId);
        order.setShippingAddressJson(JsonUtils.toJson(userService.toAddressMap(address)));
        order.setSubtotal((BigDecimal) summary.get("subtotal"));
        order.setCouponCode((String) summary.get("couponCode"));
        order.setCouponDiscount((BigDecimal) summary.get("couponDiscount"));
        order.setMembershipDiscount((BigDecimal) summary.get("membershipDiscount"));
        order.setDeliveryCharge((BigDecimal) summary.get("deliveryCharge"));
        order.setGstRate((BigDecimal) summary.get("gstRate"));
        order.setGstAmount((BigDecimal) summary.get("gstAmount"));
        order.setIsFirstThreeOrders(Boolean.TRUE.equals(summary.get("isFirstThreeOrders")));
        order.setTotalAmount((BigDecimal) summary.get("total"));
        order.setPaymentMethod(paymentMethod);
        order.setFreeGiftNote(req.freeGiftNote() != null && !req.freeGiftNote().isBlank() ? req.freeGiftNote().trim() : null);
        order.setTrackingNumber("HS-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase());

        if (paymentMethod == Order.PaymentMethod.COD) {
            order.setOrderStatus(Order.OrderStatus.CONFIRMED);
            order.setPaymentStatus(Order.PaymentStatus.COD_PENDING);
        } else {
            order.setOrderStatus(Order.OrderStatus.PLACED);
            order.setPaymentStatus(Order.PaymentStatus.PENDING);
        }

        Order savedOrder = orderRepository.save(order);

        // Save order items and decrement stock
        for (CartItem ci : dbCartItems) {
            Product product = productRepository.findById(ci.getProductId()).orElseThrow();
            Brand brand = brandRepository.findById(product.getBrandId()).orElse(null);
            ProductVariant variant = ci.getVariantId() != null ? variantRepository.findById(ci.getVariantId()).orElse(null) : null;
            BigDecimal unitPrice = variant != null ? variant.getPrice() : product.getPrice();

            OrderItem oi = new OrderItem();
            oi.setOrderId(savedOrder.getId());
            oi.setProductId(product.getId());
            oi.setVariantId(variant != null ? variant.getId() : null);
            oi.setVariantCode(ci.getVariantCode());
            oi.setVariantSku(ci.getVariantSku());
            oi.setProductName(product.getName());
            oi.setBrandName(brand != null ? brand.getName() : "HerSpace");
            oi.setImageUrl(ci.getVariantImageUrl());
            oi.setVariantLabel(ci.getVariantLabel());
            oi.setVariantOptionsJson(ci.getVariantOptionsJson());
            oi.setVariantShadeHex(ci.getVariantShadeHex());
            oi.setUnitPrice(unitPrice);
            oi.setQuantity(ci.getQuantity());
            oi.setLineTotal(unitPrice.multiply(BigDecimal.valueOf(ci.getQuantity())));
            orderItemRepository.save(oi);

            decrementStock(ci.getProductId(), variant, ci.getQuantity());
        }

        // Track coupon usage
        if (savedOrder.getCouponCode() != null) {
            couponRepository.findByCodeIgnoreCase(savedOrder.getCouponCode()).ifPresent(c -> {
                c.setUsedCount(c.getUsedCount() + 1);
                couponRepository.save(c);
            });
        }

        // Record membership spend transaction
        MembershipTransaction tx = new MembershipTransaction();
        tx.setUserId(userId);
        tx.setOrderId(savedOrder.getId());
        tx.setTransactionType(MembershipTransaction.TransactionType.ORDER_SPEND);
        tx.setAmount(savedOrder.getTotalAmount());
        tx.setDescription("Order " + savedOrder.getOrderNumber() + " spend recorded.");
        membershipTxRepository.save(tx);

        // Initialize payment tracking row
        Payment payment = paymentService.initializePaymentRecord(savedOrder);

        // Clear cart
        cartService.clearCart(userId);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("order", toOrderMap(savedOrder));
        out.put("payment", Map.of(
                "id", payment.getId(),
                "provider", payment.getProvider(),
                "providerOrderId", payment.getProviderOrderId(),
                "status", payment.getStatus().name()
        ));
        out.put("requiresPaymentVerification", paymentMethod != Order.PaymentMethod.COD);
        return out;
    }

    public List<Map<String, Object>> listOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toOrderMap)
                .toList();
    }

    public Map<String, Object> getOrder(Long userId, Long orderId, boolean isAdmin) {
        Order order = isAdmin
                ? orderRepository.findById(orderId).orElseThrow(() -> new ResourceNotFoundException("Order not found."))
                : orderRepository.findByIdAndUserId(orderId, userId).orElseThrow(() -> new ResourceNotFoundException("Order not found."));
        return Map.of("order", toOrderMap(order));
    }

    @Transactional
    public Map<String, Object> verifyPayment(Long userId, Long orderId, VerifyPaymentRequest req) {
        Order order = orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));
        Payment payment = paymentRepository.findFirstByOrderIdOrderByCreatedAtDesc(orderId).orElse(null);

        boolean success = "SUCCESS".equalsIgnoreCase(req.outcome());
        if (success && paymentService.hasLiveGatewaySecret()) {
            boolean validSig = paymentService.verifyRazorpaySignature(
                    req.providerOrderId(), req.providerPaymentId(), req.providerSignature());
            if (!validSig) {
                throw new IllegalArgumentException("Payment signature verification failed.");
            }
        }

        if (success) {
            order.setPaymentStatus(Order.PaymentStatus.CAPTURED);
            order.setOrderStatus(Order.OrderStatus.CONFIRMED);
            if (payment != null) {
                payment.setProviderPaymentId(req.providerPaymentId());
                payment.setStatus(Payment.Status.VERIFIED);
                payment.setSignatureVerified(true);
                paymentRepository.save(payment);
            }
        } else {
            order.setPaymentStatus(Order.PaymentStatus.FAILED);
            if (payment != null) {
                payment.setStatus(Payment.Status.FAILED);
                paymentRepository.save(payment);
            }
        }
        orderRepository.save(order);
        return Map.of("order", toOrderMap(order));
    }

    @Transactional
    public Map<String, Object> requestReturnOrCancel(Long userId, Long orderId, String reason) {
        Order order = orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));

        if (order.getOrderStatus() == Order.OrderStatus.CANCELLED || order.getOrderStatus() == Order.OrderStatus.RETURNED) {
            throw new IllegalArgumentException("This order has already been cancelled or returned.");
        }

        boolean isCancellation = order.getOrderStatus() == Order.OrderStatus.PLACED
                || order.getOrderStatus() == Order.OrderStatus.CONFIRMED
                || order.getOrderStatus() == Order.OrderStatus.PACKED;

        order.setOrderStatus(isCancellation ? Order.OrderStatus.CANCELLED : Order.OrderStatus.RETURNED);
        order.setPaymentStatus(order.getPaymentStatus() == Order.PaymentStatus.CAPTURED
                ? Order.PaymentStatus.REFUNDED : order.getPaymentStatus());
        order.setReturnReason(reason.trim());
        orderRepository.save(order);

        // Restock items
        List<OrderItem> items = orderItemRepository.findByOrderIdOrderByIdAsc(order.getId());
        for (OrderItem oi : items) {
            ProductVariant v = oi.getVariantId() != null ? variantRepository.findById(oi.getVariantId()).orElse(null) : null;
            restock(oi.getProductId(), v, oi.getQuantity());
        }

        // Reverse membership spend
        MembershipTransaction reversal = new MembershipTransaction();
        reversal.setUserId(userId);
        reversal.setOrderId(order.getId());
        reversal.setTransactionType(MembershipTransaction.TransactionType.REFUND_REVERSAL);
        reversal.setAmount(order.getTotalAmount().negate());
        reversal.setDescription((isCancellation ? "Cancellation" : "Return") + " reversal for " + order.getOrderNumber());
        membershipTxRepository.save(reversal);

        return Map.of("order", toOrderMap(order));
    }

    public Map<String, Object> toOrderMap(Order o) {
        List<Map<String, Object>> itemMaps = orderItemRepository.findByOrderIdOrderByIdAsc(o.getId()).stream().map(oi -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", oi.getId());
            m.put("orderId", oi.getOrderId());
            m.put("productId", oi.getProductId());
            m.put("variantId", oi.getVariantCode() != null ? oi.getVariantCode() : (oi.getVariantId() != null ? String.valueOf(oi.getVariantId()) : null));
            m.put("variantSku", oi.getVariantSku());
            m.put("productName", oi.getProductName());
            m.put("brandName", oi.getBrandName());
            m.put("imageUrl", oi.getImageUrl());
            m.put("variantLabel", oi.getVariantLabel());
            m.put("variantOptions", JsonUtils.readStringMap(oi.getVariantOptionsJson()));
            m.put("variantShadeHex", oi.getVariantShadeHex());
            m.put("unitPrice", oi.getUnitPrice());
            m.put("quantity", oi.getQuantity());
            m.put("lineTotal", oi.getLineTotal());
            return m;
        }).toList();

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", o.getId());
        m.put("orderNumber", o.getOrderNumber());
        m.put("userId", o.getUserId());
        m.put("shippingAddress", JsonUtils.readMap(o.getShippingAddressJson()));
        m.put("subtotal", o.getSubtotal());
        m.put("couponCode", o.getCouponCode());
        m.put("couponDiscount", o.getCouponDiscount());
        m.put("membershipDiscount", o.getMembershipDiscount());
        m.put("deliveryCharge", o.getDeliveryCharge());
        m.put("gstRate", o.getGstRate());
        m.put("gstAmount", o.getGstAmount());
        m.put("isFirstThreeOrders", Boolean.TRUE.equals(o.getIsFirstThreeOrders()));
        m.put("totalAmount", o.getTotalAmount());
        m.put("orderStatus", o.getOrderStatus().name());
        m.put("paymentStatus", o.getPaymentStatus().name());
        m.put("paymentMethod", o.getPaymentMethod().name());
        m.put("trackingNumber", o.getTrackingNumber());
        m.put("freeGiftNote", o.getFreeGiftNote());
        m.put("returnReason", o.getReturnReason());
        m.put("items", itemMaps);
        m.put("createdAt", o.getCreatedAt());
        m.put("updatedAt", o.getUpdatedAt());
        return m;
    }

    private Address resolveAddress(Long userId, Long addressId) {
        if (addressId != null) {
            return addressRepository.findByIdAndUserId(addressId, userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Selected delivery address not found."));
        }
        return addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(userId).stream()
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Please add a delivery address before placing your order."));
    }

    private Order.PaymentMethod parsePaymentMethod(String method) {
        if (method == null || method.isBlank()) return Order.PaymentMethod.COD;
        try {
            return Order.PaymentMethod.valueOf(method.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Unsupported payment method: " + method);
        }
    }

    private void decrementStock(Long productId, ProductVariant variant, int qty) {
        if (variant != null) {
            int next = Math.max(0, variant.getStockQuantity() - qty);
            variant.setStockQuantity(next);
            variant.setAvailability(next > 0 ? ProductVariant.Availability.IN_STOCK : ProductVariant.Availability.OUT_OF_STOCK);
            variantRepository.save(variant);
        }
        inventoryRepository.findByProductId(productId).ifPresent(inv -> {
            inv.setStockQuantity(Math.max(0, inv.getStockQuantity() - qty));
            inventoryRepository.save(inv);
        });
    }

    private void restock(Long productId, ProductVariant variant, int qty) {
        if (variant != null) {
            int next = variant.getStockQuantity() + qty;
            variant.setStockQuantity(next);
            variant.setAvailability(ProductVariant.Availability.IN_STOCK);
            variantRepository.save(variant);
        }
        inventoryRepository.findByProductId(productId).ifPresent(inv -> {
            inv.setStockQuantity(inv.getStockQuantity() + qty);
            inventoryRepository.save(inv);
        });
    }

    private String generateOrderNumber() {
        int suffix = 100000 + Math.abs(UUID.randomUUID().hashCode() % 900000);
        return "HS-" + Year.now().getValue() + "-" + suffix;
    }
}
