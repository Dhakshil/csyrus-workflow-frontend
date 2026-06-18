import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  withCredentials: false,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: auto-attach JWT to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: on 401, clear token + redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      // Only redirect if we're not already on login/callback
      if (!window.location.pathname.startsWith("/login") && !window.location.pathname.startsWith("/auth/callback")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;