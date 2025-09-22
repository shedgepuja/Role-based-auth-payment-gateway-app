package com.saurav.payment.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) throws ServletException {
        String path = request.getRequestURI();
        return isStaticResource(path) || isPublicEndpoint(path);
    }
    
    private boolean isStaticResource(String path) {
        return path.startsWith("/css/") || 
               path.startsWith("/js/") || 
               path.startsWith("/assets/") || 
               path.startsWith("/public/") || 
               path.startsWith("/static/") ||
               path.startsWith("/images/") ||
               path.endsWith(".css") ||
               path.endsWith(".js") ||
               path.endsWith(".png") ||
               path.endsWith(".jpg") ||
               path.endsWith(".jpeg") ||
               path.endsWith(".gif") ||
               path.endsWith(".svg") ||
               path.endsWith(".ico");
    }
    
    private boolean isPublicEndpoint(String path) {
        return path.startsWith("/api/auth/") || 
               path.startsWith("/api/test/") ||
               path.startsWith("/h2-console/") ||
               path.equals("/") ||
               path.equals("/index.html") ||
               path.equals("/login.html") ||
               path.equals("/login") ||
               path.equals("/signin") ||
               path.equals("/test-login.html");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        final String authHeader = request.getHeader("Authorization");
        final String jwt;
        final String username;

        String requestURI = request.getRequestURI();
        log.debug("Processing request: {} {}", request.getMethod(), requestURI);

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            // Try reading from cookie named AUTH_TOKEN for browser-based requests
            jakarta.servlet.http.Cookie[] cookies = request.getCookies();
            String cookieToken = null;
            if (cookies != null) {
                for (jakarta.servlet.http.Cookie c : cookies) {
                    if ("AUTH_TOKEN".equals(c.getName())) {
                        cookieToken = c.getValue();
                        break;
                    }
                }
            }
            if (cookieToken == null) {
                log.debug("No Authorization header or AUTH_TOKEN cookie for request: {}", requestURI);
                filterChain.doFilter(request, response);
                return;
            }
            jwt = cookieToken;
        } else {
            jwt = authHeader.substring(7);
        }
        log.debug("Extracted JWT token for request: {}", requestURI);

        try {
            username = jwtService.extractUsername(jwt);
            log.debug("Extracted username from JWT: {}", username);
            
            if (!jwtService.isTokenValid(jwt)) {
                log.warn("Invalid JWT token for user: {}", username);
                filterChain.doFilter(request, response);
                return;
            }
        } catch (Exception e) {
            log.error("Error processing JWT token: {}", e.getMessage());
            filterChain.doFilter(request, response);
            return;
        }

        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);
                log.debug("Loaded user details for: {} with authorities: {}", username, userDetails.getAuthorities());
                
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                        userDetails,
                        null,
                        userDetails.getAuthorities()
                );
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authToken);
                
                log.debug("Successfully authenticated user: {} for request: {}", username, requestURI);
            } catch (Exception e) {
                log.error("Error loading user details for username: {}, error: {}", username, e.getMessage());
            }
        }
        
        filterChain.doFilter(request, response);
    }
}


