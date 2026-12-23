package com.herspace.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "cart_items")
public class CartItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "cart_id", nullable = false)
    private Long cartId;

    @Column(name = "product_id", nullable = false)
    private Long productId;

    @Column(name = "variant_id")
    private Long variantId;

    @Column(name = "variant_code", length = 100)
    private String variantCode;

    @Column(name = "variant_sku", length = 100)
    private String variantSku;

    @Column(name = "variant_label", nullable = false, length = 160)
    private String variantLabel = "Standard";

    @Column(name = "variant_options_json", columnDefinition = "json")
    private String variantOptionsJson;

    @Column(name = "variant_image_url", length = 500)
    private String variantImageUrl;

    @Column(name = "variant_shade_hex", length = 20)
    private String variantShadeHex;

    @Column(nullable = false)
    private Integer quantity;

    @Column(name = "created_at", updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at")
    private Instant updatedAt = Instant.now();

    @PreUpdate
    public void preUpdate() { this.updatedAt = Instant.now(); }

    public Long getId() { return id; }
    public Long getCartId() { return cartId; }
    public void setCartId(Long cartId) { this.cartId = cartId; }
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
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
