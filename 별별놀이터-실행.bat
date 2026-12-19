@echo off
cd /d "%~dp0"
echo Starting star-playground... keep this window open.
if not exist node_modules\next call npm install
call npm run dev
pause
