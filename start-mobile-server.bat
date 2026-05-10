@echo off
cd /d "%~dp0"
echo Private CV Builder mobile server
echo.
echo Open this address on your phone if it is on the same Wi-Fi:
powershell -NoProfile -Command "Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.PrefixOrigin -ne 'WellKnown' } | Select-Object -First 1 -ExpandProperty IPAddress | ForEach-Object { 'http://' + $_ + ':4173/index.html' }"
echo.
echo Keep this window open while using the app on your phone.
echo Press Ctrl+C to stop.
python -m http.server 4173 --bind 0.0.0.0
