import { app } from 'electron'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import Database from 'better-sqlite3'

export interface FullArabicCommentary {
  book_id: string
  hadith_number: number
  source_hadith_number: string
  text_ar: string
  source_url: string
}

let commentaryDb: Database.Database | null = null

function commentaryPath(): string {
  return app.isPackaged
    ? join(process.resourcesPath, 'full_arabic_sharh.sqlite')
    : join(__dirname, '..', '..', 'resources', 'full_arabic_sharh.sqlite')
}

export function getFullArabicCommentary(bookId: string, hadithNumber: number): FullArabicCommentary | null {
  if (!Number.isFinite(hadithNumber)) return null
  const path = commentaryPath()
  if (!existsSync(path)) return null
  commentaryDb ??= new Database(path, { readonly: true, fileMustExist: true })
  return commentaryDb.prepare(
    'SELECT book_id,hadith_number,source_hadith_number,text_ar,source_url FROM commentaries WHERE book_id=? AND hadith_number=?'
  ).get(bookId, hadithNumber) as FullArabicCommentary | undefined ?? null
}

export function closeFullArabicCommentary(): void {
  commentaryDb?.close()
  commentaryDb = null
}
