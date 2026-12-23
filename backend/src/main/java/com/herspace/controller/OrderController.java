package com.herspace.controller;

import com.herspace.config.SecurityContextUtils;
import com.herspace.dto.OrderDtos.CreateOrderRequest;
import com.herspace.dto.OrderDtos.ReturnOrderRequest;
import com.herspace.dto.OrderDtos.VerifyPaymentRequest;
import com.herspace.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public Map<String, Object> list() {
        return Map.of("orders", orderService.listOrders(SecurityContextUtils.requireUserId()));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody CreateOrderRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.createOrder(SecurityContextUtils.requireUserId(), req));
    }

    @GetMapping("/{id}")
    public Map<String, Object> getOne(@PathVariable Long id) {
        return orderService.getOrder(SecurityContextUtils.requireUserId(), id, SecurityContextUtils.isAdmin());
    }

    @PostMapping("/{id}/verify-sandbox-payment")
    public Map<String, Object> verifyPayment(@PathVariable Long id, @Valid @RequestBody VerifyPaymentRequest req) {
        return orderService.verifyPayment(SecurityContextUtils.requireUserId(), id, req);
    }

    @PostMapping("/{id}/return")
    public Map<String, Object> requestReturn(@PathVariable Long id, @Valid @RequestBody ReturnOrderRequest req) {
        return orderService.requestReturnOrCancel(SecurityContextUtils.requireUserId(), id, req.reason());
    }
}
