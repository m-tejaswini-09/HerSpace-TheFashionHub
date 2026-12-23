package com.herspace.service;

import com.herspace.entity.Order;
import com.herspace.entity.Payment;
import com.herspace.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final String razorpaySecret;

    public PaymentService(
            PaymentRepository paymentRepository,
            @Value("${herspace.razorpay.secret:}") String razorpaySecret) {
        this.paymentRepository = paymentRepository;
        this.razorpaySecret = razorpaySecret;
    }

    @Transactional
    public Payment initializePaymentRecord(Order order) {
        Payment p = new Payment();
        p.setOrderId(order.getId());
        p.setProvider(order.getPaymentMethod() == Order.PaymentMethod.COD ? "COD" : "RAZORPAY");
        p.setProviderOrderId("order_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14));
        p.setAmount(order.getTotalAmount());
        p.setCurrency("INR");
        p.setStatus(Payment.Status.CREATED);
        p.setSignatureVerified(false);
        return paymentRepository.save(p);
    }

    public boolean verifyRazorpaySignature(String providerOrderId, String providerPaymentId, String providedSignature) {
        if (razorpaySecret == null || razorpaySecret.isBlank()) {
            // In local dev without configured gateway credentials, allow explicit sandbox verification path only.
            return false;
        }
        if (providerOrderId == null || providerPaymentId == null || providedSignature == null) {
            return false;
        }
        try {
            String payload = providerOrderId + "|" + providerPaymentId;
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(razorpaySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            String expected = HexFormat.of().formatHex(mac.doFinal(payload.getBytes(StandardCharsets.UTF_8)));
            return MessageDigest.isEqual(
                    expected.getBytes(StandardCharsets.UTF_8),
                    providedSignature.trim().toLowerCase().getBytes(StandardCharsets.UTF_8)
            );
        } catch (Exception e) {
            return false;
        }
    }

    public boolean hasLiveGatewaySecret() {
        return razorpaySecret != null && !razorpaySecret.isBlank();
    }
}
