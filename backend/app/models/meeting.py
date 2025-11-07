# /backend/app/models/meeting.py
# ✅ CORRECTED AND COMPLETE

from app import db
from datetime import datetime, timedelta


class Meeting(db.Model):
    """
    Meeting model for scholar-guide meetings
    Supports both guide-scheduled meetings and scholar-requested meetings
    """
    __tablename__ = 'meetings'

    # ============================================
    # PRIMARY KEY
    # ============================================
    id = db.Column(db.Integer, primary_key=True)

    # ============================================
    # FOREIGN KEYS
    # ============================================
    scholar_id = db.Column(
        db.Integer, 
        db.ForeignKey('scholars.id', ondelete='CASCADE'), 
        nullable=False,
        index=True
    )
    
    guide_id = db.Column(
        db.Integer, 
        db.ForeignKey('guides.id', ondelete='CASCADE'),
        nullable=True,  # NULL for backwards compatibility
        index=True
    )

    # ============================================
    # MEETING DETAILS
    # ============================================
    meeting_type = db.Column(
        db.Enum('regular', 'dc_meeting', name='meeting_type_enum'),
        nullable=False,
        default='regular'
    )
    
    title = db.Column(db.String(200), nullable=False)
    
    agenda = db.Column(db.Text)  # Purpose/agenda of the meeting
    
    scheduled_date = db.Column(db.DateTime, nullable=False, index=True)
    
    duration = db.Column(db.Integer, default=60)  # Duration in minutes
    
    location = db.Column(db.String(200))  # Physical location or video link
    
    # ============================================
    # STATUS MANAGEMENT
    # ============================================
    status = db.Column(
        db.Enum(
            'pending',      # Scholar requested, waiting for guide approval
            'approved',     # Guide approved the request
            'scheduled',    # Guide directly scheduled (or approved → scheduled)
            'rejected',     # Guide rejected the request
            'completed',    # Meeting was completed
            'cancelled',    # Meeting was cancelled
            name='meeting_status_enum'
        ),
        default='pending',
        nullable=False,
        index=True
    )
    
    minutes = db.Column(db.Text)  # Meeting minutes/notes (added after meeting)

    # ============================================
    # TIMESTAMPS
    # ============================================
    created_at = db.Column(
        db.DateTime, 
        default=datetime.utcnow, 
        nullable=False
    )
    
    updated_at = db.Column(
        db.DateTime, 
        default=datetime.utcnow, 
        onupdate=datetime.utcnow,
        nullable=False
    )

    # ============================================
    # RELATIONSHIPS
    # ============================================
    # ✅ These ARE needed for the API responses!
    # The frontend accesses meeting.scholar.user.name, etc.
    
    # NEW - NO backref
    scholar = db.relationship(
        'Scholar',
        foreign_keys=[scholar_id],
        back_populates='meetings'
    )

    guide = db.relationship(
        'Guide',
        foreign_keys=[guide_id],
        back_populates='meetings'
    )

    # ============================================
    # METHODS
    # ============================================
    
    def to_dict(self, include_relations=False):
        """
        Convert meeting to dictionary
        
        Args:
            include_relations: If True, include scholar and guide info
        """
        data = {
            'id': self.id,
            'scholar_id': self.scholar_id,
            'guide_id': self.guide_id,
            'meeting_type': self.meeting_type,
            'title': self.title,
            'agenda': self.agenda,
            'scheduled_date': self.scheduled_date.isoformat() if self.scheduled_date else None,
            'duration': self.duration,
            'status': self.status,
            'minutes': self.minutes,
            'location': self.location,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
        
        # Include related objects if requested
        if include_relations:
            if self.scholar:
                data['scholar'] = {
                    'id': self.scholar.id,
                    'enrollment_number': self.scholar.enrollment_number,
                    'user': {
                        'id': self.scholar.user.id,
                        'name': self.scholar.user.name,
                        'email': self.scholar.user.email
                    }
                }
            
            if self.guide:
                data['guide'] = {
                    'id': self.guide.id,
                    'department': self.guide.department,
                    'user': {
                        'id': self.guide.user.id,
                        'name': self.guide.user.name,
                        'email': self.guide.user.email
                    }
                }
        
        return data
    
    def can_be_approved(self):
        """Check if meeting can be approved"""
        return self.status == 'pending'
    
    def can_be_rejected(self):
        """Check if meeting can be rejected"""
        return self.status == 'pending'
    
    def can_be_completed(self):
        """Check if meeting can be marked as completed"""
        return self.status in ['scheduled', 'approved']
    
    def can_be_rescheduled(self):
        """Check if meeting can be rescheduled"""
        return self.status in ['pending', 'scheduled', 'approved']
    
    def can_be_cancelled(self):
        """Check if meeting can be cancelled"""
        return self.status in ['pending', 'scheduled', 'approved']
    
    def approve(self):
        """Approve a pending meeting request"""
        if self.can_be_approved():
            self.status = 'approved'
            self.updated_at = datetime.utcnow()
            return True
        return False
    
    def reject(self):
        """Reject a pending meeting request"""
        if self.can_be_rejected():
            self.status = 'rejected'
            self.updated_at = datetime.utcnow()
            return True
        return False
    
    def complete(self):
        """Mark meeting as completed"""
        if self.can_be_completed():
            self.status = 'completed'
            self.updated_at = datetime.utcnow()
            return True
        return False
    
    def cancel(self):
        """Cancel a meeting"""
        if self.can_be_cancelled():
            self.status = 'cancelled'
            self.updated_at = datetime.utcnow()
            return True
        return False
    
    def reschedule(self, new_date):
        """Reschedule meeting to a new date"""
        if self.can_be_rescheduled():
            self.scheduled_date = new_date
            self.updated_at = datetime.utcnow()
            return True
        return False
    
    def is_upcoming(self):
        """Check if meeting is upcoming"""
        return self.scheduled_date >= datetime.utcnow() and self.status in ['scheduled', 'approved']
    
    def is_past(self):
        """Check if meeting is in the past"""
        return self.scheduled_date < datetime.utcnow()
    
    def is_old_completed(self, days=180):
        """Check if meeting is old and completed (for cleanup)"""
        if self.status != 'completed':
            return False
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        return self.scheduled_date < cutoff_date

    def __repr__(self):
        return f'<Meeting {self.id}: {self.title} - {self.status}>'


# ============================================
# HELPER FUNCTIONS
# ============================================

def get_upcoming_meetings(guide_id=None, scholar_id=None):
    """Get upcoming meetings for a guide or scholar"""
    query = Meeting.query.filter(
        Meeting.scheduled_date >= datetime.utcnow(),
        Meeting.status.in_(['scheduled', 'approved'])
    )
    
    if guide_id:
        query = query.filter(Meeting.guide_id == guide_id)
    
    if scholar_id:
        query = query.filter(Meeting.scholar_id == scholar_id)
    
    return query.order_by(Meeting.scheduled_date.asc()).all()


def get_pending_meeting_requests(guide_id):
    """Get all pending meeting requests for a guide"""
    return Meeting.query.filter(
        Meeting.guide_id == guide_id,
        Meeting.status == 'pending'
    ).order_by(Meeting.created_at.desc()).all()


def cleanup_old_meetings(guide_id=None, days=180):
    """
    Delete completed meetings older than specified days
    
    Args:
        guide_id: If provided, only cleanup meetings for this guide
        days: Delete meetings older than this many days (default 180 = 6 months)
    
    Returns:
        Number of deleted meetings
    """
    
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    
    query = Meeting.query.filter(
        Meeting.status == 'completed',
        Meeting.scheduled_date < cutoff_date
    )
    
    if guide_id:
        query = query.filter(Meeting.guide_id == guide_id)
    
    count = query.count()
    query.delete()
    db.session.commit()
    
    return count