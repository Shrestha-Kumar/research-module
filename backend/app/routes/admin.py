from flask import Blueprint, request, jsonify
from flask_cors import cross_origin  # ✅ ADDED THIS IMPORT
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.scholar import Scholar
from app.models.guide import Guide
from app.models.committee import Committee
from app.models.meeting import Meeting
from app.models.exam import Exam
from app.models.notification import Notification  # ✅ ADDED THIS IMPORT
from app.utils.auth import role_required
from datetime import datetime

bp = Blueprint('admin', __name__, url_prefix='/api/admin')

@bp.route('/dashboard', methods=['GET', 'OPTIONS'])  # ✅ ADDED OPTIONS
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)  # ✅ ADDED THIS
@jwt_required()
@role_required(['admin'])
def get_dashboard():
    try:
        total_scholars = Scholar.query.count()
        total_guides = Guide.query.count()
        active_scholars = Scholar.query.filter_by(status='active').count()
        
        return jsonify({
            'stats': {
                'total_scholars': total_scholars,
                'total_guides': total_guides,
                'active_scholars': active_scholars
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/scholars', methods=['GET', 'OPTIONS'])  # ✅ ADDED OPTIONS
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)  # ✅ ADDED THIS
@jwt_required()
@role_required(['admin'])
def get_scholars():
    """Get all scholars - CORS FIXED"""
    try:
        # Get all scholars with their user data
        scholars = db.session.query(User, Scholar).join(
            Scholar, User.id == Scholar.user_id
        ).all()
        
        scholars_data = []
        for user_obj, scholar_obj in scholars:
            scholars_data.append({
                'id': scholar_obj.id,
                'user_id': user_obj.id,
                'name': user_obj.full_name,
                'email': user_obj.email,
                'department': scholar_obj.department if hasattr(scholar_obj, 'department') else user_obj.department,
                'enrollment_number': scholar_obj.enrollment_number,
                'guide_id': scholar_obj.guide_id,
                'status': scholar_obj.status,
                'created_at': user_obj.created_at.isoformat() if user_obj.created_at else None
            })
        
        print(f"📚 Returning {len(scholars_data)} scholars")
        return jsonify(scholars_data), 200
        
    except Exception as e:
        print(f"❌ Error fetching scholars: {str(e)}")
        return jsonify({'error': str(e)}), 500


@bp.route('/guides', methods=['GET', 'OPTIONS'])  # ✅ ADDED OPTIONS
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)  # ✅ ADDED THIS
@jwt_required()
@role_required(['admin'])
def get_guides():
    """Get all guides - CORS FIXED"""
    try:
        # Get all guides with their user data
        guides = db.session.query(User, Guide).join(
            Guide, User.id == Guide.user_id
        ).all()
        
        guides_data = []
        for user_obj, guide_obj in guides:
            # Count assigned scholars
            scholar_count = Scholar.query.filter_by(guide_id=guide_obj.id).count()
            
            guides_data.append({
                'id': guide_obj.id,
                'user_id': user_obj.id,
                'name': user_obj.full_name,
                'email': user_obj.email,
                'department': user_obj.department,
                'specialization': guide_obj.specialization,
                'max_scholars': guide_obj.max_scholars,
                'current_scholars': scholar_count,
                'status': 'active' if user_obj.is_active else 'inactive',
                'created_at': user_obj.created_at.isoformat() if user_obj.created_at else None
            })
        
        print(f"👨‍🏫 Returning {len(guides_data)} guides")
        return jsonify(guides_data), 200
        
    except Exception as e:
        print(f"❌ Error fetching guides: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ✅ NEW ROUTE - Notification endpoint
@bp.route('/notifications', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_notifications():
    """Get admin notifications"""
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
@role_required(['admin'])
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


@bp.route('/assign-guide', methods=['POST', 'OPTIONS'])  # ✅ ADDED OPTIONS
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)  # ✅ ADDED THIS
@jwt_required()
@role_required(['admin'])
def assign_guide():
    try:
        data = request.get_json()
        
        scholar_id = data.get('scholar_id')
        guide_id = data.get('guide_id')
        
        if not scholar_id or not guide_id:
            return jsonify({'error': 'Scholar ID and Guide ID are required'}), 400
        
        scholar = Scholar.query.get(scholar_id)
        guide = Guide.query.get(guide_id)
        
        if not scholar or not guide:
            return jsonify({'error': 'Scholar or Guide not found'}), 404
        
        scholar.guide_id = guide_id
        db.session.commit()
        
        return jsonify({
            'message': 'Guide assigned successfully',
            'scholar': scholar.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/assign-ta-supervisor', methods=['POST', 'OPTIONS'])  # ✅ ADDED OPTIONS
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)  # ✅ ADDED THIS
@jwt_required()
@role_required(['admin'])
def assign_ta_supervisor():
    try:
        data = request.get_json()
        
        scholar_id = data.get('scholar_id')
        supervisor_id = data.get('supervisor_id')
        
        if not scholar_id or not supervisor_id:
            return jsonify({'error': 'Scholar ID and Supervisor ID are required'}), 400
        
        scholar = Scholar.query.get(scholar_id)
        if not scholar:
            return jsonify({'error': 'Scholar not found'}), 404
        
        scholar.ta_supervisor_id = supervisor_id
        db.session.commit()
        
        return jsonify({
            'message': 'TA Supervisor assigned successfully',
            'scholar': scholar.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/create-committee', methods=['POST', 'OPTIONS'])  # ✅ ADDED OPTIONS
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)  # ✅ ADDED THIS
@jwt_required()
@role_required(['admin'])
def create_committee():
    try:
        data = request.get_json()
        
        required_fields = ['scholar_id', 'committee_type', 'members']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        committee = Committee(
            scholar_id=data['scholar_id'],
            committee_type=data['committee_type'],
            members=data['members']
        )
        
        db.session.add(committee)
        db.session.commit()
        
        return jsonify({
            'message': 'Committee created successfully',
            'committee': committee.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/schedule-exam', methods=['POST', 'OPTIONS'])  # ✅ ADDED OPTIONS
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)  # ✅ ADDED THIS
@jwt_required()
@role_required(['admin'])
def schedule_exam():
    try:
        data = request.get_json()
        
        required_fields = ['scholar_id', 'exam_type', 'scheduled_date']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        exam = Exam(
            scholar_id=data['scholar_id'],
            exam_type=data['exam_type'],
            scheduled_date=datetime.fromisoformat(data['scheduled_date']),
            status='scheduled'
        )
        
        db.session.add(exam)
        db.session.commit()
        
        return jsonify({
            'message': 'Exam scheduled successfully',
            'exam': exam.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/schedule-dc-meeting', methods=['POST', 'OPTIONS'])  # ✅ ADDED OPTIONS
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)  # ✅ ADDED THIS
@jwt_required()
@role_required(['admin'])
def schedule_dc_meeting():
    try:
        data = request.get_json()
        
        required_fields = ['scholar_id', 'scheduled_date']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        meeting = Meeting(
            scholar_id=data['scholar_id'],
            meeting_type='dc_meeting',
            title=data.get('title', 'DC Meeting'),
            scheduled_date=datetime.fromisoformat(data['scheduled_date']),
            location=data.get('location', ''),
            status='scheduled'
        )
        
        db.session.add(meeting)
        db.session.commit()
        
        return jsonify({
            'message': 'DC Meeting scheduled successfully',
            'meeting': meeting.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/users', methods=['GET', 'OPTIONS'])  # ✅ ADDED OPTIONS
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)  # ✅ ADDED THIS
@jwt_required()
@role_required(['admin'])
def get_users():
    try:
        role = request.args.get('role')
        query = User.query
        
        if role:
            query = query.filter_by(role=role)
        
        users = query.all()
        
        return jsonify({
            'users': [u.to_dict() for u in users]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/user', methods=['POST', 'OPTIONS'])  # ✅ ADDED OPTIONS
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)  # ✅ ADDED THIS
@jwt_required()
@role_required(['admin'])
def create_user():
    try:
        data = request.get_json()
        
        # Reuse registration logic
        from app.routes.auth import register
        return register()
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500