package com.herspace.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "user_profiles")
public class UserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    @Column(name = "skin_type", length = 60)
    private String skinType;

    @Column(name = "skin_concerns", columnDefinition = "json")
    private String skinConcerns;

    @Column(name = "hair_type", length = 60)
    private String hairType;

    @Column(name = "hair_concerns", columnDefinition = "json")
    private String hairConcerns;

    @Column(name = "preferred_makeup_styles", columnDefinition = "json")
    private String preferredMakeupStyles;

    @Column(name = "favourite_brands", columnDefinition = "json")
    private String favouriteBrands;

    @Column(name = "product_preferences", columnDefinition = "json")
    private String productPreferences;

    @Column(name = "shopping_budget", precision = 10, scale = 2)
    private BigDecimal shoppingBudget;

    @Column(name = "preferred_colours", columnDefinition = "json")
    private String preferredColours;

    @Column(name = "fashion_preferences", columnDefinition = "json")
    private String fashionPreferences;

    @Column(name = "updated_at")
    private Instant updatedAt = Instant.now();

    @PreUpdate
    public void preUpdate() { this.updatedAt = Instant.now(); }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getSkinType() { return skinType; }
    public void setSkinType(String skinType) { this.skinType = skinType; }
    public String getSkinConcerns() { return skinConcerns; }
    public void setSkinConcerns(String skinConcerns) { this.skinConcerns = skinConcerns; }
    public String getHairType() { return hairType; }
    public void setHairType(String hairType) { this.hairType = hairType; }
    public String getHairConcerns() { return hairConcerns; }
    public void setHairConcerns(String hairConcerns) { this.hairConcerns = hairConcerns; }
    public String getPreferredMakeupStyles() { return preferredMakeupStyles; }
    public void setPreferredMakeupStyles(String preferredMakeupStyles) { this.preferredMakeupStyles = preferredMakeupStyles; }
    public String getFavouriteBrands() { return favouriteBrands; }
    public void setFavouriteBrands(String favouriteBrands) { this.favouriteBrands = favouriteBrands; }
    public String getProductPreferences() { return productPreferences; }
    public void setProductPreferences(String productPreferences) { this.productPreferences = productPreferences; }
    public BigDecimal getShoppingBudget() { return shoppingBudget; }
    public void setShoppingBudget(BigDecimal shoppingBudget) { this.shoppingBudget = shoppingBudget; }
    public String getPreferredColours() { return preferredColours; }
    public void setPreferredColours(String preferredColours) { this.preferredColours = preferredColours; }
    public String getFashionPreferences() { return fashionPreferences; }
    public void setFashionPreferences(String fashionPreferences) { this.fashionPreferences = fashionPreferences; }
    public Instant getUpdatedAt() { return updatedAt; }
}
