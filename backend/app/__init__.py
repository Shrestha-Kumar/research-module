from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_mail import Mail
from app.config import Config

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
    CORS(app)
    mail.init_app(app)
    
    # Register blueprints
    from app.routes import auth, scholar, guide, admin
    app.register_blueprint(auth.bp)
    app.register_blueprint(scholar.bp)
    app.register_blueprint(guide.bp)
    app.register_blueprint(admin.bp)
    
    return app

