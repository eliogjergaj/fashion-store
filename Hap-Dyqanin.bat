@echo off
title NOVARA - serveri i dyqanit (MOS E MBYLL kete dritare)
cd /d "%~dp0"
set "PATH=C:\Program Files\nodejs;%PATH%"
echo.
echo  Duke nisur dyqanin NOVARA...
echo  Klienti:  http://localhost:3000
echo  Admin:    http://localhost:3000/admin
echo.
echo  Kjo dritare duhet te mbetet e hapur. Per ta ndaluar: mbylleni ose shtypni Ctrl+C.
echo.
start "" cmd /c "timeout /t 8 /nobreak >nul & start http://localhost:3000"
call npm run dev
pause
