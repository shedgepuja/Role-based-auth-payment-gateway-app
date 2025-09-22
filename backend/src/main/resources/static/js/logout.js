// Logout functionality
function logout() {
    // Clear localStorage
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('username');
    
    // Make logout API call to clear server-side session/cookie
    fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`
        }
    })
    .then(response => response.json())
    .then(data => {
        console.log('Logout successful:', data);
        // Redirect to the URL specified by the server (with logout parameter)
        window.location.href = data.redirectUrl || '/login.html?logout';
    })
    .catch(error => {
        console.error('Logout error:', error);
        // Always redirect to login page regardless of API call result
        window.location.href = '/login.html?logout';
    });
}

// Force logout function (clears everything)
function forceLogout() {
    // Clear all possible authentication data
    localStorage.clear();
    sessionStorage.clear();
    
    // Clear all cookies
    document.cookie.split(";").forEach(function(c) { 
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
    });
    
    // Redirect to login
    window.location.href = '/login.html';
}

// Add logout event listeners when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Find all logout links/buttons and add event listeners
    const logoutElements = document.querySelectorAll('[data-action="logout"], .logout-link, #logoutBtn');
    logoutElements.forEach(element => {
        element.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    });
    
    // Add keyboard shortcut for logout (Ctrl+L)
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'l') {
            e.preventDefault();
            logout();
        }
    });
});
