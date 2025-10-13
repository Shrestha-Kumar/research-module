from app import db
from datetime import datetime

class StudentDocument(db.Model):
    __tablename__ = 'student_documents'
    
    id = db.Column(db.Integer, primary_key=True)
    scholar_id = db.Column(db.Integer, db.ForeignKey('scholars.id'), nullable=False)
    document_type = db.Column(db.Enum('bonafide', 'transcript', 'address_proof', name='document_types'), nullable=False)
    file_path = db.Column(db.String(255))
    requested_at = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='requested')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'scholar_id': self.scholar_id,
            'document_type': self.document_type,
            'file_path': self.file_path,
            'requested_at': self.requested_at.isoformat(),
            'status': self.status
        }
