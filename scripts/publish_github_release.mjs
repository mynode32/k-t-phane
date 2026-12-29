import { execSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = join(__dirname, '..')
const appDir = join(rootDir, 'app')
const distDir = join(appDir, 'dist')
const distWebDir = join(appDir, 'dist-web')
const pkg = JSON.parse(readFileSync(join(appDir, 'package.json'), 'utf-8'))
const version = pkg.version
const tag = `v${version}`
const repo = 'mynode32/k-t-phane'

function run(cmd, cwd = appDir) {
  console.log(`\n[PUBLISH] > ${cmd}`)
  execSync(cmd, { cwd, stdio: 'inherit' })
}

// 1. Safety gate: Typecheck + Full Test Suite
run('npm run typecheck')
run('npm test')

// 2. Build Android/Web OTA bundle (POSIX forward-slash ZIP)
run('npm run build:web')

// 3. Build Windows NSIS 1-click installer + latest.yml + .blockmap
run('npm run build')
run('npx electron-builder --win nsis --publish never')

// Collect NSIS release artifacts for THIS version only (ignore older dist/ leftovers)
const releaseFiles = readdirSync(distDir)
  .filter(
    (f) =>
      f === 'latest.yml' ||
      ((f.endsWith('.exe') || f.endsWith('.blockmap')) && f.includes(version))
  )
  .map((f) => join(distDir, f))

if (releaseFiles.length === 0) {
  console.error('[PUBLISH] HATA: dist/ içinde .exe veya latest.yml bulunamadı!')
  process.exit(1)
}

// 4. Create or update GitHub Release for Desktop (vX.Y.Z)
let releaseExists = false
try {
  execSync(`gh release view ${tag} --repo ${repo}`, { stdio: 'ignore' })
  releaseExists = true
} catch {
  releaseExists = false
}

const filesArgs = releaseFiles.map((f) => `"${f}"`).join(' ')
if (releaseExists) {
  run(`gh release upload ${tag} ${filesArgs} --repo ${repo} --clobber`, rootDir)
  run(`gh release edit ${tag} --repo ${repo} --latest`, rootDir)
} else {
  run(
    `gh release create ${tag} ${filesArgs} --repo ${repo} --latest --title "Kütüphanem ${tag}" --notes "Otomatik güncelleme ve tek tık Windows kurulum paketi."`,
    rootDir
  )
}

// 5. Publish Android Global OTA to fixed 'ota-latest' release tag (including standalone lugat.db pack for OTA-only upgrades)
const versionJson = join(distWebDir, 'version.json')
const otaZip = join(distWebDir, 'ota-bundle.zip')
const mobileLugatDb = join(appDir, 'android', 'app', 'src', 'main', 'assets', 'library', 'lugat.db')
if (existsSync(versionJson) && existsSync(otaZip)) {
  const otaAssets = [`"${versionJson}"`, `"${otaZip}"`]
  if (existsSync(mobileLugatDb)) otaAssets.push(`"${mobileLugatDb}"`)
  const otaAssetArgs = otaAssets.join(' ')
  let otaExists = false
  try {
    execSync(`gh release view ota-latest --repo ${repo}`, { stdio: 'ignore' })
    otaExists = true
  } catch {
    otaExists = false
  }
  if (otaExists) {
    run(`gh release upload ota-latest ${otaAssetArgs} --repo ${repo} --clobber`, rootDir)
  } else {
    run(
      `gh release create ota-latest ${otaAssetArgs} --repo ${repo} --latest=false --title "Android OTA (Canlı)" --notes "Android uygulaması için dünya genelinden otomatik OTA güncelleme paketi."`,
      rootDir
    )
  }
}

console.log('\n======================================================')
console.log(`  KUTUPHANEM ${tag} GITHUB RELEASES YAYINI TAMAM!`)
console.log(`  Masaüstü : https://github.com/${repo}/releases/tag/${tag}`)
console.log(`  Android  : https://github.com/${repo}/releases/download/ota-latest/version.json`)
console.log('======================================================')
