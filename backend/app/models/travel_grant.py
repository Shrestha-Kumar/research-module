from app import db
from datetime import datetime

class TravelGrant(db.Model):
    __tablename__ = 'travel_grants'
    
    id = db.Column(db.Integer, primary_key=True)
    scholar_id = db.Column(db.Integer, db.ForeignKey('scholars.id'), nullable=False)
    grant_type = db.Column(db.Enum('national', 'international', name='grant_types'), nullable=False)
    purpose = db.Column(db.Text, nullable=False)
    destination = db.Column(db.String(200), nullable=False)
    start_date = db.Column(db.Date, nullable=False)
    end_date = db.Column(db.Date, nullable=False)
    amount_requested = db.Column(db.Numeric(10, 2))
    status = db.Column(db.String(20), default='pending')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'scholar_id': self.scholar_id,
            'grant_type': self.grant_type,
            'purpose': self.purpose,
            'destination': self.destination,
            'start_date': self.start_date.isoformat(),
            'end_date': self.end_date.isoformat(),
            'amount_requested': float(self.amount_requested) if self.amount_requested else None,
            'status': self.status
        }
