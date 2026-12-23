package com.herspace.controller;

import com.herspace.config.SecurityContextUtils;
import com.herspace.dto.ProfileDtos.UpdatePreferencesRequest;
import com.herspace.dto.ProfileDtos.UpdateProfileRequest;
import com.herspace.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/profile")
public class UserProfileController {

    private final UserService userService;

    public UserProfileController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public Map<String, Object> getProfile() {
        return userService.getProfile(SecurityContextUtils.requireUserId());
    }

    @PutMapping
    public Map<String, Object> updateProfile(@Valid @RequestBody UpdateProfileRequest req) {
        return userService.updateProfile(SecurityContextUtils.requireUserId(), req);
    }

    @PutMapping("/preferences")
    public Map<String, Object> updatePreferences(@RequestBody UpdatePreferencesRequest req) {
        return userService.updatePreferences(SecurityContextUtils.requireUserId(), req);
    }
}
