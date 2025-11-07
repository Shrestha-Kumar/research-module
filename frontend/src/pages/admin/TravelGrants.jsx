import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/admin';
import toast from 'react-hot-toast';
import {
  Briefcase, Clock, CheckCircle, XCircle, Users, Mail,
  Filter, Search, Eye, Download, MapPin, Award, Calendar
} from 'lucide-react';

export default function TravelGrants() {
  const [grants, setGrants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGrant, setSelectedGrant] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });

  useEffect(() => {
    fetchGrants();
    fetchStats();
  }, [filter]);

  const fetchGrants = async () => {
    try {
      const response = await adminService.getAllTravelGrants(filter);
      setGrants(response.grants || []);
    } catch (error) {
      toast.error('Failed to load travel grants');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await adminService.getTravelGrantStats();
      setStats(response);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const filteredGrants = grants.filter(grant => {
    const searchLower = searchTerm.toLowerCase();
    return (
      grant.scholar?.name?.toLowerCase().includes(searchLower) ||
      grant.scholar?.email?.toLowerCase().includes(searchLower) ||
      grant.destination?.toLowerCase().includes(searchLower) ||
      grant.purpose?.toLowerCase().includes(searchLower)
    );
  });

  const exportToCSV = () => {
    const headers = [
      'Scholar Name', 'Email', 'Grant Type', 'Conference Type', 
      'Destination', 'Purpose', 'Start Date', 'End Date', 
      'Amount Requested', 'Status', 'Remarks'
    ];
    
    const csvData = filteredGrants.map(grant => [
      grant.scholar?.name || 'N/A',
      grant.scholar?.email || 'N/A',
      grant.grant_type || 'N/A',
      grant.conference_type || 'N/A',
      grant.destination,
      grant.purpose,
      grant.start_date,
      grant.end_date,
      grant.amount_requested || 0,
      grant.status,
      grant.guide_remarks || grant.rejection_reason || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `travel_grants_${new Date().toISOString().split('T')[0]}.csv`;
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
          <h2 className="text-2xl font-bold text-gray-900">Travel Grants</h2>
          <p className="text-gray-600 mt-1">Monitor and manage all travel grant requests</p>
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
              <Briefcase className="w-8 h-8 text-blue-600" />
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
                placeholder="Search by scholar name, email, destination, or purpose..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Travel Grants Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Scholar
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Grant Type
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Destination
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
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
              {filteredGrants.map((grant) => {
                const startDate = grant.start_date ? new Date(grant.start_date) : null;
                const endDate = grant.end_date ? new Date(grant.end_date) : null;
                const appliedDate = grant.created_at ? new Date(grant.created_at) : null;

                return (
                  <tr key={grant.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">
                          {grant.scholar?.name || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {grant.scholar?.email || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                          {grant.grant_type || 'N/A'}
                        </span>
                        <div className="text-xs text-gray-500 mt-1">
                          {grant.conference_type === 'national' ? '🇮🇳 National' : '🌍 International'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {grant.destination || 'N/A'}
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
                        ₹{grant.amount_requested?.toLocaleString() || '0'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        grant.status === 'pending' ? 'bg-orange-100 text-orange-800' :
                        grant.status === 'approved' ? 'bg-green-100 text-green-800' :
                        grant.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {grant.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {appliedDate ? appliedDate.toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => {
                          setSelectedGrant(grant);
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

          {filteredGrants.length === 0 && (
            <div className="text-center py-12">
              <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No travel grants found</h3>
              <p className="text-gray-600">
                {searchTerm 
                  ? 'Try adjusting your search criteria' 
                  : filter === 'all' 
                    ? 'No travel grant applications yet' 
                    : `No ${filter} travel grant applications`
                }
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedGrant && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white">
              <h3 className="text-xl font-bold text-gray-900">Travel Grant Details</h3>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedGrant(null);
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
                    <p className="text-gray-900">{selectedGrant.scholar?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <p className="text-gray-900">{selectedGrant.scholar?.email || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Enrollment Number</label>
                    <p className="text-gray-900">{selectedGrant.scholar?.enrollment_number || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      selectedGrant.status === 'pending' ? 'bg-orange-100 text-orange-800' :
                      selectedGrant.status === 'approved' ? 'bg-green-100 text-green-800' :
                      selectedGrant.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {selectedGrant.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Grant Details */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Grant Details</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Grant Type</label>
                    <p className="text-gray-900 capitalize">{selectedGrant.grant_type || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Conference Type</label>
                    <p className="text-gray-900">
                      {selectedGrant.conference_type === 'national' ? '🇮🇳 National' : '🌍 International'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
                    <p className="text-gray-900">{selectedGrant.destination || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Amount Requested</label>
                    <p className="text-gray-900 font-semibold">
                      ₹{selectedGrant.amount_requested?.toLocaleString() || '0'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                    <p className="text-gray-900">
                      {selectedGrant.start_date ? new Date(selectedGrant.start_date).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                    <p className="text-gray-900">
                      {selectedGrant.end_date ? new Date(selectedGrant.end_date).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Purpose</label>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-900">{selectedGrant.purpose || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Review Info */}
              {selectedGrant.guide_remarks && (
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-2">Approval Remarks</h4>
                  <p className="text-green-800">{selectedGrant.guide_remarks}</p>
                </div>
              )}

              {selectedGrant.rejection_reason && (
                <div className="bg-red-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-red-900 mb-2">Rejection Reason</h4>
                  <p className="text-red-800">{selectedGrant.rejection_reason}</p>
                </div>
              )}

              {/* Timestamps */}
              <div className="text-sm text-gray-600 space-y-1 pt-4 border-t">
                <p>
                  <span className="font-medium">Applied on:</span>{' '}
                  {selectedGrant.created_at ? new Date(selectedGrant.created_at).toLocaleString() : 'N/A'}
                </p>
                {selectedGrant.approved_at && (
                  <p>
                    <span className="font-medium">Approved on:</span>{' '}
                    {new Date(selectedGrant.approved_at).toLocaleString()}
                  </p>
                )}
                {selectedGrant.rejected_at && (
                  <p>
                    <span className="font-medium">Rejected on:</span>{' '}
                    {new Date(selectedGrant.rejected_at).toLocaleString()}
                  </p>
                )}
              </div>
            </div>

            <div className="p-6 border-t bg-gray-50">
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedGrant(null);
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