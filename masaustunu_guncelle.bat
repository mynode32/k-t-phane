@echo off
chcp 65001 >nul
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0masaustunu_guncelle.ps1"
if errorlevel 1 (
  echo.
  echo Bir hata olustu. Yukaridaki mesaji kontrol edin.
  pause
)
