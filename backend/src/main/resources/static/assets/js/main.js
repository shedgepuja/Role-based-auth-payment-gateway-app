// Main JavaScript for Payment Gateway Dashboard

class DashboardApp {
    constructor() {
        this.currentSection = 'dashboard';
        this.components = {};
        this.init();
    }

    async init() {
        console.log('=== DASHBOARD APP DEBUG ===');
        console.log('DashboardApp initializing...');
        console.log('Current URL:', window.location.href);
        
        // Wait for authentication guard to be ready
        document.addEventListener('authGuardReady', (event) => {
            console.log('AuthGuard ready event received:', event.detail);
            const { userRole, username } = event.detail;
            console.log('Initializing UI for user:', username, 'with role:', userRole);
            
            this.initializeUI(username);
            this.loadDashboardData();
            this.setupEventListeners();
        });
        
        console.log('DashboardApp waiting for authGuardReady event...');
    }

    initializeUI(username) {
        // Set user info
        const userInitial = document.getElementById('userInitial');
        const userName = document.getElementById('userName');
        
        if (username) {
            userInitial.textContent = username.charAt(0).toUpperCase();
            userName.textContent = username;
        }
    }

    setupEventListeners() {
        // Sidebar toggle
        const sidebarToggle = document.getElementById('sidebarToggle');
        const sidebar = document.getElementById('sidebar');
        
        if (sidebarToggle && sidebar) {
            sidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('collapsed');
            });
        }

        // Navigation
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const section = item.getAttribute('data-section');
                if (section) {
                    this.navigateToSection(section);
                }
            });
        });

        // Logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                localStorage.clear();
                window.location.href = '/login.html';
            });
        }

        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }

        // Right sidebar toggle
        const rightSidebarToggle = document.getElementById('rightSidebarToggle');
        const rightSidebar = document.getElementById('rightSidebar');
        const closeRightSidebar = document.getElementById('closeRightSidebar');
        
        if (rightSidebarToggle && rightSidebar) {
            rightSidebarToggle.addEventListener('click', () => {
                rightSidebar.classList.remove('translate-x-full');
            });
        }
        
        if (closeRightSidebar && rightSidebar) {
            closeRightSidebar.addEventListener('click', () => {
                rightSidebar.classList.add('translate-x-full');
            });
        }

        // Load saved theme
        this.loadSavedTheme();
    }

    async navigateToSection(section) {
        // Hide all sections
        const sections = ['dashboard', 'users', 'admins', 'categories', 'blogs', 'posts', 'services', 'settings'];
        sections.forEach(s => {
            const sectionElement = document.getElementById(s + 'Section');
            if (sectionElement) {
                sectionElement.classList.add('hidden');
            }
        });

        // Show selected section
        const selectedSection = document.getElementById(section + 'Section');
        if (selectedSection) {
            selectedSection.classList.remove('hidden');
            selectedSection.classList.add('fade-in');
        }

        // Update navigation active state
        this.updateNavigationState(section);

        // Update page title
        const pageTitle = document.getElementById('pageTitle');
        if (pageTitle) {
            pageTitle.textContent = section.charAt(0).toUpperCase() + section.slice(1);
        }

        // Load section-specific data
        await this.loadSectionData(section);
        
        this.currentSection = section;
    }

    updateNavigationState(section) {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
            const icon = item.querySelector('svg');
            if (icon) {
                icon.classList.remove('text-green-600');
                icon.classList.add('text-gray-500');
            }
        });

        const activeItem = document.querySelector(`[data-section="${section}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
            const icon = activeItem.querySelector('svg');
            if (icon) {
                icon.classList.remove('text-gray-500');
                icon.classList.add('text-green-600');
            }
        }
    }

    async loadSectionData(section) {
        try {
            switch(section) {
                case 'dashboard':
                    await this.loadDashboardData();
                    break;
                case 'users':
                    await this.loadUsers();
                    break;
                case 'settings':
                    await this.loadSettings();
                    break;
                default:
                    console.log(`Loading ${section} data...`);
            }
        } catch (error) {
            console.error(`Error loading ${section} data:`, error);
            this.showNotification(`Error loading ${section} data`, 'error');
        }
    }

    async loadDashboardData() {
        try {
            await Promise.all([
                this.loadStats(),
                this.loadUsers()
            ]);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showNotification('Error loading dashboard data', 'error');
        }
    }

    async loadStats() {
        try {
            const response = await fetch('/api/admin/stats', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            if (response.ok) {
                const stats = await response.json();
                const totalUsers = document.getElementById('totalUsers');
                if (totalUsers) totalUsers.textContent = stats.totalUsers || 0;
            }
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    async loadUsers() {
        try {
            const response = await fetch('/api/admin/users', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            if (response.ok) {
                const users = await response.json();
                const regularUsers = users.filter(user => user.role === 'USER');
                this.displayUsers(regularUsers);
            } else {
                throw new Error('Failed to load users');
            }
        } catch (error) {
            console.error('Error loading users:', error);
            this.showNotification('Error loading users', 'error');
        }
    }

    displayUsers(users) {
        const tbody = document.getElementById('usersTableBody');
        if (!tbody) return;

        tbody.innerHTML = '';

        users.forEach(user => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                        <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                            <span class="text-white text-sm font-medium">${user.username.charAt(0).toUpperCase()}</span>
                        </div>
                        <div class="ml-4">
                            <div class="text-sm font-medium text-gray-900">${user.username}</div>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm text-gray-900">${user.email}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        ${user.role}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        Active
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button class="text-blue-600 hover:text-blue-900 mr-3" onclick="dashboardApp.editUser('${user.id}')">Edit</button>
                    <button class="text-red-600 hover:text-red-900" onclick="dashboardApp.deleteUser('${user.id}')">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }


    async loadSettings() {
        // Implementation for loading settings
        console.log('Loading settings...');
    }

    toggleTheme() {
        document.body.classList.toggle('dark');
        const isDark = document.body.classList.contains('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }

    loadSavedTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark');
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
            type === 'success' ? 'bg-green-500 text-white' :
            type === 'error' ? 'bg-red-500 text-white' :
            'bg-blue-500 text-white'
        }`;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Global functions for user actions
    editUser(userId) {
        console.log('Edit user:', userId);
        // Implementation for editing user
    }

    deleteUser(userId) {
        if (confirm('Are you sure you want to delete this user?')) {
            console.log('Delete user:', userId);
            // Implementation for deleting user
        }
    }
}

// Initialize the dashboard application
let dashboardApp;

document.addEventListener('DOMContentLoaded', function() {
    dashboardApp = new DashboardApp();
});

// Make dashboardApp globally available for onclick handlers
window.dashboardApp = dashboardApp;
