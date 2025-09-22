package com.saurav.payment.controllers;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth-test")
@RequiredArgsConstructor
@Slf4j
public class AuthTestController {

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }

        Map<String, Object> userInfo = new HashMap<>();
        userInfo.put("username", authentication.getName());
        userInfo.put("authorities", authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList()));
        userInfo.put("authenticated", authentication.isAuthenticated());
        userInfo.put("principal", authentication.getPrincipal().getClass().getSimpleName());

        log.info("Current user info: {}", userInfo);
        return ResponseEntity.ok(userInfo);
    }

    @GetMapping("/admin-test")
    @PreAuthorize("hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> adminTest(Authentication authentication) {
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Admin access granted!");
        response.put("user", authentication.getName());
        response.put("authorities", authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList()));
        
        log.info("Admin test accessed by: {}", authentication.getName());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/super-admin-test")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> superAdminTest(Authentication authentication) {
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Super Admin access granted!");
        response.put("user", authentication.getName());
        response.put("authorities", authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList()));
        
        log.info("Super Admin test accessed by: {}", authentication.getName());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/user-test")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN') or hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> userTest(Authentication authentication) {
        Map<String, Object> response = new HashMap<>();
        response.put("message", "User access granted!");
        response.put("user", authentication.getName());
        response.put("authorities", authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList()));
        
        log.info("User test accessed by: {}", authentication.getName());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/dashboard-access-test")
    public ResponseEntity<?> dashboardAccessTest(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Not authenticated"));
        }

        Map<String, Object> response = new HashMap<>();
        response.put("user", authentication.getName());
        response.put("authorities", authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList()));

        // Check which dashboards the user can access
        boolean canAccessSuperAdmin = authentication.getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_SUPER_ADMIN"));
        boolean canAccessAdmin = authentication.getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN") || auth.getAuthority().equals("ROLE_SUPER_ADMIN"));
        boolean canAccessUser = authentication.isAuthenticated();

        response.put("canAccessSuperAdminDashboard", canAccessSuperAdmin);
        response.put("canAccessAdminDashboard", canAccessAdmin);
        response.put("canAccessUserDashboard", canAccessUser);
        
        String recommendedDashboard = canAccessSuperAdmin ? "/super-admin-dashboard.html" :
                                    canAccessAdmin ? "/admin-dashboard.html" : "/user-dashboard.html";
        response.put("recommendedDashboard", recommendedDashboard);
        
        log.info("Dashboard access test for user: {} - Super Admin: {}, Admin: {}, User: {}", 
                authentication.getName(), canAccessSuperAdmin, canAccessAdmin, canAccessUser);
        
        return ResponseEntity.ok(response);
    }
}
