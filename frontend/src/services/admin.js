import api from './api';

export const adminService = {
  getDashboard: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  assignGuide: async (data) => {
    const response = await api.post('/admin/assign-guide', data);
    return response.data;
  },

  assignTASupervisor: async (data) => {
    const response = await api.post('/admin/assign-ta-supervisor', data);
    return response.data;
  },

  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },

  getAllScholars: async () => {
    const response = await api.get('/admin/scholars');
    return response.data;
  },

  getAllGuides: async () => {
    const response = await api.get('/admin/guides');
    return response.data;
  },
};
