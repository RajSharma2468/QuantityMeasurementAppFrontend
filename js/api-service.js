
// API Service Module for ASP.NET Core Backend
// Backend URL: http://localhost:5283/api

class APIService {
    constructor() {
        this.baseURL = 'http://localhost:5283/api';
        this.token = localStorage.getItem('token');
    }

    // Generic fetch wrapper with error handling
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            ...(this.token && { 'Authorization': `Bearer ${this.token}` }),
            ...options.headers
        };

        try {
            console.log(`API Request: ${options.method || 'GET'} ${url}`);
            
            const response = await fetch(url, {
                ...options,
                headers,
                mode: 'cors'
            });

            if (response.status === 401) {
                this.clearToken();
                if (window.showNotification) {
                    window.showNotification('Session expired. Please login again.', 'error');
                }
                throw new Error('Session expired. Please login again.');
            }

            if (response.status === 204) {
                return { success: true, data: null };
            }

            if (!response.ok) {
                let errorMessage;
                try {
                    const error = await response.json();
                    errorMessage = error.message || error.title || `HTTP error! status: ${response.status}`;
                } catch {
                    errorMessage = `HTTP error! status: ${response.status}`;
                }
                throw new Error(errorMessage);
            }

            const data = await response.json();
            return { success: true, data };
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

    // Auth endpoints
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
            email: credentials.username,
            password: credentials.password
        });
        
        if (result.success && result.data.token) {
            this.setToken(result.data.token);
        }
        return result;
    }

    async getMeasurements() {
        return this.get('/measurements');
    }

    async createMeasurement(measurementData) {
        return this.post('/measurements', measurementData);
    }

    async updateMeasurement(id, measurementData) {
        return this.put(`/measurements/${id}`, measurementData);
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
