# Kütüphanem - Flash Belleğe Kurulum Paketi Hazırlayıcı
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "       KÜTÜPHANEM - FLASH BELLEK HAZIRLAMA ARACI               " -ForegroundColor Yellow
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Bu araç, arkadaşınızın bilgisayarına internetsiz kurabilmeniz için"
Write-Host "gerekli kurulum dosyalarını ve ~3.5 GB'lık kütüphaneyi flash belleğinize"
Write-Host "tek tıkla hazır bir paket olarak kopyalar."
Write-Host ""

# 1. Mevcut Taşınabilir Sürücüleri Bul
$removables = Get-Volume | Where-Object { $_.DriveType -eq 'Removable' -and $_.DriveLetter }

if ($removables) {
    Write-Host "Algılanan Flash Bellekler:" -ForegroundColor Green
    foreach ($vol in $removables) {
        $freeGB = [math]::Round($vol.SizeRemaining / 1GB, 2)
        $totalGB = [math]::Round($vol.Size / 1GB, 2)
        Write-Host "  -> Sürücü $($vol.DriveLetter): ($($vol.FileSystemLabel)) - $freeGB GB Boş / $totalGB GB Toplam" -ForegroundColor White
    }
    Write-Host ""
} else {
    Write-Host "[BİLGİ] Takılı taşınabilir flash bellek otomatik algılanamadı." -ForegroundColor Gray
    Write-Host "Tüm sürücüler:" -ForegroundColor Gray
    Get-Volume | Where-Object { $_.DriveLetter } | ForEach-Object {
        $freeGB = [math]::Round($_.SizeRemaining / 1GB, 2)
        Write-Host "  $($_.DriveLetter): ($($_.FileSystemLabel)) - $freeGB GB Boş" -ForegroundColor DarkGray
    }
    Write-Host ""
}

# 2. Sürücü Harfi Sor
$defaultDrive = if ($removables -and $removables.Count -eq 1) { $removables[0].DriveLetter } else { "" }
$prompt = if ($defaultDrive) { "Flash bellek sürücü harfi [$defaultDrive]: " } else { "Flash bellek sürücü harfini girin (Örn: E): " }

$driveInput = Read-Host $prompt
if ([string]::IsNullOrWhiteSpace($driveInput) -and $defaultDrive) {
    $driveInput = $defaultDrive
}

$driveLetter = $driveInput.Trim().TrimEnd(':').ToUpper() + ":"

if (-not (Test-Path "$driveLetter\")) {
    Write-Host "[HATA] $driveLetter sürücüsü bulunamadı! Lütfen geçerli bir sürücü harfi girin." -ForegroundColor Red
    pause
    exit 1
}

$volTarget = Get-Volume | Where-Object { $_.DriveLetter -eq $driveLetter.TrimEnd(':') }
if ($volTarget) {
    $freeGB = [math]::Round($volTarget.SizeRemaining / 1GB, 2)
    if ($freeGB -lt 4.0) {
        Write-Host "[UYARI] $driveLetter sürücüsünde sadece $freeGB GB boş yer var. Kütüphane paketi ~3.6 GB yer kaplar!" -ForegroundColor Yellow
        $continueAnyway = Read-Host "Yine de devam etmek istiyor musunuz? (E/H)"
        if ($continueAnyway.ToUpper() -ne 'E') {
            exit 1
        }
    }
}

$targetFolder = Join-Path "$driveLetter\" "Kutuphanem_Kurulum"
New-Item -ItemType Directory -Force -Path $targetFolder | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $targetFolder "Kutuphane_Verisi") | Out-Null

$appDir = Resolve-Path (Join-Path $PSScriptRoot "..")
$setupExe = Join-Path $appDir "app\dist\Kütüphanem Setup 0.1.12.exe"
$sourceDbDir = Join-Path $env:APPDATA "kutuphanem\data\library"

Write-Host ""
Write-Host "[1/3] Kurulum dosyası kopyalanıyor..." -ForegroundColor Cyan
if (Test-Path $setupExe) {
    Copy-Item -Path $setupExe -Destination $targetFolder -Force
    Write-Host "      -> Kütüphanem Setup 0.1.12.exe kopyalandı." -ForegroundColor Green
} else {
    Write-Host "[HATA] $setupExe bulunamadı! Önce 'npm run build:win' çalıştırılmalı." -ForegroundColor Red
    pause
    exit 1
}

Write-Host ""
Write-Host "[2/3] İslami ilimler kütüphanesi kopyalanıyor (~3.5 GB)..." -ForegroundColor Cyan
Write-Host "      (Tefsir, Hadis, Fıkıh, Sözlük veritabanları aktarılıyor, lütfen bekleyin...)" -ForegroundColor Gray

$targetDbDir = Join-Path $targetFolder "Kutuphane_Verisi"
robocopy "$sourceDbDir" "$targetDbDir" *.db /MT:4 /NJH /NJS /NDL /NC /NS

Write-Host "      -> Tüm veritabanları başarıyla kopyalandı." -ForegroundColor Green

Write-Host ""
Write-Host "[3/3] Otomatik kurulum betiği ekleniyor..." -ForegroundColor Cyan
$installerBat = Join-Path $PSScriptRoot "Arkadasima_Kur.bat"
Copy-Item -Path $installerBat -Destination (Join-Path $targetFolder "1-TIKLA_ARKADASINA_KUR.bat") -Force

# Açıklama metni oluştur
$readmeContent = @"
================================================================
KÜTÜPHANEM - ARKADAŞININ BİLGİSAYARINA KURMA REHBERİ
================================================================

Bu flash bellekteki dosyalarla istediğin Windows bilgisayara
tamamen çevrimdışı (internetsiz) Kütüphanem uygulamasını kurabilirsin.

KURULUM ADIMI:
1. Flash belleği arkadaşının bilgisayarına tak.
2. Bu klasörün içindeki "1-TIKLA_ARKADASINA_KUR.bat" dosyasına ÇİFT TIKLA.
3. Kurulum otomatik olarak:
   - Programı kuracak,
   - 3.5 GB'lık tefsir, hadis ve fıkıh arşivini doğru klasöre yükleyecek,
   - Masaüstüne kısayolu ekleyip programı başlatacaktır.

İyi okumalar ve hayırlı ilimler dileriz!
"@
[System.IO.File]::WriteAllText((Join-Path $targetFolder "NASIL_KURULUR.txt"), $readmeContent, [System.Text.Encoding]::UTF8)

Write-Host ""
Write-Host "================================================================" -ForegroundColor Green
Write-Host "TEBRİKLER! FLASH BELLEK KURULUM PAKETİ HAZIRLANDI." -ForegroundColor Green
Write-Host "================================================================" -ForegroundColor Green
Write-Host "Hedef Klasör: $targetFolder" -ForegroundColor White
Write-Host ""
Write-Host "Arkadaşının bilgisayarında yapman gereken tek şey:" -ForegroundColor Yellow
Write-Host "  -> Flash belleği takıp '1-TIKLA_ARKADASINA_KUR.bat' dosyasına çift tıklamak!" -ForegroundColor White
Write-Host ""
pause
