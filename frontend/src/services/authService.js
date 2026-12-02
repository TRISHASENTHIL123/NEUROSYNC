import api from './api';

const authService = {
  login(credentials) {
    return api.post('/auth/login', credentials);
  },

  register(data) {
    return api.post('/auth/register', data);
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },
};

export default authService;
