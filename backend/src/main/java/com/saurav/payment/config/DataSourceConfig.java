package com.saurav.payment.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.datasource.init.DataSourceInitializer;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;

import javax.sql.DataSource;

/**
 * Configuration class for database initialization
 * Ensures proper loading of schema.sql and data.sql files
 * 
 * NOTE: This is currently disabled to prevent conflicts with DataInitializer
 * The DataInitializer handles user creation with proper BCrypt passwords
 */
//@Configuration
public class DataSourceConfig {

    /**
     * Configures database initialization for both MySQL and H2 profiles
     * @param dataSource the configured datasource
     * @return DataSourceInitializer that handles SQL script execution
     */
    //@Bean
    public DataSourceInitializer dataSourceInitializer(DataSource dataSource) {
        ResourceDatabasePopulator resourceDatabasePopulator = new ResourceDatabasePopulator();
        
        // Add schema.sql for database schema creation
        resourceDatabasePopulator.addScript(new ClassPathResource("schema.sql"));
        
        // Add data.sql for initial data population
        resourceDatabasePopulator.addScript(new ClassPathResource("data.sql"));
        
        // Continue on error to prevent application startup failure
        resourceDatabasePopulator.setContinueOnError(true);
        
        DataSourceInitializer dataSourceInitializer = new DataSourceInitializer();
        dataSourceInitializer.setDataSource(dataSource);
        dataSourceInitializer.setDatabasePopulator(resourceDatabasePopulator);
        
        return dataSourceInitializer;
    }
}