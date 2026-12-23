package com.herspace.repository;

import com.herspace.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Order> findByIdAndUserId(Long id, Long userId);
    Optional<Order> findByOrderNumber(String orderNumber);
    List<Order> findAllByOrderByCreatedAtDesc();
    long countByUserIdAndOrderStatusNot(Long userId, Order.OrderStatus excludedStatus);
    List<Order> findByUserIdAndOrderStatusNotIn(Long userId, List<Order.OrderStatus> excludedStatuses);
}
