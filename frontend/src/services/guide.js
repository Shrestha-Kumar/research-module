// /frontend/src/services/guide.js
// ✅ COMPLETE GUIDE SERVICE WITH ALL MEETING MANAGEMENT

import api from './api';
export const guideService = {
  // ============================================
  // DASHBOARD
  // ============================================
  
  getDashboard: async () => {
    try {
      console.log('📊 Fetching guide dashboard...');
      const response = await api.get('/guide/dashboard');
      console.log('✅ Dashboard data:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Dashboard error:', error.response?.data);
      throw error;
    }
  },

  // ============================================
  // SCHOLARS MANAGEMENT
  // ============================================
  
  getScholars: async () => {
    try {
      console.log('📚 Fetching scholars...');
      const response = await api.get('/guide/scholars');
      console.log('✅ Scholars data:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Get scholars error:', error.response?.data);
      throw error;
    }
  },

  // ============================================
  // MEETING MANAGEMENT - CREATE
  // ============================================
  
  scheduleMeeting: async (meetingData) => {
    try {
      console.log('📝 Scheduling meeting:', meetingData);
      const response = await api.post('/guide/meetings/schedule', meetingData);
      console.log('✅ Meeting scheduled:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Schedule meeting error:', error.response?.data);
      throw error;
    }
  },

  // ============================================
  // MEETING MANAGEMENT - READ
  // ============================================
  
  getMeetings: async () => {
    try {
      console.log('📅 Fetching meetings...');
      const response = await api.get('/guide/meetings');
      console.log('✅ Meetings data:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Get meetings error:', error.response?.data);
      throw error;
    }
  },

  getMeeting: async (meetingId) => {
    try {
      console.log(`📋 Fetching meeting ${meetingId}...`);
      const response = await api.get(`/guide/meetings/${meetingId}`);
      console.log('✅ Meeting data:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Get meeting error:', error.response?.data);
      throw error;
    }
  },

  // ============================================
  // MEETING MANAGEMENT - APPROVE/REJECT
  // ============================================
  
  approveMeeting: async (meetingId) => {
    try {
      console.log(`✅ Approving meeting ${meetingId}...`);
      const response = await api.post(`/guide/meetings/${meetingId}/approve`);
      console.log('✅ Meeting approved:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Approve meeting error:', error.response?.data);
      throw error;
    }
  },

  rejectMeeting: async (meetingId) => {
    try {
      console.log(`❌ Rejecting meeting ${meetingId}...`);
      const response = await api.post(`/guide/meetings/${meetingId}/reject`);
      console.log('✅ Meeting rejected:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Reject meeting error:', error.response?.data);
      throw error;
    }
  },

  // ============================================
  // MEETING MANAGEMENT - COMPLETE
  // ============================================
  
  completeMeeting: async (meetingId) => {
    try {
      console.log(`✔️ Completing meeting ${meetingId}...`);
      const response = await api.post(`/guide/meetings/${meetingId}/complete`);
      console.log('✅ Meeting completed:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Complete meeting error:', error.response?.data);
      throw error;
    }
  },

  // ============================================
  // MEETING MANAGEMENT - RESCHEDULE
  // ============================================
  
  rescheduleMeeting: async (meetingId, newData) => {
    try {
      console.log(`🔄 Rescheduling meeting ${meetingId}:`, newData);
      const response = await api.put(`/guide/meetings/${meetingId}/reschedule`, newData);
      console.log('✅ Meeting rescheduled:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Reschedule meeting error:', error.response?.data);
      throw error;
    }
  },

  // ============================================
  // MEETING MANAGEMENT - CLEANUP
  // ============================================
  
  cleanupOldMeetings: async () => {
    try {
      console.log('🧹 Cleaning up old meetings...');
      const response = await api.delete('/guide/meetings/cleanup');
      console.log('✅ Cleanup completed:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Cleanup error:', error.response?.data);
      throw error;
    }
  },

  // ============================================
  // MEETING MANAGEMENT - DELETE
  // ============================================
  
  deleteMeeting: async (meetingId) => {
    try {
      console.log(`🗑️ Deleting meeting ${meetingId}...`);
      const response = await api.delete(`/guide/meetings/${meetingId}`);
      console.log('✅ Meeting deleted:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Delete meeting error:', error.response?.data);
      throw error;
    }
  },

  // ============================================
  // PROGRESS REPORTS (TODO: Implement later)
  // ============================================
  
  getProgressReports: async () => {
    try {
      console.log('📑 Fetching progress reports...');
      const response = await api.get('/guide/progress-reports');
      return response.data;
    } catch (error) {
      console.error('❌ Get progress reports error:', error.response?.data);
      throw error;
    }
  },

  reviewProgressReport: async (reportId, reviewData) => {
    try {
      console.log(`📝 Reviewing progress report ${reportId}:`, reviewData);
      const response = await api.post(`/guide/progress-reports/${reportId}/review`, reviewData);
      return response.data;
    } catch (error) {
      console.error('❌ Review progress report error:', error.response?.data);
      throw error;
    }
  },

  // ============================================
// TRAVEL GRANTS
// ============================================

// getTravelGrants: async () => {
//   try {
//     console.log('✈️ Fetching travel grants...');
//     const response = await api.get('/guide/travel-grants');
//     console.log('✅ Grants data:', response.data);
//     return response.data;
//   } catch (error) {
//     console.error('❌ Get grants error:', error.response?.data);
//     throw error;
//   }
// },

// approveTravelGrant: async (grantId) => {
//   try {
//     console.log(`✅ Approving grant ${grantId}...`);
//     const response = await api.post(`/guide/travel-grants/${grantId}/approve`);
//     console.log('✅ Grant approved:', response.data);
//     return response.data;
//   } catch (error) {
//     console.error('❌ Approve grant error:', error.response?.data);
//     throw error;
//   }
// },

// rejectTravelGrant: async (grantId, reason) => {
//   try {
//     console.log(`❌ Rejecting grant ${grantId}...`);
//     const response = await api.post(`/guide/travel-grants/${grantId}/reject`, { reason });
//     console.log('✅ Grant rejected:', response.data);
//     return response.data;
//   } catch (error) {
//     console.error('❌ Reject grant error:', error.response?.data);
//     throw error;
//   }
// },
// ============================================
// TRAVEL GRANTS REVIEW
// ============================================

getTravelGrants: async () => {
  try {
    const response = await api.get('/guide/travel-grants');
    return response.data;
  } catch (error) {
    console.error('Error fetching travel grants:', error);
    throw error;
  }
},

approveTravelGrant: async (grantId, remarks = '') => {
  try {
    const response = await api.post(`/guide/travel-grants/${grantId}/approve`, { remarks });
    return response.data;
  } catch (error) {
    console.error('Error approving grant:', error);
    throw error;
  }
},

rejectTravelGrant: async (grantId, reason) => {
  try {
    const response = await api.post(`/guide/travel-grants/${grantId}/reject`, { reason });
    return response.data;
  } catch (error) {
    console.error('Error rejecting grant:', error);
    throw error;
  }
},

// ============================================
  // LEAVE APPLICATIONS MANAGEMENT
  // ============================================

  getLeaveApplications: async () => {
    try {
      const response = await api.get('/guide/leave-applications');
      return response.data;
    } catch (error) {
      console.error('Error fetching leave applications:', error);
      throw error;
    }
  },

  approveLeave: async (leaveId, remarks = '') => {
    try {
      const response = await api.post(`/guide/leave-applications/${leaveId}/approve`, { remarks });
      return response.data;
    } catch (error) {
      console.error('Error approving leave:', error);
      throw error;
    }
  },

  rejectLeave: async (leaveId, remarks) => {
    try {
      const response = await api.post(`/guide/leave-applications/${leaveId}/reject`, { remarks });
      return response.data;
    } catch (error) {
      console.error('Error rejecting leave:', error);
      throw error;
    }
  },

};

export default guideService;