$ErrorActionPreference = "Stop"

$ProjectRoot = $PSScriptRoot
$AppDir = Join-Path $ProjectRoot "app"
$UnpackedDir = Join-Path $AppDir "dist\win-unpacked"
$InstallDir = Join-Path $env:LOCALAPPDATA "Programs\kutuphanem"

Write-Host "[1/4] Acik Kutuphanem uygulamasi varsa kapatiliyor..." -ForegroundColor Cyan
Get-CimInstance Win32_Process | Where-Object {
  $_.ExecutablePath -and $_.ExecutablePath -like "*kutuphanem*"
} | ForEach-Object {
  Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
}
Start-Sleep -Milliseconds 700

Write-Host "[2/4] Yeni arayuz derleniyor (electron-vite + win-unpacked)..." -ForegroundColor Cyan
Push-Location $AppDir
try {
  npm run build
  if ($LASTEXITCODE -ne 0) { throw "npm run build basarisiz oldu." }

  npx electron-builder --win --dir
  if ($LASTEXITCODE -ne 0) { throw "electron-builder --win --dir basarisiz oldu." }
} finally {
  Pop-Location
}

if (-not (Test-Path $UnpackedDir)) {
  throw "Derleme cikti klasoru bulunamadi: $UnpackedDir"
}

Write-Host "[3/4] Masaustu kurulumu guncelleniyor ($InstallDir)..." -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
robocopy $UnpackedDir $InstallDir /MIR /NFL /NDL /NJH /NJS /R:2 /W:1 | Out-Null
if ($LASTEXITCODE -ge 8) {
  throw "Dosya kopyalama sirasinda hata olustu (robocopy kodu: $LASTEXITCODE)."
}

Write-Host "[4/4] Guncel Kutuphanem aciliyor..." -ForegroundColor Green
$Exe = Get-ChildItem -Path $InstallDir -Filter "*.exe" | Select-Object -First 1
if ($Exe) {
  Start-Process -FilePath $Exe.FullName
}

Write-Host "Tamamlandi! Masaustundeki kisayol artik guncel surumu aciyor." -ForegroundColor Green
