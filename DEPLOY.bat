@echo off
cd /d "%~dp0speech-app"

echo Installing dependencies...
echo.
call npm install

if %errorlevel% neq 0 (
  echo.
  echo *** NPM INSTALL FAILED - check errors above ***
  pause
  exit /b 1
)

echo.
echo Building StudyUp...
echo.
call npm run build

if %errorlevel% neq 0 (
  echo.
  echo *** BUILD FAILED - check errors above ***
  pause
  exit /b 1
)

echo.
echo ========================================
echo  BUILD COMPLETE!
echo  Now drag the "build" folder to Netlify:
echo  speech-app\build
echo  -> app.netlify.com -> studyupspeech -> Deploys
echo ========================================
echo.
pause
