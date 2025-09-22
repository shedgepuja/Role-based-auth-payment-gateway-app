// Define functions first
function checkExistingAuth() {
    console.log('Checking existing authentication...');
    const token = localStorage.getItem('accessToken');
    const role = localStorage.getItem('userRole');
    
    console.log('Stored token:', token ? 'exists' : 'none');
    console.log('Stored role:', role);
    
    if (token && role) {
        console.log('Token and role found, validating...');
        // Validate token and redirect if valid
        validateAndRedirect(token, role);
    } else {
        console.log('No stored authentication found');
    }
}

// Validate token and redirect
function validateAndRedirect(token, role) {
    console.log('Validating token for role:', role);
    
    // Ensure token is properly formatted
    const formattedToken = token.includes('.') ? token : `header.${token}.signature`;
    
    fetch('/api/users/me', {
        headers: {
            'Authorization': `Bearer ${formattedToken}`,
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        console.log('Token validation response status:', response.status);
        
        if (response.ok) {
            console.log('Token is valid, redirecting...');
            // Token is valid, redirect based on role
            let redirectUrl;
            switch (role) {
                case 'SUPER_ADMIN':
                    redirectUrl = '/super-admin-dashboard.html';
                    break;
                case 'ADMIN':
                    redirectUrl = '/admin-dashboard.html';
                    break;
                default:
                    redirectUrl = '/user-dashboard.html';
                    break;
            }
            console.log('Redirecting to:', redirectUrl);
            window.location.href = redirectUrl;
        } else {
            console.log('Token is invalid, clearing storage');
            // Token is invalid, clear storage
            localStorage.clear();
        }
    })
    .catch((error) => {
        console.error('Token validation error:', error);
        // Error occurred, clear storage
        localStorage.clear();
    });
}

// Function to show success message
function showSuccessMessage(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4';
    successDiv.textContent = message;
    
    // Insert before the form
    const form = document.getElementById('loginForm');
    form.parentNode.insertBefore(successDiv, form);
}

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('loginForm');
    const errorDiv = document.getElementById('error');
    const loginText = document.getElementById('loginText');
    const loadingText = document.getElementById('loadingText');
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    // Check if user is already logged in
    // checkExistingAuth(); // Commented out to prevent redirect loops

    // Password toggle functionality
    togglePassword.addEventListener('click', function() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Update icon
        const svg = togglePassword.querySelector('svg');
        if (type === 'text') {
            svg.innerHTML = `
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"></path>
            `;
        } else {
            svg.innerHTML = `
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
            `;
        }
    });

    // Form submission - use API-based authentication
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        console.log('Form submitted');
        
        // Hide error message
        errorDiv.classList.add('hidden');
        errorDiv.textContent = '';
        
        // Show loading state
        loginText.classList.add('hidden');
        loadingText.classList.remove('hidden');
        
        // Get form data
        const formData = {
            identifier: document.getElementById('identifier').value,
            password: document.getElementById('password').value
        };
        
        console.log('Form data:', formData);
        
        // Log request data for debugging
        console.log('Sending login request with data:', {
            url: '/api/auth/form-login',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            },
            body: formData
        });
        
        // Log the actual JSON payload being sent
        console.log('JSON payload being sent:', JSON.stringify(formData, null, 2));
        
        // Validate form data before sending
        if (!formData.identifier || formData.identifier.trim() === '') {
            console.error('Validation error: Identifier is empty');
            errorDiv.textContent = 'Please enter your username or email';
            errorDiv.classList.remove('hidden');
            loginText.classList.remove('hidden');
            loadingText.classList.add('hidden');
            return;
        }
        
        if (!formData.password || formData.password.trim() === '') {
            console.error('Validation error: Password is empty');
            errorDiv.textContent = 'Please enter your password';
            errorDiv.classList.remove('hidden');
            loginText.classList.remove('hidden');
            loadingText.classList.add('hidden');
            return;
        }
        
        // First, get CSRF token
        fetch('/api/auth/csrf-token', {
            method: 'GET',
            credentials: 'same-origin'
        })
        .then(response => response.json())
        .then(csrfData => {
            console.log('Retrieved CSRF token');
            
            // Send authentication request with CSRF token
            return fetch('/api/auth/form-login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfData.token
                },
                body: JSON.stringify(formData),
                credentials: 'same-origin'
            });
        })
        .then(response => {
            console.log('Response status:', response.status);
            console.log('Response ok:', response.ok);
            console.log('Response headers:', response.headers);
            
            // Always try to parse the response body, even if status is not OK
            return response.json().then(data => {
                if (!response.ok) {
                    // Add the status to the error data for better error handling
                    return Promise.reject({
                        status: response.status,
                        statusText: response.statusText,
                        data: data
                    });
                }
                return data;
            });
        })
        .then(data => {
            console.log('Response data:', data);
            
            if (data.success) {
                console.log('Login successful, storing data...');
                
                // Store authentication data
                localStorage.setItem('accessToken', data.accessToken);
                localStorage.setItem('refreshToken', data.refreshToken);
                localStorage.setItem('userRole', data.role);
                localStorage.setItem('username', data.username);
                
                console.log('Data stored, showing success message...');
                
                // Show success message
                showSuccessMessage('Login successful! Redirecting...');
                
                // Redirect to appropriate dashboard after a short delay
                setTimeout(() => {
                    console.log('Redirecting to:', data.redirectUrl);
                    window.location.href = data.redirectUrl;
                }, 1000);
            } else {
                console.error('Login failed:', data.message);
                throw new Error(data.message || 'Authentication failed');
            }
        })
        .catch(error => {
            console.error('Login error:', error);
            
            // Reset loading state
            loginText.classList.remove('hidden');
            loadingText.classList.add('hidden');
            
            // Show error message with helpful information
            let errorMessage = 'Authentication failed';
            
            // Handle different types of errors
            if (error.data && error.data.message) {
                // Server returned a structured error response
                console.log('Server error response:', error.data);
                errorMessage = error.data.message;
            } else if (error.message) {
                // Standard error object with message
                errorMessage = error.message;
            }
            
            // If it's a user not found error, provide helpful information about default users
            if (errorMessage.includes('User not found')) {
                errorMessage = 'User not found. Please try one of these default users:\n' +
                               '- superadmin (email: superadmin@example.com) / superadmin123\n' +
                               '- admin (email: admin@example.com) / admin123\n' +
                               '- user (email: user@example.com) / user123';
            } else if (errorMessage.includes('Invalid credentials')) {
                errorMessage = 'Invalid password. Default users are:\n' +
                               '- superadmin (email: superadmin@example.com) / superadmin123\n' +
                               '- admin (email: admin@example.com) / admin123\n' +
                               '- user (email: user@example.com) / user123';
            } else if (error.status === 400) {
                // Handle specific HTTP 400 errors
                errorMessage = 'Invalid request format. Please check your input and try again.';
                if (error.data && error.data.message) {
                    errorMessage = error.data.message;
                }
            } else if (error.status === 401) {
                errorMessage = 'Invalid credentials. Please check your username and password.';
            } else if (error.status === 500) {
                errorMessage = 'Server error. Please try again later.';
            }
            
            // Show error message
            errorDiv.textContent = errorMessage;
            errorDiv.style.whiteSpace = 'pre-line'; // Preserve line breaks in the error message
            errorDiv.classList.remove('hidden');
        });
    });
    
    // Function to show success message (local to this scope)
    function showSuccessMessage(message) {
        const successDiv = document.createElement('div');
        successDiv.className = 'bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4';
        successDiv.textContent = message;
        
        // Insert before the form
        form.parentNode.insertBefore(successDiv, form);
    }
    
    // Add input validation
    const inputs = form.querySelectorAll('input[required]');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (!this.value.trim()) {
                this.classList.add('border-red-500');
            } else {
                this.classList.remove('border-red-500');
            }
        });
        
        input.addEventListener('input', function() {
            if (this.value.trim()) {
                this.classList.remove('border-red-500');
            }
        });
    });
});


