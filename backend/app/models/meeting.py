from app import db
from datetime import datetime

class Meeting(db.Model):
    __tablename__ = 'meetings'
    
    id = db.Column(db.Integer, primary_key=True)
    scholar_id = db.Column(db.Integer, db.ForeignKey('scholars.id'), nullable=False)
    meeting_type = db.Column(db.Enum('regular', 'dc_meeting', name='meeting_types'), nullable=False)
    title = db.Column(db.String(200))
    scheduled_date = db.Column(db.DateTime, nullable=False)
    status = db.Column(db.String(20), default='scheduled')
    minutes = db.Column(db.Text)
    location = db.Column(db.String(200))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'scholar_id': self.scholar_id,
            'meeting_type': self.meeting_type,
            'title': self.title,
            'scheduled_date': self.scheduled_date.isoformat(),
            'status': self.status,
            'minutes': self.minutes,
            'location': self.location
        }