import axios from 'axios';
import { appStorage } from './storage/storageAdapter';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = appStorage.getItem<string>('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl: string = error.config?.url || '';
    const status: number = error.response?.status;

    // Skip the global 401 handler for the initial auth check.
    // AuthContext calls /auth/profile to determine if the user is logged in —
    // getting a 401 there is an expected "not authenticated" signal, NOT an
    // indication that a previously-valid session was revoked.
    const isAuthProbe = requestUrl.includes('/auth/profile');

    const isGuest = appStorage.getItem<string>('isGuest') === 'true';

    if (status === 401 && !isAuthProbe && !isGuest) {
      // A protected resource returned 401 — the session has expired.
      // Clear all auth storage and redirect to login via StorageAdapter.
      appStorage.removeItem('auth_token');
      appStorage.removeItem('isAuthenticated');
      appStorage.removeItem('local_user_data');
      appStorage.removeItem('isGuest');
      appStorage.removeItem('guest_id');

      // Avoid infinite redirect loop if already on public pages
      const publicPaths = ['/', '/login', '/register', '/plans'];
      if (!publicPaths.includes(window.location.pathname)) {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);


export default api;
