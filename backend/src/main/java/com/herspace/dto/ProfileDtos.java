package com.herspace.dto;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.util.List;

public class ProfileDtos {
    public record UpdateProfileRequest(
            String fullName,
            String phone
    ) {}

    public record UpdatePreferencesRequest(
            String skinType,
            List<String> skinConcerns,
            String hairType,
            List<String> hairConcerns,
            List<String> preferredMakeupStyles,
            List<String> favouriteBrands,
            List<String> productPreferences,
            BigDecimal shoppingBudget,
            List<String> preferredColours,
            List<String> fashionPreferences
    ) {}

    public record AddressRequest(
            String label,
            @NotBlank String recipientName,
            @NotBlank String phone,
            @NotBlank String line1,
            String line2,
            String area,
            @NotBlank String city,
            @NotBlank String state,
            @NotBlank String postalCode,
            String country,
            Boolean isDefault
    ) {}
}
