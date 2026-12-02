import axios from 'axios';
import { store } from '../store';
import { logout } from '../store/slices/authSlice';
import { notify } from '../components/NotificationStack';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor inject Bearer token from Redux store auth.token
api.interceptors.request.use(
  (config) => {
    const state = store?.getState?.();
    const token = state?.auth?.token || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor unmaps ApiResponse envelope
api.interceptors.response.use(
  (response) => {
    const resData = response?.data;
    if (resData && typeof resData === 'object' && 'success' in resData) {
      if (resData.success) {
        const payload = resData.data !== undefined ? resData.data : resData;
        // Backwards-compat: allow payload.data and payload.success if accessed
        if (payload && (typeof payload === 'object' || Array.isArray(payload))) {
          try {
            payload.data = resData.data;
            payload.success = true;
          } catch (_) {}
        }
        return payload;
      } else {
        const msg = resData.message || 'Operation failed';
        notify(msg, 'error');
        return Promise.reject(new Error(msg));
      }
    }
    return resData !== undefined ? resData : response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      try {
        store.dispatch(logout());
      } catch (_) {}
      notify('Session expired. Please login again.', 'error');
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
