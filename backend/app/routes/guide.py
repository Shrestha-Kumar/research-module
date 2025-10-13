from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.scholar import Scholar
from app.models.guide import Guide
from app.models.meeting import Meeting
from app.models.progress_report import ProgressReport
from app.utils.auth import role_required
from datetime import datetime

bp = Blueprint('guide', __name__, url_prefix='/api/guide')

@bp.route('/dashboard', methods=['GET'])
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
        
        return jsonify({
            'guide': guide.to_dict(),
            'stats': {
                'total_scholars': total_scholars,
                'pending_reports': pending_reports,
                'upcoming_meetings': upcoming_meetings
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/scholars', methods=['GET'])
@jwt_required()
@role_required(['guide'])
def get_scholars():
    try:
        user_id = get_jwt_identity()
        guide = Guide.query.filter_by(user_id=user_id).first()
        
        if not guide:
            return jsonify({'error': 'Guide profile not found'}), 404
        
        scholars = Scholar.query.filter_by(guide_id=guide.id).all()
        
        return jsonify({
            'scholars': [s.to_dict() for s in scholars]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/meeting', methods=['POST'])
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


@bp.route('/progress-review', methods=['POST'])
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

