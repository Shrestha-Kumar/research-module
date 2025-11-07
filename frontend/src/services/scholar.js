// src/services/scholar.js
import api from './api';

export const scholarService = {
  // Get scholar dashboard data
  getDashboard: async () => {
    try {
      const response = await api.get('/scholar/dashboard');
      return response.data;
    } catch (error) {
      console.error('Error fetching scholar dashboard:', error);
      throw error;
    }
  },

  // Submit progress report
  submitProgressReport: async (formData) => {
    try {
      const response = await api.post('/scholar/progress-report', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error submitting progress report:', error);
      throw error;
    }
  },

  // Get all progress reports
  getProgressReports: async () => {
    try {
      const response = await api.get('/scholar/progress-reports');
      return response.data;
    } catch (error) {
      console.error('Error fetching progress reports:', error);
      throw error;
    }
  },

  // Submit thesis
  submitThesis: async (formData) => {
    try {
      const response = await api.post('/scholar/thesis', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error submitting thesis:', error);
      throw error;
    }
  },

  // Apply for travel grant
  applyTravelGrant: async (grantData) => {
    try {
      const response = await api.post('/scholar/travel-grant', grantData);
      return response.data;
    } catch (error) {
      console.error('Error applying for travel grant:', error);
      throw error;
    }
  },

// Get travel grants
getTravelGrants: async () => {
  try {
    console.log('✈️ Fetching travel grants...');
    const response = await api.get('/scholar/travel-grants');
    console.log('✅ Grants data:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Get grants error:', error.response?.data);
    throw error;
  }
},

// Apply for travel grant
applyTravelGrant: async (grantData) => {
  try {
    console.log('📝 Applying for travel grant:', grantData);
    const response = await api.post('/scholar/travel-grant', grantData);
    console.log('✅ Grant applied:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Apply grant error:', error.response?.data);
    throw error;
  }
},

// Cancel travel grant
cancelTravelGrant: async (grantId) => {
  try {
    console.log(`🗑️ Cancelling grant ${grantId}...`);
    const response = await api.delete(`/scholar/travel-grants/${grantId}`);
    console.log('✅ Grant cancelled:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Cancel grant error:', error.response?.data);
    throw error;
  }
},

  // ============================================
  // LEAVE APPLICATIONS
  // ============================================

  // Apply for leave
  applyLeave: async (leaveData) => {
    try {
      const response = await api.post('/scholar/leave', leaveData);
      return response.data;
    } catch (error) {
      console.error('Error applying for leave:', error);
      throw error;
    }
  },

  // Get leave applications
  getLeaveApplications: async () => {
    try {
      const response = await api.get('/scholar/leave-applications');
      return response.data;
    } catch (error) {
      console.error('Error fetching leave applications:', error);
      throw error;
    }
  },

  // Cancel leave application
  cancelLeave: async (leaveId) => {
    try {
      const response = await api.delete(`/scholar/leave/${leaveId}`);
      return response.data;
    } catch (error) {
      console.error('Error cancelling leave:', error);
      throw error;
    }
  },

  // Update leave application
  updateLeave: async (leaveId, leaveData) => {
    try {
      const response = await api.put(`/scholar/leave/${leaveId}`, leaveData);
      return response.data;
    } catch (error) {
      console.error('Error updating leave:', error);
      throw error;
    }
  },

  // Request document
  requestDocument: async (documentData) => {
    try {
      const response = await api.post('/scholar/document-request', documentData);
      return response.data;
    } catch (error) {
      console.error('Error requesting document:', error);
      throw error;
    }
  },

  // Get document requests
  getDocumentRequests: async () => {
    try {
      const response = await api.get('/scholar/document-requests');
      return response.data;
    } catch (error) {
      console.error('Error fetching document requests:', error);
      throw error;
    }
  },

  // ============================================
  // MEETINGS - UPDATED WITH NEW FUNCTIONALITY
  // ============================================

  // Get meetings
  getMeetings: async () => {
    try {
      const response = await api.get('/scholar/meetings');
      return response.data;
    } catch (error) {
      console.error('Error fetching meetings:', error);
      throw error;
    }
  },

  // ✅ NEW - Request meeting with guide
  requestMeeting: async (meetingData) => {
    try {
      const response = await api.post('/scholar/meeting-request', meetingData);
      return response.data;
    } catch (error) {
      console.error('Error requesting meeting:', error);
      throw error;
    }
  },

  // ✅ NEW - Delete meeting
  deleteMeeting: async (meetingId) => {
    try {
      const response = await api.delete(`/scholar/meetings/${meetingId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting meeting:', error);
      throw error;
    }
  },

  // Get milestones
  getMilestones: async () => {
    try {
      const response = await api.get('/scholar/milestones');
      return response.data;
    } catch (error) {
      console.error('Error fetching milestones:', error);
      throw error;
    }
  },

  // Update milestone
  updateMilestone: async (milestoneId, data) => {
    try {
      const response = await api.put(`/scholar/milestones/${milestoneId}`, data);
      return response.data;
    } catch (error) {
      console.error('Error updating milestone:', error);
      throw error;
    }
  },

  // Get thesis submissions
  getThesis: async () => {
    try {
      const response = await api.get('/scholar/thesis');
      return response.data;
    } catch (error) {
      console.error('Error fetching thesis:', error);
      throw error;
    }
  },
};