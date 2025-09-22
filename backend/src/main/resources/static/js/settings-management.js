// Settings Management JavaScript for Dashboard Integration

let allSettings = [];
let currentFilter = 'all';
let settingToDelete = null;

// Initialize settings management
function initializeSettings(settingsData = null) {
    console.log('initializeSettings called with data:', settingsData);
    
    // Setup event listeners first
    setupSettingsEventListeners();
    
    // If settings data is provided, display it directly
    if (settingsData !== null) {
        console.log('Displaying provided settings data');
        allSettings = settingsData;
        displaySettings(allSettings);
        showSettingsLoading(false);
    } else {
        // If no data provided, load settings from API
        console.log('No data provided, loading settings from API');
        loadSettings();
    }
}

// Setup event listeners for settings
function setupSettingsEventListeners() {
    // Settings form submission
    const settingForm = document.getElementById('settingForm');
    if (settingForm) {
        settingForm.addEventListener('submit', handleSettingSubmit);
    }

    // Auto-format key input
    const settingKeyInput = document.getElementById('settingKey');
    if (settingKeyInput) {
        settingKeyInput.addEventListener('input', function(e) {
            e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_');
        });
    }

    // Close modals when clicking outside
    const settingModal = document.getElementById('settingModal');
    const deleteModal = document.getElementById('deleteSettingModal');
    
    if (settingModal) {
        settingModal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeSettingModal();
            }
        });
    }
    
    if (deleteModal) {
        deleteModal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeDeleteSettingModal();
            }
        });
    }
}

// Load all settings (standalone function for direct API calls)
async function loadSettings() {
    try {
        showSettingsLoading(true);
        
        const token = localStorage.getItem('accessToken');
        console.log('Token available:', !!token);
        console.log('Token length:', token ? token.length : 0);
        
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
        
        allSettings = await response.json();
        console.log('Settings API Response Data:', allSettings);
        displaySettings(allSettings);
        showSettingsLoading(false);
        
    } catch (error) {
        console.error('Error loading settings:', error);
        
        let errorMessage = 'Failed to load settings: ' + error.message;
        if (error.name === 'AbortError') {
            errorMessage = 'Request timed out. Please check your connection and try again.';
        }
        
        showNotification(errorMessage, 'error');
        showSettingsLoading(false);
        showSettingsEmpty(true);
    }
}

// Display settings in table
function displaySettings(settings) {
    const tbody = document.getElementById('settingsTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (settings.length === 0) {
        showSettingsEmpty(true);
        return;
    }
    
    showSettingsEmpty(false);
    
    settings.forEach(setting => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-gray-50';
        
        const statusBadge = getCategoryBadge(setting.category);
        
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${escapeHtml(setting.settingKey)}</div>
            </td>
            <td class="px-6 py-4">
                <div class="text-sm text-gray-900 max-w-xs truncate" title="${escapeHtml(setting.value)}">
                    ${escapeHtml(setting.value)}
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                ${statusBadge}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                ${formatDate(setting.updatedAt)}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex space-x-2">
                    <button onclick="editSetting(${setting.id})" class="text-indigo-600 hover:text-indigo-900">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button onclick="deleteSetting(${setting.id}, '${escapeHtml(setting.settingKey)}')" class="text-red-600 hover:text-red-900">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

// Get category badge HTML
function getCategoryBadge(category) {
    const badges = {
        'GENERAL': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">General</span>',
        'SECURITY': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Security</span>',
        'PAYMENT': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Payment</span>',
        'NOTIFICATION': '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Notification</span>'
    };
    
    return badges[category] || '<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Unknown</span>';
}

// Filter settings by category
function filterSettingsByCategory(category) {
    currentFilter = category;
    
    // Update filter buttons
    document.querySelectorAll('.settings-filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === category) {
            btn.classList.add('active');
        }
    });
    
    // Filter settings
    let filteredSettings = allSettings;
    if (category !== 'all') {
        filteredSettings = allSettings.filter(setting => setting.category === category);
    }
    
    displaySettings(filteredSettings);
}

// Open create setting modal
function openCreateSettingModal() {
    document.getElementById('settingModalTitle').textContent = 'Create Setting';
    document.getElementById('settingForm').reset();
    document.getElementById('settingId').value = '';
    document.getElementById('settingModal').classList.remove('hidden');
}

// Edit setting
async function editSetting(id) {
    try {
        const token = localStorage.getItem('accessToken');
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const response = await fetch(`/api/settings/${id}`, {
            method: 'GET',
            headers: headers,
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const setting = await response.json();
        
        document.getElementById('settingModalTitle').textContent = 'Edit Setting';
        document.getElementById('settingId').value = setting.id;
        document.getElementById('settingKey').value = setting.settingKey;
        document.getElementById('settingValue').value = setting.value;
        document.getElementById('settingCategory').value = setting.category;
        
        document.getElementById('settingModal').classList.remove('hidden');
        
    } catch (error) {
        console.error('Error loading setting:', error);
        showNotification('Failed to load setting: ' + error.message, 'error');
    }
}

// Close setting modal
function closeSettingModal() {
    document.getElementById('settingModal').classList.add('hidden');
}

// Handle setting form submission
async function handleSettingSubmit(e) {
    e.preventDefault();
    
    const settingId = document.getElementById('settingId').value;
    const settingData = {
        settingKey: document.getElementById('settingKey').value,
        value: document.getElementById('settingValue').value,
        category: document.getElementById('settingCategory').value
    };
    
    try {
        const token = localStorage.getItem('accessToken');
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const url = settingId ? `/api/settings/${settingId}` : '/api/settings';
        const method = settingId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: headers,
            credentials: 'include',
            body: JSON.stringify(settingData)
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        showNotification(
            settingId ? 'Setting updated successfully!' : 'Setting created successfully!', 
            'success'
        );
        
        closeSettingModal();
        loadSettings(); // Reload settings
        
    } catch (error) {
        console.error('Error saving setting:', error);
        showNotification('Failed to save setting: ' + error.message, 'error');
    }
}

// Delete setting
function deleteSetting(id, key) {
    settingToDelete = id;
    document.getElementById('deleteSettingKey').textContent = key;
    document.getElementById('deleteSettingModal').classList.remove('hidden');
}

// Close delete modal
function closeDeleteSettingModal() {
    document.getElementById('deleteSettingModal').classList.add('hidden');
    settingToDelete = null;
}

// Confirm delete setting
async function confirmDeleteSetting() {
    if (!settingToDelete) return;
    
    try {
        const token = localStorage.getItem('accessToken');
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const response = await fetch(`/api/settings/${settingToDelete}`, {
            method: 'DELETE',
            headers: headers,
            credentials: 'include'
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        showNotification('Setting deleted successfully!', 'success');
        closeDeleteSettingModal();
        loadSettings(); // Reload settings
        
    } catch (error) {
        console.error('Error deleting setting:', error);
        showNotification('Failed to delete setting: ' + error.message, 'error');
    }
}

// Show/hide loading state
function showSettingsLoading(show) {
    const loading = document.getElementById('settingsLoading');
    const table = document.querySelector('#settingsSection table');
    
    if (loading) {
        loading.style.display = show ? 'block' : 'none';
    }
    
    if (table) {
        table.style.display = show ? 'none' : 'table';
    }
}

// Show/hide empty state
function showSettingsEmpty(show) {
    const empty = document.getElementById('settingsEmpty');
    const table = document.querySelector('#settingsSection table');
    
    if (empty) {
        empty.style.display = show ? 'block' : 'none';
    }
    
    if (table) {
        table.style.display = show ? 'none' : 'table';
    }
}

// Utility functions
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
window.initializeSettings = initializeSettings;
window.filterSettingsByCategory = filterSettingsByCategory;
window.openCreateSettingModal = openCreateSettingModal;
window.editSetting = editSetting;
window.deleteSetting = deleteSetting;
window.closeSettingModal = closeSettingModal;
window.closeDeleteSettingModal = closeDeleteSettingModal;
window.confirmDeleteSetting = confirmDeleteSetting;
