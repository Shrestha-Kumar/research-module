from app import db
from datetime import datetime

class Guide(db.Model):
    __tablename__ = 'guides'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, unique=True)
    specialization = db.Column(db.String(200))
    max_scholars = db.Column(db.Integer, default=10)
    designation = db.Column(db.String(50))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # ✅ ADDED - Relationship to meetings
    meetings = db.relationship(
    'Meeting',
    back_populates='guide',
    lazy='dynamic',
    cascade='all, delete-orphan'
    )
    
    def to_dict(self):
        current_scholars = len(self.guided_scholars)
        return {
            'id': self.id,
            'user_id': self.user_id,
            'specialization': self.specialization,
            'max_scholars': self.max_scholars,
            'current_scholars': current_scholars,
            'designation': self.designation,
            'full_name': self.user.full_name,
            'email': self.user.email,
            'department': self.user.department
        }