package com.saurav.payment.controllers;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

/**
 * Test controller to generate password hashes
 * This is for development/testing purposes only
 */
@RestController
@RequestMapping("/api/test")
public class PasswordTestController {
    
    @GetMapping("/password-hashes")
    public Map<String, Object> getPasswordHashes() {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        Map<String, Object> response = new HashMap<>();
        response.put("superadmin123", encoder.encode("superadmin123"));
        response.put("admin123", encoder.encode("admin123"));
        response.put("user123", encoder.encode("user123"));
        
        // Verify the hashes
        Map<String, Boolean> verification = new HashMap<>();
        verification.put("superadmin123", encoder.matches("superadmin123", encoder.encode("superadmin123")));
        verification.put("admin123", encoder.matches("admin123", encoder.encode("admin123")));
        verification.put("user123", encoder.matches("user123", encoder.encode("user123")));
        
        response.put("verification", verification);
        
        return response;
    }
}
