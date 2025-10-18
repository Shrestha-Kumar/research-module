from flask import Blueprint, request, jsonify
from flask_cors import cross_origin  # ✅ ADDED THIS IMPORT
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.scholar import Scholar
from app.models.guide import Guide
from app.models.meeting import Meeting
from app.models.progress_report import ProgressReport
from app.models.notification import Notification  # ✅ ADDED THIS IMPORT
from app.utils.auth import role_required
from datetime import datetime

bp = Blueprint('guide', __name__, url_prefix='/api/guide')

@bp.route('/dashboard', methods=['GET', 'OPTIONS'])  # ✅ ADDED OPTIONS
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)  # ✅ ADDED THIS
@jwt_required()
@role_required(['guide'])
def get_dashboard():
    try:
        user_id = get_jwt_identity()
        guide = Guide.query.filter_by(user_id=user_id).first()
        
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404
        
        # Get statistics
        total_scholars = len(guide.guided_scholars)
        pending_reports = ProgressReport.query.join(Scholar).filter(
            Scholar.guide_id == guide.id,
            ProgressReport.status == 'submitted'
        ).count()
        upcoming_meetings = Meeting.query.join(Scholar).filter(
            Scholar.guide_id == guide.id,
            Meeting.status == 'scheduled'
        ).count()
        
        # ✅ FIXED: Get scholars list for dashboard
        scholars = db.session.query(User, Scholar).join(
            Scholar, User.id == Scholar.user_id
        ).filter(Scholar.guide_id == guide.id).all()
        
        scholars_data = []
        for user_obj, scholar_obj in scholars:
            scholars_data.append({
                'id': scholar_obj.id,
                'user_id': user_obj.id,
                'name': user_obj.full_name,
                'email': user_obj.email,
                'enrollment_number': scholar_obj.enrollment_number,
                'status': scholar_obj.status,
                'user': {
                    'name': user_obj.full_name,
                    'email': user_obj.email
                }
            })
        
        return jsonify({
            'guide': guide.to_dict(),
            'stats': {
                'total_scholars': total_scholars,
                'pending_reports': pending_reports,
                'upcoming_meetings': upcoming_meetings
            },
            'scholars': scholars_data  # ✅ ADDED scholars to response
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/scholars', methods=['GET', 'OPTIONS'])  # ✅ ADDED OPTIONS
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)  # ✅ ADDED THIS
@jwt_required()
@role_required(['guide'])
def get_scholars():
    """Get scholars assigned to this guide - CORS FIXED"""
    try:
        user_id = get_jwt_identity()
        guide = Guide.query.filter_by(user_id=user_id).first()
        
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404
        
        # Get all scholars assigned to this guide
        scholars = db.session.query(User, Scholar).join(
            Scholar, User.id == Scholar.user_id
        ).filter(Scholar.guide_id == guide.id).all()
        
        scholars_data = []
        for user_obj, scholar_obj in scholars:
            # Get latest submission if exists
            latest_submission = None
            if hasattr(scholar_obj, 'submissions') and scholar_obj.submissions:
                latest_submission = scholar_obj.submissions[0]
            
            scholars_data.append({
                'id': scholar_obj.id,
                'user_id': user_obj.id,
                'name': user_obj.full_name,
                'email': user_obj.email,
                'department': scholar_obj.department if hasattr(scholar_obj, 'department') else user_obj.department,
                'enrollment_number': scholar_obj.enrollment_number,
                'status': scholar_obj.status,
                'latest_submission': {
                    'title': latest_submission.title if latest_submission else None,
                    'status': latest_submission.status if latest_submission else None,
                    'submitted_at': latest_submission.submitted_at.isoformat() if latest_submission and latest_submission.submitted_at else None
                } if latest_submission else None
            })
        
        print(f"📚 Returning {len(scholars_data)} scholars for guide {guide.id}")
        return jsonify(scholars_data), 200
        
    except Exception as e:
        print(f"❌ Error fetching scholars: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ✅ NEW ROUTE - Notification endpoint
@bp.route('/notifications', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['guide'])
def get_notifications():
    """Get guide notifications"""
    try:
        current_user_id = get_jwt_identity()
        
        # Get recent notifications
        notifications = Notification.query.filter_by(
            user_id=current_user_id
        ).order_by(Notification.created_at.desc()).limit(10).all()
        
        notifications_data = [{
            'id': n.id,
            'title': n.title,
            'message': n.message,
            'type': n.notification_type,
            'is_read': n.is_read,
            'created_at': n.created_at.isoformat() if n.created_at else None
        } for n in notifications]
        
        # Count unread notifications
        unread_count = Notification.query.filter_by(
            user_id=current_user_id,
            is_read=False
        ).count()
        
        return jsonify({
            'notifications': notifications_data,
            'unread_count': unread_count
        }), 200
        
    except Exception as e:
        print(f"❌ Error fetching notifications: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ✅ NEW ROUTE - Mark notification as read
@bp.route('/notifications/<int:notification_id>/read', methods=['PUT', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['guide'])
def mark_notification_read(notification_id):
    """Mark notification as read"""
    try:
        current_user_id = get_jwt_identity()
        
        notification = Notification.query.filter_by(
            id=notification_id,
            user_id=current_user_id
        ).first()
        
        if not notification:
            return jsonify({'error': 'Notification not found'}), 404
        
        notification.is_read = True
        db.session.commit()
        
        return jsonify({'message': 'Notification marked as read'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/meeting', methods=['POST', 'OPTIONS'])  # ✅ ADDED OPTIONS
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)  # ✅ ADDED THIS
@jwt_required()
@role_required(['guide'])
def schedule_meeting():
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['scholar_id', 'meeting_type', 'scheduled_date']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Create meeting
        meeting = Meeting(
            scholar_id=data['scholar_id'],
            meeting_type=data['meeting_type'],
            title=data.get('title', ''),
            scheduled_date=datetime.fromisoformat(data['scheduled_date']),
            location=data.get('location', ''),
            status='scheduled'
        )
        
        db.session.add(meeting)
        db.session.commit()
        
        return jsonify({
            'message': 'Meeting scheduled successfully',
            'meeting': meeting.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/progress-review', methods=['POST', 'OPTIONS'])  # ✅ ADDED OPTIONS
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)  # ✅ ADDED THIS
@jwt_required()
@role_required(['guide'])
def review_progress():
    try:
        data = request.get_json()
        
        report_id = data.get('report_id')
        if not report_id:
            return jsonify({'error': 'Report ID is required'}), 400
        
        report = ProgressReport.query.get(report_id)
        if not report:
            return jsonify({'error': 'Report not found'}), 404
        
        report.status = data.get('status', 'reviewed')
        report.feedback = data.get('feedback', '')
        
        db.session.commit()
        
        return jsonify({
            'message': 'Progress report reviewed successfully',
            'report': report.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/meetings', methods=['GET', 'OPTIONS'])  # ✅ NEW ROUTE
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['guide'])
def get_meetings():
    """Get all meetings for this guide"""
    try:
        user_id = get_jwt_identity()
        guide = Guide.query.filter_by(user_id=user_id).first()
        
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404
        
        # Get all meetings for scholars assigned to this guide
        meetings = db.session.query(Meeting).join(
            Scholar, Meeting.scholar_id == Scholar.id
        ).filter(Scholar.guide_id == guide.id).order_by(
            Meeting.scheduled_date.desc()
        ).all()
        
        meetings_data = []
        for meeting in meetings:
            scholar = Scholar.query.get(meeting.scholar_id)
            user = User.query.get(scholar.user_id) if scholar else None
            
            meetings_data.append({
                'id': meeting.id,
                'scholar_id': meeting.scholar_id,
                'scholar': {
                    'name': user.full_name if user else 'Unknown',
                    'user': {'name': user.full_name} if user else None
                } if scholar else None,
                'meeting_type': meeting.meeting_type,
                'title': meeting.title,
                'scheduled_date': meeting.scheduled_date.isoformat() if meeting.scheduled_date else None,
                'location': meeting.location,
                'status': meeting.status,
                'created_at': meeting.created_at.isoformat() if meeting.created_at else None
            })
        
        print(f"📅 Returning {len(meetings_data)} meetings for guide {guide.id}")
        return jsonify(meetings_data), 200
        
    except Exception as e:
        print(f"❌ Error fetching meetings: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/reviews', methods=['GET', 'OPTIONS'])  # ✅ NEW ROUTE - Get progress reports to review
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['guide'])
def get_reviews():
    """Get all progress reports submitted by guide's scholars"""
    try:
        user_id = get_jwt_identity()
        guide = Guide.query.filter_by(user_id=user_id).first()
        
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404
        
        # Get all progress reports from scholars assigned to this guide
        reports = db.session.query(ProgressReport).join(
            Scholar, ProgressReport.scholar_id == Scholar.id
        ).filter(Scholar.guide_id == guide.id).order_by(
            ProgressReport.submitted_at.desc()
        ).all()
        
        reports_data = []
        for report in reports:
            scholar = Scholar.query.get(report.scholar_id)
            user = User.query.get(scholar.user_id) if scholar else None
            
            reports_data.append({
                'id': report.id,
                'scholar_id': report.scholar_id,
                'scholar': {
                    'name': user.full_name if user else 'Unknown',
                    'user': {'name': user.full_name} if user else None
                } if scholar else None,
                'title': report.title if hasattr(report, 'title') else 'Progress Report',
                'description': report.description if hasattr(report, 'description') else None,
                'file_path': report.report_file if hasattr(report, 'report_file') else None,
                'status': report.status,
                'feedback': report.feedback,
                'submitted_at': report.submitted_at.isoformat() if report.submitted_at else None,
                'reviewed_at': report.reviewed_at.isoformat() if hasattr(report, 'reviewed_at') and report.reviewed_at else None,
                'created_at': report.created_at.isoformat() if report.created_at else None
            })
        
        print(f"📝 Returning {len(reports_data)} progress reports for guide {guide.id}")
        return jsonify(reports_data), 200
        
    except Exception as e:
        print(f"❌ Error fetching reviews: {str(e)}")
        return jsonify({'error': str(e)}), 500