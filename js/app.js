class AuthManager {
    constructor() {
        this.isAuthenticated = false;
        this.currentUser = null;
    }

    async checkAuth() {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const result = await api.getCurrentUser();
                if (result.success) {
                    this.isAuthenticated = true;
                    this.currentUser = result.data;
                    this.updateUIForAuthenticatedUser();
                    return true;
                } else {
                    api.clearToken();
                }
            } catch (error) {
                console.error('Auth check failed:', error);
                api.clearToken();
            }
        }
        this.isAuthenticated = false;
        this.updateUIForUnauthenticatedUser();
        return false;
    }

    updateUIForAuthenticatedUser() {
        const userNameSpan = document.getElementById('userName');
        if (userNameSpan) {
            userNameSpan.textContent = this.currentUser?.userName || this.currentUser?.email || 'User';
        }
        
        document.getElementById('app').style.display = 'block';
        this.closeLoginModal();
        
        if (window.uiManager) {
            window.uiManager.init();
            measurementManager.loadMeasurements();
        }
    }

    updateUIForUnauthenticatedUser() {
        const userNameSpan = document.getElementById('userName');
        if (userNameSpan) {
            userNameSpan.textContent = 'Guest';
        }
        
        document.getElementById('app').style.display = 'block';
        this.showLoginModal();
    }

    showLoginModal() {
        const modal = document.getElementById('loginModal');
        if (modal) {
            modal.classList.add('active');
        }
    }

    closeLoginModal() {
        const modal = document.getElementById('loginModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    async login(email, password) {
        console.log('🔐 Login attempt:', { email, password });
        
        const result = await api.login({ email: email, password: password });
        
        console.log('📦 Login result:', result);
        
        if (result.success) {
            let token = null;
            if (result.data?.token) token = result.data.token;
            else if (result.token) token = result.token;
            else if (result.data?.data?.token) token = result.data.data.token;
            
            if (token) {
                localStorage.setItem('token', token);
                this.isAuthenticated = true;
                this.currentUser = { email: email };
                this.updateUIForAuthenticatedUser();
                showNotification('Login successful!', 'success');
                return true;
            }
        }
        showNotification(result.error || 'Login failed', 'error');
        return false;
    }

    async register(userData) {
        if (userData.password !== userData.confirmPassword) {
            showNotification('Passwords do not match!', 'error');
            return false;
        }
        
        if (userData.password.length < 6) {
            showNotification('Password must be at least 6 characters', 'error');
            return false;
        }
        
        const result = await api.register(userData);
        if (result.success) {
            showNotification('Registration successful! Please login.', 'success');
            this.switchAuthTab('login');
            return true;
        } else {
            showNotification(result.error || 'Registration failed', 'error');
            return false;
        }
    }

    logout() {
        api.logout();
        this.isAuthenticated = false;
        this.currentUser = null;
        this.updateUIForUnauthenticatedUser();
        showNotification('Logged out successfully', 'info');
    }

    switchAuthTab(tab) {
        document.querySelectorAll('.auth-tab').forEach(btn => {
            if (btn.dataset.authTab === tab) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        document.getElementById('loginForm').classList.toggle('active', tab === 'login');
        document.getElementById('registerForm').classList.toggle('active', tab === 'register');
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    console.log('UC19 - Quantity Measurement App Initialized');
    console.log('Connecting to ASP.NET API at: http://localhost:5283/api');
    
    const authManager = new AuthManager();
    window.authManager = authManager;
    
    const closeLoginModal = document.querySelector('.close-login-modal');
    if (closeLoginModal) {
        closeLoginModal.addEventListener('click', () => authManager.closeLoginModal());
    }
    
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('loginModal');
        if (e.target === modal) {
            authManager.closeLoginModal();
        }
        const measurementModal = document.getElementById('measurementModal');
        if (e.target === measurementModal && window.uiManager) {
            uiManager.closeModal();
        }
    });
    
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', (e) => {
            authManager.switchAuthTab(e.target.dataset.authTab);
        });
    });
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        // Remove old event listeners by cloning
        const newForm = loginForm.cloneNode(true);
        loginForm.parentNode.replaceChild(newForm, loginForm);
        
        newForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            await authManager.login(email, password);
        });
    }
    
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        const newRegisterForm = registerForm.cloneNode(true);
        registerForm.parentNode.replaceChild(newRegisterForm, registerForm);
        
        newRegisterForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const userData = {
                firstName: document.getElementById('regFirstName').value,
                lastName: document.getElementById('regLastName').value,
                username: document.getElementById('regUsername').value,
                email: document.getElementById('regEmail').value,
                password: document.getElementById('regPassword').value,
                confirmPassword: document.getElementById('regConfirmPassword').value
            };
            await authManager.register(userData);
        });
    }
    
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            authManager.logout();
        });
    }
    
    await authManager.checkAuth();
    
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'n' && authManager.isAuthenticated) {
            e.preventDefault();
            if (window.uiManager) {
                window.uiManager.openAddMeasurementModal();
            }
        }
    });
    
    window.addEventListener('online', () => {
        showNotification('You are back online!', 'success');
        if (authManager.isAuthenticated) {
            measurementManager.loadMeasurements();
        }
    });
    
    window.addEventListener('offline', () => {
        showNotification('You are offline. Data will be saved locally.', 'warning');
    });
});

console.log('UC19 App loaded. Available globally:');
console.log('- api: API service (connected to http://localhost:5283/api)');
console.log('- measurementManager: Measurement management');
console.log('- uiManager: UI management');
console.log('- authManager: Authentication management');
console.log('- utils: Utility functions');