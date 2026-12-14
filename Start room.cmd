@echo off
cd /d "%~dp0"
where node >nul 2>nul || (start "" "%~dp0Christmas-Room.html" & exit /b)
node --env-file-if-exists=.env server.mjs --open
if errorlevel 1 start "" "%~dp0Christmas-Room.html"

