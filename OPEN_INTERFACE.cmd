@echo off
setlocal
cd /d "%~dp0"
if not exist node_modules (
  echo Po instalohen paketat e nevojshme...
  call npm install
  if errorlevel 1 (
    echo Instalimi deshtoi. Kontrolloni lidhjen dhe provoni perseri.
    pause
    exit /b 1
  )
)
start "Kalkulatori" /min cmd /c "npm run dev"
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:5173
exit /b 0
