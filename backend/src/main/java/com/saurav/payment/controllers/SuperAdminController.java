package com.saurav.payment.controllers;

import com.saurav.payment.user.Role;
import com.saurav.payment.user.User;
import com.saurav.payment.services.UserService;
import com.saurav.payment.services.SettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/super-admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class SuperAdminController {

    private final UserService userService;
    private final SettingsService settingsService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getSystemStats() {
        Map<String, Object> stats = new HashMap<>();
        
        // Get counts from user service
        long totalUsers = userService.countAllUsers();
        long totalAdmins = userService.countUsersByRole(Role.ADMIN);
        
        stats.put("totalUsers", totalUsers);
        stats.put("totalAdmins", totalAdmins);
        stats.put("totalCategories", 0);
        stats.put("totalPosts", 0);
        stats.put("totalBlogs", 0);
        stats.put("totalServices", 0);
        
        // Add application settings
        Map<String, String> appSettings = new HashMap<>();
        appSettings.put("appName", settingsService.getSettingValue("app_name", "Payment Gateway"));
        appSettings.put("companyName", settingsService.getSettingValue("company_name", "Payment Gateway Solutions"));
        appSettings.put("supportEmail", settingsService.getSettingValue("support_email", "support@paymentgateway.com"));
        appSettings.put("timezone", settingsService.getSettingValue("timezone", "UTC"));
        appSettings.put("currency", settingsService.getSettingValue("currency", "USD"));
        
        stats.put("appSettings", appSettings);
        
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/users")
    public ResponseEntity<Map<String, Object>> getAllUsersWithStats() {
        List<User> allUsers = userService.listAll();
        List<User> regularUsers = userService.getUsersByRole(Role.USER);
        List<User> admins = userService.getUsersByRole(Role.ADMIN);
        List<User> superAdmins = userService.getUsersByRole(Role.SUPER_ADMIN);
        
        Map<String, Object> response = new HashMap<>();
        response.put("users", regularUsers);
        response.put("admins", admins);
        response.put("superAdmins", superAdmins);
        response.put("totalUsers", allUsers.size());
        response.put("totalRegularUsers", regularUsers.size());
        response.put("totalAdmins", admins.size());
        response.put("totalSuperAdmins", superAdmins.size());
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/admins")
    public ResponseEntity<List<User>> getAllAdmins() {
        List<User> admins = userService.getUsersByRole(Role.ADMIN);
        return ResponseEntity.ok(admins);
    }

    @PostMapping("/users")
    public ResponseEntity<Map<String, Object>> createUser(@RequestBody CreateUserRequest request) {
        try {
            User user = userService.createUser(
                request.getUsername(), 
                request.getEmail(), 
                request.getPassword(), 
                Role.USER
            );
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "User created successfully",
                "user", user
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to create user: " + e.getMessage()
            ));
        }
    }

    @PostMapping("/admins")
    public ResponseEntity<Map<String, Object>> createAdmin(@RequestBody CreateUserRequest request) {
        try {
            User admin = userService.createUser(
                request.getUsername(), 
                request.getEmail(), 
                request.getPassword(), 
                Role.ADMIN
            );
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Admin created successfully",
                "admin", admin
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to create admin: " + e.getMessage()
            ));
        }
    }

    @PostMapping("/super-admins")
    public ResponseEntity<Map<String, Object>> createSuperAdmin(@RequestBody CreateUserRequest request) {
        try {
            User superAdmin = userService.createUser(
                request.getUsername(), 
                request.getEmail(), 
                request.getPassword(), 
                Role.SUPER_ADMIN
            );
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Super Admin created successfully",
                "superAdmin", superAdmin
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to create super admin: " + e.getMessage()
            ));
        }
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> updateUser(@PathVariable Long id, @RequestBody UpdateUserRequest request) {
        try {
            User user = userService.updateUser(id, request.getUsername(), request.getEmail());
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "User updated successfully",
                "user", user
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to update user: " + e.getMessage()
            ));
        }
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> deleteUser(@PathVariable Long id) {
        try {
            User user = userService.findById(id);
            if (user.getRole() == Role.SUPER_ADMIN) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Cannot delete Super Admin users"
                ));
            }
            
            userService.deleteUser(id);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "User deleted successfully"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to delete user: " + e.getMessage()
            ));
        }
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<Map<String, Object>> toggleUserStatus(@PathVariable Long id) {
        try {
            User user = userService.findById(id);
            boolean newStatus = !user.getActive();
            User updatedUser = userService.setActive(id, newStatus);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "User status updated to " + (newStatus ? "Active" : "Inactive"),
                "user", updatedUser
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Failed to update user status: " + e.getMessage()
            ));
        }
    }

    @PutMapping("/admins/{id}")
    public ResponseEntity<User> updateAdmin(@PathVariable Long id, @RequestBody UpdateUserRequest request) {
        User admin = userService.updateUser(id, request.getUsername(), request.getEmail());
        return ResponseEntity.ok(admin);
    }

    @DeleteMapping("/admins/{id}")
    public ResponseEntity<?> deleteAdmin(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/admins/{id}/activate")
    public ResponseEntity<User> activateAdmin(@PathVariable Long id) {
        return ResponseEntity.ok(userService.setActive(id, true));
    }

    @PatchMapping("/admins/{id}/deactivate")
    public ResponseEntity<User> deactivateAdmin(@PathVariable Long id) {
        return ResponseEntity.ok(userService.setActive(id, false));
    }

    // DTOs
    public static class CreateUserRequest {
        private String username;
        private String email;
        private String password;

        // Getters and setters
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class UpdateUserRequest {
        private String username;
        private String email;

        // Getters and setters
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
    }
    
    /**
     * Get all application settings
     */
    @GetMapping("/settings")
    public ResponseEntity<Map<String, Object>> getAllSettings() {
        Map<String, Object> response = new HashMap<>();
        
        // Get settings by category
        response.put("general", settingsService.getSettingsByCategory(com.saurav.payment.models.Settings.SettingCategory.GENERAL));
        response.put("security", settingsService.getSettingsByCategory(com.saurav.payment.models.Settings.SettingCategory.SECURITY));
        response.put("payment", settingsService.getSettingsByCategory(com.saurav.payment.models.Settings.SettingCategory.PAYMENT));
        response.put("notification", settingsService.getSettingsByCategory(com.saurav.payment.models.Settings.SettingCategory.NOTIFICATION));
        
        return ResponseEntity.ok(response);
    }
}
