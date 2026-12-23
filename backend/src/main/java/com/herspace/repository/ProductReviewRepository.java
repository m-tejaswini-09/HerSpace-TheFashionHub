package com.herspace.repository;

import com.herspace.entity.ProductReview;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductReviewRepository extends JpaRepository<ProductReview, Long> {
    List<ProductReview> findByProductIdAndStatusOrderByCreatedAtDesc(Long productId, ProductReview.Status status);
    List<ProductReview> findAllByOrderByCreatedAtDesc();
    List<ProductReview> findByStatusOrderByCreatedAtDesc(ProductReview.Status status);
}
