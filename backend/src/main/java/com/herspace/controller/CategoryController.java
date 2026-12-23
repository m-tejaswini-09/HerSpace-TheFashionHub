package com.herspace.controller;

import com.herspace.service.CatalogService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CatalogService catalogService;

    public CategoryController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public Map<String, Object> list() {
        return Map.of("categories", catalogService.listCategories());
    }

    @GetMapping("/{idOrSlug}")
    public Map<String, Object> detail(@PathVariable String idOrSlug) {
        return catalogService.getCategory(idOrSlug);
    }
}
