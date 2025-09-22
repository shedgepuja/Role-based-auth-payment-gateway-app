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
        const adminName = document.getElementById('adminName');
        
        if (username) {
            userInitial.textContent = username.charAt(0).toUpperCase();
            userName.textContent = username;
            if (adminName) {
                adminName.textContent = username;
            }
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

        // Navigation
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', function() {
                const section = this.getAttribute('data-section');
                if (section) {
                    navigateToSection(section);
                }
            });
        });

        // Logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function() {
                localStorage.clear();
                window.location.href = '/login.html';
            });
        }

        // Create user form
        const createUserForm = document.getElementById('createUserForm');
        if (createUserForm) {
            createUserForm.addEventListener('submit', handleCreateUser);
        }

        // Refresh users
        const refreshUsers = document.getElementById('refreshUsers');
        if (refreshUsers) {
            refreshUsers.addEventListener('click', loadUsers);
        }

        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', toggleTheme);
        }
    }

    function navigateToSection(section) {
        // Handle module navigation (categories, blogs, posts, services)
        if (['categories', 'blogs', 'posts', 'services'].includes(section)) {
            // Navigate to the specific module page
            window.location.href = `/${section}.html`;
            return;
        }

        // Hide all sections
        const sections = ['dashboard', 'users', 'settings'];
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
        }

        // Update navigation active state
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
            const icon = item.querySelector('svg');
            icon.classList.remove('text-green-600');
            icon.classList.add('text-gray-500');
        });

        const activeItem = document.querySelector(`[data-section="${section}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
            const icon = activeItem.querySelector('svg');
            icon.classList.remove('text-gray-500');
            icon.classList.add('text-green-600');
        }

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
            case 'settings':
                loadSettings();
                break;
        }
    }

    async function loadDashboardData() {
        try {
            // Load stats and data
            await Promise.all([
                loadStats(),
                loadUsers(),
                loadSettings(),
                loadDashboardStats(),
                loadRecentActivities(),
                loadSystemStatus()
            ]);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            showNotification('Error loading dashboard data', 'error');
        }
    }

    async function loadStats() {
        try {
            const response = await fetch('/api/admin/stats', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            if (response.ok) {
                const stats = await response.json();
                document.getElementById('totalUsers').textContent = stats.totalUsers || 0;
                document.getElementById('totalRevenue').textContent = `$${stats.totalRevenue || 0}`;
            }
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    // Load enhanced dashboard statistics
    async function loadDashboardStats() {
        try {
            const token = localStorage.getItem('accessToken');
            
            // Load categories count
            const categoriesResponse = await fetch('/api/categories', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (categoriesResponse.ok) {
                const categories = await categoriesResponse.json();
                document.getElementById('totalCategories').textContent = categories.length || 0;
            }

            // Load blogs count
            const blogsResponse = await fetch('/api/blogs', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (blogsResponse.ok) {
                const blogs = await blogsResponse.json();
                document.getElementById('totalBlogs').textContent = blogs.length || 0;
            }

            // Load posts count
            const postsResponse = await fetch('/api/posts', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (postsResponse.ok) {
                const posts = await postsResponse.json();
                document.getElementById('totalPosts').textContent = posts.length || 0;
            }

            // Load services count
            const servicesResponse = await fetch('/api/services', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (servicesResponse.ok) {
                const services = await servicesResponse.json();
                document.getElementById('totalServices').textContent = services.length || 0;
            }

            // Update active users (same as total users for now)
            const totalUsersElement = document.getElementById('totalUsers');
            const activeUsersElement = document.getElementById('activeUsers');
            if (totalUsersElement && activeUsersElement) {
                activeUsersElement.textContent = totalUsersElement.textContent;
            }

            // Update growth indicators
            document.getElementById('userGrowth').textContent = '+0 this week';
            document.getElementById('activeGrowth').textContent = '+0 today';
            document.getElementById('revenueGrowth').textContent = '+0% this month';

        } catch (error) {
            console.error('Error loading dashboard stats:', error);
        }
    }

    // Load recent activities
    function loadRecentActivities() {
        const activities = [
            {
                icon: 'M12 6v6m0 0v6m0-6h6m-6 0H6',
                color: 'green',
                title: 'System initialized',
                time: 'Just now'
            },
            {
                icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
                color: 'blue',
                title: 'Admin logged in',
                time: 'Just now'
            },
            {
                icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
                color: 'purple',
                title: 'Settings loaded',
                time: 'Just now'
            }
        ];

        const container = document.getElementById('recentActivities');
        if (container) {
            container.innerHTML = activities.map(activity => `
                <div class="flex items-center">
                    <div class="p-2 bg-${activity.color}-100 rounded-full">
                        <svg class="w-4 h-4 text-${activity.color}-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="${activity.icon}"></path>
                        </svg>
                    </div>
                    <div class="ml-3">
                        <p class="text-sm font-medium text-gray-900">${activity.title}</p>
                        <p class="text-xs text-gray-500">${activity.time}</p>
                    </div>
                </div>
            `).join('');
        }
    }

    // Load system status
    function loadSystemStatus() {
        // Update last login time
        const lastLoginElement = document.getElementById('lastLogin');
        if (lastLoginElement) {
            lastLoginElement.textContent = new Date().toLocaleTimeString();
        }

        // System status is already set to "Online" in HTML
        // In a real application, you would check actual system status
    }

    async function loadUsers() {
        try {
            const token = localStorage.getItem('accessToken');
            console.log('Loading users with token:', token ? 'Present' : 'Missing');
            
            const response = await fetch('/api/admin/users', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            console.log('Users API Response Status:', response.status);
            console.log('Users API Response OK:', response.ok);

            if (response.ok) {
                const users = await response.json();
                console.log('Users API Response Data:', users);
                // Filter to show only regular users (not admins or super admins)
                const regularUsers = users.filter(user => user.role === 'USER');
                console.log('Filtered regular users:', regularUsers);
                displayUsers(regularUsers);
            } else {
                const errorText = await response.text();
                console.error('Users API Error Response:', errorText);
                throw new Error(`Failed to load users: ${response.status} ${response.statusText}`);
            }
        } catch (error) {
            console.error('Error loading users:', error);
            showNotification('Error loading users: ' + error.message, 'error');
        }
    }

    function displayUsers(users) {
        console.log('Displaying users:', users);
        const tbody = document.getElementById('usersTableBody');
        console.log('Table body element:', tbody);
        
        if (!tbody) {
            console.error('usersTableBody element not found!');
            return;
        }
        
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
                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full ${user.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                        ${user.active ? 'Active' : 'Inactive'}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button class="text-blue-600 hover:text-blue-900 mr-3" onclick="editUser('${user.id}', '${user.username}', '${user.email}')">Edit</button>
                    <button class="text-yellow-600 hover:text-yellow-900 mr-3" onclick="toggleUserStatus('${user.id}')">Toggle Status</button>
                    <button class="text-red-600 hover:text-red-900" onclick="deleteUser('${user.id}')">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    async function handleCreateUser(e) {
        e.preventDefault();
        
        const username = document.getElementById('userUsername').value;
        const email = document.getElementById('userEmail').value;
        const password = document.getElementById('userPassword').value;

        try {
            const response = await fetch('/api/admin/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                },
                body: JSON.stringify({
                    username,
                    email,
                    password,
                    role: 'USER' // Admin can only create regular users
                })
            });

            if (response.ok) {
                showNotification('User created successfully', 'success');
                document.getElementById('createUserForm').reset();
                loadDashboardData(); // Refresh stats and users
            } else {
                const error = await response.json();
                throw new Error(error.message || 'Failed to create user');
            }
        } catch (error) {
            console.error('Error creating user:', error);
            showNotification(error.message, 'error');
        }
    }


    async function loadSettings() {
        console.log('Admin loadSettings called');
        
        try {
            const token = localStorage.getItem('accessToken');
            console.log('Token available:', !!token);
            
            const headers = {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            };
            
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
                console.log('Authorization header set');
            } else {
                console.log('No token available - request will be unauthenticated');
            }
            
            // Add timeout to prevent infinite loading
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
            
            const response = await fetch('/api/settings', {
                method: 'GET',
                headers: headers,
                credentials: 'include',
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            console.log('Settings API Response Status:', response.status);
            console.log('Settings API Response OK:', response.ok);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('Settings API Error Response:', errorText);
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const settings = await response.json();
            console.log('Settings API Response Data:', settings);
            
            // Pass settings data to initializeSettings for UI setup
            if (typeof initializeSettings === 'function') {
                console.log('Calling initializeSettings with data...');
                initializeSettings(settings);
            } else {
                console.log('Settings management not available');
            }
            
        } catch (error) {
            console.error('Error loading settings:', error);
            
            let errorMessage = 'Failed to load settings: ' + error.message;
            if (error.name === 'AbortError') {
                errorMessage = 'Request timed out. Please check your connection and try again.';
            }
            
            showNotification(errorMessage, 'error');
            
            // Initialize settings with empty data to show error state
            if (typeof initializeSettings === 'function') {
                initializeSettings([]);
            }
        }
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

    // Make functions globally available
    window.navigateToSection = navigateToSection;
    window.loadDashboardData = loadDashboardData;
    window.loadUsers = loadUsers;
    window.loadSettings = loadSettings;
    window.showNotification = showNotification;

    // Global functions for user actions
    window.editUser = function(userId, username, email) {
        // Create a simple modal for editing
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50';
        modal.innerHTML = `
            <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <div class="mt-3">
                    <h3 class="text-lg font-medium text-gray-900 mb-4">Edit User</h3>
                    <form id="editUserForm" class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Username</label>
                            <input type="text" id="editUsername" value="${username}" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500" required>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input type="email" id="editEmail" value="${email}" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500" required>
                        </div>
                        <div class="flex justify-end space-x-3">
                            <button type="button" onclick="closeEditModal()" class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400">
                                Cancel
                            </button>
                            <button type="submit" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                                Update User
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Handle form submission
        document.getElementById('editUserForm').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const newUsername = document.getElementById('editUsername').value;
            const newEmail = document.getElementById('editEmail').value;
            
            try {
                const response = await fetch(`/api/admin/users/${userId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                    },
                    body: JSON.stringify({
                        username: newUsername,
                        email: newEmail
                    })
                });

                if (response.ok) {
                    showNotification('User updated successfully', 'success');
                    closeEditModal();
                    loadDashboardData(); // Refresh the users list
                } else {
                    const error = await response.json();
                    throw new Error(error.message || 'Failed to update user');
                }
            } catch (error) {
                console.error('Error updating user:', error);
                showNotification(error.message, 'error');
            }
        });
    };

    window.deleteUser = function(userId) {
        if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            fetch(`/api/admin/users/${userId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
                    'Content-Type': 'application/json'
                }
            })
            .then(response => {
                if (response.ok) {
                    showNotification('User deleted successfully', 'success');
                    loadDashboardData(); // Refresh the users list
                } else {
                    return response.json().then(error => {
                        throw new Error(error.message || 'Failed to delete user');
                    });
                }
            })
            .catch(error => {
                console.error('Error deleting user:', error);
                showNotification(error.message, 'error');
            });
        }
    };

    // Helper function to close edit modal
    window.closeEditModal = function() {
        const modal = document.querySelector('.fixed.inset-0.bg-gray-600');
        if (modal) {
            modal.remove();
        }
    };

    // Toggle user status (activate/deactivate)
    window.toggleUserStatus = function(userId) {
        if (confirm('Are you sure you want to toggle this user\'s status?')) {
            fetch(`/api/admin/users/${userId}/activate`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
                    'Content-Type': 'application/json'
                }
            })
            .then(response => {
                if (response.ok) {
                    showNotification('User status updated successfully', 'success');
                    loadDashboardData(); // Refresh the users list
                } else {
                    return response.json().then(error => {
                        throw new Error(error.message || 'Failed to update user status');
                    });
                }
            })
            .catch(error => {
                console.error('Error updating user status:', error);
                showNotification(error.message, 'error');
            });
        }
    };
});


