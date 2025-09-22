package com.saurav.payment.controllers;

import com.saurav.payment.user.Role;
import com.saurav.payment.user.User;
import com.saurav.payment.services.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.isAuthenticated()) {
                String username = auth.getName();
                User user = userService.findByEmailOrUsername(username).orElse(null);
                
                if (user != null) {
                    Map<String, Object> userInfo = new HashMap<>();
                    userInfo.put("id", user.getId());
                    userInfo.put("username", user.getUsername());
                    userInfo.put("email", user.getEmail());
                    userInfo.put("role", user.getRole().name());
                    userInfo.put("authenticated", true);
                    
                    return ResponseEntity.ok(userInfo);
                }
            }
            
            return ResponseEntity.status(401).body(Map.of("authenticated", false));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN') or (hasAnyRole('SUPER_ADMIN','ADMIN') and #role == 'USER')")
    public ResponseEntity<?> listUsers(@RequestParam(value = "role", required = false) String role) {
        if (role == null || role.isBlank()) {
            return ResponseEntity.ok(userService.listAll());
        }
        Role parsed;
        try {
            parsed = Role.valueOf(role);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid role"));
        }
        List<User> users = userService.getUsersByRole(parsed);
        return ResponseEntity.ok(users);
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> createAdmin(@RequestBody CreateUserRequest req) {
        if (req.username() == null || req.email() == null || req.password() == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "username, email and password are required"));
        }
        User user = userService.createUser(req.username(), req.email(), req.password(), Role.ADMIN);
        return ResponseEntity.ok(user);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('SUPER_ADMIN') or (hasRole('ADMIN'))")
    public ResponseEntity<?> setActive(@PathVariable Long id, @RequestBody StatusRequest req) {
        User updated = userService.setActive(id, req.active());
        return ResponseEntity.ok(updated);
    }

    public static record CreateUserRequest(String username, String email, String password) {}
    public static record StatusRequest(boolean active) {}
}
