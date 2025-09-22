document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const token = localStorage.getItem('accessToken');
    if (!token) {
        window.location.href = '/login.html';
        return;
    }
    
    initializeUI();
    setupEventListeners();
    loadCategories();
});

let currentPage = 0;
let totalPages = 0;
let currentSearchTerm = '';
let categoryToDelete = null;

// Permission check function
function hasPermission(permission) {
    const role = localStorage.getItem('userRole');
    
    // Super Admin has all permissions
    if (role === 'SUPER_ADMIN') return true;
    
    // Admin has most permissions except delete
    if (role === 'ADMIN') {
        return !permission.includes(':delete');
    }
    
    // User has only view permissions
    if (role === 'USER') {
        return permission.includes(':view');
    }
    
    return false;
}

function initializeUI() {
    const username = localStorage.getItem('username') || 'User';
    const userInitial = username ? username.charAt(0).toUpperCase() : 'U';
    const userRole = localStorage.getItem('userRole');
    
    // Update user info if elements exist
    const userNameElement = document.getElementById('userName');
    const userInitialElement = document.getElementById('userInitial');
    
    if (userNameElement) {
        userNameElement.textContent = username;
    }
    if (userInitialElement) {
        userInitialElement.textContent = userInitial;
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
}

function setupEventListeners() {
    // Sidebar toggle
    document.getElementById('sidebarToggle').addEventListener('click', function() {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.toggle('-translate-x-full');
    });
    
    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    
    // Search functionality
    document.getElementById('searchInput').addEventListener('input', debounce(function() {
        currentSearchTerm = this.value;
        currentPage = 0;
        loadCategories();
    }, 300));
    
    // Create category button
    const createCategoryBtn = document.getElementById('createCategoryBtn');
    if (createCategoryBtn) {
        createCategoryBtn.addEventListener('click', function() {
            const role = localStorage.getItem('userRole');
            if (role !== 'SUPER_ADMIN' && role !== 'ADMIN') {
                showNotification('You do not have permission to create categories', 'error');
                return;
            }
            openCreateModal();
        });
    }
    
    // Category form submission
    document.getElementById('categoryForm').addEventListener('submit', handleCategorySubmit);
}

function loadCategories() {
    // Try the simple list endpoint first, fallback to paginated if needed
    const url = `/api/categories/list`;
    const token = localStorage.getItem('accessToken');
    
    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    };
    
    // Add authorization header if token exists
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    console.log('Loading categories from:', url);
    console.log('Headers:', headers);
    
    fetch(url, {
        method: 'GET',
        headers: headers,
        credentials: 'include'
    })
    .then(response => {
        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers);
        console.log('Content-Type:', response.headers.get('content-type'));
        
        if (!response.ok) {
            return response.text().then(text => {
                console.error('Error response:', text);
                throw new Error(`HTTP ${response.status}: ${text}`);
            });
        }
        
        // Check if response is JSON
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            throw new Error('Response is not JSON. Content-Type: ' + contentType);
        }
        
        return response.json();
    })
    .then(data => {
        console.log('Categories data received:', data);
        
        // Handle both array and paginated response
        if (Array.isArray(data)) {
            // Simple list response
            displayCategories(data);
            displaySimplePagination(data.length);
        } else if (data.content && Array.isArray(data.content)) {
            // Paginated response
            displayCategories(data.content);
            displayPagination(data);
        } else {
            throw new Error('Unexpected data format: ' + JSON.stringify(data));
        }
    })
    .catch(error => {
        console.error('Error loading categories:', error);
        showNotification('Failed to load categories: ' + error.message, 'error');
    });
}

function displayCategories(categories) {
    const tbody = document.getElementById('categoriesTableBody');
    tbody.innerHTML = '';
    
    if (categories.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="px-6 py-4 text-center text-gray-500">
                    No categories found
                </td>
            </tr>
        `;
        return;
    }
    
    categories.forEach(category => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-50';
        
        const statusBadge = category.active 
            ? '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>'
            : '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Inactive</span>';
        
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${escapeHtml(category.name)}</div>
            </td>
            <td class="px-6 py-4">
                <div class="text-sm text-gray-900">${escapeHtml(category.description || '')}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                ${statusBadge}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                ${category.sortOrder || 0}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                ${formatDate(category.createdAt)}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                ${getActionButtons(category)}
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

function getActionButtons(category) {
    let buttons = '';
    const role = localStorage.getItem('userRole');
    
    if (role === 'SUPER_ADMIN' || role === 'ADMIN') {
        buttons += `<button onclick="editCategory(${category.id})" class="text-indigo-600 hover:text-indigo-900 mr-3">Edit</button>`;
    }
    
    if (role === 'SUPER_ADMIN') {
        buttons += `<button onclick="deleteCategory(${category.id})" class="text-red-600 hover:text-red-900">Delete</button>`;
    }
    
    return buttons || '<span class="text-gray-400">No actions</span>';
}

function displaySimplePagination(totalItems) {
    const pagination = document.getElementById('pagination');
    if (totalItems <= 10) {
        pagination.innerHTML = '';
        return;
    }
    
    // Simple pagination for list response
    pagination.innerHTML = `
        <div class="flex-1 flex justify-between sm:hidden">
            <span class="text-sm text-gray-700">
                Showing <span class="font-medium">1</span> to 
                <span class="font-medium">${totalItems}</span> of 
                <span class="font-medium">${totalItems}</span> results
            </span>
        </div>
        <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
                <p class="text-sm text-gray-700">
                    Showing <span class="font-medium">1</span> to 
                    <span class="font-medium">${totalItems}</span> of 
                    <span class="font-medium">${totalItems}</span> results
                </p>
            </div>
        </div>
    `;
}

function displayPagination(data) {
    const pagination = document.getElementById('pagination');
    currentPage = data.number;
    totalPages = data.totalPages;
    
    if (data.totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let paginationHtml = `
        <div class="flex-1 flex justify-between sm:hidden">
            <button onclick="changePage(${currentPage - 1})" ${currentPage === 0 ? 'disabled' : ''} 
                    class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 ${currentPage === 0 ? 'opacity-50 cursor-not-allowed' : ''}">
                Previous
            </button>
            <button onclick="changePage(${currentPage + 1})" ${currentPage === totalPages - 1 ? 'disabled' : ''} 
                    class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 ${currentPage === totalPages - 1 ? 'opacity-50 cursor-not-allowed' : ''}">
                Next
            </button>
        </div>
        <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
                <p class="text-sm text-gray-700">
                    Showing <span class="font-medium">${data.numberOfElements > 0 ? data.number * data.size + 1 : 0}</span> to 
                    <span class="font-medium">${Math.min((data.number + 1) * data.size, data.totalElements)}</span> of 
                    <span class="font-medium">${data.totalElements}</span> results
                </p>
            </div>
            <div>
                <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
    `;
    
    // Previous button
    paginationHtml += `
        <button onclick="changePage(${currentPage - 1})" ${currentPage === 0 ? 'disabled' : ''} 
                class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 ${currentPage === 0 ? 'opacity-50 cursor-not-allowed' : ''}">
            <span class="sr-only">Previous</span>
            <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
        </button>
    `;
    
    // Page numbers
    const startPage = Math.max(0, currentPage - 2);
    const endPage = Math.min(totalPages - 1, currentPage + 2);
    
    for (let i = startPage; i <= endPage; i++) {
        paginationHtml += `
            <button onclick="changePage(${i})" 
                    class="relative inline-flex items-center px-4 py-2 border text-sm font-medium ${i === currentPage ? 'z-10 bg-indigo-50 border-indigo-500 text-indigo-600' : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'}">
                ${i + 1}
            </button>
        `;
    }
    
    // Next button
    paginationHtml += `
        <button onclick="changePage(${currentPage + 1})" ${currentPage === totalPages - 1 ? 'disabled' : ''} 
                class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 ${currentPage === totalPages - 1 ? 'opacity-50 cursor-not-allowed' : ''}">
            <span class="sr-only">Next</span>
            <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" />
            </svg>
        </button>
    `;
    
    paginationHtml += `
                </nav>
            </div>
        </div>
    `;
    
    pagination.innerHTML = paginationHtml;
}

function changePage(page) {
    if (page >= 0 && page < totalPages) {
        currentPage = page;
        loadCategories();
    }
}

function openCreateModal() {
    document.getElementById('modalTitle').textContent = 'Create Category';
    document.getElementById('categoryForm').reset();
    document.getElementById('categoryId').value = '';
    document.getElementById('categoryModal').classList.remove('hidden');
}

function openEditModal(category) {
    document.getElementById('modalTitle').textContent = 'Edit Category';
    document.getElementById('categoryId').value = category.id;
    document.getElementById('categoryName').value = category.name;
    document.getElementById('categoryDescription').value = category.description || '';
    document.getElementById('categorySortOrder').value = category.sortOrder || 0;
    document.getElementById('categoryActive').checked = category.active;
    document.getElementById('categoryModal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('categoryModal').classList.add('hidden');
}

function handleCategorySubmit(e) {
    e.preventDefault();
    
    const categoryId = document.getElementById('categoryId').value;
    const categoryData = {
        name: document.getElementById('categoryName').value,
        description: document.getElementById('categoryDescription').value,
        sortOrder: parseInt(document.getElementById('categorySortOrder').value) || 0,
        active: document.getElementById('categoryActive').checked
    };
    
    const url = categoryId ? `/api/categories/${categoryId}` : '/api/categories';
    const method = categoryId ? 'PUT' : 'POST';
    const token = localStorage.getItem('accessToken');
    
    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    console.log('Submitting category:', categoryData);
    console.log('URL:', url, 'Method:', method);
    
    fetch(url, {
        method: method,
        headers: headers,
        credentials: 'include',
        body: JSON.stringify(categoryData)
    })
    .then(response => {
        console.log('Submit response status:', response.status);
        
        if (!response.ok) {
            return response.text().then(text => {
                console.error('Submit error response:', text);
                throw new Error(`HTTP ${response.status}: ${text}`);
            });
        }
        
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            throw new Error('Response is not JSON. Content-Type: ' + contentType);
        }
        
        return response.json();
    })
    .then(data => {
        console.log('Category saved successfully:', data);
        showNotification(categoryId ? 'Category updated successfully' : 'Category created successfully', 'success');
        closeModal();
        loadCategories();
    })
    .catch(error => {
        console.error('Error saving category:', error);
        showNotification('Failed to save category: ' + error.message, 'error');
    });
}

function editCategory(id) {
    const role = localStorage.getItem('userRole');
    if (role !== 'SUPER_ADMIN' && role !== 'ADMIN') {
        showNotification('You do not have permission to edit categories', 'error');
        return;
    }
    
    const token = localStorage.getItem('accessToken');
    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    fetch(`/api/categories/${id}`, {
        method: 'GET',
        headers: headers,
        credentials: 'include'
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(`HTTP ${response.status}: ${text}`);
            });
        }
        
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            throw new Error('Response is not JSON. Content-Type: ' + contentType);
        }
        
        return response.json();
    })
    .then(category => {
        openEditModal(category);
    })
    .catch(error => {
        console.error('Error loading category:', error);
        showNotification('Failed to load category: ' + error.message, 'error');
    });
}

function deleteCategory(id) {
    const role = localStorage.getItem('userRole');
    if (role !== 'SUPER_ADMIN') {
        showNotification('You do not have permission to delete categories', 'error');
        return;
    }
    
    categoryToDelete = id;
    document.getElementById('deleteModal').classList.remove('hidden');
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.add('hidden');
    categoryToDelete = null;
}

function confirmDelete() {
    if (!categoryToDelete) return;
    
    const token = localStorage.getItem('accessToken');
    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    fetch(`/api/categories/${categoryToDelete}`, {
        method: 'DELETE',
        headers: headers,
        credentials: 'include'
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(`HTTP ${response.status}: ${text}`);
            });
        }
        showNotification('Category deleted successfully', 'success');
        closeDeleteModal();
        loadCategories();
    })
    .catch(error => {
        console.error('Error deleting category:', error);
        showNotification('Failed to delete category: ' + error.message, 'error');
    });
}


// Function to check if user is authenticated via session
function checkSessionAuth() {
    return fetch('/api/users/me', {
        method: 'GET',
        credentials: 'include'
    }).then(response => response.ok)
      .catch(() => false);
}

function toggleTheme() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function logout() {
    // Clear local storage
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('username');
    
    // Redirect to login
    window.location.href = '/login.html';
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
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

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
}

// Make functions globally available
window.editCategory = editCategory;
window.deleteCategory = deleteCategory;
window.closeModal = closeModal;
window.closeDeleteModal = closeDeleteModal;
window.confirmDelete = confirmDelete;
window.changePage = changePage;
window.toggleTheme = toggleTheme;
window.logout = logout;
