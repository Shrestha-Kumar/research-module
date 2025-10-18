import { create } from 'zustand';
import { authService } from '../services/auth';

export const useAuthStore = create((set) => ({
  user: authService.getCurrentUser(),
  isAuthenticated: authService.isAuthenticated(),
  
  login: async (email, password) => {
    try {
      const data = await authService.login(email, password);
      
      // DEBUG: Log what backend returned
      console.log('🔐 Backend Login Response:', data);
      
      // Handle different possible response structures
      const token = data.access_token || data.token;
      const user = data.user;
      
      if (!token) {
        throw new Error('No token received from backend');
      }
      
      if (!user) {
        throw new Error('No user data received from backend');
      }
      
      // Save to localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      console.log('✅ Token saved:', token);
      console.log('✅ User saved:', user);
      
      set({ user, isAuthenticated: true });
      return data;
    } catch (error) {
      console.error('❌ Login error:', error);
      throw error;
    }
  },
  
  logout: () => {
    authService.logout();
    set({ user: null, isAuthenticated: false });
  },
  
  setUser: (user) => set({ user, isAuthenticated: true }),
}));