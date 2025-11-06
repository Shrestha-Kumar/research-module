import api from './api';

export const guideService = {
  getDashboard: async () => {
    try {
      const response = await api.get('/guide/dashboard');
      return response.data;
    } catch (error) {
      console.error('Error fetching dashboard:', error);
      throw error;
    }
  },

  getScholars: async () => {
    try {
      const response = await api.get('/guide/scholars');
      return response.data;
    } catch (error) {
      console.error('Error fetching scholars:', error);
      throw error;
    }
  },

  scheduleMeeting: async (meetingData) => {
    try {
      const response = await api.post('/guide/meeting', meetingData);
      return response.data;
    } catch (error) {
      console.error('Error scheduling meeting:', error);
      throw error;
    }
  },

  getMeetings: async () => {
    try {
      const response = await api.get('/guide/meetings');
      return response.data;
    } catch (error) {
      console.error('Error fetching meetings:', error);
      throw error;
    }
  },

  getReviews: async () => {
    try {
      const response = await api.get('/guide/reviews');
      return response.data;
    } catch (error) {
      console.error('Error fetching reviews:', error);
      throw error;
    }
  },

  submitReview: async (reviewData) => {
    try {
      const response = await api.post('/guide/progress-review', reviewData);
      return response.data;
    } catch (error) {
      console.error('Error submitting review:', error);
      throw error;
    }
  },
};