// Universal Sidebar Component
// This sidebar can be used across all components (static HTML and dynamic JavaScript)

function createSidebar() {
    const userRole = localStorage.getItem('userRole');
    const username = localStorage.getItem('username');
    
    const sidebarHTML = `
        <div class="sidebar bg-white shadow-lg w-64 flex flex-col">
            <!-- Logo -->
            <div class="p-6 border-b border-gray-200">
                <div class="flex items-center">
                    <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                        <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                        </svg>
                    </div>
                    <span class="ml-3 text-xl font-bold text-gray-900">Payment Gateway</span>
                </div>
            </div>

            <!-- Navigation -->
            <nav class="flex-1 p-4 space-y-2">
                <!-- Dashboard -->
                <div class="nav-item rounded-lg p-3 cursor-pointer" data-section="dashboard" onclick="navigateToSection('dashboard')">
                    <div class="flex items-center">
                        <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"></path>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5a2 2 0 012-2h4a2 2 0 012 2v6H8V5z"></path>
                        </svg>
                        <span class="ml-3 text-gray-700 font-medium">Dashboard</span>
                    </div>
                </div>

                ${getRoleBasedNavigation(userRole)}

                <!-- Logout -->
                <div class="nav-item rounded-lg p-3 cursor-pointer" onclick="logout()">
                    <div class="flex items-center">
                        <svg class="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                        </svg>
                        <span class="ml-3 text-red-500 font-medium">Logout</span>
                    </div>
                </div>
            </nav>

            <!-- User Profile -->
            <div class="p-4 border-t border-gray-200">
                <div class="flex items-center">
                    <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                        <span class="text-white text-sm font-medium">${username ? username.charAt(0).toUpperCase() : 'U'}</span>
                    </div>
                    <div class="ml-3 flex-1">
                        <p class="text-sm font-medium text-gray-900">${username || 'User'}</p>
                        <p class="text-xs text-gray-500">${getRoleDisplayName(userRole)}</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    return sidebarHTML;
}

function getRoleBasedNavigation(userRole) {
    switch(userRole) {
        case 'SUPER_ADMIN':
            return `
                <!-- SUPER_ADMIN Navigation -->
                <div class="nav-item rounded-lg p-3 cursor-pointer" data-section="users" onclick="navigateToSection('users')">
                    <div class="flex items-center">
                        <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"></path>
                        </svg>
                        <span class="ml-3 text-gray-700 font-medium">Users</span>
                    </div>
                </div>

                <div class="nav-item rounded-lg p-3 cursor-pointer" data-section="admins" onclick="navigateToSection('admins')">
                    <div class="flex items-center">
                        <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                        </svg>
                        <span class="ml-3 text-gray-700 font-medium">Admins</span>
                    </div>
                </div>

            `;
            
        case 'ADMIN':
            return `
                <!-- ADMIN Navigation -->
                <div class="nav-item rounded-lg p-3 cursor-pointer" data-section="categories" onclick="navigateToSection('categories')">
                    <div class="flex items-center">
                        <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                        </svg>
                        <span class="ml-3 text-gray-700 font-medium">Categories</span>
                    </div>
                </div>

                <div class="nav-item rounded-lg p-3 cursor-pointer" data-section="blogs" onclick="navigateToSection('blogs')">
                    <div class="flex items-center">
                        <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"></path>
                        </svg>
                        <span class="ml-3 text-gray-700 font-medium">Blogs</span>
                    </div>
                </div>

                <div class="nav-item rounded-lg p-3 cursor-pointer" data-section="posts" onclick="navigateToSection('posts')">
                    <div class="flex items-center">
                        <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                        <span class="ml-3 text-gray-700 font-medium">Posts</span>
                    </div>
                </div>

                <div class="nav-item rounded-lg p-3 cursor-pointer" data-section="services" onclick="navigateToSection('services')">
                    <div class="flex items-center">
                        <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6"></path>
                        </svg>
                        <span class="ml-3 text-gray-700 font-medium">Services</span>
                    </div>
                </div>

            `;
            
        case 'USER':
            return `
                <!-- USER Navigation -->
                <div class="nav-item rounded-lg p-3 cursor-pointer" data-section="profile" onclick="navigateToSection('profile')">
                    <div class="flex items-center">
                        <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                        </svg>
                        <span class="ml-3 text-gray-700 font-medium">Profile</span>
                    </div>
                </div>
            `;
            
        default:
            return '';
    }
}

function getRoleDisplayName(userRole) {
    switch(userRole) {
        case 'SUPER_ADMIN': return 'Super Administrator';
        case 'ADMIN': return 'Administrator';
        case 'USER': return 'User';
        default: return 'User';
    }
}

function renderSidebar(containerId = 'sidebar') {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = createSidebar();
        updateActiveNavigation();
    }
}

function updateActiveNavigation() {
    // Remove active class from all nav items
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.classList.remove('active');
        const icon = item.querySelector('svg');
        const text = item.querySelector('span');
        if (icon) {
            icon.classList.remove('text-blue-600');
            icon.classList.add('text-gray-500');
        }
        if (text) {
            text.classList.remove('text-blue-600');
            text.classList.add('text-gray-700');
        }
    });
    
    // Add active class to current section
    const currentSection = getCurrentSection();
    const activeItem = document.querySelector(`[data-section="${currentSection}"]`);
    if (activeItem) {
        activeItem.classList.add('active');
        const icon = activeItem.querySelector('svg');
        const text = activeItem.querySelector('span');
        if (icon) {
            icon.classList.remove('text-gray-500');
            icon.classList.add('text-blue-600');
        }
        if (text) {
            text.classList.remove('text-gray-700');
            text.classList.add('text-blue-600');
        }
    }
}

function getCurrentSection() {
    // Check if we're in a management section by looking at visible sections
    const sections = ['dashboard', 'users', 'admins', 'settings'];
    for (const section of sections) {
        const sectionElement = document.getElementById(section + 'Section');
        if (sectionElement && !sectionElement.classList.contains('hidden')) {
            return section;
        }
    }
    
    // Default to dashboard
    return 'dashboard';
}

// Make functions globally available
window.createSidebar = createSidebar;
window.renderSidebar = renderSidebar;
window.updateActiveNavigation = updateActiveNavigation;
