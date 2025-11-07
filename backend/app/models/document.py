from app import db
from datetime import datetime

class StudentDocument(db.Model):
    __tablename__ = 'student_documents'
    
    id = db.Column(db.Integer, primary_key=True)
    scholar_id = db.Column(db.Integer, db.ForeignKey('scholars.id'), nullable=False)
    document_name = db.Column(db.String(200), nullable=False)
    document_type = db.Column(db.String(100), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    upload_date = db.Column(db.DateTime, default=datetime.utcnow)
    verified = db.Column(db.Boolean, default=False)
    verified_by = db.Column(db.Integer, db.ForeignKey('users.id'))
    verified_date = db.Column(db.DateTime)
    remarks = db.Column(db.Text)
    
    # Relationships
    verifier = db.relationship('User', foreign_keys=[verified_by])
    
    def to_dict(self):
        return {
            'id': self.id,
            'scholar_id': self.scholar_id,
            'document_name': self.document_name,
            'document_type': self.document_type,
            'file_path': self.file_path,
            'upload_date': self.upload_date.isoformat(),
            'verified': self.verified,
            'verified_by': self.verified_by,
            'verified_date': self.verified_date.isoformat() if self.verified_date else None,
            'remarks': self.remarks
        }


class DocumentRequest(db.Model):
    __tablename__ = 'document_requests'
    
    id = db.Column(db.Integer, primary_key=True)
    scholar_id = db.Column(db.Integer, db.ForeignKey('scholars.id'), nullable=False)
    document_type = db.Column(db.String(100), nullable=False)
    purpose = db.Column(db.Text)
    status = db.Column(db.String(50), default='pending')  # pending, approved, rejected, issued, ready
    admin_remarks = db.Column(db.Text)
    issued_date = db.Column(db.DateTime)
    file_path = db.Column(db.String(500))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # ✅ NEW FIELDS
    approved_by = db.Column(db.Integer, db.ForeignKey('users.id'))
    approved_at = db.Column(db.DateTime)
    
    # Relationships
    scholar = db.relationship('Scholar', backref=db.backref('document_requests', lazy='dynamic'))
    approver = db.relationship('User', foreign_keys=[approved_by])
    
    # ✅ ONLY ONE to_dict() METHOD - with include_scholar parameter
    def to_dict(self, include_scholar=False):
        data = {
            'id': self.id,
            'scholar_id': self.scholar_id,
            'document_type': self.document_type,
            'purpose': self.purpose,
            'status': self.status,
            'remarks': self.admin_remarks,
            'issued_date': self.issued_date.isoformat() if self.issued_date else None,
            'file_path': self.file_path,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'approved_by': self.approved_by,
            'approved_at': self.approved_at.isoformat() if self.approved_at else None,
            'requested_at': self.created_at.isoformat() if self.created_at else None
        }
        
        if include_scholar and self.scholar:
            scholar_name = 'N/A'
            scholar_email = 'N/A'
            enrollment_number = 'N/A'
            
            if self.scholar.user:
                scholar_name = (
                    getattr(self.scholar.user, 'full_name', None) or 
                    getattr(self.scholar.user, 'name', None) or 
                    'N/A'
                )
                scholar_email = getattr(self.scholar.user, 'email', 'N/A')
            
            enrollment_number = getattr(self.scholar, 'enrollment_number', 'N/A')
            
            data['scholar'] = {
                'id': self.scholar.id,
                'name': scholar_name,
                'email': scholar_email,
                'enrollment_number': enrollment_number
            }
        
        if self.approver:
            data['approved_by_name'] = (
                getattr(self.approver, 'full_name', None) or 
                getattr(self.approver, 'name', None) or 
                'Unknown'
            )
        
        return data