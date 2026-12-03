@echo off
chcp 65001 >nul
title Kütüphanem - Arkadaşıma Kurulum Sihirbazı
cls
echo ================================================================
echo           KÜTÜPHANEM - OTOMATİK KURULUM SİHİRBAZI
echo ================================================================
echo.
echo Bu sihirbaz bilgisayarınıza:
echo   1. ~3.5 GB'lık Kur'an, Hadis, Tefsir ve Fıkıh kütüphanesini yükleyecek,
echo   2. Kütüphanem masaüstü uygulamasını kuracaktır.
echo.
echo Devam etmek için herhangi bir tuşa basın...
pause >nul

echo.
echo [*] Varsa açık programlar kapatılıyor...
taskkill /f /im Kütüphanem.exe >nul 2>&1

echo.
echo [1/2] İslami ilimler veritabanları kopyalanıyor (Lütfen bekleyin, ~3.5 GB)...
set "TARGET_DIR=%APPDATA%\kutuphanem\data\library"
if not exist "%TARGET_DIR%" mkdir "%TARGET_DIR%"

if exist "%~dp0Kutuphane_Verisi" (
    robocopy "%~dp0Kutuphane_Verisi" "%TARGET_DIR%" *.db /MT:4 /NJH /NJS /NDL /NC /NS
    echo       -> Tüm tefsirler, hadisler, fıkıh eserleri ve lügat başarıyla yerleştirildi!
) else (
    echo [HATA] Kutuphane_Verisi klasörü bulunamadı!
    echo Lütfen ZIP dosyasını klasöre çıkarttığınızdan emin olun.
    pause
    exit /b 1
)

echo.
echo [2/2] Kütüphanem masaüstü programı kuruluyor...
set "SETUP_EXE=%~dp0Kütüphanem Setup 0.1.12.exe"
if not exist "%SETUP_EXE%" (
    for %%f in ("%~dp0*Setup*.exe") do set "SETUP_EXE=%%f"
)

if exist "%SETUP_EXE%" (
    echo       Kurulum dosyası başlatılıyor: "%SETUP_EXE%"
    start /wait "" "%SETUP_EXE%" /S
    echo       -> Program başarıyla kuruldu.
) else (
    echo [UYARI] Kurulum dosyası bulunamadı, ancak kütüphane verileri hazırlandı.
)

echo.
echo ================================================================
echo KURULUM TAMAMLANDI!
echo ================================================================
echo Kütüphanem artık bilgisayarınızda tamamen çevrimdışı çalışmaya hazır.
echo.
set "EXE_PATH=%LOCALAPPDATA%\Programs\kutuphanem\Kütüphanem.exe"
if exist "%EXE_PATH%" (
    echo Program başlatılıyor...
    start "" "%EXE_PATH%"
)
echo.
echo Tamamlamak için bir tuşa basın.
pause >nul
