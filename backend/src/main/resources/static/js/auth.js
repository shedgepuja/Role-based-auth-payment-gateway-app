// Authentication utility functions
class AuthManager {
    constructor() {
        this.token = localStorage.getItem('accessToken');
        this.refreshToken = localStorage.getItem('refreshToken');
        this.userRole = localStorage.getItem('userRole');
        this.username = localStorage.getItem('username');
    }

    // Check if user is authenticated
    isAuthenticated() {
        return this.token !== null && this.token !== undefined;
    }

    // Check if user has a specific role
    hasRole(role) {
        return this.userRole === role;
    }

    // Check if user has any of the specified roles
    hasAnyRole(...roles) {
        return roles.includes(this.userRole);
    }

    // Check if user has permission for a specific action
    hasPermission(action) {
        // Super Admin has all permissions
        if (this.userRole === 'SUPER_ADMIN') return true;
        
        // Admin has most permissions except user management
        if (this.userRole === 'ADMIN') {
            return !action.includes('user:') && !action.includes('permission:');
        }
        
        // User has only view permissions
        if (this.userRole === 'USER') {
            return action.includes('view') || action.includes('read');
        }
        
        return false;
    }

    // Get user info
    getUserInfo() {
        return {
            token: this.token,
            refreshToken: this.refreshToken,
            role: this.userRole,
            username: this.username
        };
    }

    // Set user info
    setUserInfo(accessToken, refreshToken, role, username) {
        this.token = accessToken;
        this.refreshToken = refreshToken;
        this.userRole = role;
        this.username = username;
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('userRole', role);
        localStorage.setItem('username', username);
    }

    // Clear user info
    clearUserInfo() {
        this.token = null;
        this.refreshToken = null;
        this.userRole = null;
        this.username = null;
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userRole');
        localStorage.removeItem('username');
    }

    // Validate token and redirect if invalid
    validateToken() {
        if (!this.isAuthenticated()) {
            window.location.href = '/login.html';
            return false;
        }
        return true;
    }

    // Redirect based on role
    redirectBasedOnRole() {
        if (this.userRole === 'SUPER_ADMIN') {
            window.location.href = 'super-admin-dashboard.html';
        } else if (this.userRole === 'ADMIN') {
            window.location.href = 'admin-dashboard.html';
        } else {
            window.location.href = 'user-dashboard.html';
        }
    }

    // Get authorization header for API calls
    getAuthHeader() {
        return {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        };
    }

    // Refresh token
    async refreshAccessToken() {
        if (!this.refreshToken) {
            this.clearUserInfo();
            window.location.href = '/login.html';
            return false;
        }

        try {
            const response = await fetch('/api/auth/refresh', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ refreshToken: this.refreshToken })
            });

            if (response.ok) {
                const data = await response.json();
                this.token = data.accessToken;
                localStorage.setItem('accessToken', data.accessToken);
                return true;
            } else {
                this.clearUserInfo();
                window.location.href = '/login.html';
                return false;
            }
        } catch (error) {
            console.error('Token refresh failed:', error);
            this.clearUserInfo();
            window.location.href = '/login.html';
            return false;
        }
    }

    // Logout user
    logout() {
        this.clearUserInfo();
        window.location.href = 'login.html';
    }
}

// Create global instance
const authManager = new AuthManager();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthManager;
}
