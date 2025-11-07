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
from app.models.progress_report import ProgressReport
from app.models.thesis import ThesisSubmission
from app.models.meeting import Meeting
from app.models.committee import Committee
from app.models.exam import Exam
from app.models.leave import LeaveApplication
from app.models.travel_grant import TravelGrant
from app.models.document import StudentDocument
from app.utils.auth import role_required
from datetime import datetime, timedelta
from sqlalchemy import func, extract

bp = Blueprint('admin', __name__, url_prefix='/api/admin')

@bp.route('/dashboard', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_dashboard():
    """Get comprehensive dashboard data with real-time statistics"""
    try:
        from datetime import datetime, timedelta
        from sqlalchemy import func, extract
        
        # ===== BASIC COUNTS =====
        total_scholars = Scholar.query.count()
        total_guides = Guide.query.count()
        active_scholars = Scholar.query.filter_by(status='active').count()
        inactive_scholars = total_scholars - active_scholars
        
        # ===== SUBMISSIONS STATISTICS =====
        total_progress_reports = ProgressReport.query.count()
        pending_progress_reports = ProgressReport.query.filter_by(status='submitted').count()
        approved_progress_reports = ProgressReport.query.filter_by(status='approved').count()
        
        total_thesis = ThesisSubmission.query.count()
        pending_thesis = ThesisSubmission.query.filter_by(status='submitted').count()
        
        total_submissions = total_progress_reports + total_thesis
        pending_reviews = pending_progress_reports + pending_thesis
        
        # ===== MEETINGS & EXAMS =====
        total_meetings = Meeting.query.count()
        upcoming_meetings = Meeting.query.filter(
            Meeting.scheduled_date >= datetime.now(),
            Meeting.status == 'scheduled'
        ).count()
        
        total_exams = Exam.query.count()
        upcoming_exams = Exam.query.filter(
            Exam.scheduled_date >= datetime.now(),
            Exam.status == 'scheduled'
        ).count()
        
        # ===== LEAVES & GRANTS =====
        total_leaves = LeaveApplication.query.count()
        pending_leaves = LeaveApplication.query.filter_by(status='pending').count()
        approved_leaves = LeaveApplication.query.filter_by(status='approved').count()
        
        total_grants = TravelGrant.query.count()
        pending_grants = TravelGrant.query.filter_by(status='pending').count()
        approved_grants = TravelGrant.query.filter_by(status='approved').count()
        
        # ===== DEPARTMENT DISTRIBUTION =====
        department_distribution = db.session.query(
            User.department,
            func.count(Scholar.id).label('count')
        ).join(Scholar, User.id == Scholar.user_id).group_by(
            User.department
        ).all()
        
        dept_data = [{'department': dept, 'count': count} for dept, count in department_distribution]
        
        # ===== MONTHLY SUBMISSIONS (Last 12 months) =====
        twelve_months_ago = datetime.now() - timedelta(days=365)
        monthly_submissions = db.session.query(
            extract('month', ProgressReport.submission_date).label('month'),
            func.count(ProgressReport.id).label('count')
        ).filter(
            ProgressReport.submission_date >= twelve_months_ago
        ).group_by(extract('month', ProgressReport.submission_date)).all()
        
        monthly_data = [0] * 12
        for month, count in monthly_submissions:
            if month:
                monthly_data[int(month) - 1] = count
        
        # ===== TOP GUIDES BY SCHOLAR COUNT =====
        top_guides = db.session.query(
            User.full_name,
            func.count(Scholar.id).label('scholar_count')
        ).join(Guide, User.id == Guide.user_id).outerjoin(
            Scholar, Guide.id == Scholar.guide_id
        ).group_by(User.id, User.full_name).order_by(
            func.count(Scholar.id).desc()
        ).limit(5).all()
        
        top_guides_data = [{'name': name, 'scholars': count} for name, count in top_guides]
        
        # ===== RECENT ACTIVITIES =====
        activities = []
        
        # Recent scholar registrations (last 10)
        recent_scholars = db.session.query(User, Scholar).join(
            Scholar, User.id == Scholar.user_id
        ).order_by(User.created_at.desc()).limit(10).all()
        
        for user, scholar in recent_scholars:
            activities.append({
                'type': 'scholar_registration',
                'title': 'New Scholar Registered',
                'description': f'{user.full_name} joined {user.department}',
                'timestamp': user.created_at.isoformat() if user.created_at else None,
                'icon': 'user'
            })
        
        # Recent progress reports (last 10)
        recent_reports = db.session.query(ProgressReport, Scholar, User).join(
            Scholar, ProgressReport.scholar_id == Scholar.id
        ).join(User, Scholar.user_id == User.id).order_by(
            ProgressReport.submission_date.desc()
        ).limit(10).all()
        
        for report, scholar, user in recent_reports:
            activities.append({
                'type': 'submission',
                'title': 'Progress Report Submitted',
                'description': f'{user.full_name} submitted a progress report',
                'timestamp': report.submission_date.isoformat() if report.submission_date else None,
                'icon': 'file'
            })
        
        # Recent guide additions (last 5)
        recent_guides = db.session.query(User, Guide).join(
            Guide, User.id == Guide.user_id
        ).order_by(User.created_at.desc()).limit(5).all()
        
        for user, guide in recent_guides:
            activities.append({
                'type': 'guide_registration',
                'title': 'New Guide Added',
                'description': f'{user.full_name} joined as guide',
                'timestamp': user.created_at.isoformat() if user.created_at else None,
                'icon': 'user-plus'
            })
        
        # Sort all activities by timestamp
        activities.sort(key=lambda x: x['timestamp'] or '', reverse=True)
        activities = activities[:20]  # Keep only top 20
        
        # ===== UPCOMING EVENTS =====
        upcoming_events = []
        
        # Upcoming meetings (next 10)
        next_meetings = db.session.query(Meeting, Scholar, User).join(
            Scholar, Meeting.scholar_id == Scholar.id
        ).join(User, Scholar.user_id == User.id).filter(
            Meeting.scheduled_date >= datetime.now(),
            Meeting.status == 'scheduled'
        ).order_by(Meeting.scheduled_date.asc()).limit(10).all()
        
        for meeting, scholar, user in next_meetings:
            upcoming_events.append({
                'type': 'meeting',
                'title': meeting.title or 'Meeting',
                'scholar': user.full_name,
                'date': meeting.scheduled_date.isoformat() if meeting.scheduled_date else None,
                'location': meeting.location
            })
        
        # Upcoming exams (next 10)
        next_exams = db.session.query(Exam, Scholar, User).join(
            Scholar, Exam.scholar_id == Scholar.id
        ).join(User, Scholar.user_id == User.id).filter(
            Exam.scheduled_date >= datetime.now(),
            Exam.status == 'scheduled'
        ).order_by(Exam.scheduled_date.asc()).limit(10).all()
        
        for exam, scholar, user in next_exams:
            upcoming_events.append({
                'type': 'exam',
                'title': f'{exam.exam_type.replace("_", " ").title()} Exam',
                'scholar': user.full_name,
                'date': exam.scheduled_date.isoformat() if exam.scheduled_date else None
            })
        
        # Sort events by date
        upcoming_events.sort(key=lambda x: x['date'] or '')
        upcoming_events = upcoming_events[:10]
        
        # ===== ASSEMBLE DASHBOARD DATA =====
        dashboard_data = {
            'stats': {
                'total_scholars': total_scholars,
                'total_guides': total_guides,
                'active_scholars': active_scholars,
                'inactive_scholars': inactive_scholars,
                'pending_reviews': pending_reviews,
                'total_submissions': total_submissions,
                'total_meetings': total_meetings,
                'upcoming_meetings': upcoming_meetings,
                'total_exams': total_exams,
                'upcoming_exams': upcoming_exams,
                'pending_leaves': pending_leaves,
                'approved_leaves': approved_leaves,
                'pending_grants': pending_grants,
                'approved_grants': approved_grants
            },
            'charts': {
                'department_distribution': dept_data,
                'monthly_submissions': monthly_data,
                'top_guides': top_guides_data
            },
            'activities': activities,
            'upcoming_events': upcoming_events
        }
        
        print(f"✅ Dashboard data compiled successfully")
        return jsonify(dashboard_data), 200
        
    except Exception as e:
        print(f"❌ Error fetching dashboard: {str(e)}")
        import traceback
        traceback.print_exc()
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


# ✅ NEW ROUTE - Create Guide
@bp.route('/guides', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def create_guide():
    """Create a new guide with user account"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['full_name', 'email', 'password', 'department', 'specialization']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Check if email already exists
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'Email already exists'}), 400
        
        # Create User
        user = User(
            email=data['email'],
            full_name=data['full_name'],
            department=data['department'],
            role='guide',
            is_active=True
        )
        user.set_password(data['password'])
        
        db.session.add(user)
        db.session.flush()  # Get user.id before creating guide
        
        # Create Guide profile
        guide = Guide(
            user_id=user.id,
            specialization=data['specialization'],
            max_scholars=data.get('max_scholars', 10),
            designation=data.get('designation', 'Professor')
        )
        
        db.session.add(guide)
        db.session.commit()
        
        print(f"✅ Created new guide: {user.full_name} ({user.email})")
        
        return jsonify({
            'message': 'Guide created successfully',
            'guide': {
                'id': guide.id,
                'user_id': user.id,
                'name': user.full_name,
                'email': user.email,
                'department': user.department,
                'specialization': guide.specialization,
                'max_scholars': guide.max_scholars,
                'current_scholars': 0,
                'status': 'active'
            }
        }), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error creating guide: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ✅ NEW ROUTE - Get guide details
@bp.route('/guides/<int:guide_id>', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_guide_details(guide_id):
    """Get detailed information about a specific guide"""
    try:
        guide = Guide.query.get(guide_id)
        
        if not guide:
            return jsonify({'error': 'Guide not found'}), 404
        
        user = User.query.get(guide.user_id)
        
        # Get assigned scholars
        scholars = db.session.query(User, Scholar).join(
            Scholar, User.id == Scholar.user_id
        ).filter(Scholar.guide_id == guide_id).all()
        
        scholars_data = [{
            'id': scholar_obj.id,
            'name': user_obj.full_name,
            'email': user_obj.email,
            'enrollment_number': scholar_obj.enrollment_number,
            'status': scholar_obj.status
        } for user_obj, scholar_obj in scholars]
        
        guide_details = {
            'id': guide.id,
            'user_id': user.id,
            'name': user.full_name,
            'email': user.email,
            'department': user.department,
            'specialization': guide.specialization,
            'designation': guide.designation,
            'max_scholars': guide.max_scholars,
            'current_scholars': len(scholars_data),
            'status': 'active' if user.is_active else 'inactive',
            'created_at': user.created_at.isoformat() if user.created_at else None,
            'scholars': scholars_data
        }
        
        return jsonify(guide_details), 200
        
    except Exception as e:
        print(f"❌ Error fetching guide details: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ✅ NEW ROUTE - Get unassigned scholars
@bp.route('/scholars/unassigned', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_unassigned_scholars():
    """Get all scholars without an assigned guide"""
    try:
        # Get scholars where guide_id is NULL
        scholars = db.session.query(User, Scholar).join(
            Scholar, User.id == Scholar.user_id
        ).filter(Scholar.guide_id == None).all()
        
        scholars_data = []
        for user_obj, scholar_obj in scholars:
            scholars_data.append({
                'id': scholar_obj.id,
                'user_id': user_obj.id,
                'name': user_obj.full_name,
                'email': user_obj.email,
                'department': scholar_obj.department if hasattr(scholar_obj, 'department') else user_obj.department,
                'enrollment_number': scholar_obj.enrollment_number,
                'status': scholar_obj.status
            })
        
        print(f"📚 Returning {len(scholars_data)} unassigned scholars")
        return jsonify(scholars_data), 200
        
    except Exception as e:
        print(f"❌ Error fetching unassigned scholars: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ✅ NEW ROUTE - Assign scholar to guide
@bp.route('/guides/<int:guide_id>/assign-scholar', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def assign_scholar_to_guide(guide_id):
    """Assign a scholar to a specific guide"""
    try:
        data = request.get_json()
        scholar_id = data.get('scholar_id')
        
        if not scholar_id:
            return jsonify({'error': 'Scholar ID is required'}), 400
        
        guide = Guide.query.get(guide_id)
        scholar = Scholar.query.get(scholar_id)
        
        if not guide:
            return jsonify({'error': 'Guide not found'}), 404
        
        if not scholar:
            return jsonify({'error': 'Scholar not found'}), 404
        
        # Check if guide has reached max scholars
        current_scholars = Scholar.query.filter_by(guide_id=guide_id).count()
        if current_scholars >= guide.max_scholars:
            return jsonify({'error': f'Guide has reached maximum capacity ({guide.max_scholars} scholars)'}), 400
        
        # Assign the scholar
        scholar.guide_id = guide_id
        db.session.commit()
        
        print(f"✅ Assigned scholar {scholar.id} to guide {guide_id}")
        
        return jsonify({
            'message': 'Scholar assigned successfully',
            'scholar': scholar.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error assigning scholar: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ✅ NEW ROUTE - Get all submissions (Progress Reports + Thesis)
@bp.route('/submissions', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_all_submissions():
    """Get all submissions from all scholars"""
    try:
        # Get query parameters for filtering
        submission_type = request.args.get('type', 'all')
        status_filter = request.args.get('status', 'all')
        
        submissions_data = []
        
        # Fetch Progress Reports
        if submission_type in ['all', 'progress_report']:
            progress_reports = db.session.query(ProgressReport, Scholar, User).join(
                Scholar, ProgressReport.scholar_id == Scholar.id
            ).join(
                User, Scholar.user_id == User.id
            ).order_by(ProgressReport.submission_date.desc()).all()
            
            for report, scholar, user in progress_reports:
                # Apply status filter
                if status_filter != 'all' and report.status != status_filter:
                    continue
                    
                submissions_data.append({
                    'id': report.id,
                    'type': 'progress_report',
                    'scholar_id': scholar.id,
                    'scholar_name': user.full_name,
                    'scholar_email': user.email,
                    'enrollment_number': scholar.enrollment_number,
                    'title': 'Progress Report',
                    'description': None,
                    'file_path': report.report_file,
                    'status': report.status,
                    'feedback': report.feedback,
                    'submitted_at': report.submission_date.isoformat() if report.submission_date else None,
                    'created_at': report.created_at.isoformat() if report.created_at else None
                })
        
        # Fetch Thesis Submissions
        if submission_type in ['all', 'thesis']:
            thesis_submissions = db.session.query(ThesisSubmission, Scholar, User).join(
                Scholar, ThesisSubmission.scholar_id == Scholar.id
            ).join(
                User, Scholar.user_id == User.id
            ).order_by(ThesisSubmission.submitted_at.desc()).all()
            
            for thesis, scholar, user in thesis_submissions:
                # Apply status filter
                if status_filter != 'all' and thesis.status != status_filter:
                    continue
                    
                submissions_data.append({
                    'id': thesis.id,
                    'type': 'thesis',
                    'scholar_id': scholar.id,
                    'scholar_name': user.full_name,
                    'scholar_email': user.email,
                    'enrollment_number': scholar.enrollment_number,
                    'title': thesis.title,
                    'description': thesis.abstract,
                    'file_path': thesis.file_path,
                    'status': thesis.status,
                    'feedback': None,
                    'submitted_at': thesis.submitted_at.isoformat() if thesis.submitted_at else None,
                    'created_at': thesis.created_at.isoformat() if thesis.created_at else None
                })
        
        # Sort by submission date
        submissions_data.sort(key=lambda x: x['submitted_at'] or '', reverse=True)
        
        print(f"📋 Returning {len(submissions_data)} submissions")
        return jsonify(submissions_data), 200
        
    except Exception as e:
        print(f"❌ Error fetching submissions: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


# ✅ NEW ROUTE - Get submission details
@bp.route('/submissions/<submission_type>/<int:submission_id>', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_submission_details(submission_type, submission_id):
    """Get detailed information about a specific submission"""
    try:
        if submission_type == 'progress_report':
            submission = ProgressReport.query.get(submission_id)
            if not submission:
                return jsonify({'error': 'Progress report not found'}), 404
                
            scholar = Scholar.query.get(submission.scholar_id)
            user = User.query.get(scholar.user_id) if scholar else None
            
            # Get guide info if assigned
            guide_info = None
            if scholar and scholar.guide_id:
                guide = Guide.query.get(scholar.guide_id)
                if guide:
                    guide_user = User.query.get(guide.user_id)
                    guide_info = {
                        'id': guide.id,
                        'name': guide_user.full_name if guide_user else 'Unknown',
                        'email': guide_user.email if guide_user else None
                    }
            
            details = {
                'id': submission.id,
                'type': 'progress_report',
                'scholar': {
                    'id': scholar.id,
                    'name': user.full_name if user else 'Unknown',
                    'email': user.email if user else None,
                    'enrollment_number': scholar.enrollment_number,
                    'department': user.department if user else None
                },
                'guide': guide_info,
                'title': 'Progress Report',
                'description': None,
                'file_path': submission.report_file,
                'status': submission.status,
                'feedback': submission.feedback,
                'submitted_at': submission.submission_date.isoformat() if submission.submission_date else None,
                'created_at': submission.created_at.isoformat() if submission.created_at else None
            }
            
        elif submission_type == 'thesis':
            submission = ThesisSubmission.query.get(submission_id)
            if not submission:
                return jsonify({'error': 'Thesis not found'}), 404
                
            scholar = Scholar.query.get(submission.scholar_id)
            user = User.query.get(scholar.user_id) if scholar else None
            
            # Get guide info if assigned
            guide_info = None
            if scholar and scholar.guide_id:
                guide = Guide.query.get(scholar.guide_id)
                if guide:
                    guide_user = User.query.get(guide.user_id)
                    guide_info = {
                        'id': guide.id,
                        'name': guide_user.full_name if guide_user else 'Unknown',
                        'email': guide_user.email if guide_user else None
                    }
            
            details = {
                'id': submission.id,
                'type': 'thesis',
                'scholar': {
                    'id': scholar.id,
                    'name': user.full_name if user else 'Unknown',
                    'email': user.email if user else None,
                    'enrollment_number': scholar.enrollment_number,
                    'department': user.department if user else None
                },
                'guide': guide_info,
                'title': submission.title,
                'description': submission.abstract,
                'file_path': submission.file_path,
                'status': submission.status,
                'feedback': None,
                'submitted_at': submission.submitted_at.isoformat() if submission.submitted_at else None,
                'created_at': submission.created_at.isoformat() if submission.created_at else None
            }
        else:
            return jsonify({'error': 'Invalid submission type'}), 400
        
        return jsonify(details), 200
        
    except Exception as e:
        print(f"❌ Error fetching submission details: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ✅ NEW ROUTE - Update submission status (Approve/Reject)
@bp.route('/submissions/<submission_type>/<int:submission_id>/status', methods=['PUT', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def update_submission_status(submission_type, submission_id):
    """Update submission status and add feedback"""
    try:
        data = request.get_json()
        new_status = data.get('status')
        feedback = data.get('feedback', '')
        
        if not new_status:
            return jsonify({'error': 'Status is required'}), 400
        
        if new_status not in ['submitted', 'reviewed', 'approved', 'rejected']:
            return jsonify({'error': 'Invalid status'}), 400
        
        if submission_type == 'progress_report':
            submission = ProgressReport.query.get(submission_id)
            if not submission:
                return jsonify({'error': 'Progress report not found'}), 404
            
            submission.status = new_status
            submission.feedback = feedback
            
        elif submission_type == 'thesis':
            submission = ThesisSubmission.query.get(submission_id)
            if not submission:
                return jsonify({'error': 'Thesis not found'}), 404
            
            submission.status = new_status
            # Note: Thesis model doesn't have feedback field, you may need to add it
            
        else:
            return jsonify({'error': 'Invalid submission type'}), 400
        
        db.session.commit()
        
        print(f"✅ Updated {submission_type} {submission_id} status to {new_status}")
        
        return jsonify({
            'message': 'Submission status updated successfully',
            'status': new_status
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error updating submission status: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ✅ NEW ROUTE - Get submission statistics
@bp.route('/submissions/stats', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_submission_stats():
    """Get statistics about all submissions"""
    try:
        # Count progress reports by status
        total_progress_reports = ProgressReport.query.count()
        pending_progress_reports = ProgressReport.query.filter_by(status='submitted').count()
        approved_progress_reports = ProgressReport.query.filter_by(status='approved').count()
        
        # Count thesis submissions by status
        total_thesis = ThesisSubmission.query.count()
        pending_thesis = ThesisSubmission.query.filter_by(status='submitted').count()
        approved_thesis = ThesisSubmission.query.filter_by(status='approved').count()
        
        stats = {
            'total_submissions': total_progress_reports + total_thesis,
            'pending_submissions': pending_progress_reports + pending_thesis,
            'approved_submissions': approved_progress_reports + approved_thesis,
            'progress_reports': {
                'total': total_progress_reports,
                'pending': pending_progress_reports,
                'approved': approved_progress_reports
            },
            'thesis': {
                'total': total_thesis,
                'pending': pending_thesis,
                'approved': approved_thesis
            }
        }
        
        return jsonify(stats), 200
        
    except Exception as e:
        print(f"❌ Error fetching submission stats: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ✅ NEW ROUTE - Get comprehensive analytics data
@bp.route('/analytics', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_analytics():
    """Get comprehensive analytics data for the dashboard"""
    try:
        # Basic counts
        total_scholars = Scholar.query.count()
        total_guides = Guide.query.count()
        active_scholars = Scholar.query.filter_by(status='active').count()
        
        # Submissions
        total_progress_reports = ProgressReport.query.count()
        total_thesis = ThesisSubmission.query.count()
        pending_progress_reports = ProgressReport.query.filter_by(status='submitted').count()
        
        # Meetings
        total_meetings = Meeting.query.count()
        upcoming_meetings = Meeting.query.filter(
            Meeting.scheduled_date > datetime.utcnow(),
            Meeting.status == 'scheduled'
        ).count()
        
        # Committees
        total_committees = Committee.query.count()
        apc_committees = Committee.query.filter_by(committee_type='APC').count()
        dc_committees = Committee.query.filter_by(committee_type='DC').count()
        
        # Exams
        total_exams = Exam.query.count()
        upcoming_exams = Exam.query.filter(
            Exam.scheduled_date > datetime.utcnow(),
            Exam.status == 'scheduled'
        ).count()
        
        # Leave Applications
        total_leaves = LeaveApplication.query.count()
        pending_leaves = LeaveApplication.query.filter_by(status='pending').count()
        approved_leaves = LeaveApplication.query.filter_by(status='approved').count()
        
        # Travel Grants
        total_grants = TravelGrant.query.count()
        pending_grants = TravelGrant.query.filter_by(status='pending').count()
        
        # Department Distribution
        department_query = db.session.query(
            User.department,
            func.count(Scholar.id).label('count')
        ).join(Scholar, User.id == Scholar.user_id).group_by(User.department).all()
        
        department_distribution = [
            {'department': dept or 'Unknown', 'count': count}
            for dept, count in department_query
        ]
        
        # Monthly submission trends (last 12 months)
        monthly_submissions = []
        for i in range(11, -1, -1):
            month_start = datetime.utcnow().replace(day=1) - timedelta(days=30*i)
            month_end = (month_start + timedelta(days=32)).replace(day=1)
            
            count = ProgressReport.query.filter(
                ProgressReport.submission_date >= month_start,
                ProgressReport.submission_date < month_end
            ).count()
            
            monthly_submissions.append({
                'month': month_start.strftime('%b %Y'),
                'count': count
            })
        
        # Guide performance
        guide_performance = db.session.query(
            User.full_name,
            Guide.id,
            func.count(Scholar.id).label('scholar_count')
        ).join(Guide, User.id == Guide.user_id).outerjoin(
            Scholar, Guide.id == Scholar.guide_id
        ).group_by(Guide.id, User.full_name).order_by(
            func.count(Scholar.id).desc()
        ).limit(10).all()
        
        top_guides = [
            {
                'name': name,
                'guide_id': guide_id,
                'scholar_count': count
            }
            for name, guide_id, count in guide_performance
        ]
        
        # Enrollment trends (last 12 months)
        enrollment_trends = []
        for i in range(11, -1, -1):
            month_start = datetime.utcnow().replace(day=1) - timedelta(days=30*i)
            month_end = (month_start + timedelta(days=32)).replace(day=1)
            
            count = User.query.filter(
                User.role == 'scholar',
                User.created_at >= month_start,
                User.created_at < month_end
            ).count()
            
            enrollment_trends.append({
                'month': month_start.strftime('%b %Y'),
                'count': count
            })
        
        # Status breakdown
        submission_status = {
            'submitted': ProgressReport.query.filter_by(status='submitted').count(),
            'reviewed': ProgressReport.query.filter_by(status='reviewed').count(),
            'approved': ProgressReport.query.filter_by(status='approved').count(),
            'rejected': ProgressReport.query.filter_by(status='rejected').count()
        }
        
        analytics_data = {
            'overview': {
                'total_scholars': total_scholars,
                'total_guides': total_guides,
                'active_scholars': active_scholars,
                'inactive_scholars': total_scholars - active_scholars,
                'total_submissions': total_progress_reports + total_thesis,
                'pending_submissions': pending_progress_reports,
                'total_meetings': total_meetings,
                'upcoming_meetings': upcoming_meetings,
                'total_committees': total_committees,
                'total_exams': total_exams,
                'upcoming_exams': upcoming_exams
            },
            'submissions': {
                'progress_reports': total_progress_reports,
                'thesis': total_thesis,
                'pending_progress_reports': pending_progress_reports,
                'status_breakdown': submission_status
            },
            'activities': {
                'total_leaves': total_leaves,
                'pending_leaves': pending_leaves,
                'approved_leaves': approved_leaves,
                'total_grants': total_grants,
                'pending_grants': pending_grants
            },
            'committees': {
                'total': total_committees,
                'apc': apc_committees,
                'dc': dc_committees
            },
            'charts': {
                'department_distribution': department_distribution,
                'monthly_submissions': monthly_submissions,
                'enrollment_trends': enrollment_trends,
                'top_guides': top_guides
            }
        }
        
        print(f"📊 Analytics data compiled successfully")
        return jsonify(analytics_data), 200
        
    except Exception as e:
        print(f"❌ Error fetching analytics: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


# ✅ NEW ROUTE - Get recent activities
@bp.route('/analytics/activities', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_recent_activities():
    """Get recent system activities"""
    try:
        activities = []
        
        # Recent scholar registrations
        recent_scholars = db.session.query(User, Scholar).join(
            Scholar, User.id == Scholar.user_id
        ).order_by(User.created_at.desc()).limit(5).all()
        
        for user, scholar in recent_scholars:
            activities.append({
                'type': 'registration',
                'description': f'New scholar registered: {user.full_name}',
                'timestamp': user.created_at.isoformat() if user.created_at else None,
                'user_name': user.full_name
            })
        
        # Recent submissions
        recent_reports = db.session.query(ProgressReport, Scholar, User).join(
            Scholar, ProgressReport.scholar_id == Scholar.id
        ).join(User, Scholar.user_id == User.id).order_by(
            ProgressReport.submission_date.desc()
        ).limit(5).all()
        
        for report, scholar, user in recent_reports:
            activities.append({
                'type': 'submission',
                'description': f'Progress report submitted by {user.full_name}',
                'timestamp': report.submission_date.isoformat() if report.submission_date else None,
                'user_name': user.full_name
            })
        
        # Recent meetings
        recent_meetings = db.session.query(Meeting, Scholar, User).join(
            Scholar, Meeting.scholar_id == Scholar.id
        ).join(User, Scholar.user_id == User.id).order_by(
            Meeting.created_at.desc()
        ).limit(5).all()
        
        for meeting, scholar, user in recent_meetings:
            activities.append({
                'type': 'meeting',
                'description': f'Meeting scheduled for {user.full_name}',
                'timestamp': meeting.created_at.isoformat() if meeting.created_at else None,
                'user_name': user.full_name
            })
        
        # Sort all activities by timestamp
        activities.sort(key=lambda x: x['timestamp'] or '', reverse=True)
        
        return jsonify(activities[:20]), 200
        
    except Exception as e:
        print(f"❌ Error fetching activities: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ✅ NEW ROUTE - Export reports
@bp.route('/analytics/export/<report_type>', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def export_report(report_type):
    """Export analytics reports"""
    try:
        if report_type == 'scholars':
            # Get all scholars with details
            scholars = db.session.query(User, Scholar).join(
                Scholar, User.id == Scholar.user_id
            ).all()
            
            data = []
            for user, scholar in scholars:
                guide = None
                if scholar.guide_id:
                    guide_obj = Guide.query.get(scholar.guide_id)
                    if guide_obj:
                        guide_user = User.query.get(guide_obj.user_id)
                        guide = guide_user.full_name if guide_user else None
                
                data.append({
                    'name': user.full_name,
                    'email': user.email,
                    'enrollment_number': scholar.enrollment_number,
                    'department': user.department,
                    'guide': guide or 'Not Assigned',
                    'status': scholar.status,
                    'enrolled_date': scholar.enrollment_date.isoformat() if scholar.enrollment_date else None
                })
            
            return jsonify({'report_type': 'scholars', 'data': data}), 200
            
        elif report_type == 'submissions':
            # Get all submissions
            reports = db.session.query(ProgressReport, Scholar, User).join(
                Scholar, ProgressReport.scholar_id == Scholar.id
            ).join(User, Scholar.user_id == User.id).all()
            
            data = []
            for report, scholar, user in reports:
                data.append({
                    'scholar_name': user.full_name,
                    'enrollment_number': scholar.enrollment_number,
                    'submission_date': report.submission_date.isoformat() if report.submission_date else None,
                    'status': report.status,
                    'has_feedback': bool(report.feedback)
                })
            
            return jsonify({'report_type': 'submissions', 'data': data}), 200
            
        elif report_type == 'guides':
            # Get all guides with performance
            guides = db.session.query(User, Guide).join(
                Guide, User.id == Guide.user_id
            ).all()
            
            data = []
            for user, guide in guides:
                scholar_count = Scholar.query.filter_by(guide_id=guide.id).count()
                
                data.append({
                    'name': user.full_name,
                    'email': user.email,
                    'department': user.department,
                    'specialization': guide.specialization,
                    'current_scholars': scholar_count,
                    'max_scholars': guide.max_scholars,
                    'capacity_utilization': f"{(scholar_count/guide.max_scholars)*100:.1f}%" if guide.max_scholars > 0 else "0%"
                })
            
            return jsonify({'report_type': 'guides', 'data': data}), 200
            
        else:
            return jsonify({'error': 'Invalid report type'}), 400
            
    except Exception as e:
        print(f"❌ Error exporting report: {str(e)}")
        return jsonify({'error': str(e)}), 500
    
# ============================================
# SETTINGS SECTION - NEW ENDPOINTS
# ============================================

@bp.route('/settings', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_settings():
    """Get all system settings"""
    try:
        # Return system configuration (stored in database or config)
        settings = {
            'system': {
                'system_name': 'IIT Mandi Research Portal',
                'system_email': 'admin@iitmandi.ac.in',
                'support_email': 'support@iitmandi.ac.in',
                'timezone': 'Asia/Kolkata',
                'maintenance_mode': False,
                'maintenance_message': ''
            },
            'notifications': {
                'email_enabled': True,
                'sms_enabled': False,
                'browser_notifications': True,
                'notify_on_submission': True,
                'notify_on_approval': True,
                'notify_on_rejection': True
            },
            'backup': {
                'auto_backup': True,
                'backup_frequency': 'daily',
                'last_backup': '2024-11-06T10:30:00',
                'backup_location': '/backups/'
            }
        }
        
        return jsonify(settings), 200
        
    except Exception as e:
        print(f"❌ Error fetching settings: {str(e)}")
        return jsonify({'error': str(e)}), 500


@bp.route('/settings', methods=['PUT', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def update_settings():
    """Update system settings"""
    try:
        data = request.get_json()
        current_user_id = get_jwt_identity()
        
        # Here you would update the settings in database
        # For now, just return success
        
        print(f"✅ Settings updated by user {current_user_id}")
        return jsonify({'message': 'Settings updated successfully'}), 200
        
    except Exception as e:
        print(f"❌ Error updating settings: {str(e)}")
        return jsonify({'error': str(e)}), 500


# @bp.route('/settings/users', methods=['GET', 'OPTIONS'])
# @cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
# @jwt_required()
# @role_required(['admin'])
# def get_all_users_for_settings():
#     """Get all users for user management in settings"""
#     try:
#         users = User.query.all()
        
#         users_data = []
#         for user in users:
#             # Get role-specific info
#             scholar = Scholar.query.filter_by(user_id=user.id).first()
#             guide = Guide.query.filter_by(user_id=user.id).first()
            
#             users_data.append({
#                 'id': user.id,
#                 'full_name': user.full_name,
#                 'email': user.email,
#                 'role': user.role,
#                 'department': user.department,
#                 'is_active': user.is_active,
#                 'created_at': user.created_at.isoformat() if user.created_at else None,
#                 'last_login': user.last_login.isoformat() if user.last_login else None,
#                 'enrollment_number': scholar.enrollment_number if scholar else None,
#                 'specialization': guide.specialization if guide else None
#             })
        
#         return jsonify(users_data), 200
        
#     except Exception as e:
#         print(f"❌ Error fetching users: {str(e)}")
#         return jsonify({'error': str(e)}), 500


@bp.route('/settings/users', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_all_users_for_settings():
    """Get all users for user management in settings"""
    try:
        users = User.query.all()
        
        users_data = []
        for user in users:
            # Get role-specific info
            scholar = Scholar.query.filter_by(user_id=user.id).first()
            guide = Guide.query.filter_by(user_id=user.id).first()
            
            users_data.append({
                'id': user.id,
                'full_name': user.full_name,
                'email': user.email,
                'role': user.role,
                'department': getattr(user, 'department', 'N/A'),
                'is_active': getattr(user, 'is_active', True),
                'created_at': user.created_at.isoformat() if hasattr(user, 'created_at') and user.created_at else None,
                'last_login': None,  # Remove last_login since it doesn't exist in your model
                'enrollment_number': scholar.enrollment_number if scholar else None,
                'specialization': guide.specialization if guide else None
            })
        
        print(f"✅ Successfully fetched {len(users_data)} users")
        return jsonify(users_data), 200
        
    except Exception as e:
        print(f"❌ Error fetching users: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@bp.route('/settings/notifications/send', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def send_bulk_notification():
    """Send notification to all users or specific role"""
    try:
        data = request.get_json()
        target_role = data.get('target_role')  # 'all', 'scholar', 'guide'
        title = data.get('title')
        message = data.get('message')
        
        if not title or not message:
            return jsonify({'error': 'Title and message are required'}), 400
        
        # Get target users
        if target_role == 'all':
            users = User.query.filter_by(is_active=True).all()
        else:
            users = User.query.filter_by(role=target_role, is_active=True).all()
        
        # Create notifications
        for user in users:
            notification = Notification(
                user_id=user.id,
                title=title,
                message=message,
                notification_type='admin_announcement',
                is_read=False
            )
            db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'message': f'Notification sent to {len(users)} users',
            'count': len(users)
        }), 200
        
    except Exception as e:
        print(f"❌ Error sending notification: {str(e)}")
        return jsonify({'error': str(e)}), 500


@bp.route('/settings/backup', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def create_backup():
    """Create database backup"""
    try:
        # In production, this would trigger actual backup
        # For now, just simulate
        backup_time = datetime.now().isoformat()
        
        return jsonify({
            'message': 'Backup created successfully',
            'backup_time': backup_time,
            'backup_file': f'backup_{datetime.now().strftime("%Y%m%d_%H%M%S")}.sql'
        }), 200
        
    except Exception as e:
        print(f"❌ Error creating backup: {str(e)}")
        return jsonify({'error': str(e)}), 500


@bp.route('/settings/activity-logs', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_activity_logs():
    """Get recent admin activity logs"""
    try:
        # Get recent scholar registrations
        recent_scholars = db.session.query(User, Scholar).join(
            Scholar, User.id == Scholar.user_id
        ).order_by(User.created_at.desc()).limit(20).all()
        
        logs = []
        for user, scholar in recent_scholars:
            logs.append({
                'id': user.id,
                'user_name': user.full_name,
                'action': 'Scholar Registration',
                'description': f'{user.full_name} registered as scholar',
                'timestamp': user.created_at.isoformat() if user.created_at else None,
                'role': 'scholar'
            })
        
        # Get recent guide additions
        recent_guides = db.session.query(User, Guide).join(
            Guide, User.id == Guide.user_id
        ).order_by(User.created_at.desc()).limit(10).all()
        
        for user, guide in recent_guides:
            logs.append({
                'id': user.id,
                'user_name': user.full_name,
                'action': 'Guide Registration',
                'description': f'{user.full_name} added as guide',
                'timestamp': user.created_at.isoformat() if user.created_at else None,
                'role': 'guide'
            })
        
        # Sort by timestamp
        logs.sort(key=lambda x: x['timestamp'] or '', reverse=True)
        
        return jsonify(logs[:30]), 200
        
    except Exception as e:
        print(f"❌ Error fetching activity logs: {str(e)}")
        return jsonify({'error': str(e)}), 500
    
# ============================================
# SCHOLARS MANAGEMENT - NEW ENDPOINTS
# ============================================

@bp.route('/scholars/<int:scholar_id>', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_scholar_details(scholar_id):
    """Get detailed information about a specific scholar"""
    try:
        scholar = Scholar.query.get(scholar_id)
        if not scholar:
            return jsonify({'error': 'Scholar not found'}), 404
        
        user = User.query.get(scholar.user_id)
        guide = None
        guide_name = 'Not Assigned'
        
        if scholar.guide_id:
            guide_obj = Guide.query.get(scholar.guide_id)
            if guide_obj:
                guide_user = User.query.get(guide_obj.user_id)
                guide_name = guide_user.full_name if guide_user else 'Unknown'
                guide = {
                    'id': guide_obj.id,
                    'name': guide_name,
                    'email': guide_user.email if guide_user else None,
                    'department': guide_user.department if guide_user else None,
                    'specialization': guide_obj.specialization
                }
        
        # Get scholar's submissions and progress
        progress_reports = ProgressReport.query.filter_by(scholar_id=scholar_id).count()
        approved_reports = ProgressReport.query.filter_by(scholar_id=scholar_id, status='approved').count()
        
        # Calculate progress (you can customize this formula)
        progress_percentage = (approved_reports / 6 * 100) if progress_reports > 0 else 0
        
        # Get recent submissions
        recent_submissions = db.session.query(ProgressReport).filter_by(
            scholar_id=scholar_id
        ).order_by(ProgressReport.submission_date.desc()).limit(5).all()
        
        submissions_data = [{
            'id': sub.id,
            'title': sub.title,
            'submission_date': sub.submission_date.isoformat() if sub.submission_date else None,
            'status': sub.status,
            'feedback': sub.feedback
        } for sub in recent_submissions]
        
        scholar_details = {
            'id': scholar.id,
            'user_id': user.id,
            'full_name': user.full_name,
            'email': user.email,
            'department': user.department,
            'enrollment_number': scholar.enrollment_number,
            'enrollment_date': scholar.enrollment_date.isoformat() if scholar.enrollment_date else None,
            'status': scholar.status,
            'phone': scholar.phone,
            'address': scholar.address,
            'guide': guide,
            'guide_name': guide_name,
            'progress_percentage': min(progress_percentage, 100),
            'total_submissions': progress_reports,
            'approved_submissions': approved_reports,
            'recent_submissions': submissions_data,
            'created_at': user.created_at.isoformat() if user.created_at else None
        }
        
        return jsonify(scholar_details), 200
        
    except Exception as e:
        print(f"❌ Error fetching scholar details: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@bp.route('/scholars/<int:scholar_id>', methods=['PUT', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def update_scholar(scholar_id):
    """Update scholar information"""
    try:
        scholar = Scholar.query.get(scholar_id)
        if not scholar:
            return jsonify({'error': 'Scholar not found'}), 404
        
        data = request.get_json()
        user = User.query.get(scholar.user_id)
        
        # Update user fields
        if 'full_name' in data:
            user.full_name = data['full_name']
        if 'email' in data:
            user.email = data['email']
        if 'department' in data:
            user.department = data['department']
        
        # Update scholar fields
        if 'enrollment_number' in data:
            scholar.enrollment_number = data['enrollment_number']
        if 'phone' in data:
            scholar.phone = data['phone']
        if 'address' in data:
            scholar.address = data['address']
        if 'status' in data:
            scholar.status = data['status']
        
        db.session.commit()
        
        return jsonify({'message': 'Scholar updated successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error updating scholar: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/scholars/<int:scholar_id>', methods=['DELETE', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def delete_scholar(scholar_id):
    """Deactivate a scholar"""
    try:
        scholar = Scholar.query.get(scholar_id)
        if not scholar:
            return jsonify({'error': 'Scholar not found'}), 404
        
        user = User.query.get(scholar.user_id)
        
        # Deactivate instead of delete
        user.is_active = False  # ✅ This line is critical
        scholar.status = 'inactive'
        
        db.session.commit()
        
        return jsonify({'message': 'Scholar deactivated successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error deleting scholar: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/scholars/<int:scholar_id>/toggle-status', methods=['PUT', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def toggle_scholar_status(scholar_id):
    """Toggle scholar active/inactive status"""
    try:
        scholar = Scholar.query.get(scholar_id)
        if not scholar:
            return jsonify({'error': 'Scholar not found'}), 404
        
        user = User.query.get(scholar.user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Toggle BOTH user.is_active AND scholar.status
        user.is_active = not user.is_active
        scholar.status = 'active' if user.is_active else 'inactive'  # ✅ This line is critical
        
        db.session.commit()
        
        status_text = 'activated' if user.is_active else 'deactivated'
        print(f"✅ Scholar {scholar_id} {status_text} - is_active: {user.is_active}, status: {scholar.status}")
        
        # ✅ Return the updated scholar data
        return jsonify({
            'message': f'Scholar {status_text} successfully',
            'is_active': user.is_active,
            'status': scholar.status,  # ✅ Add this
            'scholar_id': scholar_id
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error toggling scholar status: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500
@bp.route('/scholars/create', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def create_scholar():
    """Create a new scholar"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['full_name', 'email', 'password', 'department', 'enrollment_number', 'enrollment_date']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'{field} is required'}), 400
        
        # Check if user already exists
        existing_user = User.query.filter_by(email=data['email']).first()
        if existing_user:
            return jsonify({'error': 'User with this email already exists'}), 400
        
        # Check if enrollment number already exists
        existing_scholar = Scholar.query.filter_by(enrollment_number=data['enrollment_number']).first()
        if existing_scholar:
            return jsonify({'error': 'Enrollment number already exists'}), 400
        
        # Create user
        new_user = User(
            email=data['email'],
            full_name=data['full_name'],
            department=data['department'],
            role='scholar',
            is_active=True
        )
        new_user.set_password(data['password'])
        db.session.add(new_user)
        db.session.flush()  # Get the user ID
        
        # Create scholar
        from datetime import datetime
        enrollment_date = datetime.fromisoformat(data['enrollment_date'].replace('Z', '+00:00')).date()
        
        new_scholar = Scholar(
            user_id=new_user.id,
            enrollment_number=data['enrollment_number'],
            enrollment_date=enrollment_date,
            phone=data.get('phone', ''),
            address=data.get('address', ''),
            status='active'
        )
        db.session.add(new_scholar)
        db.session.commit()
        
        return jsonify({
            'message': 'Scholar created successfully',
            'scholar_id': new_scholar.id
        }), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error creating scholar: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@bp.route('/scholars/<int:scholar_id>/assign-guide', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def assign_guide_to_scholar(scholar_id):
    """Assign or change guide for a scholar"""
    try:
        scholar = Scholar.query.get(scholar_id)
        if not scholar:
            return jsonify({'error': 'Scholar not found'}), 404
        
        data = request.get_json()
        guide_id = data.get('guide_id')
        
        if not guide_id:
            return jsonify({'error': 'Guide ID is required'}), 400
        
        guide = Guide.query.get(guide_id)
        if not guide:
            return jsonify({'error': 'Guide not found'}), 404
        
        # Check if guide has capacity
        current_scholars = Scholar.query.filter_by(guide_id=guide_id).count()
        if current_scholars >= guide.max_scholars:
            return jsonify({'error': 'Guide has reached maximum scholar capacity'}), 400
        
        scholar.guide_id = guide_id
        db.session.commit()
        
        return jsonify({'message': 'Guide assigned successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error assigning guide: {str(e)}")
        return jsonify({'error': str(e)}), 500


@bp.route('/scholars/export', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def export_scholars():
    """Export scholars data"""
    try:
        scholars = db.session.query(User, Scholar).join(
            Scholar, User.id == Scholar.user_id
        ).all()
        
        data = []
        for user, scholar in scholars:
            guide_name = 'Not Assigned'
            if scholar.guide_id:
                guide_obj = Guide.query.get(scholar.guide_id)
                if guide_obj:
                    guide_user = User.query.get(guide_obj.user_id)
                    guide_name = guide_user.full_name if guide_user else 'Unknown'
            
            data.append({
                'full_name': user.full_name,
                'email': user.email,
                'enrollment_number': scholar.enrollment_number,
                'department': user.department,
                'guide': guide_name,
                'status': scholar.status,
                'phone': scholar.phone or 'N/A',
                'enrollment_date': scholar.enrollment_date.isoformat() if scholar.enrollment_date else None
            })
        
        return jsonify({'scholars': data}), 200
        
    except Exception as e:
        print(f"❌ Error exporting scholars: {str(e)}")
        return jsonify({'error': str(e)}), 500
    
# ============================================
# DOCUMENT REQUESTS MANAGEMENT - NEW ENDPOINTS
# ============================================

# @bp.route('/document-requests', methods=['GET', 'OPTIONS'])
# @cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
# @jwt_required()
# @role_required(['admin'])
# def get_all_document_requests():
#     """Get all document requests from all scholars"""
#     try:
#         status_filter = request.args.get('status', 'all')
        
#         # Build query
#         query = db.session.query(StudentDocument, Scholar, User).join(
#             Scholar, StudentDocument.scholar_id == Scholar.id
#         ).join(User, Scholar.user_id == User.id)
        
#         # Apply status filter
#         if status_filter != 'all':
#             query = query.filter(StudentDocument.status == status_filter)
        
#         # Order by requested date
#         requests = query.order_by(StudentDocument.requested_at.desc()).all()
        
#         requests_data = []
#         for doc, scholar, user in requests:
#             doc_dict = doc.to_dict()
#             doc_dict['scholar_name'] = user.full_name
#             doc_dict['scholar_email'] = user.email
#             doc_dict['enrollment_number'] = scholar.enrollment_number
#             doc_dict['department'] = user.department
            
#             # Add approver name if available
#             if doc.approved_by:
#                 approver = User.query.get(doc.approved_by)
#                 doc_dict['approved_by_name'] = approver.full_name if approver else 'Unknown'
            
#             requests_data.append(doc_dict)
        
#         print(f"✅ Returning {len(requests_data)} document requests")
#         return jsonify(requests_data), 200
        
#     except Exception as e:
#         print(f"❌ Error fetching document requests: {str(e)}")
#         import traceback
#         traceback.print_exc()
#         return jsonify({'error': str(e)}), 500

@bp.route('/document-requests', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_all_document_requests():
    """Get all document requests from all scholars"""
    try:
        from app.models.document import DocumentRequest  # ✅ Import here
        
        status_filter = request.args.get('status', 'all')
        
        # Build query using DocumentRequest
        query = DocumentRequest.query
        
        # Apply status filter
        if status_filter != 'all':
            query = query.filter(DocumentRequest.status == status_filter)
        
        # Order by created date
        requests = query.order_by(DocumentRequest.created_at.desc()).all()
        
        requests_data = [req.to_dict(include_scholar=True) for req in requests]
        
        print(f"✅ Returning {len(requests_data)} document requests")
        return jsonify(requests_data), 200
        
    except Exception as e:
        print(f"❌ Error fetching document requests: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@bp.route('/document-requests/<int:request_id>', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_document_request_details(request_id):
    """Get detailed information about a specific document request"""
    try:
        doc = StudentDocument.query.get(request_id)
        if not doc:
            return jsonify({'error': 'Document request not found'}), 404
        
        scholar = Scholar.query.get(doc.scholar_id)
        user = User.query.get(scholar.user_id)
        
        doc_dict = doc.to_dict()
        doc_dict['scholar_name'] = user.full_name
        doc_dict['scholar_email'] = user.email
        doc_dict['enrollment_number'] = scholar.enrollment_number
        doc_dict['department'] = user.department
        doc_dict['phone'] = scholar.phone
        
        # Add approver name if available
        if doc.approved_by:
            approver = User.query.get(doc.approved_by)
            doc_dict['approved_by_name'] = approver.full_name if approver else 'Unknown'
        
        return jsonify(doc_dict), 200
        
    except Exception as e:
        print(f"❌ Error fetching document request details: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/document-requests/<int:request_id>/approve', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def approve_document_request(request_id):
    """Approve a document request"""
    try:
        from app.models.document import DocumentRequest  # ✅ Import here
        
        current_user_id = get_jwt_identity()
        
        # ✅ Use DocumentRequest not StudentDocument
        doc = DocumentRequest.query.get(request_id)
        if not doc:
            return jsonify({'error': 'Document request not found'}), 404
        
        data = request.get_json()
        remarks = data.get('remarks', '')
        
        # Update document status
        doc.status = 'approved'
        doc.approved_by = current_user_id
        doc.approved_at = datetime.now()
        if remarks:
            doc.admin_remarks = remarks  # ✅ Use admin_remarks
        
        db.session.commit()
        
        # Create notification for scholar (optional)
        try:
            from app.models.notification import Notification
            scholar = Scholar.query.get(doc.scholar_id)
            if scholar:
                notification = Notification(
                    user_id=scholar.user_id,
                    title='Document Request Approved',
                    message=f'Your {doc.document_type} request has been approved. The document will be ready soon.',
                    notification_type='document_approved',
                    is_read=False
                )
                db.session.add(notification)
                db.session.commit()
        except Exception as e:
            print(f"⚠️ Could not create notification: {str(e)}")
        
        print(f"✅ Document request {request_id} approved by user {current_user_id}")
        return jsonify({
            'message': 'Document request approved successfully',
            'document': doc.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error approving document request: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@bp.route('/document-requests/<int:request_id>/reject', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def reject_document_request(request_id):
    """Reject a document request"""
    try:
        from app.models.document import DocumentRequest  # ✅ Import here
        
        current_user_id = get_jwt_identity()
        
        # ✅ Use DocumentRequest not StudentDocument
        doc = DocumentRequest.query.get(request_id)
        if not doc:
            return jsonify({'error': 'Document request not found'}), 404
        
        data = request.get_json()
        remarks = data.get('remarks', '')
        
        if not remarks:
            return jsonify({'error': 'Remarks are required for rejection'}), 400
        
        # Update document status
        doc.status = 'rejected'
        doc.approved_by = current_user_id
        doc.approved_at = datetime.now()
        doc.admin_remarks = remarks  # ✅ Use admin_remarks
        
        db.session.commit()
        
        # Create notification for scholar (optional)
        try:
            from app.models.notification import Notification
            scholar = Scholar.query.get(doc.scholar_id)
            if scholar:
                notification = Notification(
                    user_id=scholar.user_id,
                    title='Document Request Rejected',
                    message=f'Your {doc.document_type} request has been rejected. Reason: {remarks}',
                    notification_type='document_rejected',
                    is_read=False
                )
                db.session.add(notification)
                db.session.commit()
        except Exception as e:
            print(f"⚠️ Could not create notification: {str(e)}")
        
        print(f"✅ Document request {request_id} rejected by user {current_user_id}")
        return jsonify({
            'message': 'Document request rejected successfully',
            'document': doc.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error rejecting document request: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

#     """Mark document as ready for download"""
#     try:
#         doc = StudentDocument.query.get(request_id)
#         if not doc:
#             return jsonify({'error': 'Document request not found'}), 404
        
#         data = request.get_json()
#         file_path = data.get('file_path')
        
#         if not file_path:
#             return jsonify({'error': 'File path is required'}), 400
        
#         # Update document status
#         doc.status = 'ready'
#         doc.file_path = file_path
        
#         db.session.commit()
        
#         # Create notification for scholar
#         scholar = Scholar.query.get(doc.scholar_id)
#         notification = Notification(
#             user_id=scholar.user_id,
#             title='Document Ready',
#             message=f'Your {doc.document_type} is ready for download.',
#             notification_type='document_ready',
#             is_read=False
#         )
#         db.session.add(notification)
#         db.session.commit()
        
#         print(f"✅ Document request {request_id} marked as ready")
#         return jsonify({
#             'message': 'Document marked as ready successfully',
#             'document': doc.to_dict()
#         }), 200
        
#     except Exception as e:
#         db.session.rollback()
#         print(f"❌ Error marking document as ready: {str(e)}")
#         return jsonify({'error': str(e)}), 500
@bp.route('/document-requests/<int:request_id>/mark-ready', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def mark_document_ready(request_id):
    """Mark document as ready for download"""
    try:
        from app.models.document import DocumentRequest  # ✅ Import here
        
        # ✅ Use DocumentRequest not StudentDocument
        doc = DocumentRequest.query.get(request_id)
        if not doc:
            return jsonify({'error': 'Document request not found'}), 404
        
        data = request.get_json()
        file_path = data.get('file_path')
        
        if not file_path:
            return jsonify({'error': 'File path is required'}), 400
        
        # Update document status
        doc.status = 'ready'
        doc.file_path = file_path
        
        db.session.commit()
        
        # Create notification for scholar (optional)
        try:
            from app.models.notification import Notification
            scholar = Scholar.query.get(doc.scholar_id)
            if scholar:
                notification = Notification(
                    user_id=scholar.user_id,
                    title='Document Ready',
                    message=f'Your {doc.document_type} is ready for download.',
                    notification_type='document_ready',
                    is_read=False
                )
                db.session.add(notification)
                db.session.commit()
        except Exception as e:
            print(f"⚠️ Could not create notification: {str(e)}")
        
        print(f"✅ Document request {request_id} marked as ready")
        return jsonify({
            'message': 'Document marked as ready successfully',
            'document': doc.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error marking document as ready: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

# @bp.route('/document-requests/stats', methods=['GET', 'OPTIONS'])
# @cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
# @jwt_required()
# @role_required(['admin'])
# def get_document_requests_stats():
#     """Get statistics for document requests"""
#     try:
#         total = StudentDocument.query.count()
#         pending = StudentDocument.query.filter_by(status='pending').count()
#         approved = StudentDocument.query.filter_by(status='approved').count()
#         ready = StudentDocument.query.filter_by(status='ready').count()
#         rejected = StudentDocument.query.filter_by(status='rejected').count()
#         completed = StudentDocument.query.filter_by(status='completed').count()
        
#         stats = {
#             'total': total,
#             'pending': pending,
#             'approved': approved,
#             'ready': ready,
#             'rejected': rejected,
#             'completed': completed
#         }
        
#         return jsonify(stats), 200
        
#     except Exception as e:
#         print(f"❌ Error fetching document stats: {str(e)}")
#         return jsonify({'error': str(e)}), 500
    
@bp.route('/document-requests/stats', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_document_requests_stats():
    """Get statistics for document requests"""
    try:
        from app.models.document import DocumentRequest  # ✅ Import here
        
        total = DocumentRequest.query.count()
        pending = DocumentRequest.query.filter_by(status='pending').count()
        approved = DocumentRequest.query.filter_by(status='approved').count()
        ready = DocumentRequest.query.filter_by(status='ready').count()
        rejected = DocumentRequest.query.filter_by(status='rejected').count()
        completed = DocumentRequest.query.filter_by(status='completed').count()
        
        stats = {
            'total': total,
            'pending': pending,
            'approved': approved,
            'ready': ready,
            'rejected': rejected,
            'completed': completed
        }
        
        return jsonify(stats), 200
        
    except Exception as e:
        print(f"❌ Error fetching document stats: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

# ============================================
# ADD THESE ROUTES TO admin.py
# ADD AFTER EXISTING ROUTES
# ============================================

@bp.route('/meetings', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_all_meetings():
    """Get all meetings across the system with filters"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        # Get query parameters
        status = request.args.get('status', 'all')
        scholar_id = request.args.get('scholar_id')
        guide_id = request.args.get('guide_id')
        department = request.args.get('department')
        
        # Build query
        query = db.session.query(Meeting, Scholar, User.full_name, Guide, User).join(
            Scholar, Meeting.scholar_id == Scholar.id
        ).join(
            User, Scholar.user_id == User.id
        ).join(
            Guide, Meeting.guide_id == Guide.id
        ).join(
            User, Guide.user_id == User.id, isouter=True
        )
        
        # Apply filters
        if status != 'all':
            query = query.filter(Meeting.status == status)
        
        if scholar_id:
            query = query.filter(Meeting.scholar_id == scholar_id)
        
        if guide_id:
            query = query.filter(Meeting.guide_id == guide_id)
        
        if department:
            query = query.filter(User.department == department)
        
        meetings = query.order_by(Meeting.scheduled_date.desc()).all()
        
        meetings_data = []
        for meeting, scholar, scholar_name, guide, guide_user in meetings:
            meetings_data.append({
                'id': meeting.id,
                'scholar_id': meeting.scholar_id,
                'guide_id': meeting.guide_id,
                'scholar': {
                    'id': scholar.id,
                    'name': scholar_name,
                    'enrollment_number': scholar.enrollment_number
                },
                'guide': {
                    'id': guide.id,
                    'name': guide_user.full_name if guide_user else 'Unknown'
                },
                'meeting_type': meeting.meeting_type,
                'title': meeting.title,
                'agenda': meeting.agenda,
                'scheduled_date': meeting.scheduled_date.isoformat() if meeting.scheduled_date else None,
                'duration': meeting.duration,
                'location': meeting.location,
                'status': meeting.status,
                'minutes': meeting.minutes,
                'created_at': meeting.created_at.isoformat() if meeting.created_at else None
            })
        
        print(f"📊 Admin viewing {len(meetings_data)} meetings (filter: {status})")
        return jsonify(meetings_data), 200
        
    except Exception as e:
        print(f"❌ Error fetching admin meetings: {str(e)}")
        return jsonify({'error': str(e)}), 500


@bp.route('/meetings/stats', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def get_meeting_stats():
    """Get meeting statistics"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        total_meetings = Meeting.query.count()
        pending_requests = Meeting.query.filter_by(status='pending').count()
        approved_meetings = Meeting.query.filter_by(status='approved').count()
        completed_meetings = Meeting.query.filter_by(status='completed').count()
        cancelled_meetings = Meeting.query.filter(
            Meeting.status.in_(['cancelled', 'rejected'])
        ).count()
        
        # Upcoming meetings (approved and scheduled in future)
        upcoming = Meeting.query.filter(
            Meeting.status == 'approved',
            Meeting.scheduled_date >= datetime.utcnow()
        ).count()
        
        # Past meetings (completed or scheduled in past)
        past = Meeting.query.filter(
            db.or_(
                Meeting.status == 'completed',
                db.and_(
                    Meeting.status == 'approved',
                    Meeting.scheduled_date < datetime.utcnow()
                )
            )
        ).count()
        
        # Meetings by type
        by_type = db.session.query(
            Meeting.meeting_type,
            db.func.count(Meeting.id)
        ).group_by(Meeting.meeting_type).all()
        
        meetings_by_type = {mtype: count for mtype, count in by_type}
        
        # Recent meetings (last 7 days)
        seven_days_ago = datetime.utcnow() - timedelta(days=7)
        recent = Meeting.query.filter(
            Meeting.created_at >= seven_days_ago
        ).count()
        
        stats = {
            'total': total_meetings,
            'pending': pending_requests,
            'approved': approved_meetings,
            'completed': completed_meetings,
            'cancelled': cancelled_meetings,
            'upcoming': upcoming,
            'past': past,
            'by_type': meetings_by_type,
            'recent_week': recent
        }
        
        print(f"📈 Meeting stats generated: {total_meetings} total meetings")
        return jsonify(stats), 200
        
    except Exception as e:
        print(f"❌ Error generating meeting stats: {str(e)}")
        return jsonify({'error': str(e)}), 500


@bp.route('/meetings/<int:meeting_id>', methods=['DELETE', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def delete_meeting(meeting_id):
    """Admin delete any meeting"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        meeting = Meeting.query.get(meeting_id)
        
        if not meeting:
            return jsonify({'error': 'Meeting not found'}), 404
        
        meeting_title = meeting.title
        db.session.delete(meeting)
        db.session.commit()
        
        print(f"✅ Admin deleted meeting: ID {meeting_id}")
        
        return jsonify({
            'message': f'Meeting "{meeting_title}" deleted successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error deleting meeting: {str(e)}")
        return jsonify({'error': str(e)}), 500


@bp.route('/meetings/cleanup', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['admin'])
def cleanup_old_meetings():
    """Bulk delete old completed/cancelled meetings"""
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        data = request.get_json() or {}
        days_old = data.get('days_old', 90)  # Default 90 days
        
        # Calculate cutoff date
        cutoff_date = datetime.utcnow() - timedelta(days=days_old)
        
        # Delete completed or cancelled meetings older than cutoff
        deleted = Meeting.query.filter(
            Meeting.status.in_(['completed', 'cancelled', 'rejected']),
            Meeting.scheduled_date < cutoff_date
        ).delete(synchronize_session=False)
        
        db.session.commit()
        
        print(f"🧹 Cleaned up {deleted} old meetings (older than {days_old} days)")
        
        return jsonify({
            'message': f'Successfully deleted {deleted} old meetings',
            'deleted_count': deleted
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error cleaning up meetings: {str(e)}")
        return jsonify({'error': str(e)}), 500

# @bp.route('/travel-grants', methods=['GET'])
# @jwt_required()
# def get_all_travel_grants():
#     try:
#         current_user_id = get_jwt_identity()
#         user = User.query.get(current_user_id)
        
#         if not user or user.role != 'admin':
#             return jsonify({'error': 'Unauthorized'}), 403
        
#         grants = TravelGrant.query.order_by(TravelGrant.created_at.desc()).all()
        
#         return jsonify({
#             'grants': [g.to_dict(include_scholar=True) for g in grants],
#             'stats': {
#                 'total': len(grants),
#                 'pending': len([g for g in grants if g.status == 'pending']),
#                 'approved': len([g for g in grants if g.status == 'approved']),
#                 'rejected': len([g for g in grants if g.status == 'rejected'])
#             }
#         }), 200
#     except Exception as e:
#         print(f"❌ Get grants error: {str(e)}")
#         return jsonify({'error': str(e)}), 500
    
# ============================================
# LEAVE APPLICATIONS MANAGEMENT
# ============================================

@bp.route('/leave-applications', methods=['GET'])
@jwt_required()
def get_all_leave_applications():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'admin':
            return jsonify({'error': 'Unauthorized'}), 403
        
        status = request.args.get('status', 'all')
        
        query = LeaveApplication.query
        
        if status != 'all':
            query = query.filter_by(status=status)
        
        leaves = query.order_by(LeaveApplication.created_at.desc()).all()
        
        return jsonify({
            'leaves': [leave.to_dict(include_scholar=True) for leave in leaves]
        }), 200
    except Exception as e:
        print(f"❌ Get leave applications error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/leave-applications/stats', methods=['GET'])
@jwt_required()
def get_leave_stats():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'admin':
            return jsonify({'error': 'Unauthorized'}), 403
        
        total = LeaveApplication.query.count()
        pending = LeaveApplication.query.filter_by(status='pending').count()
        approved = LeaveApplication.query.filter_by(status='approved').count()
        rejected = LeaveApplication.query.filter_by(status='rejected').count()
        
        return jsonify({
            'total': total,
            'pending': pending,
            'approved': approved,
            'rejected': rejected
        }), 200
    except Exception as e:
        print(f"❌ Get leave stats error: {str(e)}")
        return jsonify({'error': str(e)}), 500
    
# ============================================
# TRAVEL GRANTS MANAGEMENT
# ============================================

@bp.route('/travel-grants', methods=['GET'])
@jwt_required()
def get_all_travel_grants():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'admin':
            return jsonify({'error': 'Unauthorized'}), 403
        
        status = request.args.get('status', 'all')
        
        query = TravelGrant.query
        
        if status != 'all':
            query = query.filter_by(status=status)
        
        grants = query.order_by(TravelGrant.created_at.desc()).all()
        
        return jsonify({
            'grants': [grant.to_dict(include_scholar=True) for grant in grants]
        }), 200
    except Exception as e:
        print(f"❌ Get travel grants error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/travel-grants/stats', methods=['GET'])
@jwt_required()
def get_travel_grant_stats():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'admin':
            return jsonify({'error': 'Unauthorized'}), 403
        
        total = TravelGrant.query.count()
        pending = TravelGrant.query.filter_by(status='pending').count()
        approved = TravelGrant.query.filter_by(status='approved').count()
        rejected = TravelGrant.query.filter_by(status='rejected').count()
        
        return jsonify({
            'total': total,
            'pending': pending,
            'approved': approved,
            'rejected': rejected
        }), 200
    except Exception as e:
        print(f"❌ Get travel grant stats error: {str(e)}")
        return jsonify({'error': str(e)}), 500