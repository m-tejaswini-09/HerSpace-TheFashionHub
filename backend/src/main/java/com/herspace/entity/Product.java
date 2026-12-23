package com.herspace.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "products")
public class Product {

    public enum ImageStatus { VERIFIED, PLACEHOLDER }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String sku;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, unique = true, length = 220)
    private String slug;

    @Column(name = "brand_id", nullable = false)
    private Long brandId;

    @Column(name = "category_id", nullable = false)
    private Long categoryId;

    @Column(nullable = false, length = 100)
    private String subcategory;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "original_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal originalPrice;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(columnDefinition = "TEXT")
    private String ingredients;

    @Column(columnDefinition = "json")
    private String benefits;

    @Column(name = "how_to_use", columnDefinition = "TEXT")
    private String howToUse;

    @Column(columnDefinition = "json")
    private String variants;

    @Column(name = "option_definitions", columnDefinition = "json")
    private String optionDefinitions;

    @Column(length = 40)
    private String finish;

    @Column(name = "spf_rating", length = 40)
    private String spfRating;

    @Column(name = "size_chart_key", length = 80)
    private String sizeChartKey;

    @Enumerated(EnumType.STRING)
    @Column(name = "image_status", nullable = false, length = 20)
    private ImageStatus imageStatus = ImageStatus.VERIFIED;

    @Column(name = "skin_types", columnDefinition = "json")
    private String skinTypes;

    @Column(name = "hair_types", columnDefinition = "json")
    private String hairTypes;

    @Column(columnDefinition = "json")
    private String occasions;

    @Column(columnDefinition = "json")
    private String tags;

    @Column(name = "rating_avg", precision = 3, scale = 2, nullable = false)
    private BigDecimal ratingAvg = BigDecimal.ZERO;

    @Column(name = "review_count", nullable = false)
    private Integer reviewCount = 0;

    @Column(name = "is_trending", nullable = false)
    private Boolean isTrending = false;

    @Column(name = "is_bestseller", nullable = false)
    private Boolean isBestseller = false;

    @Column(name = "is_new_arrival", nullable = false)
    private Boolean isNewArrival = false;

    @Column(name = "is_ai_recommended", nullable = false)
    private Boolean isAiRecommended = true;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @Column(name = "created_at", updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at")
    private Instant updatedAt = Instant.now();

    @PreUpdate
    public void preUpdate() { this.updatedAt = Instant.now(); }

    public Long getId() { return id; }
    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public Long getBrandId() { return brandId; }
    public void setBrandId(Long brandId) { this.brandId = brandId; }
    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
    public String getSubcategory() { return subcategory; }
    public void setSubcategory(String subcategory) { this.subcategory = subcategory; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public BigDecimal getOriginalPrice() { return originalPrice; }
    public void setOriginalPrice(BigDecimal originalPrice) { this.originalPrice = originalPrice; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getIngredients() { return ingredients; }
    public void setIngredients(String ingredients) { this.ingredients = ingredients; }
    public String getBenefits() { return benefits; }
    public void setBenefits(String benefits) { this.benefits = benefits; }
    public String getHowToUse() { return howToUse; }
    public void setHowToUse(String howToUse) { this.howToUse = howToUse; }
    public String getVariants() { return variants; }
    public void setVariants(String variants) { this.variants = variants; }
    public String getOptionDefinitions() { return optionDefinitions; }
    public void setOptionDefinitions(String optionDefinitions) { this.optionDefinitions = optionDefinitions; }
    public String getFinish() { return finish; }
    public void setFinish(String finish) { this.finish = finish; }
    public String getSpfRating() { return spfRating; }
    public void setSpfRating(String spfRating) { this.spfRating = spfRating; }
    public String getSizeChartKey() { return sizeChartKey; }
    public void setSizeChartKey(String sizeChartKey) { this.sizeChartKey = sizeChartKey; }
    public ImageStatus getImageStatus() { return imageStatus; }
    public void setImageStatus(ImageStatus imageStatus) { this.imageStatus = imageStatus; }
    public String getSkinTypes() { return skinTypes; }
    public void setSkinTypes(String skinTypes) { this.skinTypes = skinTypes; }
    public String getHairTypes() { return hairTypes; }
    public void setHairTypes(String hairTypes) { this.hairTypes = hairTypes; }
    public String getOccasions() { return occasions; }
    public void setOccasions(String occasions) { this.occasions = occasions; }
    public String getTags() { return tags; }
    public void setTags(String tags) { this.tags = tags; }
    public BigDecimal getRatingAvg() { return ratingAvg; }
    public void setRatingAvg(BigDecimal ratingAvg) { this.ratingAvg = ratingAvg; }
    public Integer getReviewCount() { return reviewCount; }
    public void setReviewCount(Integer reviewCount) { this.reviewCount = reviewCount; }
    public Boolean getIsTrending() { return isTrending; }
    public void setIsTrending(Boolean isTrending) { this.isTrending = isTrending; }
    public Boolean getIsBestseller() { return isBestseller; }
    public void setIsBestseller(Boolean isBestseller) { this.isBestseller = isBestseller; }
    public Boolean getIsNewArrival() { return isNewArrival; }
    public void setIsNewArrival(Boolean isNewArrival) { this.isNewArrival = isNewArrival; }
    public Boolean getIsAiRecommended() { return isAiRecommended; }
    public void setIsAiRecommended(Boolean isAiRecommended) { this.isAiRecommended = isAiRecommended; }
    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
