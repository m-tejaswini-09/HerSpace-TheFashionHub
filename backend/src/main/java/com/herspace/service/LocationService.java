package com.herspace.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class LocationService {

    private static final Logger log = LoggerFactory.getLogger(LocationService.class);
    private static final Set<String> METRO_PREFIXES = Set.of("110", "400", "401", "560", "500", "600", "700", "411", "380", "122", "201");
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("EEE, d MMM");

    private final RestClient nominatimClient;
    private final RestClient indiaPostClient;

    public LocationService(
            @Value("${herspace.location.nominatim-url:https://nominatim.openstreetmap.org}") String nominatimUrl,
            @Value("${herspace.location.india-post-url:https://api.postalpincode.in/pincode}") String indiaPostUrl,
            @Value("${herspace.location.user-agent:HerSpaceFashionHub/1.0}") String userAgent) {
        this.nominatimClient = RestClient.builder()
                .baseUrl(nominatimUrl)
                .defaultHeader("User-Agent", userAgent)
                .build();
        this.indiaPostClient = RestClient.builder()
                .baseUrl(indiaPostUrl)
                .defaultHeader("User-Agent", userAgent)
                .build();
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> reverseGeocode(double lat, double lon) {
        if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
            throw new IllegalArgumentException("Invalid latitude or longitude coordinates.");
        }
        try {
            Map<String, Object> body = nominatimClient.get()
                    .uri("/reverse?format=jsonv2&lat={lat}&lon={lon}&addressdetails=1", lat, lon)
                    .retrieve()
                    .body(Map.class);
            if (body == null || body.isEmpty()) {
                throw new IllegalStateException("No address details found for those coordinates.");
            }
            return Map.of("location", normalizeNominatimResult(body));
        } catch (IllegalStateException ex) {
            throw ex;
        } catch (Exception ex) {
            log.warn("Reverse geocoding failed: {}", ex.getMessage());
            throw new IllegalStateException("Unable to detect address from coordinates right now. Please search manually.");
        }
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> searchLocations(String query) {
        if (query == null || query.trim().length() < 2) {
            return Map.of("results", Collections.emptyList());
        }
        try {
            List<Map<String, Object>> results = nominatimClient.get()
                    .uri("/search?format=jsonv2&q={q}&addressdetails=1&limit=6&countrycodes=in", query.trim())
                    .retrieve()
                    .body(List.class);
            if (results == null) {
                return Map.of("results", Collections.emptyList());
            }
            List<Map<String, Object>> normalized = results.stream()
                    .map(this::normalizeNominatimResult)
                    .toList();
            return Map.of("results", normalized);
        } catch (Exception ex) {
            log.warn("Location search failed: {}", ex.getMessage());
            return Map.of("results", Collections.emptyList());
        }
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> checkServiceability(String rawPincode) {
        String pin = rawPincode == null ? "" : rawPincode.replaceAll("\\D", "");
        if (!pin.matches("^\\d{6}$")) {
            Map<String, Object> out = new LinkedHashMap<>();
            out.put("serviceable", false);
            out.put("pincode", pin);
            out.put("message", "Please enter a valid 6-digit Indian PIN code.");
            return out;
        }

        String city = null;
        String state = null;
        String district = null;
        boolean verified = false;

        try {
            List<Map<String, Object>> resp = indiaPostClient.get()
                    .uri("/{pin}", pin)
                    .retrieve()
                    .body(List.class);
            if (resp != null && !resp.isEmpty()) {
                Map<String, Object> first = resp.get(0);
                if ("Success".equalsIgnoreCase(Objects.toString(first.get("Status"), ""))) {
                    List<Map<String, Object>> offices = (List<Map<String, Object>>) first.get("PostOffice");
                    if (offices != null && !offices.isEmpty()) {
                        Map<String, Object> po = offices.get(0);
                        city = Objects.toString(po.get("Block"), Objects.toString(po.get("District"), ""));
                        district = Objects.toString(po.get("District"), "");
                        state = Objects.toString(po.get("State"), "");
                        verified = true;
                    }
                }
            }
        } catch (Exception ex) {
            log.warn("India Post lookup failed for PIN {}: {}", pin, ex.getMessage());
            throw new IllegalStateException("PIN code serviceability lookup is temporarily unavailable.");
        }

        if (!verified) {
            Map<String, Object> out = new LinkedHashMap<>();
            out.put("serviceable", false);
            out.put("pincode", pin);
            out.put("message", "Sorry, delivery is currently unavailable for PIN code " + pin + ".");
            return out;
        }

        boolean isMetro = METRO_PREFIXES.contains(pin.substring(0, 3));
        int minDays = isMetro ? 2 : 4;
        int maxDays = isMetro ? 4 : 6;
        LocalDate now = LocalDate.now();

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("serviceable", true);
        out.put("pincode", pin);
        out.put("city", (city == null || city.isBlank()) ? district : city);
        out.put("district", district);
        out.put("state", state);
        out.put("country", "India");
        out.put("codAvailable", true);
        out.put("estimatedDaysMin", minDays);
        out.put("estimatedDaysMax", maxDays);
        out.put("estimatedDeliveryText", "Delivery by " + now.plusDays(minDays).format(DATE_FMT) + " – " + now.plusDays(maxDays).format(DATE_FMT));
        out.put("message", isMetro ? "Express delivery available to your area!" : "Standard delivery available to your area.");
        return out;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> normalizeNominatimResult(Map<String, Object> body) {
        Map<String, Object> addr = body.get("address") instanceof Map<?, ?> m ? (Map<String, Object>) m : Collections.emptyMap();
        String area = firstNonBlank(addr.get("suburb"), addr.get("neighbourhood"), addr.get("quarter"), addr.get("road"));
        String city = firstNonBlank(addr.get("city"), addr.get("town"), addr.get("village"), addr.get("state_district"), addr.get("county"));
        String state = firstNonBlank(addr.get("state"));
        String postal = firstNonBlank(addr.get("postcode")).replaceAll("\\D", "");
        String country = firstNonBlank(addr.get("country"), "India");

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("displayName", Objects.toString(body.get("display_name"), ""));
        out.put("area", area);
        out.put("city", city);
        out.put("state", state);
        out.put("postalCode", postal);
        out.put("country", country);
        out.put("lat", body.get("lat"));
        out.put("lon", body.get("lon"));
        return out;
    }

    private String firstNonBlank(Object... vals) {
        for (Object v : vals) {
            if (v != null && !v.toString().isBlank()) return v.toString().trim();
        }
        return "";
    }
}
