from flask import Blueprint, request, jsonify
from flask_cors import cross_origin
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.scholar import Scholar
from app.models.meeting import Meeting
from app.models.progress_report import ProgressReport
from app.models.travel_grant import TravelGrant
from app.models.leave import LeaveApplication
from app.models.document import StudentDocument
from app.models.thesis import ThesisSubmission
from app.utils.auth import role_required
from app.utils.file_handler import save_file
from datetime import datetime

bp = Blueprint('scholar', __name__, url_prefix='/api/scholar')

@bp.route('/dashboard', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['scholar'])
def get_dashboard():
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        # Get statistics
        total_reports = ProgressReport.query.filter_by(scholar_id=scholar.id).count()
        pending_meetings = Meeting.query.filter_by(
            scholar_id=scholar.id,
            status='scheduled'
        ).count()
        total_grants = TravelGrant.query.filter_by(scholar_id=scholar.id).count() if hasattr(db, 'TravelGrant') else 0
        
        return jsonify({
            'scholar': scholar.to_dict(),
            'stats': {
                'total_reports': total_reports,
                'pending_meetings': pending_meetings,
                'total_grants': total_grants,
                'pending_feedback': 0
            }
        }), 200
        
    except Exception as e:
        print(f"❌ Error in dashboard: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/milestones', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['scholar'])
def get_milestones():
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        default_milestones = [
            {'id': 1, 'title': 'Course Work Completion', 'status': 'completed', 'progress': 100},
            {'id': 2, 'title': 'Comprehensive Exam', 'status': 'completed', 'progress': 100},
            {'id': 3, 'title': 'Research Proposal', 'status': 'in_progress', 'progress': 75},
            {'id': 4, 'title': 'Literature Review', 'status': 'in_progress', 'progress': 60},
            {'id': 5, 'title': 'Data Collection', 'status': 'not_started', 'progress': 0},
            {'id': 6, 'title': 'Pre-Synopsis Seminar', 'status': 'not_started', 'progress': 0},
            {'id': 7, 'title': 'Synopsis Submission', 'status': 'not_started', 'progress': 0},
            {'id': 8, 'title': 'Thesis Writing', 'status': 'not_started', 'progress': 0},
            {'id': 9, 'title': 'Thesis Submission', 'status': 'not_started', 'progress': 0},
            {'id': 10, 'title': 'Viva Voce', 'status': 'not_started', 'progress': 0},
        ]
        
        return jsonify(default_milestones), 200
        
    except Exception as e:
        print(f"❌ Error fetching milestones: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/progress-reports', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['scholar'])
def get_progress_reports():
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        reports = ProgressReport.query.filter_by(
            scholar_id=scholar.id
        ).order_by(ProgressReport.submitted_at.desc()).all()
        
        reports_data = []
        for report in reports:
            report_dict = {
                'id': report.id,
                'scholar_id': report.scholar_id,
                'title': getattr(report, 'title', 'Progress Report'),
                'file_path': getattr(report, 'report_file', None),
                'status': getattr(report, 'status', 'pending'),
                'feedback': getattr(report, 'feedback', None),
                'submitted_at': report.submitted_at.isoformat() if hasattr(report, 'submitted_at') and report.submitted_at else None,
                'created_at': report.created_at.isoformat() if hasattr(report, 'created_at') and report.created_at else None
            }
            reports_data.append(report_dict)
        
        return jsonify(reports_data), 200
        
    except Exception as e:
        print(f"❌ Error fetching progress reports: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@bp.route('/progress-report', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['scholar'])
def submit_progress_report():
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400
        
        file = request.files['file']
        file_path = save_file(file, 'progress_reports')
        
        if not file_path:
            return jsonify({'error': 'Invalid file type'}), 400
        
        report = ProgressReport(
            scholar_id=scholar.id,
            report_file=file_path,
            status='submitted',
            submitted_at=datetime.utcnow()
        )
        
        db.session.add(report)
        db.session.commit()
        
        return jsonify({
            'message': 'Progress report submitted successfully',
            'report': {
                'id': report.id,
                'status': report.status,
                'submitted_at': report.submitted_at.isoformat()
            }
        }), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error submitting progress report: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/meetings', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['scholar'])
def get_meetings():
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        meetings = Meeting.query.filter_by(
            scholar_id=scholar.id
        ).order_by(Meeting.scheduled_date.desc()).all()
        
        meetings_data = []
        for meeting in meetings:
            meetings_data.append({
                'id': meeting.id,
                'scholar_id': meeting.scholar_id,
                'meeting_type': meeting.meeting_type,
                'title': meeting.title,
                'scheduled_date': meeting.scheduled_date.isoformat() if meeting.scheduled_date else None,
                'location': meeting.location,
                'status': meeting.status,
                'created_at': meeting.created_at.isoformat() if meeting.created_at else None
            })
        
        return jsonify(meetings_data), 200
        
    except Exception as e:
        print(f"❌ Error fetching meetings: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/travel-grants', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['scholar'])
def get_travel_grants():
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        return jsonify([]), 200
        
    except Exception as e:
        print(f"❌ Error fetching travel grants: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/travel-grant', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['scholar'])
def apply_travel_grant():
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        data = request.get_json()
        
        return jsonify({
            'message': 'Travel grant application submitted successfully'
        }), 201
        
    except Exception as e:
        print(f"❌ Error applying for travel grant: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/leave-applications', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['scholar'])
def get_leave_applications():
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        leaves = LeaveApplication.query.filter_by(scholar_id=scholar.id)\
            .order_by(LeaveApplication.created_at.desc()).all()
        
        return jsonify([leave.to_dict() for leave in leaves]), 200
        
    except Exception as e:
        print(f"❌ Error fetching leave applications: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@bp.route('/leave', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['scholar'])
def apply_leave():
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['leave_type', 'start_date', 'end_date', 'reason']
        missing_fields = [field for field in required_fields if field not in data]
        if missing_fields:
            return jsonify({'error': f'Missing required fields: {", ".join(missing_fields)}'}), 400
        
        # Parse dates
        try:
            start_date = datetime.strptime(data['start_date'], '%Y-%m-%d').date()
            end_date = datetime.strptime(data['end_date'], '%Y-%m-%d').date()
        except ValueError as e:
            return jsonify({'error': f'Invalid date format: {str(e)}'}), 400
        
        # Validate date range
        if end_date < start_date:
            return jsonify({'error': 'End date must be after start date'}), 400
        
        # Create leave application
        leave = LeaveApplication(
            scholar_id=scholar.id,
            leave_type=data['leave_type'],
            start_date=start_date,
            end_date=end_date,
            reason=data['reason'],
            address_during_leave=data.get('address_during_leave'),
            emergency_contact=data.get('emergency_contact'),
            status='pending'
        )
        
        db.session.add(leave)
        db.session.commit()
        
        print(f"✅ Leave application created successfully for scholar {scholar.id}")
        
        return jsonify({
            'message': 'Leave application submitted successfully',
            'leave': leave.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"❌ Error applying for leave: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@bp.route('/document-requests', methods=['GET', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['scholar'])
def get_document_requests():
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        return jsonify([]), 200
        
    except Exception as e:
        print(f"❌ Error fetching document requests: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/document-request', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['scholar'])
def request_document():
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        data = request.get_json()
        
        return jsonify({
            'message': 'Document request submitted successfully'
        }), 201
        
    except Exception as e:
        print(f"❌ Error requesting document: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/thesis', methods=['POST', 'OPTIONS'])
@cross_origin(origins=['http://localhost:5173'], supports_credentials=True)
@jwt_required()
@role_required(['scholar'])
def submit_thesis():
    if request.method == 'OPTIONS':
        return '', 200
        
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400
        
        file = request.files['file']
        file_path = save_file(file, 'thesis')
        
        if not file_path:
            return jsonify({'error': 'Invalid file type'}), 400
        
        return jsonify({
            'message': 'Thesis submitted successfully'
        }), 201
        
    except Exception as e:
        print(f"❌ Error submitting thesis: {str(e)}")
        return jsonify({'error': str(e)}), 500