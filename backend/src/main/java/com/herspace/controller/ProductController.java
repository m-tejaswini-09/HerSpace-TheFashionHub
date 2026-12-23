package com.herspace.controller;

import com.herspace.config.SecurityContextUtils;
import com.herspace.dto.CatalogDtos.CreateReviewRequest;
import com.herspace.service.CatalogService;
import com.herspace.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final CatalogService catalogService;
    private final ReviewService reviewService;

    public ProductController(CatalogService catalogService, ReviewService reviewService) {
        this.catalogService = catalogService;
        this.reviewService = reviewService;
    }

    @GetMapping
    public Map<String, Object> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) String subcategory,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) BigDecimal minRating,
            @RequestParam(required = false) Boolean trending,
            @RequestParam(required = false) Boolean bestseller,
            @RequestParam(required = false) Boolean newArrival,
            @RequestParam(required = false) Boolean inStockOnly,
            @RequestParam(required = false) String sort) {
        return catalogService.listProducts(
                q, category, brand, subcategory, minPrice, maxPrice, minRating,
                trending, bestseller, newArrival, inStockOnly, sort
        );
    }

    @GetMapping("/search")
    public Map<String, Object> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String sort) {
        return catalogService.listProducts(
                q, category, null, null, null, maxPrice, null,
                null, null, null, null, sort
        );
    }

    @GetMapping("/category/{categoryId}")
    public Map<String, Object> byCategory(
            @PathVariable String categoryId,
            @RequestParam(required = false) String sort) {
        return catalogService.listProducts(
                null, categoryId, null, null, null, null, null,
                null, null, null, null, sort
        );
    }

    @GetMapping("/{idOrSlug}")
    public Map<String, Object> getOne(@PathVariable String idOrSlug) {
        return catalogService.getProductDetail(idOrSlug);
    }

    @PostMapping("/{productId}/reviews")
    public ResponseEntity<Map<String, Object>> addReview(
            @PathVariable Long productId,
            @Valid @RequestBody CreateReviewRequest req) {
        Long userId = SecurityContextUtils.requireUserId();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.addReview(productId, userId, req));
    }
}
