package com.herspace.service;

import com.herspace.dto.CatalogDtos.CreateReviewRequest;
import com.herspace.entity.Order;
import com.herspace.entity.Product;
import com.herspace.entity.ProductReview;
import com.herspace.entity.User;
import com.herspace.exception.ResourceNotFoundException;
import com.herspace.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ReviewService {

    private final ProductRepository productRepository;
    private final ProductReviewRepository reviewRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final UserRepository userRepository;

    public ReviewService(
            ProductRepository productRepository,
            ProductReviewRepository reviewRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            UserRepository userRepository) {
        this.productRepository = productRepository;
        this.reviewRepository = reviewRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Map<String, Object> addReview(Long productId, Long userId, CreateReviewRequest req) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        List<Long> userOrderIds = orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .filter(o -> o.getOrderStatus() != Order.OrderStatus.CANCELLED)
                .map(Order::getId)
                .toList();
        boolean verified = !userOrderIds.isEmpty() && orderItemRepository.existsByOrderIdInAndProductId(userOrderIds, productId);

        ProductReview review = new ProductReview();
        review.setProductId(productId);
        review.setUserId(userId);
        review.setReviewerName(req.reviewerName() != null && !req.reviewerName().isBlank()
                ? req.reviewerName().trim() : user.getFullName());
        review.setRating(req.rating());
        review.setTitle(req.title().trim());
        review.setComment(req.comment().trim());
        review.setIsVerifiedPurchase(verified);
        review.setStatus(ProductReview.Status.APPROVED);
        ProductReview saved = reviewRepository.save(review);

        recomputeProductRating(product);

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", saved.getId());
        m.put("productId", saved.getProductId());
        m.put("reviewerName", saved.getReviewerName());
        m.put("rating", saved.getRating());
        m.put("title", saved.getTitle());
        m.put("comment", saved.getComment());
        m.put("isVerifiedPurchase", Boolean.TRUE.equals(saved.getIsVerifiedPurchase()));
        m.put("status", saved.getStatus().name());
        m.put("createdAt", saved.getCreatedAt());
        return Map.of("review", m);
    }

    @Transactional
    public void recomputeProductRating(Product product) {
        List<ProductReview> approved = reviewRepository
                .findByProductIdAndStatusOrderByCreatedAtDesc(product.getId(), ProductReview.Status.APPROVED);
        if (approved.isEmpty()) {
            product.setRatingAvg(BigDecimal.ZERO);
            product.setReviewCount(0);
        } else {
            double avg = approved.stream().mapToInt(ProductReview::getRating).average().orElse(0.0);
            product.setRatingAvg(BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP));
            product.setReviewCount(approved.size());
        }
        productRepository.save(product);
    }
}
