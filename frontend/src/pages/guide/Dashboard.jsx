import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { guideService } from '../../services/guide';
import toast from 'react-hot-toast';
import {
  GraduationCap, Users, FileText, Calendar, Bell, LogOut,
  Menu, X, TrendingUp, Clock, CheckCircle, AlertCircle,
  MessageSquare, Eye, Download, Mail, Phone, BarChart3,
  Filter, Search, Plus, Edit, ChevronRight, Award, MapPin, XCircle, Trash2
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

// Scholars List Component
function ScholarsList() {
  const [scholars, setScholars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchScholars();
  }, []);

  const fetchScholars = async () => {
    try {
      const response = await guideService.getScholars();
      let scholarsData = [];
      if (Array.isArray(response)) {
        scholarsData = response;
      } else if (response.scholars && Array.isArray(response.scholars)) {
        scholarsData = response.scholars;
      } else if (response.data) {
        scholarsData = Array.isArray(response.data) ? response.data : response.data.scholars || [];
      }
      setScholars(scholarsData);
    } catch (error) {
      console.error('Error fetching scholars:', error);
      toast.error('Failed to load scholars');
      setScholars([]);
    } finally {
      setLoading(false);
    }
  };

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

// Schedule Meeting Component
function ScheduleMeeting() {
  const [scholars, setScholars] = useState([]);
  const [formData, setFormData] = useState({
    scholar_id: '',
    title: '',
    agenda: '',
    scheduled_date: '',
    scheduled_time: '',
    location: '',
    meeting_type: 'regular',
  });
  const [loading, setLoading] = useState(false);
  const [loadingScholars, setLoadingScholars] = useState(true);
  const navigate = useNavigate();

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
      setScholars([]);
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
      const meetingData = {
        scholar_id: parseInt(formData.scholar_id),
        meeting_type: formData.meeting_type,
        title: formData.title,
        scheduled_date: `${formData.scheduled_date}T${formData.scheduled_time}:00`,
        location: formData.location || '',
      };
      
      await guideService.scheduleMeeting(meetingData);
      toast.success('Meeting scheduled successfully!');
      
      setFormData({
        scholar_id: '', title: '', agenda: '', scheduled_date: '',
        scheduled_time: '', location: '', meeting_type: 'regular'
      });
      
      setTimeout(() => {
        navigate('/guide/meetings');
      }, 1000);
      
    } catch (error) {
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

// Meetings List Component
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

// ✅ NEW: Meeting Management Component (Requests + Actions + Cleanup)
function MeetingManagement() {
  const [activeTab, setActiveTab] = useState('requests'); // requests, scheduled, completed
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState(''); // approve, reject, complete, reschedule
  const [rescheduleData, setRescheduleData] = useState({ date: '', time: '' });

  useEffect(() => {
    fetchAllMeetings();
  }, []);

  const fetchAllMeetings = async () => {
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

  // Filter meetings by tab
  const filteredMeetings = meetings.filter(meeting => {
    if (activeTab === 'requests') return meeting.status === 'pending';
    if (activeTab === 'scheduled') return meeting.status === 'scheduled' || meeting.status === 'approved';
    if (activeTab === 'completed') return meeting.status === 'completed';
    return false;
  });

  // Handle meeting actions
  const handleAction = (meeting, action) => {
    setSelectedMeeting(meeting);
    setActionType(action);
    setShowActionModal(true);
  };

  const executeAction = async () => {
    if (!selectedMeeting) return;

    try {
      let response;
      
      switch (actionType) {
        case 'approve':
          response = await guideService.approveMeeting(selectedMeeting.id);
          toast.success('Meeting approved successfully!');
          break;
          
        case 'reject':
          response = await guideService.rejectMeeting(selectedMeeting.id);
          toast.success('Meeting rejected');
          break;
          
        case 'complete':
          response = await guideService.completeMeeting(selectedMeeting.id);
          toast.success('Meeting marked as completed');
          break;
          
        case 'reschedule':
          if (!rescheduleData.date || !rescheduleData.time) {
            toast.error('Please select date and time');
            return;
          }
          response = await guideService.rescheduleMeeting(selectedMeeting.id, {
            scheduled_date: `${rescheduleData.date}T${rescheduleData.time}:00`
          });
          toast.success('Meeting rescheduled successfully');
          break;
          
        default:
          break;
      }

      fetchAllMeetings(); // Refresh list
      setShowActionModal(false);
      setSelectedMeeting(null);
      setRescheduleData({ date: '', time: '' });
      
    } catch (error) {
      toast.error(error.response?.data?.error || 'Action failed');
    }
  };

  // Cleanup old completed meetings (older than 6 months)
  const handleCleanupOld = async () => {
    if (!window.confirm('Delete all meetings completed more than 6 months ago?')) {
      return;
    }

    try {
      const response = await guideService.cleanupOldMeetings();
      toast.success(`Deleted ${response.deleted_count || 0} old meetings`);
      fetchAllMeetings();
    } catch (error) {
      toast.error('Failed to cleanup old meetings');
    }
  };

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
        <h2 className="text-2xl font-bold">Meeting Management</h2>
        <button 
          onClick={handleCleanupOld}
          className="btn-secondary flex items-center gap-2"
        >
          <Trash2 className="w-4 h-4" />
          Cleanup Old Meetings
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b">
        <button
          onClick={() => setActiveTab('requests')}
          className={`px-4 py-2 font-medium transition-colors border-b-2 ${
            activeTab === 'requests'
              ? 'border-purple-600 text-purple-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Requests ({meetings.filter(m => m.status === 'pending').length})
        </button>
        <button
          onClick={() => setActiveTab('scheduled')}
          className={`px-4 py-2 font-medium transition-colors border-b-2 ${
            activeTab === 'scheduled'
              ? 'border-purple-600 text-purple-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Scheduled ({meetings.filter(m => m.status === 'scheduled' || m.status === 'approved').length})
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`px-4 py-2 font-medium transition-colors border-b-2 ${
            activeTab === 'completed'
              ? 'border-purple-600 text-purple-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Completed ({meetings.filter(m => m.status === 'completed').length})
        </button>
      </div>

      {/* Meetings Grid */}
      {filteredMeetings.length === 0 ? (
        <div className="card text-center py-12">
          <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">
            {activeTab === 'requests' && 'No pending requests'}
            {activeTab === 'scheduled' && 'No scheduled meetings'}
            {activeTab === 'completed' && 'No completed meetings'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredMeetings.map((meeting) => {
            const meetingDate = new Date(meeting.scheduled_date);
            
            return (
              <div key={meeting.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      meeting.status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
                      meeting.status === 'approved' || meeting.status === 'scheduled' ? 'bg-blue-100 text-blue-600' :
                      'bg-green-100 text-green-600'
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
                    meeting.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                    meeting.status === 'approved' || meeting.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                    'bg-green-100 text-green-700'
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
                    <div className="flex gap-2 flex-wrap">
                      {/* Actions for PENDING requests */}
                      {meeting.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => handleAction(meeting, 'approve')}
                            className="btn-primary text-xs py-2 px-3 flex items-center gap-1"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Approve
                          </button>
                          <button 
                            onClick={() => handleAction(meeting, 'reject')}
                            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1 text-red-600"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                        </>
                      )}

                      {/* Actions for SCHEDULED meetings */}
                      {(meeting.status === 'scheduled' || meeting.status === 'approved') && (
                        <>
                          <button 
                            onClick={() => handleAction(meeting, 'complete')}
                            className="btn-primary text-xs py-2 px-3 flex items-center gap-1"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Mark Complete
                          </button>
                          <button 
                            onClick={() => handleAction(meeting, 'reschedule')}
                            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1"
                          >
                            <Edit className="w-4 h-4" />
                            Reschedule
                          </button>
                        </>
                      )}

                      {/* View details always available */}
                      <button className="btn-secondary text-xs py-2 px-3 flex items-center gap-1">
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

      {/* Action Modal */}
      {showActionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">
              {actionType === 'approve' && 'Approve Meeting'}
              {actionType === 'reject' && 'Reject Meeting'}
              {actionType === 'complete' && 'Mark as Completed'}
              {actionType === 'reschedule' && 'Reschedule Meeting'}
            </h3>

            <div className="mb-4">
              <p className="text-gray-600">
                <strong>Meeting:</strong> {selectedMeeting?.title}
              </p>
              <p className="text-gray-600">
                <strong>Scholar:</strong> {selectedMeeting?.scholar?.user?.name || selectedMeeting?.scholar?.name}
              </p>
              <p className="text-gray-600">
                <strong>Current Date:</strong> {new Date(selectedMeeting?.scheduled_date).toLocaleString()}
              </p>
            </div>

            {/* Reschedule form */}
            {actionType === 'reschedule' && (
              <div className="space-y-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Date
                  </label>
                  <input
                    type="date"
                    value={rescheduleData.date}
                    onChange={(e) => setRescheduleData({...rescheduleData, date: e.target.value})}
                    className="input-field"
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Time
                  </label>
                  <input
                    type="time"
                    value={rescheduleData.time}
                    onChange={(e) => setRescheduleData({...rescheduleData, time: e.target.value})}
                    className="input-field"
                    required
                  />
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button 
                onClick={executeAction}
                className="btn-primary flex-1"
              >
                Confirm
              </button>
              <button 
                onClick={() => {
                  setShowActionModal(false);
                  setSelectedMeeting(null);
                  setRescheduleData({ date: '', time: '' });
                }}
                className="btn-secondary flex-1"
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
                onClick={() => toast.success('You have 3 new notifications')}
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
            <Route path="/reviews" element={<div>Reviews - Coming Soon</div>} />
            <Route path="/meetings" element={<MeetingsList />} />
            <Route path="/meeting-management" element={<MeetingManagement />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}