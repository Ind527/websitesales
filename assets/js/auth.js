// Authentication System for SITUSKITA Affiliate
class AuthSystem {
    constructor() {
        this.init();
    }

    init() {
        this.initializeDefaultAdmin();
        this.bindEvents();
    }

    // Initialize default admin user
    initializeDefaultAdmin() {
        let users = this.getUsers();
        const adminExists = users.some(user => user.email === 'admin@situskita.site');
        
        if (!adminExists) {
            const adminUser = {
                id: this.generateId(),
                email: 'admin@situskita.site',
                password: 'STP@2025', // In real system, this should be hashed
                role: 'admin',
                name: 'Administrator',
                status: 'active',
                createdAt: new Date().toISOString()
            };
            
            users.push(adminUser);
            localStorage.setItem('users', JSON.stringify(users));
        }
    }

    // Get users from localStorage
    getUsers() {
        const users = localStorage.getItem('users');
        return users ? JSON.parse(users) : [];
    }

    // Save users to localStorage
    saveUsers(users) {
        localStorage.setItem('users', JSON.stringify(users));
    }

    // Generate unique ID
    generateId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Validate login
    validateLogin(email, password) {
        const users = this.getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user) {
            return { success: false, message: 'Email atau password salah' };
        }
        
        if (user.status !== 'active') {
            return { success: false, message: 'Akun Anda telah dinonaktifkan' };
        }
        
        return { success: true, user: user };
    }

    // Login function
    login(email, password) {
        const result = this.validateLogin(email, password);
        
        if (result.success) {
            // Set session
            const session = {
                userId: result.user.id,
                email: result.user.email,
                role: result.user.role,
                name: result.user.name,
                loginTime: new Date().toISOString()
            };
            
            localStorage.setItem('currentUser', JSON.stringify(session));
            
            // Redirect based on role
            this.redirectUser(result.user.role);
            return { success: true };
        } else {
            return result;
        }
    }

    // Redirect user based on role
    redirectUser(role) {
        setTimeout(() => {
            switch (role) {
                case 'admin':
                    window.location.href = 'admin.html';
                    break;
                case 'sales':
                    window.location.href = 'dashboard.html';
                    break;
                default:
                    window.location.href = 'index.html';
            }
        }, 1000);
    }

    // Check if user is logged in
    isLoggedIn() {
        const currentUser = localStorage.getItem('currentUser');
        return currentUser !== null;
    }

    // Get current user
    getCurrentUser() {
        const currentUser = localStorage.getItem('currentUser');
        return currentUser ? JSON.parse(currentUser) : null;
    }

    // Logout function
    logout() {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }

    // Check role access
    checkRoleAccess(allowedRoles) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) {
            window.location.href = 'index.html';
            return false;
        }
        
        if (!allowedRoles.includes(currentUser.role)) {
            // Redirect to appropriate page
            if (currentUser.role === 'admin') {
                window.location.href = 'admin.html';
            } else if (currentUser.role === 'sales') {
                window.location.href = 'dashboard.html';
            } else {
                window.location.href = 'index.html';
            }
            return false;
        }
        
        return true;
    }

    // Show alert message
    showAlert(message, type = 'error') {
        const alert = document.getElementById('alert');
        if (alert) {
            alert.textContent = message;
            alert.className = `alert alert-${type} show`;
            
            setTimeout(() => {
                alert.classList.remove('show');
            }, 5000);
        }
    }

    // Bind events
    bindEvents() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const email = document.getElementById('email').value;
                const password = document.getElementById('password').value;
                
                const result = this.login(email, password);
                if (!result.success) {
                    this.showAlert(result.message, 'error');
                } else {
                    this.showAlert('Login berhasil! Mengalihkan...', 'success');
                }
            });
        }

        // Check if user is already logged in
        if (this.isLoggedIn() && window.location.pathname.includes('index.html')) {
            const currentUser = this.getCurrentUser();
            this.redirectUser(currentUser.role);
        }
    }
}

// Initialize auth system
const auth = new AuthSystem();

// Export for use in other modules
window.AuthSystem = AuthSystem;