from app import db
from datetime import datetime

class ThesisSubmission(db.Model):
    __tablename__ = 'thesis_submissions'
    
    id = db.Column(db.Integer, primary_key=True)
    scholar_id = db.Column(db.Integer, db.ForeignKey('scholars.id'), nullable=False)
    title = db.Column(db.String(500), nullable=False)
    file_path = db.Column(db.String(255), nullable=False)
    submitted_at = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='submitted')
    abstract = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'scholar_id': self.scholar_id,
            'title': self.title,
            'file_path': self.file_path,
            'submitted_at': self.submitted_at.isoformat(),
            'status': self.status,
            'abstract': self.abstract
        }
