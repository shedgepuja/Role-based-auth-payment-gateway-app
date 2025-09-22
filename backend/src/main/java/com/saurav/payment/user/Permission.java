package com.saurav.payment.user;

public enum Permission {
    // Blog permissions
    BLOG_VIEW("blog:view"),
    BLOG_CREATE("blog:create"),
    BLOG_UPDATE("blog:update"),
    BLOG_DELETE("blog:delete"),
    
    // Category permissions
    CATEGORY_VIEW("category:view"),
    CATEGORY_CREATE("category:create"),
    CATEGORY_UPDATE("category:update"),
    CATEGORY_DELETE("category:delete"),
    
    // Services permissions
    SERVICE_VIEW("service:view"),
    SERVICE_CREATE("service:create"),
    SERVICE_UPDATE("service:update"),
    SERVICE_DELETE("service:delete"),
    
    // Post permissions
    POST_VIEW("post:view"),
    POST_CREATE("post:create"),
    POST_UPDATE("post:update"),
    POST_DELETE("post:delete"),
    
    // Agent permissions
    AGENT_VIEW("agent:view"),
    AGENT_CREATE("agent:create"),
    AGENT_UPDATE("agent:update"),
    AGENT_DELETE("agent:delete");

    private final String permission;

    Permission(String permission) {
        this.permission = permission;
    }

    public String getPermission() {
        return permission;
    }
}
