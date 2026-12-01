import axios from 'axios';

// Get or generate persistent guest session ID
const getGuestSessionId = () => {
  let sessionId = localStorage.getItem('atelier_guest_id');
  if (!sessionId) {
    sessionId = 'gst_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
    localStorage.setItem('atelier_guest_id', sessionId);
  }
  return sessionId;
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor: attach token & guest session id
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('atelier_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config.headers['x-guest-session-id'] = getGuestSessionId();
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle expired tokens
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear expired token if 401 occurred on protected route
      if (localStorage.getItem('atelier_token') && !error.config.url.includes('/auth/login')) {
        localStorage.removeItem('atelier_token');
        localStorage.removeItem('atelier_user');
      }
    }
    const message = error.response?.data?.message || error.message || 'Lỗi kết nối máy chủ';
    return Promise.reject(new Error(message));
  }
);

export default api;
