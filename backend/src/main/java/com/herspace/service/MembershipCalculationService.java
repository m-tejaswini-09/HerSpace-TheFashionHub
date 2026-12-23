package com.herspace.service;

import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class MembershipCalculationService {

    public static final BigDecimal GOLD_THRESHOLD = new BigDecimal("5000.00");
    public static final BigDecimal PLATINUM_THRESHOLD = new BigDecimal("10000.00");

    public record TierResult(String tier, BigDecimal discountPercent, BigDecimal remainingToNext) {}

    public TierResult evaluateTier(BigDecimal eligibleSpend) {
        BigDecimal spend = eligibleSpend.max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
        if (spend.compareTo(PLATINUM_THRESHOLD) >= 0) {
            return new TierResult("PLATINUM", new BigDecimal("10.00"), BigDecimal.ZERO);
        }
        if (spend.compareTo(GOLD_THRESHOLD) >= 0) {
            return new TierResult("GOLD", new BigDecimal("5.00"), PLATINUM_THRESHOLD.subtract(spend));
        }
        return new TierResult("ROSE", BigDecimal.ZERO, GOLD_THRESHOLD.subtract(spend));
    }
}
