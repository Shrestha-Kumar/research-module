from app import create_app, db
from app.models.user import User
from app.models.scholar import Scholar
from app.models.guide import Guide
from datetime import datetime, date

app = create_app()

with app.app_context():
    print("Clearing existing data...")
    db.drop_all()
    db.create_all()
    
    print("Creating admin user...")
    admin = User(
        email='admin@iitmandi.ac.in',
        full_name='Admin User',
        role='admin',
        department='Administration'
    )
    admin.set_password('admin123')
    db.session.add(admin)
    
    print("Creating guides...")
    guides_data = [
        {
            'email': 'sharma@iitmandi.ac.in',
            'full_name': 'Dr. Rajesh Sharma',
            'department': 'Computer Science',
            'specialization': 'Machine Learning',
            'designation': 'Professor'
        },
        {
            'email': 'patel@iitmandi.ac.in',
            'full_name': 'Dr. Priya Patel',
            'department': 'Physics',
            'specialization': 'Quantum Computing',
            'designation': 'Associate Professor'
        },
        {
            'email': 'gupta@iitmandi.ac.in',
            'full_name': 'Dr. Amit Gupta',
            'department': 'Electrical Engineering',
            'specialization': 'Power Systems',
            'designation': 'Professor'
        }
    ]
    
    guides = []
    for gdata in guides_data:
        user = User(
            email=gdata['email'],
            full_name=gdata['full_name'],
            role='guide',
            department=gdata['department']
        )
        user.set_password('guide123')
        db.session.add(user)
        db.session.flush()
        
        guide = Guide(
            user_id=user.id,
            specialization=gdata['specialization'],
            designation=gdata['designation'],
            max_scholars=10
        )
        db.session.add(guide)
        db.session.flush()
        guides.append(guide)
    
    print("Creating scholars...")
    scholars_data = [
        {
            'email': 'rajesh.kumar@iitmandi.ac.in',
            'full_name': 'Rajesh Kumar',
            'department': 'Computer Science',
            'enrollment_number': 'D21001',
            'guide_index': 0
        },
        {
            'email': 'priya.singh@iitmandi.ac.in',
            'full_name': 'Priya Singh',
            'department': 'Physics',
            'enrollment_number': 'D21002',
            'guide_index': 1
        },
        {
            'email': 'amit.verma@iitmandi.ac.in',
            'full_name': 'Amit Verma',
            'department': 'Electrical Engineering',
            'enrollment_number': 'D21003',
            'guide_index': 2
        }
    ]
    
    for sdata in scholars_data:
        user = User(
            email=sdata['email'],
            full_name=sdata['full_name'],
            role='scholar',
            department=sdata['department']
        )
        user.set_password('scholar123')
        db.session.add(user)
        db.session.flush()
        
        scholar = Scholar(
            user_id=user.id,
            enrollment_number=sdata['enrollment_number'],
            enrollment_date=date(2021, 8, 1),
            guide_id=guides[sdata['guide_index']].id,
            status='active',
            phone='+91-9876543210',
            address='IIT Mandi Campus'
        )
        db.session.add(scholar)
    
    db.session.commit()
    
    print("\n" + "="*50)
    print("✅ Database seeded successfully!")
    print("="*50)
    print("\nLogin Credentials:")
    print("-" * 50)
    print("Admin:")
    print("  Email: admin@iitmandi.ac.in")
    print("  Password: admin123")
    print("\nGuides:")
    print("  Email: sharma@iitmandi.ac.in")
    print("  Password: guide123")
    print("\nScholars:")
    print("  Email: rajesh.kumar@iitmandi.ac.in")
    print("  Password: scholar123")
    print("-" * 50)