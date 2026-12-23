package com.herspace.repository;

import com.herspace.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
    Optional<Product> findBySlugIgnoreCase(String slug);
    Optional<Product> findBySkuIgnoreCase(String sku);
    boolean existsBySkuIgnoreCase(String sku);
    List<Product> findByIsActiveTrueOrderByIdAsc();
    List<Product> findByCategoryIdAndIsActiveTrue(Long categoryId);
    List<Product> findByBrandIdAndIsActiveTrue(Long brandId);
    List<Product> findByIsActiveTrueAndIsTrendingTrue();
    List<Product> findByIsActiveTrueAndIsBestsellerTrue();
    List<Product> findByIsActiveTrueAndIsNewArrivalTrue();
    List<Product> findByIsActiveTrueAndIsAiRecommendedTrue();

    @Query("""
            SELECT p FROM Product p
            WHERE p.isActive = true
              AND (:categoryId IS NULL OR p.categoryId = :categoryId)
              AND (:brandId IS NULL OR p.brandId = :brandId)
              AND (:subcategory IS NULL OR LOWER(p.subcategory) = LOWER(:subcategory))
              AND (:minPrice IS NULL OR p.price >= :minPrice)
              AND (:maxPrice IS NULL OR p.price <= :maxPrice)
              AND (:minRating IS NULL OR p.ratingAvg >= :minRating)
              AND (:q IS NULL
                   OR LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(p.subcategory) LIKE LOWER(CONCAT('%', :q, '%')))
            """)
    List<Product> searchCatalog(
            @Param("q") String q,
            @Param("categoryId") Long categoryId,
            @Param("brandId") Long brandId,
            @Param("subcategory") String subcategory,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("minRating") BigDecimal minRating
    );
}
