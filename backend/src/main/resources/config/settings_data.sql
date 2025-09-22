-- Default Settings Data for Payment Gateway Application
-- This script inserts common application settings

-- Insert General Settings
INSERT INTO settings (`setting_key`, `value`, `category`, `created_at`, `updated_at`) VALUES
('app_name', 'Payment Gateway', 'GENERAL', NOW(), NOW()),
('app_description', 'Secure payment processing platform for modern businesses', 'GENERAL', NOW(), NOW()),
('company_name', 'Payment Gateway Solutions', 'GENERAL', NOW(), NOW()),
('support_email', 'support@paymentgateway.com', 'GENERAL', NOW(), NOW()),
('contact_phone', '+1 (555) 123-4567', 'GENERAL', NOW(), NOW()),
('company_address', '123 Business St, Suite 100, City, State 12345', 'GENERAL', NOW(), NOW()),
('website_url', 'https://www.paymentgateway.com', 'GENERAL', NOW(), NOW()),
('logo_url', '/images/logo.png', 'GENERAL', NOW(), NOW()),
('favicon_url', '/images/favicon.ico', 'GENERAL', NOW(), NOW()),
('timezone', 'UTC', 'GENERAL', NOW(), NOW()),
('date_format', 'MM/dd/yyyy', 'GENERAL', NOW(), NOW()),
('currency', 'USD', 'GENERAL', NOW(), NOW()),
('currency_symbol', '$', 'GENERAL', NOW(), NOW());

-- Insert Security Settings
INSERT INTO settings (`setting_key`, `value`, `category`, `created_at`, `updated_at`) VALUES
('session_timeout', '30', 'SECURITY', NOW(), NOW()),
('max_login_attempts', '5', 'SECURITY', NOW(), NOW()),
('password_min_length', '8', 'SECURITY', NOW(), NOW()),
('password_require_uppercase', 'true', 'SECURITY', NOW(), NOW()),
('password_require_lowercase', 'true', 'SECURITY', NOW(), NOW()),
('password_require_numbers', 'true', 'SECURITY', NOW(), NOW()),
('password_require_special_chars', 'true', 'SECURITY', NOW(), NOW()),
('enable_2fa', 'false', 'SECURITY', NOW(), NOW()),
('jwt_expiration', '3600', 'SECURITY', NOW(), NOW()),
('refresh_token_expiration', '86400', 'SECURITY', NOW(), NOW()),
('enable_cors', 'true', 'SECURITY', NOW(), NOW()),
('allowed_origins', 'http://localhost:3000,http://localhost:8080', 'SECURITY', NOW(), NOW()),
('enable_csrf', 'true', 'SECURITY', NOW(), NOW()),
('max_file_upload_size', '10485760', 'SECURITY', NOW(), NOW());

-- Insert Payment Settings
INSERT INTO settings (`setting_key`, `value`, `category`, `created_at`, `updated_at`) VALUES
('payment_gateway_provider', 'stripe', 'PAYMENT', NOW(), NOW()),
('stripe_public_key', 'pk_test_your_stripe_public_key_here', 'PAYMENT', NOW(), NOW()),
('stripe_secret_key', 'sk_test_your_stripe_secret_key_here', 'PAYMENT', NOW(), NOW()),
('stripe_webhook_secret', 'whsec_your_webhook_secret_here', 'PAYMENT', NOW(), NOW()),
('paypal_client_id', 'your_paypal_client_id_here', 'PAYMENT', NOW(), NOW()),
('paypal_client_secret', 'your_paypal_client_secret_here', 'PAYMENT', NOW(), NOW()),
('paypal_mode', 'sandbox', 'PAYMENT', NOW(), NOW()),
('default_currency', 'USD', 'PAYMENT', NOW(), NOW()),
('supported_currencies', 'USD,EUR,GBP,CAD,AUD', 'PAYMENT', NOW(), NOW()),
('minimum_payment_amount', '1.00', 'PAYMENT', NOW(), NOW()),
('maximum_payment_amount', '10000.00', 'PAYMENT', NOW(), NOW()),
('payment_timeout', '300', 'PAYMENT', NOW(), NOW()),
('enable_payment_retry', 'true', 'PAYMENT', NOW(), NOW()),
('max_payment_retries', '3', 'PAYMENT', NOW(), NOW()),
('refund_policy_days', '30', 'PAYMENT', NOW(), NOW());

-- Insert Notification Settings
INSERT INTO settings (`setting_key`, `value`, `category`, `created_at`, `updated_at`) VALUES
('smtp_host', 'smtp.gmail.com', 'NOTIFICATION', NOW(), NOW()),
('smtp_port', '587', 'NOTIFICATION', NOW(), NOW()),
('smtp_username', 'your_email@gmail.com', 'NOTIFICATION', NOW(), NOW()),
('smtp_password', 'your_app_password', 'NOTIFICATION', NOW(), NOW()),
('smtp_use_tls', 'true', 'NOTIFICATION', NOW(), NOW()),
('from_email', 'noreply@paymentgateway.com', 'NOTIFICATION', NOW(), NOW()),
('from_name', 'Payment Gateway', 'NOTIFICATION', NOW(), NOW()),
('enable_email_notifications', 'true', 'NOTIFICATION', NOW(), NOW()),
('enable_sms_notifications', 'false', 'NOTIFICATION', NOW(), NOW()),
('sms_provider', 'twilio', 'NOTIFICATION', NOW(), NOW()),
('twilio_account_sid', 'your_twilio_account_sid', 'NOTIFICATION', NOW(), NOW()),
('twilio_auth_token', 'your_twilio_auth_token', 'NOTIFICATION', NOW(), NOW()),
('twilio_phone_number', '+1234567890', 'NOTIFICATION', NOW(), NOW()),
('enable_push_notifications', 'false', 'NOTIFICATION', NOW(), NOW()),
('notification_batch_size', '100', 'NOTIFICATION', NOW(), NOW()),
('notification_retry_attempts', '3', 'NOTIFICATION', NOW(), NOW());

-- Insert Feature Flags
INSERT INTO settings (`setting_key`, `value`, `category`, `created_at`, `updated_at`) VALUES
('enable_user_registration', 'true', 'GENERAL', NOW(), NOW()),
('enable_guest_checkout', 'false', 'GENERAL', NOW(), NOW()),
('enable_multi_currency', 'true', 'GENERAL', NOW(), NOW()),
('enable_recurring_payments', 'false', 'GENERAL', NOW(), NOW()),
('enable_payment_analytics', 'true', 'GENERAL', NOW(), NOW()),
('enable_audit_logging', 'true', 'SECURITY', NOW(), NOW()),
('enable_rate_limiting', 'true', 'SECURITY', NOW(), NOW()),
('enable_api_documentation', 'true', 'GENERAL', NOW(), NOW()),
('maintenance_mode', 'false', 'GENERAL', NOW(), NOW()),
('debug_mode', 'false', 'GENERAL', NOW(), NOW());

-- Insert UI/UX Settings
INSERT INTO settings (`setting_key`, `value`, `category`, `created_at`, `updated_at`) VALUES
('theme_primary_color', '#3B82F6', 'GENERAL', NOW(), NOW()),
('theme_secondary_color', '#6B7280', 'GENERAL', NOW(), NOW()),
('theme_success_color', '#10B981', 'GENERAL', NOW(), NOW()),
('theme_warning_color', '#F59E0B', 'GENERAL', NOW(), NOW()),
('theme_error_color', '#EF4444', 'GENERAL', NOW(), NOW()),
('items_per_page', '10', 'GENERAL', NOW(), NOW()),
('enable_dark_mode', 'false', 'GENERAL', NOW(), NOW()),
('default_language', 'en', 'GENERAL', NOW(), NOW()),
('supported_languages', 'en,es,fr,de', 'GENERAL', NOW(), NOW()),
('enable_animations', 'true', 'GENERAL', NOW(), NOW());
