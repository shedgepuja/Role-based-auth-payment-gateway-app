package com.saurav.payment.services;

import com.saurav.payment.models.Settings;
import com.saurav.payment.repositories.SettingsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class SettingsService {
    
    private final SettingsRepository settingsRepository;
    
    /**
     * Get all settings
     * @return list of all settings
     */
    @Transactional(readOnly = true)
    public List<Settings> getAllSettings() {
        return settingsRepository.findAll();
    }
    
    /**
     * Get settings by category
     * @param category the setting category
     * @return list of settings in the specified category
     */
    @Transactional(readOnly = true)
    public List<Settings> getSettingsByCategory(Settings.SettingCategory category) {
        return settingsRepository.findByCategoryOrderBySettingKey(category);
    }
    
    /**
     * Get setting by ID
     * @param id the setting id
     * @return setting
     * @throws IllegalArgumentException if setting not found
     */
    @Transactional(readOnly = true)
    public Settings getSettingById(Long id) {
        return settingsRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Setting with id " + id + " not found"));
    }
    
    /**
     * Get setting by key
     * @param settingKey the setting key
     * @return setting
     * @throws IllegalArgumentException if setting not found
     */
    @Transactional(readOnly = true)
    public Settings getSettingByKey(String settingKey) {
        return settingsRepository.findBySettingKey(settingKey)
                .orElseThrow(() -> new IllegalArgumentException("Setting with key '" + settingKey + "' not found"));
    }
    
    /**
     * Get setting by key (optional)
     * @param settingKey the setting key
     * @return optional setting
     */
    @Transactional(readOnly = true)
    public Optional<Settings> getSettingByKeyOptional(String settingKey) {
        return settingsRepository.findBySettingKey(settingKey);
    }
    
    /**
     * Get setting value by key
     * @param settingKey the setting key
     * @return setting value or null if not found
     */
    @Transactional(readOnly = true)
    public String getSettingValue(String settingKey) {
        return getSettingByKeyOptional(settingKey)
                .map(Settings::getValue)
                .orElse(null);
    }
    
    /**
     * Get setting value by key with default
     * @param settingKey the setting key
     * @param defaultValue default value if setting not found
     * @return setting value or default value
     */
    @Transactional(readOnly = true)
    public String getSettingValue(String settingKey, String defaultValue) {
        return getSettingByKeyOptional(settingKey)
                .map(Settings::getValue)
                .orElse(defaultValue);
    }
    
    /**
     * Save a new setting
     * @param setting the setting to save
     * @return saved setting
     * @throws IllegalArgumentException if setting with same key already exists
     */
    public Settings saveSetting(Settings setting) {
        if (settingsRepository.existsBySettingKey(setting.getSettingKey())) {
            throw new IllegalArgumentException("Setting with key '" + setting.getSettingKey() + "' already exists");
        }
        return settingsRepository.save(setting);
    }
    
    /**
     * Update an existing setting
     * @param id the setting id
     * @param setting the updated setting data
     * @return updated setting
     * @throws IllegalArgumentException if setting not found
     */
    public Settings updateSetting(Long id, Settings setting) {
        Settings existingSetting = settingsRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Setting with id " + id + " not found"));
        
        // Check if key is being changed and if new key already exists
        if (!existingSetting.getSettingKey().equals(setting.getSettingKey()) && 
            settingsRepository.existsBySettingKey(setting.getSettingKey())) {
            throw new IllegalArgumentException("Setting with key '" + setting.getSettingKey() + "' already exists");
        }
        
        existingSetting.setSettingKey(setting.getSettingKey());
        existingSetting.setValue(setting.getValue());
        existingSetting.setCategory(setting.getCategory());
        
        return settingsRepository.save(existingSetting);
    }
    
    /**
     * Update setting by key
     * @param settingKey the setting key
     * @param value the new value
     * @return updated setting
     * @throws IllegalArgumentException if setting not found
     */
    public Settings updateSettingByKey(String settingKey, String value) {
        Settings setting = settingsRepository.findBySettingKey(settingKey)
                .orElseThrow(() -> new IllegalArgumentException("Setting with key '" + settingKey + "' not found"));
        
        setting.setValue(value);
        return settingsRepository.save(setting);
    }
    
    /**
     * Delete a setting
     * @param id the setting id
     * @throws IllegalArgumentException if setting not found
     */
    public void deleteSetting(Long id) {
        if (!settingsRepository.existsById(id)) {
            throw new IllegalArgumentException("Setting with id " + id + " not found");
        }
        settingsRepository.deleteById(id);
    }
    
    /**
     * Delete setting by key
     * @param settingKey the setting key
     * @throws IllegalArgumentException if setting not found
     */
    public void deleteSettingByKey(String settingKey) {
        Settings setting = settingsRepository.findBySettingKey(settingKey)
                .orElseThrow(() -> new IllegalArgumentException("Setting with key '" + settingKey + "' not found"));
        settingsRepository.delete(setting);
    }
    
    /**
     * Check if setting exists
     * @param settingKey the setting key
     * @return true if exists, false otherwise
     */
    @Transactional(readOnly = true)
    public boolean settingExists(String settingKey) {
        return settingsRepository.existsBySettingKey(settingKey);
    }
}
