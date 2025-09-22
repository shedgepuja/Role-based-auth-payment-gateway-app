-- MySQL schema for Paymentgetway
CREATE DATABASE IF NOT EXISTS `Paymentgetway` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `Paymentgetway`;

-- Users table
CREATE TABLE IF NOT EXISTS `users` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(32) NOT NULL,
  `active` BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_username` (`username`),
  UNIQUE KEY `uk_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User permissions table
CREATE TABLE IF NOT EXISTS `user_permissions` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL,
  `permission` VARCHAR(50) NOT NULL,
  `granted` BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  UNIQUE KEY `uk_user_permission` (`user_id`, `permission`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Categories table
CREATE TABLE IF NOT EXISTS `categories` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `active` BOOLEAN NOT NULL DEFAULT TRUE,
  `sort_order` INT DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_categories_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Blogs table
CREATE TABLE IF NOT EXISTS `blogs` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `featured_image` VARCHAR(500),
  `active` BOOLEAN NOT NULL DEFAULT TRUE,
  `sort_order` INT DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_blogs_title` (`title`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Posts table
CREATE TABLE IF NOT EXISTS `posts` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(255) NOT NULL,
  `content` TEXT,
  `featured_image` VARCHAR(500),
  `published` BOOLEAN NOT NULL DEFAULT FALSE,
  `published_at` TIMESTAMP NULL,
  `category_id` BIGINT,
  `blog_id` BIGINT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_posts_title` (`title`),
  FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  FOREIGN KEY (`blog_id`) REFERENCES `blogs` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Services table
CREATE TABLE IF NOT EXISTS `services` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `short_description` VARCHAR(500),
  `price` DECIMAL(10,2),
  `featured_image` VARCHAR(500),
  `active` BOOLEAN NOT NULL DEFAULT TRUE,
  `featured` BOOLEAN NOT NULL DEFAULT FALSE,
  `sort_order` INT DEFAULT 0,
  `duration_minutes` INT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_services_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Agents table
CREATE TABLE IF NOT EXISTS `agents` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `first_name` VARCHAR(255) NOT NULL,
  `last_name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone_number` VARCHAR(50),
  `bio` TEXT,
  `profile_image` VARCHAR(500),
  `specialization` VARCHAR(255),
  `experience_years` INT,
  `active` BOOLEAN NOT NULL DEFAULT TRUE,
  `featured` BOOLEAN NOT NULL DEFAULT FALSE,
  `sort_order` INT DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_agents_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default permissions for Super Admin
INSERT INTO `user_permissions` (`user_id`, `permission`, `granted`) 
SELECT u.id, p.permission, TRUE
FROM `users` u, (
  SELECT 'blog:view' as permission UNION ALL
  SELECT 'blog:create' UNION ALL
  SELECT 'blog:update' UNION ALL
  SELECT 'blog:delete' UNION ALL
  SELECT 'category:view' UNION ALL
  SELECT 'category:create' UNION ALL
  SELECT 'category:update' UNION ALL
  SELECT 'category:delete' UNION ALL
  SELECT 'service:view' UNION ALL
  SELECT 'service:create' UNION ALL
  SELECT 'service:update' UNION ALL
  SELECT 'service:delete' UNION ALL
  SELECT 'post:view' UNION ALL
  SELECT 'post:create' UNION ALL
  SELECT 'post:update' UNION ALL
  SELECT 'post:delete' UNION ALL
  SELECT 'agent:view' UNION ALL
  SELECT 'agent:create' UNION ALL
  SELECT 'agent:update' UNION ALL
  SELECT 'agent:delete'
) p
WHERE u.role = 'SUPER_ADMIN';

-- Insert default permissions for Admin
INSERT INTO `user_permissions` (`user_id`, `permission`, `granted`) 
SELECT u.id, p.permission, TRUE
FROM `users` u, (
  SELECT 'blog:view' as permission UNION ALL
  SELECT 'blog:create' UNION ALL
  SELECT 'blog:update' UNION ALL
  SELECT 'category:view' UNION ALL
  SELECT 'category:create' UNION ALL
  SELECT 'category:update' UNION ALL
  SELECT 'service:view' UNION ALL
  SELECT 'service:create' UNION ALL
  SELECT 'service:update' UNION ALL
  SELECT 'post:view' UNION ALL
  SELECT 'post:create' UNION ALL
  SELECT 'post:update' UNION ALL
  SELECT 'agent:view' UNION ALL
  SELECT 'agent:create' UNION ALL
  SELECT 'agent:update'
) p
WHERE u.role = 'ADMIN';

-- Insert default permissions for User
INSERT INTO `user_permissions` (`user_id`, `permission`, `granted`) 
SELECT u.id, p.permission, TRUE
FROM `users` u, (
  SELECT 'blog:view' as permission UNION ALL
  SELECT 'category:view' UNION ALL
  SELECT 'service:view' UNION ALL
  SELECT 'post:view' UNION ALL
  SELECT 'agent:view'
) p
WHERE u.role = 'USER';
