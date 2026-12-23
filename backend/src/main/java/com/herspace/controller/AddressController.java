package com.herspace.controller;

import com.herspace.config.SecurityContextUtils;
import com.herspace.dto.ProfileDtos.AddressRequest;
import com.herspace.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/addresses")
public class AddressController {

    private final UserService userService;

    public AddressController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public Map<String, Object> list() {
        return Map.of("addresses", userService.listAddresses(SecurityContextUtils.requireUserId()));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody AddressRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userService.createAddress(SecurityContextUtils.requireUserId(), req));
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(@PathVariable Long id, @Valid @RequestBody AddressRequest req) {
        return userService.updateAddress(SecurityContextUtils.requireUserId(), id, req);
    }

    @PatchMapping("/{id}/default")
    public Map<String, Object> setDefault(@PathVariable Long id) {
        return userService.setDefaultAddress(SecurityContextUtils.requireUserId(), id);
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id) {
        return userService.deleteAddress(SecurityContextUtils.requireUserId(), id);
    }
}
