@echo off
echo ================================
echo   Starting Book Recommendation System
echo ================================

echo.
echo [1/4] Stopping any existing servers...

REM Kill existing processes on the ports we need
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000"') do (
    echo Stopping process on port 3000 (PID: %%a)
    taskkill /PID %%a /F >nul 2>&1
)

for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5000"') do (
    echo Stopping process on port 5000 (PID: %%a)
    taskkill /PID %%a /F >nul 2>&1
)

for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8000"') do (
    echo Stopping process on port 8000 (PID: %%a)
    taskkill /PID %%a /F >nul 2>&1
)

timeout /t 2 >nul

echo.
echo [2/4] Starting Backend Server (Node.js)...
start "Backend Server" cmd /c "cd backend && npm start"
timeout /t 3 >nul

echo.
echo [3/4] Starting ML Recommendation Service (Python)...
start "ML Service" cmd /c "cd recommendation-service && python main.py"
timeout /t 3 >nul

echo.
echo [4/4] Starting Frontend (React)...
start "Frontend" cmd /c "cd frontend && npm start"

echo.
echo ================================
echo   All services starting...
echo ================================
echo.
echo Frontend:     http://localhost:3000
echo Backend API:  http://localhost:5000  
echo ML Service:   http://localhost:8000
echo.
echo Press any key to exit this launcher...
pause >nul
