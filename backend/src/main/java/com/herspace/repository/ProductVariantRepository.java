package com.herspace.repository;

import com.herspace.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {
    List<ProductVariant> findByProductIdOrderByIdAsc(Long productId);
    Optional<ProductVariant> findByProductIdAndVariantCode(Long productId, String variantCode);
    Optional<ProductVariant> findByProductIdAndLabelIgnoreCase(Long productId, String label);
    Optional<ProductVariant> findByVariantCode(String variantCode);
    Optional<ProductVariant> findBySkuIgnoreCase(String sku);
}
