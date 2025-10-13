from app import db
from datetime import datetime

class ProgressReport(db.Model):
    __tablename__ = 'progress_reports'
    
    id = db.Column(db.Integer, primary_key=True)
    scholar_id = db.Column(db.Integer, db.ForeignKey('scholars.id'), nullable=False)
    committee_id = db.Column(db.Integer, db.ForeignKey('committees.id'))
    report_file = db.Column(db.String(255))
    submission_date = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='submitted')
    feedback = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'scholar_id': self.scholar_id,
            'committee_id': self.committee_id,
            'report_file': self.report_file,
            'submission_date': self.submission_date.isoformat(),
            'status': self.status,
            'feedback': self.feedback
        }