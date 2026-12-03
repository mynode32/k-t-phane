$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$AppDir = Join-Path $RootDir "app"
$ServerBundle = Join-Path $AppDir "out\server\index.mjs"
$LiveDataDir = Join-Path $env:APPDATA "kutuphanem\data"

Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "  Kutuphanem 3.67 GB API Sunucusu Baslatiliyor" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan

Push-Location $AppDir
if (-not (Test-Path $ServerBundle)) {
  Write-Host "[1/2] API sunucusu derleniyor..." -ForegroundColor Yellow
  npm run build:server
}

if (Test-Path (Join-Path $LiveDataDir "library\quran.db")) {
  $env:KUTUPHANEM_DATA_DIR = $LiveDataDir
} else {
  $env:KUTUPHANEM_DATA_DIR = Join-Path $RootDir "data"
}

if (-not $env:PORT) { $env:PORT = "3847" }
Write-Host "[2/2] Veri klasoru: $env:KUTUPHANEM_DATA_DIR" -ForegroundColor Green
Write-Host "Yerel adres: http://localhost:$($env:PORT)/api/health" -ForegroundColor Green
Write-Host ""
Write-Host "IPUCU: Telefon/Vercel'den ucretsiz erismek icin baska bir terminalde:" -ForegroundColor DarkYellow
Write-Host "  cloudflared tunnel --url http://localhost:$($env:PORT)" -ForegroundColor Yellow
Write-Host "komutunu calistirip cikan https://...trycloudflare.com adresini" -ForegroundColor DarkYellow
Write-Host "Vercel'de VITE_API_URL veya uygulamanin Ayarlar > Sunucu Baglantisi alanina yapistir." -ForegroundColor DarkYellow
Write-Host ""

node $ServerBundle
Pop-Location
