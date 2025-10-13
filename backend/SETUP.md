# Backend Setup Instructions

## Prerequisites
- Python 3.9+
- PostgreSQL 13+
- pip (Python package manager)

## Step 1: Clone and Navigate
```bash
cd backend
```

## Step 2: Create Virtual Environment
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

## Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

## Step 4: Setup PostgreSQL Database
```bash
# Login to PostgreSQL
psql -U postgres

# Run the following in psql:
CREATE DATABASE iit_mandi_research;
\q
```

## Step 5: Configure Environment Variables
Create `.env` file in backend folder:
```
FLASK_APP=run.py
FLASK_ENV=development
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-here
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/iit_mandi_research
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

## Step 6: Initialize Database
```bash
# Initialize migrations
flask db init

# Create migration
flask db migrate -m "Initial migration"

# Apply migration
flask db upgrade
```

## Step 7: Seed Database (Optional)
```bash
# Create seed.py file in backend folder
python seed.py
```

## Step 8: Create uploads folder
```bash
mkdir uploads
mkdir uploads/documents
mkdir uploads/progress_reports
mkdir uploads/thesis
```

## Step 9: Run the Application
```bash
python run.py
```

The backend will be running at: http://localhost:5000

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login
- POST `/api/auth/refresh` - Refresh token
- GET `/api/auth/me` - Get current user

### Scholar
- GET `/api/scholar/dashboard` - Get dashboard data
- POST `/api/scholar/progress-report` - Submit progress report
- POST `/api/scholar/travel-grant` - Apply for travel grant
- POST `/api/scholar/thesis` - Submit thesis
- POST `/api/scholar/leave` - Apply for leave
- POST `/api/scholar/document-request` - Request document
- GET `/api/scholar/meetings` - Get meetings

### Guide
- GET `/api/guide/dashboard` - Get dashboard data
- GET `/api/guide/scholars` - Get assigned scholars
- POST `/api/guide/meeting` - Schedule meeting
- POST `/api/guide/progress-review` - Review progress report

### Admin
- GET `/api/admin/dashboard` - Get dashboard statistics
- POST `/api/admin/assign-guide` - Assign guide to scholar
- POST `/api/admin/assign-ta-supervisor` - Assign TA supervisor
- POST `/api/admin/create-committee` - Create APC/DC committee
- POST `/api/admin/schedule-exam` - Schedule exam
- POST `/api/admin/schedule-dc-meeting` - Schedule DC meeting
- GET `/api/admin/users` - Get all users
- POST `/api/admin/user` - Create new user

## Testing API with curl

### Register a scholar
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@iitmandi.ac.in",
    "password": "test123",
    "full_name": "Test Scholar",
    "role": "scholar",
    "department": "Computer Science",
    "enrollment_number": "D24001",
    "phone": "9876543210"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@iitmandi.ac.in",
    "password": "test123"
  }'
```

### Access Protected Route (use token from login)
```bash
curl -X GET http://localhost:5000/api/scholar/dashboard \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Troubleshooting

### Database Connection Error
- Check PostgreSQL is running: `pg_isready`
- Verify DATABASE_URL in .env file
- Check PostgreSQL user and password

### Migration Issues
```bash
# Reset migrations
rm -rf migrations/
flask db init
flask db migrate
flask db upgrade
```

### Port Already in Use
```bash
# Change port in run.py
app.run(debug=True, host='0.0.0.0', port=5001)
```

## Production Deployment Notes

1. **Never use debug mode in production**
2. **Use strong SECRET_KEY and JWT_SECRET_KEY**
3. **Use environment variables for all secrets**
4. **Enable HTTPS only**
5. **Use gunicorn instead of Flask dev server**:
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 run:app
```

## Next Steps
- Week 2: Frontend Development
- Week 3: Integration & File Upload
- Week 4: Testing & Deployment