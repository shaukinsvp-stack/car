import axios from 'axios';

const CUSTOMER_TOKEN_KEY = 'customer-auth-token';

export function getCustomerToken(): string | null {
  try { return localStorage.getItem(CUSTOMER_TOKEN_KEY); } catch { return null; }
}
export function setCustomerToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
    else localStorage.removeItem(CUSTOMER_TOKEN_KEY);
  } catch { /* ignore */ }
}

const base = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
export const portalApi = axios.create({
  baseURL: `${base}/portal`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

portalApi.interceptors.request.use((config) => {
  const token = getCustomerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

portalApi.interceptors.response.use(
  (r) => r,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      const path = window.location.pathname;
      if (path.startsWith('/account') && !path.includes('/account/login')) {
        window.location.href = '/account/login';
      }
    }
    return Promise.reject(error);
  }
);
