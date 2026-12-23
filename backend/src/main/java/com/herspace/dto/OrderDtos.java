package com.herspace.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class OrderDtos {
    public record CreateOrderRequest(
            Long addressId,
            @NotBlank String paymentMethod,
            String freeGiftNote,
            String couponCode
    ) {}

    public record VerifyPaymentRequest(
            @NotBlank String outcome,
            String providerOrderId,
            String providerPaymentId,
            String providerSignature
    ) {}

    public record ReturnOrderRequest(
            @NotBlank String reason
    ) {}

    public record OrderStatusUpdateRequest(
            @NotNull String status,
            String trackingNumber
    ) {}
}
