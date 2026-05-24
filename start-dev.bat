@echo off
title Trackr.gg Dev Servers
echo.
echo Starting Laravel API on http://0.0.0.0:8000
echo Starting Expo (use the IP shown in the QR code terminal)
echo.
echo Keep BOTH windows open while testing the app.
echo Android emulator API: http://10.0.2.2:8000/api
echo Physical phone: use your PC Wi-Fi IP (see ipconfig), same network as phone.
echo.

start "Laravel API - DO NOT CLOSE" cmd /k "cd /d "%~dp0backend" && php artisan serve --host=0.0.0.0 --port=8000"

timeout /t 2 /nobreak >nul

start "Expo - DO NOT CLOSE" cmd /k "cd /d "%~dp0frontend" && npx expo start --host lan"

echo.
echo If your phone still cannot connect, run allow-firewall.bat as Administrator once.
pause
