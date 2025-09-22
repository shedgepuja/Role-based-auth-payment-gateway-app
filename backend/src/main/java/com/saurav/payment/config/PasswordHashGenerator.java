package com.saurav.payment.config;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/**
 * Utility class to generate BCrypt password hashes for testing purposes
 * This is not meant for production use
 */
public class PasswordHashGenerator {
    
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        System.out.println("=== Password Hashes ===");
        System.out.println("superadmin123: " + encoder.encode("superadmin123"));
        System.out.println("admin123: " + encoder.encode("admin123"));
        System.out.println("user123: " + encoder.encode("user123"));
        
        // Verify the hashes
        System.out.println("\n=== Hash Verification ===");
        System.out.println("superadmin123 matches: " + encoder.matches("superadmin123", encoder.encode("superadmin123")));
        System.out.println("admin123 matches: " + encoder.matches("admin123", encoder.encode("admin123")));
        System.out.println("user123 matches: " + encoder.matches("user123", encoder.encode("user123")));
    }
}
