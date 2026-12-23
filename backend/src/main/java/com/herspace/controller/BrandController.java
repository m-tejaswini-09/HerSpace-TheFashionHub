package com.herspace.controller;

import com.herspace.service.CatalogService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/brands")
public class BrandController {

    private final CatalogService catalogService;

    public BrandController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public Map<String, Object> list() {
        return Map.of("brands", catalogService.listBrands());
    }
}
