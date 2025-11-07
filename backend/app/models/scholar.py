from app import db
from datetime import datetime

class Scholar(db.Model):
    __tablename__ = 'scholars'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, unique=True)
    guide_id = db.Column(db.Integer, db.ForeignKey('guides.id'), nullable=True)
    ta_supervisor_id = db.Column(db.Integer, db.ForeignKey('guides.id'), nullable=True)
    enrollment_number = db.Column(db.String(50), unique=True, nullable=False)
    enrollment_date = db.Column(db.Date, nullable=False)
    status = db.Column(db.String(20), default='active')
    phone = db.Column(db.String(15))
    address = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    guide = db.relationship('Guide', foreign_keys=[guide_id], backref='guided_scholars')
    ta_supervisor = db.relationship('Guide', foreign_keys=[ta_supervisor_id], backref='ta_scholars')
    committees = db.relationship('Committee', backref='scholar', cascade='all, delete-orphan')
    meetings = db.relationship(
    'Meeting',
    back_populates='scholar',
    lazy='dynamic',
    cascade='all, delete-orphan'
    )
    progress_reports = db.relationship('ProgressReport', backref='scholar', cascade='all, delete-orphan')
    exams = db.relationship('Exam', backref='scholar', cascade='all, delete-orphan')
    travel_grants = db.relationship('TravelGrant', back_populates='scholar', cascade='all, delete-orphan')
    thesis_submissions = db.relationship('ThesisSubmission', backref='scholar', cascade='all, delete-orphan')
    leave_applications = db.relationship('LeaveApplication', backref='scholar', cascade='all, delete-orphan')
    documents = db.relationship('StudentDocument', backref='scholar', cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'enrollment_number': self.enrollment_number,
            'enrollment_date': self.enrollment_date.isoformat(),
            'status': self.status,
            'phone': self.phone,
            'guide_id': self.guide_id,
            'ta_supervisor_id': self.ta_supervisor_id,
            'full_name': self.user.full_name,
            'email': self.user.email,
            'department': self.user.department
        }