@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 24.23.0 or later from https://nodejs.org/ first.
  pause
  exit /b 1
)
if not exist node_modules (
  call npm install --no-audit --no-fund
  if errorlevel 1 goto :failed
)
call npm run dist:win
if errorlevel 1 goto :failed
echo.
echo Build completed. Check the dist folder for the Windows installer and portable EXE.
pause
exit /b 0
:failed
echo Build failed. Read the error above, check the internet connection, and try again.
pause
exit /b 1
endlocal
