// Dashboard Authentication Guard
// This script should be included in all dashboard HTML pages

document.addEventListener('DOMContentLoaded', function() {
    console.log('Dashboard auth guard loaded');
    
    // Check authentication
    const token = localStorage.getItem('accessToken');
    const role = localStorage.getItem('userRole');
    const currentPage = window.location.pathname;
    
    console.log('Current page:', currentPage);
    console.log('Token exists:', !!token);
    console.log('User role:', role);
    
    if (!token) {
        console.log('No token found, redirecting to login');
        window.location.href = '/login.html';
        return;
    }
    
    // Additional check: ensure we're not in a redirect loop
    if (window.location.href.includes('login.html')) {
        console.log('Already on login page, skipping auth check');
        return;
    }
    
    // Validate token by making an API call
    fetch('/api/users/me', {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        console.log('Token validation response:', response.status);
        
        if (!response.ok) {
            throw new Error('Token validation failed');
        }
        return response.json();
    })
    .then(data => {
        console.log('Token validation successful:', data);
        
        // Check role-based access
        if (currentPage.includes('super-admin-dashboard') && role !== 'SUPER_ADMIN') {
            console.log('Access denied: Super Admin required');
            alert('Access denied: Super Admin privileges required');
            window.location.href = '/login.html';
            return;
        }
        
        if (currentPage.includes('admin-dashboard') && !['ADMIN', 'SUPER_ADMIN'].includes(role)) {
            console.log('Access denied: Admin privileges required');
            alert('Access denied: Admin privileges required');
            window.location.href = '/login.html';
            return;
        }
        
        console.log('Access granted for role:', role);
        
        // Show user info in dashboard
        updateDashboardUserInfo(data);
    })
    .catch(error => {
        console.error('Authentication failed:', error);
        localStorage.clear();
        alert('Session expired. Please login again.');
        window.location.href = '/login.html';
    });
});

// Update dashboard with user information
function updateDashboardUserInfo(userData) {
    // Update username display if element exists
    const usernameElements = document.querySelectorAll('.username, #username, [data-username]');
    usernameElements.forEach(element => {
        element.textContent = userData.username || localStorage.getItem('username');
    });
    
    // Update role display if element exists
    const roleElements = document.querySelectorAll('.user-role, #user-role, [data-role]');
    roleElements.forEach(element => {
        element.textContent = userData.authorities?.find(auth => auth.startsWith('ROLE_'))?.replace('ROLE_', '') || localStorage.getItem('userRole');
    });
    
    console.log('Dashboard user info updated');
}

// Logout function
function logout() {
    console.log('Logging out...');
    localStorage.clear();
    window.location.href = '/login.html';
}

// Make logout function globally available
window.logout = logout;
