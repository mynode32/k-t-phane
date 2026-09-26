import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import Database from 'better-sqlite3'
import { beforeEach, describe, expect, it } from 'vitest'
import { attachCatalog } from '../src/main/db/attachCatalog'
import { runMigrations } from '../src/main/db/migrate'
import {
  getReadingProgress,
  getTafsirsForAyah,
  isLibraryEmpty,
  listSurahs,
  searchAyahs,
  setReadingProgress,
  type Databases
} from '../src/main/db/queries'

const MIGRATIONS_ROOT = join(__dirname, '..', 'migrations')

function buildDbs(): Databases {
  // Real temp files, not ':memory:' — ATTACH DATABASE can't share a bare
  // ':memory:' handle across connections (each is a private, isolated DB),
  // and getTafsirsForAyah's cross-db join needs tefsir to see catalog's data.
  const dir = mkdtempSync(join(tmpdir(), 'kutuphanem-queries-'))
  const catalog = new Database(join(dir, 'catalog.db'))
  const quran = new Database(join(dir, 'quran.db'))
  const tefsir = new Database(join(dir, 'tefsir.db'))
  const user = new Database(join(dir, 'user.db'))

  runMigrations(catalog, join(MIGRATIONS_ROOT, 'catalog'))
  runMigrations(quran, join(MIGRATIONS_ROOT, 'quran'))
  runMigrations(tefsir, join(MIGRATIONS_ROOT, 'tefsir'))
  runMigrations(user, join(MIGRATIONS_ROOT, 'user'))

  quran.exec(`INSERT INTO surahs VALUES (1, 'سُورَةُ ٱلْفَاتِحَةِ', 'Fatiha', 2, 'Mekki')`)
  quran.exec(
    `INSERT INTO ayahs (surah, ayah, text_uthmani, text_simple, text_normalized) VALUES
     (1, 1, 'بِسْمِ اللَّهِ', 'بسم الله', 'بسم الله'),
     (1, 2, 'الرَّحْمَٰنِ الرَّحِيمِ', 'الرحمن الرحيم', 'الرحمن الرحيم')`
  )
  quran.exec(
    `INSERT INTO ayahs_fts (surah, ayah, text_normalized) VALUES
     (1, 1, 'بسم الله'), (1, 2, 'الرحمن الرحيم')`
  )

  catalog.exec(
    `INSERT INTO sources (id, title, author, language, type) VALUES ('ibnkathir', 'İbn Kesîr', 'İbn Kesîr', 'ar', 'tefsir')`
  )
  catalog.exec(`INSERT INTO tags (id, group_name, name) VALUES (1, 'mezhep', 'Ehl-i Sünnet')`)
  catalog.exec(`INSERT INTO source_tags (source_id, tag_id) VALUES ('ibnkathir', 1)`)
  tefsir.exec(
    `INSERT INTO tafsir_entries (source_id, surah, ayah, text) VALUES ('ibnkathir', 1, 1, 'Besmele tefsiri')`
  )
  attachCatalog(tefsir, catalog.name)

  return { catalog, quran, tefsir, user }
}

describe('queries', () => {
  let dbs: Databases

  beforeEach(() => {
    dbs = buildDbs()
  })

  it('lists surahs', () => {
    expect(listSurahs(dbs)).toEqual([
      { number: 1, name_ar: 'سُورَةُ ٱلْفَاتِحَةِ', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' }
    ])
  })

  it('returns tafsirs joined with source metadata and mezhep tag for an ayah', () => {
    const result = getTafsirsForAyah(dbs, 1, 1)
    expect(result).toEqual([
      {
        source_id: 'ibnkathir',
        title: 'İbn Kesîr',
        author: 'İbn Kesîr',
        text: 'Besmele tefsiri',
        mezhep: 'Ehl-i Sünnet'
      }
    ])
  })

  it('returns an empty array when no source has a tafsir for that ayah', () => {
    expect(getTafsirsForAyah(dbs, 1, 2)).toEqual([])
  })

  it('finds ayahs via normalized full-text search regardless of diacritics', () => {
    const result = searchAyahs(dbs, 'بسم')
    expect(result).toEqual([{ surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ' }])
  })

  it('persists and restores reading progress in user.db', () => {
    expect(getReadingProgress(dbs)).toBeNull()
    setReadingProgress(dbs, 2, 5)
    expect(getReadingProgress(dbs)).toEqual({ surah: 2, ayah: 5 })
  })

  it('keeps reading progress in user.db after the content databases are deleted and rebuilt', () => {
    setReadingProgress(dbs, 2, 5)
    const dir = dirname(dbs.catalog.name)
    const userPath = dbs.user.name

    dbs.catalog.close()
    dbs.quran.close()
    dbs.tefsir.close()
    dbs.user.close()
    rmSync(join(dir, 'catalog.db'))
    rmSync(join(dir, 'quran.db'))
    rmSync(join(dir, 'tefsir.db'))
    // user.db is deliberately left on disk, untouched, exactly as the real
    // app's re-import flow only ever regenerates library.db content.

    const rebuiltCatalog = new Database(join(dir, 'catalog.db'))
    const rebuiltQuran = new Database(join(dir, 'quran.db'))
    const rebuiltTefsir = new Database(join(dir, 'tefsir.db'))
    const reopenedUser = new Database(userPath)
    runMigrations(rebuiltCatalog, join(MIGRATIONS_ROOT, 'catalog'))
    runMigrations(rebuiltQuran, join(MIGRATIONS_ROOT, 'quran'))
    runMigrations(rebuiltTefsir, join(MIGRATIONS_ROOT, 'tefsir'))
    attachCatalog(rebuiltTefsir, rebuiltCatalog.name)

    const rebuilt: Databases = {
      catalog: rebuiltCatalog,
      quran: rebuiltQuran,
      tefsir: rebuiltTefsir,
      user: reopenedUser
    }
    expect(isLibraryEmpty(rebuilt)).toBe(true) // content really was wiped
    expect(getReadingProgress(rebuilt)).toEqual({ surah: 2, ayah: 5 })
  })

  it('reports the library as empty until surahs are imported', () => {
    const empty = new Database(':memory:')
    runMigrations(empty, join(MIGRATIONS_ROOT, 'quran'))
    expect(isLibraryEmpty({ ...dbs, quran: empty })).toBe(true)
    expect(isLibraryEmpty(dbs)).toBe(false)
  })
})
