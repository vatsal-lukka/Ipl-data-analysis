@echo off
cd /d "%~dp0"
echo Running IPL data preprocessing...
python python\preprocess.py
pause
