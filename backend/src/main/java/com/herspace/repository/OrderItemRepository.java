package com.herspace.repository;

import com.herspace.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    List<OrderItem> findByOrderIdOrderByIdAsc(Long orderId);
    boolean existsByOrderIdInAndProductId(List<Long> orderIds, Long productId);
}
