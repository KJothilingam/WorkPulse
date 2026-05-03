@echo off
setlocal
title Work Tracker — launcher
cd /d "%~dp0"

echo.
echo  Starting Work Tracker (API + Angular dev server)...
echo  - API:     http://localhost:8080
echo  - App:     http://localhost:4200
echo.
echo  Two new windows will open. Keep them running while you use the app.
echo  MySQL must be up and application.yml must match your DB.
echo.

rem Backend: Spring Boot
start "Work Tracker — API (8080)" /D "%~dp0work-tracker-backend" cmd /k mvn spring-boot:run

rem Give the JVM a moment to begin before the dev server (optional)
timeout /t 2 /nobreak >nul

rem Frontend: Angular (proxies /api to 8080)
start "Work Tracker — UI (4200)" /D "%~dp0work-tracker-frontend" cmd /k npm start

rem Open the app after a short wait for first compile (adjust if your machine is slower)
timeout /t 12 /nobreak >nul
start "" "http://localhost:4200"

echo  Browser opens at http://localhost:4200 — refresh if it loads before Angular is ready.
echo  Close the two server windows when you are done.
echo.
timeout /t 5 /nobreak >nul
