import os

# Model files content
models = {
    'user.py': '''from app import db
from datetime import datetime
import bcrypt

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum('scholar', 'guide', 'admin', name='user_roles'), nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    department = db.Column(db.String(50))
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    scholar = db.relationship('Scholar', backref='user', uselist=False, cascade='all, delete-orphan')
    guide = db.relationship('Guide', backref='user', uselist=False, cascade='all, delete-orphan')
    
    def set_password(self, password):
        self.password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    def check_password(self, password):
        return bcrypt.checkpw(password.encode('utf-8'), self.password_hash.encode('utf-8'))
    
    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'role': self.role,
            'full_name': self.full_name,
            'department': self.department,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat()
        }
''',
    'scholar.py': '''from app import db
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
    meetings = db.relationship('Meeting', backref='scholar', cascade='all, delete-orphan')
    progress_reports = db.relationship('ProgressReport', backref='scholar', cascade='all, delete-orphan')
    exams = db.relationship('Exam', backref='scholar', cascade='all, delete-orphan')
    travel_grants = db.relationship('TravelGrant', backref='scholar', cascade='all, delete-orphan')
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
'''
}

# Create model files
for filename, content in models.items():
    filepath = f'app/models/{filename}'
    with open(filepath, 'w') as f:
        f.write(content)
    print(f'Created {filepath}')

print('\nBasic model files created!')
print('Now manually copy the remaining files from the artifacts.')
