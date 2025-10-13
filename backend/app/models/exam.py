from app import db
from datetime import datetime

class Exam(db.Model):
    __tablename__ = 'exams'
    
    id = db.Column(db.Integer, primary_key=True)
    scholar_id = db.Column(db.Integer, db.ForeignKey('scholars.id'), nullable=False)
    exam_type = db.Column(db.Enum('comprehensive', 'viva_voce', name='exam_types'), nullable=False)
    scheduled_date = db.Column(db.DateTime)
    result = db.Column(db.String(50))
    status = db.Column(db.String(20), default='scheduled')
    remarks = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'scholar_id': self.scholar_id,
            'exam_type': self.exam_type,
            'scheduled_date': self.scheduled_date.isoformat() if self.scheduled_date else None,
            'result': self.result,
            'status': self.status,
            'remarks': self.remarks
        }
