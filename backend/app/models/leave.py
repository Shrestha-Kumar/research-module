from app import db
from datetime import datetime

class LeaveApplication(db.Model):
    __tablename__ = 'leave_applications'
    
    id = db.Column(db.Integer, primary_key=True)
    scholar_id = db.Column(db.Integer, db.ForeignKey('scholars.id'), nullable=False)
    leave_type = db.Column(db.String(50), nullable=False)
    start_date = db.Column(db.Date, nullable=False)
    end_date = db.Column(db.Date, nullable=False)
    reason = db.Column(db.Text, nullable=False)
    address_during_leave = db.Column(db.String(500))
    emergency_contact = db.Column(db.String(20))
    status = db.Column(db.String(20), default='pending')
    approved_by = db.Column(db.Integer, db.ForeignKey('users.id'))
    remarks = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    # scholar = db.relationship('Scholar', backref=db.backref('leave_applications', lazy='dynamic'))
    scholar = db.relationship('Scholar', back_populates='leave_applications')
    approver = db.relationship('User', foreign_keys=[approved_by])
    
    def to_dict(self, include_scholar=False):
        data = {
            'id': self.id,
            'scholar_id': self.scholar_id,
            'leave_type': self.leave_type,
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'end_date': self.end_date.isoformat() if self.end_date else None,
            'days': (self.end_date - self.start_date).days + 1 if self.start_date and self.end_date else 0,
            'reason': self.reason,
            'address_during_leave': self.address_during_leave,
            'emergency_contact': self.emergency_contact,
            'status': self.status,
            'remarks': self.remarks,
            'approved_by': self.approved_by,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
        
        if include_scholar and self.scholar:
            # Use the correct User model attribute (full_name, not name)
            scholar_name = 'N/A'
            scholar_email = 'N/A'
            enrollment_number = self.scholar.enrollment_number if self.scholar.enrollment_number else 'N/A'
            
            if self.scholar.user:
                # Try different possible attribute names
                scholar_name = (
                    getattr(self.scholar.user, 'full_name', None) or 
                    getattr(self.scholar.user, 'name', None) or 
                    'N/A'
                )
                scholar_email = getattr(self.scholar.user, 'email', 'N/A')
            
            data['scholar'] = {
                'id': self.scholar.id,
                'enrollment_number': enrollment_number,
                'name': scholar_name,
                'email': scholar_email
            }
        
        if self.approver:
            # Same fix for approver name
            data['approver_name'] = (
                getattr(self.approver, 'full_name', None) or 
                getattr(self.approver, 'name', None) or 
                'N/A'
            )
            
        return data