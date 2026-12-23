package com.herspace.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public class AuthDtos {
    public record RegisterRequest(
            @NotBlank(message = "Full name is required.") @Size(max = 150) String fullName,
            @NotBlank(message = "Email is required.") @Email(message = "Enter a valid email address.") String email,
            @NotBlank(message = "Password is required.") @Size(min = 6, max = 100, message = "Password must be at least 6 characters.") String password,
            String phone
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required.") @Email String email,
            @NotBlank(message = "Password is required.") String password
    ) {}

    public record ForgotPasswordRequest(
            @NotBlank @Email String email
    ) {}

    public record ResetPasswordRequest(
            @NotBlank String token,
            @NotBlank @Size(min = 6, max = 100) String newPassword
    ) {}

    public record UserDto(
            Long id,
            String email,
            String fullName,
            String phone,
            String role,
            Instant createdAt
    ) {}

    public record AuthResponse(String token, UserDto user) {}
}
