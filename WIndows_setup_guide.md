# IIT Mandi Research Portal - Complete Windows Setup Guide

## 📋 Table of Contents
1. [Prerequisites Installation](#prerequisites-installation)
2. [Clone Repository](#clone-repository)
3. [Backend Setup](#backend-setup)
4. [Database Setup](#database-setup)
5. [Frontend Setup](#frontend-setup)
6. [Running the Application](#running-the-application)
7. [Troubleshooting](#troubleshooting)

---

## ✅ Prerequisites Installation

### 1. Install Python 3.12.3 (Exact Version Used in Development)

**Download:**
- Go to: https://www.python.org/downloads/release/python-3123/
- Scroll down to "Files"
- Download: **Windows installer (64-bit)**

**Installation:**
1. Run the installer
2. ✅ **IMPORTANT**: Check "Add Python 3.12 to PATH"
3. Click "Install Now"
4. Wait for installation to complete

**Verify Installation:**
```cmd
python --version
```
Should show: `Python 3.12.3`

---

### 2. Install PostgreSQL 15 or Higher

**Download:**
- Go to: https://www.postgresql.org/download/windows/
- Download PostgreSQL installer (version 15+)

**Installation:**
1. Run the installer
2. **IMPORTANT**: Remember the password you set for `postgres` user
3. Keep default port: `5432`
4. Install all components (PostgreSQL Server, pgAdmin, Command Line Tools)
5. Complete the installation

**Verify Installation:**
```cmd
psql --version
```

If command not found, add PostgreSQL to PATH:
1. Search Windows for "Environment Variables"
2. Click "Edit system environment variables"
3. Click "Environment Variables"
4. Under "System variables", find "Path", click "Edit"
5. Click "New" and add: `C:\Program Files\PostgreSQL\15\bin`
6. Click OK on all windows
7. **Close and reopen Command Prompt**

---

### 3. Install Node.js 18+ and npm

**Download:**
- Go to: https://nodejs.org/
- Download the **LTS version** (18.x or higher)

**Installation:**
1. Run the installer
2. Accept defaults
3. Complete installation

**Verify Installation:**
```cmd
node --version
npm --version
```

---

### 4. Install Git

**Download:**
- Go to: https://git-scm.com/download/windows
- Download and run installer

**Installation:**
- Use default settings
- Complete installation

**Verify Installation:**
```cmd
git --version
```

---

## 📦 Clone Repository

Open Command Prompt or PowerShell:

```cmd
cd C:\Users\YourUsername\Desktop
git clone https://github.com/Shrestha-Kumar/research-module.git
cd research-module
```

---

## 🔧 Backend Setup

### Step 1: Navigate to Backend Directory
```cmd
cd backend
```

### Step 2: Create Virtual Environment
```cmd
python -m venv rp
```

### Step 3: Activate Virtual Environment
```cmd
rp\Scripts\activate
```

You should see `(rp)` at the beginning of your command prompt.

### Step 4: Upgrade pip
```cmd
python -m pip install --upgrade pip
```

### Step 5: Install Dependencies
```cmd
pip install -r requirements.txt
```

**If you get psycopg2 errors on Windows, use:**
```cmd
pip install psycopg2-binary==2.9.9
```

### Step 6: Create Upload Directories
```cmd
mkdir uploads
cd uploads
mkdir documents
mkdir progress_reports  
mkdir thesis
cd ..
```

Or in one command:
```cmd
if not exist "uploads\documents" mkdir uploads\documents
if not exist "uploads\progress_reports" mkdir uploads\progress_reports
if not exist "uploads\thesis" mkdir uploads\thesis
```

### Step 7: Create .env File
Create a file named `.env` in the `backend` folder with this content:

```env
# Flask Configuration
FLASK_APP=run.py
FLASK_ENV=development
DEBUG=True

# Security Keys (CHANGE THESE!)
SECRET_KEY=your-secret-key-change-this-to-random-string
JWT_SECRET_KEY=your-jwt-secret-change-this-to-random-string

# Database Configuration
DATABASE_URL=postgresql://postgres:YOUR_POSTGRES_PASSWORD@localhost:5432/iit_mandi_research

# Email Configuration (Optional - for notifications)
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=True
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-gmail-app-password

# Upload Configuration
UPLOAD_FOLDER=uploads
MAX_CONTENT_LENGTH=16777216
```

**Important:** Replace `YOUR_POSTGRES_PASSWORD` with the password you set during PostgreSQL installation.

---

## 🗄️ Database Setup

### Step 1: Start PostgreSQL Service

**Check if PostgreSQL is running:**
```cmd
sc query postgresql-x64-15
```

**If not running, start it:**
```cmd
net start postgresql-x64-15
```

Or use Services:
1. Press `Win + R`
2. Type `services.msc` and press Enter
3. Find `postgresql-x64-15` (or similar)
4. Right-click → Start

### Step 2: Create Database

**Connect to PostgreSQL:**
```cmd
psql -U postgres
```
Enter your PostgreSQL password when prompted.

**Create database:**
```sql
CREATE DATABASE iit_mandi_research;

-- Verify database was created
\l

-- Exit PostgreSQL
\q
```

### Step 3: Initialize Database Schema

Make sure you're in the `backend` folder with virtual environment activated `(rp)`:

```cmd
flask db init
flask db migrate -m "Initial migration"
flask db upgrade
```

**If you get errors, try:**
```cmd
rmdir /s migrations
flask db init
flask db migrate -m "Initial migration"
flask db upgrade
```

### Step 4: Seed Sample Data (Optional)

```cmd
python seed.py
```

This creates sample users for testing:
- Admin: `admin@iitmandi.ac.in` / `admin123`
- Scholar: `scholar@iitmandi.ac.in` / `scholar123`
- Guide: `guide@iitmandi.ac.in` / `guide123`

---

## 🎨 Frontend Setup

### Step 1: Navigate to Frontend Directory

Open a **NEW Command Prompt** (keep backend running in the other one):

```cmd
cd C:\Users\YourUsername\Desktop\research-module\frontend
```

### Step 2: Install Dependencies
```cmd
npm install
```

This will take a few minutes...

### Step 3: Create .env File

Create a file named `.env` in the `frontend` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 Running the Application

### Start Backend (Terminal 1)

```cmd
cd C:\Users\YourUsername\Desktop\research-module\backend
rp\Scripts\activate
python run.py
```

You should see:
```
 * Running on http://127.0.0.1:5000
 * Running on http://192.168.x.x:5000
```

### Start Frontend (Terminal 2 - New Window)

```cmd
cd C:\Users\YourUsername\Desktop\research-module\frontend
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

### Access Application

Open your browser and go to:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

---

## 🔍 Verify Setup

### Test Backend API
Open browser: http://localhost:5000/api/health

Should show: `{"status": "healthy"}`

### Test Login
Go to: http://localhost:5173/login

Try logging in with:
- **Email**: `scholar@iitmandi.ac.in`
- **Password**: `scholar123`

---

## 🐛 Troubleshooting

### Issue: "python: command not found"
**Solution:** Python not in PATH. Reinstall Python and check "Add to PATH"

### Issue: "psycopg2 installation failed"
**Solution:**
```cmd
pip install psycopg2-binary==2.9.9
```

### Issue: "Flask: command not found"
**Solution:** Virtual environment not activated
```cmd
rp\Scripts\activate
```

### Issue: "Could not connect to database"
**Solutions:**
1. Check PostgreSQL is running: `sc query postgresql-x64-15`
2. Verify password in `.env` file matches PostgreSQL password
3. Check database exists: `psql -U postgres -l`

### Issue: "Port 5000 already in use"
**Solution:** Kill process on port 5000:
```cmd
netstat -ano | findstr :5000
taskkill /PID [PID_NUMBER] /F
```

### Issue: "npm: command not found"
**Solution:** Node.js not in PATH. Reinstall Node.js

### Issue: Frontend shows "Network Error"
**Solutions:**
1. Check backend is running: http://localhost:5000
2. Check `.env` file in frontend has correct API URL
3. Clear browser cache and reload

### Issue: "Module not found" errors
**Solution:** Reinstall dependencies
```cmd
# Backend
cd backend
rp\Scripts\activate
pip install -r requirements.txt

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

---

## 📝 Daily Workflow

### Starting Work

**Terminal 1 - Backend:**
```cmd
cd C:\Users\YourUsername\Desktop\research-module\backend
rp\Scripts\activate
python run.py
```

**Terminal 2 - Frontend:**
```cmd
cd C:\Users\YourUsername\Desktop\research-module\frontend
npm run dev
```

### Pulling Latest Changes

Before starting work:
```cmd
cd C:\Users\YourUsername\Desktop\research-module
git pull origin main
```

After pulling, if there are new dependencies:
```cmd
# Backend
cd backend
rp\Scripts\activate
pip install -r requirements.txt
flask db upgrade

# Frontend
cd frontend
npm install
```

### Pushing Your Changes

```cmd
cd C:\Users\YourUsername\Desktop\research-module
git add .
git commit -m "Description of changes"
git push origin main
```

---

## 🔐 Important Security Notes

1. **Never commit `.env` files** - They contain sensitive passwords
2. **Change default SECRET_KEY and JWT_SECRET_KEY** in production
3. **Use strong passwords** for PostgreSQL
4. **Keep dependencies updated** regularly

---

## 📞 Getting Help

If you encounter issues:
1. Check this troubleshooting guide
2. Check the error message carefully
3. Search for the error on Google/StackOverflow
4. Ask your team members
5. Check the GitHub repository issues

---

## ✅ Setup Checklist

Use this checklist to verify your setup:

- [ ] Python 3.12.3 installed and in PATH
- [ ] PostgreSQL 15+ installed and running
- [ ] Node.js 18+ and npm installed
- [ ] Git installed
- [ ] Repository cloned
- [ ] Backend virtual environment created
- [ ] Backend dependencies installed
- [ ] PostgreSQL database created
- [ ] Database migrations run
- [ ] Sample data seeded
- [ ] Frontend dependencies installed
- [ ] Backend runs without errors (http://localhost:5000)
- [ ] Frontend runs without errors (http://localhost:5173)
- [ ] Can login with test credentials
- [ ] Can see scholar dashboard

---

## 🎉 Success!

If you've completed all steps, you should have:
- ✅ Backend running on http://localhost:5000
- ✅ Frontend running on http://localhost:5173
- ✅ PostgreSQL database with sample data
- ✅ Ability to login and use the application

**You're ready to start developing!** 🚀