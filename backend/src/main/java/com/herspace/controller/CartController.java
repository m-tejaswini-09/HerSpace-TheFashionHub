package com.herspace.controller;

import com.herspace.config.SecurityContextUtils;
import com.herspace.dto.CartDtos.AddCartItemRequest;
import com.herspace.dto.CartDtos.ApplyCouponRequest;
import com.herspace.dto.CartDtos.UpdateCartItemRequest;
import com.herspace.service.CartService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public Map<String, Object> getCart() {
        return cartService.getCartSummary(SecurityContextUtils.requireUserId());
    }

    @PostMapping("/items")
    public Map<String, Object> addItem(@Valid @RequestBody AddCartItemRequest req) {
        return cartService.addItem(SecurityContextUtils.requireUserId(), req);
    }

    @PutMapping("/items/{id}")
    public Map<String, Object> updateItem(@PathVariable Long id, @Valid @RequestBody UpdateCartItemRequest req) {
        return cartService.updateItemQuantity(SecurityContextUtils.requireUserId(), id, req.quantity());
    }

    @DeleteMapping("/items/{id}")
    public Map<String, Object> removeItem(@PathVariable Long id) {
        return cartService.removeItem(SecurityContextUtils.requireUserId(), id);
    }

    @PostMapping("/coupon")
    public Map<String, Object> applyCoupon(@RequestBody ApplyCouponRequest req) {
        return cartService.applyCoupon(SecurityContextUtils.requireUserId(), req != null ? req.couponCode() : null);
    }

    @DeleteMapping("/coupon")
    public Map<String, Object> removeCoupon() {
        return cartService.applyCoupon(SecurityContextUtils.requireUserId(), null);
    }
}
