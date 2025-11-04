@echo off
echo ========================================
echo IIT Mandi Research Portal - Quick Setup
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH
    echo Please install Python 3.12.3 from https://www.python.org/downloads/release/python-3123/
    pause
    exit /b 1
)

echo [OK] Python is installed
python --version
echo.

REM Check if PostgreSQL is installed
psql --version >nul 2>&1
if errorlevel 1 (
    echo [WARNING] PostgreSQL psql command not found
    echo Please ensure PostgreSQL is installed and added to PATH
    echo.
    set /p CONTINUE="Continue anyway? (y/n): "
    if /i not "%CONTINUE%"=="y" exit /b 1
)

echo.
echo ========================================
echo BACKEND SETUP
echo ========================================
echo.

REM Navigate to backend directory
cd backend
if errorlevel 1 (
    echo [ERROR] backend directory not found
    echo Please run this script from the research-module root directory
    pause
    exit /b 1
)

REM Create virtual environment if it doesn't exist
if not exist "rp" (
    echo Creating virtual environment...
    python -m venv rp
    if errorlevel 1 (
        echo [ERROR] Failed to create virtual environment
        pause
        exit /b 1
    )
    echo [OK] Virtual environment created
) else (
    echo [OK] Virtual environment already exists
)
echo.

REM Activate virtual environment
echo Activating virtual environment...
call rp\Scripts\activate.bat
if errorlevel 1 (
    echo [ERROR] Failed to activate virtual environment
    pause
    exit /b 1
)
echo [OK] Virtual environment activated
echo.

REM Upgrade pip
echo Upgrading pip...
python -m pip install --upgrade pip >nul 2>&1
echo [OK] pip upgraded
echo.

REM Install dependencies
echo Installing Python dependencies...
echo This may take several minutes...
pip install -r requirements.txt
if errorlevel 1 (
    echo [ERROR] Failed to install some dependencies
    echo Trying to install psycopg2-binary separately...
    pip install psycopg2-binary==2.9.9
)
echo [OK] Dependencies installed
echo.

REM Create upload directories
echo Creating upload directories...
if not exist "uploads\documents" mkdir uploads\documents
if not exist "uploads\progress_reports" mkdir uploads\progress_reports
if not exist "uploads\thesis" mkdir uploads\thesis
echo [OK] Upload directories created
echo.

REM Check for .env file
if not exist ".env" (
    echo [WARNING] .env file not found
    echo Please create a .env file with your configuration
    echo See .env.example or WINDOWS_SETUP_GUIDE.md for details
    echo.
    pause
)

REM Database setup
echo.
echo ========================================
echo DATABASE SETUP
echo ========================================
echo.
echo Please ensure:
echo 1. PostgreSQL is installed and running
echo 2. You have created the database: iit_mandi_research
echo 3. Your .env file has the correct DATABASE_URL
echo.
set /p DB_READY="Is the database ready? (y/n): "
if /i not "%DB_READY%"=="y" (
    echo.
    echo To create the database, run these commands:
    echo   psql -U postgres
    echo   CREATE DATABASE iit_mandi_research;
    echo   \q
    echo.
    pause
    exit /b 1
)

echo.
echo Running database migrations...
flask db init >nul 2>&1
flask db migrate -m "Initial migration" >nul 2>&1
flask db upgrade
if errorlevel 1 (
    echo [ERROR] Database migration failed
    echo Please check your DATABASE_URL in .env file
    pause
    exit /b 1
)
echo [OK] Database migrations completed
echo.

REM Seed data
set /p SEED="Would you like to seed sample data? (y/n): "
if /i "%SEED%"=="y" (
    echo Seeding database...
    python seed.py
    if errorlevel 1 (
        echo [WARNING] Seeding failed or seed.py not found
    ) else (
        echo [OK] Sample data seeded
    )
)

echo.
echo ========================================
echo BACKEND SETUP COMPLETE!
echo ========================================
echo.
echo To start the backend server:
echo   cd backend
echo   rp\Scripts\activate
echo   python run.py
echo.

REM Return to root directory
cd ..

echo.
echo ========================================
echo FRONTEND SETUP
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js is installed
node --version
npm --version
echo.

REM Navigate to frontend directory
cd frontend
if errorlevel 1 (
    echo [ERROR] frontend directory not found
    pause
    exit /b 1
)

REM Install dependencies
echo Installing Node.js dependencies...
echo This may take several minutes...
npm install
if errorlevel 1 (
    echo [ERROR] Failed to install frontend dependencies
    pause
    exit /b 1
)
echo [OK] Frontend dependencies installed
echo.

REM Check for .env file
if not exist ".env" (
    echo Creating frontend .env file...
    echo VITE_API_URL=http://localhost:5000/api > .env
    echo [OK] .env file created
)

echo.
echo ========================================
echo SETUP COMPLETE!
echo ========================================
echo.
echo To start the application:
echo.
echo 1. Backend (Terminal 1):
echo    cd backend
echo    rp\Scripts\activate
echo    python run.py
echo.
echo 2. Frontend (Terminal 2):
echo    cd frontend
echo    npm run dev
echo.
echo 3. Open browser: http://localhost:5173
echo.
echo Test credentials:
echo   Scholar: scholar@iitmandi.ac.in / scholar123
echo   Guide: guide@iitmandi.ac.in / guide123
echo   Admin: admin@iitmandi.ac.in / admin123
echo.
pause