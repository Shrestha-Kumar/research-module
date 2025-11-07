import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/admin';
import toast from 'react-hot-toast';
import {
  Calendar, Clock, CheckCircle, XCircle, Users, Mail,
  Filter, Search, Eye, Download, FileText
} from 'lucide-react';

export default function LeaveApplications() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });

  useEffect(() => {
    fetchLeaves();
    fetchStats();
  }, [filter]);

  const fetchLeaves = async () => {
    try {
      const response = await adminService.getAllLeaveApplications(filter);
      setLeaves(response.leaves || []);
    } catch (error) {
      toast.error('Failed to load leave applications');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await adminService.getLeaveStats();
      setStats(response);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const filteredLeaves = leaves.filter(leave => {
    const searchLower = searchTerm.toLowerCase();
    return (
      leave.scholar?.name?.toLowerCase().includes(searchLower) ||
      leave.scholar?.email?.toLowerCase().includes(searchLower) ||
      leave.leave_type?.toLowerCase().includes(searchLower)
    );
  });

  const leaveTypes = {
    casual: { label: 'Casual Leave', color: 'blue', bgColor: 'bg-blue-100', textColor: 'text-blue-800' },
    medical: { label: 'Medical Leave', color: 'red', bgColor: 'bg-red-100', textColor: 'text-red-800' },
    academic: { label: 'Academic Leave', color: 'purple', bgColor: 'bg-purple-100', textColor: 'text-purple-800' },
    emergency: { label: 'Emergency Leave', color: 'orange', bgColor: 'bg-orange-100', textColor: 'text-orange-800' },
    vacation: { label: 'Vacation Leave', color: 'green', bgColor: 'bg-green-100', textColor: 'text-green-800' }
  };

  const exportToCSV = () => {
    const headers = ['Scholar Name', 'Email', 'Leave Type', 'Start Date', 'End Date', 'Days', 'Status', 'Reason', 'Remarks'];
    const csvData = filteredLeaves.map(leave => [
      leave.scholar?.name || 'N/A',
      leave.scholar?.email || 'N/A',
      leave.leave_type,
      leave.start_date,
      leave.end_date,
      leave.days,
      leave.status,
      leave.reason,
      leave.remarks || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leave_applications_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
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
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Leave Applications</h2>
          <p className="text-gray-600 mt-1">Monitor and manage all leave requests</p>
        </div>
        <button
          onClick={exportToCSV}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Applications</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Review</p>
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

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Status Filter */}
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

          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by scholar name, email, or leave type..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Leave Applications Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Scholar
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Leave Type
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Days
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Applied On
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredLeaves.map((leave) => {
                const leaveType = leaveTypes[leave.leave_type] || { 
                  label: leave.leave_type, 
                  bgColor: 'bg-gray-100', 
                  textColor: 'text-gray-800' 
                };
                const startDate = leave.start_date ? new Date(leave.start_date) : null;
                const endDate = leave.end_date ? new Date(leave.end_date) : null;
                const appliedDate = leave.created_at ? new Date(leave.created_at) : null;

                return (
                  <tr key={leave.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">
                          {leave.scholar?.name || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {leave.scholar?.email || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${leaveType.bgColor} ${leaveType.textColor}`}>
                        {leaveType.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {startDate && endDate ? (
                        <div>
                          <div>{startDate.toLocaleDateString()}</div>
                          <div className="text-xs text-gray-400">to</div>
                          <div>{endDate.toLocaleDateString()}</div>
                        </div>
                      ) : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-gray-900">
                        {leave.days} day{leave.days !== 1 ? 's' : ''}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        leave.status === 'pending' ? 'bg-orange-100 text-orange-800' :
                        leave.status === 'approved' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {leave.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {appliedDate ? appliedDate.toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => {
                          setSelectedLeave(leave);
                          setShowDetailsModal(true);
                        }}
                        className="text-purple-600 hover:text-purple-700 font-medium text-sm flex items-center gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredLeaves.length === 0 && (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No leave applications found</h3>
              <p className="text-gray-600">
                {searchTerm 
                  ? 'Try adjusting your search criteria' 
                  : filter === 'all' 
                    ? 'No leave applications yet' 
                    : `No ${filter} leave applications`
                }
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedLeave && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white">
              <h3 className="text-xl font-bold text-gray-900">Leave Application Details</h3>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedLeave(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Scholar Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Scholar Information</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <p className="text-gray-900">{selectedLeave.scholar?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <p className="text-gray-900">{selectedLeave.scholar?.email || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Enrollment Number</label>
                    <p className="text-gray-900">{selectedLeave.scholar?.enrollment_number || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      selectedLeave.status === 'pending' ? 'bg-orange-100 text-orange-800' :
                      selectedLeave.status === 'approved' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {selectedLeave.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Leave Details */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Leave Details</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                    <p className="text-gray-900 capitalize">{selectedLeave.leave_type}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                    <p className="text-gray-900">{selectedLeave.days} day{selectedLeave.days !== 1 ? 's' : ''}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                    <p className="text-gray-900">
                      {selectedLeave.start_date ? new Date(selectedLeave.start_date).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                    <p className="text-gray-900">
                      {selectedLeave.end_date ? new Date(selectedLeave.end_date).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-900">{selectedLeave.reason}</p>
                  </div>
                </div>

                {selectedLeave.address_during_leave && (
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address During Leave</label>
                    <p className="text-gray-900">{selectedLeave.address_during_leave}</p>
                  </div>
                )}

                {selectedLeave.emergency_contact && (
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact</label>
                    <p className="text-gray-900">{selectedLeave.emergency_contact}</p>
                  </div>
                )}
              </div>

              {/* Review Info */}
              {selectedLeave.remarks && (
                <div className={`p-4 rounded-lg ${
                  selectedLeave.status === 'approved' ? 'bg-green-50' : 'bg-red-50'
                }`}>
                  <h4 className={`font-semibold mb-2 ${
                    selectedLeave.status === 'approved' ? 'text-green-900' : 'text-red-900'
                  }`}>
                    {selectedLeave.status === 'approved' ? 'Approval' : 'Rejection'} Remarks
                  </h4>
                  <p className={selectedLeave.status === 'approved' ? 'text-green-800' : 'text-red-800'}>
                    {selectedLeave.remarks}
                  </p>
                  {selectedLeave.approver_name && (
                    <p className={`text-sm mt-2 ${
                      selectedLeave.status === 'approved' ? 'text-green-700' : 'text-red-700'
                    }`}>
                      Processed by: {selectedLeave.approver_name}
                    </p>
                  )}
                </div>
              )}

              {/* Timestamps */}
              <div className="text-sm text-gray-600 space-y-1 pt-4 border-t">
                <p>
                  <span className="font-medium">Applied on:</span>{' '}
                  {selectedLeave.created_at ? new Date(selectedLeave.created_at).toLocaleString() : 'N/A'}
                </p>
                {selectedLeave.updated_at && selectedLeave.updated_at !== selectedLeave.created_at && (
                  <p>
                    <span className="font-medium">Last updated:</span>{' '}
                    {new Date(selectedLeave.updated_at).toLocaleString()}
                  </p>
                )}
              </div>
            </div>

            <div className="p-6 border-t bg-gray-50">
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedLeave(null);
                }}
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