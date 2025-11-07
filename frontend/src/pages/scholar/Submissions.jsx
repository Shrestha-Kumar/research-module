import React, { useState, useEffect } from 'react';
import { scholarService } from '../../services/scholar';
import toast from 'react-hot-toast';
import {
  FileText, Eye, Download, Clock, CheckCircle, XCircle,
  AlertCircle, BookOpen, Calendar, Filter
} from 'lucide-react';

export default function Submissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const progressReports = await scholarService.getProgressReports();
      
      const allSubmissions = progressReports.map(r => ({ ...r, type: 'progress_report' }));
      
      allSubmissions.sort((a, b) => {
        const dateA = new Date(a.submitted_at || a.submission_date);
        const dateB = new Date(b.submitted_at || b.submission_date);
        return dateB - dateA;
      });
      
      setSubmissions(allSubmissions);
    } catch (error) {
      console.error('Error fetching submissions:', error);
      toast.error('Failed to load submissions');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      submitted: { bg: 'bg-yellow-100', text: 'text-yellow-700', Icon: Clock },
      reviewed: { bg: 'bg-blue-100', text: 'text-blue-700', Icon: AlertCircle },
      approved: { bg: 'bg-green-100', text: 'text-green-700', Icon: CheckCircle },
      rejected: { bg: 'bg-red-100', text: 'text-red-700', Icon: XCircle }
    };
    const badge = badges[status] || badges.submitted;
    const IconComponent = badge.Icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${badge.bg} ${badge.text}`}>
        <IconComponent className="w-4 h-4" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const filteredSubmissions = submissions.filter(sub => {
    if (filter === 'all') return true;
    if (filter === 'progress') return sub.type === 'progress_report';
    if (filter === 'thesis') return sub.type === 'thesis';
    return sub.status === filter;
  });

  const stats = {
    total: submissions.length,
    progress: submissions.filter(s => s.type === 'progress_report').length,
    thesis: submissions.filter(s => s.type === 'thesis').length,
    submitted: submissions.filter(s => s.status === 'submitted').length,
    approved: submissions.filter(s => s.status === 'approved').length
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading submissions...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Submissions</h1>
          <p className="text-gray-600 mt-1">View and manage your progress reports and thesis submissions</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="card bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Progress Reports</p>
              <p className="text-2xl font-bold text-gray-900">{stats.progress}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Thesis</p>
              <p className="text-2xl font-bold text-gray-900">{stats.thesis}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Under Review</p>
              <p className="text-2xl font-bold text-gray-900">{stats.submitted}</p>
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-50 to-teal-50 border border-green-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-gray-900">{stats.approved}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="flex items-center gap-2">
        <Filter className="w-5 h-5 text-gray-400" />
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'all' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('progress')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'progress' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Progress Reports
        </button>
        <button
          onClick={() => setFilter('submitted')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'submitted' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Under Review
        </button>
        <button
          onClick={() => setFilter('approved')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'approved' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Approved
        </button>
      </div>

      {/* Submissions List */}
      {filteredSubmissions.length === 0 ? (
        <div className="card text-center py-12">
          <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No submissions yet</h3>
          <p className="text-gray-500 mb-4">Start by submitting your first progress report</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Submitted On</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredSubmissions.map((sub) => (
                  <tr key={`${sub.type}-${sub.id}`} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {sub.type === 'thesis' ? (
                          <BookOpen className="w-5 h-5 text-green-600" />
                        ) : (
                          <FileText className="w-5 h-5 text-blue-600" />
                        )}
                        <span className="text-sm font-medium text-gray-900">
                          {sub.type === 'thesis' ? 'Thesis' : 'Progress Report'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{sub.title || 'Untitled'}</p>
                        {sub.description && (
                          <p className="text-sm text-gray-500 line-clamp-1">{sub.description}</p>
                        )}
                        {sub.semester && (
                          <p className="text-xs text-gray-400">{sub.semester}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        {new Date(sub.submitted_at || sub.submission_date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(sub.status)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {sub.file_path && (
                          <a
                            href={'http://localhost:5000' + sub.file_path}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 hover:bg-indigo-100 rounded-lg transition-colors group"
                            title="Download File"
                          >
                            <Download className="w-4 h-4 text-indigo-600 group-hover:text-indigo-700" />
                          </a>
                        )}
                        <button
                          onClick={() => {
                            if (sub.feedback && sub.feedback.trim() !== '') {
                              toast(
                                <div>
                                  <p className="font-semibold mb-2">Feedback:</p>
                                  <p>{sub.feedback}</p>
                                </div>,
                                { 
                                  duration: 8000,
                                  style: {
                                    maxWidth: '500px'
                                  }
                                }
                              );
                            } else {
                              toast.info('No feedback available yet', { duration: 3000 });
                            }
                          }}
                          className="p-2 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer group"
                          title={sub.feedback ? "View Feedback" : "No feedback yet"}
                        >
                          <Eye className={`w-4 h-4 ${sub.feedback ? 'text-blue-600 group-hover:text-blue-700' : 'text-gray-400'}`} />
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
    </div>
  );
}