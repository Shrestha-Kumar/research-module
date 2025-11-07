from app import db
from datetime import datetime

class ProgressReport(db.Model):
    __tablename__ = 'progress_reports'
    
    id = db.Column(db.Integer, primary_key=True)
    scholar_id = db.Column(db.Integer, db.ForeignKey('scholars.id'), nullable=False)
    committee_id = db.Column(db.Integer, db.ForeignKey('committees.id'))
    title = db.Column(db.String(255))  # Added
    description = db.Column(db.Text)  # Added
    semester = db.Column(db.String(50))  # Added
    report_file = db.Column(db.String(255))
    submission_date = db.Column(db.DateTime, default=datetime.utcnow)
    submitted_at = db.Column(db.DateTime, default=datetime.utcnow)  # Added for consistency
    status = db.Column(db.String(20), default='submitted')
    feedback = db.Column(db.Text)
    reviewed_at = db.Column(db.DateTime)  # Added
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'scholar_id': self.scholar_id,
            'committee_id': self.committee_id,
            'title': self.title,
            'description': self.description,
            'semester': self.semester,
            'report_file': self.report_file,
            'submission_date': self.submission_date.isoformat() if self.submission_date else None,
            'submitted_at': self.submitted_at.isoformat() if self.submitted_at else None,
            'status': self.status,
            'feedback': self.feedback,
            'reviewed_at': self.reviewed_at.isoformat() if self.reviewed_at else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }