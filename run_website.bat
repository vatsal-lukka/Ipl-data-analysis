@echo off
cd /d "%~dp0website"
echo Starting IPL Data Analysis Dashboard...
echo Open this link in your browser:
echo http://localhost:8000
python -m http.server 8000
pause
