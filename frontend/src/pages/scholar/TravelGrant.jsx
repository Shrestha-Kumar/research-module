import React, { useState } from 'react';
import { scholarService } from '../../services/scholar';
import toast from 'react-hot-toast';
import { Plane, Upload } from 'lucide-react';

export default function TravelGrant() {
  const [formData, setFormData] = useState({
    conference_name: '',
    location: '',
    start_date: '',
    end_date: '',
    estimated_cost: '',
    justification: '',
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setLoading(true);
    const data = new FormData();
    Object.keys(formData).forEach(key => {
      data.append(key, formData[key]);
    });
    if (file) {
      data.append('document', file);
    }

    try {
      await scholarService.applyTravelGrant(data);
      toast.success('Travel grant application submitted!');
      setFormData({
        conference_name: '', location: '', start_date: '', end_date: '',
        estimated_cost: '', justification: ''
      });
      setFile(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Plane className="w-8 h-8 text-blue-600" />
        Apply for Travel Grant
      </h1>
      
      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Conference Name
            </label>
            <input
              type="text"
              value={formData.conference_name}
              onChange={(e) => setFormData({...formData, conference_name: e.target.value})}
              className="input-field"
              placeholder="e.g., ICML 2024"
              required
            />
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
              placeholder="City, Country"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date
              </label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                className="input-field"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estimated Cost (₹)
            </label>
            <input
              type="number"
              value={formData.estimated_cost}
              onChange={(e) => setFormData({...formData, estimated_cost: e.target.value})}
              className="input-field"
              placeholder="50000"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Justification
            </label>
            <textarea
              value={formData.justification}
              onChange={(e) => setFormData({...formData, justification: e.target.value})}
              className="input-field"
              rows="4"
              placeholder="Explain why this travel is important for your research..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Supporting Documents (Optional)
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setFile(e.target.files[0])}
                className="hidden"
                id="travel-doc"
              />
              <label htmlFor="travel-doc" className="btn-secondary cursor-pointer">
                Choose File
              </label>
              {file && <p className="mt-2 text-sm text-gray-600">Selected: {file.name}</p>}
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
}
