import api from './api';

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    
    console.log('🔍 Raw backend response:', response.data);
    
    // Backend returns: { access_token, user } or { token, user }
    const token = response.data.access_token || response.data.token;
    const user = response.data.user;
    
    if (token && user) {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      console.log('✅ Saved token:', token.substring(0, 20) + '...');
      console.log('✅ Saved user:', user);
    } else {
      console.error('❌ Invalid response structure:', response.data);
    }
    
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    console.log('🚪 Logged out - cleared localStorage');
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    const parsed = user ? JSON.parse(user) : null;
    console.log('👤 Current user from localStorage:', parsed);
    return parsed;
  },

  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    const hasToken = !!token;
    console.log('🔐 Is authenticated:', hasToken);
    return hasToken;
  },
};