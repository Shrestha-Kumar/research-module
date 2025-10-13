from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.scholar import Scholar
from app.models.progress_report import ProgressReport
from app.models.travel_grant import TravelGrant
from app.models.thesis import ThesisSubmission
from app.models.leave import LeaveApplication
from app.models.document import StudentDocument
from app.models.meeting import Meeting
from app.utils.auth import role_required
from app.utils.helpers import save_file
from datetime import datetime

bp = Blueprint('scholar', __name__, url_prefix='/api/scholar')

@bp.route('/dashboard', methods=['GET'])
@jwt_required()
@role_required(['scholar'])
def get_dashboard():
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
        total_grants = TravelGrant.query.filter_by(scholar_id=scholar.id).count()
        
        # Get recent activities
        recent_reports = ProgressReport.query.filter_by(scholar_id=scholar.id)\
            .order_by(ProgressReport.created_at.desc()).limit(5).all()
        upcoming_meetings = Meeting.query.filter_by(
            scholar_id=scholar.id,
            status='scheduled'
        ).order_by(Meeting.scheduled_date).limit(5).all()
        
        return jsonify({
            'scholar': scholar.to_dict(),
            'stats': {
                'total_reports': total_reports,
                'pending_meetings': pending_meetings,
                'total_grants': total_grants
            },
            'recent_reports': [r.to_dict() for r in recent_reports],
            'upcoming_meetings': [m.to_dict() for m in upcoming_meetings]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/progress-report', methods=['POST'])
@jwt_required()
@role_required(['scholar'])
def submit_progress_report():
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        # Handle file upload
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400
        
        file = request.files['file']
        file_path = save_file(file, 'progress_reports')
        
        if not file_path:
            return jsonify({'error': 'Invalid file type'}), 400
        
        # Create progress report
        report = ProgressReport(
            scholar_id=scholar.id,
            committee_id=request.form.get('committee_id'),
            report_file=file_path,
            status='submitted'
        )
        
        db.session.add(report)
        db.session.commit()
        
        return jsonify({
            'message': 'Progress report submitted successfully',
            'report': report.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/travel-grant', methods=['POST'])
@jwt_required()
@role_required(['scholar'])
def apply_travel_grant():
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['grant_type', 'purpose', 'destination', 'start_date', 'end_date']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Create travel grant
        grant = TravelGrant(
            scholar_id=scholar.id,
            grant_type=data['grant_type'],
            purpose=data['purpose'],
            destination=data['destination'],
            start_date=datetime.fromisoformat(data['start_date']).date(),
            end_date=datetime.fromisoformat(data['end_date']).date(),
            amount_requested=data.get('amount_requested'),
            status='pending'
        )
        
        db.session.add(grant)
        db.session.commit()
        
        return jsonify({
            'message': 'Travel grant application submitted',
            'grant': grant.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/thesis', methods=['POST'])
@jwt_required()
@role_required(['scholar'])
def submit_thesis():
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        # Handle file upload
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400
        
        file = request.files['file']
        file_path = save_file(file, 'thesis')
        
        if not file_path:
            return jsonify({'error': 'Invalid file type'}), 400
        
        # Create thesis submission
        thesis = ThesisSubmission(
            scholar_id=scholar.id,
            title=request.form.get('title'),
            file_path=file_path,
            abstract=request.form.get('abstract'),
            status='submitted'
        )
        
        db.session.add(thesis)
        db.session.commit()
        
        return jsonify({
            'message': 'Thesis submitted successfully',
            'thesis': thesis.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/leave', methods=['POST'])
@jwt_required()
@role_required(['scholar'])
def apply_leave():
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['leave_type', 'start_date', 'end_date', 'reason']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Create leave application
        leave = LeaveApplication(
            scholar_id=scholar.id,
            leave_type=data['leave_type'],
            start_date=datetime.fromisoformat(data['start_date']).date(),
            end_date=datetime.fromisoformat(data['end_date']).date(),
            reason=data['reason'],
            status='pending'
        )
        
        db.session.add(leave)
        db.session.commit()
        
        return jsonify({
            'message': 'Leave application submitted',
            'leave': leave.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/document-request', methods=['POST'])
@jwt_required()
@role_required(['scholar'])
def request_document():
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        data = request.get_json()
        
        if not data.get('document_type'):
            return jsonify({'error': 'Document type is required'}), 400
        
        # Create document request
        document = StudentDocument(
            scholar_id=scholar.id,
            document_type=data['document_type'],
            status='requested'
        )
        
        db.session.add(document)
        db.session.commit()
        
        return jsonify({
            'message': 'Document request submitted',
            'document': document.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/meetings', methods=['GET'])
@jwt_required()
@role_required(['scholar'])
def get_meetings():
    try:
        user_id = get_jwt_identity()
        scholar = Scholar.query.filter_by(user_id=user_id).first()
        
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        meetings = Meeting.query.filter_by(scholar_id=scholar.id)\
            .order_by(Meeting.scheduled_date.desc()).all()
        
        return jsonify({
            'meetings': [m.to_dict() for m in meetings]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

