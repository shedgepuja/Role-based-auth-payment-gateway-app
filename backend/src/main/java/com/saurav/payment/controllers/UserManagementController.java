package com.saurav.payment.controllers;

import com.saurav.payment.services.UserService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class UserManagementController {

    private final UserService userService;

    @GetMapping("/user-management/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal UserDetails principal) {
        Map<String, Object> resp = new HashMap<>();
        resp.put("email", principal.getUsername());
        return ResponseEntity.ok(resp);
    }

    @Data
    public static class CreateUserRequest {
        @NotBlank
        private String username;
        @Email
        @NotBlank
        private String email;
        @NotBlank
        private String password;
    }
}


