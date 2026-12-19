@echo off
cd /d "%~dp0"
set WRANGLER_LOG_PATH=.wrangler\wrangler.log
echo Starting dev server... keep this window open.
call npx vinext dev --port 5173
pause
