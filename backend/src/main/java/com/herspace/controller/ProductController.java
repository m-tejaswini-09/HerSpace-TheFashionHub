package com.herspace.controller;

import com.herspace.entity.Product;
import com.herspace.mapper.ProductMapper;
import com.herspace.repository.ProductRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductRepository productRepository;

    public ProductController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @GetMapping
    public Map<String, Object> list(@RequestParam(required = false) String q,
                                    @RequestParam(required = false) BigDecimal maxPrice) {
        List<Map<String, Object>> items = productRepository.searchCatalog(q, maxPrice).stream()
                .map(ProductMapper::toSummary)
                .toList();
        return Map.of("products", items, "total", items.size());
    }

    @GetMapping("/search")
    public Map<String, Object> search(@RequestParam String q) {
        List<Map<String, Object>> items = productRepository.searchCatalog(q, null).stream()
                .map(ProductMapper::toSummary)
                .toList();
        return Map.of("products", items, "total", items.size());
    }

    @GetMapping("/category/{categoryId}")
    public Map<String, Object> byCategory(@PathVariable Long categoryId) {
        List<Map<String, Object>> items = productRepository.findByCategoryIdAndIsActiveTrue(categoryId).stream()
                .map(ProductMapper::toSummary)
                .toList();
        return Map.of("products", items);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOne(@PathVariable Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found."));
        return ResponseEntity.ok(Map.of("product", ProductMapper.toSummary(product)));
    }
}
