from flask import Blueprint, request, jsonify, send_from_directory, current_app
from flask_jwt_extended import create_access_token, create_refresh_token, jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.scholar import Scholar
from app.models.guide import Guide
from datetime import datetime
import os

bp = Blueprint('auth', __name__, url_prefix='/api/auth')

@bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['email', 'password', 'full_name', 'role', 'department']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Check if user already exists
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'Email already registered'}), 400
        
        # Create user
        user = User(
            email=data['email'],
            full_name=data['full_name'],
            role=data['role'],
            department=data['department']
        )
        user.set_password(data['password'])
        
        db.session.add(user)
        db.session.flush()  # Get user ID before commit
        
        # Create role-specific record
        if data['role'] == 'scholar':
            scholar = Scholar(
                user_id=user.id,
                enrollment_number=data.get('enrollment_number', f"SCH{user.id:04d}"),
                enrollment_date=datetime.utcnow().date(),
                phone=data.get('phone', ''),
                address=data.get('address', '')
            )
            db.session.add(scholar)
        elif data['role'] == 'guide':
            guide = Guide(
                user_id=user.id,
                specialization=data.get('specialization', ''),
                designation=data.get('designation', 'Assistant Professor'),
                max_scholars=data.get('max_scholars', 10)
            )
            db.session.add(guide)
        
        db.session.commit()
        
        return jsonify({
            'message': 'User registered successfully',
            'user': user.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        
        if not data.get('email') or not data.get('password'):
            return jsonify({'error': 'Email and password are required'}), 400
        
        user = User.query.filter_by(email=data['email']).first()
        
        if not user or not user.check_password(data['password']):
            return jsonify({'error': 'Invalid email or password'}), 401
        
        if not user.is_active:
            return jsonify({'error': 'Account is deactivated'}), 403
        
        # Create tokens
        access_token = create_access_token(identity=str(user.id))
        refresh_token = create_refresh_token(identity=str(user.id))
        
        # Get role-specific data
        role_data = {}
        if user.role == 'scholar':
            scholar = Scholar.query.filter_by(user_id=user.id).first()
            if scholar:
                role_data = scholar.to_dict()
        elif user.role == 'guide':
            guide = Guide.query.filter_by(user_id=user.id).first()
            if guide:
                role_data = guide.to_dict()
        
        return jsonify({
            'access_token': access_token,
            'refresh_token': refresh_token,
            'user': user.to_dict(),
            'role_data': role_data
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/refresh', methods=['POST'])
@jwt_required(refresh=True)
def refresh():
    current_user = get_jwt_identity()
    access_token = create_access_token(identity=current_user)
    return jsonify({'access_token': access_token}), 200


@bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify({'user': user.to_dict()}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/uploads/<path:filename>', methods=['GET'])
@jwt_required()
def serve_file(filename):
    """Serve uploaded files"""
    try:
        upload_folder = current_app.config.get('UPLOAD_FOLDER', 'uploads')

        # Convert to absolute path if relative, using app's root path
        if not os.path.isabs(upload_folder):
            # Use Flask's root_path which is the directory containing the app package
            # Then go up one level to get to the backend directory where uploads folder is
            base_dir = os.path.dirname(current_app.root_path)
            upload_folder = os.path.join(base_dir, upload_folder)

        file_path = os.path.join(upload_folder, filename)

        print(f"📂 Upload folder: {upload_folder}")
        print(f"📄 Requested file: {filename}")
        print(f"🔍 Full file path: {file_path}")
        print(f"✅ File exists: {os.path.exists(file_path)}")

        # Check if file exists
        if not os.path.exists(file_path):
            print(f"❌ File not found: {file_path}")
            return jsonify({'error': 'File not found', 'path': file_path}), 404

        # Get the file extension to determine mimetype
        file_ext = os.path.splitext(filename)[1].lower()
        mimetype_map = {
            '.pdf': 'application/pdf',
            '.doc': 'application/msword',
            '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            '.txt': 'text/plain',
            '.zip': 'application/zip',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg'
        }
        mimetype = mimetype_map.get(file_ext, 'application/octet-stream')

        # Extract directory and filename
        directory = os.path.dirname(file_path)
        basename = os.path.basename(file_path)

        print(f"📁 Serving from directory: {directory}")
        print(f"📄 Filename: {basename}")

        return send_from_directory(
            directory,
            basename,
            mimetype=mimetype,
            as_attachment=True,
            download_name=basename
        )
    except FileNotFoundError as e:
        print(f"❌ FileNotFoundError: {str(e)}")
        return jsonify({'error': 'File not found', 'details': str(e)}), 404
    except Exception as e:
        print(f"❌ Error serving file: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

