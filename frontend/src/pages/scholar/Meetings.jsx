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
