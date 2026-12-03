@echo off
chcp 65001 >nul
cd /d "%~dp0"
node scripts\wifi_apk_server.mjs
pause
