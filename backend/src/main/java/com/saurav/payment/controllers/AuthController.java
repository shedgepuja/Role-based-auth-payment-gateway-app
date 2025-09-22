package com.saurav.payment.controllers;

import com.saurav.payment.security.JwtService;
import com.saurav.payment.user.User;
import com.saurav.payment.services.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    @GetMapping("/csrf-token")
    public ResponseEntity<?> getCsrfToken(HttpServletRequest request) {
        CsrfToken csrf = (CsrfToken) request.getAttribute(CsrfToken.class.getName());
        Map<String, String> response = new HashMap<>();
        if (csrf != null) {
            response.put("token", csrf.getToken());
            response.put("headerName", csrf.getHeaderName());
        }
        return ResponseEntity.ok(response);
    }

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserService userService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getIdentifier(), request.getPassword())
        );
        SecurityContextHolder.getContext().setAuthentication(auth);

        User user = userService.findByEmailOrUsername(request.getIdentifier()).orElseThrow();
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", user.getRole().name());
        claims.put("username", user.getUsername());

        String access = jwtService.generateAccessToken(user.getEmail(), claims);
        String refresh = jwtService.generateRefreshToken(user.getEmail());

        Map<String, Object> resp = new HashMap<>();
        resp.put("accessToken", access);
        resp.put("refreshToken", refresh);
        resp.put("role", user.getRole().name());
        resp.put("username", user.getUsername());
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/debug-login")
    public ResponseEntity<?> debugLogin(@RequestBody LoginRequest request) {
        try {
            System.out.println("Debug login attempt for identifier: " + request.getIdentifier());
            System.out.println("Debug password: " + request.getPassword());
            
            // Return the request data for debugging
            Map<String, Object> resp = new HashMap<>();
            resp.put("success", true);
            resp.put("message", "Debug login received");
            resp.put("identifier", request.getIdentifier());
            resp.put("passwordLength", request.getPassword().length());
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            System.err.println("Debug login error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }
    
    @PostMapping("/form-login")
    public ResponseEntity<?> formLogin(@RequestBody LoginRequest request) {
        try {
            // Enhanced logging for debugging
            System.out.println("===== FORM LOGIN ATTEMPT =====");
            System.out.println("Identifier: " + request.getIdentifier());
            System.out.println("Password length: " + (request.getPassword() != null ? request.getPassword().length() : "null"));
            
            // Validate request fields
            if (request.getIdentifier() == null || request.getIdentifier().trim().isEmpty()) {
                System.err.println("Login failed: Identifier is null or empty");
                Map<String, Object> resp = new HashMap<>();
                resp.put("success", false);
                resp.put("message", "Identifier cannot be empty");
                return ResponseEntity.badRequest().body(resp);
            }
            
            if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
                System.err.println("Login failed: Password is null or empty");
                Map<String, Object> resp = new HashMap<>();
                resp.put("success", false);
                resp.put("message", "Password cannot be empty");
                return ResponseEntity.badRequest().body(resp);
            }
            
            // Check if user exists first
            var userOpt = userService.findByEmailOrUsername(request.getIdentifier());
            if (userOpt.isEmpty()) {
                System.err.println("User not found: " + request.getIdentifier());
                Map<String, Object> resp = new HashMap<>();
                resp.put("success", false);
                resp.put("message", "User not found. Please try one of these default users:\n" +
                    "- superadmin (email: superadmin@example.com) / superadmin123\n" +
                    "- admin (email: admin@example.com) / admin123\n" +
                    "- user (email: user@example.com) / user123");
                return ResponseEntity.badRequest().body(resp);
            }
            
            User user = userOpt.get();
            System.out.println("Found user: " + user.getUsername() + " with role: " + user.getRole());
            
            try {
                Authentication auth = authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(request.getIdentifier(), request.getPassword())
                );
                SecurityContextHolder.getContext().setAuthentication(auth);
                System.out.println("Authentication successful for user: " + user.getUsername());
            } catch (Exception e) {
                System.err.println("Authentication failed: " + e.getMessage());
                Map<String, Object> resp = new HashMap<>();
                resp.put("success", false);
                resp.put("message", "Invalid password. Default users are:\n" +
                    "- superadmin (email: superadmin@example.com) / superadmin123\n" +
                    "- admin (email: admin@example.com) / admin123\n" +
                    "- user (email: user@example.com) / user123");
                return ResponseEntity.status(401).body(resp);
            }
            
            // Return redirect URL based on role
            String redirectUrl;
            switch (user.getRole()) {
                case SUPER_ADMIN:
                    redirectUrl = "/super-admin-dashboard.html";
                    break;
                case ADMIN:
                    redirectUrl = "/admin-dashboard.html";
                    break;
                default:
                    redirectUrl = "/user-dashboard.html";
                    break;
            }

            Map<String, Object> claims = new HashMap<>();
            claims.put("role", user.getRole().name());
            claims.put("username", user.getUsername());
            
            String accessToken = jwtService.generateAccessToken(user.getEmail(), claims);
            String refreshToken = jwtService.generateRefreshToken(user.getEmail());

            Map<String, Object> resp = new HashMap<>();
            resp.put("success", true);
            resp.put("redirectUrl", redirectUrl);
            resp.put("role", user.getRole().name());
            resp.put("username", user.getUsername());
            resp.put("accessToken", accessToken);
            resp.put("refreshToken", refreshToken);
            resp.put("message", "Login successful");
            System.out.println("Login successful for user: " + user.getUsername());

            // Set HttpOnly cookie so browser includes token on subsequent HTML/resource requests
            org.springframework.http.ResponseCookie cookie = org.springframework.http.ResponseCookie.from("AUTH_TOKEN", accessToken)
                .httpOnly(true)
                .path("/")
                .maxAge(60 * 60) // 1 hour
                .sameSite("Lax")
                .build();

            return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.SET_COOKIE, cookie.toString())
                .body(resp);
        } catch (Exception e) {
            System.err.println("Login error: " + e.getMessage());
            e.printStackTrace();
            Map<String, Object> resp = new HashMap<>();
            resp.put("success", false);
            resp.put("message", "Login failed. Please try again with:\n" +
                "- superadmin (email: superadmin@example.com) / superadmin123\n" +
                "- admin (email: admin@example.com) / admin123\n" +
                "- user (email: user@example.com) / user123");
            return ResponseEntity.badRequest().body(resp);
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@RequestBody RefreshRequest request) {
        String email = jwtService.extractUsername(request.getRefreshToken());
        Map<String, Object> claims = new HashMap<>();
        userService.findByEmailOrUsername(email).ifPresent(u -> {
            claims.put("role", u.getRole().name());
            claims.put("username", u.getUsername());
        });
        String newAccess = jwtService.generateAccessToken(email, claims);
        Map<String, Object> resp = new HashMap<>();
        resp.put("accessToken", newAccess);
        return ResponseEntity.ok(resp);
    }

    
    @GetMapping("/check-users")
    public ResponseEntity<?> checkUsers() {
        try {
            List<User> users = userService.listAll();
            Map<String, Object> resp = new HashMap<>();
            resp.put("totalUsers", users.size());
            resp.put("users", users.stream().map(u -> Map.of(
                "id", u.getId(),
                "username", u.getUsername(),
                "email", u.getEmail(),
                "role", u.getRole().name()
            )).collect(java.util.stream.Collectors.toList()));
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @Data
    public static class LoginRequest {
        @NotBlank
        private String identifier; // email or username
        @NotBlank
        private String password;
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request, HttpServletResponse response) {
        // 1. Invalidate the HttpSession
        if (request.getSession(false) != null) {
            request.getSession().invalidate();
        }
        
        // 2. Clear the SecurityContext
        SecurityContextHolder.clearContext();
        
        // 3. Clear the AUTH_TOKEN cookie
        org.springframework.http.ResponseCookie cookie = org.springframework.http.ResponseCookie.from("AUTH_TOKEN", "")
                .httpOnly(true)
                .path("/")
                .maxAge(0) // Expire immediately
                .sameSite("Lax")
                .build();
        
        Map<String, Object> resp = new HashMap<>();
        resp.put("success", true);
        resp.put("message", "Logged out successfully");
        resp.put("redirectUrl", "/login.html?logout");
        
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.SET_COOKIE, cookie.toString())
                .body(resp);
    }

    @Data
    public static class RefreshRequest {
        @NotBlank
        private String refreshToken;
    }
}


