@echo off
cd /d "%~dp0speech-app"
echo Starting StudyUp...
start http://localhost:3000
npm start
pause
