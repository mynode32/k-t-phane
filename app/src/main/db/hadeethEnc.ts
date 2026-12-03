import { app } from 'electron'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import Database from 'better-sqlite3'

export interface HadeethEncRecord {
  id: string
  title_tr: string | null
  explanation_ar: string | null
  explanation_tr: string | null
  references_ar: string | null
  references_tr: string | null
}

let db: Database.Database | null = null

function databasePath(): string {
  return app.isPackaged
    ? join(process.resourcesPath, 'hadeethenc.sqlite')
    : join(__dirname, '..', '..', 'resources', 'hadeethenc.sqlite')
}

export function getHadeethEncRecords(bookId: string, hadithNumber: number): HadeethEncRecord[] {
  if (!Number.isFinite(hadithNumber)) return []
  const path = databasePath()
  if (!existsSync(path)) return []
  db ??= new Database(path, { readonly: true, fileMustExist: true })
  return db.prepare(
    `SELECT r.id,r.title_tr,r.explanation_ar,r.explanation_tr,r.references_ar,r.references_tr
     FROM matches m JOIN records r ON r.id=m.record_id
     WHERE m.book_id=? AND m.hadith_number=? ORDER BY r.id`
  ).all(bookId, hadithNumber) as HadeethEncRecord[]
}

export function closeHadeethEnc(): void {
  db?.close()
  db = null
}
