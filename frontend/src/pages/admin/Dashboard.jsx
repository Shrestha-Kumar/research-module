import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { adminService } from '../../services/admin';
import toast from 'react-hot-toast';
import {
  GraduationCap, Users, FileText, Calendar, Bell, LogOut, Menu, X,
  TrendingUp, Clock, CheckCircle, AlertCircle, BarChart3, Settings as SettingsIcon,
  Shield, Download, Search, Filter, Plus, Edit, Trash2, UserPlus,
  UserCheck, Eye, Mail, Phone, Award, BookOpen, Activity, MapPin
} from 'lucide-react';
import Settings from './Settings';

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

// Scholars Management Component
function ScholarsManagement() {
  const [scholars, setScholars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchScholars();
  }, []);

  const fetchScholars = async () => {
    try {
      const response = await adminService.getAllScholars();
      let scholarsData = [];
      if (Array.isArray(response)) {
        scholarsData = response;
      } else if (response.scholars) {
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

// ✅ COMPLETE WORKING GUIDES COMPONENT
function Guides() {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  
  // Selected guide and scholars
  const [selectedGuide, setSelectedGuide] = useState(null);
  const [selectedGuideDetails, setSelectedGuideDetails] = useState(null);
  const [unassignedScholars, setUnassignedScholars] = useState([]);
  
  // Form state for adding new guide
  const [newGuideForm, setNewGuideForm] = useState({
    full_name: '',
    email: '',
    password: '',
    department: '',
    specialization: '',
    designation: 'Professor',
    max_scholars: 10
  });

  useEffect(() => {
    fetchGuides();
  }, []);

  const fetchGuides = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAllGuides();
      setGuides(data);
    } catch (error) {
      toast.error('Failed to fetch guides');
      console.error('Error fetching guides:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredGuides = guides.filter(guide => {
    const matchesSearch = guide.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guide.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guide.specialization?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDepartment = departmentFilter === 'all' || guide.department === departmentFilter;
    
    return matchesSearch && matchesDepartment;
  });

  const departments = [...new Set(guides.map(g => g.department))].filter(Boolean);

  const handleAddGuide = async (e) => {
    e.preventDefault();
    
    if (!newGuideForm.full_name || !newGuideForm.email || !newGuideForm.password || 
        !newGuideForm.department || !newGuideForm.specialization) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      await adminService.createGuide(newGuideForm);
      toast.success('Guide added successfully!');
      await fetchGuides();
      setShowAddModal(false);
      setNewGuideForm({
        full_name: '',
        email: '',
        password: '',
        department: '',
        specialization: '',
        designation: 'Professor',
        max_scholars: 10
      });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add guide');
      console.error('Error adding guide:', error);
    }
  };

  const handleViewDetails = async (guide) => {
    try {
      setSelectedGuide(guide);
      const details = await adminService.getGuideDetails(guide.id);
      setSelectedGuideDetails(details);
      setShowDetailsModal(true);
    } catch (error) {
      toast.error('Failed to fetch guide details');
      console.error('Error fetching guide details:', error);
    }
  };

  const handleOpenAssignModal = async (guide) => {
    try {
      setSelectedGuide(guide);
      const scholars = await adminService.getUnassignedScholars();
      setUnassignedScholars(scholars);
      setShowAssignModal(true);
    } catch (error) {
      toast.error('Failed to fetch unassigned scholars');
      console.error('Error fetching scholars:', error);
    }
  };

  const handleAssignScholar = async (scholarId) => {
    try {
      await adminService.assignScholarToGuide(selectedGuide.id, scholarId);
      toast.success('Scholar assigned successfully!');
      await fetchGuides();
      setShowAssignModal(false);
      setUnassignedScholars([]);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to assign scholar');
      console.error('Error assigning scholar:', error);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Users className="w-8 h-8 text-indigo-600" />
          Guides Management
        </h1>
        <p className="text-gray-600 mt-2">Manage research guides and supervisors</p>
      </div>

      {/* Actions Bar */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative flex-1 w-full md:w-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search guides..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="all">All Departments</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            Add Guide
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Guides</p>
              <p className="text-2xl font-bold text-gray-900">{guides.length}</p>
            </div>
            <Users className="w-10 h-10 text-indigo-600 opacity-20" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Guides</p>
              <p className="text-2xl font-bold text-green-600">
                {guides.filter(g => g.status === 'active').length}
              </p>
            </div>
            <Award className="w-10 h-10 text-green-600 opacity-20" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Scholars Guided</p>
              <p className="text-2xl font-bold text-blue-600">
                {guides.reduce((sum, g) => sum + (g.current_scholars || 0), 0)}
              </p>
            </div>
            <BookOpen className="w-10 h-10 text-blue-600 opacity-20" />
          </div>
        </div>
      </div>

      {/* Guides Table */}
      {loading ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading guides...</p>
        </div>
      ) : filteredGuides.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No guides found</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guide</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Specialization</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Scholars</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredGuides.map((guide) => (
                  <tr key={guide.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-indigo-600 font-medium">
                              {guide.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{guide.name}</div>
                          <div className="text-sm text-gray-500">{guide.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{guide.department}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{guide.specialization}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-gray-900">
                          {guide.current_scholars || 0} / {guide.max_scholars}
                        </span>
                        <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-indigo-600 h-2 rounded-full"
                            style={{ width: `${((guide.current_scholars || 0) / guide.max_scholars) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        guide.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {guide.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleViewDetails(guide)}
                          className="text-indigo-600 hover:text-indigo-900 p-2 rounded hover:bg-indigo-50"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleOpenAssignModal(guide)}
                          className="text-green-600 hover:text-green-900 p-2 rounded hover:bg-green-50"
                          disabled={guide.current_scholars >= guide.max_scholars}
                        >
                          <UserPlus className="w-5 h-5" />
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

      {/* Add Guide Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Add New Guide</h2>
                <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleAddGuide} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                    <input
                      type="text"
                      value={newGuideForm.full_name}
                      onChange={(e) => setNewGuideForm({...newGuideForm, full_name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                    <input
                      type="email"
                      value={newGuideForm.email}
                      onChange={(e) => setNewGuideForm({...newGuideForm, email: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Password *</label>
                    <input
                      type="password"
                      value={newGuideForm.password}
                      onChange={(e) => setNewGuideForm({...newGuideForm, password: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Department *</label>
                    <select
                      value={newGuideForm.department}
                      onChange={(e) => setNewGuideForm({...newGuideForm, department: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      required
                    >
                      <option value="">Select Department</option>
                      <option value="Computer Science">Computer Science</option>
                      <option value="Mathematics">Mathematics</option>
                      <option value="Physics">Physics</option>
                      <option value="Chemistry">Chemistry</option>
                      <option value="Mechanical Engineering">Mechanical Engineering</option>
                      <option value="Electrical Engineering">Electrical Engineering</option>
                      <option value="Civil Engineering">Civil Engineering</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Specialization *</label>
                    <input
                      type="text"
                      value={newGuideForm.specialization}
                      onChange={(e) => setNewGuideForm({...newGuideForm, specialization: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      placeholder="e.g., Machine Learning"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Designation</label>
                    <select
                      value={newGuideForm.designation}
                      onChange={(e) => setNewGuideForm({...newGuideForm, designation: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Professor">Professor</option>
                      <option value="Associate Professor">Associate Professor</option>
                      <option value="Assistant Professor">Assistant Professor</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Maximum Scholars</label>
                    <input
                      type="number"
                      value={newGuideForm.max_scholars}
                      onChange={(e) => setNewGuideForm({...newGuideForm, max_scholars: parseInt(e.target.value)})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      min="1"
                      max="50"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                  >
                    Add Guide
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {showDetailsModal && selectedGuideDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Guide Details</h2>
                <button onClick={() => setShowDetailsModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6 mb-6">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 h-16 w-16">
                    <div className="h-16 w-16 rounded-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
                      {selectedGuideDetails.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900">{selectedGuideDetails.name}</h3>
                    <p className="text-gray-600">{selectedGuideDetails.designation}</p>
                    <div className="flex flex-wrap gap-4 mt-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Mail className="w-4 h-4" />
                        {selectedGuideDetails.email}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <BookOpen className="w-4 h-4" />
                        {selectedGuideDetails.department}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-blue-600 font-medium">Specialization</p>
                  <p className="text-gray-900 mt-1 text-sm">{selectedGuideDetails.specialization}</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-green-600 font-medium">Max Scholars</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{selectedGuideDetails.max_scholars}</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-sm text-purple-600 font-medium">Current</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{selectedGuideDetails.current_scholars}</p>
                </div>
                <div className="bg-yellow-50 rounded-lg p-4">
                  <p className="text-sm text-yellow-600 font-medium">Available</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {selectedGuideDetails.max_scholars - selectedGuideDetails.current_scholars}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Assigned Scholars ({selectedGuideDetails.scholars?.length || 0})
                </h4>
                
                {selectedGuideDetails.scholars && selectedGuideDetails.scholars.length > 0 ? (
                  <div className="space-y-2">
                    {selectedGuideDetails.scholars.map((scholar) => (
                      <div key={scholar.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-indigo-600 font-medium">
                              {scholar.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{scholar.name}</p>
                            <p className="text-sm text-gray-500">{scholar.email}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">{scholar.enrollment_number}</p>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            scholar.status === 'active' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {scholar.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 bg-gray-50 rounded-lg">
                    <Users className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">No scholars assigned yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assign Scholar Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Assign Scholar</h2>
                  <p className="text-gray-600 mt-1">Assign a scholar to {selectedGuide?.name}</p>
                </div>
                <button onClick={() => setShowAssignModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="bg-indigo-50 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-indigo-600 font-medium">Selected Guide</p>
                    <p className="font-bold text-gray-900">{selectedGuide?.name}</p>
                    <p className="text-sm text-gray-600">{selectedGuide?.specialization}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Capacity</p>
                    <p className="text-lg font-bold text-gray-900">
                      {selectedGuide?.current_scholars} / {selectedGuide?.max_scholars}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-3">
                  Unassigned Scholars ({unassignedScholars.length})
                </h4>
                
                {unassignedScholars.length > 0 ? (
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {unassignedScholars.map((scholar) => (
                      <div
                        key={scholar.id}
                        className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                            <span className="text-gray-600 font-medium">
                              {scholar.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{scholar.name}</p>
                            <p className="text-sm text-gray-500">{scholar.email}</p>
                            <p className="text-xs text-gray-500">{scholar.enrollment_number}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleAssignScholar(scholar.id)}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                        >
                          <UserPlus className="w-4 h-4" />
                          Assign
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <Users className="w-16 h-16 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">No unassigned scholars available</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ✅ COMPLETE SUBMISSIONS MANAGEMENT COMPONENT
// Add this after the Guides component in your Dashboard.jsx (around line 800)

function SubmissionsManagement() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [stats, setStats] = useState(null);
  
  // Modal states
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [selectedSubmissionDetails, setSelectedSubmissionDetails] = useState(null);
  
  // Review form state
  const [reviewForm, setReviewForm] = useState({
    status: 'reviewed',
    feedback: ''
  });

  useEffect(() => {
    fetchSubmissions();
    fetchStats();
  }, [typeFilter, statusFilter]);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAllSubmissions(typeFilter, statusFilter);
      setSubmissions(data);
    } catch (error) {
      toast.error('Failed to fetch submissions');
      console.error('Error fetching submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await adminService.getSubmissionStats();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleViewDetails = async (submission) => {
    try {
      setSelectedSubmission(submission);
      const details = await adminService.getSubmissionDetails(submission.type, submission.id);
      setSelectedSubmissionDetails(details);
      setShowDetailsModal(true);
    } catch (error) {
      toast.error('Failed to fetch submission details');
      console.error('Error fetching details:', error);
    }
  };

  const handleOpenReviewModal = (submission) => {
    setSelectedSubmission(submission);
    setReviewForm({
      status: submission.status === 'submitted' ? 'reviewed' : submission.status,
      feedback: submission.feedback || ''
    });
    setShowReviewModal(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    try {
      await adminService.updateSubmissionStatus(
        selectedSubmission.type,
        selectedSubmission.id,
        reviewForm.status,
        reviewForm.feedback
      );
      
      toast.success('Submission status updated successfully!');
      await fetchSubmissions();
      await fetchStats();
      setShowReviewModal(false);
      setReviewForm({ status: 'reviewed', feedback: '' });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update status');
      console.error('Error updating submission:', error);
    }
  };

  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = 
      sub.scholar_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.enrollment_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.title?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  const getStatusBadge = (status) => {
    const badges = {
      'submitted': 'bg-yellow-100 text-yellow-800',
      'reviewed': 'bg-blue-100 text-blue-800',
      'approved': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800'
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  const getTypeBadge = (type) => {
    const badges = {
      'progress_report': { color: 'bg-blue-100 text-blue-800', label: 'Progress Report' },
      'thesis': { color: 'bg-purple-100 text-purple-800', label: 'Thesis' },
      'synopsis': { color: 'bg-indigo-100 text-indigo-800', label: 'Synopsis' }
    };
    return badges[type] || { color: 'bg-gray-100 text-gray-800', label: type };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Submissions Management</h2>
          <p className="text-gray-600 mt-1">Review and manage all scholar submissions</p>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Submissions</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_submissions}</p>
              </div>
              <FileText className="w-10 h-10 text-blue-600 opacity-20" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Review</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending_submissions}</p>
              </div>
              <Clock className="w-10 h-10 text-yellow-600 opacity-20" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Approved</p>
                <p className="text-2xl font-bold text-green-600">{stats.approved_submissions}</p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-600 opacity-20" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Progress Reports</p>
                <p className="text-2xl font-bold text-indigo-600">{stats.progress_reports.total}</p>
              </div>
              <BookOpen className="w-10 h-10 text-indigo-600 opacity-20" />
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by scholar name, enrollment number, or title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Types</option>
            <option value="progress_report">Progress Reports</option>
            <option value="thesis">Thesis</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Status</option>
            <option value="submitted">Submitted</option>
            <option value="reviewed">Reviewed</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <button
            onClick={fetchSubmissions}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-2"
          >
            <Download className="w-5 h-5" />
            Refresh
          </button>
        </div>
      </div>

      {/* Submissions Table */}
      {loading ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading submissions...</p>
        </div>
      ) : filteredSubmissions.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No submissions found</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Scholar</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Submitted</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredSubmissions.map((submission) => {
                  const typeBadge = getTypeBadge(submission.type);
                  return (
                    <tr key={`${submission.type}-${submission.id}`} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-indigo-600 font-medium">
                              {submission.scholar_name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{submission.scholar_name}</div>
                            <div className="text-sm text-gray-500">{submission.enrollment_number}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{submission.title}</div>
                        {submission.description && (
                          <div className="text-xs text-gray-500 mt-1 line-clamp-1">{submission.description}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${typeBadge.color}`}>
                          {typeBadge.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {submission.submitted_at ? new Date(submission.submitted_at).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadge(submission.status)}`}>
                          {submission.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleViewDetails(submission)}
                            className="text-indigo-600 hover:text-indigo-900 p-2 rounded hover:bg-indigo-50"
                            title="View Details"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleOpenReviewModal(submission)}
                            className="text-green-600 hover:text-green-900 p-2 rounded hover:bg-green-50"
                            title="Review"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          {submission.file_path && (
                            <a
                              href={`http://localhost:5000/uploads/${submission.file_path}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-900 p-2 rounded hover:bg-blue-50"
                              title="Download"
                            >
                              <Download className="w-5 h-5" />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {showDetailsModal && selectedSubmissionDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Submission Details</h2>
                <button onClick={() => setShowDetailsModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Scholar Info */}
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6">
                  <div className="flex items-start gap-4">
                    <div className="h-16 w-16 rounded-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
                      {selectedSubmissionDetails.scholar.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900">{selectedSubmissionDetails.scholar.name}</h3>
                      <p className="text-gray-600">{selectedSubmissionDetails.scholar.enrollment_number}</p>
                      <div className="flex flex-wrap gap-4 mt-3">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="w-4 h-4" />
                          {selectedSubmissionDetails.scholar.email}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <BookOpen className="w-4 h-4" />
                          {selectedSubmissionDetails.scholar.department}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submission Details */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-sm text-blue-600 font-medium">Type</p>
                    <p className="text-gray-900 mt-1">{getTypeBadge(selectedSubmissionDetails.type).label}</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <p className="text-sm text-green-600 font-medium">Status</p>
                    <p className="text-gray-900 mt-1 capitalize">{selectedSubmissionDetails.status}</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4">
                    <p className="text-sm text-purple-600 font-medium">Submitted</p>
                    <p className="text-gray-900 mt-1">
                      {selectedSubmissionDetails.submitted_at ? 
                        new Date(selectedSubmissionDetails.submitted_at).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <div className="bg-yellow-50 rounded-lg p-4">
                    <p className="text-sm text-yellow-600 font-medium">Guide</p>
                    <p className="text-gray-900 mt-1">
                      {selectedSubmissionDetails.guide?.name || 'Not Assigned'}
                    </p>
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h4 className="font-bold text-gray-900 mb-2">Title</h4>
                  <p className="text-gray-700">{selectedSubmissionDetails.title}</p>
                </div>

                {selectedSubmissionDetails.description && (
                  <div>
                    <h4 className="font-bold text-gray-900 mb-2">Description/Abstract</h4>
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedSubmissionDetails.description}</p>
                  </div>
                )}

                {/* Feedback */}
                {selectedSubmissionDetails.feedback && (
                  <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-500">
                    <h4 className="font-bold text-gray-900 mb-2">Feedback</h4>
                    <p className="text-gray-700">{selectedSubmissionDetails.feedback}</p>
                  </div>
                )}

                {/* File Download */}
                {selectedSubmissionDetails.file_path && (
                  <div className="flex justify-center">
                    <a
                      href={`http://localhost:5000/uploads/${selectedSubmissionDetails.file_path}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                    >
                      <Download className="w-5 h-5" />
                      Download Submission
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Review Submission</h2>
                  <p className="text-gray-600 mt-1">Update status and provide feedback</p>
                </div>
                <button onClick={() => setShowReviewModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Scholar</p>
                  <p className="font-bold text-gray-900">{selectedSubmission.scholar_name}</p>
                  <p className="text-sm text-gray-600">{selectedSubmission.enrollment_number}</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status *</label>
                  <select
                    value={reviewForm.status}
                    onChange={(e) => setReviewForm({...reviewForm, status: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    required
                  >
                    <option value="submitted">Submitted</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Feedback</label>
                  <textarea
                    value={reviewForm.feedback}
                    onChange={(e) => setReviewForm({...reviewForm, feedback: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    rows="5"
                    placeholder="Provide feedback for the scholar..."
                  />
                </div>

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                  >
                    Update Status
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

// Analytics Component
// ✅ COMPLETE ANALYTICS DASHBOARD COMPONENT
// Replace the Analytics component in your Dashboard.jsx (around line 450)

function Analytics() {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exportLoading, setExportLoading] = useState({});

  useEffect(() => {
    fetchAnalytics();
    fetchActivities();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAnalytics();
      setAnalyticsData(data);
    } catch (error) {
      toast.error('Failed to fetch analytics');
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchActivities = async () => {
    try {
      const data = await adminService.getRecentActivities();
      setActivities(data);
    } catch (error) {
      console.error('Error fetching activities:', error);
    }
  };

  const handleExport = async (reportType) => {
    try {
      setExportLoading({ ...exportLoading, [reportType]: true });
      const data = await adminService.exportReport(reportType);
      
      // Convert to CSV
      const csv = convertToCSV(data.data);
      
      // Download
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast.success(`${reportType} report downloaded!`);
    } catch (error) {
      toast.error('Failed to export report');
      console.error('Error exporting:', error);
    } finally {
      setExportLoading({ ...exportLoading, [reportType]: false });
    }
  };

  const convertToCSV = (data) => {
    if (!data || data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvRows = [];
    
    // Add headers
    csvRows.push(headers.join(','));
    
    // Add data rows
    for (const row of data) {
      const values = headers.map(header => {
        const val = row[header];
        return `"${val !== null && val !== undefined ? val : ''}"`;
      });
      csvRows.push(values.join(','));
    }
    
    return csvRows.join('\n');
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading analytics...</p>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">No analytics data available</p>
      </div>
    );
  }

  const { overview, submissions, activities: activityStats, committees, charts } = analyticsData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Analytics & Reports</h2>
          <p className="text-gray-600 mt-1">Comprehensive system insights and performance metrics</p>
        </div>
        <button
          onClick={() => fetchAnalytics()}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
        >
          <TrendingUp className="w-5 h-5" />
          Refresh Data
        </button>
      </div>

      {/* Overview Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <p className="text-blue-100 text-sm">Total Scholars</p>
            <GraduationCap className="w-8 h-8 opacity-80" />
          </div>
          <p className="text-3xl font-bold">{overview.total_scholars}</p>
          <p className="text-blue-100 text-xs mt-2">
            {overview.active_scholars} active • {overview.inactive_scholars} inactive
          </p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <p className="text-purple-100 text-sm">Total Guides</p>
            <Users className="w-8 h-8 opacity-80" />
          </div>
          <p className="text-3xl font-bold">{overview.total_guides}</p>
          <p className="text-purple-100 text-xs mt-2">
            Avg {(overview.total_scholars / overview.total_guides || 0).toFixed(1)} scholars per guide
          </p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <p className="text-green-100 text-sm">Total Submissions</p>
            <FileText className="w-8 h-8 opacity-80" />
          </div>
          <p className="text-3xl font-bold">{overview.total_submissions}</p>
          <p className="text-green-100 text-xs mt-2">
            {overview.pending_submissions} pending review
          </p>
        </div>

        <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <p className="text-yellow-100 text-sm">Upcoming Events</p>
            <Calendar className="w-8 h-8 opacity-80" />
          </div>
          <p className="text-3xl font-bold">{overview.upcoming_meetings + overview.upcoming_exams}</p>
          <p className="text-yellow-100 text-xs mt-2">
            {overview.upcoming_meetings} meetings • {overview.upcoming_exams} exams
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Submissions Chart */}
        <div className="card">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            Monthly Submission Trends
          </h3>
          <div className="h-64 flex items-end justify-between gap-2">
            {charts.monthly_submissions.map((item, idx) => {
              const maxCount = Math.max(...charts.monthly_submissions.map(i => i.count), 1);
              const height = (item.count / maxCount) * 100;
              
              return (
                <div key={idx} className="flex-1 flex flex-col items-center group">
                  <div
                    className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t hover:from-blue-600 hover:to-blue-500 transition-all cursor-pointer relative"
                    style={{ height: `${height}%` }}
                    title={`${item.month}: ${item.count} submissions`}
                  >
                    <span className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.count}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-left">
                    {item.month.split(' ')[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Department Distribution */}
        <div className="card">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-600" />
            Department Distribution
          </h3>
          <div className="space-y-4">
            {charts.department_distribution.slice(0, 6).map((dept, idx) => {
              const maxCount = Math.max(...charts.department_distribution.map(d => d.count), 1);
              const width = (dept.count / maxCount) * 100;
              const colors = [
                'bg-blue-500',
                'bg-purple-500',
                'bg-green-500',
                'bg-yellow-500',
                'bg-red-500',
                'bg-indigo-500'
              ];
              
              return (
                <div key={idx}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700 truncate">{dept.department}</span>
                    <span className="text-sm text-gray-500">{dept.count}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`${colors[idx % colors.length]} h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card bg-blue-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Progress Reports</p>
              <p className="text-3xl font-bold text-blue-600">{submissions.progress_reports}</p>
              <p className="text-xs text-blue-600 mt-2">{submissions.pending_progress_reports} pending</p>
            </div>
            <BookOpen className="w-12 h-12 text-blue-600 opacity-20" />
          </div>
        </div>

        <div className="card bg-purple-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Thesis Submissions</p>
              <p className="text-3xl font-bold text-purple-600">{submissions.thesis}</p>
              <p className="text-xs text-purple-600 mt-2">Completed research</p>
            </div>
            <Award className="w-12 h-12 text-purple-600 opacity-20" />
          </div>
        </div>

        <div className="card bg-green-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Committees</p>
              <p className="text-3xl font-bold text-green-600">{committees.total}</p>
              <p className="text-xs text-green-600 mt-2">
                {committees.apc} APC • {committees.dc} DC
              </p>
            </div>
            <Users className="w-12 h-12 text-green-600 opacity-20" />
          </div>
        </div>

        <div className="card bg-yellow-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Leave Requests</p>
              <p className="text-3xl font-bold text-yellow-600">{activityStats.total_leaves}</p>
              <p className="text-xs text-yellow-600 mt-2">
                {activityStats.pending_leaves} pending
              </p>
            </div>
            <Calendar className="w-12 h-12 text-yellow-600 opacity-20" />
          </div>
        </div>
      </div>

      {/* Top Guides Performance */}
      <div className="card">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-indigo-600" />
          Top Guides by Scholar Count
        </h3>
        <div className="space-y-3">
          {charts.top_guides.slice(0, 5).map((guide, idx) => {
            const maxCount = Math.max(...charts.top_guides.map(g => g.scholar_count), 1);
            const width = (guide.scholar_count / maxCount) * 100;
            
            return (
              <div key={idx} className="flex items-center gap-4">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 font-bold text-sm">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-900">{guide.name}</span>
                    <span className="text-sm text-gray-600">{guide.scholar_count} scholars</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Submission Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Breakdown */}
        <div className="card">
          <h3 className="text-lg font-bold mb-4">Submission Status Breakdown</h3>
          <div className="space-y-3">
            {Object.entries(submissions.status_breakdown).map(([status, count]) => {
              const total = Object.values(submissions.status_breakdown).reduce((a, b) => a + b, 0);
              const percentage = total > 0 ? (count / total) * 100 : 0;
              const colors = {
                submitted: 'bg-yellow-500',
                reviewed: 'bg-blue-500',
                approved: 'bg-green-500',
                rejected: 'bg-red-500'
              };
              
              return (
                <div key={status}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700 capitalize">{status}</span>
                    <span className="text-sm text-gray-500">{count} ({percentage.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`${colors[status]} h-2 rounded-full`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="card">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-green-600" />
            Recent System Activities
          </h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {activities.slice(0, 10).map((activity, idx) => {
              const icons = {
                registration: <UserPlus className="w-4 h-4 text-green-500" />,
                submission: <FileText className="w-4 h-4 text-blue-500" />,
                meeting: <Calendar className="w-4 h-4 text-purple-500" />
              };
              
              return (
                <div key={idx} className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded">
                  <div className="mt-1">{icons[activity.type]}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">{activity.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {activity.timestamp ? new Date(activity.timestamp).toLocaleString() : 'Recently'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Export Reports Section */}
      <div className="card">
        <h3 className="text-lg font-bold mb-4">Download Reports</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => handleExport('scholars')}
            disabled={exportLoading.scholars}
            className="btn-secondary flex items-center justify-center gap-2 py-3 disabled:opacity-50"
          >
            {exportLoading.scholars ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Scholar Report
              </>
            )}
          </button>
          
          <button
            onClick={() => handleExport('submissions')}
            disabled={exportLoading.submissions}
            className="btn-secondary flex items-center justify-center gap-2 py-3 disabled:opacity-50"
          >
            {exportLoading.submissions ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Submission Report
              </>
            )}
          </button>
          
          <button
            onClick={() => handleExport('guides')}
            disabled={exportLoading.guides}
            className="btn-secondary flex items-center justify-center gap-2 py-3 disabled:opacity-50"
          >
            {exportLoading.guides ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Guide Performance
              </>
            )}
          </button>
        </div>
        <p className="text-sm text-gray-500 mt-4">
          Reports will be downloaded as CSV files with complete data for the selected category.
        </p>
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
      { path: '/admin/settings', icon: <SettingsIcon />, label: 'Settings' },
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
                onClick={() => toast.success('You have 5 new notifications')}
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

        <main className="flex-1 p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<DashboardHome dashboardData={dashboardData} />} />
            <Route path="/scholars" element={<ScholarsManagement />} />
            <Route path="/guides" element={<Guides />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/submissions" element={<SubmissionsManagement />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}