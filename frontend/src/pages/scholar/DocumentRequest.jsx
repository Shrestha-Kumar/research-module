import React, { useState } from 'react';
import { scholarService } from '../../services/scholar';
import toast from 'react-hot-toast';
import { FileText } from 'lucide-react';

export default function DocumentRequest() {
  const [formData, setFormData] = useState({
    document_type: 'bonafide',
    purpose: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await scholarService.requestDocument(formData);
      toast.success('Document request submitted successfully!');
      setFormData({ document_type: 'bonafide', purpose: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Request Document</h1>
      
      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Document Type
            </label>
            <select
              value={formData.document_type}
              onChange={(e) => setFormData({...formData, document_type: e.target.value})}
              className="input-field"
              required
            >
              <option value="bonafide">Bonafide Certificate</option>
              <option value="noc">No Objection Certificate</option>
              <option value="completion">Completion Certificate</option>
              <option value="transcript">Transcript</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Purpose
            </label>
            <textarea
              value={formData.purpose}
              onChange={(e) => setFormData({...formData, purpose: e.target.value})}
              className="input-field"
              rows="4"
              placeholder="Explain the purpose of this document request..."
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      </div>
    </div>
  );
}
