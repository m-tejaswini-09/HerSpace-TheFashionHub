package com.herspace.controller;

import com.herspace.service.CouponService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/offers")
public class OfferController {

    private final CouponService couponService;

    public OfferController(CouponService couponService) {
        this.couponService = couponService;
    }

    @GetMapping
    public Map<String, Object> listOffers() {
        return Map.of("coupons", couponService.listActiveOffers());
    }
}
