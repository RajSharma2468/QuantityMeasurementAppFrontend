class APIService {
    constructor() {
        this.baseURL = 'http://localhost:5283/api';
        this.token = localStorage.getItem('token');
    }

    async request(endpoint, options = {}) {
        const url = this.baseURL + endpoint;
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-API-Key': 'MySecretApiKey123'
        };
        
        if (this.token) {
            headers['Authorization'] = 'Bearer ' + this.token;
        }

        try {
            const response = await fetch(url, {
                method: options.method || 'GET',
                headers: headers,
                body: options.body || null,
                mode: 'cors'
            });

            const data = await response.json();

            if (response.status === 401) {
                this.clearToken();
                if (window.showNotification) {
                    window.showNotification('Session expired. Please login again.', 'error');
                }
            }

            if (!response.ok) {
                return { success: false, error: data.message || 'Request failed' };
            }

            return { success: true, data: data };
        } catch (error) {
            console.error('API Error:', error);
            return { success: false, error: error.message };
        }
    }

    get(endpoint) { 
        return this.request(endpoint, { method: 'GET' }); 
    }
    
    post(endpoint, data) { 
        return this.request(endpoint, { 
            method: 'POST', 
            body: JSON.stringify(data) 
        }); 
    }
    
    put(endpoint, data) { 
        return this.request(endpoint, { 
            method: 'PUT', 
            body: JSON.stringify(data) 
        }); 
    }
    
    delete(endpoint) { 
        return this.request(endpoint, { method: 'DELETE' }); 
    }

    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
    }

    clearToken() {
        this.token = null;
        localStorage.removeItem('token');
    }

    async getCurrentUser() {
        return this.get('/auth/me');
    }

    async register(userData) {
        return this.post('/auth/register', {
            email: userData.email,
            username: userData.username,
            password: userData.password,
            confirmPassword: userData.confirmPassword,
            firstName: userData.firstName || '',
            lastName: userData.lastName || ''
        });
    }

    async login(credentials) {
        const result = await this.post('/auth/login', {
            email: credentials.email,
            password: credentials.password
        });
        
        if (result.success && result.data?.data?.token) {
            this.setToken(result.data.data.token);
        } else if (result.success && result.data?.token) {
            this.setToken(result.data.token);
        }
        
        return result;
    }

    //  Measurement Methods
    async getMeasurements() {
        return this.get('/measurements');
    }

    async createMeasurement(data) {
        return this.post('/measurements', data);
    }

    async updateMeasurement(id, data) {
        return this.put(`/measurements/${id}`, data);
    }

    async deleteMeasurement(id) {
        return this.delete(`/measurements/${id}`);
    }

    logout() {
        this.clearToken();
        localStorage.removeItem('user');
    }
}

const api = new APIService();
window.api = api;