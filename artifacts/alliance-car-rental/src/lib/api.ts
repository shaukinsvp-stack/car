import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  try {
    const stored = localStorage.getItem('auth-storage');
    if (stored) {
      const parsed = JSON.parse(stored);
      const token = parsed?.state?.token;
      if (token) config.headers.Authorization = `Bearer ${token}`;
    }
  } catch { /* ignore */ }
  return config;
});

const ADMIN_PATHS = ['/dashboard', '/fleet', '/bookings', '/calendar', '/customers', '/billing', '/expenses', '/maintenance', '/reports', '/profit', '/settings', '/users'];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      const path = window.location.pathname;
      const isAdminRoute = ADMIN_PATHS.some((p) => path.startsWith(p));
      if (isAdminRoute) window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
