@echo off
REM Start both backend and frontend services for local development

echo.
echo ========================================
echo  Garment ERP System - Local Development
echo ========================================
echo.

echo [1/2] Checking prerequisites...
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Python not found. Please install Python 3.10+
    pause
    exit /b 1
)

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Node.js not found. Please install Node.js v18+
    pause
    exit /b 1
)

echo [✓] Python and Node.js found

echo.
echo [2/2] Starting services...
echo.

REM Start backend in new window
echo Starting Backend (FastAPI on http://localhost:8000)...
start "Backend - Garment ERP" cmd /k "cd backend && python server.py"

REM Wait 3 seconds for backend to start
timeout /t 3 /nobreak

REM Start frontend in new window
echo Starting Frontend (React on http://localhost:3000)...
start "Frontend - Garment ERP" cmd /k "cd frontend && npm install --silent && npm start"

echo.
echo ========================================
echo  Services Starting...
echo ========================================
echo.
echo Frontend:  http://localhost:3000
echo Backend:   http://localhost:8000
echo API Docs:  http://localhost:8000/docs
echo.
echo Default Login:
echo   Email: admin@example.com
echo   Password: admin123
echo.
echo Note: MongoDB must be running on localhost:27017
echo.
echo Press ENTER to close this window
pause
