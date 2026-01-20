// API Configuration
const API_BASE = '/api';
let currentUser = null;
let authToken = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Login form
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleLogin();
    });

    // Register form
    document.getElementById('register-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleRegister();
    });

    // Request form
    const requestForm = document.getElementById('request-form');
    if (requestForm) {
        requestForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await handleCreateRequest();
        });
    }

    // Calculate days automatically
    const startDateInput = document.getElementById('start-date');
    const endDateInput = document.getElementById('end-date');
    const daysInput = document.getElementById('days');

    if (startDateInput && endDateInput && daysInput) {
        const calculateDays = () => {
            const start = new Date(startDateInput.value);
            const end = new Date(endDateInput.value);
            if (start && end && end >= start) {
                const diffTime = Math.abs(end - start);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                daysInput.value = diffDays;
            }
        };

        startDateInput.addEventListener('change', calculateDays);
        endDateInput.addEventListener('change', calculateDays);
    }
}

// Check authentication status
function checkAuth() {
    authToken = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');

    if (authToken && userData) {
        currentUser = JSON.parse(userData);
        showDashboard();
    } else {
        showAuthPage();
    }
}

// Show/hide pages
function showAuthPage() {
    document.getElementById('auth-page').classList.add('active');
    document.getElementById('dashboard-page').classList.remove('active');
}

function showDashboard() {
    document.getElementById('auth-page').classList.remove('active');
    document.getElementById('dashboard-page').classList.add('active');
    
    // Update user name
    document.getElementById('user-name').textContent = 
        `${currentUser.firstName} ${currentUser.lastName} (${currentUser.role})`;

    // Show appropriate dashboard
    if (currentUser.role === 'manager') {
        document.getElementById('employee-dashboard').style.display = 'none';
        document.getElementById('manager-dashboard').style.display = 'block';
        loadManagerDashboard();
    } else {
        document.getElementById('employee-dashboard').style.display = 'block';
        document.getElementById('manager-dashboard').style.display = 'none';
        loadEmployeeDashboard();
    }
}

// Auth form toggling
function showLoginForm() {
    document.getElementById('login-form').classList.add('active');
    document.getElementById('register-form').classList.remove('active');
    document.querySelectorAll('.tab-btn')[0].classList.add('active');
    document.querySelectorAll('.tab-btn')[1].classList.remove('active');
}

function showRegisterForm() {
    document.getElementById('login-form').classList.remove('active');
    document.getElementById('register-form').classList.add('active');
    document.querySelectorAll('.tab-btn')[0].classList.remove('active');
    document.querySelectorAll('.tab-btn')[1].classList.add('active');
}

// Handle login
async function handleLogin() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const errorDiv = document.getElementById('login-error');

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('userData', JSON.stringify(currentUser));
            errorDiv.textContent = '';
            showDashboard();
        } else {
            errorDiv.textContent = data.error || 'Login failed';
        }
    } catch (error) {
        errorDiv.textContent = 'An error occurred. Please try again.';
        console.error('Login error:', error);
    }
}

// Handle registration
async function handleRegister() {
    const firstName = document.getElementById('register-firstname').value;
    const lastName = document.getElementById('register-lastname').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const role = document.getElementById('register-role').value;
    const errorDiv = document.getElementById('register-error');
    const successDiv = document.getElementById('register-success');

    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password, firstName, lastName, role })
        });

        const data = await response.json();

        if (response.ok) {
            errorDiv.textContent = '';
            successDiv.textContent = 'Registration successful! Please login.';
            document.getElementById('register-form').reset();
            setTimeout(() => {
                showLoginForm();
                successDiv.textContent = '';
            }, 2000);
        } else {
            errorDiv.textContent = data.error || 'Registration failed';
            successDiv.textContent = '';
        }
    } catch (error) {
        errorDiv.textContent = 'An error occurred. Please try again.';
        successDiv.textContent = '';
        console.error('Registration error:', error);
    }
}

// Logout
function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    authToken = null;
    currentUser = null;
    showAuthPage();
}

// Load employee dashboard
async function loadEmployeeDashboard() {
    await loadLeaveBalance();
    await loadMyRequests();
}

// Load leave balance
async function loadLeaveBalance() {
    try {
        const response = await fetch(`${API_BASE}/users/balance`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        const balance = await response.json();

        if (response.ok) {
            document.getElementById('annual-leave-balance').textContent = balance.annualLeaveDays;
            document.getElementById('sick-leave-balance').textContent = balance.sickLeaveDays;
        }
    } catch (error) {
        console.error('Error loading balance:', error);
    }
}

// Load my requests
async function loadMyRequests() {
    try {
        const response = await fetch(`${API_BASE}/requests`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        const requests = await response.json();

        if (response.ok) {
            displayRequests(requests, 'my-requests-list', false);
        }
    } catch (error) {
        console.error('Error loading requests:', error);
    }
}

// Handle create request
async function handleCreateRequest() {
    const leaveType = document.getElementById('leave-type').value;
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;
    const days = parseInt(document.getElementById('days').value);
    const reason = document.getElementById('reason').value;
    const errorDiv = document.getElementById('request-error');
    const successDiv = document.getElementById('request-success');

    try {
        const response = await fetch(`${API_BASE}/requests`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ leaveType, startDate, endDate, days, reason })
        });

        const data = await response.json();

        if (response.ok) {
            errorDiv.textContent = '';
            successDiv.textContent = 'Request submitted successfully!';
            document.getElementById('request-form').reset();
            await loadLeaveBalance();
            await loadMyRequests();
            setTimeout(() => {
                successDiv.textContent = '';
            }, 3000);
        } else {
            errorDiv.textContent = data.error || 'Failed to submit request';
            successDiv.textContent = '';
        }
    } catch (error) {
        errorDiv.textContent = 'An error occurred. Please try again.';
        successDiv.textContent = '';
        console.error('Request error:', error);
    }
}

// Load manager dashboard
async function loadManagerDashboard() {
    await loadPendingRequests();
    await loadAllRequests();
}

// Load pending requests
async function loadPendingRequests() {
    try {
        const response = await fetch(`${API_BASE}/requests/pending`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        const requests = await response.json();

        if (response.ok) {
            displayRequests(requests, 'pending-requests-list', true);
        }
    } catch (error) {
        console.error('Error loading pending requests:', error);
    }
}

// Load all requests
async function loadAllRequests() {
    try {
        const response = await fetch(`${API_BASE}/requests`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        const requests = await response.json();

        if (response.ok) {
            displayRequests(requests, 'all-requests-list', false);
        }
    } catch (error) {
        console.error('Error loading all requests:', error);
    }
}

// Display requests
function displayRequests(requests, containerId, showActions) {
    const container = document.getElementById(containerId);
    
    if (requests.length === 0) {
        container.innerHTML = '<div class="empty-state">No requests found</div>';
        return;
    }

    container.innerHTML = requests.map(request => `
        <div class="request-card">
            <div class="request-header">
                <div class="request-title">
                    ${request.employeeName || 'You'} - ${formatLeaveType(request.leaveType)}
                </div>
                <span class="request-status status-${request.status}">${request.status.toUpperCase()}</span>
            </div>
            <div class="request-details">
                <div class="request-detail">
                    <strong>Start:</strong> ${formatDate(request.startDate)}
                </div>
                <div class="request-detail">
                    <strong>End:</strong> ${formatDate(request.endDate)}
                </div>
                <div class="request-detail">
                    <strong>Days:</strong> ${request.days}
                </div>
                ${request.employeeEmail ? `<div class="request-detail"><strong>Email:</strong> ${request.employeeEmail}</div>` : ''}
            </div>
            ${request.reason ? `<div class="request-detail"><strong>Reason:</strong> ${request.reason}</div>` : ''}
            ${request.reviewComment ? `<div class="request-detail"><strong>Review Comment:</strong> ${request.reviewComment}</div>` : ''}
            ${request.reviewerName ? `<div class="request-detail"><strong>Reviewed by:</strong> ${request.reviewerName}</div>` : ''}
            ${showActions && request.status === 'pending' ? `
                <div class="request-actions">
                    <button class="btn btn-success btn-small" onclick="reviewRequest(${request.id}, 'approved')">Approve</button>
                    <button class="btn btn-danger btn-small" onclick="reviewRequest(${request.id}, 'rejected')">Reject</button>
                </div>
            ` : ''}
        </div>
    `).join('');
}

// Review request
async function reviewRequest(requestId, status) {
    const reviewComment = prompt(`Enter a comment for this ${status} request (optional):`);

    try {
        const response = await fetch(`${API_BASE}/requests/${requestId}/review`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ status, reviewComment })
        });

        const data = await response.json();

        if (response.ok) {
            alert(`Request ${status} successfully!`);
            await loadPendingRequests();
            await loadAllRequests();
        } else {
            alert(data.error || 'Failed to review request');
        }
    } catch (error) {
        alert('An error occurred. Please try again.');
        console.error('Review error:', error);
    }
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatLeaveType(type) {
    return type.charAt(0).toUpperCase() + type.slice(1) + ' Leave';
}
