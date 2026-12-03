@echo off
chcp 65001 >nul
title Kütüphanem - Flash Bellek Hazırlama
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\flash_hazirla.ps1"
