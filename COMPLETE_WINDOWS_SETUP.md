# 🚀 IIT Mandi Research Portal - Complete Windows Setup Guide

**For Windows Users - Step-by-Step Setup from GitHub**

---

## 📋 Table of Contents

1. [Prerequisites Installation](#1-prerequisites-installation)
2. [Clone Repository from GitHub](#2-clone-repository-from-github)
3. [Backend Setup](#3-backend-setup)
4. [PostgreSQL Database Setup](#4-postgresql-database-setup)
5. [Frontend Setup](#5-frontend-setup)
6. [Running the Application](#6-running-the-application)
7. [Testing the Application](#7-testing-the-application)
8. [Troubleshooting](#8-troubleshooting)
9. [Daily Development Workflow](#9-daily-development-workflow)

---

## ⏱️ Estimated Time: 30-45 minutes

---

## 1️⃣ Prerequisites Installation

### 1.1 Install Python 3.12.3

**Why?** Backend is built with Python Flask

**Steps:**

1. **Download Python:**
   - Go to: https://www.python.org/downloads/release/python-3123/
   - Scroll to "Files" section
   - Download: **Windows installer (64-bit)**

2. **Install Python:**
   - Run the downloaded `.exe` file
   - ✅ **CRITICAL**: Check the box "Add Python 3.12 to PATH"
   - Click "Install Now"
   - Wait for installation to complete
   - Click "Close"

3. **Verify Installation:**
   
   Open **Command Prompt** (press `Win + R`, type `cmd`, press Enter):
   
   ```cmd
   python --version
   ```
   
   Should show: `Python 3.12.3`
   
   If it shows a different version or error, Python is not in PATH. Reinstall and check the PATH option.

---

### 1.2 Install PostgreSQL 15+

**Why?** Database for storing all application data

**Steps:**

1. **Download PostgreSQL:**
   - Go to: https://www.postgresql.org/download/windows/
   - Download the latest version (15 or higher)

2. **Install PostgreSQL:**
   - Run the installer
   - Click "Next" through the setup
   - **IMPORTANT**: When asked for a password, set: `postgres123` (or remember your own)
   - Default port: `5432` (keep this)
   - Install all components (PostgreSQL Server, pgAdmin 4, Command Line Tools)
   - Click "Finish"

3. **Add PostgreSQL to PATH:**
   
   - Press `Win` key and search: **"Environment Variables"**
   - Click "Edit the system environment variables"
   - Click "Environment Variables" button
   - Under "System variables", find "Path", click "Edit"
   - Click "New"
   - Add: `C:\Program Files\PostgreSQL\15\bin` (adjust version if different)
   - Click OK on all windows
   - **Close and reopen Command Prompt**

4. **Verify Installation:**
   
   Open a **NEW Command Prompt**:
   
   ```cmd
   psql --version
   ```
   
   Should show: `psql (PostgreSQL) 15.x`

5. **Start PostgreSQL Service:**
   
   ```cmd
   net start postgresql-x64-15
   ```
   
   Or using Services:
   - Press `Win + R`, type `services.msc`, press Enter
   - Find `postgresql-x64-15`
   - Right-click → Start (if not running)

---

### 1.3 Install Node.js 18+

**Why?** Frontend is built with React/Vite

**Steps:**

1. **Download Node.js:**
   - Go to: https://nodejs.org/
   - Download the **LTS version** (18.x or higher recommended)

2. **Install Node.js:**
   - Run the installer
   - Accept all defaults
   - Click "Finish"

3. **Verify Installation:**
   
   ```cmd
   node --version
   npm --version
   ```
   
   Should show versions like:
   ```
   v18.x.x
   9.x.x
   ```

---

### 1.4 Install Git

**Why?** To clone the repository and manage code

**Steps:**

1. **Download Git:**
   - Go to: https://git-scm.com/download/windows
   - Download and run installer

2. **Install Git:**
   - Use all default settings
   - Click "Next" through all steps
   - Click "Install" and "Finish"

3. **Configure Git (First Time Only):**
   
   ```cmd
   git config --global user.name "Your Name"
   git config --global user.email "your-email@example.com"
   ```

4. **Verify Installation:**
   
   ```cmd
   git --version
   ```
   
   Should show: `git version 2.x.x`

---

## 2️⃣ Clone Repository from GitHub

### 2.1 Choose a Location

Pick where you want to store the project. For example: `C:\Users\YourName\Desktop\`

### 2.2 Open Command Prompt in That Location

**Option A:** Using File Explorer:
1. Navigate to your chosen folder in File Explorer
2. Click in the address bar
3. Type `cmd` and press Enter

**Option B:** Using Command Prompt:
```cmd
cd C:\Users\YourName\Desktop
```

### 2.3 Clone the Repository

```cmd
git clone https://github.com/Shrestha-Kumar/research-module.git
```

You'll see:
```
Cloning into 'research-module'...
remote: Enumerating objects: ...
remote: Counting objects: 100%
Receiving objects: 100%
Resolving deltas: 100%
```

### 2.4 Navigate into Project

```cmd
cd research-module
dir
```

You should see:
```
backend
frontend
.gitignore
README.md
WINDOWS_SETUP_GUIDE.md
quick_setup_windows.bat
```

---

## 3️⃣ Backend Setup

### 3.1 Navigate to Backend Directory

```cmd
cd backend
```

### 3.2 Create Virtual Environment

```cmd
python -m venv rp
```

This creates an isolated Python environment. You'll see a new `rp` folder.

### 3.3 Activate Virtual Environment

```cmd
rp\Scripts\activate
```

Your prompt should change to show `(rp)` at the beginning:
```
(rp) C:\...\research-module\backend>
```

**Important:** Keep this terminal open and the virtual environment activated for all backend commands!

### 3.4 Upgrade pip

```cmd
python -m pip install --upgrade pip
```

### 3.5 Install Python Dependencies

```cmd
pip install -r requirements.txt
```

This will install all required packages. Takes 2-5 minutes.

**If you get psycopg2 error:**
```cmd
pip install psycopg2-binary==2.9.9
```

### 3.6 Create Upload Directories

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

### 3.7 Create `.env` Configuration File

Create a file named `.env` in the `backend` folder.

**Option A:** Using Command Prompt:
```cmd
copy .env.example .env
notepad .env
```

**Option B:** Using VS Code or any text editor, create `backend\.env` with this content:

```env
# Flask Configuration
FLASK_APP=run.py
FLASK_ENV=development
DEBUG=True

# Security Keys (Change these in production!)
SECRET_KEY=dev-secret-key-change-this-later
JWT_SECRET_KEY=dev-jwt-secret-change-this-later

# Database Configuration
# IMPORTANT: Replace YOUR_PASSWORD with your PostgreSQL password
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/iit_mandi_research

# Email Configuration (Optional - for notifications)
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=True
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-gmail-app-password

# Upload Configuration
UPLOAD_FOLDER=uploads
MAX_CONTENT_LENGTH=16777216

# CORS Settings
CORS_ORIGINS=http://localhost:5173
```

**CRITICAL:** Change `YOUR_PASSWORD` to the password you set during PostgreSQL installation!

Example:
```env
DATABASE_URL=postgresql://postgres:postgres123@localhost:5432/iit_mandi_research
```

Save and close the file.

---

## 4️⃣ PostgreSQL Database Setup

### 4.1 Open PostgreSQL Command Line

```cmd
psql -U postgres
```

Enter your PostgreSQL password when prompted.

You'll see:
```
psql (15.x)
Type "help" for help.

postgres=#
```

### 4.2 Create Database

```sql
CREATE DATABASE iit_mandi_research;
```

You should see: `CREATE DATABASE`

### 4.3 Verify Database Created

```sql
\l
```

You should see `iit_mandi_research` in the list.

### 4.4 Exit PostgreSQL

```sql
\q
```

### 4.5 Initialize Database Schema

Make sure you're in the `backend` folder with `(rp)` virtual environment active:

```cmd
flask db init
flask db migrate -m "Initial migration"
flask db upgrade
```

You should see:
```
INFO  [alembic.runtime.migration] Running upgrade -> xxx, Initial migration
```

### 4.6 Seed Sample Data (Optional but Recommended)

```cmd
python seed.py
```

This creates test accounts:
- **Scholar**: `scholar@iitmandi.ac.in` / `scholar123`
- **Guide**: `guide@iitmandi.ac.in` / `guide123`
- **Admin**: `admin@iitmandi.ac.in` / `admin123`

---

## 5️⃣ Frontend Setup

### 5.1 Open a NEW Command Prompt

**Important:** Keep the backend terminal open! Open a second Command Prompt.

Navigate to the frontend directory:

```cmd
cd C:\Users\YourName\Desktop\research-module\frontend
```

(Replace the path with your actual path)

### 5.2 Install Node Dependencies

```cmd
npm install
```

This will take 3-5 minutes. You'll see:
```
added xxx packages in 3m
```

**If you get errors:**
```cmd
npm cache clean --force
npm install
```

### 5.3 Verify `.env` File Exists

Check if `frontend\.env` exists:

```cmd
dir .env
```

If it doesn't exist, create it:

```cmd
echo VITE_API_URL=http://localhost:5000/api > .env
echo VITE_SOCKET_URL=http://localhost:5000 >> .env
```

Or create manually with this content:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## 6️⃣ Running the Application

You need **TWO terminal windows** - one for backend, one for frontend.

### 6.1 Start Backend (Terminal 1)

```cmd
cd C:\Users\YourName\Desktop\research-module\backend
rp\Scripts\activate
python run.py
```

You should see:
```
 * Serving Flask app 'run.py'
 * Debug mode: on
WARNING: This is a development server.
 * Running on http://127.0.0.1:5000
 * Running on http://192.168.x.x:5000
Press CTRL+C to quit
```

**Leave this terminal running!**

### 6.2 Start Frontend (Terminal 2 - New Window)

Open a **NEW** Command Prompt:

```cmd
cd C:\Users\YourName\Desktop\research-module\frontend
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
  ➜  press h + enter to show help
```

**Leave this terminal running!**

### 6.3 Open Application in Browser

Open your web browser and go to:

```
http://localhost:5173
```

You should see the login page! 🎉

---

## 7️⃣ Testing the Application

### 7.1 Test Backend API

Open browser and go to:
```
http://localhost:5000/api/health
```

Should show: `{"status": "healthy"}`

### 7.2 Login to Application

Go to: `http://localhost:5173/login`

**Test Credentials (if you ran seed.py):**

**As Scholar:**
- Email: `scholar@iitmandi.ac.in`
- Password: `scholar123`

**As Guide:**
- Email: `guide@iitmandi.ac.in`
- Password: `guide123`

**As Admin:**
- Email: `admin@iitmandi.ac.in`
- Password: `admin123`

### 7.3 Test Features

After logging in as Scholar:
- ✅ View dashboard
- ✅ Submit progress report
- ✅ Apply for leave
- ✅ View meetings
- ✅ Request documents

---

## 8️⃣ Troubleshooting

### Problem: `python: command not found`

**Solution:**
- Python not in PATH
- Reinstall Python, check "Add Python to PATH"
- Restart Command Prompt

---

### Problem: `psql: command not found`

**Solution:**
1. Add PostgreSQL to PATH (see section 1.2 step 3)
2. Restart Command Prompt
3. Try again

---

### Problem: `Could not connect to database`

**Solutions:**

1. **Check PostgreSQL is running:**
   ```cmd
   sc query postgresql-x64-15
   ```
   If not running:
   ```cmd
   net start postgresql-x64-15
   ```

2. **Check password in `.env` file:**
   - Open `backend\.env`
   - Make sure `DATABASE_URL` has correct password
   - Example: `postgresql://postgres:postgres123@localhost:5432/iit_mandi_research`

3. **Check database exists:**
   ```cmd
   psql -U postgres -l
   ```
   Should show `iit_mandi_research` in the list

---

### Problem: `ModuleNotFoundError: No module named 'flask'`

**Solution:**
- Virtual environment not activated
- Activate it:
  ```cmd
  cd backend
  rp\Scripts\activate
  ```
- You should see `(rp)` in your prompt

---

### Problem: `Port 5000 already in use`

**Solution:**

Find and kill the process:
```cmd
netstat -ano | findstr :5000
taskkill /PID [PID_NUMBER] /F
```

Replace `[PID_NUMBER]` with the actual number from the first command.

---

### Problem: `npm: command not found`

**Solution:**
- Node.js not installed or not in PATH
- Reinstall Node.js
- Restart Command Prompt

---

### Problem: Frontend shows "Network Error"

**Solutions:**

1. **Check backend is running:**
   - Go to: http://localhost:5000
   - Should show something (not error)

2. **Check `.env` file in frontend:**
   - Open `frontend\.env`
   - Should have: `VITE_API_URL=http://localhost:5000/api`

3. **Clear browser cache:**
   - Press `Ctrl + Shift + Delete`
   - Clear cache
   - Reload page

4. **Restart both servers:**
   - Stop backend (Ctrl+C in backend terminal)
   - Stop frontend (Ctrl+C in frontend terminal)
   - Start backend again
   - Start frontend again

---

### Problem: `psycopg2` installation failed

**Solution:**
```cmd
pip install psycopg2-binary==2.9.9
```

---

### Problem: Database migration errors

**Solution:**

Reset migrations:
```cmd
cd backend
rp\Scripts\activate
rmdir /s migrations
flask db init
flask db migrate -m "Initial migration"
flask db upgrade
```

---

### Problem: `EADDRINUSE: Port 5173 already in use`

**Solution:**

Kill the process:
```cmd
netstat -ano | findstr :5173
taskkill /PID [PID_NUMBER] /F
```

Or use a different port:
```cmd
npm run dev -- --port 3000
```

Then access at: http://localhost:3000

---

## 9️⃣ Daily Development Workflow

### Starting Work Each Day

**Every time you want to work on the project:**

**Terminal 1 - Backend:**
```cmd
cd C:\Users\YourName\Desktop\research-module\backend
rp\Scripts\activate
python run.py
```

**Terminal 2 - Frontend:**
```cmd
cd C:\Users\YourName\Desktop\research-module\frontend
npm run dev
```

**Browser:**
```
http://localhost:5173
```

---

### Before Starting Work - Pull Latest Changes

If working in a team:

```cmd
cd C:\Users\YourName\Desktop\research-module
git pull origin main
```

After pulling, if there are new dependencies:

**Backend:**
```cmd
cd backend
rp\Scripts\activate
pip install -r requirements.txt
flask db upgrade
```

**Frontend:**
```cmd
cd frontend
npm install
```

---

### After Making Changes - Push to GitHub

```cmd
cd C:\Users\YourName\Desktop\research-module

# Check what changed
git status

# Add your changes
git add .

# Commit with a message
git commit -m "Description of your changes"

# Push to GitHub
git push origin main
```

---

### Stopping the Application

**To stop backend:**
- Go to backend terminal
- Press `Ctrl + C`

**To stop frontend:**
- Go to frontend terminal
- Press `Ctrl + C`

**To exit virtual environment:**
```cmd
deactivate
```

---

## 🎯 Quick Reference Commands

### Backend Commands
```cmd
# Navigate to backend
cd backend

# Activate virtual environment
rp\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
flask db upgrade

# Seed database
python seed.py

# Start server
python run.py

# Exit virtual environment
deactivate
```

### Frontend Commands
```cmd
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Git Commands
```cmd
# Pull latest changes
git pull origin main

# Check status
git status

# Add all changes
git add .

# Commit changes
git commit -m "Your message"

# Push to GitHub
git push origin main
```

### Database Commands
```cmd
# Connect to PostgreSQL
psql -U postgres

# List databases
\l

# Connect to database
\c iit_mandi_research

# List tables
\dt

# Exit
\q
```

---

## ✅ Setup Complete Checklist

Use this to verify your setup:

### Prerequisites
- [ ] Python 3.12.3 installed (`python --version`)
- [ ] PostgreSQL 15+ installed (`psql --version`)
- [ ] PostgreSQL service running
- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Git installed (`git --version`)

### Repository
- [ ] Repository cloned from GitHub
- [ ] Can see `backend` and `frontend` folders

### Backend
- [ ] Virtual environment created (`rp` folder exists)
- [ ] Virtual environment activated (see `(rp)` in prompt)
- [ ] Dependencies installed (`pip list` shows Flask, etc.)
- [ ] `.env` file created with correct database password
- [ ] Upload directories created
- [ ] Database created (`iit_mandi_research`)
- [ ] Migrations run successfully
- [ ] Sample data seeded (optional)
- [ ] Backend runs without errors (`python run.py`)
- [ ] Backend accessible at http://localhost:5000

### Frontend
- [ ] Dependencies installed (`node_modules` folder exists)
- [ ] `.env` file exists
- [ ] Frontend runs without errors (`npm run dev`)
- [ ] Frontend accessible at http://localhost:5173

### Application
- [ ] Can access login page
- [ ] Can login with test credentials
- [ ] Can see scholar dashboard
- [ ] No console errors in browser (F12)

---

## 🎉 Success!

If all checkboxes are checked, congratulations! Your setup is complete and you're ready to develop! 🚀

### What's Next?

1. **Explore the application** with different user roles
2. **Read the codebase** to understand the structure
3. **Pick a task** from your project board
4. **Start developing** new features
5. **Commit and push** your changes regularly

### Need Help?

- Check the [Troubleshooting](#8-troubleshooting) section
- Ask your team members
- Check GitHub issues
- Review code comments and documentation

---

## 📞 Support

If you encounter issues not covered here:

1. Check error messages carefully
2. Google the specific error
3. Check Stack Overflow
4. Ask team members in your communication channel
5. Create an issue on GitHub with:
   - Error message
   - Steps to reproduce
   - Your system information
   - Screenshots if applicable

---

## 🔐 Security Reminders

1. **Never commit `.env` files** - They contain passwords
2. **Never share your PostgreSQL password** publicly
3. **Change default passwords** in production
4. **Keep dependencies updated** regularly
5. **Use strong passwords** for production deployment

---

**Happy Coding! 🎓💻**

*Last Updated: November 2024*
*Version: 1.0*