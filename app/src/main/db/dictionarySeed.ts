import { app } from 'electron'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import Database from 'better-sqlite3'

interface DictionaryEntry {
  headword_ar: string
  meaning_tr: string
  source: string
  license: string
}

interface ArabicDictionarySeedRow {
  id: number
  word_ar: string
  word_norm: string
  meanings_primary: string
  meanings_secondary: string | null
  morphology_note: string | null
  morphology_norm: string | null
  example_ar: string | null
  example_tr: string | null
}

function seedPath(): string {
  return app.isPackaged
    ? join(process.resourcesPath, 'dictionary_seed.sqlite')
    : join(__dirname, '..', '..', 'resources', 'dictionary_seed.sqlite')
}

function hasTable(db: Database.Database, tableName: string): boolean {
  const row = db
    .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name = ? LIMIT 1")
    .get(tableName)
  return Boolean(row)
}

/** Fill an empty installed dictionary and auto-upgrade comprehensive arabic_dictionary if not yet populated. */
export function seedDictionaryIfEmpty(lugat: Database.Database): void {
  const hasLegacyEntries = Boolean(lugat.prepare('SELECT 1 FROM dictionary_entries LIMIT 1').get())
  const hasArabicDictTable = hasTable(lugat, 'arabic_dictionary')
  const arabicDictCount = hasArabicDictTable
    ? ((lugat.prepare('SELECT COUNT(*) as c FROM arabic_dictionary').get() as { c: number } | undefined)?.c ?? 0)
    : 0
  const needsArabicDict = hasArabicDictTable && arabicDictCount < 1000

  if (hasLegacyEntries && !needsArabicDict) return

  const path = seedPath()
  if (!existsSync(path)) return

  const seed = new Database(path, { readonly: true, fileMustExist: true })
  try {
    if (!hasLegacyEntries && hasTable(seed, 'entries')) {
      const insert = lugat.prepare(
        'INSERT INTO dictionary_entries (headword_ar, meaning_tr, source, license) VALUES (?, ?, ?, ?)'
      )
      const populate = lugat.transaction(() => {
        for (const entry of seed
          .prepare('SELECT headword_ar,meaning_tr,source,license FROM entries')
          .iterate() as Iterable<DictionaryEntry>) {
          insert.run(entry.headword_ar, entry.meaning_tr, entry.source, entry.license)
        }
      })
      populate()
    }

    if (needsArabicDict && hasTable(seed, 'arabic_dictionary')) {
      const insertAr = lugat.prepare(
        `INSERT OR REPLACE INTO arabic_dictionary
         (id, word_ar, word_norm, meanings_primary, meanings_secondary, morphology_note, morphology_norm, example_ar, example_tr)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      const populateAr = lugat.transaction(() => {
        lugat.prepare('DELETE FROM arabic_dictionary').run()
        for (const row of seed
          .prepare(
            'SELECT id, word_ar, word_norm, meanings_primary, meanings_secondary, morphology_note, morphology_norm, example_ar, example_tr FROM arabic_dictionary'
          )
          .iterate() as Iterable<ArabicDictionarySeedRow>) {
          insertAr.run(
            row.id,
            row.word_ar,
            row.word_norm,
            row.meanings_primary,
            row.meanings_secondary,
            row.morphology_note,
            row.morphology_norm,
            row.example_ar,
            row.example_tr
          )
        }
        if (hasTable(lugat, 'arabic_dictionary_fts')) {
          lugat.prepare("INSERT INTO arabic_dictionary_fts(arabic_dictionary_fts) VALUES('rebuild')").run()
        }
      })
      populateAr()
    }
  } finally {
    seed.close()
  }
}
