import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { adminService } from '../../services/admin';
import toast from 'react-hot-toast';
import {
  GraduationCap, Users, FileText, Calendar, Bell, LogOut, Menu, X,
  TrendingUp, Clock, CheckCircle, AlertCircle, BarChart3, Settings,
  Shield, Download, Search, Filter, Plus, Edit, Trash2, UserPlus,
  UserCheck, Eye, Mail, Phone, Award, BookOpen, Activity
} from 'lucide-react';

// Dashboard Home Component
function DashboardHome({ dashboardData }) {
  if (!dashboardData) return <div>Loading...</div>;

  const { stats } = dashboardData;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">Admin Dashboard</h2>
        <p className="opacity-90">Manage scholars, guides, and monitor system activity</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm mb-1">Total Scholars</p>
              <p className="text-3xl font-bold">{stats.total_scholars}</p>
              <p className="text-blue-100 text-xs mt-2">↑ 12% from last month</p>
            </div>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <GraduationCap className="w-8 h-8" />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm mb-1">Total Guides</p>
              <p className="text-3xl font-bold">{stats.total_guides}</p>
              <p className="text-purple-100 text-xs mt-2">↑ 5% from last month</p>
            </div>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <Users className="w-8 h-8" />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm mb-1">Active Scholars</p>
              <p className="text-3xl font-bold">{stats.active_scholars}</p>
              <p className="text-green-100 text-xs mt-2">Currently enrolled</p>
            </div>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8" />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-yellow-500 to-orange-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 text-sm mb-1">Pending Reviews</p>
              <p className="text-3xl font-bold">{stats.pending_reviews || 24}</p>
              <p className="text-yellow-100 text-xs mt-2">Requires attention</p>
            </div>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <Clock className="w-8 h-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Submissions Chart */}
        <div className="card">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            Monthly Submissions
          </h3>
          <div className="h-64 flex items-end justify-between gap-2">
            {[45, 52, 38, 65, 58, 72, 68, 75, 82, 78, 85, 90].map((value, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center">
                <div
                  className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t hover:from-blue-600 hover:to-blue-500 transition-all cursor-pointer"
                  style={{ height: `${value}%` }}
                  title={`${value} submissions`}
                />
                <span className="text-xs text-gray-500 mt-2">
                  {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][idx]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Department Distribution */}
        <div className="card">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-600" />
            Department Distribution
          </h3>
          <div className="space-y-4">
            {[
              { name: 'Computer Science', count: 45, color: 'bg-blue-500' },
              { name: 'Electrical Engineering', count: 38, color: 'bg-purple-500' },
              { name: 'Mechanical Engineering', count: 32, color: 'bg-green-500' },
              { name: 'Data Science', count: 28, color: 'bg-yellow-500' },
              { name: 'Mathematics', count: 25, color: 'bg-red-500' },
            ].map((dept, idx) => (
              <div key={idx}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">{dept.name}</span>
                  <span className="text-sm text-gray-500">{dept.count} scholars</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className={`${dept.color} h-2 rounded-full`} style={{ width: `${(dept.count / 45) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-green-600" />
          Recent System Activity
        </h3>
        <div className="space-y-3">
          {[
            { action: 'New scholar registered', user: 'Priya Singh', time: '5 minutes ago', type: 'success' },
            { action: 'Progress report submitted', user: 'Rajesh Kumar', time: '15 minutes ago', type: 'info' },
            { action: 'Guide assigned', user: 'Dr. Sharma → Amit Verma', time: '1 hour ago', type: 'success' },
            { action: 'Meeting scheduled', user: 'Dr. Patel', time: '2 hours ago', type: 'info' },
            { action: 'Document approved', user: 'Admin', time: '3 hours ago', type: 'success' },
          ].map((activity, idx) => (
            <div key={idx} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
              <div className={`w-2 h-2 rounded-full ${
                activity.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
              }`} />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                <p className="text-xs text-gray-500">{activity.user}</p>
              </div>
              <span className="text-xs text-gray-400">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Scholars Management Component - ✅ FIXED
function ScholarsManagement() {
  const [scholars, setScholars] = useState([]); // ✅ Initialize as empty array
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    fetchScholars();
  }, []);

  const fetchScholars = async () => {
    try {
      console.log('🔄 Fetching scholars from admin API...'); // Debug
      const response = await adminService.getAllScholars();
      console.log('📚 Raw response:', response); // Debug
      
      // ✅ Handle multiple response formats
      let scholarsData = [];
      if (Array.isArray(response)) {
        scholarsData = response;
      } else if (response.scholars) {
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

  const filteredScholars = scholars.filter(scholar => {
    const scholarName = scholar?.user?.name || scholar?.name || '';
    const enrollmentNum = scholar?.enrollment_number || '';
    return scholarName.toLowerCase().includes(searchTerm.toLowerCase()) ||
           enrollmentNum.toLowerCase().includes(searchTerm.toLowerCase());
  });

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading scholars...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Scholars Management</h2>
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
          <button onClick={() => toast.success('Add scholar feature coming soon!')} className="btn-primary flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Add Scholar
          </button>
          <button className="btn-secondary flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export
          </button>
        </div>
      </div>

      {scholars.length === 0 ? (
        <div className="card text-center py-12">
          <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">No scholars found in the system</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Scholar</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Enrollment</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guide</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Progress</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredScholars.map((scholar) => (
                  <tr key={scholar.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
                          {(scholar.user?.name || scholar.name || 'S').charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{scholar.user?.name || scholar.name || 'Scholar'}</p>
                          <p className="text-sm text-gray-500">{scholar.user?.email || scholar.email || 'N/A'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{scholar.enrollment_number || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{scholar.department || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {scholar.guide?.user?.name || scholar.guide?.name || (
                        <span className="text-yellow-600">Not Assigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${scholar.progress || 45}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-600">{scholar.progress || 45}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        scholar.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {scholar.status || 'active'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2 hover:bg-gray-100 rounded" title="View">
                          <Eye className="w-4 h-4 text-gray-600" />
                        </button>
                        <button className="p-2 hover:bg-gray-100 rounded" title="Edit">
                          <Edit className="w-4 h-4 text-gray-600" />
                        </button>
                        <button className="p-2 hover:bg-red-50 rounded" title="Delete">
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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

// Guides Management Component - ✅ FIXED
function GuidesManagement() {
  const [guides, setGuides] = useState([]); // ✅ Initialize as empty array
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGuides();
  }, []);

  const fetchGuides = async () => {
    try {
      console.log('🔄 Fetching guides from admin API...'); // Debug
      const response = await adminService.getAllGuides();
      console.log('👨‍🏫 Raw response:', response); // Debug
      
      // ✅ Handle multiple response formats
      let guidesData = [];
      if (Array.isArray(response)) {
        guidesData = response;
      } else if (response.guides) {
        guidesData = response.guides;
      } else if (response.data) {
        guidesData = Array.isArray(response.data) ? response.data : response.data.guides || [];
      }
      
      console.log('✅ Setting guides:', guidesData); // Debug
      setGuides(guidesData);
    } catch (error) {
      console.error('❌ Error fetching guides:', error);
      toast.error('Failed to load guides');
      setGuides([]); // ✅ Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading guides...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Guides Management</h2>
        <button onClick={() => toast.success('Add guide feature coming soon!')} className="btn-primary flex items-center gap-2">
          <UserPlus className="w-5 h-5" />
          Add Guide
        </button>
      </div>

      {guides.length === 0 ? (
        <div className="card text-center py-12">
          <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">No guides found in the system</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {guides.map((guide) => (
            <div key={guide.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    {(guide.user?.name || guide.name || 'G').charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">Dr. {guide.user?.name || guide.name || 'Guide'}</h3>
                    <p className="text-sm text-gray-500">{guide.department || 'Department'}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span className="truncate">{guide.user?.email || guide.email || 'N/A'}</span>
                </div>

                <div className="flex items-center gap-2 text-gray-600">
                  <Award className="w-4 h-4" />
                  <span>{guide.specialization || 'Research Supervisor'}</span>
                </div>

                <div className="pt-3 border-t">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Scholars Guided</span>
                    <span className="font-bold text-purple-600">{guide.current_scholars || guide.scholar_count || 0}</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-3">
                  <button className="btn-primary text-xs py-2 flex-1">View Details</button>
                  <button className="btn-secondary text-xs py-2 flex-1">Assign Scholar</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Analytics Component
function Analytics() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Analytics & Reports</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card bg-blue-50">
          <p className="text-sm text-gray-600 mb-1">Total Submissions</p>
          <p className="text-3xl font-bold text-blue-600">248</p>
          <p className="text-xs text-green-600 mt-2">↑ 15% this month</p>
        </div>
        <div className="card bg-purple-50">
          <p className="text-sm text-gray-600 mb-1">Avg. Review Time</p>
          <p className="text-3xl font-bold text-purple-600">3.2d</p>
          <p className="text-xs text-green-600 mt-2">↓ 12% improvement</p>
        </div>
        <div className="card bg-green-50">
          <p className="text-sm text-gray-600 mb-1">Completion Rate</p>
          <p className="text-3xl font-bold text-green-600">87%</p>
          <p className="text-xs text-green-600 mt-2">↑ 5% this quarter</p>
        </div>
        <div className="card bg-yellow-50">
          <p className="text-sm text-gray-600 mb-1">Active Research</p>
          <p className="text-3xl font-bold text-yellow-600">156</p>
          <p className="text-xs text-gray-600 mt-2">Ongoing projects</p>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-bold mb-4">Download Reports</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="btn-secondary flex items-center justify-center gap-2 py-3">
            <Download className="w-5 h-5" />
            Scholar Report
          </button>
          <button className="btn-secondary flex items-center justify-center gap-2 py-3">
            <Download className="w-5 h-5" />
            Submission Report
          </button>
          <button className="btn-secondary flex items-center justify-center gap-2 py-3">
            <Download className="w-5 h-5" />
            Performance Report
          </button>
        </div>
      </div>
    </div>
  );
}

// Main Admin Dashboard Component
export default function AdminDashboard() {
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
      const data = await adminService.getDashboard();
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
    { path: '/admin', icon: <BarChart3 />, label: 'Dashboard' },
    { path: '/admin/scholars', icon: <GraduationCap />, label: 'Scholars' },
    { path: '/admin/guides', icon: <Users />, label: 'Guides' },
    { path: '/admin/submissions', icon: <FileText />, label: 'Submissions' },
    { path: '/admin/analytics', icon: <TrendingUp />, label: 'Analytics' },
    { path: '/admin/settings', icon: <Settings />, label: 'Settings' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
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
              <Shield className="w-8 h-8 text-indigo-600 ml-2" />
              <span className="ml-2 text-xl font-bold text-gray-900">Admin Portal</span>
            </div>
            <div className="flex items-center gap-4">
              <button 
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-full relative"
                onClick={() => toast.success('You have 5 new notifications')} // ✅ Fixed
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white font-medium">
                  {user?.name?.charAt(0) || user?.full_name?.charAt(0) || 'A'}
                </div>
                <span className="hidden md:block text-sm font-medium text-gray-700">
                  {user?.name || user?.full_name || 'Admin'}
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
                className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors"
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
            <Route path="/scholars" element={<ScholarsManagement />} />
            <Route path="/guides" element={<GuidesManagement />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/submissions" element={<div>Submissions - Coming Soon</div>} />
            <Route path="/settings" element={<div>Settings - Coming Soon</div>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}