// Services Management JavaScript
let currentPage = 1;
const itemsPerPage = 10;
let allServices = [];

// Authentication and permission check
document.addEventListener('DOMContentLoaded', function() {
    console.log('Services page loaded');
    
    // Check if user is authenticated
    const token = localStorage.getItem('accessToken');
    if (!token) {
        console.log('No access token found, redirecting to login');
        window.location.href = 'login.html';
        return;
    }
    
    console.log('Token found, initializing services page');
    initializeUI();
    loadServices();
});

// Permission check function
function hasPermission(permission) {
    const userRole = localStorage.getItem('userRole');
    console.log('Checking permission:', permission, 'for role:', userRole);
    
    // Simple permission check based on role
    if (userRole === 'SUPER_ADMIN') {
        return true; // Super admin has all permissions
    } else if (userRole === 'ADMIN') {
        return ['service:view', 'service:create', 'service:update', 'service:delete'].includes(permission);
    } else if (userRole === 'USER') {
        return ['service:view'].includes(permission);
    }
    
    return false;
}

// UI Initialization
function initializeUI() {
    console.log('Initializing services UI');
    
    // Set username/role from localStorage
    const username = localStorage.getItem('username');
    const userRole = localStorage.getItem('userRole');
    if (username) {
        const userNameElement = document.getElementById('userName');
        if (userNameElement) {
            userNameElement.textContent = username;
        }
    }

    // Set user initial
    if (username) {
        const userInitialElement = document.getElementById('userInitial');
        if (userInitialElement) {
            userInitialElement.textContent = username.charAt(0).toUpperCase();
        }
    }

    // Set user role in header
    if (userRole) {
        const userRoleElement = document.getElementById('userRole');
        if (userRoleElement) {
            userRoleElement.textContent = userRole;
        }
    }
    
    // Set correct dashboard link based on user role
    const dashboardLink = document.getElementById('dashboardLink');
    if (dashboardLink) {
        if (userRole === 'SUPER_ADMIN') {
            dashboardLink.href = 'super-admin-dashboard.html';
        } else if (userRole === 'ADMIN') {
            dashboardLink.href = 'admin-dashboard.html';
        } else {
            dashboardLink.href = 'user-dashboard.html';
        }
    }

    // Sidebar toggle
    const openSidebar = document.getElementById('openSidebar');
    const closeSidebar = document.getElementById('closeSidebar');

    if (openSidebar) {
        openSidebar.addEventListener('click', function() {
            document.getElementById('sidebar').classList.remove('-translate-x-full');
            document.querySelector('.ml-0').classList.add('ml-64');
        });
    }

    if (closeSidebar) {
        closeSidebar.addEventListener('click', function() {
            document.getElementById('sidebar').classList.add('-translate-x-full');
            document.querySelector('.ml-0').classList.remove('ml-64');
        });
    }

    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            document.body.classList.toggle('dark');
        });
    }

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            logout();
        });
    }

    // Search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            filterServices(searchTerm);
        });
    }

    // Create service button
    console.log('Setting up Create Service button...');
    const createBtn = document.getElementById('createServiceBtn');
    if (createBtn) {
        console.log('Create Service button found');
        if (hasPermission('service:create')) {
            console.log('User has permission, adding event listener');
            createBtn.addEventListener('click', function() {
                console.log('Create Service button clicked');
                openCreateModal();
            });
        } else {
            console.log('User does not have permission, hiding button');
            createBtn.style.display = 'none';
        }
    } else {
        console.error('Create Service button not found!');
    }

    // Modal event listeners
    const cancelServiceBtn = document.getElementById('cancelServiceBtn');
    if (cancelServiceBtn) {
        cancelServiceBtn.addEventListener('click', closeServiceModal);
    }

    const serviceForm = document.getElementById('serviceForm');
    if (serviceForm) {
        serviceForm.addEventListener('submit', handleServiceSubmit);
    }

    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    if (cancelDeleteBtn) {
        cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    }

    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', confirmDelete);
    }
}

// Load services from API
async function loadServices() {
    console.log('Loading services...');
    try {
        const token = localStorage.getItem('accessToken');
        console.log('Using token:', token ? 'Token exists' : 'No token');
        
        const response = await fetch('/api/services/list', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        });
        
        console.log('Services API response status:', response.status);
        console.log('Services API response ok:', response.ok);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const contentType = response.headers.get('content-type');
        console.log('Response content type:', contentType);
        
        if (!contentType || !contentType.includes('application/json')) {
            throw new Error('Response is not JSON');
        }
        
        const services = await response.json();
        console.log('Services loaded successfully:', services);
        
        allServices = services;
        displayServices(services);
    } catch (error) {
        console.error('Error loading services:', error);
        showNotification('Error loading services: ' + error.message, 'error');
    }
}

// Display services in table
function displayServices(services) {
    console.log('Displaying services:', services);
    const tbody = document.getElementById('servicesTableBody');
    if (!tbody) {
        console.error('Services table body not found!');
        return;
    }
    
    tbody.innerHTML = '';
    
    if (!services || services.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="px-6 py-4 text-center text-gray-500">No services found</td></tr>';
        return;
    }
    
    services.forEach(service => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${service.name || 'Untitled'}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-500">${service.slug || '-'}</div>
            </td>
            <td class="px-6 py-4">
                <div class="text-sm text-gray-900">${service.description || '-'}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">$${service.price || '0.00'}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${service.durationMinutes ? service.durationMinutes + ' min' : '-'}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${service.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                    ${service.active ? 'Active' : 'Inactive'}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${service.featured ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}">
                    ${service.featured ? 'Featured' : 'Regular'}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                ${service.createdAt ? new Date(service.createdAt).toLocaleDateString() : '-'}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                ${hasPermission('service:update') ? `<button onclick="editService(${service.id})" class="text-indigo-600 hover:text-indigo-900 mr-3">Edit</button>` : ''}
                ${hasPermission('service:delete') ? `<button onclick="deleteService(${service.id})" class="text-red-600 hover:text-red-900">Delete</button>` : ''}
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Filter services
function filterServices(searchTerm) {
    const rows = document.querySelectorAll('#servicesTableBody tr');
    rows.forEach(row => {
        const name = row.cells[0].textContent.toLowerCase();
        const slug = row.cells[1].textContent.toLowerCase();
        const description = row.cells[2].textContent.toLowerCase();
        
        if (name.includes(searchTerm) || slug.includes(searchTerm) || description.includes(searchTerm)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Modal functions
function openCreateModal() {
    document.getElementById('modalTitle').textContent = 'Create New Service';
    document.getElementById('serviceForm').reset();
    document.getElementById('serviceId').value = '';
    document.getElementById('serviceModal').classList.remove('hidden');
}

function openEditModal(service) {
    document.getElementById('modalTitle').textContent = 'Edit Service';
    document.getElementById('serviceId').value = service.id;
    document.getElementById('serviceName').value = service.name || '';
    document.getElementById('serviceSlug').value = service.slug || '';
    document.getElementById('serviceDescription').value = service.description || '';
    document.getElementById('serviceShortDescription').value = service.shortDescription || '';
    document.getElementById('servicePrice').value = service.price || '';
    document.getElementById('serviceFeaturedImage').value = service.featuredImage || '';
    document.getElementById('serviceDurationMinutes').value = service.durationMinutes || '';
    document.getElementById('serviceActive').checked = service.active || false;
    document.getElementById('serviceFeatured').checked = service.featured || false;
    document.getElementById('serviceSortOrder').value = service.sortOrder || 0;
    document.getElementById('serviceModal').classList.remove('hidden');
}

function closeServiceModal() {
    document.getElementById('serviceModal').classList.add('hidden');
}

function openDeleteModal(serviceId) {
    document.getElementById('confirmDeleteBtn').setAttribute('data-service-id', serviceId);
    document.getElementById('deleteModal').classList.remove('hidden');
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.add('hidden');
}

// Form submission
async function handleServiceSubmit(event) {
    event.preventDefault();
    
    const serviceId = document.getElementById('serviceId').value;
    const serviceData = {
        name: document.getElementById('serviceName').value,
        slug: document.getElementById('serviceSlug').value || null,
        description: document.getElementById('serviceDescription').value,
        shortDescription: document.getElementById('serviceShortDescription').value,
        price: parseFloat(document.getElementById('servicePrice').value) || 0,
        featuredImage: document.getElementById('serviceFeaturedImage').value,
        durationMinutes: parseInt(document.getElementById('serviceDurationMinutes').value) || null,
        active: document.getElementById('serviceActive').checked,
        featured: document.getElementById('serviceFeatured').checked,
        sortOrder: parseInt(document.getElementById('serviceSortOrder').value) || 0
    };
    
    try {
        const token = localStorage.getItem('accessToken');
        const url = serviceId ? `/api/services/${serviceId}` : '/api/services';
        const method = serviceId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            },
            body: JSON.stringify(serviceData)
        });
        
        if (!response.ok) {
            throw new Error('Failed to save service');
        }
        
        closeServiceModal();
        loadServices();
        showNotification(serviceId ? 'Service updated successfully' : 'Service created successfully', 'success');
    } catch (error) {
        console.error('Error saving service:', error);
        showNotification('Error saving service', 'error');
    }
}

// Edit service
async function editService(serviceId) {
    try {
        const token = localStorage.getItem('accessToken');
        const response = await fetch(`/api/services/${serviceId}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load service');
        }
        
        const service = await response.json();
        openEditModal(service);
    } catch (error) {
        console.error('Error loading service:', error);
        showNotification('Error loading service', 'error');
    }
}

// Delete service
function deleteService(serviceId) {
    openDeleteModal(serviceId);
}

async function confirmDelete() {
    const serviceId = document.getElementById('confirmDeleteBtn').getAttribute('data-service-id');
    
    try {
        const token = localStorage.getItem('accessToken');
        const response = await fetch(`/api/services/${serviceId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to delete service');
        }
        
        closeDeleteModal();
        loadServices();
        showNotification('Service deleted successfully', 'success');
    } catch (error) {
        console.error('Error deleting service:', error);
        showNotification('Error deleting service', 'error');
    }
}

// Logout function
function logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('username');
    window.location.href = 'login.html';
}

// Notification function
function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
        type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
    }`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Make functions globally available for HTML event listeners
window.editService = editService;
window.deleteService = deleteService;
window.closeServiceModal = closeServiceModal;
window.closeDeleteModal = closeDeleteModal;
window.confirmDelete = confirmDelete;
window.toggleTheme = function() {
    document.body.classList.toggle('dark');
};
window.logout = logout;