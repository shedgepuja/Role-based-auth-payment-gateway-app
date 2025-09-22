package com.saurav.payment.repositories;

import com.saurav.payment.models.Settings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SettingsRepository extends JpaRepository<Settings, Long> {
    
    /**
     * Find settings by category
     * @param category the setting category
     * @return list of settings in the specified category
     */
    List<Settings> findByCategory(Settings.SettingCategory category);
    
    /**
     * Find setting by key
     * @param settingKey the setting key
     * @return optional setting
     */
    Optional<Settings> findBySettingKey(String settingKey);
    
    /**
     * Check if setting exists by key
     * @param settingKey the setting key
     * @return true if exists, false otherwise
     */
    boolean existsBySettingKey(String settingKey);
    
    /**
     * Find settings by category ordered by setting key
     * @param category the setting category
     * @return list of settings ordered by setting key
     */
    List<Settings> findByCategoryOrderBySettingKey(Settings.SettingCategory category);
}
