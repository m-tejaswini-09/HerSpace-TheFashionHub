package com.herspace.mapper;

import com.herspace.entity.Product;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Map;

public final class ProductMapper {
    private ProductMapper() {}

    public static Map<String, Object> toSummary(Product p) {
        int discount = 0;
        if (p.getOriginalPrice() != null && p.getPrice() != null
                && p.getOriginalPrice().compareTo(p.getPrice()) > 0
                && p.getOriginalPrice().compareTo(BigDecimal.ZERO) > 0) {
            discount = p.getOriginalPrice().subtract(p.getPrice())
                    .multiply(BigDecimal.valueOf(100))
                    .divide(p.getOriginalPrice(), 0, RoundingMode.HALF_UP)
                    .intValue();
        }
        return Map.of(
                "id", p.getId(),
                "sku", p.getSku(),
                "name", p.getName(),
                "slug", p.getSlug(),
                "subcategory", p.getSubcategory(),
                "price", p.getPrice(),
                "originalPrice", p.getOriginalPrice(),
                "discountPercent", discount,
                "ratingAvg", p.getRatingAvg(),
                "reviewCount", p.getReviewCount()
        );
    }
}
