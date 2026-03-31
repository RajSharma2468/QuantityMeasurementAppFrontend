// import axios from 'axios';

// const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5283/api';
// const API_KEY = process.env.REACT_APP_API_KEY || 'MySecretApiKey123';

// const api = axios.create({
//   baseURL: API_URL,
//   headers: {
//     'Content-Type': 'application/json',
//     'X-API-Key': API_KEY,
//   },
// });

// api.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem('token');
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       localStorage.removeItem('token');
//       window.location.href = '/login';
//     }
//     return Promise.reject(error);
//   }
// );

// export const authService = {
//   register: async (userData) => {
//     const response = await api.post('/auth/register', {
//       email: userData.email,
//       username: userData.username,
//       password: userData.password,
//       confirmPassword: userData.confirmPassword,
//       firstName: userData.firstName || '',
//       lastName: userData.lastName || '',
//     });
//     return response.data;
//   },

//   login: async (credentials) => {
//     const response = await api.post('/auth/login', {
//       email: credentials.email,
//       password: credentials.password,
//     });
//     if (response.data?.data?.token) {
//       localStorage.setItem('token', response.data.data.token);
//     }
//     return response.data;
//   },

//   logout: () => {
//     localStorage.removeItem('token');
//   },

//   getCurrentUser: async () => {
//     const response = await api.get('/auth/me');
//     return response.data;
//   },
// };

// export const measurementService = {
//   getAll: async () => {
//     const response = await api.get('/measurements');
//     return response.data;
//   },
//   create: async (data) => {
//     const response = await api.post('/measurements', data);
//     return response.data;
//   },
//   update: async (id, data) => {
//     const response = await api.put(`/measurements/${id}`, data);
//     return response.data;
//   },
//   delete: async (id) => {
//     const response = await api.delete(`/measurements/${id}`);
//     return response.data;
//   },
// };

// export default api;

import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5283/api"
});

// attach JWT token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

/* ================= AUTH SERVICE ================= */

export const authService = {

  login: async (credentials) => {
    const res = await API.post("/auth/login", credentials);
    return res.data;
  },

  register: async (data) => {
    const res = await API.post("/auth/register", data);
    return res.data;
  },

  getCurrentUser: async () => {
    const res = await API.get("/auth/me");
    return res.data;
  },

  logout: () => {
    localStorage.removeItem("token");
  }

};

/* ================= MEASUREMENT SERVICE ================= */

export const measurementService = {

  getAll: async () => {
    const res = await API.get("/measurements");
    return res.data;
  },

  getById: async (id) => {
    const res = await API.get(`/measurements/${id}`);
    return res.data;
  },

  create: async (data) => {
    const res = await API.post("/measurements", data);
    return res.data;
  },

  update: async (id, data) => {
    const res = await API.put(`/measurements/${id}`, data);
    return res.data;
  },

  delete: async (id) => {
    const res = await API.delete(`/measurements/${id}`);
    return res.data;
  }

};

export default API;