package com.herspace.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "wishlist_items")
public class WishlistItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "wishlist_id", nullable = false)
    private Long wishlistId;

    @Column(name = "product_id", nullable = false)
    private Long productId;

    @Column(name = "variant_id")
    private Long variantId;

    @Column(name = "variant_code", length = 100)
    private String variantCode;

    @Column(name = "variant_sku", length = 100)
    private String variantSku;

    @Column(name = "variant_label", length = 160)
    private String variantLabel;

    @Column(name = "variant_options_json", columnDefinition = "json")
    private String variantOptionsJson;

    @Column(name = "variant_image_url", length = 500)
    private String variantImageUrl;

    @Column(name = "variant_shade_hex", length = 20)
    private String variantShadeHex;

    @Column(name = "created_at", updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public Long getWishlistId() { return wishlistId; }
    public void setWishlistId(Long wishlistId) { this.wishlistId = wishlistId; }
    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }
    public Long getVariantId() { return variantId; }
    public void setVariantId(Long variantId) { this.variantId = variantId; }
    public String getVariantCode() { return variantCode; }
    public void setVariantCode(String variantCode) { this.variantCode = variantCode; }
    public String getVariantSku() { return variantSku; }
    public void setVariantSku(String variantSku) { this.variantSku = variantSku; }
    public String getVariantLabel() { return variantLabel; }
    public void setVariantLabel(String variantLabel) { this.variantLabel = variantLabel; }
    public String getVariantOptionsJson() { return variantOptionsJson; }
    public void setVariantOptionsJson(String variantOptionsJson) { this.variantOptionsJson = variantOptionsJson; }
    public String getVariantImageUrl() { return variantImageUrl; }
    public void setVariantImageUrl(String variantImageUrl) { this.variantImageUrl = variantImageUrl; }
    public String getVariantShadeHex() { return variantShadeHex; }
    public void setVariantShadeHex(String variantShadeHex) { this.variantShadeHex = variantShadeHex; }
    public Instant getCreatedAt() { return createdAt; }
}
