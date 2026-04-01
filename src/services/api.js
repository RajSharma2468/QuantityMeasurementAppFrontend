import axios from "axios";

const API = axios.create({
  baseURL: "https://quantitymeasurementappbyrj.onrender.com/api",
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': 'MySecretApiKey123'  
  }
});

// Request interceptor - Add token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  console.log(` API Request: ${config.method?.toUpperCase()} ${config.url}`);
  return config;
});

// Response interceptor - Log responses
API.interceptors.response.use(
  (response) => {
    console.log(` API Response: ${response.config.url}`, response.data);
    return response;
  },
  (error) => {
    console.error(` API Error: ${error.config?.url}`, error.response?.data || error.message);
    return Promise.reject(error);
  }
);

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
    console.log(' Creating measurement:', data);
    const res = await API.post("/measurements", data);
    console.log(' Create response:', res.data);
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