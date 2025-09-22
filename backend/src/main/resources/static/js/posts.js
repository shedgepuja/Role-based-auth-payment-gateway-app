// Posts Management JavaScript
let currentPage = 1;
const itemsPerPage = 10;
let allPosts = [];

// Authentication and permission check
document.addEventListener('DOMContentLoaded', function() {
    console.log('Posts page loaded');
    
    // Check if user is authenticated
    const token = localStorage.getItem('accessToken');
    if (!token) {
        console.log('No access token found, redirecting to login');
        window.location.href = 'login.html';
        return;
    }
    
    console.log('Token found, initializing posts page');
    initializeUI();
    loadPosts();
    loadCategories();
    loadBlogs();
});

// Permission check function
function hasPermission(permission) {
    const userRole = localStorage.getItem('userRole');
    console.log('Checking permission:', permission, 'for role:', userRole);
    
    // Simple permission check based on role
    if (userRole === 'SUPER_ADMIN') {
        return true; // Super admin has all permissions
    } else if (userRole === 'ADMIN') {
        return ['post:view', 'post:create', 'post:update', 'post:delete'].includes(permission);
    } else if (userRole === 'USER') {
        return ['post:view'].includes(permission);
    }
    
    return false;
}

// UI Initialization
function initializeUI() {
    console.log('Initializing posts UI');
    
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
            filterPosts(searchTerm);
        });
    }

    // Create post button
    console.log('Setting up Create Post button...');
    const createBtn = document.getElementById('createPostBtn');
    if (createBtn) {
        console.log('Create Post button found');
        if (hasPermission('post:create')) {
            console.log('User has permission, adding event listener');
            createBtn.addEventListener('click', function() {
                console.log('Create Post button clicked');
                openCreateModal();
            });
        } else {
            console.log('User does not have permission, hiding button');
            createBtn.style.display = 'none';
        }
    } else {
        console.error('Create Post button not found!');
    }

    // Modal event listeners
    const cancelPostBtn = document.getElementById('cancelPostBtn');
    if (cancelPostBtn) {
        cancelPostBtn.addEventListener('click', closePostModal);
    }

    const postForm = document.getElementById('postForm');
    if (postForm) {
        postForm.addEventListener('submit', handlePostSubmit);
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

// Load posts from API
async function loadPosts() {
    console.log('Loading posts...');
    try {
        const token = localStorage.getItem('accessToken');
        console.log('Using token:', token ? 'Token exists' : 'No token');
        
        const response = await fetch('/api/posts/list', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        });
        
        console.log('Posts API response status:', response.status);
        console.log('Posts API response ok:', response.ok);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const contentType = response.headers.get('content-type');
        console.log('Response content type:', contentType);
        
        if (!contentType || !contentType.includes('application/json')) {
            throw new Error('Response is not JSON');
        }
        
        const posts = await response.json();
        console.log('Posts loaded successfully:', posts);
        
        allPosts = posts;
        displayPosts(posts);
    } catch (error) {
        console.error('Error loading posts:', error);
        showNotification('Error loading posts: ' + error.message, 'error');
    }
}

// Load categories for dropdown
async function loadCategories() {
    try {
        const token = localStorage.getItem('accessToken');
        const response = await fetch('/api/categories/list', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load categories');
        }
        
        const categories = await response.json();
        populateCategoryDropdown(categories);
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Load blogs for dropdown
async function loadBlogs() {
    try {
        const token = localStorage.getItem('accessToken');
        const response = await fetch('/api/blogs/list', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load blogs');
        }
        
        const blogs = await response.json();
        populateBlogDropdown(blogs);
    } catch (error) {
        console.error('Error loading blogs:', error);
    }
}

// Populate category dropdown
function populateCategoryDropdown(categories) {
    const select = document.getElementById('postCategory');
    if (!select) return;
    
    select.innerHTML = '<option value="">Select Category</option>';
    
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        select.appendChild(option);
    });
}

// Populate blog dropdown
function populateBlogDropdown(blogs) {
    const select = document.getElementById('postBlog');
    if (!select) return;
    
    select.innerHTML = '<option value="">Select Blog</option>';
    
    blogs.forEach(blog => {
        const option = document.createElement('option');
        option.value = blog.id;
        option.textContent = blog.title;
        select.appendChild(option);
    });
}

// Display posts in table
function displayPosts(posts) {
    console.log('Displaying posts:', posts);
    const tbody = document.getElementById('postsTableBody');
    if (!tbody) {
        console.error('Posts table body not found!');
        return;
    }
    
    tbody.innerHTML = '';
    
    if (!posts || posts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="px-6 py-4 text-center text-gray-500">No posts found</td></tr>';
        return;
    }
    
    posts.forEach(post => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${post.title || 'Untitled'}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${post.category ? post.category.name : '-'}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${post.blog ? post.blog.title : '-'}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${post.published ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">
                    ${post.published ? 'Published' : 'Draft'}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                ${post.createdAt ? new Date(post.createdAt).toLocaleDateString() : '-'}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                ${hasPermission('post:update') ? `<button onclick="editPost(${post.id})" class="text-indigo-600 hover:text-indigo-900 mr-3">Edit</button>` : ''}
                ${hasPermission('post:delete') ? `<button onclick="deletePost(${post.id})" class="text-red-600 hover:text-red-900">Delete</button>` : ''}
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Filter posts
function filterPosts(searchTerm) {
    const rows = document.querySelectorAll('#postsTableBody tr');
    rows.forEach(row => {
        const title = row.cells[0].textContent.toLowerCase();
        const category = row.cells[1].textContent.toLowerCase();
        const blog = row.cells[2].textContent.toLowerCase();
        
        if (title.includes(searchTerm) || category.includes(searchTerm) || blog.includes(searchTerm)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Modal functions
function openCreateModal() {
    document.getElementById('modalTitle').textContent = 'Create New Post';
    document.getElementById('postForm').reset();
    document.getElementById('postId').value = '';
    document.getElementById('postModal').classList.remove('hidden');
}

function openEditModal(post) {
    document.getElementById('modalTitle').textContent = 'Edit Post';
    document.getElementById('postId').value = post.id;
    document.getElementById('postTitle').value = post.title || '';
    document.getElementById('postContent').value = post.content || '';
    document.getElementById('postCategory').value = post.category ? post.category.id : '';
    document.getElementById('postBlog').value = post.blog ? post.blog.id : '';
    document.getElementById('postFeaturedImage').value = post.featuredImage || '';
    document.getElementById('postPublished').checked = post.published || false;
    document.getElementById('postModal').classList.remove('hidden');
}

function closePostModal() {
    document.getElementById('postModal').classList.add('hidden');
}

function openDeleteModal(postId) {
    document.getElementById('confirmDeleteBtn').setAttribute('data-post-id', postId);
    document.getElementById('deleteModal').classList.remove('hidden');
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.add('hidden');
}

// Form submission
async function handlePostSubmit(event) {
    event.preventDefault();
    
    const postId = document.getElementById('postId').value;
    const postData = {
        title: document.getElementById('postTitle').value,
        content: document.getElementById('postContent').value,
        featuredImage: document.getElementById('postFeaturedImage').value,
        published: document.getElementById('postPublished').checked
    };
    
    // Add category if selected
    const categoryId = document.getElementById('postCategory').value;
    if (categoryId) {
        postData.category = { id: parseInt(categoryId) };
    }
    
    // Add blog if selected
    const blogId = document.getElementById('postBlog').value;
    if (blogId) {
        postData.blog = { id: parseInt(blogId) };
    }
    
    try {
        const token = localStorage.getItem('accessToken');
        const url = postId ? `/api/posts/${postId}` : '/api/posts';
        const method = postId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            },
            body: JSON.stringify(postData)
        });
        
        if (!response.ok) {
            throw new Error('Failed to save post');
        }
        
        closePostModal();
        loadPosts();
        showNotification(postId ? 'Post updated successfully' : 'Post created successfully', 'success');
    } catch (error) {
        console.error('Error saving post:', error);
        showNotification('Error saving post', 'error');
    }
}

// Edit post
async function editPost(postId) {
    try {
        const token = localStorage.getItem('accessToken');
        const response = await fetch(`/api/posts/${postId}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to load post');
        }
        
        const post = await response.json();
        openEditModal(post);
    } catch (error) {
        console.error('Error loading post:', error);
        showNotification('Error loading post', 'error');
    }
}

// Delete post
function deletePost(postId) {
    openDeleteModal(postId);
}

async function confirmDelete() {
    const postId = document.getElementById('confirmDeleteBtn').getAttribute('data-post-id');
    
    try {
        const token = localStorage.getItem('accessToken');
        const response = await fetch(`/api/posts/${postId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to delete post');
        }
        
        closeDeleteModal();
        loadPosts();
        showNotification('Post deleted successfully', 'success');
    } catch (error) {
        console.error('Error deleting post:', error);
        showNotification('Error deleting post', 'error');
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
window.editPost = editPost;
window.deletePost = deletePost;
window.closePostModal = closePostModal;
window.closeDeleteModal = closeDeleteModal;
window.confirmDelete = confirmDelete;
window.toggleTheme = function() {
    document.body.classList.toggle('dark');
};
window.logout = logout;