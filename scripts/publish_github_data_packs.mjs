import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = join(__dirname, '..')
const appData = process.env.APPDATA || ''
const libDir = join(appData, 'kutuphanem', 'data', 'library')
const outDir = join(rootDir, 'out-data-packs')
const repo = 'mynode32/k-t-phane'
const tag = 'data-v1'

if (!existsSync(join(libDir, 'quran.db'))) {
  console.error('Kütüphane veritabanları bulunamadı:', libDir)
  process.exit(1)
}

mkdirSync(outDir, { recursive: true })
const coreZip = join(outDir, 'kutuphanem-cekirdek-db.zip')
const tefsirZip = join(outDir, 'kutuphanem-tefsir-db.zip')

if (existsSync(coreZip)) rmSync(coreZip, { force: true })
if (existsSync(tefsirZip)) rmSync(tefsirZip, { force: true })

console.log('[DATA-PACK] 1/3 Çekirdek kütüphane sıkıştırılıyor (quran, hadis, kitaplar, lugat, zikir, catalog)...')
execSync(
  `tar.exe -a -cf "${coreZip}" -C "${libDir}" catalog.db quran.db hadis.db kitaplar.db lugat.db zikir.db`,
  { stdio: 'inherit' }
)
console.log(`  -> kutuphanem-cekirdek-db.zip (${(statSync(coreZip).size / (1024 * 1024)).toFixed(1)} MB)`)

console.log('[DATA-PACK] 2/3 38 Tefsir külliyatı sıkıştırılıyor (tefsir.db)...')
execSync(`tar.exe -a -cf "${tefsirZip}" -C "${libDir}" tefsir.db`, { stdio: 'inherit' })
console.log(`  -> kutuphanem-tefsir-db.zip (${(statSync(tefsirZip).size / (1024 * 1024)).toFixed(1)} MB)`)

console.log('[DATA-PACK] 3/3 GitHub Release (data-v1) üzerine yükleniyor...')
let exists = false
try {
  execSync(`gh release view ${tag} --repo ${repo}`, { stdio: 'ignore' })
  exists = true
} catch {
  exists = false
}

if (exists) {
  execSync(`gh release upload ${tag} "${coreZip}" "${tefsirZip}" --repo ${repo} --clobber`, { stdio: 'inherit' })
} else {
  execSync(
    `gh release create ${tag} "${coreZip}" "${tefsirZip}" --repo ${repo} --title "Kütüphanem Çevrimdışı Veritabanı Paketleri (v1)" --notes "İlk kurulumda uygulama içinden tek tıkla indirilen çevrimdışı SQLite veritabanı paketleri."`,
    { stdio: 'inherit' }
  )
}

console.log('\n======================================================')
console.log(`  GITHUB VERITABANI PAKETLERI YAYINDA (${tag})!`)
console.log(`  https://github.com/${repo}/releases/tag/${tag}`)
console.log('======================================================')
