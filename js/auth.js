// Authentication Module
class Auth {
    constructor() {
        this.init();
    }

    init() {
        // Initialize default admin if not exists
        this.initDefaultAdmin();
        
        // Check if user is on login page or dashboard
        if (window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('Website/')) {
            this.setupLogin();
        } else if (window.location.pathname.includes('dashboard.html')) {
            this.checkAuth();
        }
    }

    initDefaultAdmin() {
        const admins = this.getAdmins();
        if (admins.length === 0) {
            // Create default admin account
            const defaultAdmin = {
                id: this.generateId(),
                username: 'admin',
                password: 'admin123', // In production, this should be hashed
                createdAt: new Date().toISOString()
            };
            admins.push(defaultAdmin);
            localStorage.setItem('furnworld_admins', JSON.stringify(admins));
        }
    }

    getAdmins() {
        const admins = localStorage.getItem('furnworld_admins');
        return admins ? JSON.parse(admins) : [];
    }

    setupLogin() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
    }

    handleLogin() {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const errorMessage = document.getElementById('errorMessage');

        if (!username || !password) {
            this.showError('Please enter both username and password');
            return;
        }

        const admins = this.getAdmins();
        const admin = admins.find(a => a.username === username && a.password === password);

        if (admin) {
            // Store current user
            localStorage.setItem('furnworld_current_user', JSON.stringify({
                id: admin.id,
                username: admin.username,
                loginTime: new Date().toISOString()
            }));

            // Redirect to dashboard
            window.location.href = 'dashboard.html';
        } else {
            this.showError('Invalid username or password');
        }
    }

    showError(message) {
        const errorMessage = document.getElementById('errorMessage');
        if (errorMessage) {
            errorMessage.textContent = message;
            errorMessage.classList.add('show');
            setTimeout(() => {
                errorMessage.classList.remove('show');
            }, 5000);
        }
    }

    checkAuth() {
        const currentUser = this.getCurrentUser();
        if (!currentUser) {
            window.location.href = 'index.html';
            return;
        }

        // Display current user
        const userElement = document.getElementById('currentUser');
        if (userElement) {
            userElement.textContent = `Logged in as: ${currentUser.username}`;
        }

        // Setup logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.logout();
            });
        }
    }

    getCurrentUser() {
        const user = localStorage.getItem('furnworld_current_user');
        return user ? JSON.parse(user) : null;
    }

    logout() {
        localStorage.removeItem('furnworld_current_user');
        window.location.href = 'index.html';
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
}

// Initialize auth when script loads
const auth = new Auth();

