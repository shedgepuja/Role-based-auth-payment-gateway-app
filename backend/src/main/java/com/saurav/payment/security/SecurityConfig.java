package com.saurav.payment.security;

import com.saurav.payment.user.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

import java.util.Arrays;

@Configuration
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final UserDetailsService userDetailsService;

    @Value("${app.cors.allowed-origins}")
    private String allowedOrigins;
    @Value("${app.cors.allowed-methods}")
    private String allowedMethods;
    @Value("${app.cors.allowed-headers}")
    private String allowedHeaders;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(reg -> reg
                        // Static resources MUST be first - Allow all static content
                        .requestMatchers("/css/**", "/js/**", "/assets/**", "/public/**", "/static/**", 
                                        "/images/**", "*.css", "*.js", "*.png", "*.jpg", "*.jpeg", "*.gif", "*.svg",
                                        "/favicon.ico").permitAll()
                        
                        // Public pages - Allow login pages and root
                        .requestMatchers("/", "/index.html", "/login.html", "/login", "/signin", "/test-login.html").permitAll()
                        
                        // Auth endpoints - All authentication related endpoints
                        .requestMatchers("/api/auth/**").permitAll()
                        
                        // Test endpoints (for development)
                        .requestMatchers("/api/test/**").permitAll()
                        
                        // H2 Console (for development)
                        .requestMatchers("/h2-console/**").permitAll()
                        
                        // SUPER_ADMIN access - Users and Admins management
                        .requestMatchers("/super-admin-dashboard.html", "/superadmin/dashboard").hasRole("SUPER_ADMIN")
                        .requestMatchers("/super-admin/**").hasRole("SUPER_ADMIN")
                        .requestMatchers("/users/**", "/admins/**").hasRole("SUPER_ADMIN")
                        
                        // ADMIN access - Content and services management
                        .requestMatchers("/admin-dashboard.html", "/admin-dashboard").hasAnyRole("SUPER_ADMIN", "ADMIN")
                        .requestMatchers("/categories/**", "/blogs/**", "/posts/**", 
                                        "/services/**", "/payments/**").hasAnyRole("SUPER_ADMIN", "ADMIN")
                        
                        // Settings management - Admin and Super Admin access
                        .requestMatchers("/admin/settings/**").hasAnyRole("SUPER_ADMIN", "ADMIN")
                        
                        // USER access - User dashboard and profile only
                        .requestMatchers("/user-dashboard.html", "/user-dashboard").hasRole("USER")
                        .requestMatchers("/profile/**").hasAnyRole("SUPER_ADMIN", "ADMIN", "USER")
                        
                        // API endpoints - role-based access control
                        
                        // User profile endpoints - all authenticated users can access their own profile
                        .requestMatchers(HttpMethod.GET, "/api/users/me").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/api/users/me").authenticated()
                        
                        // ADMIN API endpoints - Content and services management (including user creation for regular users)
                        // This must come BEFORE the /api/users/** rules to avoid conflicts
                        .requestMatchers("/api/admin/**").hasAnyRole("SUPER_ADMIN", "ADMIN")
                        
                        // SUPER_ADMIN API endpoints - User and Admin management
                        .requestMatchers("/api/super-admin/**").hasRole("SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/users/**").hasRole("SUPER_ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/users/**").hasRole("SUPER_ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/users/**").hasRole("SUPER_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/users/**").hasRole("SUPER_ADMIN")
                        .requestMatchers("/api/admins/**").hasRole("SUPER_ADMIN")
                        
                        // Categories API - Temporarily allow all access for testing
                        .requestMatchers("/api/categories/**").permitAll()
                        
                        // Blogs API - Temporarily allow all access for testing
                        .requestMatchers("/api/blogs/**").permitAll()
                        
                        // Posts API - Temporarily allow all access for testing
                        .requestMatchers("/api/posts/**").permitAll()
                        
                        // Services API - Temporarily allow all access for testing
                        .requestMatchers("/api/services/**").permitAll()
                        
                        // Settings API - Admin and Super Admin access for management, authenticated users for reading
                        .requestMatchers(HttpMethod.GET, "/api/settings/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/settings/**").hasAnyRole("SUPER_ADMIN", "ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/settings/**").hasAnyRole("SUPER_ADMIN", "ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/settings/**").hasAnyRole("SUPER_ADMIN", "ADMIN")
                        
                        // Dashboard endpoint - redirect based on role
                        .requestMatchers("/dashboard").authenticated()
                        
                        // Default - require authentication
                        .anyRequest().authenticated()
                )
                // Configure exception handling for authentication failures
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            String requestURI = request.getRequestURI();
                            
                            // For API requests, return JSON error
                            if (requestURI.startsWith("/api/")) {
                                response.setContentType("application/json");
                                response.setStatus(401);
                                response.getWriter().write("{\"error\":\"Unauthorized\",\"message\":\"Authentication required\"}");
                            } 
                            // For static resources, return 401 without redirect
                            else if (requestURI.startsWith("/css/") || requestURI.startsWith("/js/") || 
                                    requestURI.startsWith("/assets/") || requestURI.startsWith("/images/") ||
                                    requestURI.endsWith(".css") || requestURI.endsWith(".js") || 
                                    requestURI.endsWith(".png") || requestURI.endsWith(".jpg") || 
                                    requestURI.endsWith(".jpeg") || requestURI.endsWith(".gif") || 
                                    requestURI.endsWith(".svg") || requestURI.endsWith(".ico")) {
                                response.setStatus(401);
                                response.getWriter().write("Unauthorized");
                            } else {
                                // For HTML requests, redirect to login page
                                response.sendRedirect("/login.html");
                            }
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            String requestURI = request.getRequestURI();
                            
                            // For API requests, return JSON error
                            if (requestURI.startsWith("/api/")) {
                                response.setContentType("application/json");
                                response.setStatus(403);
                                response.getWriter().write("{\"error\":\"Forbidden\",\"message\":\"Insufficient privileges\"}");
                            } 
                            // For static resources, return 403 without redirect
                            else if (requestURI.startsWith("/css/") || requestURI.startsWith("/js/") || 
                                    requestURI.startsWith("/assets/") || requestURI.startsWith("/images/") ||
                                    requestURI.endsWith(".css") || requestURI.endsWith(".js") || 
                                    requestURI.endsWith(".png") || requestURI.endsWith(".jpg") || 
                                    requestURI.endsWith(".jpeg") || requestURI.endsWith(".gif") || 
                                    requestURI.endsWith(".svg") || requestURI.endsWith(".ico")) {
                                response.setStatus(403);
                                response.getWriter().write("Forbidden");
                            } else {
                                // For HTML requests, redirect based on user role
                                response.sendRedirect("/login.html?error=access_denied");
                            }
                        })
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowCredentials(true);
        config.setAllowedOrigins(Arrays.asList(allowedOrigins.split(",")));
        config.setAllowedMethods(Arrays.asList(allowedMethods.split(",")));
        config.setAllowedHeaders(Arrays.asList(allowedHeaders.split(",")));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return new CorsFilter(source);
    }
}


