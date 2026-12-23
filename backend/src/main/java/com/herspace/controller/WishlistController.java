package com.herspace.controller;

import com.herspace.config.SecurityContextUtils;
import com.herspace.dto.CartDtos.WishlistRequest;
import com.herspace.service.WishlistService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public Map<String, Object> getWishlist() {
        return wishlistService.getWishlist(SecurityContextUtils.requireUserId());
    }

    @PostMapping("/{productId}")
    public Map<String, Object> add(@PathVariable Long productId, @RequestBody(required = false) WishlistRequest req) {
        return wishlistService.addProduct(SecurityContextUtils.requireUserId(), productId, req);
    }

    @DeleteMapping("/{productId}")
    public Map<String, Object> remove(@PathVariable Long productId) {
        return wishlistService.removeProduct(SecurityContextUtils.requireUserId(), productId);
    }
}
