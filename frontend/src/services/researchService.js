import api from './api';

const researchService = {
  getStats() {
    return api.get('/research/stats');
  },

  getAdminStats() {
    return api.get('/admin/stats');
  },

  getPatients() {
    return api.get('/admin/patients');
  },

  getAllUsers() {
    return api.get('/admin/users');
  },
};

export default researchService;
