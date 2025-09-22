-- Insert test users with encrypted passwords
-- Password for superadmin: superadmin123
-- Password for admin: admin123
-- Password for user: user123

-- NOTE: Users are now created by DataInitializer.java, so we don't need to insert them here
-- The DataInitializer creates users with proper BCrypt-encoded passwords

-- Use standard INSERT syntax for H2
-- These are BCrypt hashes for the actual passwords
-- INSERT INTO users (username, email, password, role, active) VALUES
-- ('superadmin', 'superadmin@example.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', 'SUPER_ADMIN', true),
-- ('admin', 'admin@example.com', '$2a$10$8K1p/a0dL1LXMIgoEDFrwOfgqwAGcwZQe9KXg3h2pKZ1BxZExQqKq', 'ADMIN', true),
-- ('user', 'user@example.com', '$2a$10$8K1p/a0dL1LXMIgoEDFrwOfgqwAGcwZQe9KXg3h2pKZ1BxZExQqKq', 'USER', true);

-- Insert sample categories
INSERT INTO categories (name, description, active, sort_order, created_at, updated_at) VALUES
('Technology', 'Technology related posts and articles', true, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Business', 'Business and finance related content', true, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Lifestyle', 'Lifestyle and personal development content', true, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Education', 'Educational content and tutorials', true, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Health', 'Health and wellness related posts', true, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert sample blogs
INSERT INTO blogs (title, description, featured_image, active, featured, sort_order, created_at, updated_at) VALUES
('Getting Started with Spring Boot', 'A comprehensive guide to building web applications with Spring Boot framework', '/images/spring-boot.jpg', true, true, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Modern Web Development Trends', 'Exploring the latest trends and technologies in web development', '/images/web-dev.jpg', true, false, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Database Design Best Practices', 'Essential principles for designing efficient and scalable databases', '/images/database.jpg', true, true, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('API Development with REST', 'Building robust RESTful APIs for modern applications', '/images/api.jpg', true, false, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Security in Web Applications', 'Implementing security best practices in web development', '/images/security.jpg', true, false, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert sample posts
INSERT INTO posts (title, content, featured_image, published, published_at, category_id, blog_id, created_at, updated_at) VALUES
('Spring Boot Tutorial Part 1', 'Learn the basics of Spring Boot framework and how to create your first application', '/images/spring-tutorial.jpg', true, CURRENT_TIMESTAMP, 1, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('React vs Vue.js Comparison', 'A detailed comparison between React and Vue.js for modern web development', '/images/react-vue.jpg', true, CURRENT_TIMESTAMP, 1, 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Database Optimization Techniques', 'Essential techniques for optimizing database performance and queries', '/images/db-optimization.jpg', true, CURRENT_TIMESTAMP, 2, 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('RESTful API Design Principles', 'Best practices for designing clean and maintainable REST APIs', '/images/rest-api.jpg', true, CURRENT_TIMESTAMP, 1, 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Web Security Fundamentals', 'Understanding common web vulnerabilities and how to prevent them', '/images/web-security.jpg', true, CURRENT_TIMESTAMP, 1, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert sample services
INSERT INTO services (name, description, short_description, slug, price, featured_image, active, featured, sort_order, duration_minutes, created_at, updated_at) VALUES
('Web Development', 'Complete web application development using modern technologies', 'Full-stack web development services', 'web-development', 2500.00, '/images/web-dev-service.jpg', true, true, 1, 120, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Mobile App Development', 'Native and cross-platform mobile application development', 'iOS and Android app development', 'mobile-app-development', 3500.00, '/images/mobile-dev-service.jpg', true, true, 2, 180, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Database Design', 'Professional database design and optimization services', 'Database architecture and optimization', 'database-design', 1500.00, '/images/db-design-service.jpg', true, false, 3, 90, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('API Development', 'RESTful API development and integration services', 'Custom API development and integration', 'api-development', 2000.00, '/images/api-dev-service.jpg', true, false, 4, 100, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Security Audit', 'Comprehensive security audit and vulnerability assessment', 'Security testing and vulnerability assessment', 'security-audit', 3000.00, '/images/security-audit-service.jpg', true, true, 5, 150, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert permissions for SUPER_ADMIN (using the format the application expects)
INSERT INTO user_permissions (user_id, permission, granted) VALUES
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'blog:view', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'blog:create', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'blog:update', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'blog:delete', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'category:view', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'category:create', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'category:update', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'category:delete', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'service:view', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'service:create', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'service:update', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'service:delete', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'post:view', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'post:create', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'post:update', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'post:delete', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'agent:view', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'agent:create', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'agent:update', true),
((SELECT id FROM users WHERE email = 'superadmin@example.com'), 'agent:delete', true);

-- Insert permissions for ADMIN
INSERT INTO user_permissions (user_id, permission, granted) VALUES
((SELECT id FROM users WHERE email = 'admin@example.com'), 'blog:view', true),
((SELECT id FROM users WHERE email = 'admin@example.com'), 'blog:create', true),
((SELECT id FROM users WHERE email = 'admin@example.com'), 'blog:update', true),
((SELECT id FROM users WHERE email = 'admin@example.com'), 'category:view', true),
((SELECT id FROM users WHERE email = 'admin@example.com'), 'category:create', true),
((SELECT id FROM users WHERE email = 'admin@example.com'), 'category:update', true),
((SELECT id FROM users WHERE email = 'admin@example.com'), 'service:view', true),
((SELECT id FROM users WHERE email = 'admin@example.com'), 'service:create', true),
((SELECT id FROM users WHERE email = 'admin@example.com'), 'service:update', true),
((SELECT id FROM users WHERE email = 'admin@example.com'), 'post:view', true),
((SELECT id FROM users WHERE email = 'admin@example.com'), 'post:create', true),
((SELECT id FROM users WHERE email = 'admin@example.com'), 'post:update', true),
((SELECT id FROM users WHERE email = 'admin@example.com'), 'agent:view', true),
((SELECT id FROM users WHERE email = 'admin@example.com'), 'agent:create', true),
((SELECT id FROM users WHERE email = 'admin@example.com'), 'agent:update', true);

-- Insert permissions for USER
INSERT INTO user_permissions (user_id, permission, granted) VALUES
((SELECT id FROM users WHERE email = 'user@example.com'), 'blog:view', true),
((SELECT id FROM users WHERE email = 'user@example.com'), 'category:view', true),
((SELECT id FROM users WHERE email = 'user@example.com'), 'service:view', true),
((SELECT id FROM users WHERE email = 'user@example.com'), 'post:view', true),
((SELECT id FROM users WHERE email = 'user@example.com'), 'agent:view', true);

-- Note: The password hashes above correspond to the actual passwords mentioned at the top
-- superadmin123 -> $2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa
-- admin123 -> $2a$10$8K1p/a0dL1LXMIgoEDFrwOfgqwAGcwZQe9KXg3h2pKZ1BxZExQqKq
-- user123 -> $2a$10$8K1p/a0dL1LXMIgoEDFrwOfgqwAGcwZQe9KXg3h2pKZ1BxZExQqKq
