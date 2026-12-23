package com.herspace.mapper;

import com.herspace.config.JsonUtils;
import com.herspace.entity.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

public final class ProductMapper {
    private ProductMapper() {}

    public static int calculateDiscountPercent(BigDecimal price, BigDecimal originalPrice) {
        if (originalPrice == null || price == null
                || originalPrice.compareTo(price) <= 0
                || originalPrice.compareTo(BigDecimal.ZERO) <= 0) {
            return 0;
        }
        return originalPrice.subtract(price)
                .multiply(BigDecimal.valueOf(100))
                .divide(originalPrice, 0, RoundingMode.HALF_UP)
                .intValue();
    }

    public static Map<String, Object> toEnrichedMap(
            Product p,
            Brand brand,
            Category category,
            List<ProductImage> images,
            List<ProductVariant> productVariants,
            Inventory inventory) {

        List<Map<String, Object>> imageList = images.stream().map(img -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", img.getId());
            m.put("productId", img.getProductId());
            m.put("imageUrl", img.getImageUrl());
            m.put("altText", img.getAltText());
            m.put("isPrimary", Boolean.TRUE.equals(img.getIsPrimary()));
            m.put("sortOrder", img.getSortOrder());
            return m;
        }).toList();

        List<Map<String, Object>> variantDtos = productVariants.stream().map(v -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", v.getVariantCode());
            m.put("numericId", v.getId());
            m.put("productId", v.getProductId());
            m.put("sku", v.getSku());
            m.put("label", v.getLabel());
            m.put("options", JsonUtils.readStringMap(v.getOptionsJson()));
            m.put("price", v.getPrice());
            m.put("originalPrice", v.getOriginalPrice());
            m.put("stockQuantity", v.getStockQuantity());
            m.put("availability", v.getAvailability().name());
            m.put("images", JsonUtils.readStringList(v.getImagesJson()));
            m.put("shadeCode", v.getShadeCode());
            m.put("shadeHex", v.getShadeHex());
            m.put("finish", v.getFinish());
            m.put("undertone", v.getUndertone());
            m.put("dimensions", v.getDimensions());
            m.put("weight", v.getWeight());
            return m;
        }).toList();

        int variantStockSum = productVariants.stream()
                .mapToInt(v -> v.getStockQuantity() == null ? 0 : v.getStockQuantity())
                .sum();
        int stockQuantity = !productVariants.isEmpty()
                ? variantStockSum
                : (inventory != null && inventory.getStockQuantity() != null ? inventory.getStockQuantity() : 0);
        int lowStockThreshold = inventory != null && inventory.getLowStockThreshold() != null
                ? inventory.getLowStockThreshold()
                : 10;

        List<String> legacyVariants = JsonUtils.readStringList(p.getVariants());
        if (legacyVariants.isEmpty() && !productVariants.isEmpty()) {
            legacyVariants = productVariants.stream().map(ProductVariant::getLabel).toList();
        }

        String primaryImageUrl = imageList.stream()
                .filter(i -> Boolean.TRUE.equals(i.get("isPrimary")))
                .map(i -> Objects.toString(i.get("imageUrl"), ""))
                .findFirst()
                .orElseGet(() -> imageList.isEmpty() ? "" : Objects.toString(imageList.get(0).get("imageUrl"), ""));

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", p.getId());
        out.put("sku", p.getSku());
        out.put("name", p.getName());
        out.put("slug", p.getSlug());
        out.put("brandId", p.getBrandId());
        out.put("brandName", brand != null ? brand.getName() : "HerSpace");
        out.put("brandSlug", brand != null ? brand.getSlug() : "herspace");
        out.put("categoryId", p.getCategoryId());
        out.put("categoryName", category != null ? category.getName() : "");
        out.put("categorySlug", category != null ? category.getSlug() : "");
        out.put("subcategory", p.getSubcategory());
        out.put("price", p.getPrice());
        out.put("originalPrice", p.getOriginalPrice());
        out.put("discountPercent", calculateDiscountPercent(p.getPrice(), p.getOriginalPrice()));
        out.put("description", p.getDescription());
        out.put("ingredients", p.getIngredients());
        out.put("benefits", JsonUtils.readStringList(p.getBenefits()));
        out.put("howToUse", p.getHowToUse());
        out.put("variants", legacyVariants);
        out.put("optionDefinitions", JsonUtils.readMapList(p.getOptionDefinitions()));
        out.put("productVariants", variantDtos);
        out.put("finish", p.getFinish());
        out.put("spfRating", p.getSpfRating());
        out.put("sizeChartKey", p.getSizeChartKey());
        out.put("imageStatus", p.getImageStatus().name());
        out.put("skinTypes", JsonUtils.readStringList(p.getSkinTypes()));
        out.put("hairTypes", JsonUtils.readStringList(p.getHairTypes()));
        out.put("occasions", JsonUtils.readStringList(p.getOccasions()));
        out.put("tags", JsonUtils.readStringList(p.getTags()));
        out.put("ratingAvg", p.getRatingAvg());
        out.put("reviewCount", p.getReviewCount());
        out.put("isTrending", Boolean.TRUE.equals(p.getIsTrending()));
        out.put("isBestseller", Boolean.TRUE.equals(p.getIsBestseller()));
        out.put("isNewArrival", Boolean.TRUE.equals(p.getIsNewArrival()));
        out.put("isAiRecommended", Boolean.TRUE.equals(p.getIsAiRecommended()));
        out.put("isActive", Boolean.TRUE.equals(p.getIsActive()));
        out.put("images", imageList);
        out.put("primaryImageUrl", primaryImageUrl);
        out.put("stockQuantity", stockQuantity);
        out.put("lowStockThreshold", lowStockThreshold);
        out.put("inStock", stockQuantity > 0);
        out.put("createdAt", p.getCreatedAt());
        return out;
    }

    public static Map<String, Object> toSummary(Product p) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("id", p.getId());
        out.put("sku", p.getSku());
        out.put("name", p.getName());
        out.put("slug", p.getSlug());
        out.put("subcategory", p.getSubcategory());
        out.put("price", p.getPrice());
        out.put("originalPrice", p.getOriginalPrice());
        out.put("discountPercent", calculateDiscountPercent(p.getPrice(), p.getOriginalPrice()));
        out.put("ratingAvg", p.getRatingAvg());
        out.put("reviewCount", p.getReviewCount());
        return out;
    }
}
