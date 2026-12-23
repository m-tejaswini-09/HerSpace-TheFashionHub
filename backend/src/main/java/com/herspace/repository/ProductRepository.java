package com.herspace.repository;

import com.herspace.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByCategoryIdAndIsActiveTrue(Long categoryId);
    List<Product> findByIsActiveTrueAndIsAiRecommendedTrue();

    @Query("SELECT p FROM Product p WHERE p.isActive = true AND (:q IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%', :q, '%'))) AND (:maxPrice IS NULL OR p.price <= :maxPrice)")
    List<Product> searchCatalog(@Param("q") String q, @Param("maxPrice") BigDecimal maxPrice);
}
