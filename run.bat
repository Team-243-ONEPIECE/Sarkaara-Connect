@echo off
cd /d "%~dp0"
python -m venv .venv
call .venv\Scripts\activate.bat
pip install -q -r requirements.txt gTTS
python app.py
pause
