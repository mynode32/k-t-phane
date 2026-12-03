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

function seedPath(): string {
  return app.isPackaged
    ? join(process.resourcesPath, 'dictionary_seed.sqlite')
    : join(__dirname, '..', '..', 'resources', 'dictionary_seed.sqlite')
}

/** Fill an empty installed dictionary without replacing user-imported entries. */
export function seedDictionaryIfEmpty(lugat: Database.Database): void {
  const current = lugat.prepare('SELECT 1 FROM dictionary_entries LIMIT 1').get()
  if (current) return

  const path = seedPath()
  if (!existsSync(path)) return

  const seed = new Database(path, { readonly: true, fileMustExist: true })
  try {
    const insert = lugat.prepare(
      'INSERT INTO dictionary_entries (headword_ar, meaning_tr, source, license) VALUES (?, ?, ?, ?)'
    )
    const populate = lugat.transaction(() => {
      for (const entry of seed.prepare('SELECT headword_ar,meaning_tr,source,license FROM entries').iterate() as Iterable<DictionaryEntry>) {
        insert.run(entry.headword_ar, entry.meaning_tr, entry.source, entry.license)
      }
    })
    populate()
  } finally {
    seed.close()
  }
}
