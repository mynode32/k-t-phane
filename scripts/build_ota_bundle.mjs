import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'

const __dirname = dirname(fileURLToPath(import.meta.url))
const appDir = join(__dirname, '..', 'app')
const distWebDir = join(appDir, 'dist-web')
const pkg = JSON.parse(readFileSync(join(appDir, 'package.json'), 'utf-8'))

if (!existsSync(distWebDir)) {
  console.error('dist-web not found; run npm run build:web first.')
  process.exit(1)
}

const buildId = process.env.KUTUPHANEM_BUILD_ID || new Date().toISOString().replace(/[:.]/g, '-')
const versionStr = String(pkg.version || '0.1.13')
const versionParts = versionStr.split('.').map((n) => parseInt(n, 10) || 0)
const nativeVersionCode = Math.max(
  2,
  (versionParts[0] || 0) * 10000 + (versionParts[1] || 0) * 100 + (versionParts[2] || 0)
)
// Only bump requiredNativeVersionCode when Android Java/icon/bundled-DB actually requires a full APK reinstall.
// For all UI/content/feature updates, phones stay on fast ~3 MB OTA updates instead of re-downloading the 200 MB APK.
const requiredNativeVersionCode = Number(pkg.requiredNativeVersionCode || 206)
const versionInfo = {
  version: versionStr,
  nativeVersionCode,
  requiredNativeVersionCode,
  apkUrl: `https://github.com/mynode32/k-t-phane/releases/download/v${versionStr}/Kutuphanem-Android.apk`,
  buildId,
  builtAt: new Date().toISOString(),
  bundleUrl: '/ota-bundle.zip'
}

// Verify index.html and assets/*.js exist before packing
const assetsDir = join(distWebDir, 'assets')
const jsBundles = existsSync(assetsDir) ? readdirSync(assetsDir).filter((f) => f.endsWith('.js')) : []
if (!existsSync(join(distWebDir, 'index.html')) || jsBundles.length === 0) {
  console.error('[OTA] ERROR: dist-web is missing index.html or assets/*.js!')
  process.exit(1)
}

// Write version.json first (excluded from zip or kept inside for reference)
writeFileSync(join(distWebDir, 'version.json'), JSON.stringify(versionInfo, null, 2), 'utf-8')

// Build ota-bundle.zip containing index.html, assets/, icons/, manifest.webmanifest, sw.js
const zipPath = join(distWebDir, 'ota-bundle.zip')
const stageDir = join(appDir, 'out', 'ota-stage')
mkdirSync(stageDir, { recursive: true })

// Use POSIX forward-slash ('/') ZIP entries on Windows so Android/Linux ZipInputStream extracts subdirectories properly!
const isWin = process.platform === 'win32'
if (isWin) {
  const psCmd = `
    $ErrorActionPreference = 'Stop'
    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $src = [System.IO.Path]::GetFullPath('${distWebDir.replace(/'/g, "''")}')
    $zip = [System.IO.Path]::GetFullPath('${zipPath.replace(/'/g, "''")}')
    if (Test-Path $zip) { Remove-Item $zip -Force }
    $fs = [System.IO.File]::Open($zip, [System.IO.FileMode]::Create)
    try {
      $archive = New-Object System.IO.Compression.ZipArchive($fs, [System.IO.Compression.ZipArchiveMode]::Create, $false)
      try {
        Get-ChildItem -Path $src -Recurse -File | Where-Object { $_.Name -ne 'ota-bundle.zip' } | ForEach-Object {
          $rel = $_.FullName.Substring($src.Length).TrimStart('\\', '/').Replace('\\', '/')
          [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $_.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
        }
      } finally { $archive.Dispose() }
    } finally { $fs.Dispose() }
  `
  execSync(`powershell -NoProfile -Command "${psCmd.replace(/\r?\n/g, '; ').replace(/"/g, '\\"')}"`, {
    stdio: 'inherit'
  })
} else {
  execSync(`cd "${distWebDir}" && zip -r -q ota-bundle.zip . -x ota-bundle.zip`, { stdio: 'inherit' })
}

const sizeKb = (statSync(zipPath).size / 1024).toFixed(1)
console.log(`[OTA] version.json + ota-bundle.zip ready (${sizeKb} KB, buildId=${buildId})`)
