package com.herspace.service;

import com.herspace.config.JsonUtils;
import com.herspace.dto.AdminDtos.*;
import com.herspace.dto.OrderDtos.OrderStatusUpdateRequest;
import com.herspace.entity.*;
import com.herspace.exception.ConflictException;
import com.herspace.exception.ResourceNotFoundException;
import com.herspace.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final ProductImageRepository imageRepository;
    private final InventoryRepository inventoryRepository;
    private final OrderRepository orderRepository;
    private final CouponRepository couponRepository;
    private final MembershipRepository membershipRepository;
    private final ProductReviewRepository reviewRepository;
    private final CommunityPostRepository communityPostRepository;
    private final CatalogService catalogService;
    private final CouponService couponService;
    private final OrderService orderService;
    private final ReviewService reviewService;
    private final CartService cartService;
    private final MembershipCalculationService membershipCalcService;

    public AdminService(
            UserRepository userRepository,
            ProductRepository productRepository,
            ProductImageRepository imageRepository,
            InventoryRepository inventoryRepository,
            OrderRepository orderRepository,
            CouponRepository couponRepository,
            MembershipRepository membershipRepository,
            ProductReviewRepository reviewRepository,
            CommunityPostRepository communityPostRepository,
            CatalogService catalogService,
            CouponService couponService,
            OrderService orderService,
            ReviewService reviewService,
            CartService cartService,
            MembershipCalculationService membershipCalcService) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.imageRepository = imageRepository;
        this.inventoryRepository = inventoryRepository;
        this.orderRepository = orderRepository;
        this.couponRepository = couponRepository;
        this.membershipRepository = membershipRepository;
        this.reviewRepository = reviewRepository;
        this.communityPostRepository = communityPostRepository;
        this.catalogService = catalogService;
        this.couponService = couponService;
        this.orderService = orderService;
        this.reviewService = reviewService;
        this.cartService = cartService;
        this.membershipCalcService = membershipCalcService;
    }

    public Map<String, Object> getAnalytics() {
        List<Order> allOrders = orderRepository.findAllByOrderByCreatedAtDesc();
        BigDecimal totalSales = allOrders.stream()
                .filter(o -> o.getOrderStatus() != Order.OrderStatus.CANCELLED && o.getOrderStatus() != Order.OrderStatus.RETURNED)
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long totalProducts = productRepository.count();
        long totalCustomers = userRepository.countByRole(User.Role.CUSTOMER);
        long lowStockCount = inventoryRepository.findAll().stream()
                .filter(i -> i.getStockQuantity() <= i.getLowStockThreshold())
                .count();

        Map<String, Long> ordersByStatus = new LinkedHashMap<>();
        for (Order.OrderStatus st : Order.OrderStatus.values()) {
            ordersByStatus.put(st.name(), allOrders.stream().filter(o -> o.getOrderStatus() == st).count());
        }

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("totalSales", totalSales);
        out.put("totalOrders", allOrders.size());
        out.put("totalProducts", totalProducts);
        out.put("totalCustomers", totalCustomers);
        out.put("lowStockCount", lowStockCount);
        out.put("ordersByStatus", ordersByStatus);
        out.put("recentOrders", allOrders.stream().limit(8).map(orderService::toOrderMap).toList());
        return out;
    }

    @Transactional
    public Map<String, Object> createProduct(AdminProductRequest req) {
        if (productRepository.existsBySkuIgnoreCase(req.sku())) {
            throw new ConflictException("A product with SKU " + req.sku() + " already exists.");
        }
        Product p = new Product();
        applyProductFields(p, req);
        p.setSlug(toSlug(req.name()) + "-" + req.sku().toLowerCase());
        Product saved = productRepository.save(p);

        Inventory inv = new Inventory();
        inv.setProductId(saved.getId());
        inv.setStockQuantity(req.stockQuantity() == null ? 0 : req.stockQuantity());
        inv.setLowStockThreshold(req.lowStockThreshold() == null ? 10 : req.lowStockThreshold());
        inventoryRepository.save(inv);

        if (req.imageUrl() != null && !req.imageUrl().isBlank()) {
            ProductImage img = new ProductImage();
            img.setProductId(saved.getId());
            img.setImageUrl(req.imageUrl().trim());
            img.setAltText(saved.getName());
            img.setIsPrimary(true);
            img.setSortOrder(0);
            imageRepository.save(img);
        }
        return Map.of("product", catalogService.enrichProduct(saved));
    }

    @Transactional
    public Map<String, Object> updateProduct(Long productId, AdminProductRequest req) {
        Product p = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        applyProductFields(p, req);
        Product saved = productRepository.save(p);

        if (req.stockQuantity() != null || req.lowStockThreshold() != null) {
            Inventory inv = inventoryRepository.findByProductId(saved.getId()).orElseGet(() -> {
                Inventory i = new Inventory();
                i.setProductId(saved.getId());
                return i;
            });
            if (req.stockQuantity() != null) inv.setStockQuantity(req.stockQuantity());
            if (req.lowStockThreshold() != null) inv.setLowStockThreshold(req.lowStockThreshold());
            inventoryRepository.save(inv);
        }
        return Map.of("product", catalogService.enrichProduct(saved));
    }

    @Transactional
    public Map<String, Object> updateInventory(Long productId, InventoryUpdateRequest req) {
        productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        Inventory inv = inventoryRepository.findByProductId(productId).orElseGet(() -> {
            Inventory i = new Inventory();
            i.setProductId(productId);
            return i;
        });
        inv.setStockQuantity(req.stockQuantity());
        if (req.lowStockThreshold() != null) {
            inv.setLowStockThreshold(req.lowStockThreshold());
        }
        Inventory saved = inventoryRepository.save(inv);
        return Map.of("inventory", Map.of(
                "productId", saved.getProductId(),
                "stockQuantity", saved.getStockQuantity(),
                "lowStockThreshold", saved.getLowStockThreshold()
        ));
    }

    @Transactional
    public Map<String, Object> deleteProduct(Long productId) {
        Product p = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        p.setIsActive(false);
        productRepository.save(p);
        return Map.of("ok", true);
    }

    public List<Map<String, Object>> listAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(orderService::toOrderMap)
                .toList();
    }

    @Transactional
    public Map<String, Object> updateOrderStatus(Long orderId, OrderStatusUpdateRequest req) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));
        try {
            order.setOrderStatus(Order.OrderStatus.valueOf(req.status().trim().toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid order status: " + req.status());
        }
        if (req.trackingNumber() != null && !req.trackingNumber().isBlank()) {
            order.setTrackingNumber(req.trackingNumber().trim());
        }
        return Map.of("order", orderService.toOrderMap(orderRepository.save(order)));
    }

    public List<Map<String, Object>> listUsers() {
        return userRepository.findAllByOrderByCreatedAtDesc().stream().map(u -> {
            BigDecimal spend = cartService.calculateEligibleSpend(u.getId());
            var tier = membershipCalcService.evaluateTier(spend);
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", u.getId());
            m.put("email", u.getEmail());
            m.put("fullName", u.getFullName());
            m.put("phone", u.getPhone());
            m.put("role", u.getRole().name());
            m.put("isActive", Boolean.TRUE.equals(u.getIsActive()));
            m.put("eligibleSpend", spend);
            m.put("membershipTier", tier.tier());
            m.put("createdAt", u.getCreatedAt());
            return m;
        }).toList();
    }

    public List<Map<String, Object>> listCoupons() {
        return couponRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(couponService::toMap).toList();
    }

    @Transactional
    public Map<String, Object> createCoupon(AdminCouponRequest req) {
        if (couponRepository.existsByCodeIgnoreCase(req.code())) {
            throw new ConflictException("Coupon code already exists.");
        }
        Coupon c = new Coupon();
        applyCouponFields(c, req);
        return Map.of("coupon", couponService.toMap(couponRepository.save(c)));
    }

    @Transactional
    public Map<String, Object> updateCoupon(Long id, AdminCouponRequest req) {
        Coupon c = couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found."));
        applyCouponFields(c, req);
        return Map.of("coupon", couponService.toMap(couponRepository.save(c)));
    }

    public List<Map<String, Object>> listMemberships() {
        return membershipRepository.findAllByOrderByMinSpendAsc().stream().map(m -> {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", m.getId());
            map.put("tier", m.getTier().name());
            map.put("displayName", m.getDisplayName());
            map.put("minSpend", m.getMinSpend());
            map.put("discountPercent", m.getDiscountPercent());
            map.put("benefits", JsonUtils.readStringList(m.getBenefits()));
            map.put("samplePerks", m.getSamplePerks());
            return map;
        }).toList();
    }

    @Transactional
    public Map<String, Object> updateMembership(String tierName, AdminMembershipRequest req) {
        Membership.Tier tier = Membership.Tier.valueOf(tierName.trim().toUpperCase());
        Membership m = membershipRepository.findByTier(tier)
                .orElseThrow(() -> new ResourceNotFoundException("Membership tier not found."));
        if (req.displayName() != null) m.setDisplayName(req.displayName().trim());
        if (req.minSpend() != null) m.setMinSpend(req.minSpend());
        if (req.discountPercent() != null) m.setDiscountPercent(req.discountPercent());
        if (req.benefits() != null) m.setBenefits(JsonUtils.toJson(req.benefits()));
        if (req.samplePerks() != null) m.setSamplePerks(req.samplePerks().trim());
        membershipRepository.save(m);
        return Map.of("memberships", listMemberships());
    }

    public Map<String, Object> getModerationQueue() {
        return Map.of(
                "reviews", reviewRepository.findAllByOrderByCreatedAtDesc(),
                "communityPosts", communityPostRepository.findAllByOrderByCreatedAtDesc()
        );
    }

    @Transactional
    public Map<String, Object> moderateReview(Long id, String status) {
        ProductReview r = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found."));
        r.setStatus(ProductReview.Status.valueOf(status.trim().toUpperCase()));
        reviewRepository.save(r);
        productRepository.findById(r.getProductId()).ifPresent(reviewService::recomputeProductRating);
        return Map.of("ok", true);
    }

    @Transactional
    public Map<String, Object> moderateCommunityPost(Long id, String status) {
        CommunityPost p = communityPostRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Community post not found."));
        p.setStatus(CommunityPost.Status.valueOf(status.trim().toUpperCase()));
        communityPostRepository.save(p);
        return Map.of("ok", true);
    }

    private void applyProductFields(Product p, AdminProductRequest req) {
        p.setSku(req.sku().trim().toUpperCase());
        p.setName(req.name().trim());
        p.setBrandId(req.brandId());
        p.setCategoryId(req.categoryId());
        p.setSubcategory(req.subcategory().trim());
        p.setPrice(req.price());
        p.setOriginalPrice(req.originalPrice().max(req.price()));
        p.setDescription(req.description().trim());
        p.setIngredients(req.ingredients());
        p.setHowToUse(req.howToUse());
        if (req.benefits() != null) p.setBenefits(JsonUtils.toJson(req.benefits()));
        if (req.variants() != null) p.setVariants(JsonUtils.toJson(req.variants()));
        if (req.skinTypes() != null) p.setSkinTypes(JsonUtils.toJson(req.skinTypes()));
        if (req.hairTypes() != null) p.setHairTypes(JsonUtils.toJson(req.hairTypes()));
        if (req.occasions() != null) p.setOccasions(JsonUtils.toJson(req.occasions()));
        if (req.tags() != null) p.setTags(JsonUtils.toJson(req.tags()));
        if (req.isTrending() != null) p.setIsTrending(req.isTrending());
        if (req.isBestseller() != null) p.setIsBestseller(req.isBestseller());
        if (req.isNewArrival() != null) p.setIsNewArrival(req.isNewArrival());
        if (req.isAiRecommended() != null) p.setIsAiRecommended(req.isAiRecommended());
        if (req.isActive() != null) p.setIsActive(req.isActive());
    }

    private void applyCouponFields(Coupon c, AdminCouponRequest req) {
        c.setCode(req.code().trim().toUpperCase());
        c.setTitle(req.title().trim());
        c.setDescription(req.description());
        c.setDiscountType(Coupon.DiscountType.valueOf(req.discountType().trim().toUpperCase()));
        c.setDiscountValue(req.discountValue());
        c.setMinOrderAmount(req.minOrderAmount() == null ? BigDecimal.ZERO : req.minOrderAmount());
        c.setMaxDiscountAmount(req.maxDiscountAmount());
        c.setMinTier(req.minTier() == null || req.minTier().isBlank() ? null : Coupon.TierRequirement.valueOf(req.minTier().trim().toUpperCase()));
        c.setFirstOrderOnly(Boolean.TRUE.equals(req.firstOrderOnly()));
        c.setValidFrom(req.validFrom() == null ? LocalDate.now() : req.validFrom());
        c.setValidUntil(req.validUntil() == null ? LocalDate.now().plusMonths(3) : req.validUntil());
        c.setUsageLimit(req.usageLimit());
        c.setIsActive(req.isActive() == null ? true : req.isActive());
    }

    private String toSlug(String text) {
        return text.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
    }
}
