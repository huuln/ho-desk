@echo off
title HO Desk - Stopping Services
echo ========================================
echo   HO Desk - Stop All Services
echo ========================================
echo.

if "%1"=="docker" (
    echo Stopping Docker containers...
    docker-compose down
    echo Docker containers stopped!
) else (
    echo Stopping Node.js processes...

    REM Kill processes on port 3000 (Backend)
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do (
        echo Stopping Backend (PID: %%a)...
        taskkill /F /PID %%a 2>nul
    )

    REM Kill processes on port 5173 (Frontend Vite)
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5173 ^| findstr LISTENING') do (
        echo Stopping Frontend (PID: %%a)...
        taskkill /F /PID %%a 2>nul
    )

    REM Alternative: Kill all node processes (more aggressive)
    REM taskkill /F /IM node.exe 2>nul

    echo.
    echo ========================================
    echo   All Services Stopped
    echo ========================================
)

echo.
echo Press any key to close...
pause > nul
