@echo off
title HO Desk - Restarting Services
echo ========================================
echo   HO Desk - Restart All Services
echo ========================================
echo.

echo Stopping services...
call stop.bat nopause

timeout /t 2 /nobreak > nul

echo.
echo Starting services...
call start.bat

pause > nul
