import TravelGrants from './TravelGrants';
import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { scholarService } from '../../services/scholar';
import toast from 'react-hot-toast';
import {
  User, Users, FileText, Calendar, Bell, LogOut,
  Upload, Eye, Download, Mail, Phone, BarChart3,
  Search, Plus, Edit, ChevronRight, Award, MapPin,
  Briefcase, Home, BookOpen, Send, CheckSquare, File,
  Clock, CheckCircle, AlertCircle, TrendingUp, X, Menu, GraduationCap, Trash2
} from 'lucide-react';
import DocumentRequest from './DocumentRequest';

// Dashboard Home Component
function DashboardHome({ dashboardData }) {
  if (!dashboardData) return <div>Loading...</div>;

  const { scholar, stats } = dashboardData;
  const scholarName = scholar?.user?.full_name || scholar?.full_name || 'Scholar';
  const department = scholar?.department || 'Department';

  // Calculate overall progress (example calculation)
  const overallProgress = 65; // This should come from backend based on milestones

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Welcome back, {scholarName}!</h2>
            <p className="opacity-90">{department} • Enrollment: {scholar?.enrollment_number}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{overallProgress}%</div>
            <div className="text-sm opacity-90">Overall Progress</div>
          </div>
        </div>
        <div className="mt-4">
          <div className="w-full bg-white/20 rounded-full h-3">
            <div
              className="bg-white h-3 rounded-full transition-all duration-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card bg-blue-50 border-l-4 border-blue-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Reports</p>
              <p className="text-2xl font-bold text-blue-600">{stats?.total_reports || 0}</p>
            </div>
            <FileText className="w-10 h-10 text-blue-600 opacity-20" />
          </div>
        </div>

        <div className="card bg-purple-50 border-l-4 border-purple-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Meetings</p>
              <p className="text-2xl font-bold text-purple-600">{stats?.pending_meetings || 0}</p>
            </div>
            <Calendar className="w-10 h-10 text-purple-600 opacity-20" />
          </div>
        </div>

        <div className="card bg-green-50 border-l-4 border-green-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Travel Grants</p>
              <p className="text-2xl font-bold text-green-600">{stats?.total_grants || 0}</p>
            </div>
            <Briefcase className="w-10 h-10 text-green-600 opacity-20" />
          </div>
        </div>

        <div className="card bg-yellow-50 border-l-4 border-yellow-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Guide Feedback</p>
              <p className="text-2xl font-bold text-yellow-600">{stats?.pending_feedback || 0}</p>
            </div>
            <Mail className="w-10 h-10 text-yellow-600 opacity-20" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/scholar/submit" className="card hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-blue-500">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Upload className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Submit Report</h3>
              <p className="text-xs text-gray-600">Upload progress report</p>
            </div>
          </div>
        </Link>

        <Link to="/scholar/travel" className="card hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-green-500">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Travel Grant</h3>
              <p className="text-xs text-gray-600">Apply for grants</p>
            </div>
          </div>
        </Link>

        <Link to="/scholar/leave" className="card hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-purple-500">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Leave</h3>
              <p className="text-xs text-gray-600">Apply for leave</p>
            </div>
          </div>
        </Link>

        <Link to="/scholar/documents" className="card hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-orange-500">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <File className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Documents</h3>
              <p className="text-xs text-gray-600">Request certificates</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Upcoming Deadlines & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Deadlines */}
        <div className="card">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-red-600" />
            Upcoming Deadlines
          </h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-red-50 border-l-4 border-red-500 rounded">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">Progress Report Due</p>
                <p className="text-sm text-gray-600">Due in 3 days • December 20, 2024</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded">
              <Clock className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">DC Meeting</p>
                <p className="text-sm text-gray-600">Scheduled • December 25, 2024</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded transition-colors">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Report Approved</p>
                <p className="text-xs text-gray-500">2 hours ago</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded transition-colors">
              <div className="w-2 h-2 bg-blue-500 rounded-full" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Meeting Scheduled</p>
                <p className="text-xs text-gray-500">Yesterday</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded transition-colors">
              <div className="w-2 h-2 bg-purple-500 rounded-full" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Feedback Received</p>
                <p className="text-xs text-gray-500">2 days ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Progress Tracking Component
function ProgressTracking() {
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMilestones();
  }, []);

  const fetchMilestones = async () => {
    try {
      const response = await scholarService.getMilestones();
      const milestonesData = Array.isArray(response) ? response : response.milestones || response.data || [];
      setMilestones(milestonesData);
    } catch (error) {
      toast.error('Failed to load milestones');
      setMilestones([]);
    } finally {
      setLoading(false);
    }
  };

  // Default milestones if none exist
  const defaultMilestones = [
    { id: 1, title: 'Course Work Completion', status: 'completed', progress: 100 },
    { id: 2, title: 'Comprehensive Exam', status: 'completed', progress: 100 },
    { id: 3, title: 'Research Proposal', status: 'in_progress', progress: 75 },
    { id: 4, title: 'Literature Review', status: 'in_progress', progress: 60 },
    { id: 5, title: 'Data Collection', status: 'not_started', progress: 0 },
    { id: 6, title: 'Pre-Synopsis Seminar', status: 'not_started', progress: 0 },
    { id: 7, title: 'Synopsis Submission', status: 'not_started', progress: 0 },
    { id: 8, title: 'Thesis Writing', status: 'not_started', progress: 0 },
    { id: 9, title: 'Thesis Submission', status: 'not_started', progress: 0 },
    { id: 10, title: 'Viva Voce', status: 'not_started', progress: 0 },
  ];

  const displayMilestones = milestones.length > 0 ? milestones : defaultMilestones;

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading progress...</p>
      </div>
    );
  }

  const completedCount = displayMilestones.filter(m => m.status === 'completed').length;
  const totalCount = displayMilestones.length;
  const overallProgress = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Research Progress</h2>
        <div className="text-right">
          <p className="text-3xl font-bold text-blue-600">{overallProgress}%</p>
          <p className="text-sm text-gray-600">{completedCount} of {totalCount} completed</p>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="card">
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium text-gray-700">Overall Progress</span>
            <span className="font-bold text-blue-600">{overallProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className="bg-gradient-to-r from-blue-500 to-indigo-600 h-4 rounded-full transition-all duration-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Milestones List */}
      <div className="space-y-4">
        {displayMilestones.map((milestone, index) => (
          <div key={milestone.id} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                milestone.status === 'completed' ? 'bg-green-100' :
                milestone.status === 'in_progress' ? 'bg-blue-100' :
                'bg-gray-100'
              }`}>
                {milestone.status === 'completed' ? (
                  <CheckCircle className="w-6 h-6 text-green-600" />
                ) : milestone.status === 'in_progress' ? (
                  <Clock className="w-6 h-6 text-blue-600" />
                ) : (
                  <div className="w-6 h-6 rounded-full border-2 border-gray-400" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-bold text-gray-900">{milestone.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {milestone.status === 'completed' ? 'Completed' :
                       milestone.status === 'in_progress' ? 'In Progress' :
                       'Not Started'}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    milestone.status === 'completed' ? 'bg-green-100 text-green-700' :
                    milestone.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {milestone.progress || 0}%
                  </span>
                </div>

                {milestone.status !== 'not_started' && (
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        milestone.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${milestone.progress || 0}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Submissions Component
// Replace the Submissions component in your Scholar Dashboard.jsx with this complete version

function Submissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    file: null
  });

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const response = await scholarService.getProgressReports();
      const submissionsData = Array.isArray(response) ? response : response.reports || response.data || [];
      setSubmissions(submissionsData);
    } catch (error) {
      toast.error('Failed to load submissions');
      setSubmissions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Please upload PDF or DOC files only');
        return;
      }
      
      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }
      
      setFormData({ ...formData, file });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.file) {
      toast.error('Please select a file to upload');
      return;
    }

    setUploading(true);

    try {
      const submitData = new FormData();
      submitData.append('file', formData.file);
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);

      await scholarService.submitProgressReport(submitData);
      
      toast.success('Progress report submitted successfully!');
      
      // Reset form and close modal
      setFormData({ title: '', description: '', file: null });
      setShowUploadModal(false);
      
      // Refresh submissions list
      fetchSubmissions();
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(error.response?.data?.error || 'Failed to submit report');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading submissions...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">My Submissions</h2>
        <button
          onClick={() => setShowUploadModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Upload className="w-5 h-5" />
          Submit Report
        </button>
      </div>

      {submissions.length === 0 ? (
        <div className="card text-center py-12">
          <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 mb-2">No submissions yet</p>
          <p className="text-sm text-gray-400 mb-4">Upload your first progress report to get started</p>
          <button
            onClick={() => setShowUploadModal(true)}
            className="btn-primary"
          >
            Submit Your First Report
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((submission) => {
            const submittedDate = submission.submitted_at ? new Date(submission.submitted_at) : null;
            
            return (
              <div key={submission.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      submission.status === 'approved' ? 'bg-green-100 text-green-600' :
                      submission.status === 'pending' || submission.status === 'submitted' ? 'bg-yellow-100 text-yellow-600' :
                      submission.status === 'rejected' ? 'bg-red-100 text-red-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      <FileText className="w-6 h-6" />
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 mb-1">{submission.title || 'Progress Report'}</h3>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        {submittedDate && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>Submitted {submittedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          </div>
                        )}
                      </div>

                      {submission.feedback && (
                        <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mb-3">
                          <p className="text-sm font-medium text-blue-900 mb-1">Guide's Feedback:</p>
                          <p className="text-sm text-blue-800">{submission.feedback}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3 ml-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      submission.status === 'approved' ? 'bg-green-100 text-green-700' :
                      submission.status === 'pending' || submission.status === 'submitted' ? 'bg-yellow-100 text-yellow-700' :
                      submission.status === 'rejected' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {submission.status === 'submitted' ? 'Pending Review' : submission.status}
                    </span>

                    <div className="flex gap-2">
                      {submission.file_path && (
                        <button 
                          onClick={() => window.open(`http://localhost:5000/uploads/${submission.file_path}`, '_blank')}
                          className="btn-secondary text-xs py-2 px-3 flex items-center gap-1"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      )}
                      
                      <button className="btn-secondary text-xs py-2 px-4 flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        View
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Submit Progress Report</h3>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Report Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Q3 Progress Report 2024"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description (Optional)
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input-field"
                    rows="4"
                    placeholder="Brief description of your progress and achievements..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload File <span className="text-red-500">*</span>
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                      id="file-upload"
                      required
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <Upload className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                      {formData.file ? (
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-gray-900">{formData.file.name}</p>
                          <p className="text-xs text-gray-500">
                            {(formData.file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, file: null })}
                            className="text-xs text-red-600 hover:text-red-700"
                          >
                            Remove file
                          </button>
                        </div>
                      ) : (
                        <>
                          <p className="text-sm text-gray-600 mb-1">
                            Click to upload or drag and drop
                          </p>
                          <p className="text-xs text-gray-500">
                            PDF, DOC, DOCX (Max 10MB)
                          </p>
                        </>
                      )}
                    </label>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowUploadModal(false)}
                    className="btn-secondary flex-1"
                    disabled={uploading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                    disabled={uploading}
                  >
                    {uploading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        Submit Report
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Meetings Component
function Meetings() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [requestForm, setRequestForm] = useState({
    meeting_type: 'regular',
    title: '',
    agenda: '',
    scheduled_date: '',
    duration: 60,
    location: ''
  });

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const response = await scholarService.getMeetings();
      const meetingsData = Array.isArray(response) ? response : response.meetings || response.data || [];
      setMeetings(meetingsData);
    } catch (error) {
      toast.error('Failed to load meetings');
      setMeetings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestMeeting = async (e) => {
    e.preventDefault();
    try {
      await scholarService.requestMeeting(requestForm);
      toast.success('Meeting request sent successfully!');
      setShowRequestModal(false);
      setRequestForm({
        meeting_type: 'regular',
        title: '',
        agenda: '',
        scheduled_date: '',
        duration: 60,
        location: ''
      });
      fetchMeetings(); // Refresh list
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to request meeting');
    }
  };

  const handleDeleteMeeting = async () => {
    try {
      await scholarService.deleteMeeting(selectedMeeting.id);
      toast.success('Meeting deleted successfully');
      setShowDeleteConfirm(false);
      setSelectedMeeting(null);
      fetchMeetings(); // Refresh list
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete meeting');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      completed: 'bg-blue-100 text-blue-800',
      rejected: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800',
      scheduled: 'bg-green-100 text-green-800' // Legacy status
    };
    const label = status === 'scheduled' ? 'approved' : status;
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${badges[status] || badges.pending}`}>
        {label.charAt(0).toUpperCase() + label.slice(1)}
      </span>
    );
  };

  const canDeleteMeeting = (meeting) => {
    // Can delete if: pending, rejected, cancelled, or completed
    return ['pending', 'rejected', 'cancelled', 'completed'].includes(meeting.status);
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading meetings...</p>
      </div>
    );
  }

  const now = new Date();
  const pendingMeetings = meetings.filter(m => m.status === 'pending');
  const upcomingMeetings = meetings.filter(m => 
    (m.status === 'approved' || m.status === 'scheduled') && new Date(m.scheduled_date) >= now
  );
  const completedMeetings = meetings.filter(m => 
    m.status === 'completed' || (m.status === 'approved' && new Date(m.scheduled_date) < now)
  );

  return (
    <div className="space-y-6">
      {/* Header with Request Button */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">My Meetings</h2>
        <button
          onClick={() => setShowRequestModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Request Meeting
        </button>
      </div>

      {/* Pending Requests */}
      {pendingMeetings.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-yellow-600" />
            Pending Requests ({pendingMeetings.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingMeetings.map((meeting) => (
              <div key={meeting.id} className="card border-l-4 border-yellow-500">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-bold text-gray-900">{meeting.title}</h4>
                    <p className="text-sm text-gray-600">{meeting.meeting_type === 'regular' ? 'Regular Meeting' : 'DC Meeting'}</p>
                  </div>
                  {getStatusBadge(meeting.status)}
                </div>
                
                <p className="text-sm text-gray-600 mb-3">{meeting.agenda}</p>
                
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(meeting.scheduled_date).toLocaleDateString('en-US', { 
                      weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' 
                    })}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{meeting.duration || 60} minutes</span>
                  </div>
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    onClick={() => {
                      setSelectedMeeting(meeting);
                      setShowDeleteConfirm(true);
                    }}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Cancel Request
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Meetings */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-green-600" />
          Upcoming Meetings ({upcomingMeetings.length})
        </h3>
        {upcomingMeetings.length === 0 ? (
          <div className="card text-center py-8">
            <Calendar className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">No upcoming meetings</p>
            <button
              onClick={() => setShowRequestModal(true)}
              className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Request your first meeting
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcomingMeetings.map((meeting) => {
              const meetingDate = new Date(meeting.scheduled_date);
              
              return (
                <div key={meeting.id} className="card hover:shadow-lg transition-shadow border-l-4 border-green-500">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900">{meeting.title || 'Meeting'}</h4>
                        <p className="text-sm text-gray-600">
                          {meeting.meeting_type === 'regular' ? 'Regular Meeting' : 'DC Meeting'}
                        </p>
                      </div>
                    </div>
                    {getStatusBadge(meeting.status)}
                  </div>

                  {meeting.agenda && (
                    <p className="text-sm text-gray-600 mb-3">{meeting.agenda}</p>
                  )}

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span>
                        {meetingDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                        {' at '}
                        {meetingDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    {meeting.location && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span>{meeting.location}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Completed Meetings */}
      {completedMeetings.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-blue-600" />
            Past Meetings ({completedMeetings.length})
          </h3>
          <div className="space-y-3">
            {completedMeetings.map((meeting) => {
              const meetingDate = new Date(meeting.scheduled_date);
              
              return (
                <div key={meeting.id} className="card opacity-75 hover:opacity-100 transition-opacity">
                  <div className="flex justify-between items-start">
                    <div className="flex items-start gap-3 flex-1">
                      <CheckCircle className="w-5 h-5 text-blue-600 mt-1" />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{meeting.title || 'Meeting'}</h4>
                        <p className="text-sm text-gray-600">
                          {meetingDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          {meeting.location && ` • ${meeting.location}`}
                        </p>
                        {meeting.minutes && (
                          <p className="text-sm text-gray-600 mt-2">{meeting.minutes}</p>
                        )}
                      </div>
                    </div>
                    {canDeleteMeeting(meeting) && (
                      <button
                        onClick={() => {
                          setSelectedMeeting(meeting);
                          setShowDeleteConfirm(true);
                        }}
                        className="text-sm text-red-600 hover:text-red-800 ml-4"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Request Meeting Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Request Meeting with Guide</h2>
              <button onClick={() => setShowRequestModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleRequestMeeting} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Meeting Type *</label>
                <select
                  value={requestForm.meeting_type}
                  onChange={(e) => setRequestForm({...requestForm, meeting_type: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="regular">Regular Meeting</option>
                  <option value="dc_meeting">DC Meeting</option>
                  <option value="progress_review">Progress Review</option>
                  <option value="thesis_discussion">Thesis Discussion</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Title *</label>
                <input
                  type="text"
                  value={requestForm.title}
                  onChange={(e) => setRequestForm({...requestForm, title: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Monthly Progress Discussion"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Agenda *</label>
                <textarea
                  value={requestForm.agenda}
                  onChange={(e) => setRequestForm({...requestForm, agenda: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="What would you like to discuss?"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Preferred Date & Time *</label>
                  <input
                    type="datetime-local"
                    value={requestForm.scheduled_date}
                    onChange={(e) => setRequestForm({...requestForm, scheduled_date: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Duration (minutes) *</label>
                  <input
                    type="number"
                    value={requestForm.duration}
                    onChange={(e) => setRequestForm({...requestForm, duration: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    min="15"
                    max="240"
                    step="15"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Preferred Location (Optional)</label>
                <input
                  type="text"
                  value={requestForm.location}
                  onChange={(e) => setRequestForm({...requestForm, location: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Guide's Office, Online (Zoom)"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> Your guide will receive this request and can approve, reschedule, or decline it.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Send Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Confirm Delete</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the meeting <strong>"{selectedMeeting?.title}"</strong>?
              {selectedMeeting?.status === 'pending' && ' This will cancel your meeting request.'}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setSelectedMeeting(null);
                }}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteMeeting}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Placeholder components for other tabs
// function TravelGrants() {
//   return (
//     <div className="card text-center py-12">
//       <Briefcase className="w-16 h-16 mx-auto text-gray-300 mb-4" />
//       <h3 className="text-xl font-semibold text-gray-900 mb-2">Travel Grants</h3>
//       <p className="text-gray-600 mb-4">Apply for national or international travel grants</p>
//       <button className="btn-primary">Apply for Grant</button>
//     </div>
//   );
// }

function LeaveApplication() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    leave_type: 'casual',
    start_date: '',
    end_date: '',
    reason: '',
    address_during_leave: '',
    emergency_contact: ''
  });

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const response = await scholarService.getLeaveApplications();
      const leavesData = Array.isArray(response) ? response : response.leaves || response.data || [];
      setLeaves(leavesData);
    } catch (error) {
      toast.error('Failed to load leave applications');
      setLeaves([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateDays = () => {
    if (formData.start_date && formData.end_date) {
      const start = new Date(formData.start_date);
      const end = new Date(formData.end_date);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    }
    return 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate dates
    if (new Date(formData.end_date) < new Date(formData.start_date)) {
      toast.error('End date must be after start date');
      return;
    }

    setSubmitting(true);

    try {
      await scholarService.applyLeave(formData);
      
      toast.success('Leave application submitted successfully!');
      
      // Reset form and close modal
      setFormData({
        leave_type: 'casual',
        start_date: '',
        end_date: '',
        reason: '',
        address_during_leave: '',
        emergency_contact: ''
      });
      setShowApplyModal(false);
      
      // Refresh leaves list
      fetchLeaves();
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(error.response?.data?.error || 'Failed to submit leave application');
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ NEW - Cancel leave application
  const handleCancelLeave = async (leaveId) => {
    if (!window.confirm('Are you sure you want to cancel this leave application?')) {
      return;
    }

    try {
      await scholarService.cancelLeave(leaveId);
      toast.success('Leave application cancelled successfully');
      fetchLeaves();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to cancel leave application');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading leave applications...</p>
      </div>
    );
  }

  const leaveTypes = {
    casual: { label: 'Casual Leave', color: 'blue' },
    medical: { label: 'Medical Leave', color: 'red' },
    academic: { label: 'Academic Leave', color: 'purple' },
    emergency: { label: 'Emergency Leave', color: 'orange' },
    vacation: { label: 'Vacation Leave', color: 'green' }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Leave Applications</h2>
          <p className="text-sm text-gray-600 mt-1">Apply for and track your leave requests</p>
        </div>
        <button
          onClick={() => setShowApplyModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Apply for Leave
        </button>
      </div>

      {/* Leave Balance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card bg-blue-50 border-l-4 border-blue-500">
          <p className="text-sm text-gray-600 mb-1">Total Applications</p>
          <p className="text-2xl font-bold text-blue-600">{leaves.length}</p>
          <p className="text-xs text-gray-500 mt-1">This year</p>
        </div>
        <div className="card bg-yellow-50 border-l-4 border-yellow-500">
          <p className="text-sm text-gray-600 mb-1">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">
            {leaves.filter(l => l.status === 'pending').length}
          </p>
          <p className="text-xs text-gray-500 mt-1">Awaiting approval</p>
        </div>
        <div className="card bg-green-50 border-l-4 border-green-500">
          <p className="text-sm text-gray-600 mb-1">Approved</p>
          <p className="text-2xl font-bold text-green-600">
            {leaves.filter(l => l.status === 'approved').length}
          </p>
          <p className="text-xs text-gray-500 mt-1">Granted</p>
        </div>
        <div className="card bg-red-50 border-l-4 border-red-500">
          <p className="text-sm text-gray-600 mb-1">Rejected</p>
          <p className="text-2xl font-bold text-red-600">
            {leaves.filter(l => l.status === 'rejected').length}
          </p>
          <p className="text-xs text-gray-500 mt-1">Denied</p>
        </div>
      </div>

      {/* Leave Applications List */}
      {leaves.length === 0 ? (
        <div className="card text-center py-12">
          <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 mb-2">No leave applications yet</p>
          <p className="text-sm text-gray-400 mb-4">Apply for leave when you need time off</p>
          <button
            onClick={() => setShowApplyModal(true)}
            className="btn-primary"
          >
            Apply for Leave
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {leaves.map((leave) => {
            const startDate = leave.start_date ? new Date(leave.start_date) : null;
            const endDate = leave.end_date ? new Date(leave.end_date) : null;
            const leaveType = leaveTypes[leave.leave_type] || { label: leave.leave_type, color: 'gray' };
            
            return (
              <div key={leave.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center bg-${leaveType.color}-100 text-${leaveType.color}-600`}>
                      <Calendar className="w-6 h-6" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-gray-900">{leaveType.label}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          leave.status === 'approved' ? 'bg-green-100 text-green-700' :
                          leave.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          leave.status === 'rejected' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {leave.status || 'Pending'}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>
                            {startDate && endDate ? (
                              `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                            ) : 'N/A'}
                          </span>
                        </div>
                        {leave.days && (
                          <div className="flex items-center gap-1">
                            <span className="font-medium">{leave.days} day{leave.days !== 1 ? 's' : ''}</span>
                          </div>
                        )}
                      </div>

                      {leave.reason && (
                        <div className="bg-gray-50 p-3 rounded-lg mb-3">
                          <p className="text-sm font-medium text-gray-700 mb-1">Reason:</p>
                          <p className="text-sm text-gray-600">{leave.reason}</p>
                        </div>
                      )}

                      {leave.remarks && (
                        <div className={`border-l-4 p-3 ${
                          leave.status === 'approved' 
                            ? 'bg-green-50 border-green-500' 
                            : 'bg-red-50 border-red-500'
                        }`}>
                          <p className={`text-sm font-medium mb-1 ${
                            leave.status === 'approved' ? 'text-green-900' : 'text-red-900'
                          }`}>
                            {leave.status === 'approved' ? 'Approval' : 'Rejection'} Remarks:
                          </p>
                          <p className={`text-sm ${
                            leave.status === 'approved' ? 'text-green-800' : 'text-red-800'
                          }`}>
                            {leave.remarks}
                          </p>
                        </div>
                      )}

                      {leave.approver_name && (
                        <p className="text-xs text-gray-500 mt-2">
                          Processed by: {leave.approver_name}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* ✅ UPDATED - Added Cancel button for pending leaves */}
                  <div className="flex gap-2 ml-4">
                    {leave.status === 'pending' && (
                      <button
                        onClick={() => handleCancelLeave(leave.id)}
                        className="btn-danger text-xs py-2 px-4 flex items-center gap-1 bg-red-50 text-red-600 hover:bg-red-100"
                      >
                        <Trash2 className="w-4 h-4" />
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Apply Leave Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Apply for Leave</h3>
                <button
                  onClick={() => setShowApplyModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Leave Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.leave_type}
                    onChange={(e) => setFormData({ ...formData, leave_type: e.target.value })}
                    className="input-field"
                    required
                  >
                    <option value="casual">Casual Leave</option>
                    <option value="medical">Medical Leave</option>
                    <option value="academic">Academic Leave</option>
                    <option value="emergency">Emergency Leave</option>
                    <option value="vacation">Vacation Leave</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      className="input-field"
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      className="input-field"
                      min={formData.start_date || new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                </div>

                {formData.start_date && formData.end_date && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-800">
                      <span className="font-medium">Duration:</span> {calculateDays()} day{calculateDays() !== 1 ? 's' : ''}
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    className="input-field"
                    rows="4"
                    placeholder="Please provide a detailed reason for your leave..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address During Leave
                  </label>
                  <input
                    type="text"
                    value={formData.address_during_leave}
                    onChange={(e) => setFormData({ ...formData, address_during_leave: e.target.value })}
                    className="input-field"
                    placeholder="Where can you be contacted during leave?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Emergency Contact
                  </label>
                  <input
                    type="tel"
                    value={formData.emergency_contact}
                    onChange={(e) => setFormData({ ...formData, emergency_contact: e.target.value })}
                    className="input-field"
                    placeholder="Emergency contact number"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowApplyModal(false)}
                    className="btn-secondary flex-1"
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        Submit Application
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Main Scholar Dashboard Component
export default function ScholarDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const data = await scholarService.getDashboard();
      setDashboardData(data);
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const menuItems = [
    { path: '/scholar', icon: <Home />, label: 'Dashboard' },
    { path: '/scholar/progress', icon: <BarChart3 />, label: 'Progress' },
    { path: '/scholar/submissions', icon: <FileText />, label: 'Submissions' },
    { path: '/scholar/meetings', icon: <Calendar />, label: 'Meetings' },
    { path: '/scholar/travel', icon: <Briefcase />, label: 'Travel Grants' },
    { path: '/scholar/leave', icon: <Calendar />, label: 'Leave' },
    { path: '/scholar/documents', icon: <File />, label: 'Documents' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100"
              >
                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              <GraduationCap className="w-8 h-8 text-blue-600 ml-2" />
              <span className="ml-2 text-xl font-bold text-gray-900">Scholar Portal</span>
            </div>
            <div className="flex items-center gap-4">
              <button 
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-full relative"
                onClick={() => toast.success('You have 2 new notifications')}
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium">
                  {user?.name?.charAt(0) || user?.full_name?.charAt(0) || 'S'}
                </div>
                <span className="hidden md:block text-sm font-medium text-gray-700">
                  {user?.name || user?.full_name || 'Scholar'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r transform transition-transform duration-200 ease-in-out mt-16 lg:mt-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}>
          <nav className="mt-5 px-4 space-y-1">
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors"
                onClick={() => setSidebarOpen(false)}
              >
                {item.icon}
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-8"
            >
              <LogOut />
              <span className="font-medium">Logout</span>
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<DashboardHome dashboardData={dashboardData} />} />
            <Route path="/progress" element={<ProgressTracking />} />
            <Route path="/submissions" element={<Submissions />} />
            <Route path="/submit" element={<Submissions />} />
            <Route path="/meetings" element={<Meetings />} />
            <Route path="/travel" element={<TravelGrants />} />
            <Route path="/leave" element={<LeaveApplication />} />
            <Route path="/documents" element={<DocumentRequest />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}