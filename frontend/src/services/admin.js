import api from './api';

export const adminService = {
  getDashboard: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  toggleScholarStatus: async (scholarId) => {
    const response = await api.put(`/admin/scholars/${scholarId}/toggle-status`);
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

  // Create Guide
  createGuide: async (guideData) => {
    const response = await api.post('/admin/guides', guideData);
    return response.data;
  },

  // Get Guide Details
  getGuideDetails: async (guideId) => {
    const response = await api.get(`/admin/guides/${guideId}`);
    return response.data;
  },

  // Get Unassigned Scholars
  getUnassignedScholars: async () => {
    const response = await api.get('/admin/scholars/unassigned');
    return response.data;
  },

  // Assign Scholar to Guide
  assignScholarToGuide: async (guideId, scholarId) => {
    const response = await api.post(`/admin/guides/${guideId}/assign-scholar`, {
      scholar_id: scholarId
    });
    return response.data;
  },

  // Get all submissions
  getAllSubmissions: async (type = 'all', status = 'all') => {
    const response = await api.get('/admin/submissions', {
      params: { type, status }
    });
    return response.data;
  },

  // Get submission details
  getSubmissionDetails: async (submissionType, submissionId) => {
    const response = await api.get(`/admin/submissions/${submissionType}/${submissionId}`);
    return response.data;
  },

  // Update submission status
  updateSubmissionStatus: async (submissionType, submissionId, status, feedback) => {
    const response = await api.put(`/admin/submissions/${submissionType}/${submissionId}/status`, {
      status,
      feedback
    });
    return response.data;
  },

  // Get submission statistics
  getSubmissionStats: async () => {
    const response = await api.get('/admin/submissions/stats');
    return response.data;
  },

  // Get analytics data
  getAnalytics: async () => {
    const response = await api.get('/admin/analytics');
    return response.data;
  },

  // Get recent activities
  getRecentActivities: async () => {
    const response = await api.get('/admin/analytics/activities');
    return response.data;
  },

  // Export report
  exportReport: async (reportType) => {
    const response = await api.get(`/admin/analytics/export/${reportType}`);
    return response.data;
  },

  // ============================================
  // SETTINGS SECTION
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

  // ============================================
  // SCHOLARS MANAGEMENT
  // ============================================

  // Get scholar details
  getScholarDetails: async (scholarId) => {
    const response = await api.get(`/admin/scholars/${scholarId}`);
    return response.data;
  },

  // Update scholar
  updateScholar: async (scholarId, scholarData) => {
    const response = await api.put(`/admin/scholars/${scholarId}`, scholarData);
    return response.data;
  },

  // Delete/deactivate scholar
  deleteScholar: async (scholarId) => {
    const response = await api.delete(`/admin/scholars/${scholarId}`);
    return response.data;
  },

  // Create new scholar
  createScholar: async (scholarData) => {
    const response = await api.post('/admin/scholars/create', scholarData);
    return response.data;
  },

  // Assign guide to scholar
  assignGuideToScholar: async (scholarId, guideId) => {
    const response = await api.post(`/admin/scholars/${scholarId}/assign-guide`, {
      guide_id: guideId
    });
    return response.data;
  },

  // Export scholars
  exportScholars: async () => {
    const response = await api.get('/admin/scholars/export');
    return response.data;
  },

  // ============================================
  // DOCUMENT REQUESTS MANAGEMENT
  // ============================================

  // Get all document requests
  getAllDocumentRequests: async (status = 'all') => {
    const response = await api.get('/admin/document-requests', {
      params: { status }
    });
    return response.data;
  },

  // Get document request details
  getDocumentRequestDetails: async (requestId) => {
    const response = await api.get(`/admin/document-requests/${requestId}`);
    return response.data;
  },

  // Approve document request
  approveDocumentRequest: async (requestId, remarks = '') => {
    const response = await api.post(`/admin/document-requests/${requestId}/approve`, {
      remarks
    });
    return response.data;
  },

  // Reject document request
  rejectDocumentRequest: async (requestId, remarks) => {
    const response = await api.post(`/admin/document-requests/${requestId}/reject`, {
      remarks
    });
    return response.data;
  },

  // Mark document as ready
  markDocumentReady: async (requestId, filePath) => {
    const response = await api.post(`/admin/document-requests/${requestId}/mark-ready`, {
      file_path: filePath
    });
    return response.data;
  },

  // Get document requests statistics
  getDocumentRequestsStats: async () => {
    const response = await api.get('/admin/document-requests/stats');
    return response.data;
  },

  // ============================================
  // MEETINGS MANAGEMENT - NEW SECTION
  // ============================================

  // ✅ NEW - Get all meetings with filters
  getAllMeetings: async (status = 'all', scholarId = null, guideId = null, department = null) => {
    const params = { status };
    if (scholarId) params.scholar_id = scholarId;
    if (guideId) params.guide_id = guideId;
    if (department) params.department = department;
    
    const response = await api.get('/admin/meetings', { params });
    return response.data;
  },

  // ✅ NEW - Get meeting statistics
  getMeetingStats: async () => {
    const response = await api.get('/admin/meetings/stats');
    return response.data;
  },

  // ✅ NEW - Delete meeting
  deleteMeeting: async (meetingId) => {
    const response = await api.delete(`/admin/meetings/${meetingId}`);
    return response.data;
  },

  // ✅ NEW - Cleanup old meetings
  cleanupOldMeetings: async (daysOld = 90) => {
    const response = await api.post('/admin/meetings/cleanup', { days_old: daysOld });
    return response.data;
  },

// ============================================
  // LEAVE APPLICATIONS MANAGEMENT
  // ============================================

  getAllLeaveApplications: async (status = 'all') => {
    const response = await api.get('/admin/leave-applications', {
      params: { status }
    });
    return response.data;
  },

  getLeaveStats: async () => {
    const response = await api.get('/admin/leave-applications/stats');
    return response.data;
  },


  getAllTravelGrants: async (status = 'all') => {
    const response = await api.get('/admin/travel-grants', {
      params: { status }
    });
    return response.data;
  },

  getTravelGrantStats: async () => {
    const response = await api.get('/admin/travel-grants/stats');
    return response.data;
  },

};