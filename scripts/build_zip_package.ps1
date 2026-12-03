$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "1. Gecici klasor hazirlaniyor..." -ForegroundColor Cyan
$temp = Join-Path $env:TEMP "Kutuphanem_Zip_Build"
if (Test-Path $temp) { Remove-Item -Recurse -Force $temp }
$dest = Join-Path $temp "Kutuphanem_Kurulum"
$destData = Join-Path $dest "Kutuphane_Verisi"
New-Item -ItemType Directory -Force -Path $destData | Out-Null

$appDir = (Get-Item $PSScriptRoot).Parent.FullName
Write-Host "2. Setup dosyasi kopyalaniyor..." -ForegroundColor Cyan
$setupSource = Get-ChildItem (Join-Path $appDir "app\dist\*Setup*.exe") | Sort-Object LastWriteTime -Descending | Select-Object -First 1 -ExpandProperty FullName
Write-Host "   Bulunan En Guncel Setup: $setupSource" -ForegroundColor Green
Copy-Item $setupSource $dest -Force

Write-Host "3. Kurulum betigi ve rehber ekleniyor..." -ForegroundColor Cyan
Copy-Item (Join-Path $PSScriptRoot "Arkadasima_Kur.bat") (Join-Path $dest "1-TIKLA_ARKADASINA_KUR.bat") -Force

$readme = @"
================================================================
KUTUPHANEM - KURULUM TALIMATI
================================================================

1. Bu klasorun icindeki '1-TIKLA_ARKADASINA_KUR.bat' dosyasina CIFT TIKLAYIN.
2. Kurulum otomatik olarak uygulamayi kuracak ve 3.5 GB'lik
   Islami ilimler kutuphanesini bilgisayariniza yukleyecektir.

HAYIRLI OKUMALAR!
"@
Set-Content -Path (Join-Path $dest "NASIL_KURULUR.txt") -Value $readme -Encoding UTF8

Write-Host "4. Veritabanlari kopyalaniyor (3.5 GB)..." -ForegroundColor Cyan
$srcDb = Join-Path $env:APPDATA "kutuphanem\data\library"
$dbFiles = @("catalog.db", "hadis.db", "kitaplar.db", "lugat.db", "quran.db", "tefsir.db", "zikir.db")
foreach ($f in $dbFiles) {
    $srcFile = Join-Path $srcDb $f
    if (Test-Path $srcFile) {
        Copy-Item $srcFile $destData -Force
        Write-Host "   -> $f kopyalandi." -ForegroundColor Green
    }
}

Write-Host "5. Masaustune ZIP paketi olusturuluyor (Lutfen bekleyin)..." -ForegroundColor Cyan
$zipOut = "c:\Users\asrin\Desktop\Kutuphanem_Kurulum_Paketi.zip"
if (Test-Path $zipOut) { Remove-Item -Force $zipOut }

Push-Location $temp
tar -a -c -f $zipOut Kutuphanem_Kurulum
Pop-Location

Remove-Item -Recurse -Force $temp

Write-Host "================================================================" -ForegroundColor Green
Write-Host "ISLEM BASARIYLA TAMAMLANDI!" -ForegroundColor Green
Write-Host "================================================================" -ForegroundColor Green
Get-Item $zipOut | Select-Object FullName, @{Name="BoyutGB";Expression={[math]::Round($_.Length / 1GB, 2)}}
