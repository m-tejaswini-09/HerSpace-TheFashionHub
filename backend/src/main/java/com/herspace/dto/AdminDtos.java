package com.herspace.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class AdminDtos {
    public record AdminProductRequest(
            @NotBlank String sku,
            @NotBlank String name,
            @NotNull Long brandId,
            @NotNull Long categoryId,
            @NotBlank String subcategory,
            @NotNull @PositiveOrZero BigDecimal price,
            @NotNull @PositiveOrZero BigDecimal originalPrice,
            @NotBlank String description,
            String ingredients,
            String howToUse,
            List<String> benefits,
            List<String> variants,
            List<String> skinTypes,
            List<String> hairTypes,
            List<String> occasions,
            List<String> tags,
            Integer stockQuantity,
            Integer lowStockThreshold,
            String imageUrl,
            Boolean isTrending,
            Boolean isBestseller,
            Boolean isNewArrival,
            Boolean isAiRecommended,
            Boolean isActive
    ) {}

    public record AdminCouponRequest(
            @NotBlank String code,
            @NotBlank String title,
            String description,
            @NotBlank String discountType,
            @NotNull @PositiveOrZero BigDecimal discountValue,
            @PositiveOrZero BigDecimal minOrderAmount,
            BigDecimal maxDiscountAmount,
            String minTier,
            Boolean firstOrderOnly,
            LocalDate validFrom,
            LocalDate validUntil,
            Integer usageLimit,
            Boolean isActive
    ) {}

    public record AdminMembershipRequest(
            String displayName,
            BigDecimal minSpend,
            BigDecimal discountPercent,
            List<String> benefits,
            String samplePerks
    ) {}

    public record ModerationRequest(
            @NotBlank String status
    ) {}

    public record InventoryUpdateRequest(
            @NotNull @PositiveOrZero Integer stockQuantity,
            Integer lowStockThreshold
    ) {}
}
