from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, create_refresh_token, jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.scholar import Scholar
from app.models.guide import Guide
from datetime import datetime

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
        print("🔍 Login attempt started")
        
        data = request.get_json()
        print(f"📨 Received data: {data}")
        
        if not data.get('email') or not data.get('password'):
            print("❌ Missing email or password")
            return jsonify({'error': 'Email and password are required'}), 400
        
        print(f"👤 Looking up user: {data.get('email')}")
        user = User.query.filter_by(email=data['email']).first()
        
        if not user:
            print(f"❌ User not found: {data.get('email')}")
            return jsonify({'error': 'Invalid email or password'}), 401
        
        print(f"✅ User found: {user.id} - {user.full_name}")
        print(f"🔐 Checking password...")
        
        if not user.check_password(data['password']):
            print("❌ Password check failed")
            return jsonify({'error': 'Invalid email or password'}), 401
        
        print("✅ Password correct")
        
        if not user.is_active:
            print(f"❌ User account inactive: {user.email}")
            return jsonify({'error': 'Account is deactivated'}), 403
        
        print("✅ User is active")
        print(f"🎫 Creating tokens for user: {user.id}")
        
        # Create tokens
        access_token = create_access_token(identity=str(user.id))
        refresh_token = create_refresh_token(identity=str(user.id))
        
        print(f"✅ Tokens created successfully")
        print(f"📊 User role: {user.role}")
        
        # Get role-specific data
        role_data = {}
        if user.role == 'scholar':
            print("🎓 Fetching scholar data...")
            scholar = Scholar.query.filter_by(user_id=user.id).first()
            if scholar:
                role_data = scholar.to_dict()
                print(f"✅ Scholar data loaded: {scholar.id}")
            else:
                print("⚠️ No scholar profile found")
                
        elif user.role == 'guide':
            print("👨‍🏫 Fetching guide data...")
            guide = Guide.query.filter_by(user_id=user.id).first()
            if guide:
                role_data = guide.to_dict()
                print(f"✅ Guide data loaded: {guide.id}")
            else:
                print("⚠️ No guide profile found")
        
        print("✅ Preparing response...")
        
        response_data = {
            'access_token': access_token,
            'refresh_token': refresh_token,
            'user': user.to_dict(),
            'role_data': role_data
        }
        
        print("✅ Login successful!")
        return jsonify(response_data), 200
        
    except Exception as e:
        print(f"❌❌❌ LOGIN ERROR: {str(e)}")
        print(f"❌ Error type: {type(e).__name__}")
        import traceback
        print(f"❌ Full traceback:")
        traceback.print_exc()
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

