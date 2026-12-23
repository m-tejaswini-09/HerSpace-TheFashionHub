package com.herspace.service;

import com.herspace.config.JsonUtils;
import com.herspace.dto.CartDtos.WishlistRequest;
import com.herspace.entity.Product;
import com.herspace.entity.Wishlist;
import com.herspace.entity.WishlistItem;
import com.herspace.exception.ResourceNotFoundException;
import com.herspace.repository.ProductRepository;
import com.herspace.repository.WishlistItemRepository;
import com.herspace.repository.WishlistRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final WishlistItemRepository wishlistItemRepository;
    private final ProductRepository productRepository;
    private final CatalogService catalogService;
    private final CartService cartService;

    public WishlistService(
            WishlistRepository wishlistRepository,
            WishlistItemRepository wishlistItemRepository,
            ProductRepository productRepository,
            CatalogService catalogService,
            CartService cartService) {
        this.wishlistRepository = wishlistRepository;
        this.wishlistItemRepository = wishlistItemRepository;
        this.productRepository = productRepository;
        this.catalogService = catalogService;
        this.cartService = cartService;
    }

    public Wishlist getOrCreateWishlist(Long userId) {
        return wishlistRepository.findByUserId(userId).orElseGet(() -> {
            Wishlist w = new Wishlist();
            w.setUserId(userId);
            return wishlistRepository.save(w);
        });
    }

    public Map<String, Object> getWishlist(Long userId) {
        Wishlist wl = getOrCreateWishlist(userId);
        List<WishlistItem> rows = wishlistItemRepository.findByWishlistIdOrderByCreatedAtDesc(wl.getId());
        List<Map<String, Object>> products = new ArrayList<>();

        for (WishlistItem row : rows) {
            Product product = productRepository.findById(row.getProductId()).orElse(null);
            if (product == null || !Boolean.TRUE.equals(product.getIsActive())) continue;
            Map<String, Object> enriched = new LinkedHashMap<>(catalogService.enrichProduct(product));
            enriched.put("savedVariantId", row.getVariantCode() != null ? row.getVariantCode() : (row.getVariantId() != null ? String.valueOf(row.getVariantId()) : null));
            enriched.put("savedVariantSku", row.getVariantSku());
            enriched.put("savedVariantLabel", row.getVariantLabel());
            enriched.put("savedVariantOptions", JsonUtils.readStringMap(row.getVariantOptionsJson()));
            enriched.put("savedVariantImageUrl", row.getVariantImageUrl());
            enriched.put("savedVariantShadeHex", row.getVariantShadeHex());
            products.add(enriched);
        }

        return Map.of("products", products, "productIds", products.stream().map(p -> p.get("id")).toList());
    }

    @Transactional
    public Map<String, Object> addProduct(Long userId, Long productId, WishlistRequest req) {
        Wishlist wl = getOrCreateWishlist(userId);
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));

        WishlistItem item = wishlistItemRepository.findByWishlistIdAndProductId(wl.getId(), productId)
                .orElseGet(() -> {
                    WishlistItem wi = new WishlistItem();
                    wi.setWishlistId(wl.getId());
                    wi.setProductId(product.getId());
                    return wi;
                });

        if (req != null) {
            var variant = cartService.resolveVariant(productId, null,
                    req.variantCode() != null ? req.variantCode() : req.variantId(), req.variantLabel());
            if (variant != null) {
                item.setVariantId(variant.getId());
                item.setVariantCode(variant.getVariantCode());
                item.setVariantSku(variant.getSku());
                item.setVariantLabel(variant.getLabel());
                item.setVariantShadeHex(variant.getShadeHex());
            } else {
                item.setVariantCode(req.variantCode() != null ? req.variantCode() : req.variantId());
                item.setVariantSku(req.variantSku());
                item.setVariantLabel(req.variantLabel());
                item.setVariantShadeHex(req.variantShadeHex());
            }
            if (req.variantOptions() != null && !req.variantOptions().isEmpty()) {
                item.setVariantOptionsJson(JsonUtils.toJson(req.variantOptions()));
            }
            if (req.variantImageUrl() != null && !req.variantImageUrl().isBlank()) {
                item.setVariantImageUrl(req.variantImageUrl().trim());
            }
        }
        wishlistItemRepository.save(item);
        return getWishlist(userId);
    }

    @Transactional
    public Map<String, Object> removeProduct(Long userId, Long productId) {
        Wishlist wl = getOrCreateWishlist(userId);
        wishlistItemRepository.deleteByWishlistIdAndProductId(wl.getId(), productId);
        return getWishlist(userId);
    }
}
