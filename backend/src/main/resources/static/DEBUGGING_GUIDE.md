# Payment Gateway Debugging Guide

## What Was Fixed

### 1. CSS and JS File Paths ✅
- All CSS and JS files are correctly linked with proper relative paths
- `/assets/css/main.css` and `/assets/js/main.js` are properly referenced
- Tailwind CSS is loaded from CDN

### 2. API Base URL Configuration ✅
- API base URL is set to `/api` (relative path)
- This works for both localhost:8080 and localhost:8081
- Enhanced logging added to track API calls

### 3. Enhanced JavaScript Debugging ✅
- Added comprehensive console logging to all major components:
  - Component loader with detailed fetch logging
  - Authentication guard with step-by-step authentication flow
  - Dashboard app initialization tracking
  - API request/response logging

### 4. Routing and Authentication Flow ✅
- Fixed routing logic to handle both authenticated and unauthenticated users
- Index page now shows:
  - **Unauthenticated users**: Beautiful landing page with login prompt
  - **Authenticated users**: Automatic redirect to appropriate dashboard
- Protected pages properly validated with token verification

### 5. App Mounting ✅
- Fixed app mounting logic with proper element visibility control
- Added separate layouts for different states:
  - Loading state (spinner)
  - Landing page (for unauthenticated users)
  - Dashboard layout (for authenticated users)

## Testing Instructions

### 1. Basic Connectivity Test
Visit: `http://localhost:8081/test-simple.html`
- Should load immediately without authentication
- Shows basic URL/port information
- Proves HTML/CSS/JS serving works

### 2. Debug Information
Visit: `http://localhost:8081/debug-routing.html`
- Shows detailed URL and authentication information
- Test API connectivity
- Test component loading
- View real-time console logs

### 3. Index Page Test
Visit: `http://localhost:8081/` or `http://localhost:8081/index.html`

**Expected Behavior:**
- **If NOT logged in**: Shows beautiful landing page with "Login to Dashboard" button
- **If logged in**: Automatically redirects to appropriate dashboard based on role

### 4. Console Debugging

Open browser Developer Tools (F12) and check Console tab. You should see:

```
=== AUTH GUARD DEBUG ===
AuthGuard initializing...
Current URL: http://localhost:8081/
Current pathname: /
Token: none
Role: null
Username: null
LocalStorage contents: {accessToken: "none", refreshToken: "none", userRole: null, username: null}
Is protected page: false
Not a protected page, checking if user should be redirected...
User not authenticated on index page, showing index content...
Initializing index page for unauthenticated user...
Hiding app loading element
Hiding dashboard layout
Showing landing page
Index page initialization complete
```

### 5. Network Tab Debugging

In Developer Tools Network tab, you should see:
- `index.html` - Status 200
- `assets/css/main.css` - Status 200
- `js/authGuard.js` - Status 200
- `assets/js/main.js` - Status 200

## Common Issues and Solutions

### Issue: Blank White Page
**Symptoms**: Page loads but shows nothing
**Solution**: Check console for JavaScript errors. Most likely authentication redirect loop.

### Issue: 404 Errors for CSS/JS
**Symptoms**: Unstyled page, JavaScript not working
**Solution**: Verify Spring Boot is serving static files from `/static` directory

### Issue: Authentication Redirect Loop
**Symptoms**: Page keeps redirecting between login and dashboard
**Solution**: Clear localStorage: `localStorage.clear()` in browser console

### Issue: Components Not Loading
**Symptoms**: Sidebar/header missing, console shows 404 for `/components/*.html`
**Solution**: Verify component HTML files exist in `/static/components/` directory

## Manual Testing Steps

1. **Clear Browser Data**:
   ```javascript
   localStorage.clear();
   sessionStorage.clear();
   ```

2. **Visit Index Page**: `http://localhost:8081/`
   - Should show landing page
   - No JavaScript errors in console

3. **Test Login Flow**: Click "Login to Dashboard"
   - Should redirect to `/login.html`

4. **Test After Login**: After successful login
   - Should redirect to appropriate dashboard
   - Components should load properly
   - No console errors

## Debug URLs

- **Simple Test**: `/test-simple.html` - Basic connectivity
- **Debug Info**: `/debug-routing.html` - Detailed debugging
- **Index Page**: `/` or `/index.html` - Main application
- **Login Page**: `/login.html` - Authentication

## Expected Console Output Patterns

### Successful Index Load (Unauthenticated):
```
=== COMPONENT LOADER DEBUG ===
=== AUTH GUARD DEBUG ===
AuthGuard initializing...
Is protected page: false
Initializing index page for unauthenticated user...
Showing landing page
Index page initialization complete
```

### Successful Dashboard Load (Authenticated):
```
=== AUTH GUARD DEBUG ===
AuthGuard initializing...
Is protected page: true
User authenticated, validating token and permissions...
Token is valid, checking page permissions...
Page access granted, initializing UI...
Initializing protected page...
Showing dashboard layout
=== DASHBOARD APP DEBUG ===
AuthGuard ready - loading dashboard components
Component sidebar loaded successfully
Component header loaded successfully
Component dashboard loaded successfully
```

This comprehensive debugging setup should help identify exactly where the blank page issue occurs and provide clear steps to resolve it.
