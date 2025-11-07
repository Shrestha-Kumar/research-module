from app import db
from datetime import datetime

class TravelGrant(db.Model):
    __tablename__ = 'travel_grants'
    
    id = db.Column(db.Integer, primary_key=True)
    scholar_id = db.Column(db.Integer, db.ForeignKey('scholars.id', ondelete='CASCADE'), nullable=False, index=True)
    guide_id = db.Column(db.Integer, db.ForeignKey('guides.id', ondelete='SET NULL'), index=True)
    
    grant_type = db.Column(db.Enum('national', 'international', name='grant_type_enum'), nullable=False)
    purpose = db.Column(db.Text, nullable=False)
    destination = db.Column(db.String(200), nullable=False)
    start_date = db.Column(db.Date, nullable=False)
    end_date = db.Column(db.Date, nullable=False)
    amount_requested = db.Column(db.Numeric(10, 2))
    
    status = db.Column(
        db.Enum('pending', 'approved', 'rejected', 'cancelled', name='grant_status_enum'),
        default='pending',
        nullable=False,
        index=True
    )
    
    rejection_reason = db.Column(db.Text)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    approved_at = db.Column(db.DateTime)
    rejected_at = db.Column(db.DateTime)
    
    scholar = db.relationship('Scholar', back_populates='travel_grants')
    guide = db.relationship('Guide', backref=db.backref('travel_grants', lazy='dynamic'))
    
    def to_dict(self, include_scholar=False):
        data = {
            'id': self.id,
            'scholar_id': self.scholar_id,
            'guide_id': self.guide_id,
            'grant_type': self.grant_type,
            'purpose': self.purpose,
            'destination': self.destination,
            'start_date': self.start_date.isoformat(),
            'end_date': self.end_date.isoformat(),
            'amount_requested': float(self.amount_requested) if self.amount_requested else None,
            'status': self.status,
            'rejection_reason': self.rejection_reason,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'approved_at': self.approved_at.isoformat() if self.approved_at else None,
            'rejected_at': self.rejected_at.isoformat() if self.rejected_at else None
        }
        
        if include_scholar and self.scholar:
            data['scholar'] = {
                'id': self.scholar.id,
                'enrollment_number': self.scholar.enrollment_number,
                'name': self.scholar.user.full_name,
                'email': self.scholar.user.email
            }
        
        return data