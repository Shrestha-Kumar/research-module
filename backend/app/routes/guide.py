from app import db
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.user import User
from app.models.guide import Guide
from app.models.meeting import Meeting
from app.models.scholar import Scholar
from app.models.travel_grant import TravelGrant
from datetime import datetime, timedelta    
from app.models.leave import LeaveApplication


bp = Blueprint('guide', __name__, url_prefix='/api/guide')

@bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'guide':
            return jsonify({'error': 'Unauthorized'}), 403

        guide = Guide.query.filter_by(user_id=current_user_id).first()
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404

        scholars = Scholar.query.filter_by(guide_id=guide.id).all()
        
        upcoming_meetings = Meeting.query.filter(
            Meeting.guide_id == guide.id,
            Meeting.status.in_(['scheduled', 'approved']),
            Meeting.scheduled_date >= datetime.now()
        ).count()

        return jsonify({
            'guide': {
                'id': guide.id,
                'user': {'name': user.full_name, 'email': user.email},
                'department': guide.department,
                'specialization': guide.specialization
            },
            'stats': {
                'total_scholars': len(scholars),
                'pending_reports': 0,
                'completed_reviews': 0,
                'upcoming_meetings': upcoming_meetings
            },
            'scholars': [{
                'id': s.id,
                'enrollment_number': s.enrollment_number,
                'user': {'name': s.user.full_name, 'email': s.user.email},
                'status': s.status,
                'progress': 45
            } for s in scholars]
        }), 200
    except Exception as e:
        print(f"❌ Dashboard error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/scholars', methods=['GET'])
@jwt_required()
def get_scholars():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'guide':
            return jsonify({'error': 'Unauthorized'}), 403

        guide = Guide.query.filter_by(user_id=current_user_id).first()
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404

        scholars = Scholar.query.filter_by(guide_id=guide.id).all()

        return jsonify({
            'scholars': [{
                'id': s.id,
                'enrollment_number': s.enrollment_number,
                'user': {'id': s.user.id, 'name': s.user.full_name, 'email': s.user.email},
                'status': s.status,
                'phone': s.phone,
                'progress': 45
            } for s in scholars]
        }), 200
    except Exception as e:
        print(f"❌ Get scholars error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/meetings/schedule', methods=['POST'])
@jwt_required()
def schedule_meeting():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'guide':
            return jsonify({'error': 'Unauthorized'}), 403

        guide = Guide.query.filter_by(user_id=current_user_id).first()
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404

        data = request.get_json()
        
        required_fields = ['scholar_id', 'meeting_type', 'title', 'scheduled_date']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400

        scholar = Scholar.query.get(data['scholar_id'])
        if not scholar:
            return jsonify({'error': 'Scholar not found'}), 404
        
        if scholar.guide_id != guide.id:
            return jsonify({'error': 'Scholar does not belong to you'}), 403

        try:
            scheduled_date = datetime.fromisoformat(data['scheduled_date'].replace('Z', '+00:00'))
        except ValueError:
            return jsonify({'error': 'Invalid date format. Use ISO format'}), 400

        meeting = Meeting(
            scholar_id=scholar.id,
            guide_id=guide.id,
            meeting_type=data['meeting_type'],
            title=data['title'],
            scheduled_date=scheduled_date,
            location=data.get('location', ''),
            status='scheduled'
        )

        db.session.add(meeting)
        db.session.commit()

        print(f"✅ Meeting scheduled: {meeting.id}")
        
        return jsonify({
            'message': 'Meeting scheduled successfully',
            'meeting': {
                'id': meeting.id,
                'title': meeting.title,
                'scheduled_date': meeting.scheduled_date.isoformat(),
                'status': meeting.status
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        print(f"❌ Schedule meeting error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/meetings', methods=['GET'])
@jwt_required()
def get_meetings():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'guide':
            return jsonify({'error': 'Unauthorized'}), 403

        guide = Guide.query.filter_by(user_id=current_user_id).first()
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404

        meetings = Meeting.query.filter_by(guide_id=guide.id).all()

        return jsonify({
            'meetings': [{
                'id': m.id,
                'title': m.title,
                'meeting_type': m.meeting_type,
                'scheduled_date': m.scheduled_date.isoformat(),
                'location': m.location,
                'status': m.status,
                'scholar': {
                    'id': m.scholar.id,
                    'name': m.scholar.user.full_name,
                    'enrollment_number': m.scholar.enrollment_number,
                    'user': {'name': m.scholar.user.full_name, 'email': m.scholar.user.email}
                },
                'created_at': m.created_at.isoformat()
            } for m in meetings]
        }), 200
    except Exception as e:
        print(f"❌ Get meetings error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/meetings/<int:meeting_id>/approve', methods=['POST'])
@jwt_required()
def approve_meeting(meeting_id):
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'guide':
            return jsonify({'error': 'Unauthorized'}), 403

        guide = Guide.query.filter_by(user_id=current_user_id).first()
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404

        meeting = Meeting.query.get(meeting_id)
        if not meeting:
            return jsonify({'error': 'Meeting not found'}), 404

        if meeting.guide_id != guide.id:
            return jsonify({'error': 'This meeting does not belong to you'}), 403

        if meeting.status != 'pending':
            return jsonify({'error': f'Cannot approve meeting with status: {meeting.status}'}), 400

        meeting.status = 'approved'
        db.session.commit()

        print(f"✅ Meeting approved: {meeting.id}")

        return jsonify({'message': 'Meeting approved successfully', 'meeting': {'id': meeting.id, 'status': meeting.status}}), 200
    except Exception as e:
        db.session.rollback()
        print(f"❌ Approve meeting error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/meetings/<int:meeting_id>/reject', methods=['POST'])
@jwt_required()
def reject_meeting(meeting_id):
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'guide':
            return jsonify({'error': 'Unauthorized'}), 403

        guide = Guide.query.filter_by(user_id=current_user_id).first()
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404

        meeting = Meeting.query.get(meeting_id)
        if not meeting:
            return jsonify({'error': 'Meeting not found'}), 404

        if meeting.guide_id != guide.id:
            return jsonify({'error': 'This meeting does not belong to you'}), 403

        if meeting.status != 'pending':
            return jsonify({'error': f'Cannot reject meeting with status: {meeting.status}'}), 400

        meeting.status = 'rejected'
        db.session.commit()

        print(f"✅ Meeting rejected: {meeting.id}")

        return jsonify({'message': 'Meeting rejected', 'meeting': {'id': meeting.id, 'status': meeting.status}}), 200
    except Exception as e:
        db.session.rollback()
        print(f"❌ Reject meeting error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/meetings/<int:meeting_id>/reschedule', methods=['PUT'])
@jwt_required()
def reschedule_meeting(meeting_id):
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'guide':
            return jsonify({'error': 'Unauthorized'}), 403

        guide = Guide.query.filter_by(user_id=current_user_id).first()
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404

        meeting = Meeting.query.get(meeting_id)
        if not meeting:
            return jsonify({'error': 'Meeting not found'}), 404

        if meeting.guide_id != guide.id:
            return jsonify({'error': 'This meeting does not belong to you'}), 403

        data = request.get_json()
        
        if 'scheduled_date' not in data:
            return jsonify({'error': 'Missing scheduled_date'}), 400

        try:
            scheduled_date = datetime.fromisoformat(data['scheduled_date'].replace('Z', '+00:00'))
        except ValueError:
            return jsonify({'error': 'Invalid date format'}), 400

        meeting.scheduled_date = scheduled_date
        meeting.location = data.get('location', meeting.location)
        meeting.status = 'rescheduled'
        
        db.session.commit()

        print(f"✅ Meeting rescheduled: {meeting.id}")

        return jsonify({
            'message': 'Meeting rescheduled successfully',
            'meeting': {
                'id': meeting.id,
                'scheduled_date': meeting.scheduled_date.isoformat(),
                'status': meeting.status
            }
        }), 200
    except Exception as e:
        db.session.rollback()
        print(f"❌ Reschedule meeting error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/meetings/<int:meeting_id>', methods=['DELETE'])
@jwt_required()
def delete_meeting(meeting_id):
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'guide':
            return jsonify({'error': 'Unauthorized'}), 403

        guide = Guide.query.filter_by(user_id=current_user_id).first()
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404

        meeting = Meeting.query.get(meeting_id)
        if not meeting:
            return jsonify({'error': 'Meeting not found'}), 404

        if meeting.guide_id != guide.id:
            return jsonify({'error': 'This meeting does not belong to you'}), 403

        db.session.delete(meeting)
        db.session.commit()

        print(f"✅ Meeting deleted: {meeting_id}")

        return jsonify({'message': 'Meeting deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        print(f"❌ Delete meeting error: {str(e)}")
        return jsonify({'error': str(e)}), 500

# ============================================
# TRAVEL GRANTS MANAGEMENT
# ============================================

@bp.route('/travel-grants', methods=['GET'])
@jwt_required()
def get_travel_grants():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'guide':
            return jsonify({'error': 'Unauthorized'}), 403
        
        guide = Guide.query.filter_by(user_id=current_user_id).first()
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404
        
        # Get all travel grants for guide's scholars
        grants = TravelGrant.query.filter_by(guide_id=guide.id).order_by(TravelGrant.created_at.desc()).all()
        
        return jsonify({
            'grants': [g.to_dict() for g in grants],
            'stats': {
                'total': len(grants),
                'pending': len([g for g in grants if g.status == 'pending']),
                'approved': len([g for g in grants if g.status == 'approved']),
                'rejected': len([g for g in grants if g.status == 'rejected'])
            }
        }), 200
    except Exception as e:
        print(f"❌ Get grants error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/travel-grants/<int:grant_id>/approve', methods=['POST'])
@jwt_required()
def approve_travel_grant(grant_id):
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'guide':
            return jsonify({'error': 'Unauthorized'}), 403
        
        guide = Guide.query.filter_by(user_id=current_user_id).first()
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404
        
        grant = TravelGrant.query.get(grant_id)
        if not grant:
            return jsonify({'error': 'Grant not found'}), 404
        
        if grant.guide_id != guide.id:
            return jsonify({'error': 'This grant does not belong to your scholars'}), 403
        
        if grant.status != 'pending':
            return jsonify({'error': f'Cannot approve grant with status: {grant.status}'}), 400
        
        data = request.get_json()
        
        grant.status = 'approved'
        grant.guide_remarks = data.get('remarks', '')
        grant.approved_at = datetime.utcnow()
        
        db.session.commit()
        
        print(f"✅ Travel grant approved: {grant_id}")
        
        return jsonify({
            'message': 'Travel grant approved successfully',
            'grant': grant.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        print(f"❌ Approve grant error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/travel-grants/<int:grant_id>/reject', methods=['POST'])
@jwt_required()
def reject_travel_grant(grant_id):
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'guide':
            return jsonify({'error': 'Unauthorized'}), 403
        
        guide = Guide.query.filter_by(user_id=current_user_id).first()
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404
        
        grant = TravelGrant.query.get(grant_id)
        if not grant:
            return jsonify({'error': 'Grant not found'}), 404
        
        if grant.guide_id != guide.id:
            return jsonify({'error': 'This grant does not belong to your scholars'}), 403
        
        if grant.status != 'pending':
            return jsonify({'error': f'Cannot reject grant with status: {grant.status}'}), 400
        
        data = request.get_json()
        reason = data.get('reason', '')
        
        if not reason:
            return jsonify({'error': 'Rejection reason is required'}), 400
        
        grant.status = 'rejected'
        grant.guide_remarks = reason
        grant.rejected_at = datetime.utcnow()
        
        db.session.commit()
        
        print(f"✅ Travel grant rejected: {grant_id}")
        
        return jsonify({
            'message': 'Travel grant rejected',
            'grant': grant.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        print(f"❌ Reject grant error: {str(e)}")
        return jsonify({'error': str(e)}), 500
    
# ============================================
# LEAVE APPLICATIONS MANAGEMENT
# ============================================

@bp.route('/leave-applications', methods=['GET'])
@jwt_required()
def get_leave_applications():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'guide':
            return jsonify({'error': 'Unauthorized'}), 403
        
        guide = Guide.query.filter_by(user_id=current_user_id).first()
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404
        
        # Get all leave applications from this guide's scholars
        leaves = LeaveApplication.query.join(Scholar).filter(
            Scholar.guide_id == guide.id
        ).order_by(LeaveApplication.created_at.desc()).all()
        
        return jsonify({
            'leaves': [leave.to_dict(include_scholar=True) for leave in leaves]
        }), 200
    except Exception as e:
        print(f"❌ Get leave applications error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/leave-applications/<int:leave_id>/approve', methods=['POST'])
@jwt_required()
def approve_leave(leave_id):
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'guide':
            return jsonify({'error': 'Unauthorized'}), 403
        
        guide = Guide.query.filter_by(user_id=current_user_id).first()
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404
        
        leave = LeaveApplication.query.get(leave_id)
        if not leave:
            return jsonify({'error': 'Leave application not found'}), 404
        
        # Check if this leave belongs to guide's scholar
        if leave.scholar.guide_id != guide.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        if leave.status != 'pending':
            return jsonify({'error': 'Leave already processed'}), 400
        
        data = request.get_json() or {}
        
        leave.status = 'approved'
        leave.approved_by = current_user_id
        leave.remarks = data.get('remarks', '')
        leave.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'message': 'Leave application approved successfully',
            'leave': leave.to_dict(include_scholar=True)
        }), 200
    except Exception as e:
        db.session.rollback()
        print(f"❌ Approve leave error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/leave-applications/<int:leave_id>/reject', methods=['POST'])
@jwt_required()
def reject_leave(leave_id):
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'guide':
            return jsonify({'error': 'Unauthorized'}), 403
        
        guide = Guide.query.filter_by(user_id=current_user_id).first()
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404
        
        leave = LeaveApplication.query.get(leave_id)
        if not leave:
            return jsonify({'error': 'Leave application not found'}), 404
        
        # Check if this leave belongs to guide's scholar
        if leave.scholar.guide_id != guide.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        if leave.status != 'pending':
            return jsonify({'error': 'Leave already processed'}), 400
        
        data = request.get_json()
        if not data or 'remarks' not in data:
            return jsonify({'error': 'Rejection reason required'}), 400
        
        leave.status = 'rejected'
        leave.approved_by = current_user_id
        leave.remarks = data['remarks']
        leave.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'message': 'Leave application rejected',
            'leave': leave.to_dict(include_scholar=True)
        }), 200
    except Exception as e:
        db.session.rollback()
        print(f"❌ Reject leave error: {str(e)}")
        return jsonify({'error': str(e)}), 500