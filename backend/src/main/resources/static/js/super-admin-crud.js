// CRUD Operations for Super Admin Management

// Handle Create User
function handleCreateUser(e) {
    e.preventDefault();
    console.log('Create user form submitted');
    
    const userData = {
        username: document.getElementById('newUserUsername').value,
        email: document.getElementById('newUserEmail').value,
        password: document.getElementById('newUserPassword').value
    };
    
    console.log('User data:', userData);

    fetch('/api/super-admin/users', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
    })
    .then(response => {
        console.log('Response status:', response.status);
        return response.json();
    })
    .then(data => {
        console.log('Response data:', data);
        if (data.success) {
            showNotification('User created successfully!', 'success');
            document.getElementById('addUserForm').reset();
            loadUsersManagement(); // Reload the users list
        } else {
            showNotification(data.message || 'Failed to create user', 'error');
        }
    })
    .catch(error => {
        console.error('Error creating user:', error);
        showNotification('Failed to create user', 'error');
    });
}

// Handle Create Admin
function handleCreateAdmin(e) {
    e.preventDefault();
    
    const adminData = {
        username: document.getElementById('newAdminUsername').value,
        email: document.getElementById('newAdminEmail').value,
        password: document.getElementById('newAdminPassword').value
    };

    fetch('/api/super-admin/admins', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(adminData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Admin created successfully!', 'success');
            document.getElementById('addAdminForm').reset();
            loadAdminsManagement(); // Reload the admins list
        } else {
            showNotification(data.message || 'Failed to create admin', 'error');
        }
    })
    .catch(error => {
        console.error('Error creating admin:', error);
        showNotification('Failed to create admin', 'error');
    });
}

// Handle Create Super Admin
function handleCreateSuperAdmin(e) {
    e.preventDefault();
    
    if (!confirm('Are you sure you want to create a Super Admin? This will give full system access.')) {
        return;
    }
    
    const superAdminData = {
        username: document.getElementById('newSuperAdminUsername').value,
        email: document.getElementById('newSuperAdminEmail').value,
        password: document.getElementById('newSuperAdminPassword').value
    };

    fetch('/api/super-admin/super-admins', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(superAdminData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Super Admin created successfully!', 'success');
            document.getElementById('addSuperAdminForm').reset();
            loadAdminsManagement(); // Reload the admins list
        } else {
            showNotification(data.message || 'Failed to create super admin', 'error');
        }
    })
    .catch(error => {
        console.error('Error creating super admin:', error);
        showNotification('Failed to create super admin', 'error');
    });
}

// Enhanced user action functions
function editUser(userId, username, email) {
    // Create a simple modal for editing
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-gray-600 bg-opacity-50 z-50';
    modal.innerHTML = `
        <div class="flex items-center justify-center min-h-screen p-4">
            <div class="bg-white rounded-lg shadow-xl max-w-md w-full">
                <div class="px-6 py-4 border-b border-gray-200">
                    <h3 class="text-lg font-semibold text-gray-900">Edit User</h3>
                </div>
                <form id="editUserForm" class="p-6">
                    <input type="hidden" id="editUserId" value="${userId}">
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-2">Username</label>
                        <input type="text" id="editUserUsername" value="${username}" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required>
                    </div>
                    <div class="mb-6">
                        <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <input type="email" id="editUserEmail" value="${email}" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" required>
                    </div>
                    <div class="flex justify-end space-x-3">
                        <button type="button" onclick="closeEditModal()" class="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300">
                            Cancel
                        </button>
                        <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                            <i class="fas fa-save mr-2"></i>Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Handle form submission
    document.getElementById('editUserForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const newUsername = document.getElementById('editUserUsername').value;
        const newEmail = document.getElementById('editUserEmail').value;
        
        if (newUsername && newEmail) {
            updateUser(userId, newUsername, newEmail);
            closeEditModal();
        }
    });
}

function closeEditModal() {
    const modal = document.querySelector('.fixed.inset-0.bg-gray-600');
    if (modal) {
        modal.remove();
    }
}

function toggleUserStatus(userId) {
    if (confirm('Are you sure you want to change this user\'s status?')) {
        fetch(`/api/super-admin/users/${userId}/status`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
                'Content-Type': 'application/json'
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showNotification('User status updated successfully!', 'success');
                // Reload current section
                const currentSection = document.querySelector('.nav-item.active')?.getAttribute('data-section');
                if (currentSection === 'users') {
                    loadUsersManagement();
                } else if (currentSection === 'admins') {
                    loadAdminsManagement();
                }
            } else {
                showNotification(data.message || 'Failed to update user status', 'error');
            }
        })
        .catch(error => {
            console.error('Error updating user status:', error);
            showNotification('Failed to update user status', 'error');
        });
    }
}

function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
        fetch(`/api/super-admin/users/${userId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
                'Content-Type': 'application/json'
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showNotification('User deleted successfully!', 'success');
                // Reload current section
                const currentSection = document.querySelector('.nav-item.active').getAttribute('data-section');
                if (currentSection === 'users') {
                    loadUsersManagement();
                } else if (currentSection === 'admins') {
                    loadAdminsManagement();
                }
            } else {
                showNotification(data.message || 'Failed to delete user', 'error');
            }
        })
        .catch(error => {
            console.error('Error deleting user:', error);
            showNotification('Failed to delete user', 'error');
        });
    }
}

function toggleUserStatus(userId) {
    fetch(`/api/super-admin/users/${userId}/status`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification(data.message, 'success');
            // Reload current section
            const currentSection = document.querySelector('.nav-item.active').getAttribute('data-section');
            if (currentSection === 'users') {
                loadUsersManagement();
            } else if (currentSection === 'admins') {
                loadAdminsManagement();
            }
        } else {
            showNotification(data.message || 'Failed to update status', 'error');
        }
    })
    .catch(error => {
        console.error('Error updating status:', error);
        showNotification('Failed to update status', 'error');
    });
}

function updateUser(userId, username, email) {
    fetch(`/api/super-admin/users/${userId}`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, email })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('User updated successfully!', 'success');
            // Reload current section
            const currentSection = document.querySelector('.nav-item.active').getAttribute('data-section');
            if (currentSection === 'users') {
                loadUsersManagement();
            } else if (currentSection === 'admins') {
                loadAdminsManagement();
            }
        } else {
            showNotification(data.message || 'Failed to update user', 'error');
        }
    })
    .catch(error => {
        console.error('Error updating user:', error);
        showNotification('Failed to update user', 'error');
    });
}

// Handle edit user form submission
function handleEditUser(e) {
    e.preventDefault();
    const form = e.target;
    const userId = form.querySelector('#editUserId').value;
    const username = form.querySelector('#editUsername').value;
    const email = form.querySelector('#editEmail').value;
    
    editUser(userId, username, email);
}

// Handle edit admin form submission  
function handleEditAdmin(e) {
    e.preventDefault();
    const form = e.target;
    const userId = form.querySelector('#editUserId').value;
    const username = form.querySelector('#editUsername').value;
    const email = form.querySelector('#editEmail').value;
    
    editUser(userId, username, email);
}

// Make CRUD functions globally available
window.handleCreateUser = handleCreateUser;
window.handleCreateAdmin = handleCreateAdmin;
window.handleCreateSuperAdmin = handleCreateSuperAdmin;
window.handleEditUser = handleEditUser;
window.handleEditAdmin = handleEditAdmin;
window.handleDeleteUser = handleDeleteUser;
window.handleDeleteAdmin = handleDeleteAdmin;
window.handleToggleUserStatus = handleToggleUserStatus;
window.handleToggleAdminStatus = handleToggleAdminStatus;

// Make user action functions globally available
window.editUser = editUser;
window.deleteUser = deleteUser;
window.toggleUserStatus = toggleUserStatus;
window.closeEditModal = closeEditModal;
