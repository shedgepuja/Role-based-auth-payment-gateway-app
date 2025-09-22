package com.saurav.payment.controllers;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class RootController {

    /**
     * Handle root path requests
     * Redirect to login page for unauthenticated users
     */
    @GetMapping("/")
    public String root() {
        return "redirect:/login.html";
    }
    
    /**
     * Handle index.html requests
     * Redirect to login page
     */
    @GetMapping("/index.html")
    public String index() {
        return "redirect:/login.html";
    }
}
