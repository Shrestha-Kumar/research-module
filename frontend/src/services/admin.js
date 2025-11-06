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

  // ✅ NEW - Create Guide
  createGuide: async (guideData) => {
    const response = await api.post('/admin/guides', guideData);
    return response.data;
  },

  // ✅ NEW - Get Guide Details
  getGuideDetails: async (guideId) => {
    const response = await api.get(`/admin/guides/${guideId}`);
    return response.data;
  },

  // ✅ NEW - Get Unassigned Scholars
  getUnassignedScholars: async () => {
    const response = await api.get('/admin/scholars/unassigned');
    return response.data;
  },

  // ✅ NEW - Assign Scholar to Guide
  assignScholarToGuide: async (guideId, scholarId) => {
    const response = await api.post(`/admin/guides/${guideId}/assign-scholar`, {
      scholar_id: scholarId
    });
    return response.data;
  },

  // ✅ NEW - Get all submissions
  getAllSubmissions: async (type = 'all', status = 'all') => {
    const response = await api.get('/admin/submissions', {
      params: { type, status }
    });
    return response.data;
  },

  // ✅ NEW - Get submission details
  getSubmissionDetails: async (submissionType, submissionId) => {
    const response = await api.get(`/admin/submissions/${submissionType}/${submissionId}`);
    return response.data;
  },

  // ✅ NEW - Update submission status
  updateSubmissionStatus: async (submissionType, submissionId, status, feedback) => {
    const response = await api.put(`/admin/submissions/${submissionType}/${submissionId}/status`, {
      status,
      feedback
    });
    return response.data;
  },

  // ✅ NEW - Get submission statistics
  getSubmissionStats: async () => {
    const response = await api.get('/admin/submissions/stats');
    return response.data;
  },

  // ✅ NEW - Get analytics data
  getAnalytics: async () => {
    const response = await api.get('/admin/analytics');
    return response.data;
  },

  // ✅ NEW - Get recent activities
  getRecentActivities: async () => {
    const response = await api.get('/admin/analytics/activities');
    return response.data;
  },

  // ✅ NEW - Export report
  exportReport: async (reportType) => {
    const response = await api.get(`/admin/analytics/export/${reportType}`);
    return response.data;
  },

// ============================================
  // SETTINGS SECTION - NEW API METHODS
  // ============================================

  // Get system settings
  getSettings: async () => {
    const response = await api.get('/admin/settings');
    return response.data;
  },

  // Update system settings
  updateSettings: async (settingsData) => {
    const response = await api.put('/admin/settings', settingsData);
    return response.data;
  },

  // Get all users for management
  getAllUsersForSettings: async () => {
    const response = await api.get('/admin/settings/users');
    return response.data;
  },

  // Delete/deactivate user
  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/settings/users/${userId}`);
    return response.data;
  },

  // Send bulk notification
  sendBulkNotification: async (notificationData) => {
    const response = await api.post('/admin/settings/notifications/send', notificationData);
    return response.data;
  },

  // Create backup
  createBackup: async () => {
    const response = await api.post('/admin/settings/backup');
    return response.data;
  },

  // Get activity logs
  getActivityLogs: async () => {
    const response = await api.get('/admin/settings/activity-logs');
    return response.data;
  },

};