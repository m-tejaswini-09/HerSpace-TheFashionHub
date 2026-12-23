package com.herspace.service;

import com.herspace.entity.Coupon;
import com.herspace.repository.CouponRepository;
import com.herspace.repository.OrderRepository;
import com.herspace.entity.Order;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

@Service
public class CouponService {

    private final CouponRepository couponRepository;
    private final OrderRepository orderRepository;

    public CouponService(CouponRepository couponRepository, OrderRepository orderRepository) {
        this.couponRepository = couponRepository;
        this.orderRepository = orderRepository;
    }

    public record CouponEvaluation(boolean valid, String code, BigDecimal discount, boolean freeShipping, String message) {}

    public List<Map<String, Object>> listActiveOffers() {
        LocalDate today = LocalDate.now();
        return couponRepository.findByIsActiveTrueOrderByValidUntilAsc().stream()
                .filter(c -> !c.getValidUntil().isBefore(today))
                .map(this::toMap)
                .toList();
    }

    public CouponEvaluation evaluate(String rawCode, BigDecimal subtotal, Long userId, String userTier) {
        if (rawCode == null || rawCode.isBlank()) {
            return new CouponEvaluation(false, null, BigDecimal.ZERO, false, "No coupon applied.");
        }
        String code = rawCode.trim().toUpperCase();
        Coupon c = couponRepository.findByCodeIgnoreCase(code).orElse(null);
        if (c == null || !Boolean.TRUE.equals(c.getIsActive())) {
            return new CouponEvaluation(false, code, BigDecimal.ZERO, false, "Coupon code is invalid or inactive.");
        }
        LocalDate today = LocalDate.now();
        if (today.isBefore(c.getValidFrom()) || today.isAfter(c.getValidUntil())) {
            return new CouponEvaluation(false, code, BigDecimal.ZERO, false, "This coupon has expired.");
        }
        if (c.getUsageLimit() != null && c.getUsedCount() >= c.getUsageLimit()) {
            return new CouponEvaluation(false, code, BigDecimal.ZERO, false, "This coupon has reached its usage limit.");
        }
        if (subtotal.compareTo(c.getMinOrderAmount()) < 0) {
            return new CouponEvaluation(false, code, BigDecimal.ZERO, false,
                    "Minimum order value of ₹" + c.getMinOrderAmount().setScale(0, RoundingMode.HALF_UP) + " required.");
        }
        if (Boolean.TRUE.equals(c.getFirstOrderOnly()) && userId != null) {
            long priorOrders = orderRepository.countByUserIdAndOrderStatusNot(userId, Order.OrderStatus.CANCELLED);
            if (priorOrders > 0) {
                return new CouponEvaluation(false, code, BigDecimal.ZERO, false, "This coupon is valid on first orders only.");
            }
        }
        if (c.getMinTier() != null && tierRank(userTier) < tierRank(c.getMinTier().name())) {
            return new CouponEvaluation(false, code, BigDecimal.ZERO, false,
                    "Requires " + c.getMinTier().name() + " membership tier or higher.");
        }

        if (c.getDiscountType() == Coupon.DiscountType.FREE_SHIPPING) {
            return new CouponEvaluation(true, code, BigDecimal.ZERO, true, "Free delivery unlocked with " + code + "!");
        }

        BigDecimal discount;
        if (c.getDiscountType() == Coupon.DiscountType.PERCENTAGE) {
            discount = subtotal.multiply(c.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        } else {
            discount = c.getDiscountValue().setScale(2, RoundingMode.HALF_UP);
        }
        if (c.getMaxDiscountAmount() != null && discount.compareTo(c.getMaxDiscountAmount()) > 0) {
            discount = c.getMaxDiscountAmount().setScale(2, RoundingMode.HALF_UP);
        }
        if (discount.compareTo(subtotal) > 0) {
            discount = subtotal.setScale(2, RoundingMode.HALF_UP);
        }
        return new CouponEvaluation(true, code, discount, false, "Coupon " + code + " applied!");
    }

    public Map<String, Object> toMap(Coupon c) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", c.getId());
        m.put("code", c.getCode());
        m.put("title", c.getTitle());
        m.put("description", c.getDescription());
        m.put("discountType", c.getDiscountType().name());
        m.put("discountValue", c.getDiscountValue());
        m.put("minOrderAmount", c.getMinOrderAmount());
        m.put("maxDiscountAmount", c.getMaxDiscountAmount());
        m.put("minTier", c.getMinTier() != null ? c.getMinTier().name() : null);
        m.put("firstOrderOnly", Boolean.TRUE.equals(c.getFirstOrderOnly()));
        m.put("validFrom", c.getValidFrom());
        m.put("validUntil", c.getValidUntil());
        m.put("usageLimit", c.getUsageLimit());
        m.put("usedCount", c.getUsedCount());
        m.put("isActive", Boolean.TRUE.equals(c.getIsActive()));
        return m;
    }

    private int tierRank(String tier) {
        if (tier == null) return 0;
        return switch (tier.toUpperCase()) {
            case "PLATINUM" -> 3;
            case "GOLD" -> 2;
            default -> 1;
        };
    }
}
