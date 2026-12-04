@echo off
cd /d "%~dp0"
call npm ci || exit /b 1
call npx expo install expo-updates || exit /b 1
call npx expo-doctor
pause
