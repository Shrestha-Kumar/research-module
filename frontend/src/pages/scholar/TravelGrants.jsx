import React, { useState, useEffect } from 'react';
import { scholarService } from '../../services/scholar';
import toast from 'react-hot-toast';
import {
  Plus, X, Briefcase, MapPin, Calendar, Award, XCircle
} from 'lucide-react';

export default function TravelGrants() {
  const [travelGrants, setTravelGrants] = useState([]);
  const [showGrantModal, setShowGrantModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [grantForm, setGrantForm] = useState({
    grant_type: 'national',  // ✅ Changed from 'conference'
    purpose: '',
    destination: '',
    start_date: '',
    end_date: '',
    amount_requested: ''
  });

  useEffect(() => {
    fetchTravelGrants();
  }, []);

  const fetchTravelGrants = async () => {
    try {
      setLoading(true);
      const response = await scholarService.getTravelGrants();
      setTravelGrants(response.grants || []);
    } catch (error) {
      console.error('Error fetching travel grants:', error);
      toast.error('Failed to load travel grants');
    } finally {
      setLoading(false);
    }
  };

  const handleGrantSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      await scholarService.applyTravelGrant(grantForm);
      toast.success('Travel grant application submitted!');
      setShowGrantModal(false);
      setGrantForm({
        grant_type: 'national',  // ✅ Changed from 'conference'
        purpose: '',
        destination: '',
        start_date: '',
        end_date: '',
        amount_requested: ''
      });
      fetchTravelGrants();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit grant application');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelGrant = async (grantId) => {
    if (!window.confirm('Are you sure you want to cancel this grant application?')) return;
    
    try {
      await scholarService.cancelTravelGrant(grantId);
      toast.success('Grant application cancelled');
      fetchTravelGrants();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to cancel grant');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Travel Grants</h2>
          <p className="text-gray-600 mt-1">Apply for national or international travel grants</p>
        </div>
        <button
          onClick={() => setShowGrantModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Apply for Grant
        </button>
      </div>

      {/* Grants List */}
      {travelGrants.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Briefcase className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 mb-4">No travel grant applications yet</p>
          <button
            onClick={() => setShowGrantModal(true)}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Submit your first application
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {travelGrants.map((grant) => (
            <div key={grant.id} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-lg text-gray-900">
                      {grant.grant_type === 'national' ? '🇮🇳 National Travel' : '🌍 International Travel'}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      grant.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      grant.status === 'approved' ? 'bg-green-100 text-green-800' :
                      grant.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      grant.status === 'cancelled' ? 'bg-gray-100 text-gray-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {grant.status.charAt(0).toUpperCase() + grant.status.slice(1)}
                    </span>
                  </div>
                  
                  <p className="text-gray-700 mb-3">{grant.purpose}</p>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{grant.destination}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {new Date(grant.start_date).toLocaleDateString()} - {new Date(grant.end_date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Award className="w-4 h-4" />
                      <span>₹{Number(grant.amount_requested).toLocaleString()}</span>
                    </div>
                    <div className="text-gray-500 text-xs">
                      Applied {new Date(grant.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  {grant.guide_remarks && (
                    <div className="mt-3 p-3 bg-blue-50 border-l-4 border-blue-500 text-sm">
                      <p className="font-medium text-blue-900">Guide Remarks:</p>
                      <p className="text-blue-700">{grant.guide_remarks}</p>
                    </div>
                  )}
                </div>

                {grant.status === 'pending' && (
                  <button
                    onClick={() => handleCancelGrant(grant.id)}
                    className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Cancel application"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Apply Grant Modal */}
      {showGrantModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="text-xl font-bold text-gray-900">Apply for Travel Grant</h3>
              <button
                onClick={() => setShowGrantModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleGrantSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Grant Type *
                </label>
                <select
                  value={grantForm.grant_type}
                  onChange={(e) => setGrantForm({ ...grantForm, grant_type: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="national">National Travel</option>
                  <option value="international">International Travel</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Purpose *
                </label>
                <textarea
                  value={grantForm.purpose}
                  onChange={(e) => setGrantForm({ ...grantForm, purpose: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="3"
                  placeholder="Describe the purpose of your travel..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Destination *
                </label>
                <input
                  type="text"
                  value={grantForm.destination}
                  onChange={(e) => setGrantForm({ ...grantForm, destination: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="City, Country"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    value={grantForm.start_date}
                    onChange={(e) => setGrantForm({ ...grantForm, start_date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date *
                  </label>
                  <input
                    type="date"
                    value={grantForm.end_date}
                    onChange={(e) => setGrantForm({ ...grantForm, end_date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min={grantForm.start_date}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount Requested (₹) *
                </label>
                <input
                  type="number"
                  value={grantForm.amount_requested}
                  onChange={(e) => setGrantForm({ ...grantForm, amount_requested: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="50000"
                  min="0"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="submit" 
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-colors disabled:opacity-50"
                  disabled={submitting}
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowGrantModal(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-medium transition-colors"
                  disabled={submitting}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}