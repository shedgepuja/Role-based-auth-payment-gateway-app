document.addEventListener('DOMContentLoaded', function() {
    // Wait for authentication guard to be ready
    document.addEventListener('authGuardReady', function(event) {
        const { userRole, username } = event.detail;
        
        // Initialize UI
        initializeUI(username);
        loadDashboardData();
        setupEventListeners();
    });

    function initializeUI(username) {
        // Set user info
        const userInitial = document.getElementById('userInitial');
        const userName = document.getElementById('userName');
        
        if (username) {
            userInitial.textContent = username.charAt(0).toUpperCase();
            userName.textContent = username;
        }
    }

    function setupEventListeners() {
        // Sidebar toggle
        const sidebarToggle = document.getElementById('sidebarToggle');
        const sidebar = document.getElementById('sidebar');
        
        if (sidebarToggle && sidebar) {
            sidebarToggle.addEventListener('click', function() {
                sidebar.classList.toggle('collapsed');
            });
        }

        // Navigation - only handle internal navigation
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', function(event) {
                const section = this.getAttribute('data-section');
                const href = this.getAttribute('href');
                
                // If it has a data-section attribute, handle internal navigation
                if (section) {
                    event.preventDefault(); // Prevent default link behavior
                    navigateToSection(section);
                }
                // If it has an href attribute (external link), let it work normally
                // Don't prevent default behavior for external links
            });
        });

        // Create admin form
        const createAdminForm = document.getElementById('createAdminForm');
        if (createAdminForm) {
            createAdminForm.addEventListener('submit', handleCreateAdmin);
        }

        // Refresh users
        const refreshUsers = document.getElementById('refreshUsers');
        if (refreshUsers) {
            refreshUsers.addEventListener('click', loadUsers);
        }

        // Logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function() {
                localStorage.clear();
                window.location.href = '/login.html';
            });
        }

        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', toggleTheme);
        }
    }

    function navigateToSection(section) {
        // Hide all sections
        const sections = ['dashboard', 'users', 'admins', 'settings'];
        sections.forEach(s => {
            const sectionElement = document.getElementById(s + 'Section');
            if (sectionElement) {
                sectionElement.classList.add('hidden');
            }
        });

        // Handle navigation to different sections
        switch(section) {
            case 'users':
                loadUsersManagement();
                break;
            case 'admins':
                loadAdminsManagement();
                break;
            case 'settings':
                loadSettingsManagement();
                break;
            case 'dashboard':
                document.getElementById('dashboardSection').classList.remove('hidden');
                break;
            default:
                const selectedSection = document.getElementById(section + 'Section');
                if (selectedSection) {
                    selectedSection.classList.remove('hidden');
                }
                break;
        }

        // Update navigation active state
        updateActiveNavigation(section);

        // Update page title
        const pageTitle = document.getElementById('pageTitle');
        pageTitle.textContent = section.charAt(0).toUpperCase() + section.slice(1);

        // Load section-specific data
        switch(section) {
            case 'dashboard':
                loadDashboardData();
                break;
            case 'users':
                loadUsers();
                break;
            case 'admins':
                loadAdmins();
                break;
            case 'settings':
                loadSettings();
                break;
        }
    }

    async function loadDashboardData() {
        try {
            // Load stats
            await Promise.all([
                loadStats(),
                loadUsers()
            ]);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            showNotification('Error loading dashboard data', 'error');
        }
    }

    async function loadStats() {
        try {
            const response = await fetch('/api/super-admin/stats', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            if (response.ok) {
                const stats = await response.json();
                document.getElementById('totalUsers').textContent = stats.totalUsers || 0;
                document.getElementById('totalAdmins').textContent = stats.totalAdmins || 0;
            }
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    async function loadUsers() {
        try {
            const response = await fetch('/api/admin/users', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            if (response.ok) {
                const users = await response.json();
                displayUsers(users);
            } else {
                throw new Error('Failed to load users');
            }
        } catch (error) {
            console.error('Error loading users:', error);
            showNotification('Error loading users', 'error');
        }
    }

    function displayUsers(users) {
        const tbody = document.getElementById('usersTableBody');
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
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-800' :
                        user.role === 'ADMIN' ? 'bg-green-100 text-green-800' :
                        'bg-blue-100 text-blue-800'
                    }">
                        ${user.role}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        Active
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button class="text-blue-600 hover:text-blue-900 mr-3" onclick="editUser('${user.id}')">Edit</button>
                    <button class="text-red-600 hover:text-red-900" onclick="deleteUser('${user.id}')">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    async function handleCreateAdmin(e) {
        e.preventDefault();
        
        const username = document.getElementById('adminUsername').value;
        const email = document.getElementById('adminEmail').value;
        const password = document.getElementById('adminPassword').value;

        try {
            const response = await fetch('/api/super-admin/admins', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                },
                body: JSON.stringify({
                    username,
                    email,
                    password,
                    role: 'ADMIN'
                })
            });

            if (response.ok) {
                showNotification('Admin created successfully', 'success');
                document.getElementById('createAdminForm').reset();
                loadDashboardData(); // Refresh stats and users
            } else {
                const error = await response.json();
                throw new Error(error.message || 'Failed to create admin');
            }
        } catch (error) {
            console.error('Error creating admin:', error);
            showNotification(error.message, 'error');
        }
    }

    async function loadAdmins() {
        try {
            const response = await fetch('/api/super-admin/admins', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            if (response.ok) {
                const admins = await response.json();
                displayUsers(admins);
            } else {
                throw new Error('Failed to load admins');
            }
        } catch (error) {
            console.error('Error loading admins:', error);
            showNotification('Error loading admins', 'error');
        }
    }


    async function loadSettings() {
        // Implementation for loading settings
        console.log('Loading settings...');
    }

    function toggleTheme() {
        document.body.classList.toggle('dark');
        const isDark = document.body.classList.contains('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }

    function showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
            type === 'success' ? 'bg-green-500 text-white' :
            type === 'error' ? 'bg-red-500 text-white' :
            'bg-blue-500 text-white'
        }`;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    // Load Users Management
    function loadUsersManagement() {
        document.getElementById('usersSection').classList.remove('hidden');
        document.getElementById('pageTitle').textContent = 'Manage Users';
        
        // Load users data
        fetch('/api/super-admin/users', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
                'Content-Type': 'application/json'
            }
        })
        .then(response => {
            console.log('Users API response status:', response.status);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Users data received:', data);
            displayUsersManagement(data);
        })
        .catch(error => {
            console.error('Error loading users:', error);
            showNotification('Failed to load users: ' + error.message, 'error');
        });
    }

    // Load Admins Management
    function loadAdminsManagement() {
        document.getElementById('adminsSection').classList.remove('hidden');
        document.getElementById('pageTitle').textContent = 'Manage Admins';
        
        // Load admins data
        fetch('/api/super-admin/users', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
                'Content-Type': 'application/json'
            }
        })
        .then(response => {
            console.log('Admins API response status:', response.status);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Admins data received:', data);
            // Filter data to show only admins and super admins
            const adminsData = {
                admins: data.admins || [],
                superAdmins: data.superAdmins || [],
                totalAdmins: data.totalAdmins || 0,
                totalSuperAdmins: data.totalSuperAdmins || 0
            };
            displayAdminsManagement(adminsData);
        })
        .catch(error => {
            console.error('Error loading admins:', error);
            showNotification('Failed to load admins: ' + error.message, 'error');
        });
    }

    // Load Settings Management
    function loadSettingsManagement() {
        document.getElementById('settingsSection').classList.remove('hidden');
        document.getElementById('pageTitle').textContent = 'Settings Management';
        
        // Initialize settings if the function exists
        if (typeof initializeSettings === 'function') {
            initializeSettings();
        }
    }

// Update active navigation state
function updateActiveNavigation(activeSection) {
    // Remove active class from all navigation items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Add active class to current section
    const activeNavItem = document.querySelector(`[data-section="${activeSection}"]`);
    if (activeNavItem) {
        activeNavItem.classList.add('active');
    }
}

// Make functions globally available
window.navigateToSection = navigateToSection;
window.loadUsersManagement = loadUsersManagement;
window.loadAdminsManagement = loadAdminsManagement;
window.loadSettingsManagement = loadSettingsManagement;
window.updateActiveNavigation = updateActiveNavigation;
window.showNotification = showNotification;
    
    // Global functions for user actions
    window.editUser = function(userId) {
        console.log('Edit user:', userId);
        // Implementation for editing user
    };

    window.deleteUser = function(userId) {
        if (confirm('Are you sure you want to delete this user?')) {
            console.log('Delete user:', userId);
            // Implementation for deleting user
        }
    };
});


