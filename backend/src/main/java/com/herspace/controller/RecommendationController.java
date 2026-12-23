package com.herspace.controller;

import com.herspace.repository.ProductRepository;
import com.herspace.service.CatalogService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    private final ProductRepository productRepository;
    private final CatalogService catalogService;

    public RecommendationController(ProductRepository productRepository, CatalogService catalogService) {
        this.productRepository = productRepository;
        this.catalogService = catalogService;
    }

    @GetMapping
    public Map<String, Object> getRecommendations() {
        var recommended = productRepository.findByIsActiveTrueAndIsAiRecommendedTrue()
                .stream().limit(8).toList();
        return Map.of("products", catalogService.enrichProducts(recommended));
    }
}
