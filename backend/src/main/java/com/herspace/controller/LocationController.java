package com.herspace.controller;

import com.herspace.service.LocationService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/location")
public class LocationController {

    private final LocationService locationService;

    public LocationController(LocationService locationService) {
        this.locationService = locationService;
    }

    @GetMapping("/reverse")
    public Map<String, Object> reverse(@RequestParam double lat, @RequestParam double lon) {
        return locationService.reverseGeocode(lat, lon);
    }

    @GetMapping("/search")
    public Map<String, Object> search(@RequestParam String q) {
        return locationService.searchLocations(q);
    }

    @GetMapping("/serviceability")
    public Map<String, Object> serviceability(@RequestParam String pincode) {
        return locationService.checkServiceability(pincode);
    }
}
