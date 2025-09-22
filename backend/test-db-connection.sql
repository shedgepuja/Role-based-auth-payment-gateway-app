-- Test database connection and create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS paymentgetway;
USE paymentgetway;

-- Check if tables exist
SHOW TABLES;

-- Check categories table structure
DESCRIBE categories;

-- Check if sample data was inserted
SELECT * FROM categories;
