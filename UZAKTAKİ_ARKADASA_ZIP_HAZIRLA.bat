@echo off
chcp 65001 >nul
title Kütüphanem - Uzaktaki Arkadaşın İçin İndirme Paketi (ZIP) Hazırlayıcı
cls
echo ================================================================
echo    KÜTÜPHANEM - UZAKTAKİ ARKADAŞ İÇİN ZIP PAKETİ HAZIRLAYICI
echo ================================================================
echo.
echo Bu araç:
echo   1. Kurulum dosyasını ve 3.5 GB'lık kütüphaneyi bir araya getirir.
echo   2. Tek bir sıkıştırılmış ZIP dosyası haline getirir (Masaüstüne kaydeder).
echo   3. Böylece dosyayı Google Drive, WeTransfer veya Yandex Disk'e
echo      yükleyip indirme linkini arkadaşına atabilirsin.
echo.
pause

set "TEMP_DIR=%TEMP%\Kutuphanem_Paket_Temp"
set "OUTPUT_ZIP=%USERPROFILE%\Desktop\Kutuphanem_Kurulum_Paketi.zip"

echo.
echo [1/4] Geçici paket klasörü hazırlanıyor...
if exist "%TEMP_DIR%" rd /s /q "%TEMP_DIR%"
mkdir "%TEMP_DIR%\Kutuphanem_Kurulum\Kutuphane_Verisi"

echo.
echo [2/4] Kurulum dosyası ve betikler ekleniyor...
copy "%~dp0app\dist\Kütüphanem Setup 0.1.12.exe" "%TEMP_DIR%\Kutuphanem_Kurulum\" /y >nul
copy "%~dp0scripts\Arkadasima_Kur.bat" "%TEMP_DIR%\Kutuphanem_Kurulum\1-TIKLA_ARKADASINA_KUR.bat" /y >nul

(
echo ================================================================
echo KÜTÜPHANEM - KURULUM TALİMATI
echo ================================================================
echo.
echo 1. Bu ZIP dosyasını klasöre çıkart (Sağ tık -^> Tümünü Ayıkla^).
echo 2. "1-TIKLA_ARKADASINA_KUR.bat" dosyasına ÇİFT TIKLA.
echo 3. Kurulum otomatik olarak uygulamayı kuracak ve 3.5 GB'lık
echo    İslami ilimler arşivini bilgisayarına yükleyecektir.
echo.
echo İyi okumalar!
) > "%TEMP_DIR%\Kutuphanem_Kurulum\NASIL_KURULUR.txt"

echo.
echo [3/4] Kütüphane veritabanları kopyalanıyor...
robocopy "%APPDATA%\kutuphanem\data\library" "%TEMP_DIR%\Kutuphanem_Kurulum\Kutuphane_Verisi" *.db /MT:4 /NJH /NJS /NDL /NC /NS

echo.
echo [4/4] Dosyalar ZIP olarak sıkıştırılıyor (Lütfen bekleyin, bu işlem 1-2 dakika sürebilir)...
if exist "%OUTPUT_ZIP%" del "%OUTPUT_ZIP%"
pushd "%TEMP_DIR%"
tar -a -c -f "%OUTPUT_ZIP%" Kutuphanem_Kurulum
popd

rd /s /q "%TEMP_DIR%"

echo.
echo ================================================================
echo TEBRİKLER! ZIP PAKETİ MASAÜSTÜNDE OLUŞTURULDU:
echo %OUTPUT_ZIP%
echo ================================================================
echo.
echo Şimdi bu ZIP dosyasını:
echo   - Google Drive (drive.google.com)
echo   - WeTransfer (wetransfer.com) veya
echo   - Mega.nz
echo gibi bir bulut servisine yükleyip indirme linkini arkadaşına atabilirsin.
echo.
pause
