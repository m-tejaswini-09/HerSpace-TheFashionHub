package com.herspace.controller;

import com.herspace.config.JsonUtils;
import com.herspace.config.SecurityContextUtils;
import com.herspace.entity.Membership;
import com.herspace.repository.MembershipRepository;
import com.herspace.repository.MembershipTransactionRepository;
import com.herspace.service.CartService;
import com.herspace.service.CouponService;
import com.herspace.service.MembershipCalculationService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/membership")
public class MembershipController {

    private final MembershipRepository membershipRepository;
    private final MembershipTransactionRepository txRepository;
    private final CartService cartService;
    private final MembershipCalculationService calcService;
    private final CouponService couponService;

    public MembershipController(
            MembershipRepository membershipRepository,
            MembershipTransactionRepository txRepository,
            CartService cartService,
            MembershipCalculationService calcService,
            CouponService couponService) {
        this.membershipRepository = membershipRepository;
        this.txRepository = txRepository;
        this.cartService = cartService;
        this.calcService = calcService;
        this.couponService = couponService;
    }

    @GetMapping
    public Map<String, Object> listTiers() {
        List<Map<String, Object>> tiers = membershipRepository.findAllByOrderByMinSpendAsc().stream().map(this::toMap).toList();
        return Map.of("tiers", tiers);
    }

    @GetMapping("/progress")
    public Map<String, Object> getProgress() {
        Long userId = SecurityContextUtils.requireUserId();
        BigDecimal spend = cartService.calculateEligibleSpend(userId);
        var tierResult = calcService.evaluateTier(spend);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("currentTier", tierResult.tier());
        out.put("discountPercent", tierResult.discountPercent());
        out.put("eligibleSpend", spend);
        out.put("remainingToNext", tierResult.remainingToNext());
        out.put("tiers", membershipRepository.findAllByOrderByMinSpendAsc().stream().map(this::toMap).toList());
        out.put("transactions", txRepository.findByUserIdOrderByCreatedAtDesc(userId));
        return out;
    }

    @GetMapping("/rewards")
    public Map<String, Object> getRewards() {
        Long userId = SecurityContextUtils.requireUserId();
        BigDecimal spend = cartService.calculateEligibleSpend(userId);
        var tierResult = calcService.evaluateTier(spend);
        return Map.of(
                "tier", tierResult.tier(),
                "discountPercent", tierResult.discountPercent(),
                "offers", couponService.listActiveOffers()
        );
    }

    private Map<String, Object> toMap(Membership m) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", m.getId());
        map.put("tier", m.getTier().name());
        map.put("displayName", m.getDisplayName());
        map.put("minSpend", m.getMinSpend());
        map.put("discountPercent", m.getDiscountPercent());
        map.put("benefits", JsonUtils.readStringList(m.getBenefits()));
        map.put("samplePerks", m.getSamplePerks());
        return map;
    }
}
