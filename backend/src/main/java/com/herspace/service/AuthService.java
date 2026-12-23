package com.herspace.service;

import com.herspace.dto.AuthDtos.*;
import com.herspace.entity.*;
import com.herspace.exception.ConflictException;
import com.herspace.exception.ResourceNotFoundException;
import com.herspace.exception.UnauthorizedException;
import com.herspace.repository.*;
import com.herspace.security.JwtTokenProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserProfileRepository userProfileRepository;
    private final CartRepository cartRepository;
    private final WishlistRepository wishlistRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            UserProfileRepository userProfileRepository,
            CartRepository cartRepository,
            WishlistRepository wishlistRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.userProfileRepository = userProfileRepository;
        this.cartRepository = cartRepository;
        this.wishlistRepository = wishlistRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists.");
        }

        RoleEntity customerRole = roleRepository.findByNameIgnoreCase("CUSTOMER")
                .orElseGet(() -> {
                    RoleEntity r = new RoleEntity();
                    r.setName("CUSTOMER");
                    r.setDescription("Standard shopper account");
                    return roleRepository.save(r);
                });

        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        user.setPhone(req.phone() == null || req.phone().isBlank() ? null : req.phone().trim());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(User.Role.CUSTOMER);
        user.setRoleId(customerRole.getId());
        user.setIsActive(true);
        User saved = userRepository.save(user);

        UserProfile profile = new UserProfile();
        profile.setUserId(saved.getId());
        userProfileRepository.save(profile);

        Cart cart = new Cart();
        cart.setUserId(saved.getId());
        cartRepository.save(cart);

        Wishlist wishlist = new Wishlist();
        wishlist.setUserId(saved.getId());
        wishlistRepository.save(wishlist);

        String token = tokenProvider.generateToken(saved.getId(), saved.getEmail(), saved.getRole().name());
        return new AuthResponse(token, toUserDto(saved));
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password."));
        if (!Boolean.TRUE.equals(user.getIsActive())) {
            throw new UnauthorizedException("This account is disabled. Please contact support.");
        }
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password.");
        }
        String token = tokenProvider.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, toUserDto(user));
    }

    public UserDto getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return toUserDto(user);
    }

    @Transactional
    public Map<String, Object> requestPasswordReset(ForgotPasswordRequest req) {
        String email = req.email().trim().toLowerCase();
        var userOpt = userRepository.findByEmailIgnoreCase(email);
        if (userOpt.isEmpty()) {
            return Map.of("ok", true, "message", "If an account exists for that email, a reset link has been generated.");
        }

        byte[] rawBytes = new byte[24];
        new SecureRandom().nextBytes(rawBytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(rawBytes);

        User user = userOpt.get();
        user.setResetTokenHash(sha256Hex(rawToken));
        user.setResetTokenExpiresAt(Instant.now().plus(Duration.ofMinutes(30)));
        userRepository.save(user);

        return Map.of(
                "ok", true,
                "message", "Password reset token generated (valid for 30 minutes).",
                "resetToken", rawToken
        );
    }

    @Transactional
    public Map<String, Object> resetPassword(ResetPasswordRequest req) {
        String tokenHash = sha256Hex(req.token().trim());
        User matched = userRepository.findAll().stream()
                .filter(u -> tokenHash.equals(u.getResetTokenHash()))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired reset token."));

        if (matched.getResetTokenExpiresAt() == null || matched.getResetTokenExpiresAt().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Reset token has expired. Please request a new one.");
        }

        matched.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        matched.setResetTokenHash(null);
        matched.setResetTokenExpiresAt(null);
        userRepository.save(matched);
        return Map.of("ok", true, "message", "Password updated successfully. You can now sign in.");
    }

    public static UserDto toUserDto(User u) {
        return new UserDto(
                u.getId(),
                u.getEmail(),
                u.getFullName(),
                u.getPhone(),
                u.getRole().name(),
                u.getCreatedAt()
        );
    }

    private static String sha256Hex(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to hash token.", e);
        }
    }
}
