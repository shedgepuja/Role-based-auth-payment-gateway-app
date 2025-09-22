# Settings Module Documentation

## Overview

The Settings Module provides a comprehensive solution for managing application configuration settings in your Spring Boot application. It includes both REST APIs and a web-based admin interface for managing settings.

## Features

- ✅ **Entity Management**: Complete JPA entity with validation
- ✅ **Repository Layer**: Spring Data JPA repository with custom queries
- ✅ **Service Layer**: Business logic with CRUD operations
- ✅ **REST APIs**: Full CRUD operations via REST endpoints
- ✅ **Web Interface**: Thymeleaf-based admin interface
- ✅ **Security**: Role-based access control (Admin/Super Admin)
- ✅ **Categories**: Organized settings by category (General, Security, Payment, Notification)
- ✅ **Auditing**: Automatic timestamp management
- ✅ **Integration**: Example integration with existing controllers

## Architecture

```
Settings Module
├── Entity (Settings.java)
├── Repository (SettingsRepository.java)
├── Service (SettingsService.java)
├── Controller (SettingsController.java)
├── Templates
│   ├── settings-list.html
│   └── settings-form.html
└── Data (settings_data.sql)
```

## Database Schema

```sql
CREATE TABLE settings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    `key` VARCHAR(255) UNIQUE NOT NULL,
    `value` TEXT NOT NULL,
    category ENUM('GENERAL', 'SECURITY', 'PAYMENT', 'NOTIFICATION') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## API Endpoints

### REST APIs

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/api/settings` | Get all settings | Authenticated |
| GET | `/api/settings/category/{category}` | Get settings by category | Authenticated |
| GET | `/api/settings/key/{key}` | Get setting by key | Authenticated |
| POST | `/api/settings` | Create new setting | Admin/Super Admin |
| PUT | `/api/settings/{id}` | Update setting | Admin/Super Admin |
| PUT | `/api/settings/key/{key}` | Update setting by key | Admin/Super Admin |
| DELETE | `/api/settings/{id}` | Delete setting | Admin/Super Admin |
| DELETE | `/api/settings/key/{key}` | Delete setting by key | Admin/Super Admin |

### Web Interface

| Endpoint | Description | Access |
|----------|-------------|---------|
| `/admin/settings` | Settings list page | Admin/Super Admin |
| `/admin/settings/create` | Create setting form | Admin/Super Admin |
| `/admin/settings/edit/{id}` | Edit setting form | Admin/Super Admin |
| `/admin/settings/save` | Save setting (POST) | Admin/Super Admin |
| `/admin/settings/delete/{id}` | Delete setting (POST) | Admin/Super Admin |

## Usage Examples

### 1. Using SettingsService in Your Code

```java
@Service
public class MyService {
    
    @Autowired
    private SettingsService settingsService;
    
    public void doSomething() {
        // Get a setting value with default
        String appName = settingsService.getSettingValue("app_name", "Default App");
        
        // Get a setting value (returns null if not found)
        String supportEmail = settingsService.getSettingValue("support_email");
        
        // Update a setting
        settingsService.updateSettingByKey("app_name", "My New App Name");
        
        // Get all settings in a category
        List<Settings> generalSettings = settingsService.getSettingsByCategory(
            Settings.SettingCategory.GENERAL
        );
    }
}
```

### 2. REST API Usage

```javascript
// Get all settings
fetch('/api/settings', {
    headers: {
        'Authorization': 'Bearer ' + token
    }
})
.then(response => response.json())
.then(settings => console.log(settings));

// Update a setting
fetch('/api/settings/key/app_name', {
    method: 'PUT',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
    },
    body: JSON.stringify({
        value: 'New App Name'
    })
});
```

### 3. Integration with Dashboard

The SuperAdminController now includes settings integration:

```java
@GetMapping("/stats")
public ResponseEntity<Map<String, Object>> getSystemStats() {
    Map<String, Object> stats = new HashMap<>();
    
    // Add application settings
    Map<String, String> appSettings = new HashMap<>();
    appSettings.put("appName", settingsService.getSettingValue("app_name", "Payment Gateway"));
    appSettings.put("companyName", settingsService.getSettingValue("company_name", "Payment Gateway Solutions"));
    
    stats.put("appSettings", appSettings);
    return ResponseEntity.ok(stats);
}
```

## Default Settings

The module comes with 50+ pre-configured settings organized by category:

### General Settings
- `app_name` - Application name
- `app_description` - Application description
- `company_name` - Company name
- `support_email` - Support contact email
- `timezone` - Application timezone
- `currency` - Default currency

### Security Settings
- `session_timeout` - Session timeout in minutes
- `max_login_attempts` - Maximum login attempts
- `password_min_length` - Minimum password length
- `enable_2fa` - Enable two-factor authentication

### Payment Settings
- `payment_gateway_provider` - Payment gateway provider
- `stripe_public_key` - Stripe public key
- `default_currency` - Default payment currency
- `minimum_payment_amount` - Minimum payment amount

### Notification Settings
- `smtp_host` - SMTP server host
- `smtp_port` - SMTP server port
- `enable_email_notifications` - Enable email notifications
- `from_email` - Default sender email

## Installation & Setup

### 1. Database Setup

Run the SQL script to create the settings table and insert default data:

```sql
-- The table will be created automatically by JPA
-- Run the settings_data.sql script to insert default settings
```

### 2. Access the Settings Interface

1. Start your Spring Boot application
2. Login as Admin or Super Admin
3. Navigate to `/admin/settings`
4. Manage your application settings

### 3. API Testing

Use the REST endpoints to integrate settings into your application:

```bash
# Get all settings
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:8080/api/settings

# Update a setting
curl -X PUT -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -d '{"value":"New Value"}' \
     http://localhost:8080/api/settings/key/app_name
```

## Security

- **Read Access**: All authenticated users can read settings
- **Write Access**: Only Admin and Super Admin roles can create/update/delete settings
- **Web Interface**: Only Admin and Super Admin can access the settings management pages

## Customization

### Adding New Categories

1. Update the `SettingCategory` enum in `Settings.java`:
```java
public enum SettingCategory {
    GENERAL("General"),
    SECURITY("Security"),
    PAYMENT("Payment"),
    NOTIFICATION("Notification"),
    CUSTOM("Custom"); // Add your category
}
```

### Adding Validation

Add custom validation to the Settings entity:
```java
@NotBlank(message = "Setting key is required")
@Pattern(regexp = "^[a-z][a-z0-9_]*$", message = "Key must be lowercase with underscores")
@Column(name = "key", nullable = false, unique = true)
private String key;
```

## Troubleshooting

### Common Issues

1. **Settings not loading**: Check if JPA auditing is enabled (`@EnableJpaAuditing`)
2. **Access denied**: Ensure user has Admin or Super Admin role
3. **Database errors**: Verify the settings table exists and has correct schema

### Debug Mode

Enable debug logging in `application.properties`:
```properties
logging.level.com.saurav.payment.services.SettingsService=DEBUG
logging.level.com.saurav.payment.controllers.SettingsController=DEBUG
```

## Contributing

To extend the Settings Module:

1. Add new methods to `SettingsService`
2. Update the controller with new endpoints
3. Add corresponding tests
4. Update documentation

## License

This Settings Module is part of the Payment Gateway project and follows the same license terms.
