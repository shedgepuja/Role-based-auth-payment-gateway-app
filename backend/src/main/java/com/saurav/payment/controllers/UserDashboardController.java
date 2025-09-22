package com.saurav.payment.controllers;

import com.saurav.payment.user.User;
import com.saurav.payment.services.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserDashboardController {

    private final UserService userService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            throw new org.springframework.security.access.AccessDeniedException("Authentication required");
        }
        User user = userService.findByEmailOrUsername(authentication.getName()).orElseThrow(() -> new org.springframework.security.access.AccessDeniedException("User not found"));
        
        Map<String, Object> resp = new HashMap<>();
        resp.put("totalSpent", 0);
        resp.put("successRate", 100);
        resp.put("balance", 0);
        resp.put("username", user.getUsername());
        resp.put("email", user.getEmail());
        
        return ResponseEntity.ok(resp);
    }
}