import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { guideService } from '../../services/guide';
import toast from 'react-hot-toast';
import {
  GraduationCap, Users, FileText, Calendar, Bell, LogOut,
  Menu, X, TrendingUp, Clock, CheckCircle, AlertCircle,
  MessageSquare, Eye, Download, Mail, Phone, BarChart3,
  Filter, Search, Plus, Edit, ChevronRight, Award, MapPin, XCircle, Trash2, Briefcase
} from 'lucide-react';

// Dashboard Home Component
function DashboardHome({ dashboardData }) {
  if (!dashboardData) return <div>Loading...</div>;

  const { guide, stats, scholars = [] } = dashboardData;
  
  // Handle both possible data structures
  const guideName = guide?.user?.name || guide?.name || 'Guide';
  const guideDept = guide?.department || '';
  const guideSpec = guide?.specialization || 'Research Supervisor';

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Welcome, Dr. {guideName}!</h2>
            <p className="opacity-90">
              {guideDept} • {guideSpec}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm opacity-90">Research Portal</p>
            <p className="text-lg font-semibold">IIT Mandi</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Scholars</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.total_scholars || 0}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Reviews</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.pending_reviews || 0}</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <FileText className="w-8 h-8 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Upcoming Meetings</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.upcoming_meetings || 0}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <Calendar className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completed This Month</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.completed_this_month || 0}</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <CheckCircle className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Scholars */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">My Scholars</h3>
            <Link to="/guide/scholars" className="text-purple-600 hover:text-purple-700 text-sm font-medium">
              View All →
            </Link>
          </div>
        </div>
        <div className="divide-y">
          {scholars.slice(0, 5).map((scholar) => (
            <div key={scholar.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {scholar.user?.name?.charAt(0) || 'S'}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{scholar.user?.name || 'Scholar'}</p>
                    <p className="text-sm text-gray-600">{scholar.enrollment_number || 'N/A'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    Year {scholar.current_year || 1}
                  </p>
                  <p className="text-sm text-gray-600">{scholar.research_area || 'N/A'}</p>
                </div>
              </div>
            </div>
          ))}
          {scholars.length === 0 && (
            <div className="p-6 text-center text-gray-500">
              No scholars assigned yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Scholars List Component
function ScholarsList() {
  const [scholars, setScholars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedScholar, setSelectedScholar] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchScholars();
  }, []);

  const fetchScholars = async () => {
    try {
      const response = await guideService.getScholars();
      setScholars(response.scholars || []);
    } catch (error) {
      toast.error('Failed to load scholars');
    } finally {
      setLoading(false);
    }
  };

  const filteredScholars = scholars.filter(scholar =>
    scholar.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    scholar.enrollment_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    scholar.research_area?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const viewScholarDetails = (scholar) => {
    setSelectedScholar(scholar);
    setShowModal(true);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
    </div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Scholars</h2>
          <p className="text-gray-600 mt-1">Manage and track your research scholars</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search scholars..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredScholars.map((scholar) => (
          <div key={scholar.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                  {scholar.user?.name?.charAt(0) || 'S'}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{scholar.user?.name || 'Scholar'}</h3>
                  <p className="text-sm text-gray-600">{scholar.enrollment_number || 'N/A'}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">{scholar.user?.email || 'N/A'}</span>
              </div>
              {scholar.user?.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">{scholar.user.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm">
                <GraduationCap className="w-4 h-4 text-gray-400" />
                <span className="text-gray-600">Year {scholar.current_year || 1}</span>
              </div>
            </div>

            <div className="pt-4 border-t">
              <p className="text-sm text-gray-600 mb-2">Research Area:</p>
              <p className="text-sm font-medium text-gray-900">{scholar.research_area || 'Not specified'}</p>
            </div>

            <button
              onClick={() => viewScholarDetails(scholar)}
              className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <Eye className="w-4 h-4" />
              View Details
            </button>
          </div>
        ))}
      </div>

      {filteredScholars.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No scholars found</h3>
          <p className="text-gray-600">
            {searchTerm ? 'Try adjusting your search criteria' : 'No scholars assigned yet'}
          </p>
        </div>
      )}

      {/* Scholar Details Modal */}
      {showModal && selectedScholar && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white">
              <h3 className="text-xl font-bold text-gray-900">Scholar Details</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold text-2xl">
                  {selectedScholar.user?.name?.charAt(0) || 'S'}
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-gray-900">{selectedScholar.user?.name || 'Scholar'}</h4>
                  <p className="text-gray-600">{selectedScholar.enrollment_number || 'N/A'}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <p className="text-gray-900">{selectedScholar.user?.email || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <p className="text-gray-900">{selectedScholar.user?.phone || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Current Year</label>
                  <p className="text-gray-900">Year {selectedScholar.current_year || 1}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                  <p className="text-gray-900">{selectedScholar.department || 'N/A'}</p>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Research Area</label>
                  <p className="text-gray-900">{selectedScholar.research_area || 'Not specified'}</p>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date of Joining</label>
                  <p className="text-gray-900">
                    {selectedScholar.date_of_joining ? new Date(selectedScholar.date_of_joining).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t bg-gray-50">
              <button
                onClick={() => setShowModal(false)}
                className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Schedule Meeting Component
function ScheduleMeeting() {
  const [scholars, setScholars] = useState([]);
  const [formData, setFormData] = useState({
    scholar_id: '',
    title: '',
    description: '',
    scheduled_time: '',
    duration: '60',
    meeting_link: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchScholars();
  }, []);

  const fetchScholars = async () => {
    try {
      const response = await guideService.getScholars();
      setScholars(response.scholars || []);
    } catch (error) {
      toast.error('Failed to load scholars');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await guideService.scheduleMeeting(formData);
      toast.success('Meeting scheduled successfully!');
      setFormData({
        scholar_id: '',
        title: '',
        description: '',
        scheduled_time: '',
        duration: '60',
        meeting_link: ''
      });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to schedule meeting');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Schedule Meeting</h2>
          <p className="text-gray-600 mt-1">Schedule a meeting with your scholar</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Scholar *
            </label>
            <select
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={formData.scholar_id}
              onChange={(e) => setFormData({ ...formData, scholar_id: e.target.value })}
            >
              <option value="">Choose a scholar</option>
              {scholars.map((scholar) => (
                <option key={scholar.id} value={scholar.id}>
                  {scholar.user?.name} ({scholar.enrollment_number})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meeting Title *
            </label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Progress Review, Thesis Discussion"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              rows="4"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Meeting agenda and topics to discuss..."
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={formData.scheduled_time}
                onChange={(e) => setFormData({ ...formData, scheduled_time: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duration (minutes) *
              </label>
              <select
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              >
                <option value="30">30 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">1.5 hours</option>
                <option value="120">2 hours</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meeting Link (Optional)
            </label>
            <input
              type="url"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              value={formData.meeting_link}
              onChange={(e) => setFormData({ ...formData, meeting_link: e.target.value })}
              placeholder="https://meet.google.com/..."
            />
            <p className="mt-1 text-sm text-gray-500">
              Provide a video conferencing link for virtual meetings
            </p>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {loading ? 'Scheduling...' : 'Schedule Meeting'}
            </button>
            <button
              type="button"
              onClick={() => setFormData({
                scholar_id: '',
                title: '',
                description: '',
                scheduled_time: '',
                duration: '60',
                meeting_link: ''
              })}
              className="px-6 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 font-medium"
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Meetings List Component
function MeetingsList() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('upcoming');

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const response = await guideService.getMeetings();
      setMeetings(response.meetings || []);
    } catch (error) {
      toast.error('Failed to load meetings');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredMeetings = meetings.filter(meeting => {
    const meetingDate = new Date(meeting.scheduled_time);
    const now = new Date();

    if (filter === 'upcoming') {
      return meetingDate > now && meeting.status === 'scheduled';
    } else if (filter === 'past') {
      return meetingDate < now || meeting.status === 'completed';
    }
    return true;
  });

  if (loading) {
    return <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
    </div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">All Meetings</h2>
          <p className="text-gray-600 mt-1">View and manage your scheduled meetings</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('upcoming')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'upcoming'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Upcoming
          </button>
          <button
            onClick={() => setFilter('past')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'past'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Past
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All
          </button>
        </div>
      </div>

      <div className="grid gap-6">
        {filteredMeetings.map((meeting) => (
          <div key={meeting.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{meeting.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(meeting.status)}`}>
                    {meeting.status}
                  </span>
                </div>
                <p className="text-gray-600">{meeting.description}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Users className="w-4 h-4" />
                <span>{meeting.scholar?.user?.name || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>{new Date(meeting.scheduled_time).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Clock className="w-4 h-4" />
                <span>{meeting.duration} minutes</span>
              </div>
              {meeting.meeting_link && (
                <div className="flex items-center gap-2 text-sm">
                  <a
                    href={meeting.meeting_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-600 hover:text-purple-700 font-medium"
                  >
                    Join Meeting →
                  </a>
                </div>
              )}
            </div>
          </div>
        ))}

        {filteredMeetings.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No meetings found</h3>
            <p className="text-gray-600">
              {filter === 'upcoming' ? 'No upcoming meetings scheduled' : 'No meetings in this category'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// Meeting Management Component
function MeetingManagement() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const response = await guideService.getMeetings();
      setMeetings(response.meetings || []);
    } catch (error) {
      toast.error('Failed to load meetings');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteMeeting = async (meetingId) => {
    try {
      await guideService.completeMeeting(meetingId);
      toast.success('Meeting marked as completed');
      fetchMeetings();
    } catch (error) {
      toast.error('Failed to complete meeting');
    }
  };

  const handleCancelMeeting = async (meetingId) => {
    if (!window.confirm('Are you sure you want to cancel this meeting?')) return;

    try {
      await guideService.cancelMeeting(meetingId);
      toast.success('Meeting cancelled');
      fetchMeetings();
    } catch (error) {
      toast.error('Failed to cancel meeting');
    }
  };

  const handleCleanupOld = async () => {
    if (!window.confirm('Delete all completed and cancelled meetings older than 30 days?')) return;

    try {
      await guideService.cleanupOldMeetings();
      toast.success('Old meetings cleaned up successfully');
      fetchMeetings();
    } catch (error) {
      toast.error('Failed to cleanup old meetings');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
        <p className="text-gray-600 mt-4">Loading meetings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Meeting Management</h2>
          <p className="text-gray-600 mt-1">Manage and track all your meetings</p>
        </div>
        <button
          onClick={handleCleanupOld}
          className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Cleanup Old Meetings
        </button>
      </div>

      <div className="grid gap-6">
        {meetings.map((meeting) => (
          <div key={meeting.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{meeting.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    meeting.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                    meeting.status === 'completed' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {meeting.status}
                  </span>
                </div>
                <p className="text-gray-600">{meeting.description}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Users className="w-4 h-4" />
                <span>{meeting.scholar?.user?.name || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>{new Date(meeting.scheduled_time).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Clock className="w-4 h-4" />
                <span>{meeting.duration} minutes</span>
              </div>
            </div>

            {meeting.status === 'scheduled' && (
              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={() => handleCompleteMeeting(meeting.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                >
                  <CheckCircle className="w-4 h-4" />
                  Mark Complete
                </button>
                <button
                  onClick={() => handleCancelMeeting(meeting.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  Cancel
                </button>
                {meeting.meeting_link && (
                  <a
                    href={meeting.meeting_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors"
                  >
                    Join Meeting →
                  </a>
                )}
              </div>
            )}
          </div>
        ))}

        {meetings.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No meetings found</h3>
            <p className="text-gray-600">Schedule your first meeting to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// NEW: Travel Grants Review Component
// ============================================
function TravelGrantsReview() {
  const [grants, setGrants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedGrant, setSelectedGrant] = useState(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchGrants();
  }, []);

  const fetchGrants = async () => {
    try {
      const response = await guideService.getTravelGrants();
      setGrants(response.grants || []);
    } catch (error) {
      toast.error('Failed to load travel grants');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      await guideService.approveTravelGrant(selectedGrant.id, remarks);
      toast.success('Grant approved successfully');
      setShowApproveModal(false);
      setRemarks('');
      setSelectedGrant(null);
      fetchGrants();
    } catch (error) {
      toast.error('Failed to approve grant');
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    try {
      await guideService.rejectTravelGrant(selectedGrant.id, rejectionReason);
      toast.success('Grant rejected');
      setShowRejectModal(false);
      setRejectionReason('');
      setSelectedGrant(null);
      fetchGrants();
    } catch (error) {
      toast.error('Failed to reject grant');
    }
  };

  const filteredGrants = grants.filter(grant => {
    if (filter === 'all') return true;
    return grant.status === filter;
  });

  const stats = {
    total: grants.length,
    pending: grants.filter(g => g.status === 'pending').length,
    approved: grants.filter(g => g.status === 'approved').length,
    rejected: grants.filter(g => g.status === 'rejected').length
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Travel Grants Review</h2>
        <p className="text-gray-600 mt-1">Review and approve travel grant requests from scholars</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Requests</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Briefcase className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">{stats.pending}</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <Clock className="w-8 h-8 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Approved</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{stats.approved}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Rejected</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{stats.rejected}</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {['all', 'pending', 'approved', 'rejected'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
              filter === status
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Grants List */}
      <div className="grid gap-6">
        {filteredGrants.map((grant) => (
          <div key={grant.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 capitalize">
                    {grant.grant_type} - {grant.conference_type === 'national' ? '🇮🇳 National' : '🌍 International'}
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    grant.status === 'pending' ? 'bg-orange-100 text-orange-800' :
                    grant.status === 'approved' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {grant.status}
                  </span>
                </div>
                <p className="text-gray-600">{grant.purpose}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Users className="w-4 h-4" />
                <span>{grant.scholar?.user?.name || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>{grant.destination}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>
                  {new Date(grant.start_date).toLocaleDateString()} - {new Date(grant.end_date).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Award className="w-4 h-4" />
                <span className="font-medium">₹{grant.amount_requested?.toLocaleString()}</span>
              </div>
            </div>

            {grant.guide_remarks && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm font-medium text-blue-900 mb-1">Remarks:</p>
                <p className="text-sm text-blue-800">{grant.guide_remarks}</p>
              </div>
            )}

            {grant.rejection_reason && (
              <div className="mt-4 p-3 bg-red-50 rounded-lg">
                <p className="text-sm font-medium text-red-900 mb-1">Rejection Reason:</p>
                <p className="text-sm text-red-800">{grant.rejection_reason}</p>
              </div>
            )}

            {grant.status === 'pending' && (
              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={() => {
                    setSelectedGrant(grant);
                    setShowApproveModal(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                >
                  <CheckCircle className="w-4 h-4" />
                  Approve
                </button>
                <button
                  onClick={() => {
                    setSelectedGrant(grant);
                    setShowRejectModal(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}

        {filteredGrants.length === 0 && (
          <div className="text-center py-12">
            <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No grants found</h3>
            <p className="text-gray-600">
              {filter === 'all' ? 'No travel grant requests yet' : `No ${filter} grant requests`}
            </p>
          </div>
        )}
      </div>

      {/* Approve Modal */}
      {showApproveModal && selectedGrant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Approve Travel Grant</h3>
            <p className="text-gray-600 mb-4">
              Approve grant request for {selectedGrant.scholar?.user?.name}?
            </p>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Remarks (Optional)
              </label>
              <textarea
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                rows="3"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add any comments or conditions..."
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleApprove}
                className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
              >
                Approve
              </button>
              <button
                onClick={() => {
                  setShowApproveModal(false);
                  setRemarks('');
                  setSelectedGrant(null);
                }}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedGrant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Reject Travel Grant</h3>
            <p className="text-gray-600 mb-4">
              Please provide a reason for rejecting this grant request.
            </p>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rejection Reason *
              </label>
              <textarea
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                rows="3"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain why this request is being rejected..."
                required
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleReject}
                className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700"
              >
                Reject
              </button>
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectionReason('');
                  setSelectedGrant(null);
                }}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================
// LEAVE APPLICATIONS REVIEW COMPONENT
// ============================================
function LeaveApplicationsReview() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const response = await guideService.getLeaveApplications();
      setLeaves(response.leaves || []);
    } catch (error) {
      toast.error('Failed to load leave applications');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      await guideService.approveLeave(selectedLeave.id, remarks);
      toast.success('Leave application approved');
      setShowApproveModal(false);
      setRemarks('');
      setSelectedLeave(null);
      fetchLeaves();
    } catch (error) {
      toast.error('Failed to approve leave application');
    }
  };

  const handleReject = async () => {
    if (!remarks.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    try {
      await guideService.rejectLeave(selectedLeave.id, remarks);
      toast.success('Leave application rejected');
      setShowRejectModal(false);
      setRemarks('');
      setSelectedLeave(null);
      fetchLeaves();
    } catch (error) {
      toast.error('Failed to reject leave application');
    }
  };

  const filteredLeaves = leaves.filter(leave => {
    if (filter === 'all') return true;
    return leave.status === filter;
  });

  const stats = {
    total: leaves.length,
    pending: leaves.filter(l => l.status === 'pending').length,
    approved: leaves.filter(l => l.status === 'approved').length,
    rejected: leaves.filter(l => l.status === 'rejected').length
  };

  const leaveTypes = {
    casual: { label: 'Casual Leave', color: 'blue' },
    medical: { label: 'Medical Leave', color: 'red' },
    academic: { label: 'Academic Leave', color: 'purple' },
    emergency: { label: 'Emergency Leave', color: 'orange' },
    vacation: { label: 'Vacation Leave', color: 'green' }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Leave Applications</h2>
        <p className="text-gray-600 mt-1">Review and approve leave requests from your scholars</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Requests</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">{stats.pending}</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <Clock className="w-8 h-8 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Approved</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{stats.approved}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Rejected</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{stats.rejected}</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {['all', 'pending', 'approved', 'rejected'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium capitalize transition-colors ${
              filter === status
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Leave Applications List */}
      <div className="grid gap-6">
        {filteredLeaves.map((leave) => {
          const leaveType = leaveTypes[leave.leave_type] || { label: leave.leave_type, color: 'gray' };
          const startDate = leave.start_date ? new Date(leave.start_date) : null;
          const endDate = leave.end_date ? new Date(leave.end_date) : null;

          return (
            <div key={leave.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{leaveType.label}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      leave.status === 'pending' ? 'bg-orange-100 text-orange-800' :
                      leave.status === 'approved' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {leave.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users className="w-4 h-4" />
                  <span>{leave.scholar?.name || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span>{leave.scholar?.email || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {startDate && endDate ? 
                      `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}` 
                      : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span className="font-medium">{leave.days} day{leave.days !== 1 ? 's' : ''}</span>
                </div>
              </div>

              {leave.reason && (
                <div className="bg-gray-50 p-3 rounded-lg mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-1">Reason:</p>
                  <p className="text-sm text-gray-600">{leave.reason}</p>
                </div>
              )}

              {leave.address_during_leave && (
                <div className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">Address during leave:</span> {leave.address_during_leave}
                </div>
              )}

              {leave.emergency_contact && (
                <div className="text-sm text-gray-600 mb-4">
                  <span className="font-medium">Emergency contact:</span> {leave.emergency_contact}
                </div>
              )}

              {leave.remarks && (
                <div className={`p-3 rounded-lg mb-4 ${
                  leave.status === 'approved' ? 'bg-green-50' : 'bg-red-50'
                }`}>
                  <p className={`text-sm font-medium mb-1 ${
                    leave.status === 'approved' ? 'text-green-900' : 'text-red-900'
                  }`}>
                    Remarks:
                  </p>
                  <p className={`text-sm ${
                    leave.status === 'approved' ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {leave.remarks}
                  </p>
                </div>
              )}

              {leave.status === 'pending' && (
                <div className="flex gap-3 pt-4 border-t">
                  <button
                    onClick={() => {
                      setSelectedLeave(leave);
                      setShowApproveModal(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      setSelectedLeave(leave);
                      setShowRejectModal(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {filteredLeaves.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No leave applications found</h3>
            <p className="text-gray-600">
              {filter === 'all' ? 'No leave requests yet' : `No ${filter} leave requests`}
            </p>
          </div>
        )}
      </div>

      {/* Approve Modal */}
      {showApproveModal && selectedLeave && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Approve Leave Application</h3>
            <p className="text-gray-600 mb-4">
              Approve leave request for {selectedLeave.scholar?.name}?
            </p>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Remarks (Optional)
              </label>
              <textarea
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                rows="3"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add any comments or conditions..."
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleApprove}
                className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
              >
                Approve
              </button>
              <button
                onClick={() => {
                  setShowApproveModal(false);
                  setRemarks('');
                  setSelectedLeave(null);
                }}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedLeave && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Reject Leave Application</h3>
            <p className="text-gray-600 mb-4">
              Please provide a reason for rejecting this leave request.
            </p>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rejection Reason *
              </label>
              <textarea
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                rows="3"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Explain why this request is being rejected..."
                required
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleReject}
                className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700"
              >
                Reject
              </button>
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRemarks('');
                  setSelectedLeave(null);
                }}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Main Guide Dashboard Component
export default function GuideDashboard() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await guideService.getDashboard();
      setDashboardData(response);
    } catch (error) {
      toast.error('Failed to load dashboard data');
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
      { path: '/guide', icon: <BarChart3 />, label: 'Dashboard' },
      { path: '/guide/scholars', icon: <Users />, label: 'My Scholars' },
      { path: '/guide/reviews', icon: <FileText />, label: 'Reviews' },
      { path: '/guide/travel-grants', icon: <Briefcase />, label: 'Travel Grants' },
      { path: '/guide/leave-applications', icon: <Calendar />, label: 'Leave Applications' }, // ✅ ADD THIS
      { path: '/guide/meeting-management', icon: <Calendar />, label: 'Meeting Management' },
      { path: '/guide/meetings', icon: <Calendar />, label: 'All Meetings' },
      { path: '/guide/schedule', icon: <Plus />, label: 'Schedule Meeting' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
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
                className="lg:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                {sidebarOpen ? <X /> : <Menu />}
              </button>
              <div className="flex items-center gap-3 ml-2 lg:ml-0">
                <GraduationCap className="w-8 h-8 text-purple-600" />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Research Portal</h1>
                  <p className="text-xs text-gray-600">Guide Dashboard</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg relative">
                <Bell className="w-6 h-6" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center gap-3 pl-4 border-l">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">Dr. {user?.name || 'Guide'}</p>
                  <p className="text-xs text-gray-600 capitalize">{user?.role || 'guide'}</p>
                </div>
                <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {user?.name?.charAt(0) || user?.full_name?.charAt(0) || 'G'}
                </div>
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
                className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-600 rounded-lg transition-colors"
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
            <Route path="/scholars" element={<ScholarsList />} />
            <Route path="/schedule" element={<ScheduleMeeting />} />
            <Route path="/reviews" element={<div>Reviews - Coming Soon</div>} />
            <Route path="/meetings" element={<MeetingsList />} />
            <Route path="/meeting-management" element={<MeetingManagement />} />
            <Route path="/travel-grants" element={<TravelGrantsReview />} />
            <Route path="/leave-applications" element={<LeaveApplicationsReview />} /> {/* ✅ ADD THIS */}
          </Routes>
        </main>
      </div>
    </div>
  );
}