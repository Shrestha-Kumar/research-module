from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from app.models.user import User
from app.models.scholar import Scholar
from app.models.meeting import Meeting
from app.models.progress_report import ProgressReport
from app.models.travel_grant import TravelGrant
from app.models.leave import LeaveApplication
from app.models.document import DocumentRequest

from app import db
from datetime import datetime
import os

bp = Blueprint('scholar', __name__, url_prefix='/api/scholar')

@bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        return jsonify({
            'scholar': scholar.to_dict(),
            'user': {
                'full_name': user.full_name,
                'email': user.email,
                'role': user.role
            }
        }), 200
    except Exception as e:
        print(f"❌ Dashboard error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/progress-report', methods=['POST'])
@jwt_required()
def submit_progress_report():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        quarter = request.form.get('quarter')
        year = request.form.get('year')
        
        if not quarter or not year:
            return jsonify({'error': 'Quarter and year are required'}), 400
        
        filename = secure_filename(file.filename)
        upload_folder = os.path.join(os.getcwd(), 'uploads', 'progress_reports')
        os.makedirs(upload_folder, exist_ok=True)
        
        unique_filename = f"{scholar.id}_{quarter}_{year}_{filename}"
        filepath = os.path.join(upload_folder, unique_filename)
        file.save(filepath)
        
        report = ProgressReport(
            scholar_id=scholar.id,
            quarter=quarter,
            year=int(year),
            file_path=unique_filename,
            status='pending'
        )
        
        db.session.add(report)
        db.session.commit()
        
        print(f"✅ Progress report submitted: {report.id}")
        
        return jsonify({
            'message': 'Progress report submitted successfully',
            'report_id': report.id
        }), 201
    except Exception as e:
        db.session.rollback()
        print(f"❌ Submit report error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/progress-reports', methods=['GET'])
@jwt_required()
def get_progress_reports():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        reports = ProgressReport.query.filter_by(scholar_id=scholar.id).order_by(ProgressReport.created_at.desc()).all()
        
        return jsonify({
            'reports': [r.to_dict() for r in reports]
        }), 200
    except Exception as e:
        print(f"❌ Get reports error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/meetings', methods=['GET'])
@jwt_required()
def get_meetings():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        meetings = Meeting.query.filter_by(scholar_id=scholar.id).order_by(Meeting.scheduled_date.desc()).all()
        
        return jsonify({
            'meetings': [{
                'id': m.id,
                'title': m.title,
                'meeting_type': m.meeting_type,
                'scheduled_date': m.scheduled_date.isoformat(),
                'location': m.location,
                'status': m.status,
                'created_at': m.created_at.isoformat()
            } for m in meetings]
        }), 200
    except Exception as e:
        print(f"❌ Get meetings error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/meeting-request', methods=['POST'])
@jwt_required()
def request_meeting():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        if not scholar.guide_id:
            return jsonify({'error': 'No guide assigned'}), 400
        
        data = request.get_json()
        
        required_fields = ['meeting_type', 'title', 'scheduled_date']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        try:
            scheduled_date = datetime.fromisoformat(data['scheduled_date'].replace('Z', '+00:00'))
        except ValueError:
            return jsonify({'error': 'Invalid date format'}), 400
        
        meeting = Meeting(
            scholar_id=scholar.id,
            guide_id=scholar.guide_id,
            meeting_type=data['meeting_type'],
            title=data['title'],
            scheduled_date=scheduled_date,
            location=data.get('location', ''),
            status='pending'
        )
        
        db.session.add(meeting)
        db.session.commit()
        
        print(f"✅ Meeting request created: {meeting.id}")
        
        return jsonify({
            'message': 'Meeting request submitted successfully',
            'meeting': {
                'id': meeting.id,
                'title': meeting.title,
                'scheduled_date': meeting.scheduled_date.isoformat(),
                'status': meeting.status
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        print(f"❌ Request meeting error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/meetings/<int:meeting_id>', methods=['DELETE'])
@jwt_required()
def delete_meeting(meeting_id):
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        meeting = Meeting.query.get(meeting_id)
        if not meeting:
            return jsonify({'error': 'Meeting not found'}), 404
        
        if meeting.scholar_id != scholar.id:
            return jsonify({'error': 'This meeting does not belong to you'}), 403
        
        if meeting.status not in ['pending', 'scheduled']:
            return jsonify({'error': f'Cannot delete meeting with status: {meeting.status}'}), 400
        
        db.session.delete(meeting)
        db.session.commit()
        
        print(f"✅ Meeting deleted: {meeting_id}")
        
        return jsonify({'message': 'Meeting deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        print(f"❌ Delete meeting error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/travel-grants', methods=['GET'])
@jwt_required()
def get_travel_grants():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        grants = TravelGrant.query.filter_by(scholar_id=scholar.id).order_by(TravelGrant.created_at.desc()).all()
        
        return jsonify({
            'grants': [g.to_dict() for g in grants]
        }), 200
    except Exception as e:
        print(f"❌ Get grants error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/travel-grant', methods=['POST'])
@jwt_required()
def apply_travel_grant():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        data = request.get_json()
        
        required_fields = ['grant_type', 'purpose', 'destination', 'start_date', 'end_date', 'amount_requested']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        start_date = datetime.strptime(data['start_date'], '%Y-%m-%d').date()
        end_date = datetime.strptime(data['end_date'], '%Y-%m-%d').date()
        
        if end_date < start_date:
            return jsonify({'error': 'End date must be after start date'}), 400
        
        grant = TravelGrant(
            scholar_id=scholar.id,
            guide_id=scholar.guide_id,
            grant_type=data['grant_type'],
            purpose=data['purpose'],
            destination=data['destination'],
            start_date=start_date,
            end_date=end_date,
            amount_requested=data['amount_requested'],
            status='pending'
        )
        
        db.session.add(grant)
        db.session.commit()
        
        print(f"✅ Travel grant created: {grant.id}")
        
        return jsonify({
            'message': 'Travel grant application submitted successfully',
            'grant': grant.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        print(f"❌ Apply grant error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/travel-grants/<int:grant_id>', methods=['DELETE'])
@jwt_required()
def cancel_travel_grant(grant_id):
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        grant = TravelGrant.query.get(grant_id)
        if not grant:
            return jsonify({'error': 'Grant not found'}), 404
        
        if grant.scholar_id != scholar.id:
            return jsonify({'error': 'This grant does not belong to you'}), 403
        
        if grant.status != 'pending':
            return jsonify({'error': f'Cannot cancel grant with status: {grant.status}'}), 400
        
        grant.status = 'cancelled'
        db.session.commit()
        
        print(f"✅ Grant cancelled: {grant_id}")
        
        return jsonify({'message': 'Travel grant cancelled successfully'}), 200
    except Exception as e:
        db.session.rollback()
        print(f"❌ Cancel grant error: {str(e)}")
        return jsonify({'error': str(e)}), 500
    
@bp.route('/leave', methods=['POST'])
@jwt_required()
def apply_leave():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        data = request.get_json()
        
        required_fields = ['leave_type', 'start_date', 'end_date', 'reason']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        leave = LeaveApplication(
            scholar_id=scholar.id,
            leave_type=data['leave_type'],
            start_date=datetime.strptime(data['start_date'], '%Y-%m-%d').date(),
            end_date=datetime.strptime(data['end_date'], '%Y-%m-%d').date(),
            reason=data['reason'],
            status='pending'
        )
        
        db.session.add(leave)
        db.session.commit()
        
        print(f"âœ… Leave application created: {leave.id}")
        
        return jsonify({
            'message': 'Leave application submitted successfully',
            'leave': leave.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        print(f"âŒ Apply leave error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/leave-applications', methods=['GET'])
@jwt_required()
def get_leave_applications():
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        leaves = LeaveApplication.query.filter_by(scholar_id=scholar.id).order_by(LeaveApplication.created_at.desc()).all()
        
        return jsonify({
            'leaves': [l.to_dict() for l in leaves]
        }), 200
    except Exception as e:
        print(f"âŒ Get leaves error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/leave/<int:leave_id>', methods=['DELETE'])
@jwt_required()
def cancel_leave(leave_id):
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        leave = LeaveApplication.query.get(leave_id)
        if not leave:
            return jsonify({'error': 'Leave application not found'}), 404
        
        if leave.scholar_id != scholar.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        if leave.status != 'pending':
            return jsonify({'error': 'Can only cancel pending applications'}), 400
        
        db.session.delete(leave)
        db.session.commit()
        
        return jsonify({'message': 'Leave application cancelled successfully'}), 200
    except Exception as e:
        db.session.rollback()
        print(f"❌ Cancel leave error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/leave/<int:leave_id>', methods=['PUT'])
@jwt_required()
def update_leave(leave_id):
    try:
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        leave = LeaveApplication.query.get(leave_id)
        if not leave:
            return jsonify({'error': 'Leave application not found'}), 404
        
        if leave.scholar_id != scholar.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        if leave.status != 'pending':
            return jsonify({'error': 'Can only edit pending applications'}), 400
        
        data = request.get_json()
        
        # Update fields
        if 'leave_type' in data:
            leave.leave_type = data['leave_type']
        if 'start_date' in data:
            leave.start_date = datetime.strptime(data['start_date'], '%Y-%m-%d').date()
        if 'end_date' in data:
            leave.end_date = datetime.strptime(data['end_date'], '%Y-%m-%d').date()
        if 'reason' in data:
            leave.reason = data['reason']
        if 'address_during_leave' in data:
            leave.address_during_leave = data['address_during_leave']
        if 'emergency_contact' in data:
            leave.emergency_contact = data['emergency_contact']
        
        leave.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'message': 'Leave application updated successfully',
            'leave': leave.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        print(f"❌ Update leave error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@bp.route('/document-requests', methods=['GET'])
@jwt_required()
def get_document_requests():
    try:
        from app.models.document import DocumentRequest  # ✅ Import
        
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        # Use DocumentRequest model
        requests = DocumentRequest.query.filter_by(
            scholar_id=scholar.id
        ).order_by(DocumentRequest.created_at.desc()).all()
        
        # ✅ Return as array with key 'document_requests'
        return jsonify({
            'document_requests': [r.to_dict() for r in requests]
        }), 200
    except Exception as e:
        print(f"❌ Get document requests error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

#     try:
#         current_user_id = get_jwt_identity()
#         user = User.query.get(current_user_id)
        
#         if not user or user.role != 'scholar':
#             return jsonify({'error': 'Unauthorized'}), 403
        
#         scholar = Scholar.query.filter_by(user_id=current_user_id).first()
#         if not scholar:
#             return jsonify({'error': 'Scholar profile not found'}), 404
        
#         data = request.get_json()
        
#         if 'document_type' not in data:
#             return jsonify({'error': 'Missing document_type'}), 400
        
#         doc_request = DocumentRequest(
#             scholar_id=scholar.id,
#             document_type=data['document_type'],
#             purpose=data.get('purpose', ''),
#             status='pending'
#         )
        
#         db.session.add(doc_request)
#         db.session.commit()
        
#         print(f"âœ… Document request created: {doc_request.id}")
        
#         return jsonify({
#             'message': 'Document request submitted successfully',
#             'request': doc_request.to_dict()
#         }), 201
#     except Exception as e:
#         db.session.rollback()
#         print(f"âŒ Request document error: {str(e)}")
#         return jsonify({'error': str(e)}), 500
@bp.route('/document-request', methods=['POST'])
@jwt_required()
def request_document():
    try:
        from app.models.document import DocumentRequest  # ✅ Import
        
        current_user_id = get_jwt_identity()
        user = User.query.get(current_user_id)
        
        if not user or user.role != 'scholar':
            return jsonify({'error': 'Unauthorized'}), 403
        
        scholar = Scholar.query.filter_by(user_id=current_user_id).first()
        if not scholar:
            return jsonify({'error': 'Scholar profile not found'}), 404
        
        data = request.get_json()
        
        if 'document_type' not in data:
            return jsonify({'error': 'Missing document_type'}), 400
        
        # Use DocumentRequest model
        doc_request = DocumentRequest(
            scholar_id=scholar.id,
            document_type=data['document_type'],
            purpose=data.get('purpose', ''),
            status='pending'
        )
        
        db.session.add(doc_request)
        db.session.commit()
        
        print(f"✅ Document request created: {doc_request.id}")
        
        return jsonify({
            'message': 'Document request submitted successfully',
            'request': doc_request.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        print(f"❌ Request document error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500   
