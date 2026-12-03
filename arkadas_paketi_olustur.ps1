$ErrorActionPreference = "Stop"

$ProjectRoot = $PSScriptRoot
$AppDir = Join-Path $ProjectRoot "app"
$UnpackedDir = Join-Path $AppDir "dist\win-unpacked"
$SourceLibDir = Join-Path $env:APPDATA "kutuphanem\data\library"
$OutFolder = Join-Path $ProjectRoot "Kutuphanem-Masaustu-Paylasim"
$OutZip = Join-Path $ProjectRoot "Kutuphanem-Masaustu-Paylasim.zip"

Write-Host "======================================================" -ForegroundColor Cyan
Write-Host "  KUTUPHANEM — ARKADASLAR ICIN EKSIKSIZ MASAUSTU PAKETI" -ForegroundColor Cyan
Write-Host "======================================================" -ForegroundColor Cyan

Write-Host "[1/5] Acik Kutuphanem varsa kapatiliyor (DB kilitlenmesin)..." -ForegroundColor Yellow
Get-CimInstance Win32_Process | Where-Object {
  $_.ExecutablePath -and $_.ExecutablePath -like "*kutuphanem*"
} | ForEach-Object {
  Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
}
Start-Sleep -Milliseconds 800

Write-Host "[2/5] Guncel Masaustu derleniyor (electron-vite + win-unpacked)..." -ForegroundColor Yellow
Push-Location $AppDir
try {
  npm run build
  if ($LASTEXITCODE -ne 0) { throw "npm run build basarisiz oldu." }
  npx electron-builder --win --dir
  if ($LASTEXITCODE -ne 0) { throw "electron-builder basarisiz oldu." }
} finally {
  Pop-Location
}

Write-Host "[3/5] Tasinabilir (Portable) klasor hazirlaniyor..." -ForegroundColor Yellow
if (Test-Path $OutFolder) { Remove-Item -Recurse -Force $OutFolder }
New-Item -ItemType Directory -Force -Path $OutFolder | Out-Null
robocopy $UnpackedDir $OutFolder /E /NFL /NDL /NJH /NJS /R:2 /W:1 | Out-Null
if ($LASTEXITCODE -ge 8) { throw "Uygulama dosyalari kopyalanamadi (robocopy $LASTEXITCODE)." }

Write-Host "[4/5] Tum 3.67 GB kutuphane veritabanlari pakete ekleniyor..." -ForegroundColor Yellow
$DestLibDir = Join-Path $OutFolder "data\library"
New-Item -ItemType Directory -Force -Path $DestLibDir | Out-Null
$DbFiles = @("catalog.db", "quran.db", "tefsir.db", "hadis.db", "lugat.db", "zikir.db", "kitaplar.db")
foreach ($db in $DbFiles) {
  $src = Join-Path $SourceLibDir $db
  if (Test-Path $src) {
    Copy-Item -Path $src -Destination (Join-Path $DestLibDir $db) -Force
    $mb = [math]::Round((Get-Item $src).Length / 1MB, 1)
    Write-Host "  + $db ($mb MB)" -ForegroundColor Green
  } else {
    Write-Warning "  ! Eksik veritabani: $src"
  }
}

# Tek tikla baslatma dosyasi
$BaslatBat = @"
@echo off
cd /d "%~dp0"
for %%F in ("*.exe") do (
  start "" "%%~fF"
  exit /b 0
)
"@
Set-Content -Path (Join-Path $OutFolder "BASLAT.bat") -Value $BaslatBat -Encoding ASCII

# Tek tikla masaustune kisayol olusturucu
$KisayolBat = @"
@echo off
chcp 65001 >nul
powershell -NoProfile -ExecutionPolicy Bypass -Command "`$ws = New-Object -ComObject WScript.Shell; `$exe = (Get-ChildItem -Path '%~dp0' -Filter '*.exe' | Select-Object -First 1).FullName; `$sc = `$ws.CreateShortcut([Environment]::GetFolderPath('Desktop') + '\Kutuphanem.lnk'); `$sc.TargetPath = `$exe; `$sc.WorkingDirectory = '%~dp0'; `$sc.Save(); Write-Host 'Masaustune Kutuphanem kisayolu olusturuldu!' -ForegroundColor Green"
pause
"@
Set-Content -Path (Join-Path $OutFolder "MASAUSTUNE_KISAYOL_KUR.bat") -Value $KisayolBat -Encoding ASCII

# Kullanici rehberi
$BeniOku = @"
KUTUPHANEM — EKSIKSIZ MASAUSTU SURUMU (KURULUMSUZ)
==================================================

1. Eger bu dosyayi .zip olarak aldiysan, once sag tikla -> "Tumunu Ayikla" (Extract All) diyerek bir klasore cikar.
2. Klasorun icindeki "BASLAT.bat" (veya "Kutuphanem.exe") dosyasina cift tikla — hepsi bu kadar!
3. Istersen "MASAUSTUNE_KISAYOL_KUR.bat" dosyasina bir kez tiklayarak masaustune kisayol ekleyebilirsin.

NOTLAR:
- Kur'an-i Kerim, 38 Tefsir, 74.566 Hadis, Hanefi Fikhi, Mecelle 100 Kaide ve Lugat tamamen CEVERIMDISI (internetsiz) olarak hazirdir.
- Windows ilk acilista "Windows kisisel bilgisayarinizi korudu" uyarisi verirse: "Ek bilgi" -> "Yine de calistir" demen yeterlidir (uygulama henuz ucretli dijital imza sertifikasina sahip olmadigi icin cikar).
- Klasorun icindeki "data" klasorunu silmeyin; tum kitaplar ve kendi notlariniz orada saklanir.
"@
Set-Content -Path (Join-Path $OutFolder "BENI_OKU.txt") -Value $BeniOku -Encoding UTF8

Write-Host "[5/5] Paylasima hazir ZIP paketi olusturuluyor (tar -a -cf)..." -ForegroundColor Yellow
if (Test-Path $OutZip) { Remove-Item -Force $OutZip }
Push-Location $ProjectRoot
try {
  & tar.exe -a -cf "Kutuphanem-Masaustu-Paylasim.zip" "Kutuphanem-Masaustu-Paylasim"
  if ($LASTEXITCODE -ne 0) { throw "ZIP olusturma basarisiz oldu (tar $LASTEXITCODE)." }
} finally {
  Pop-Location
}

$zipGb = [math]::Round((Get-Item $OutZip).Length / 1GB, 2)
Write-Host ""
Write-Host "======================================================" -ForegroundColor Green
Write-Host "  TAMAMLANDI! ARKADASLARINLA PAYLASMAYA HAZIR:" -ForegroundColor Green
Write-Host "  Klasor : $OutFolder" -ForegroundColor Green
Write-Host "  ZIP    : $OutZip ($zipGb GB)" -ForegroundColor Green
Write-Host "======================================================" -ForegroundColor Green
