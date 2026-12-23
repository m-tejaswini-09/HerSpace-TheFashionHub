package com.herspace.service;

import com.herspace.config.JsonUtils;
import com.herspace.dto.ProfileDtos.*;
import com.herspace.entity.Address;
import com.herspace.entity.User;
import com.herspace.entity.UserProfile;
import com.herspace.exception.ResourceNotFoundException;
import com.herspace.repository.AddressRepository;
import com.herspace.repository.UserProfileRepository;
import com.herspace.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final AddressRepository addressRepository;

    public UserService(
            UserRepository userRepository,
            UserProfileRepository profileRepository,
            AddressRepository addressRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.addressRepository = addressRepository;
    }

    public Map<String, Object> getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        UserProfile profile = profileRepository.findByUserId(userId).orElseGet(() -> {
            UserProfile p = new UserProfile();
            p.setUserId(userId);
            return profileRepository.save(p);
        });
        List<Address> addresses = addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(userId);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("user", AuthService.toUserDto(user));
        out.put("preferences", toPreferencesMap(profile));
        out.put("addresses", addresses.stream().map(this::toAddressMap).toList());
        return out;
    }

    @Transactional
    public Map<String, Object> updateProfile(Long userId, UpdateProfileRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (req.fullName() != null && !req.fullName().isBlank()) {
            user.setFullName(req.fullName().trim());
        }
        if (req.phone() != null) {
            user.setPhone(req.phone().isBlank() ? null : req.phone().trim());
        }
        userRepository.save(user);
        return Map.of("user", AuthService.toUserDto(user));
    }

    @Transactional
    public Map<String, Object> updatePreferences(Long userId, UpdatePreferencesRequest req) {
        UserProfile profile = profileRepository.findByUserId(userId).orElseGet(() -> {
            UserProfile p = new UserProfile();
            p.setUserId(userId);
            return p;
        });
        if (req.skinType() != null) profile.setSkinType(req.skinType());
        if (req.skinConcerns() != null) profile.setSkinConcerns(JsonUtils.toJson(req.skinConcerns()));
        if (req.hairType() != null) profile.setHairType(req.hairType());
        if (req.hairConcerns() != null) profile.setHairConcerns(JsonUtils.toJson(req.hairConcerns()));
        if (req.preferredMakeupStyles() != null) profile.setPreferredMakeupStyles(JsonUtils.toJson(req.preferredMakeupStyles()));
        if (req.favouriteBrands() != null) profile.setFavouriteBrands(JsonUtils.toJson(req.favouriteBrands()));
        if (req.productPreferences() != null) profile.setProductPreferences(JsonUtils.toJson(req.productPreferences()));
        if (req.shoppingBudget() != null) profile.setShoppingBudget(req.shoppingBudget());
        if (req.preferredColours() != null) profile.setPreferredColours(JsonUtils.toJson(req.preferredColours()));
        if (req.fashionPreferences() != null) profile.setFashionPreferences(JsonUtils.toJson(req.fashionPreferences()));
        UserProfile saved = profileRepository.save(profile);
        return Map.of("preferences", toPreferencesMap(saved));
    }

    public List<Map<String, Object>> listAddresses(Long userId) {
        return addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(userId).stream()
                .map(this::toAddressMap)
                .toList();
    }

    @Transactional
    public Map<String, Object> createAddress(Long userId, AddressRequest req) {
        boolean firstAddress = addressRepository.countByUserId(userId) == 0;
        boolean makeDefault = firstAddress || Boolean.TRUE.equals(req.isDefault());
        if (makeDefault) {
            clearDefaults(userId);
        }

        Address a = new Address();
        a.setUserId(userId);
        a.setLabel(normalizeLabel(req.label()));
        a.setRecipientName(req.recipientName().trim());
        a.setPhone(req.phone().trim());
        a.setLine1(req.line1().trim());
        a.setLine2(blankToNull(req.line2()));
        a.setArea(blankToNull(req.area()));
        a.setCity(req.city().trim());
        a.setState(req.state().trim());
        a.setPostalCode(req.postalCode().trim());
        a.setCountry(req.country() == null || req.country().isBlank() ? "India" : req.country().trim());
        a.setIsDefault(makeDefault);

        Address saved = addressRepository.save(a);
        return Map.of("address", toAddressMap(saved), "addresses", listAddresses(userId));
    }

    @Transactional
    public Map<String, Object> updateAddress(Long userId, Long addressId, AddressRequest req) {
        Address a = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found."));

        if (Boolean.TRUE.equals(req.isDefault())) {
            clearDefaults(userId);
            a.setIsDefault(true);
        }
        if (req.label() != null) a.setLabel(normalizeLabel(req.label()));
        a.setRecipientName(req.recipientName().trim());
        a.setPhone(req.phone().trim());
        a.setLine1(req.line1().trim());
        a.setLine2(blankToNull(req.line2()));
        a.setArea(blankToNull(req.area()));
        a.setCity(req.city().trim());
        a.setState(req.state().trim());
        a.setPostalCode(req.postalCode().trim());
        if (req.country() != null && !req.country().isBlank()) a.setCountry(req.country().trim());

        Address saved = addressRepository.save(a);
        return Map.of("address", toAddressMap(saved), "addresses", listAddresses(userId));
    }

    @Transactional
    public Map<String, Object> setDefaultAddress(Long userId, Long addressId) {
        Address target = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found."));
        clearDefaults(userId);
        target.setIsDefault(true);
        addressRepository.save(target);
        return Map.of("address", toAddressMap(target), "addresses", listAddresses(userId));
    }

    @Transactional
    public Map<String, Object> deleteAddress(Long userId, Long addressId) {
        Address target = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found."));
        boolean wasDefault = Boolean.TRUE.equals(target.getIsDefault());
        addressRepository.delete(target);
        if (wasDefault) {
            List<Address> remaining = addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(userId);
            if (!remaining.isEmpty()) {
                Address next = remaining.get(0);
                next.setIsDefault(true);
                addressRepository.save(next);
            }
        }
        return Map.of("ok", true, "addresses", listAddresses(userId));
    }

    public Map<String, Object> toAddressMap(Address a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", a.getId());
        m.put("userId", a.getUserId());
        m.put("label", a.getLabel());
        m.put("recipientName", a.getRecipientName());
        m.put("phone", a.getPhone());
        m.put("line1", a.getLine1());
        m.put("line2", a.getLine2());
        m.put("area", a.getArea());
        m.put("city", a.getCity());
        m.put("state", a.getState());
        m.put("postalCode", a.getPostalCode());
        m.put("country", a.getCountry());
        m.put("isDefault", Boolean.TRUE.equals(a.getIsDefault()));
        return m;
    }

    private Map<String, Object> toPreferencesMap(UserProfile p) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("userId", p.getUserId());
        m.put("skinType", p.getSkinType());
        m.put("skinConcerns", JsonUtils.readStringList(p.getSkinConcerns()));
        m.put("hairType", p.getHairType());
        m.put("hairConcerns", JsonUtils.readStringList(p.getHairConcerns()));
        m.put("preferredMakeupStyles", JsonUtils.readStringList(p.getPreferredMakeupStyles()));
        m.put("favouriteBrands", JsonUtils.readStringList(p.getFavouriteBrands()));
        m.put("productPreferences", JsonUtils.readStringList(p.getProductPreferences()));
        m.put("shoppingBudget", p.getShoppingBudget());
        m.put("preferredColours", JsonUtils.readStringList(p.getPreferredColours()));
        m.put("fashionPreferences", JsonUtils.readStringList(p.getFashionPreferences()));
        m.put("updatedAt", p.getUpdatedAt());
        return m;
    }

    private void clearDefaults(Long userId) {
        List<Address> existing = addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(userId);
        for (Address a : existing) {
            if (Boolean.TRUE.equals(a.getIsDefault())) {
                a.setIsDefault(false);
                addressRepository.save(a);
            }
        }
    }

    private String normalizeLabel(String label) {
        if (label == null || label.isBlank()) return "Home";
        String trimmed = label.trim();
        if (trimmed.equalsIgnoreCase("home")) return "Home";
        if (trimmed.equalsIgnoreCase("work") || trimmed.equalsIgnoreCase("office")) return "Work";
        if (trimmed.equalsIgnoreCase("other")) return "Other";
        return trimmed;
    }

    private String blankToNull(String val) {
        return (val == null || val.isBlank()) ? null : val.trim();
    }
}
