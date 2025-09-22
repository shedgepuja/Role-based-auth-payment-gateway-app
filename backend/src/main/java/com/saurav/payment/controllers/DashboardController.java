package com.saurav.payment.controllers;

import com.saurav.payment.user.Role;
import com.saurav.payment.user.User;
import com.saurav.payment.services.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
@RequiredArgsConstructor
public class DashboardController {

    private final UserService userService;

    @GetMapping("/dashboard")
    public String dashboard() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            String username = auth.getName();
            User user = userService.findByEmailOrUsername(username).orElse(null);
            
            if (user != null) {
                switch (user.getRole()) {
                    case SUPER_ADMIN:
                        return "redirect:/super-admin-dashboard.html";
                    case ADMIN:
                        return "redirect:/admin-dashboard.html";
                    default:
                        return "redirect:/user-dashboard.html";
                }
            }
        }
        return "redirect:/login.html";
    }
}
