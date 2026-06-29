// ===== Authentication System =====

// Check if user is authenticated
function checkAuth() {
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || localStorage.getItem('currentUser') || 'null');
    
    if (!currentUser) {
        // User is not logged in, redirect to login page
        window.location.href = 'Log.html';
    }
}

// Check authentication and redirect if already logged in
function checkAuthRedirect() {
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser') || localStorage.getItem('currentUser') || 'null');
    
    if (currentUser) {
        // User is already logged in, redirect to dashboard
        window.location.href = 'index.html';
    }
}

// Get current user helper
function getCurrentUser() {
    return JSON.parse(sessionStorage.getItem('currentUser') || localStorage.getItem('currentUser') || 'null');
}

// Load user data on dashboard
function loadUserData() {
    const currentUser = getCurrentUser();
    
    if (currentUser) {
        // Update welcome message
        const welcomeEl = document.getElementById('welcomeMessage');
        const fullNameEl = document.getElementById('userFullName');
        const emailEl = document.getElementById('userEmail');
        const usernameEl = document.getElementById('userUsername');
        const lastLoginEl = document.getElementById('lastLogin');
        
        if (welcomeEl) welcomeEl.textContent = `Welcome, ${currentUser.username}! 👋`;
        if (fullNameEl) fullNameEl.innerHTML = `<strong>Name:</strong> ${currentUser.fullname || 'Not set'}`;
        if (emailEl) emailEl.innerHTML = `<strong>Email:</strong> ${currentUser.email || 'Not set'}`;
        if (usernameEl) usernameEl.innerHTML = `<strong>Username:</strong> ${currentUser.username || 'N/A'}`;
        
        // Update last login time
        const lastLogin = currentUser.lastLogin || currentUser.createdAt || new Date().toISOString();
        if (lastLoginEl) {
            lastLoginEl.innerHTML = `<strong>Last Login:</strong> ${new Date(lastLogin).toLocaleString()}`;
        }
        
        // Update last login in storage
        currentUser.lastLogin = new Date().toISOString();
        if (sessionStorage.getItem('currentUser')) {
            sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
        if (localStorage.getItem('currentUser')) {
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
        
        // Update activity list if exists
        updateActivityList(currentUser);
        
        // Load avatar letter
        const avatarLetter = document.getElementById('avatarLetter');
        if (avatarLetter && currentUser.fullname) {
            avatarLetter.textContent = currentUser.fullname.charAt(0).toUpperCase();
        }
    }
}

// Update activity list
function updateActivityList(userData) {
    const activityList = document.getElementById('activityList');
    if (activityList) {
        const createdDate = userData.createdAt ? new Date(userData.createdAt).toLocaleDateString() : 'Unknown';
        const lastLoginDate = userData.lastLogin ? new Date(userData.lastLogin).toLocaleString() : 'Just now';
        
        activityList.innerHTML = `
            <li>✅ Account created on ${createdDate}</li>
            <li>🔐 Last login: ${lastLoginDate}</li>
            <li>👤 Logged in as: ${userData.username}</li>
            <li>📧 Email: ${userData.email}</li>
        `;
    }
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear chat refresh interval
        if (typeof chatRefreshInterval !== 'undefined' && chatRefreshInterval) {
            clearInterval(chatRefreshInterval);
        }
        
        localStorage.removeItem('currentUser');
        sessionStorage.removeItem('currentUser');
        window.location.href = 'Log.html';
    }
}

// Prevent back button after logout
window.addEventListener('pageshow', function(event) {
    const currentUser = getCurrentUser();
    
    // If on index page and no user, redirect to login
    if (window.location.pathname.includes('index.html') && !currentUser) {
        window.location.href = 'Log.html';
    }
});

// ===== Toggle Password Visibility =====
function togglePassword(inputId, iconElement) {
    const input = document.getElementById(inputId);
    if (input.type === 'password') {
        input.type = 'text';
        iconElement.textContent = '🙈';
    } else {
        input.type = 'password';
        iconElement.textContent = '👁️';
    }
}

// ===== Password Strength Checker =====
document.addEventListener('DOMContentLoaded', function() {
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            checkPasswordStrength(this.value);
        });
    }
    
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', function() {
            checkPasswordMatch();
        });
    }
});

function checkPasswordStrength(password) {
    const strengthBar = document.getElementById('passwordStrength');
    const strengthText = document.getElementById('strengthText');
    let strength = 0;
    
    // Check requirements
    const requirements = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    
    // Update requirement indicators
    updateRequirement('lengthReq', requirements.length);
    updateRequirement('uppercaseReq', requirements.uppercase);
    updateRequirement('lowercaseReq', requirements.lowercase);
    updateRequirement('numberReq', requirements.number);
    updateRequirement('specialReq', requirements.special);
    
    // Calculate strength score
    Object.values(requirements).forEach(met => {
        if (met) strength += 20;
    });
    
    // Update strength bar
    if (strengthBar) {
        strengthBar.style.width = strength + '%';
        
        if (strength <= 20) {
            strengthBar.style.backgroundColor = '#e74c3c';
            if (strengthText) strengthText.textContent = 'Very Weak';
            if (strengthText) strengthText.style.color = '#e74c3c';
        } else if (strength <= 40) {
            strengthBar.style.backgroundColor = '#e67e22';
            if (strengthText) strengthText.textContent = 'Weak';
            if (strengthText) strengthText.style.color = '#e67e22';
        } else if (strength <= 60) {
            strengthBar.style.backgroundColor = '#f1c40f';
            if (strengthText) strengthText.textContent = 'Medium';
            if (strengthText) strengthText.style.color = '#f1c40f';
        } else if (strength <= 80) {
            strengthBar.style.backgroundColor = '#2ecc71';
            if (strengthText) strengthText.textContent = 'Strong';
            if (strengthText) strengthText.style.color = '#2ecc71';
        } else {
            strengthBar.style.backgroundColor = '#27ae60';
            if (strengthText) strengthText.textContent = 'Very Strong';
            if (strengthText) strengthText.style.color = '#27ae60';
        }
    }
}

function updateRequirement(elementId, isValid) {
    const element = document.getElementById(elementId);
    if (element) {
        if (isValid) {
            element.classList.add('valid');
            element.innerHTML = '✅ ' + element.textContent.replace('✅ ', '');
        } else {
            element.classList.remove('valid');
            element.innerHTML = '❌ ' + element.textContent.replace('❌ ', '');
        }
    }
}

// ===== Check Password Match =====
function checkPasswordMatch() {
    const password = document.getElementById('password')?.value;
    const confirmPassword = document.getElementById('confirmPassword')?.value;
    const errorDiv = document.getElementById('confirmPasswordError');
    
    if (confirmPassword && confirmPassword.length > 0) {
        if (password !== confirmPassword) {
            if (errorDiv) {
                errorDiv.textContent = '❌ Passwords do not match';
                errorDiv.style.color = '#e74c3c';
            }
        } else {
            if (errorDiv) {
                errorDiv.textContent = '✅ Passwords match';
                errorDiv.style.color = '#2ecc71';
            }
        }
    } else {
        if (errorDiv) errorDiv.textContent = '';
    }
}

// ===== Email Validation =====
document.addEventListener('DOMContentLoaded', function() {
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('input', function() {
            validateEmail(this.value);
        });
    }
});

function validateEmail(email) {
    const emailError = document.getElementById('emailError');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (email.length > 0) {
        if (!emailRegex.test(email)) {
            if (emailError) {
                emailError.textContent = '❌ Please enter a valid email address';
                emailError.style.color = '#e74c3c';
            }
        } else {
            if (emailError) {
                emailError.textContent = '✅ Valid email';
                emailError.style.color = '#2ecc71';
            }
        }
    } else {
        if (emailError) emailError.textContent = '';
    }
}

// ===== Sign Up Form Submission =====
const signupForm = document.getElementById('signupForm');
if (signupForm) {
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const fullname = document.getElementById('fullname').value;
        const email = document.getElementById('email').value;
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const terms = document.getElementById('terms').checked;
        const signupBtn = document.getElementById('signupBtn');
        const messageDiv = document.getElementById('signupMessage');
        
        // Validate password match
        if (password !== confirmPassword) {
            showMessage(messageDiv, 'Passwords do not match!', 'error');
            return;
        }
        
        // Validate terms
        if (!terms) {
            showMessage(messageDiv, 'Please agree to the Terms of Service', 'error');
            return;
        }
        
        // Validate password strength
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
        if (!passwordRegex.test(password)) {
            showMessage(messageDiv, 'Password does not meet requirements', 'error');
            return;
        }
        
        // Check if username already exists
        if (localStorage.getItem('user_' + username)) {
            showMessage(messageDiv, 'Username already exists!', 'error');
            return;
        }
        
        // Show loading state
        signupBtn.disabled = true;
        signupBtn.innerHTML = 'Creating Account... <span class="loading"></span>';
        
        // Simulate account creation
        setTimeout(() => {
            // Store user data in localStorage
            const userData = {
                fullname: fullname,
                email: email,
                username: username,
                password: password,
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString()
            };
            
            localStorage.setItem('user_' + username, JSON.stringify(userData));
            
            // Auto login after signup
            sessionStorage.setItem('currentUser', JSON.stringify(userData));
            
            // Show success message
            showMessage(messageDiv, 'Account created successfully! Redirecting...', 'success');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
            
            signupBtn.disabled = false;
            signupBtn.innerHTML = 'Create Account';
        }, 1500);
    });
}

// ===== Login Form Submission =====
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const remember = document.getElementById('remember').checked;
        const loginBtn = document.getElementById('log');
        const messageDiv = document.getElementById('loginMessage');
        
        // Simple validation
        if (!email || !password) {
            showMessage(messageDiv, 'Please fill in all fields', 'error');
            return;
        }
        
        // Show loading state
        loginBtn.disabled = true;
        loginBtn.innerHTML = 'Logging in... <span class="loading"></span>';
        
        // Simulate login
        setTimeout(() => {
            // Check if user exists in localStorage
            let userFound = false;
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key.startsWith('user_')) {
                    const userData = JSON.parse(localStorage.getItem(key));
                    if ((userData.email === email || userData.username === email) && userData.password === password) {
                        userFound = true;
                        
                        // Update last login
                        userData.lastLogin = new Date().toISOString();
                        localStorage.setItem(key, JSON.stringify(userData));
                        
                        // Store session
                        if (remember) {
                            localStorage.setItem('currentUser', JSON.stringify(userData));
                        } else {
                            sessionStorage.setItem('currentUser', JSON.stringify(userData));
                        }
                        break;
                    }
                }
            }
            
            if (userFound) {
                showMessage(messageDiv, 'Login successful! Redirecting...', 'success');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                showMessage(messageDiv, 'Invalid email/username or password', 'error');
                loginBtn.disabled = false;
                loginBtn.innerHTML = 'Log in';
            }
        }, 1500);
    });
}

// ===== Show Message Function =====
function showMessage(element, message, type) {
    if (element) {
        element.textContent = message;
        element.className = 'message ' + type;
        element.style.display = 'block';
        
        // Hide message after 5 seconds
        setTimeout(() => {
            element.style.display = 'none';
        }, 5000);
    }
}

// ===== Section Navigation =====
function showSection(sectionName) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const selectedSection = document.getElementById(sectionName + 'Section');
    if (selectedSection) {
        selectedSection.classList.add('active');
        // Scroll to top of section
        selectedSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    
    // Update bottom navigation links
    const navLinks = document.querySelectorAll('.bottom-nav .nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-section') === sectionName) {
            link.classList.add('active');
        }
    });
    
    // Load section-specific data
    switch(sectionName) {
        case 'profile':
            loadProfileData();
            break;
        case 'network':
            loadFollowersList();
            loadFollowingList();
            loadFollowRequests();
            break;
        case 'notifications':
            loadNotifications();
            break;
        case 'messages':
            loadFriendsList();
            break;
        case 'settings':
            loadPrivacySettings();
            break;
        case 'home':
            loadUserData();
            break;
        case 'search':
            // Clear previous search
            const searchInput = document.getElementById('searchInput');
            const searchResults = document.getElementById('searchResults');
            if (searchInput) searchInput.value = '';
            if (searchResults) {
                searchResults.innerHTML = '';
                searchResults.style.display = 'none';
            }
            break;
    }
}

// ===== Load Profile Data =====
function loadProfileData() {
    const currentUser = getCurrentUser();
    
    if (currentUser) {
        const fullnameEl = document.getElementById('editFullname');
        const emailEl = document.getElementById('editEmail');
        const usernameEl = document.getElementById('editUsername');
        const bioEl = document.getElementById('editBio');
        
        if (fullnameEl) fullnameEl.value = currentUser.fullname || '';
        if (emailEl) emailEl.value = currentUser.email || '';
        if (usernameEl) usernameEl.value = currentUser.username || '';
        if (bioEl) bioEl.value = currentUser.bio || '';
        
        // Update avatar letter
        const avatarLetter = document.getElementById('avatarLetter');
        if (avatarLetter && currentUser.fullname) {
            avatarLetter.textContent = currentUser.fullname.charAt(0).toUpperCase();
        }
    }
}

// ===== Profile Form Submission =====
document.addEventListener('DOMContentLoaded', function() {
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            saveProfile();
        });
    }
});

function saveProfile() {
    const currentUser = getCurrentUser();
    
    if (!currentUser) return;
    
    // Update user data
    currentUser.fullname = document.getElementById('editFullname').value;
    currentUser.email = document.getElementById('editEmail').value;
    currentUser.bio = document.getElementById('editBio').value;
    
    // Save to storage
    localStorage.setItem('user_' + currentUser.username, JSON.stringify(currentUser));
    
    if (sessionStorage.getItem('currentUser')) {
        sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
    if (localStorage.getItem('currentUser')) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
    
    // Update avatar
    const avatarLetter = document.getElementById('avatarLetter');
    if (avatarLetter && currentUser.fullname) {
        avatarLetter.textContent = currentUser.fullname.charAt(0).toUpperCase();
    }
    
    // Show success message
    const messageDiv = document.getElementById('profileMessage');
    showMessage(messageDiv, 'Profile updated successfully!', 'success');
    
    // Refresh dashboard data
    loadUserData();
}

// ===== Password Change =====
document.addEventListener('DOMContentLoaded', function() {
    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            changePassword();
        });
    }
});

function changePassword() {
    const currentUser = getCurrentUser();
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmNewPassword = document.getElementById('confirmNewPassword').value;
    const messageDiv = document.getElementById('passwordMessage');
    
    // Validate current password
    if (currentPassword !== currentUser.password) {
        showMessage(messageDiv, 'Current password is incorrect!', 'error');
        return;
    }
    
    // Validate new password
    if (newPassword !== confirmNewPassword) {
        showMessage(messageDiv, 'New passwords do not match!', 'error');
        return;
    }
    
    // Check password strength
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
        showMessage(messageDiv, 'Password does not meet requirements!', 'error');
        return;
    }
    
    // Update password
    currentUser.password = newPassword;
    localStorage.setItem('user_' + currentUser.username, JSON.stringify(currentUser));
    
    if (sessionStorage.getItem('currentUser')) {
        sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
    if (localStorage.getItem('currentUser')) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
    
    showMessage(messageDiv, 'Password changed successfully!', 'success');
    if (passwordForm) passwordForm.reset();
}

// ===== Dark Mode Toggle =====
function toggleDarkMode() {
    const isDark = document.getElementById('darkMode').checked;
    if (isDark) {
        document.body.classList.add('dark-mode');
        localStorage.setItem('darkMode', 'true');
    } else {
        document.body.classList.remove('dark-mode');
        localStorage.setItem('darkMode', 'false');
    }
}

// Load dark mode preference
document.addEventListener('DOMContentLoaded', function() {
    const darkMode = localStorage.getItem('darkMode');
    if (darkMode === 'true') {
        document.body.classList.add('dark-mode');
        const darkModeCheckbox = document.getElementById('darkMode');
        if (darkModeCheckbox) darkModeCheckbox.checked = true;
    }
});
// ===== Delete Account =====
function deleteAccount() {
    if (confirm('Are you sure? This cannot be undone!')) {
        if (confirm('Really delete your account?')) {
            const currentUser = getCurrentUser();
            if (currentUser) {
                localStorage.removeItem('user_' + currentUser.username);
                localStorage.removeItem('social_' + currentUser.username);
                localStorage.removeItem('currentUser');
                sessionStorage.removeItem('currentUser');
                alert('Account deleted!');
                window.location.href = 'Sign.html';
            }
        }
    }
}