import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { guideService } from '../../services/guide';
import toast from 'react-hot-toast';
import {
  GraduationCap, Users, FileText, Calendar, Bell, LogOut,
  Menu, X, TrendingUp, Clock, CheckCircle, AlertCircle,
  MessageSquare, Eye, Download, Mail, Phone, BarChart3,
  Filter, Search, Plus, Edit, ChevronRight, Award, MapPin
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
            <div className="text-3xl font-bold">{stats.total_scholars}</div>
            <div className="text-sm opacity-90">Scholars Under Guidance</div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card bg-blue-50 border-l-4 border-blue-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Scholars</p>
              <p className="text-2xl font-bold text-blue-600">{stats.total_scholars}</p>
            </div>
            <Users className="w-10 h-10 text-blue-600 opacity-20" />
          </div>
        </div>

        <div className="card bg-yellow-50 border-l-4 border-yellow-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Reviews</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending_reports}</p>
            </div>
            <Clock className="w-10 h-10 text-yellow-600 opacity-20" />
          </div>
        </div>

        <div className="card bg-green-50 border-l-4 border-green-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completed Reviews</p>
              <p className="text-2xl font-bold text-green-600">{stats.completed_reviews || 0}</p>
            </div>
            <CheckCircle className="w-10 h-10 text-green-600 opacity-20" />
          </div>
        </div>

        <div className="card bg-purple-50 border-l-4 border-purple-600">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Upcoming Meetings</p>
              <p className="text-2xl font-bold text-purple-600">{stats.upcoming_meetings}</p>
            </div>
            <Calendar className="w-10 h-10 text-purple-600 opacity-20" />
          </div>
        </div>
      </div>

      {/* Scholars Overview */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Users className="w-6 h-6 text-purple-600" />
            My Scholars
          </h3>
          <Link to="/guide/scholars" className="text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {scholars.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scholars.slice(0, 6).map((scholar) => (
              <div key={scholar.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-bold">
                      {(scholar.user?.name || scholar.name || 'S').charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{scholar.user?.name || scholar.name || 'Scholar'}</h4>
                      <p className="text-xs text-gray-500">{scholar.enrollment_number}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Mail className="w-4 h-4" />
                    <span className="text-xs truncate">{scholar.user?.email || scholar.email || 'N/A'}</span>
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-medium">{scholar.progress || 45}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full"
                        style={{ width: `${scholar.progress || 45}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 mt-3">
                    <button className="btn-secondary text-xs py-1 px-3 flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      View
                    </button>
                    <button className="btn-secondary text-xs py-1 px-3 flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      Message
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p>No scholars assigned yet</p>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pending Reviews */}
        <div className="card">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-yellow-600" />
            Pending Reviews
          </h3>
          {stats.pending_reports > 0 ? (
            <div className="space-y-3">
              <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Q3 Progress Report</p>
                    <p className="text-sm text-gray-600 mt-1">Rajesh Kumar • Submitted 2 days ago</p>
                  </div>
                  <button className="btn-primary text-xs">Review</button>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No pending reviews</p>
          )}
        </div>

        {/* Upcoming Meetings */}
        <div className="card">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-purple-600" />
            Upcoming Meetings
          </h3>
          <div className="space-y-3">
            <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
              <p className="font-medium text-gray-900">Progress Discussion</p>
              <p className="text-sm text-gray-600 mt-1">Tomorrow, 2:00 PM • Online</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Scholars List Component - ✅ FIXED
function ScholarsList() {
  const [scholars, setScholars] = useState([]); // ✅ Initialize as empty array
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchScholars();
  }, []);

  const fetchScholars = async () => {
    try {
      console.log('🔄 Fetching scholars...'); // Debug
      const response = await guideService.getScholars();
      console.log('📚 Raw API response:', response); // Debug
      
      // ✅ Handle both response formats
      let scholarsData = [];
      if (Array.isArray(response)) {
        scholarsData = response;
      } else if (response.scholars && Array.isArray(response.scholars)) {
        scholarsData = response.scholars;
      } else if (response.data) {
        scholarsData = Array.isArray(response.data) ? response.data : response.data.scholars || [];
      }
      
      console.log('✅ Setting scholars:', scholarsData); // Debug
      setScholars(scholarsData);
    } catch (error) {
      console.error('❌ Error fetching scholars:', error);
      toast.error('Failed to load scholars');
      setScholars([]); // ✅ Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  // ✅ Safe filtering with null checks
  const filteredScholars = scholars.filter(scholar => {
    const scholarName = scholar?.user?.name || scholar?.name || '';
    const enrollmentNum = scholar?.enrollment_number || '';
    const matchesSearch = scholarName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         enrollmentNum.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || scholar?.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading scholars...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">My Scholars</h2>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search scholars..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10 w-64"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-field"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {scholars.length === 0 ? (
        <div className="card text-center py-12">
          <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">No scholars assigned to you yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredScholars.map((scholar) => (
            <div key={scholar.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    {(scholar.user?.name || scholar.name || 'S').charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{scholar.user?.name || scholar.name || 'Scholar'}</h3>
                    <p className="text-sm text-gray-500">{scholar.enrollment_number}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  scholar.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {scholar.status}
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span className="truncate">{scholar.user?.email || scholar.email || 'N/A'}</span>
                </div>
                
                {scholar.phone && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span>{scholar.phone}</span>
                  </div>
                )}

                <div className="pt-3 border-t">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-gray-600">Research Progress</span>
                    <span className="font-medium">{scholar.progress || 45}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-indigo-600 h-2 rounded-full"
                      style={{ width: `${scholar.progress || 45}%` }}
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-3">
                  <button className="btn-primary text-xs py-2 flex-1 flex items-center justify-center gap-1">
                    <Eye className="w-4 h-4" />
                    View Details
                  </button>
                  <button className="btn-secondary text-xs py-2 flex-1 flex items-center justify-center gap-1">
                    <MessageSquare className="w-4 h-4" />
                    Message
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredScholars.length === 0 && scholars.length > 0 && (
        <div className="card text-center py-12">
          <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">No scholars found matching your search</p>
        </div>
      )}
    </div>
  );
}

// Schedule Meeting Component - ✅ FIXED
function ScheduleMeeting() {
  const [scholars, setScholars] = useState([]); // ✅ Initialize as empty array
  const [formData, setFormData] = useState({
    scholar_id: '',
    title: '',
    agenda: '',
    scheduled_date: '',
    scheduled_time: '',
    location: '',
    meeting_type: 'regular', // ✅ Changed to match database enum
  });
  const [loading, setLoading] = useState(false);
  const [loadingScholars, setLoadingScholars] = useState(true);
  const navigate = useNavigate(); // ✅ Added for navigation after submit

  useEffect(() => {
    fetchScholars();
  }, []);

  const fetchScholars = async () => {
    try {
      const response = await guideService.getScholars();
      const scholarsData = Array.isArray(response) ? response : 
                          response.scholars || response.data || [];
      setScholars(scholarsData);
    } catch (error) {
      toast.error('Failed to load scholars');
      setScholars([]); // ✅ Set empty array on error
    } finally {
      setLoadingScholars(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.scholar_id) {
      toast.error('Please select a scholar');
      return;
    }

    setLoading(true);

    try {
      // ✅ Format data to match backend expectations
      const meetingData = {
        scholar_id: parseInt(formData.scholar_id),
        meeting_type: formData.meeting_type,
        title: formData.title,
        scheduled_date: `${formData.scheduled_date}T${formData.scheduled_time}:00`, // ✅ ISO format
        location: formData.location || '',
      };
      
      console.log('📤 Sending meeting data:', meetingData); // Debug
      
      const response = await guideService.scheduleMeeting(meetingData);
      console.log('✅ Meeting response:', response); // Debug
      
      toast.success('Meeting scheduled successfully!');
      
      // Reset form
      setFormData({
        scholar_id: '', title: '', agenda: '', scheduled_date: '',
        scheduled_time: '', location: '', meeting_type: 'regular'
      });
      
      // ✅ Navigate to meetings page to see the new meeting
      setTimeout(() => {
        navigate('/guide/meetings');
      }, 1000);
      
    } catch (error) {
      console.error('❌ Meeting error:', error.response?.data); // Debug
      toast.error(error.response?.data?.error || 'Failed to schedule meeting');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h2 className="text-2xl font-bold mb-6">Schedule Meeting</h2>
      
      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Scholar <span className="text-red-500">*</span>
            </label>
            {loadingScholars ? (
              <p className="text-gray-500">Loading scholars...</p>
            ) : scholars.length === 0 ? (
              <p className="text-yellow-600">No scholars assigned to you yet</p>
            ) : (
              <select
                value={formData.scholar_id}
                onChange={(e) => setFormData({...formData, scholar_id: e.target.value})}
                className="input-field"
                required
              >
                <option value="">Choose a scholar</option>
                {scholars.map((scholar) => (
                  <option key={scholar.id} value={scholar.id}>
                    {scholar.user?.name || scholar.name} - {scholar.enrollment_number}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meeting Type <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.meeting_type}
              onChange={(e) => setFormData({...formData, meeting_type: e.target.value})}
              className="input-field"
              required
            >
              <option value="regular">Regular Meeting</option>
              <option value="dc_meeting">DC Meeting</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meeting Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="input-field"
              placeholder="e.g., Q3 Progress Discussion"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.scheduled_date}
                onChange={(e) => setFormData({...formData, scheduled_date: e.target.value})}
                className="input-field"
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Time <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                value={formData.scheduled_time}
                onChange={(e) => setFormData({...formData, scheduled_time: e.target.value})}
                className="input-field"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({...formData, location: e.target.value})}
              className="input-field"
              placeholder="e.g., Room 301, Admin Block or Zoom Link"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading || scholars.length === 0} 
            className="btn-primary w-full"
          >
            {loading ? 'Scheduling...' : 'Schedule Meeting'}
          </button>
        </form>
      </div>
    </div>
  );
}

// Meetings List Component - ✅ NEW
function MeetingsList() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const response = await guideService.getMeetings();
      const meetingsData = Array.isArray(response) ? response : 
                          response.meetings || response.data || [];
      setMeetings(meetingsData);
    } catch (error) {
      toast.error('Failed to load meetings');
      setMeetings([]);
    } finally {
      setLoading(false);
    }
  };


  const now = new Date();
  const filteredMeetings = meetings.filter(meeting => {
    const meetingDate = new Date(meeting.scheduled_date);
    if (filter === 'upcoming') return meetingDate >= now;
    if (filter === 'past') return meetingDate < now;
    return true;
  });

  const sortedMeetings = [...filteredMeetings].sort((a, b) => 
    new Date(b.scheduled_date) - new Date(a.scheduled_date)
  );

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading meetings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Scheduled Meetings</h2>
        <div className="flex gap-3">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input-field">
            <option value="all">All Meetings</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
          </select>
          <button onClick={fetchMeetings} className="btn-secondary flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {sortedMeetings.length === 0 ? (
        <div className="card text-center py-12">
          <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">No meetings scheduled yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sortedMeetings.map((meeting) => {
            const meetingDate = new Date(meeting.scheduled_date);
            const isUpcoming = meetingDate >= now;
            
            return (
              <div key={meeting.id} className={`card hover:shadow-lg transition-shadow ${!isUpcoming ? 'opacity-75' : ''}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      isUpcoming ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600'
                    }`}>
                      <Calendar className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{meeting.title || 'Meeting'}</h3>
                      <p className="text-sm text-gray-500">
                        {meeting.meeting_type === 'regular' ? 'Regular Meeting' : 'DC Meeting'}
                      </p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    meeting.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                    meeting.status === 'completed' ? 'bg-green-100 text-green-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {meeting.status}
                  </span>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Users className="w-4 h-4" />
                    <span>{meeting.scholar?.user?.name || meeting.scholar?.name || 'Scholar'}</span>
                  </div>

                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>
                      {meetingDate.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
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

                  <div className="pt-3 border-t">
                    <div className="flex gap-2">
                      <button className="btn-primary text-xs py-2 flex-1 flex items-center justify-center gap-1">
                        <Eye className="w-4 h-4" />
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ReviewsList() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, reviewed
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [reviewForm, setReviewForm] = useState({ feedback: '', status: 'reviewed' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  const downloadFile = async (filePath) => {
    try {
      const token = localStorage.getItem('token');
      const fileUrl = `http://localhost:5000/api/auth/uploads/${filePath}`;

      const response = await fetch(fileUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to download file');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filePath.split('/').pop();
      document.body.appendChild(a);
      a.click();

      // Cleanup
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }, 100);

    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('Failed to download file');
    }
  };

  const fetchReviews = async () => {
    try {
      console.log('🔄 Fetching reviews...');
      const response = await guideService.getReviews();
      console.log('📝 Reviews response:', response);

      // Handle different response formats
      let reviewsData = [];
      if (Array.isArray(response)) {
        reviewsData = response;
      } else if (response.reviews) {
        reviewsData = response.reviews;
      } else if (response.data) {
        reviewsData = Array.isArray(response.data) ? response.data : response.data.reviews || [];
      }

      console.log('✅ Setting reviews:', reviewsData);
      setReviews(reviewsData);
    } catch (error) {
      console.error('❌ Error fetching reviews:', error);
      toast.error('Failed to load reviews');
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredReviews = reviews.filter(review => {
    if (filter === 'pending') return review.status === 'submitted' || review.status === 'pending';
    if (filter === 'reviewed') return review.status === 'reviewed' || review.status === 'approved';
    return true;
  });

  const handleReview = (review) => {
    setSelectedReview(review);
    setReviewForm({
      feedback: review.feedback || '',
      status: review.status === 'submitted' ? 'reviewed' : review.status
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedReview(null);
    setReviewForm({ feedback: '', status: 'reviewed' });
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!reviewForm.feedback.trim()) {
      toast.error('Please provide feedback');
      return;
    }

    setSubmitting(true);
    try {
      await guideService.submitReview({
        report_id: selectedReview.id,
        feedback: reviewForm.feedback,
        status: reviewForm.status
      });

      toast.success('Review submitted successfully!');
      handleCloseModal();
      fetchReviews(); // Refresh the list
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading reviews...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Progress Reports & Reviews</h2>
        <div className="flex gap-3">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input-field">
            <option value="all">All Reports</option>
            <option value="pending">Pending Review</option>
            <option value="reviewed">Reviewed</option>
          </select>
          <button onClick={fetchReviews} className="btn-secondary flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {filteredReviews.length === 0 ? (
        <div className="card text-center py-12">
          <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">
            {filter === 'pending' ? 'No pending reviews' :
             filter === 'reviewed' ? 'No reviewed reports yet' :
             'No progress reports submitted yet'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReviews.map((review) => {
            const submittedDate = review.submitted_at ? new Date(review.submitted_at) : null;
            const isPending = review.status === 'submitted' || review.status === 'pending';
            
            return (
              <div key={review.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      isPending ? 'bg-yellow-100 text-yellow-600' : 'bg-green-100 text-green-600'
                    }`}>
                      <FileText className="w-6 h-6" />
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 mb-1">{review.title || 'Progress Report'}</h3>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>{review.scholar?.user?.name || review.scholar?.name || 'Scholar'}</span>
                        </div>
                        
                        {submittedDate && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>
                              Submitted {submittedDate.toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                        )}
                      </div>

                      {review.description && (
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                          {review.description}
                        </p>
                      )}

                      {review.feedback && (
                        <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mb-3">
                          <p className="text-sm font-medium text-blue-900 mb-1">Your Feedback:</p>
                          <p className="text-sm text-blue-800">{review.feedback}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3 ml-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      review.status === 'submitted' || review.status === 'pending' 
                        ? 'bg-yellow-100 text-yellow-700' :
                      review.status === 'reviewed' || review.status === 'approved'
                        ? 'bg-green-100 text-green-700' :
                      review.status === 'rejected'
                        ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                    }`}>
                      {review.status === 'submitted' ? 'Pending Review' : 
                       review.status === 'pending' ? 'Pending Review' :
                       review.status === 'reviewed' ? 'Reviewed' :
                       review.status === 'approved' ? 'Approved' :
                       review.status === 'rejected' ? 'Rejected' :
                       review.status}
                    </span>

                    <div className="flex gap-2">
                      {review.file_path && (
                        <button
                          onClick={() => downloadFile(review.file_path)}
                          className="btn-secondary text-xs py-2 px-3 flex items-center gap-1"
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      )}
                      
                      <button
                        onClick={() => handleReview(review)}
                        className={`text-xs py-2 px-4 flex items-center gap-1 ${
                          isPending ? 'btn-primary' : 'btn-secondary'
                        }`}
                      >
                        <Eye className="w-4 h-4" />
                        {isPending ? 'Review Now' : 'View Details'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Modal */}
      {isModalOpen && selectedReview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">Review Progress Report</h3>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Report Details */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Scholar</label>
                  <p className="text-gray-900 font-medium">
                    {selectedReview.scholar?.user?.name || selectedReview.scholar?.name || 'Scholar'}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Submitted Date</label>
                  <p className="text-gray-900">
                    {selectedReview.submitted_at
                      ? new Date(selectedReview.submitted_at).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })
                      : 'N/A'}
                  </p>
                </div>

                {selectedReview.file_path && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Report File</label>
                    <button
                      onClick={() => downloadFile(selectedReview.file_path)}
                      className="flex items-center gap-2 text-purple-600 hover:text-purple-700 font-medium"
                    >
                      <Download className="w-4 h-4" />
                      Download Report
                    </button>
                  </div>
                )}
              </div>

              {/* Review Form */}
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Review Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={reviewForm.status}
                    onChange={(e) => setReviewForm({ ...reviewForm, status: e.target.value })}
                    className="input-field"
                    required
                  >
                    <option value="reviewed">Reviewed</option>
                    <option value="approved">Approved</option>
                    <option value="needs_revision">Needs Revision</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Feedback / Comments <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={reviewForm.feedback}
                    onChange={(e) => setReviewForm({ ...reviewForm, feedback: e.target.value })}
                    className="input-field min-h-[150px]"
                    placeholder="Provide detailed feedback on the progress report..."
                    required
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary flex-1"
                  >
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="btn-secondary flex-1"
                    disabled={submitting}
                  >
                    Cancel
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

// Main Guide Dashboard Component
export default function GuideDashboard() {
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
      const data = await guideService.getDashboard();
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
    { path: '/guide', icon: <BarChart3 />, label: 'Dashboard' },
    { path: '/guide/scholars', icon: <Users />, label: 'My Scholars' },
    { path: '/guide/reviews', icon: <FileText />, label: 'Reviews' },
    { path: '/guide/meetings', icon: <Calendar />, label: 'Meetings' },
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
                className="lg:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100"
              >
                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              <GraduationCap className="w-8 h-8 text-purple-600 ml-2" />
              <span className="ml-2 text-xl font-bold text-gray-900">Guide Portal</span>
            </div>
            <div className="flex items-center gap-4">
              <button 
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-full relative"
                onClick={() => toast.success('You have 3 new notifications')} // ✅ Fixed
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-medium">
                  {user?.name?.charAt(0) || user?.full_name?.charAt(0) || 'U'}
                </div>
                <span className="hidden md:block text-sm font-medium text-gray-700">
                  {user?.name || user?.full_name || 'User'}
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
            <Route path="/reviews" element={<ReviewsList/>} />
            <Route path="/meetings" element={<MeetingsList />} />
          </Routes>
        </main>
      </div>
    </div>
  );
} 