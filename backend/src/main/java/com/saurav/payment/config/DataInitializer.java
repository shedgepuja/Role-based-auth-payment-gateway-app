package com.saurav.payment.config;

import com.saurav.payment.user.Role;
import com.saurav.payment.user.User;
import com.saurav.payment.services.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserService userService;

    @Override
    public void run(String... args) throws Exception {
        // Create default users if they don't exist
        createDefaultUsers();
    }

    private void createDefaultUsers() {
        try {
            // Check if superadmin exists
            if (userService.findByEmailOrUsername("superadmin@example.com").isEmpty()) {
                User superAdmin = userService.createUser(
                    "superadmin", 
                    "superadmin@example.com", 
                    "superadmin123", 
                    Role.SUPER_ADMIN
                );
                log.info("Created SUPER_ADMIN user: {}", superAdmin.getUsername());
            }

            // Check if admin exists
            if (userService.findByEmailOrUsername("admin@example.com").isEmpty()) {
                User admin = userService.createUser(
                    "admin", 
                    "admin@example.com", 
                    "admin123", 
                    Role.ADMIN
                );
                log.info("Created ADMIN user: {}", admin.getUsername());
            }

            // Check if regular user exists
            if (userService.findByEmailOrUsername("user@example.com").isEmpty()) {
                User user = userService.createUser(
                    "user", 
                    "user@example.com", 
                    "user123", 
                    Role.USER
                );
                log.info("Created USER: {}", user.getUsername());
            }

            log.info("Default users initialization completed");
        } catch (Exception e) {
            log.error("Error creating default users: {}", e.getMessage());
        }
    }
}


    