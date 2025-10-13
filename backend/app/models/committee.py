from app import db
from datetime import datetime

class Committee(db.Model):
    __tablename__ = 'committees'
    
    id = db.Column(db.Integer, primary_key=True)
    scholar_id = db.Column(db.Integer, db.ForeignKey('scholars.id'), nullable=False)
    committee_type = db.Column(db.Enum('APC', 'DC', name='committee_types'), nullable=False)
    members = db.Column(db.JSON)  # Array of guide IDs
    constituted_at = db.Column(db.DateTime, default=datetime.utcnow)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'scholar_id': self.scholar_id,
            'committee_type': self.committee_type,
            'members': self.members,
            'constituted_at': self.constituted_at.isoformat()
        }