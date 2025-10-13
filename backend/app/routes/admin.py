from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.scholar import Scholar
from app.models.guide import Guide
from app.models.committee import Committee
from app.models.meeting import Meeting
from app.models.exam import Exam
from app.utils.auth import role_required
from datetime import datetime

bp = Blueprint('admin', __name__, url_prefix='/api/admin')

@bp.route('/dashboard', methods=['GET'])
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


@bp.route('/assign-guide', methods=['POST'])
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


@bp.route('/assign-ta-supervisor', methods=['POST'])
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


@bp.route('/create-committee', methods=['POST'])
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


@bp.route('/schedule-exam', methods=['POST'])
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


@bp.route('/schedule-dc-meeting', methods=['POST'])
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


@bp.route('/users', methods=['GET'])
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


@bp.route('/user', methods=['POST'])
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