package com.herspace.config;

import com.herspace.exception.UnauthorizedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityContextUtils {
    private SecurityContextUtils() {}

    public static Long requireUserId() {
        Long id = currentUserIdOrNull();
        if (id == null) {
            throw new UnauthorizedException("Authentication required. Please sign in.");
        }
        return id;
    }

    public static Long currentUserIdOrNull() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal() == null) {
            return null;
        }
        String principal = auth.getPrincipal().toString();
        if ("anonymousUser".equals(principal)) {
            return null;
        }
        try {
            return Long.parseLong(principal);
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    public static boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return false;
        }
        return auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
}
