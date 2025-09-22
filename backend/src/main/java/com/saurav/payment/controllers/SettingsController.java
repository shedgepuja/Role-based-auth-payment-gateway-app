package com.saurav.payment.controllers;

import com.saurav.payment.models.Settings;
import com.saurav.payment.services.SettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.util.List;
import java.util.Map;

@Controller
@RequestMapping("/admin/settings")
@RequiredArgsConstructor
public class SettingsController {
    
    private final SettingsService settingsService;
    
    // ========== THYMELEAF PAGES ==========
    
    /**
     * Display settings list page
     */
    @GetMapping
    public String settingsList(Model model) {
        List<Settings> settings = settingsService.getAllSettings();
        model.addAttribute("settings", settings);
        model.addAttribute("categories", Settings.SettingCategory.values());
        return "settings-list";
    }
    
    /**
     * Display create settings form
     */
    @GetMapping("/create")
    public String createSettingsForm(Model model) {
        model.addAttribute("setting", new Settings());
        model.addAttribute("categories", Settings.SettingCategory.values());
        model.addAttribute("isEdit", false);
        return "settings-form";
    }
    
    /**
     * Display edit settings form
     */
    @GetMapping("/edit/{id}")
    public String editSettingsForm(@PathVariable Long id, Model model, RedirectAttributes redirectAttributes) {
        try {
            Settings foundSetting = settingsService.getSettingById(id);
            
            model.addAttribute("setting", foundSetting);
            model.addAttribute("categories", Settings.SettingCategory.values());
            model.addAttribute("isEdit", true);
            return "settings-form";
        } catch (IllegalArgumentException e) {
            redirectAttributes.addFlashAttribute("error", e.getMessage());
            return "redirect:/admin/settings";
        }
    }
    
    /**
     * Handle settings form submission (create/update)
     */
    @PostMapping("/save")
    public String saveSettings(@ModelAttribute Settings setting, 
                              @RequestParam(required = false) Long id,
                              RedirectAttributes redirectAttributes) {
        try {
            if (id != null) {
                // Update existing setting
                settingsService.updateSetting(id, setting);
                redirectAttributes.addFlashAttribute("success", "Setting updated successfully!");
            } else {
                // Create new setting
                settingsService.saveSetting(setting);
                redirectAttributes.addFlashAttribute("success", "Setting created successfully!");
            }
        } catch (IllegalArgumentException e) {
            redirectAttributes.addFlashAttribute("error", e.getMessage());
            return "redirect:/admin/settings/create";
        }
        
        return "redirect:/admin/settings";
    }
    
    /**
     * Delete setting
     */
    @PostMapping("/delete/{id}")
    public String deleteSetting(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        try {
            settingsService.deleteSetting(id);
            redirectAttributes.addFlashAttribute("success", "Setting deleted successfully!");
        } catch (IllegalArgumentException e) {
            redirectAttributes.addFlashAttribute("error", e.getMessage());
        }
        
        return "redirect:/admin/settings";
    }
    
    // ========== REST APIs ==========
    
    /**
     * Get all settings (REST API)
     */
    @GetMapping("/api")
    @ResponseBody
    public ResponseEntity<List<Settings>> getAllSettings() {
        List<Settings> settings = settingsService.getAllSettings();
        return ResponseEntity.ok(settings);
    }
    
    /**
     * Get settings by category (REST API)
     */
    @GetMapping("/api/category/{category}")
    @ResponseBody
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
     * Get setting by key (REST API)
     */
    @GetMapping("/api/key/{key}")
    @ResponseBody
    public ResponseEntity<Settings> getSettingByKey(@PathVariable String key) {
        try {
            Settings setting = settingsService.getSettingByKey(key);
            return ResponseEntity.ok(setting);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    /**
     * Create new setting (REST API)
     */
    @PostMapping("/api")
    @ResponseBody
    public ResponseEntity<?> createSetting(@RequestBody Settings setting) {
        try {
            Settings savedSetting = settingsService.saveSetting(setting);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedSetting);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    /**
     * Update setting (REST API)
     */
    @PutMapping("/api/{id}")
    @ResponseBody
    public ResponseEntity<?> updateSetting(@PathVariable Long id, @RequestBody Settings setting) {
        try {
            Settings updatedSetting = settingsService.updateSetting(id, setting);
            return ResponseEntity.ok(updatedSetting);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    /**
     * Update setting by key (REST API)
     */
    @PutMapping("/api/key/{key}")
    @ResponseBody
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
     * Delete setting (REST API)
     */
    @DeleteMapping("/api/{id}")
    @ResponseBody
    public ResponseEntity<?> deleteSetting(@PathVariable Long id) {
        try {
            settingsService.deleteSetting(id);
            return ResponseEntity.ok(Map.of("message", "Setting deleted successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    /**
     * Delete setting by key (REST API)
     */
    @DeleteMapping("/api/key/{key}")
    @ResponseBody
    public ResponseEntity<?> deleteSettingByKey(@PathVariable String key) {
        try {
            settingsService.deleteSettingByKey(key);
            return ResponseEntity.ok(Map.of("message", "Setting deleted successfully"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
