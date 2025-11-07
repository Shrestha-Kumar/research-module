# from flask import Flask, send_from_directory
# from flask_sqlalchemy import SQLAlchemy
# from flask_migrate import Migrate
# from flask_jwt_extended import JWTManager
# from flask_cors import CORS
# from flask_mail import Mail
# from app.config import Config
# import os

# db = SQLAlchemy()
# migrate = Migrate()
# jwt = JWTManager()
# mail = Mail()

# def create_app(config_class=Config):
#     app = Flask(__name__)
#     app.config.from_object(config_class)
    
#     # Initialize extensions
#     db.init_app(app)
#     migrate.init_app(app, db)
#     jwt.init_app(app)
    
#     # ✅ CORS with credentials support
#     CORS(app, resources={
#         r"/api/*": {
#             "origins": ["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
#             "supports_credentials": True,
#             "allow_headers": ["Content-Type", "Authorization"],
#             "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
#         }
#     })
    
#     mail.init_app(app)
    
#     # Configure upload folder
#     UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'uploads')
#     app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
    
#     # Ensure upload folders exist
#     os.makedirs(UPLOAD_FOLDER, exist_ok=True)
#     os.makedirs(os.path.join(UPLOAD_FOLDER, 'progress_reports'), exist_ok=True)
#     os.makedirs(os.path.join(UPLOAD_FOLDER, 'thesis'), exist_ok=True)
#     os.makedirs(os.path.join(UPLOAD_FOLDER, 'documents'), exist_ok=True)
    
#     # Register blueprints
#     from app.routes import auth, scholar, guide, admin
#     app.register_blueprint(auth.bp)
#     app.register_blueprint(scholar.bp)
#     app.register_blueprint(guide.bp)
#     app.register_blueprint(admin.bp)
    
#     # Serve uploaded files
#     @app.route('/uploads/<path:filename>')
#     def serve_upload(filename):
#         """Serve uploaded files"""
#         try:
#             return send_from_directory(app.config['UPLOAD_FOLDER'], filename)
#         except Exception as e:
#             print(f"❌ Error serving file: {str(e)}")
#             return {'error': 'File not found'}, 404
    
#     return app
from flask import Flask, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_mail import Mail
from app.config import Config
import os

db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()
mail = Mail()

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)
    
    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    
    # ✅ SIMPLE CORS - Allow everything (THIS IS THE FIX)
    CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:5173"],
        "supports_credentials": True,
        "allow_headers": ["Content-Type", "Authorization"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
    }
})
    
    mail.init_app(app)
    
    # Configure upload folder
    UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'uploads')
    app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
    
    # Ensure upload folders exist
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)
    os.makedirs(os.path.join(UPLOAD_FOLDER, 'progress_reports'), exist_ok=True)
    os.makedirs(os.path.join(UPLOAD_FOLDER, 'thesis'), exist_ok=True)
    os.makedirs(os.path.join(UPLOAD_FOLDER, 'documents'), exist_ok=True)
    
    # Register blueprints
    from app.routes import auth, scholar, guide, admin
    app.register_blueprint(auth.bp)
    app.register_blueprint(scholar.bp)
    app.register_blueprint(guide.bp)
    app.register_blueprint(admin.bp)
    
    # Serve uploaded files
    @app.route('/uploads/<path:filename>')
    def serve_upload(filename):
        """Serve uploaded files"""
        try:
            return send_from_directory(app.config['UPLOAD_FOLDER'], filename)
        except Exception as e:
            print(f"❌ Error serving file: {str(e)}")
            return {'error': 'File not found'}, 404
    
    return app