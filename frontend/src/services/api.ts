import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('local_user_data');
      localStorage.removeItem('isGuest');
      localStorage.removeItem('guest_id');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export default api;
