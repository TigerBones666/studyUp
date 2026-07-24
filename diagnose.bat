@echo off
cd /d "%~dp0speech-app"
echo Running build, please wait... > "%~dp0diagnose-log.txt"
call npm run build >> "%~dp0diagnose-log.txt" 2>&1
echo BUILD_EXIT_CODE=%errorlevel% >> "%~dp0diagnose-log.txt"
echo ---DONE--- >> "%~dp0diagnose-log.txt"
notepad "%~dp0diagnose-log.txt"
