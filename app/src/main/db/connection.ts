import { app } from 'electron'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import Database from 'better-sqlite3'
import { attachCatalog } from './attachCatalog'
import { seedDictionaryIfEmpty } from './dictionarySeed'
import { runMigrations } from './migrate'
import type { Databases } from './queries'

function configPath(): string {
  return join(app.getPath('userData'), 'kutuphanem-config.json')
}

export function getDataDir(): string {
  const cfgPath = configPath()
  if (existsSync(cfgPath)) {
    try {
      const cfg = JSON.parse(readFileSync(cfgPath, 'utf-8')) as { dataDir?: string }
      if (cfg.dataDir && existsSync(join(cfg.dataDir, 'library', 'quran.db'))) return cfg.dataDir
    } catch {
      // ignore
    }
  }

  const devDataDir = join(__dirname, '..', '..', '..', 'data')
  if (!app.isPackaged && existsSync(join(devDataDir, 'library', 'quran.db'))) {
    return devDataDir
  }

  if (app.isPackaged) {
    const candidates = [
      join(process.resourcesPath, 'data'),
      join(process.cwd(), 'data'),
      join(dirname(app.getPath('exe')), 'data'),
      join(dirname(app.getPath('exe')), '..', 'data')
    ]
    for (const cand of candidates) {
      if (existsSync(join(cand, 'library', 'quran.db'))) {
        setDataDir(cand)
        return cand
      }
    }
  }

  return app.isPackaged ? join(app.getPath('userData'), 'data') : devDataDir
}

export function setDataDir(dir: string): void {
  try {
    const cfg = configPath()
    mkdirSync(dirname(cfg), { recursive: true })
    writeFileSync(cfg, JSON.stringify({ dataDir: dir }, null, 2))
  } catch {
    // Portable / read-only environment fallback
  }
}

function migrationsDir(): string {
  return app.isPackaged
    ? join(process.resourcesPath, 'migrations')
    : join(__dirname, '..', '..', 'migrations')
}

let cached: Databases | null = null

export function openDatabases(): Databases {
  if (cached) return cached
  const libraryDir = join(getDataDir(), 'library')
  mkdirSync(libraryDir, { recursive: true })
  const mdir = migrationsDir()

  const catalog = new Database(join(libraryDir, 'catalog.db'))
  const quran = new Database(join(libraryDir, 'quran.db'))
  const tefsir = new Database(join(libraryDir, 'tefsir.db'))
  const hadis = new Database(join(libraryDir, 'hadis.db'))
  const lugat = new Database(join(libraryDir, 'lugat.db'))
  const zikir = new Database(join(libraryDir, 'zikir.db'))
  const kitaplar = new Database(join(libraryDir, 'kitaplar.db'))
  const user = new Database(join(getDataDir(), 'user.db'))

  for (const db of [catalog, quran, tefsir, hadis, lugat, zikir, kitaplar, user]) {
    const currentMode = db.pragma('journal_mode', { simple: true }) as string
    if (currentMode !== 'wal') {
      db.pragma('journal_mode = WAL')
    }
    db.pragma('synchronous = NORMAL')
    db.pragma('temp_store = MEMORY')
    db.pragma('cache_size = -32000')
  }

  runMigrations(catalog, join(mdir, 'catalog'))
  runMigrations(quran, join(mdir, 'quran'))
  runMigrations(tefsir, join(mdir, 'tefsir'))
  runMigrations(hadis, join(mdir, 'hadis'))
  runMigrations(lugat, join(mdir, 'lugat'))
  seedDictionaryIfEmpty(lugat)
  runMigrations(zikir, join(mdir, 'zikir'))
  runMigrations(kitaplar, join(mdir, 'kitaplar'))
  runMigrations(user, join(mdir, 'user'))

  attachCatalog(tefsir, catalog.name)
  attachCatalog(kitaplar, catalog.name)

  cached = { catalog, quran, tefsir, hadis, lugat, zikir, kitaplar, user }
  return cached
}

export function closeDatabases(): void {
  if (!cached) return
  for (const db of Object.values(cached)) db.close()
  cached = null
}
