#!/bin/bash
# Complete Frontend Setup Script
# Run this in your frontend directory with: bash setup_frontend.sh

echo "🚀 Setting up IIT Mandi Research Portal Frontend..."

# Create Progress Reports Component
cat > src/pages/scholar/ProgressReports.jsx << 'EOF'
import React, { useState } from 'react';
import { scholarService } from '../../services/scholar';
import toast from 'react-hot-toast';
import { Upload, FileText, Calendar } from 'lucide-react';

export default function ProgressReports() {
  const [formData, setFormData] = useState({
    title: '',
    semester: '',
    description: '',
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setLoading(true);
    const data = new FormData();
    data.append('title', formData.title);
    data.append('semester', formData.semester);
    data.append('description', formData.description);
    data.append('document', file);

    try {
      await scholarService.submitProgressReport(data);
      toast.success('Progress report submitted successfully!');
      setFormData({ title: '', semester: '', description: '' });
      setFile(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Submit Progress Report</h1>
      
      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Report Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="input-field"
              placeholder="e.g., Q1 2024 Progress Report"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Semester
            </label>
            <input
              type="text"
              value={formData.semester}
              onChange={(e) => setFormData({...formData, semester: e.target.value})}
              className="input-field"
              placeholder="e.g., Fall 2024"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="input-field"
              rows="4"
              placeholder="Brief description of your progress..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Report (PDF)
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setFile(e.target.files[0])}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="btn-primary cursor-pointer">
                Choose File
              </label>
              {file && (
                <p className="mt-2 text-sm text-gray-600">
                  Selected: {file.name}
                </p>
              )}
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Submitting...' : 'Submit Progress Report'}
          </button>
        </form>
      </div>
    </div>
  );
}
EOF

# Create Thesis Submission Component
cat > src/pages/scholar/ThesisSubmission.jsx << 'EOF'
import React, { useState } from 'react';
import { scholarService } from '../../services/scholar';
import toast from 'react-hot-toast';
import { Upload, BookOpen } from 'lucide-react';

export default function ThesisSubmission() {
  const [formData, setFormData] = useState({
    title: '',
    abstract: '',
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select your thesis file');
      return;
    }

    setLoading(true);
    const data = new FormData();
    data.append('title', formData.title);
    data.append('abstract', formData.abstract);
    data.append('document', file);

    try {
      await scholarService.submitThesis(data);
      toast.success('Thesis submitted successfully!');
      setFormData({ title: '', abstract: '' });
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
        <BookOpen className="w-8 h-8 text-blue-600" />
        Submit Thesis
      </h1>
      
      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Thesis Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              className="input-field"
              placeholder="Enter your thesis title"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Abstract
            </label>
            <textarea
              value={formData.abstract}
              onChange={(e) => setFormData({...formData, abstract: e.target.value})}
              className="input-field"
              rows="6"
              placeholder="Enter your thesis abstract..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Thesis (PDF)
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setFile(e.target.files[0])}
                className="hidden"
                id="thesis-upload"
              />
              <label htmlFor="thesis-upload" className="btn-primary cursor-pointer">
                Choose File
              </label>
              {file && (
                <p className="mt-2 text-sm text-gray-600">
                  Selected: {file.name}
                </p>
              )}
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Submitting...' : 'Submit Thesis'}
          </button>
        </form>
      </div>
    </div>
  );
}
EOF

# Create Meetings Component
cat > src/pages/scholar/Meetings.jsx << 'EOF'
import React, { useState, useEffect } from 'react';
import { scholarService } from '../../services/scholar';
import toast from 'react-hot-toast';
import { Calendar, Clock, MapPin } from 'lucide-react';

export default function Meetings() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const data = await scholarService.getMeetings();
      setMeetings(data.meetings);
    } catch (error) {
      toast.error('Failed to load meetings');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading meetings...</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Meetings</h1>
      
      <div className="space-y-4">
        {meetings.length > 0 ? (
          meetings.map((meeting) => (
            <div key={meeting.id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900">{meeting.title}</h3>
                  <p className="text-gray-600 mt-1">{meeting.agenda}</p>
                  
                  <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(meeting.scheduled_date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {new Date(meeting.scheduled_date).toLocaleTimeString()}
                    </div>
                    {meeting.location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {meeting.location}
                      </div>
                    )}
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
            </div>
          ))
        ) : (
          <div className="card text-center py-12">
            <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No meetings scheduled</p>
          </div>
        )}
      </div>
    </div>
  );
}
EOF

# Create Leave Application Component
cat > src/pages/scholar/LeaveApplication.jsx << 'EOF'
import React, { useState } from 'react';
import { scholarService } from '../../services/scholar';
import toast from 'react-hot-toast';
import { Calendar } from 'lucide-react';

export default function LeaveApplication() {
  const [formData, setFormData] = useState({
    leave_type: 'casual',
    start_date: '',
    end_date: '',
    reason: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await scholarService.applyLeave(formData);
      toast.success('Leave application submitted successfully!');
      setFormData({ leave_type: 'casual', start_date: '', end_date: '', reason: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Apply for Leave</h1>
      
      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Leave Type
            </label>
            <select
              value={formData.leave_type}
              onChange={(e) => setFormData({...formData, leave_type: e.target.value})}
              className="input-field"
              required
            >
              <option value="casual">Casual Leave</option>
              <option value="medical">Medical Leave</option>
              <option value="conference">Conference Leave</option>
              <option value="other">Other</option>
            </select>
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
              Reason
            </label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData({...formData, reason: e.target.value})}
              className="input-field"
              rows="4"
              placeholder="Reason for leave..."
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Submitting...' : 'Submit Leave Application'}
          </button>
        </form>
      </div>
    </div>
  );
}
EOF

# Create Travel Grant Component
cat > src/pages/scholar/TravelGrant.jsx << 'EOF'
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
EOF

# Create Document Request Component
cat > src/pages/scholar/DocumentRequest.jsx << 'EOF'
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
EOF

echo "✅ All Scholar components created successfully!"
echo ""
echo "Now copy the Scholar Dashboard code from the first artifact and run:"
echo "cat > src/pages/scholar/Dashboard.jsx"
echo "Then paste the code and press Ctrl+D"
