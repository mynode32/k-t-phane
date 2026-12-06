import Database from '../app/node_modules/better-sqlite3/lib/index.js'
import { existsSync, mkdirSync, rmSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = join(__dirname, '..')
const appData = process.env.APPDATA || ''
const candidatePaths = [
  join(rootDir, 'data', 'library', 'tefsir.db'),
  join(appData, 'kutuphanem', 'data', 'library', 'tefsir.db')
]
const srcTafsirDb = candidatePaths.find((p) => existsSync(p))
const outDir = join(rootDir, 'app', 'android', 'app', 'src', 'main', 'assets', 'library')
const destDb = join(outDir, 'tefsir.db')

// 5 temel Türkçe tefsir (Taberî, İbn Kesîr, Kurtubî, Elmalılı Sade, Celâleyn)
// FTS5 indeksi olmadan ~62 MB ham, APK içinde sıkıştırılmış ~18-22 MB tutar.
const MOBILE_TAFSIR_IDS = [
  'tr-tefsir-taberi',
  'tr-tefsir-ibn-kesir',
  'tr-tefsir-kurtubi',
  'tr-tefsir-elmalili-sade',
  'tr-tefsir-celaleyn'
]

if (!srcTafsirDb) {
  console.error('Kaynak tefsir.db bulunamadı:', candidatePaths.join(' veya '))
  process.exit(1)
}

mkdirSync(outDir, { recursive: true })
if (existsSync(destDb)) rmSync(destDb, { force: true })

const src = new Database(srcTafsirDb, { readonly: true })
const dst = new Database(destDb)

dst.exec(`
  PRAGMA journal_mode = DELETE;
  PRAGMA synchronous = OFF;
  CREATE TABLE _migrations (filename TEXT PRIMARY KEY, applied_at TEXT NOT NULL);
  CREATE TABLE tafsir_entries (
    source_id TEXT NOT NULL,
    surah INTEGER NOT NULL,
    ayah_from INTEGER NOT NULL,
    ayah_to INTEGER NOT NULL,
    text TEXT NOT NULL,
    PRIMARY KEY (source_id, surah, ayah_from)
  );
  CREATE INDEX idx_tafsir_surah_ayah ON tafsir_entries (surah, ayah_from, ayah_to);
`)

const placeholders = MOBILE_TAFSIR_IDS.map(() => '?').join(', ')
const selectStmt = src.prepare(
  `SELECT source_id, surah, ayah_from, ayah_to, text
   FROM tafsir_entries
   WHERE source_id IN (${placeholders})
   ORDER BY source_id, surah, ayah_from`
)
const insertStmt = dst.prepare(
  'INSERT INTO tafsir_entries (source_id, surah, ayah_from, ayah_to, text) VALUES (?, ?, ?, ?, ?)'
)

const insertAll = dst.transaction((rows) => {
  for (const r of rows) {
    insertStmt.run(r.source_id, r.surah, r.ayah_from, r.ayah_to, r.text)
  }
})

const rows = selectStmt.all(...MOBILE_TAFSIR_IDS)
insertAll(rows)

dst.exec('ANALYZE; VACUUM;')
dst.close()
src.close()

const mb = (statSync(destDb).size / (1024 * 1024)).toFixed(2)
console.log(`[MOBILE-TEFSIR] Hazır: ${destDb} (${rows.length} kayıt, ${MOBILE_TAFSIR_IDS.length} Türkçe tefsir, ${mb} MB)`)
