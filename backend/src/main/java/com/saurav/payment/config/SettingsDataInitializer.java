package com.saurav.payment.config;

import com.saurav.payment.models.Settings;
import com.saurav.payment.services.SettingsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class SettingsDataInitializer implements CommandLineRunner {
    
    private final SettingsService settingsService;
    
    @Override
    public void run(String... args) throws Exception {
        log.info("Initializing default settings...");
        
        // Check if settings already exist
        if (settingsService.settingExists("app_name")) {
            log.info("Settings already initialized, skipping...");
            return;
        }
        
        // Initialize essential settings if they don't exist
        initializeDefaultSettings();
        
        log.info("Default settings initialized successfully!");
    }
    
    private void initializeDefaultSettings() {
        try {
            // General Settings
            createSettingIfNotExists("app_name", "Payment Gateway", Settings.SettingCategory.GENERAL);
            createSettingIfNotExists("app_description", "Secure payment processing platform for modern businesses", Settings.SettingCategory.GENERAL);
            createSettingIfNotExists("company_name", "Payment Gateway Solutions", Settings.SettingCategory.GENERAL);
            createSettingIfNotExists("support_email", "support@paymentgateway.com", Settings.SettingCategory.GENERAL);
            createSettingIfNotExists("timezone", "UTC", Settings.SettingCategory.GENERAL);
            createSettingIfNotExists("currency", "USD", Settings.SettingCategory.GENERAL);
            
            // Security Settings
            createSettingIfNotExists("session_timeout", "30", Settings.SettingCategory.SECURITY);
            createSettingIfNotExists("max_login_attempts", "5", Settings.SettingCategory.SECURITY);
            createSettingIfNotExists("password_min_length", "8", Settings.SettingCategory.SECURITY);
            createSettingIfNotExists("enable_2fa", "false", Settings.SettingCategory.SECURITY);
            
            // Payment Settings
            createSettingIfNotExists("payment_gateway_provider", "stripe", Settings.SettingCategory.PAYMENT);
            createSettingIfNotExists("default_currency", "USD", Settings.SettingCategory.PAYMENT);
            createSettingIfNotExists("minimum_payment_amount", "1.00", Settings.SettingCategory.PAYMENT);
            
            // Notification Settings
            createSettingIfNotExists("enable_email_notifications", "true", Settings.SettingCategory.NOTIFICATION);
            createSettingIfNotExists("from_email", "noreply@paymentgateway.com", Settings.SettingCategory.NOTIFICATION);
            createSettingIfNotExists("smtp_host", "smtp.gmail.com", Settings.SettingCategory.NOTIFICATION);
            
        } catch (Exception e) {
            log.error("Error initializing default settings: {}", e.getMessage());
        }
    }
    
    private void createSettingIfNotExists(String key, String value, Settings.SettingCategory category) {
        try {
            if (!settingsService.settingExists(key)) {
                Settings setting = Settings.builder()
                        .settingKey(key)
                        .value(value)
                        .category(category)
                        .build();
                settingsService.saveSetting(setting);
                log.debug("Created setting: {} = {}", key, value);
            }
        } catch (Exception e) {
            log.warn("Could not create setting {}: {}", key, e.getMessage());
        }
    }
}
