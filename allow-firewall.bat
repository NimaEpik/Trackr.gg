@echo off
echo Adding Windows Firewall rule for Laravel port 8000...
netsh advfirewall firewall add rule name="Trackr.gg Laravel API" dir=in action=allow protocol=TCP localport=8000
netsh advfirewall firewall add rule name="Trackr.gg Laravel API Out" dir=out action=allow protocol=TCP localport=8000
echo.
echo Done. If you see "Ok." the rule was added.
echo Run start-dev.bat and try the app again.
pause
