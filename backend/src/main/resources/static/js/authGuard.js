// Authentication Guard for Dashboard Pages
class AuthGuard {
    constructor() {
        this.token = localStorage.getItem('accessToken');
        this.refreshToken = localStorage.getItem('refreshToken');
        this.userRole = localStorage.getItem('userRole');
        this.username = localStorage.getItem('username');
        
        // Initialize the guard
        this.init();
    }

    init() {
        console.log('=== AUTH GUARD DEBUG ===');
        console.log('AuthGuard initializing...');
        console.log('Current URL:', window.location.href);
        console.log('Current pathname:', window.location.pathname);
        console.log('Token:', this.token ? 'exists (length: ' + this.token.length + ')' : 'none');
        console.log('RefreshToken:', this.refreshToken ? 'exists' : 'none');
        console.log('Role:', this.userRole);
        console.log('Username:', this.username);
        console.log('LocalStorage contents:', {
            accessToken: localStorage.getItem('accessToken') ? 'exists' : 'none',
            refreshToken: localStorage.getItem('refreshToken') ? 'exists' : 'none',
            userRole: localStorage.getItem('userRole'),
            username: localStorage.getItem('username')
        });
        
        // Check if this is a protected page
        const isProtected = this.isProtectedPage();
        console.log('Is protected page:', isProtected);
        
        if (isProtected) {
            console.log('Protected page detected, checking authentication...');
            // Immediately hide dashboard content and show loading
            this.showLoadingState();
            
            // Check if user is authenticated
            const isAuth = this.isAuthenticated();
            console.log('Is authenticated:', isAuth);
            
            if (!isAuth) {
                console.log('User not authenticated, redirecting to login');
                this.redirectToLogin();
                return;
            }

            console.log('User authenticated, validating token and permissions...');
            // Validate token and check permissions
            this.validateTokenAndPermissions();
        } else {
            console.log('Not a protected page, checking if user should be redirected...');
            // If user is on index.html but has auth, redirect to appropriate dashboard
            if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
                if (this.isAuthenticated()) {
                    console.log('User is authenticated on index page, redirecting to dashboard...');
                    this.redirectBasedOnRole();
                    return;
                } else {
                    console.log('User not authenticated on index page, showing index content...');
                    // Show the index page content for unauthenticated users
                    this.initializeIndexPage();
                    return;
                }
            }
        }
    }

    isAuthenticated() {
        return this.token !== null && this.token !== undefined;
    }

    hasRole(role) {
        return this.userRole === role;
    }

    hasAnyRole(...roles) {
        return roles.includes(this.userRole);
    }

    async validateTokenAndPermissions() {
        console.log('Validating token and permissions...');
        try {
            console.log('Making request to /api/users/me with token:', this.token ? 'exists' : 'none');
            
            const response = await fetch('/api/users/me', {
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                }
            });

            console.log('Response status:', response.status);
            console.log('Response ok:', response.ok);

            if (response.ok) {
                console.log('Token is valid, checking page permissions...');
                // Token is valid, check page permissions
                this.checkPagePermissions();
            } else if (response.status === 401) {
                console.log('Token expired (401), attempting refresh...');
                // Token expired, try to refresh
                if (await this.refreshAccessToken()) {
                    console.log('Token refreshed successfully, checking permissions...');
                    this.checkPagePermissions();
                } else {
                    console.log('Token refresh failed, redirecting to login');
                    this.redirectToLogin();
                }
            } else {
                console.log('Unexpected response status:', response.status, 'redirecting to login');
                this.redirectToLogin();
            }
        } catch (error) {
            console.error('Token validation failed:', error);
            this.redirectToLogin();
        }
    }

    async refreshAccessToken() {
        if (!this.refreshToken) {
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
                this.clearAuthData();
                return false;
            }
        } catch (error) {
            console.error('Token refresh failed:', error);
            this.clearAuthData();
            return false;
        }
    }

    checkPagePermissions() {
        console.log('Checking page permissions...');
        const currentPage = window.location.pathname;
        console.log('Current page:', currentPage);
        console.log('User role:', this.userRole);
        
        // Define page access rules
        const pageAccessRules = {
            '/super-admin-dashboard.html': ['SUPER_ADMIN'],
            '/admin-dashboard.html': ['SUPER_ADMIN', 'ADMIN'],
            '/user-dashboard.html': ['SUPER_ADMIN', 'ADMIN', 'USER'],
            '/services.html': ['SUPER_ADMIN', 'ADMIN', 'USER'],
            '/posts.html': ['SUPER_ADMIN', 'ADMIN'],
            '/blogs.html': ['SUPER_ADMIN', 'ADMIN'],
            '/categories.html': ['SUPER_ADMIN', 'ADMIN']
        };

        console.log('Page access rules:', pageAccessRules);
        console.log('Rules for current page:', pageAccessRules[currentPage]);

        // Check if current page has access rules
        if (pageAccessRules[currentPage]) {
            const allowedRoles = pageAccessRules[currentPage];
            console.log('Allowed roles for this page:', allowedRoles);
            console.log('User has any of these roles:', this.hasAnyRole(...allowedRoles));
            
            if (!this.hasAnyRole(...allowedRoles)) {
                console.log('Access denied - user does not have required role');
                this.showAccessDenied();
                return;
            }
        }

        console.log('Page access granted, initializing UI...');
        // Page access granted, initialize UI
        this.initializePage();
    }

    showAccessDenied() {
        const container = document.body;
        container.innerHTML = `
            <div class="min-h-screen flex items-center justify-center bg-gray-50">
                <div class="max-w-md w-full space-y-8 text-center">
                    <div class="text-red-600 text-6xl mb-4">🚫</div>
                    <h1 class="text-2xl font-bold text-gray-900">Access Denied</h1>
                    <p class="text-gray-600">You don't have permission to access this page.</p>
                    <div class="mt-6">
                        <button onclick="authGuard.redirectBasedOnRole()" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                            Go to Dashboard
                        </button>
                        <button onclick="authGuard.logout()" class="ml-3 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700">
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    initializePage() {
        console.log('Initializing protected page...');

        // Hide loading state
        this.hideLoadingState();

        // Show dashboard layout for protected pages
        const app = document.getElementById('app');
        const landingPage = document.getElementById('landingPage');
        const dashboardLayout = document.getElementById('dashboardLayout');
        
        console.log('App element found:', !!app);
        console.log('Landing page found:', !!landingPage);
        console.log('Dashboard layout found:', !!dashboardLayout);
        
        if (app) {
            console.log('Hiding app loading element');
            app.hidden = true;
        }
        
        if (landingPage) {
            console.log('Hiding landing page');
            landingPage.style.display = 'none';
        }
        
        if (dashboardLayout) {
            console.log('Showing dashboard layout');
            dashboardLayout.style.display = 'flex';
        }

        // Set user info in the UI
        this.setUserInfo();

        // Add logout functionality
        this.addLogoutHandlers();

        console.log('Dispatching authGuardReady event...');
        // Dispatch custom event for page initialization
        window.dispatchEvent(new Event('authGuardReady'));
        document.dispatchEvent(new CustomEvent('authGuardReady', {
            detail: {
                userRole: this.userRole,
                username: this.username
            }
        }));
        console.log('Protected page initialization complete');
    }

    initializeIndexPage() {
        console.log('Initializing index page for unauthenticated user...');
        
        // Hide loading state
        this.hideLoadingState();
        
        // Hide app loading and show landing page
        const app = document.getElementById('app');
        const landingPage = document.getElementById('landingPage');
        const dashboardLayout = document.getElementById('dashboardLayout');
        
        if (app) {
            console.log('Hiding app loading element');
            app.hidden = true;
        }
        
        if (dashboardLayout) {
            console.log('Hiding dashboard layout');
            dashboardLayout.style.display = 'none';
        }
        
        if (landingPage) {
            console.log('Showing landing page');
            landingPage.style.display = 'block';
        }
        
        // Dispatch event for index page initialization
        document.dispatchEvent(new CustomEvent('indexPageReady', {
            detail: {
                authenticated: false
            }
        }));
        
        console.log('Index page initialization complete');
    }

    setUserInfo() {
        // Set username and role in UI elements
        const usernameElements = document.querySelectorAll('[data-username]');
        const roleElements = document.querySelectorAll('[data-role]');
        
        usernameElements.forEach(element => {
            element.textContent = this.username;
        });
        
        roleElements.forEach(element => {
            element.textContent = this.userRole;
        });
    }

    addLogoutHandlers() {
        // Add logout functionality to logout buttons
        const logoutButtons = document.querySelectorAll('[data-logout]');
        logoutButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        });
    }

    redirectBasedOnRole() {
        let redirectUrl;
        switch (this.userRole) {
            case 'SUPER_ADMIN':
                redirectUrl = '/super-admin-dashboard.html';
                break;
            case 'ADMIN':
                redirectUrl = '/admin-dashboard.html';
                break;
            default:
                redirectUrl = '/user-dashboard.html';
                break;
        }
        window.location.href = redirectUrl;
    }

    redirectToLogin() {
        this.clearAuthData();
        window.location.href = '/login.html';
    }

    logout() {
        this.clearAuthData();
        window.location.href = '/login.html';
    }

    clearAuthData() {
        this.token = null;
        this.refreshToken = null;
        this.userRole = null;
        this.username = null;
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userRole');
        localStorage.removeItem('username');
    }

    // Get authorization header for API calls
    getAuthHeader() {
        return {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        };
    }

    isProtectedPage() {
        const currentPage = window.location.pathname;
        const protectedPages = [
            '/super-admin-dashboard.html',
            '/admin-dashboard.html', 
            '/user-dashboard.html',
            '/services.html',
            '/posts.html',
            '/blogs.html',
            '/categories.html'
        ];
        console.log('Checking if protected page:', currentPage, 'in', protectedPages);
        return protectedPages.includes(currentPage);
    }

    showLoadingState() {
        // Hide all dashboard content and show loading spinner
        const mainContent = document.querySelector('main');
        if (mainContent) {
            mainContent.style.display = 'none';
        }
        
        // Create and show loading spinner
        const loadingDiv = document.createElement('div');
        loadingDiv.id = 'authLoading';
        loadingDiv.innerHTML = `
            <div class="min-h-screen flex items-center justify-center bg-gray-50">
                <div class="text-center">
                    <div class="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
                    <p class="mt-4 text-gray-600">Verifying authentication...</p>
                </div>
            </div>
        `;
        document.body.appendChild(loadingDiv);
    }

    hideLoadingState() {
        // Remove loading spinner
        const loadingDiv = document.getElementById('authLoading');
        if (loadingDiv) {
            loadingDiv.remove();
        }
        
        // Show dashboard content
        const mainContent = document.querySelector('main');
        if (mainContent) {
            mainContent.style.display = 'block';
        }
    }
}

// Create global instance
const authGuard = new AuthGuard();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthGuard;
}
