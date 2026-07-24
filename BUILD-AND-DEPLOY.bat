@echo off
cd /d "%~dp0speech-app"

echo Installing dependencies (this only takes a while the first time)...
call npm install
if errorlevel 1 (
  echo npm install failed. Check errors above.
  pause
  exit /b 1
)

echo.
echo Building StudyUp...
call npm run build
if errorlevel 1 (
  echo Build failed. Check errors above.
  pause
  exit /b 1
)

echo.
echo ========================================
echo  BUILD COMPLETE!
echo  Now drag the "build" folder to Netlify:
echo  speech-app\build
echo  -^> app.netlify.com -^> studyupspeech -^> Deploys
echo ========================================
echo.
pause
