@echo off
cd /d "%~dp0"
if not exist node_modules\next call npm ci --no-audit --no-fund
call npm run local -- --open
