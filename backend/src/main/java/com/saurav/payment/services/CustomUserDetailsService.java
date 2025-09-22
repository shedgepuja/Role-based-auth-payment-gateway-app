package com.saurav.payment.services;

import com.saurav.payment.user.User;
import com.saurav.payment.repositories.UserRepository;
import com.saurav.payment.user.UserPermissionRepository;
import com.saurav.payment.user.Permission;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.List;
import java.util.ArrayList;
import java.util.Set;
import java.util.HashSet;

@Service
@RequiredArgsConstructor
@Slf4j
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final UserPermissionRepository userPermissionRepository;

    @Override
    public UserDetails loadUserByUsername(String usernameOrEmail) throws UsernameNotFoundException {
        log.debug("Loading user by username/email: {}", usernameOrEmail);
        
        User user = userRepository.findByEmail(usernameOrEmail)
                .or(() -> userRepository.findByUsername(usernameOrEmail))
                .orElseThrow(() -> new UsernameNotFoundException("User not found with identifier: " + usernameOrEmail));

        log.debug("Found user: {} with role: {}", user.getUsername(), user.getRole());

        Collection<GrantedAuthority> authorities = getAuthorities(user);
        
        log.debug("User authorities: {}", authorities);

        return new org.springframework.security.core.userdetails.User(
                user.getEmail(), // Use email as the principal for consistency
                user.getPassword(),
                user.getActive(),
                true, // accountNonExpired
                true, // credentialsNonExpired
                true, // accountNonLocked
                authorities
        );
    }

    private Collection<GrantedAuthority> getAuthorities(User user) {
        Set<GrantedAuthority> authorities = new HashSet<>();
        
        // Add role-based authority
        authorities.add(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));
        
        // Add default permissions based on role (these are hardcoded to avoid database issues)
        switch (user.getRole()) {
            case SUPER_ADMIN:
                authorities.addAll(getAllPermissions());
                break;
            case ADMIN:
                authorities.addAll(getAdminPermissions());
                break;
            case USER:
                authorities.addAll(getUserPermissions());
                break;
        }
        
        // Try to add specific user permissions from database, but don't fail if there's an error
        try {
            userPermissionRepository.findByUserAndGranted(user, true)
                    .forEach(userPermission -> 
                        authorities.add(new SimpleGrantedAuthority(userPermission.getPermission().getPermission())));
        } catch (Exception e) {
            log.warn("Could not load user-specific permissions for user {}: {}", user.getUsername(), e.getMessage());
            // Continue with default permissions
        }
        
        return authorities;
    }

    private Collection<GrantedAuthority> getAllPermissions() {
        List<GrantedAuthority> permissions = new ArrayList<>();
        for (Permission permission : Permission.values()) {
            permissions.add(new SimpleGrantedAuthority(permission.getPermission()));
        }
        return permissions;
    }

    private Collection<GrantedAuthority> getAdminPermissions() {
        return List.of(
            new SimpleGrantedAuthority(Permission.BLOG_VIEW.getPermission()),
            new SimpleGrantedAuthority(Permission.BLOG_CREATE.getPermission()),
            new SimpleGrantedAuthority(Permission.BLOG_UPDATE.getPermission()),
            new SimpleGrantedAuthority(Permission.CATEGORY_VIEW.getPermission()),
            new SimpleGrantedAuthority(Permission.CATEGORY_CREATE.getPermission()),
            new SimpleGrantedAuthority(Permission.CATEGORY_UPDATE.getPermission()),
            new SimpleGrantedAuthority(Permission.SERVICE_VIEW.getPermission()),
            new SimpleGrantedAuthority(Permission.SERVICE_CREATE.getPermission()),
            new SimpleGrantedAuthority(Permission.SERVICE_UPDATE.getPermission()),
            new SimpleGrantedAuthority(Permission.POST_VIEW.getPermission()),
            new SimpleGrantedAuthority(Permission.POST_CREATE.getPermission()),
            new SimpleGrantedAuthority(Permission.POST_UPDATE.getPermission()),
            new SimpleGrantedAuthority(Permission.AGENT_VIEW.getPermission()),
            new SimpleGrantedAuthority(Permission.AGENT_CREATE.getPermission()),
            new SimpleGrantedAuthority(Permission.AGENT_UPDATE.getPermission())
        );
    }

    private Collection<GrantedAuthority> getUserPermissions() {
        return List.of(
            new SimpleGrantedAuthority(Permission.BLOG_VIEW.getPermission()),
            new SimpleGrantedAuthority(Permission.CATEGORY_VIEW.getPermission()),
            new SimpleGrantedAuthority(Permission.SERVICE_VIEW.getPermission()),
            new SimpleGrantedAuthority(Permission.POST_VIEW.getPermission()),
            new SimpleGrantedAuthority(Permission.AGENT_VIEW.getPermission())
        );
    }
}