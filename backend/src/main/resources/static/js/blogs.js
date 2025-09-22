// Authentication and permission check
document.addEventListener('DOMContentLoaded', function() {
    console.log('Blogs.js loaded successfully');
    
    // Check if user is authenticated
    const token = localStorage.getItem('accessToken');
    console.log('Token found:', token ? 'Yes' : 'No');
    
    if (!token) {
        console.log('No token found, redirecting to login');
        window.location.href = '/login.html';
        return;
    }
    
    console.log('Initializing UI...');
    initializeUI();
    console.log('Loading blogs...');
    loadBlogs();
});

// Permission check function
function hasPermission(permission) {
    const userRole = localStorage.getItem('userRole');
    // For now, allow all operations for SUPER_ADMIN and ADMIN
    return userRole === 'SUPER_ADMIN' || userRole === 'ADMIN';
}

// UI Initialization
function initializeUI() {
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
            filterBlogs(searchTerm);
        });
    }
    
    // Create blog button
    console.log('Setting up Create Blog button...');
    const createBtn = document.getElementById('createBlogBtn');
    if (createBtn) {
        console.log('Create Blog button found');
        if (hasPermission('blog:create')) {
            console.log('User has permission, adding event listener');
            createBtn.addEventListener('click', function() {
                console.log('Create Blog button clicked');
                openCreateModal();
            });
        } else {
            console.log('User does not have permission, hiding button');
            createBtn.style.display = 'none';
        }
    } else {
        console.error('Create Blog button not found!');
    }
    
    // Modal event listeners
    const cancelBlogBtn = document.getElementById('cancelBlogBtn');
    if (cancelBlogBtn) {
        cancelBlogBtn.addEventListener('click', closeBlogModal);
    }
    
    const blogForm = document.getElementById('blogForm');
    if (blogForm) {
        blogForm.addEventListener('submit', handleBlogSubmit);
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

// Load blogs from API
async function loadBlogs() {
    try {
        const token = localStorage.getItem('accessToken');
        console.log('Loading blogs with token:', token ? 'present' : 'missing');
        
        // Try the simple list endpoint first
        const response = await fetch('/api/blogs/list', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
        
        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers.get('Content-Type'));
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const contentType = response.headers.get('Content-Type');
        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            console.error('Non-JSON response:', text);
            throw new Error('Server returned non-JSON response');
        }
        
        const blogs = await response.json();
        console.log('Loaded blogs:', blogs);
        displayBlogs(blogs);
    } catch (error) {
        console.error('Error loading blogs:', error);
        showNotification('Error loading blogs: ' + error.message, 'error');
    }
}

// Display blogs in table
function displayBlogs(blogs) {
    console.log('displayBlogs called with:', blogs);
    const tbody = document.getElementById('blogsTableBody');
    console.log('Table body element:', tbody);
    
    if (!tbody) {
        console.error('Table body element not found!');
        return;
    }
    
    tbody.innerHTML = '';
    console.log('Cleared table body');
    
    if (!Array.isArray(blogs)) {
        console.error('Blogs is not an array:', blogs);
        return;
    }
    
    console.log('Processing', blogs.length, 'blogs');
    
    blogs.forEach((blog, index) => {
        console.log(`Processing blog ${index + 1}:`, blog);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${blog.title}</div>
            </td>
            <td class="px-6 py-4">
                <div class="text-sm text-gray-900">${blog.description || '-'}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${blog.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                    ${blog.active ? 'Active' : 'Inactive'}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${blog.featured ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}">
                    ${blog.featured ? 'Featured' : 'Regular'}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                ${new Date(blog.createdAt).toLocaleDateString()}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                ${hasPermission('blog:update') ? `<button onclick="editBlog(${blog.id})" class="text-indigo-600 hover:text-indigo-900 mr-3">Edit</button>` : ''}
                ${hasPermission('blog:delete') ? `<button onclick="deleteBlog(${blog.id})" class="text-red-600 hover:text-red-900">Delete</button>` : ''}
            </td>
        `;
        tbody.appendChild(row);
        console.log(`Added row for blog: ${blog.title}`);
    });
    
    console.log('Finished processing all blogs. Total rows in table:', tbody.children.length);
}

// Filter blogs
function filterBlogs(searchTerm) {
    const rows = document.querySelectorAll('#blogsTableBody tr');
    rows.forEach(row => {
        const title = row.cells[0].textContent.toLowerCase();
        const description = row.cells[1].textContent.toLowerCase();
        
        if (title.includes(searchTerm) || description.includes(searchTerm)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Modal functions
function openCreateModal() {
    console.log('openCreateModal called');
    const modal = document.getElementById('blogModal');
    if (modal) {
        console.log('Modal found, opening...');
        document.getElementById('modalTitle').textContent = 'Create New Blog';
        document.getElementById('blogForm').reset();
        document.getElementById('blogId').value = '';
        modal.classList.remove('hidden');
        console.log('Modal opened successfully');
    } else {
        console.error('Modal not found!');
    }
}

function openEditModal(blog) {
    document.getElementById('modalTitle').textContent = 'Edit Blog';
    document.getElementById('blogId').value = blog.id;
    document.getElementById('blogTitle').value = blog.title;
    document.getElementById('blogDescription').value = blog.description || '';
    document.getElementById('blogFeaturedImage').value = blog.featuredImage || '';
    document.getElementById('blogActive').checked = blog.active;
    document.getElementById('blogFeatured').checked = blog.featured;
    document.getElementById('blogSortOrder').value = blog.sortOrder || 0;
    document.getElementById('blogModal').classList.remove('hidden');
}

function closeBlogModal() {
    document.getElementById('blogModal').classList.add('hidden');
}

function openDeleteModal(blogId) {
    document.getElementById('confirmDeleteBtn').setAttribute('data-blog-id', blogId);
    document.getElementById('deleteModal').classList.remove('hidden');
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.add('hidden');
}

// Form submission
async function handleBlogSubmit(event) {
    event.preventDefault();
    
    const blogId = document.getElementById('blogId').value;
    const blogData = {
        title: document.getElementById('blogTitle').value,
        description: document.getElementById('blogDescription').value,
        featuredImage: document.getElementById('blogFeaturedImage').value,
        active: document.getElementById('blogActive').checked,
        featured: document.getElementById('blogFeatured').checked,
        sortOrder: parseInt(document.getElementById('blogSortOrder').value) || 0
    };
    
    try {
        const token = localStorage.getItem('accessToken');
        const url = blogId ? `/api/blogs/${blogId}` : '/api/blogs';
        const method = blogId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            },
            body: JSON.stringify(blogData)
        });
        
        if (!response.ok) {
            throw new Error('Failed to save blog');
        }
        
        closeBlogModal();
        loadBlogs();
        showNotification(blogId ? 'Blog updated successfully' : 'Blog created successfully', 'success');
    } catch (error) {
        console.error('Error saving blog:', error);
        showNotification('Error saving blog', 'error');
    }
}

// Edit blog
async function editBlog(blogId) {
    try {
        const token = localStorage.getItem('accessToken');
        const response = await fetch(`/api/blogs/${blogId}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load blog');
        }
        
        const blog = await response.json();
        openEditModal(blog);
    } catch (error) {
        console.error('Error loading blog:', error);
        showNotification('Error loading blog', 'error');
    }
}

// Delete blog
function deleteBlog(blogId) {
    openDeleteModal(blogId);
}

async function confirmDelete() {
    const blogId = document.getElementById('confirmDeleteBtn').getAttribute('data-blog-id');
    
    try {
        const token = localStorage.getItem('accessToken');
        const response = await fetch(`/api/blogs/${blogId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to delete blog');
        }
        
        closeDeleteModal();
        loadBlogs();
        showNotification('Blog deleted successfully', 'success');
    } catch (error) {
        console.error('Error deleting blog:', error);
        showNotification('Error deleting blog', 'error');
    }
}

// Logout function
function logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('username');
    window.location.href = '/login.html';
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
window.editBlog = editBlog;
window.deleteBlog = deleteBlog;
window.closeBlogModal = closeBlogModal;
window.closeDeleteModal = closeDeleteModal;
window.confirmDelete = confirmDelete;
window.toggleTheme = function() {
    document.body.classList.toggle('dark');
};
window.logout = logout;
