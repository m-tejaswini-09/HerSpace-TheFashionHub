package com.herspace.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.Map;

public class CartDtos {
    public record AddCartItemRequest(
            @NotNull Long productId,
            @Min(1) Integer quantity,
            String variantId,
            String variantCode,
            String variantSku,
            String variantLabel,
            Map<String, String> variantOptions,
            String variantImageUrl,
            String variantShadeHex
    ) {}

    public record UpdateCartItemRequest(
            @NotNull @Min(0) Integer quantity
    ) {}

    public record ApplyCouponRequest(
            String couponCode
    ) {}

    public record WishlistRequest(
            String variantId,
            String variantCode,
            String variantSku,
            String variantLabel,
            Map<String, String> variantOptions,
            String variantImageUrl,
            String variantShadeHex
    ) {}
}
