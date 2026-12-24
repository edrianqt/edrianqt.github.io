@echo off
cd /d "%~dp0"
set PORT=4177
echo Open http://127.0.0.1:4177/ in your browser. Press Ctrl+C to stop.
node tools/preview.mjs
pause
