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
        const welcomeUserName = document.getElementById('welcomeUserName');
        const profileInitial = document.getElementById('profileInitial');
        const profileName = document.getElementById('profileName');
        
        if (username) {
            userInitial.textContent = username.charAt(0).toUpperCase();
            userName.textContent = username;
            welcomeUserName.textContent = username;
            if (profileInitial) profileInitial.textContent = username.charAt(0).toUpperCase();
            if (profileName) profileName.textContent = username + "'s Profile";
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

        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', toggleTheme);
        }
    }

    function navigateToSection(section) {
        // Hide all sections
        const sections = ['dashboard', 'profile', 'settings'];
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
            icon.classList.remove('text-blue-600');
            icon.classList.add('text-gray-500');
        });

        const activeItem = document.querySelector(`[data-section="${section}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
            const icon = activeItem.querySelector('svg');
            icon.classList.remove('text-gray-500');
            icon.classList.add('text-blue-600');
        }

        // Update page title
        const pageTitle = document.getElementById('pageTitle');
        pageTitle.textContent = section.charAt(0).toUpperCase() + section.slice(1);

        // Load section-specific data
        switch(section) {
            case 'dashboard':
                loadDashboardData();
                break;
            case 'profile':
                loadProfile();
                break;
            case 'settings':
                loadSettings();
                break;
        }
    }

    async function loadDashboardData() {
        try {
            // Load user stats and activity
            await Promise.all([
                loadUserStats(),
                loadRecentActivity()
            ]);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            showNotification('Error loading dashboard data', 'error');
        }
    }

    async function loadUserStats() {
        try {
            const response = await fetch('/api/user/stats', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            if (response.ok) {
                const stats = await response.json();
                document.getElementById('totalSpent').textContent = `$${stats.totalSpent || 0}`;
                document.getElementById('successRate').textContent = `${stats.successRate || 100}%`;
                document.getElementById('userBalance').textContent = `$${stats.balance || 0}.00`;
            }
        } catch (error) {
            console.error('Error loading user stats:', error);
        }
    }

    async function loadRecentActivity() {
        try {
            const response = await fetch('/api/user/activity', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            if (response.ok) {
                const activities = await response.json();
                displayRecentActivity(activities);
            }
        } catch (error) {
            console.error('Error loading recent activity:', error);
        }
    }

    function displayRecentActivity(activities) {
        const activityContainer = document.getElementById('recentActivity');
        
        if (!activities || activities.length === 0) {
            activityContainer.innerHTML = `
                <div class="text-center py-8">
                    <svg class="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                    <p class="text-gray-500">No recent activity</p>
                </div>
            `;
            return;
        }

        activityContainer.innerHTML = activities.map(activity => `
            <div class="flex items-center p-4 bg-gray-50 rounded-lg">
                <div class="w-3 h-3 ${getActivityColor(activity.type)} rounded-full mr-4"></div>
                <div class="flex-1">
                    <p class="text-sm font-medium text-gray-900">${activity.title}</p>
                    <p class="text-xs text-gray-500">${activity.description} - ${formatTime(activity.timestamp)}</p>
                </div>
            </div>
        `).join('');
    }

    function getActivityColor(type) {
        switch(type) {
            case 'success':
                return 'bg-green-500';
            case 'failed':
                return 'bg-red-500';
            case 'profile_update':
                return 'bg-blue-500';
            default:
                return 'bg-gray-500';
        }
    }

    function formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
        
        if (diffInHours < 1) {
            return 'Just now';
        } else if (diffInHours < 24) {
            return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
        } else {
            const diffInDays = Math.floor(diffInHours / 24);
            return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
        }
    }


    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    async function loadProfile() {
        try {
            // Get user info from localStorage (from auth)
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const username = localStorage.getItem('username') || 'user';
            const userRole = localStorage.getItem('userRole') || 'USER';
            
            // Populate profile form with available data
            document.getElementById('profileUsername').value = username;
            document.getElementById('profileEmail').value = userInfo.email || username + '@example.com';
            document.getElementById('profileFirstName').value = userInfo.firstName || '';
            document.getElementById('profileLastName').value = userInfo.lastName || '';
            document.getElementById('profilePhone').value = userInfo.phone || '';
            document.getElementById('profileBio').value = userInfo.bio || '';
            
            // Update account stats
            document.getElementById('memberSince').textContent = new Date().toLocaleDateString();
            document.getElementById('lastLogin').textContent = new Date().toLocaleTimeString();
            document.getElementById('userRole').textContent = userRole;
            
            showNotification('Profile loaded successfully', 'success');
        } catch (error) {
            console.error('Error loading profile:', error);
            showNotification('Error loading profile', 'error');
        }
    }

    async function loadSettings() {
        const settingsSection = document.getElementById('settingsSection');
        settingsSection.innerHTML = `
            <h2 class="text-2xl font-bold text-gray-900 mb-6">Settings</h2>
            <div class="bg-white rounded-lg shadow p-6">
                <div class="space-y-6">
                    <div>
                        <h3 class="text-lg font-medium text-gray-900 mb-4">Account Settings</h3>
                        <div class="space-y-4">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-sm font-medium text-gray-900">Email Notifications</p>
                                    <p class="text-sm text-gray-500">Receive email notifications for updates</p>
                                </div>
                                <button class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm">
                                    Enable
                                </button>
                            </div>
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-sm font-medium text-gray-900">Two-Factor Authentication</p>
                                    <p class="text-sm text-gray-500">Add an extra layer of security</p>
                                </div>
                                <button class="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm">
                                    Setup
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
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

    // Profile editing functions
    let isEditMode = false;
    let originalData = {};

    function toggleEditMode() {
        isEditMode = !isEditMode;
        const form = document.getElementById('profileForm');
        const inputs = form.querySelectorAll('input, textarea');
        const cancelBtn = document.getElementById('cancelBtn');
        const saveBtn = document.getElementById('saveBtn');
        
        if (isEditMode) {
            // Store original data
            originalData = {
                firstName: document.getElementById('profileFirstName').value,
                lastName: document.getElementById('profileLastName').value,
                phone: document.getElementById('profilePhone').value,
                bio: document.getElementById('profileBio').value
            };
            
            // Enable editing for editable fields
            inputs.forEach(input => {
                if (input.name !== 'username' && input.name !== 'email') {
                    input.readOnly = false;
                    input.classList.remove('bg-gray-50', 'text-gray-500');
                    input.classList.add('bg-white', 'text-gray-900');
                }
            });
            
            cancelBtn.classList.remove('hidden');
            saveBtn.classList.remove('hidden');
        } else {
            // Disable editing
            inputs.forEach(input => {
                input.readOnly = true;
                input.classList.add('bg-gray-50', 'text-gray-500');
                input.classList.remove('bg-white', 'text-gray-900');
            });
            
            cancelBtn.classList.add('hidden');
            saveBtn.classList.add('hidden');
        }
    }

    function cancelEdit() {
        // Restore original data
        document.getElementById('profileFirstName').value = originalData.firstName;
        document.getElementById('profileLastName').value = originalData.lastName;
        document.getElementById('profilePhone').value = originalData.phone;
        document.getElementById('profileBio').value = originalData.bio;
        
        toggleEditMode();
    }

    // Profile form submission
    document.addEventListener('DOMContentLoaded', function() {
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', async function(e) {
                e.preventDefault();
                
                const formData = {
                    firstName: document.getElementById('profileFirstName').value,
                    lastName: document.getElementById('profileLastName').value,
                    phone: document.getElementById('profilePhone').value,
                    bio: document.getElementById('profileBio').value
                };
                
                try {
                    // Simulate API call
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    
                    // Update localStorage
                    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
                    Object.assign(userInfo, formData);
                    localStorage.setItem('userInfo', JSON.stringify(userInfo));
                    
                    showNotification('Profile updated successfully', 'success');
                    toggleEditMode();
                } catch (error) {
                    console.error('Error updating profile:', error);
                    showNotification('Error updating profile', 'error');
                }
            });
        }
    });

    // Change password modal functions
    function openChangePasswordModal() {
        document.getElementById('changePasswordModal').classList.remove('hidden');
    }

    function closeChangePasswordModal() {
        document.getElementById('changePasswordModal').classList.add('hidden');
        document.getElementById('changePasswordForm').reset();
    }

    // Change password form submission
    document.addEventListener('DOMContentLoaded', function() {
        const changePasswordForm = document.getElementById('changePasswordForm');
        if (changePasswordForm) {
            changePasswordForm.addEventListener('submit', async function(e) {
                e.preventDefault();
                
                const currentPassword = document.getElementById('currentPassword').value;
                const newPassword = document.getElementById('newPassword').value;
                const confirmPassword = document.getElementById('confirmPassword').value;
                
                if (newPassword !== confirmPassword) {
                    showNotification('New passwords do not match', 'error');
                    return;
                }
                
                if (newPassword.length < 6) {
                    showNotification('Password must be at least 6 characters', 'error');
                    return;
                }
                
                try {
                    // Simulate API call
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    
                    showNotification('Password changed successfully', 'success');
                    closeChangePasswordModal();
                } catch (error) {
                    console.error('Error changing password:', error);
                    showNotification('Error changing password', 'error');
                }
            });
        }
    });

    // Additional profile functions
    function viewLoginActivity() {
        showNotification('Login activity feature coming soon', 'info');
    }

    function downloadProfileData() {
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        const username = localStorage.getItem('username') || 'user';
        
        const data = {
            username: username,
            email: userInfo.email || username + '@example.com',
            firstName: userInfo.firstName || '',
            lastName: userInfo.lastName || '',
            phone: userInfo.phone || '',
            bio: userInfo.bio || '',
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${username}-profile-data.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showNotification('Profile data downloaded', 'success');
    }

    function exportActivity() {
        showNotification('Activity export feature coming soon', 'info');
    }

    function deleteAccount() {
        if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            showNotification('Account deletion feature coming soon', 'info');
        }
    }

    // Make functions globally available
    window.navigateToSection = navigateToSection;
    window.loadDashboardData = loadDashboardData;
    window.loadProfile = loadProfile;
    window.loadSettings = loadSettings;
    window.showNotification = showNotification;
    window.toggleEditMode = toggleEditMode;
    window.cancelEdit = cancelEdit;
    window.openChangePasswordModal = openChangePasswordModal;
    window.closeChangePasswordModal = closeChangePasswordModal;
    window.viewLoginActivity = viewLoginActivity;
    window.downloadProfileData = downloadProfileData;
    window.exportActivity = exportActivity;
    window.deleteAccount = deleteAccount;
});


