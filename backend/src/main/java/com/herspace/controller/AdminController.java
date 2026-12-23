package com.herspace.controller;

import com.herspace.dto.AdminDtos.*;
import com.herspace.dto.OrderDtos.OrderStatusUpdateRequest;
import com.herspace.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/analytics")
    public Map<String, Object> analytics() {
        return adminService.getAnalytics();
    }

    @PostMapping("/products")
    public ResponseEntity<Map<String, Object>> createProduct(@Valid @RequestBody AdminProductRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createProduct(req));
    }

    @PutMapping("/products/{id}")
    public Map<String, Object> updateProduct(@PathVariable Long id, @Valid @RequestBody AdminProductRequest req) {
        return adminService.updateProduct(id, req);
    }

    @PatchMapping("/products/{id}/inventory")
    public Map<String, Object> updateInventory(@PathVariable Long id, @Valid @RequestBody InventoryUpdateRequest req) {
        return adminService.updateInventory(id, req);
    }

    @DeleteMapping("/products/{id}")
    public Map<String, Object> deleteProduct(@PathVariable Long id) {
        return adminService.deleteProduct(id);
    }

    @GetMapping("/orders")
    public Map<String, Object> listOrders() {
        return Map.of("orders", adminService.listAllOrders());
    }

    @PatchMapping("/orders/{id}/status")
    public Map<String, Object> updateOrderStatus(@PathVariable Long id, @Valid @RequestBody OrderStatusUpdateRequest req) {
        return adminService.updateOrderStatus(id, req);
    }

    @GetMapping("/users")
    public Map<String, Object> listUsers() {
        return Map.of("users", adminService.listUsers());
    }

    @GetMapping("/coupons")
    public Map<String, Object> listCoupons() {
        return Map.of("coupons", adminService.listCoupons());
    }

    @PostMapping("/coupons")
    public ResponseEntity<Map<String, Object>> createCoupon(@Valid @RequestBody AdminCouponRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createCoupon(req));
    }

    @PutMapping("/coupons/{id}")
    public Map<String, Object> updateCoupon(@PathVariable Long id, @Valid @RequestBody AdminCouponRequest req) {
        return adminService.updateCoupon(id, req);
    }

    @GetMapping("/memberships")
    public Map<String, Object> listMemberships() {
        return Map.of("memberships", adminService.listMemberships());
    }

    @PutMapping("/memberships/{tier}")
    public Map<String, Object> updateMembership(@PathVariable String tier, @RequestBody AdminMembershipRequest req) {
        return adminService.updateMembership(tier, req);
    }

    @GetMapping("/moderation")
    public Map<String, Object> moderationQueue() {
        return adminService.getModerationQueue();
    }

    @PatchMapping("/reviews/{id}")
    public Map<String, Object> moderateReview(@PathVariable Long id, @Valid @RequestBody ModerationRequest req) {
        return adminService.moderateReview(id, req.status());
    }

    @PatchMapping("/community/{id}")
    public Map<String, Object> moderateCommunity(@PathVariable Long id, @Valid @RequestBody ModerationRequest req) {
        return adminService.moderateCommunityPost(id, req.status());
    }
}
