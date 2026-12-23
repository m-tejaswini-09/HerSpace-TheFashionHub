package com.herspace.service;

import org.junit.jupiter.api.Test;
import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class MembershipCalculationServiceTest {

    private final MembershipCalculationService service = new MembershipCalculationService();

    @Test
    void evaluatesRoseGoldAndPlatinumThresholds() {
        var rose = service.evaluateTier(new BigDecimal("1200.00"));
        assertEquals("ROSE", rose.tier());
        assertEquals(new BigDecimal("3800.00"), rose.remainingToNext());

        var gold = service.evaluateTier(new BigDecimal("6500.00"));
        assertEquals("GOLD", gold.tier());
        assertEquals(new BigDecimal("5.00"), gold.discountPercent());
        assertEquals(new BigDecimal("3500.00"), gold.remainingToNext());

        var platinum = service.evaluateTier(new BigDecimal("12000.00"));
        assertEquals("PLATINUM", platinum.tier());
        assertEquals(new BigDecimal("10.00"), platinum.discountPercent());
        assertEquals(BigDecimal.ZERO, platinum.remainingToNext());
    }
}
