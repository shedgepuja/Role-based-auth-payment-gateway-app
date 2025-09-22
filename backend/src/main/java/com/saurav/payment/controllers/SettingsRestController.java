package com.saurav.payment.controllers;

import com.saurav.payment.models.Settings;
import com.saurav.payment.services.SettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SettingsRestController {
    
    private final SettingsService settingsService;
    
    /**
     * Get all settings
     */
    @GetMapping
    public ResponseEntity<List<Settings>> getAllSettings() {
        List<Settings> settings = settingsService.getAllSettings();
        return ResponseEntity.ok(settings);
    }
    
    /**
     * Get settings by category
     */
    @GetMapping("/category/{category}")
    public ResponseEntity<List<Settings>> getSettingsByCategory(@PathVariable String category) {
        try {
            Settings.SettingCategory categoryEnum = Settings.SettingCategory.valueOf(category.toUpperCase());
            List<Settings> settings = settingsService.getSettingsByCategory(categoryEnum);
            return ResponseEntity.ok(settings);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    /**
     * Get setting by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<Settings> getSettingById(@PathVariable Long id) {
        try {
            Settings setting = settingsService.getSettingById(id);
            return ResponseEntity.ok(setting);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    /**
     * Get setting by key
     */
    @GetMapping("/key/{key}")
    public ResponseEntity<Settings> getSettingByKey(@PathVariable String key) {
        try {
            Settings setting = settingsService.getSettingByKey(key);
            return ResponseEntity.ok(setting);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    /**
     * Create new setting
     */
    @PostMapping
    public ResponseEntity<?> createSetting(@RequestBody Settings setting) {
        try {
            Settings savedSetting = settingsService.saveSetting(setting);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedSetting);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            e.printStackTrace(); // Log the full stack trace
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Internal server error: " + e.getMessage()));
        }
    }
    
    /**
     * Update setting by ID
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateSetting(@PathVariable Long id, @RequestBody Settings setting) {
        try {
            Settings updatedSetting = settingsService.updateSetting(id, setting);
            return ResponseEntity.ok(updatedSetting);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    /**
     * Update setting by key
     */
    @PutMapping("/key/{key}")
    public ResponseEntity<?> updateSettingByKey(@PathVariable String key, @RequestBody Map<String, String> request) {
        try {
            String value = request.get("value");
            if (value == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Value is required"));
            }
            
            Settings updatedSetting = settingsService.updateSettingByKey(key, value);
            return ResponseEntity.ok(updatedSetting);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    /**
     * Delete setting by ID
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteSetting(@PathVariable Long id) {
        try {
            settingsService.deleteSetting(id);
            return ResponseEntity.ok(Map.of("message", "Setting deleted successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    /**
     * Delete setting by key
     */
    @DeleteMapping("/key/{key}")
    public ResponseEntity<?> deleteSettingByKey(@PathVariable String key) {
        try {
            settingsService.deleteSettingByKey(key);
            return ResponseEntity.ok(Map.of("message", "Setting deleted successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
