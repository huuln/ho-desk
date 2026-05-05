@echo off
title HO Desk - Starting Services
echo ========================================
echo   HO Desk - Start All Services
echo ========================================
echo.

REM Check if running with Docker or local dev
if "%1"=="docker" (
    echo [1/1] Starting Docker containers...
    docker-compose up -d
    echo.
    echo Docker containers started!
    echo - PostgreSQL: localhost:5432
    echo - Backend:    localhost:8000
    echo - Frontend:   localhost:5173
) else (
    echo [1/2] Starting Backend (eBot_Interface_Admin on port 3000)...
    start "HO Desk Backend" cmd /c "cd /d C:\Users\huuln\GIT\Code_Huu\Tosiba\eBot_Interface_Admin && npm run start:dev"

    echo [2/2] Starting Frontend (React on port 5173)...
    timeout /t 3 /nobreak > nul
    start "HO Desk Frontend" cmd /c "cd /d C:\Users\huuln\GIT\Code_Huu\Tosiba\HO Desk\web && npm run dev"

    echo.
    echo ========================================
    echo   Services Starting...
    echo ========================================
    echo.
    echo Backend:  http://localhost:3000  (eBot Admin API)
    echo Frontend: http://localhost:5173  (HO Desk Web)
    echo.
    echo Press any key to close this window...
)

pause > nul
