$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$AppDir = Join-Path $RootDir "app"
$AndroidDir = Join-Path $AppDir "android"
$SdkDir = Join-Path $env:LOCALAPPDATA "Android\Sdk"
$JdkParent = Join-Path $env:LOCALAPPDATA "Android\jdk-21"

$JdkDir = Get-ChildItem -Path $JdkParent -Directory | Select-Object -First 1 -ExpandProperty FullName
$env:JAVA_HOME = $JdkDir
$env:ANDROID_HOME = $SdkDir
$env:ANDROID_SDK_ROOT = $SdkDir
$env:PATH = "$JdkDir\bin;$SdkDir\platform-tools;$env:PATH"

Write-Host "[1/3] Web arayuzu + mobil hafif tefsir hazirlaniyor ve Android ile esitleniyor..." -ForegroundColor Yellow
$MobileTafsirScript = Join-Path $RootDir "scripts\build_mobile_tefsir_db.mjs"
if (Test-Path $MobileTafsirScript) {
  node $MobileTafsirScript
}
Push-Location $AppDir
npm run build:web
npx cap sync android
Pop-Location

# ota-bundle.zip APK icine gereksiz girmesin (Android bunu sadece uzaktan OTA icin kullanir)
Remove-Item -Force -ErrorAction SilentlyContinue (Join-Path $AndroidDir "app\src\main\assets\public\ota-bundle.zip")

Write-Host "[2/3] Imzali Android Release APK derleniyor (Gradle)..." -ForegroundColor Yellow
Push-Location $AndroidDir
.\gradlew.bat assembleRelease
if ($LASTEXITCODE -ne 0) {
  Pop-Location
  throw "Gradle assembleRelease basarisiz oldu."
}
Pop-Location

$SrcApk = Join-Path $AndroidDir "app\build\outputs\apk\release\app-release.apk"
$DestApk = Join-Path $RootDir "Kutuphanem-Android.apk"
Copy-Item -Path $SrcApk -Destination $DestApk -Force

$SizeMb = [math]::Round((Get-Item $DestApk).Length / 1MB, 2)
Write-Host "[3/3] IMZALI RELEASE APK HAZIR: $DestApk ($SizeMb MB)" -ForegroundColor Green
