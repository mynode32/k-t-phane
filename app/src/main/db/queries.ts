import type Database from 'better-sqlite3'
import { normalizeArabic } from './arabicNormalize'

export interface Databases {
  catalog: Database.Database
  quran: Database.Database
  tefsir: Database.Database
  user: Database.Database
}

export interface Surah {
  number: number
  name_ar: string
  name_tr: string
  ayah_count: number
  revelation_place: string
}

export interface Ayah {
  surah: number
  ayah: number
  text_uthmani: string
  text_simple: string
}

export interface TafsirEntry {
  source_id: string
  title: string
  author: string | null
  text: string
  mezhep: string | null
}

export function listSurahs(dbs: Databases): Surah[] {
  return dbs.quran
    .prepare('SELECT number, name_ar, name_tr, ayah_count, revelation_place FROM surahs ORDER BY number')
    .all() as Surah[]
}

export function getAyahs(dbs: Databases, surah: number): Ayah[] {
  return dbs.quran
    .prepare('SELECT surah, ayah, text_uthmani, text_simple FROM ayahs WHERE surah = ? ORDER BY ayah')
    .all(surah) as Ayah[]
}

export function getTafsirsForAyah(dbs: Databases, surah: number, ayah: number): TafsirEntry[] {
  return dbs.tefsir
    .prepare(
      `SELECT t.source_id AS source_id, s.title AS title, s.author AS author, t.text AS text,
              (SELECT tg.name FROM catalog.source_tags st
               JOIN catalog.tags tg ON tg.id = st.tag_id
               WHERE st.source_id = s.id AND tg.group_name = 'mezhep'
               LIMIT 1) AS mezhep
       FROM tafsir_entries t
       JOIN catalog.sources s ON s.id = t.source_id
       WHERE t.surah = ? AND t.ayah = ?
       ORDER BY s.title`
    )
    .all(surah, ayah) as TafsirEntry[]
}

export function searchAyahs(dbs: Databases, query: string): Ayah[] {
  const normalized = normalizeArabic(query)
  if (!normalized) return []
  return dbs.quran
    .prepare(
      `SELECT a.surah AS surah, a.ayah AS ayah, a.text_uthmani AS text_uthmani
       FROM ayahs_fts f JOIN ayahs a ON a.surah = f.surah AND a.ayah = f.ayah
       WHERE f.text_normalized MATCH ? LIMIT 50`
    )
    .all(`${normalized}*`) as Ayah[]
}

export function getReadingProgress(dbs: Databases): { surah: number; ayah: number } | null {
  const row = dbs.user.prepare("SELECT position FROM reading_progress WHERE book_id = 'quran'").get() as
    | { position: string }
    | undefined
  return row ? JSON.parse(row.position) : null
}

export function setReadingProgress(dbs: Databases, surah: number, ayah: number): void {
  dbs.user
    .prepare(
      `INSERT INTO reading_progress (book_id, position, updated_at) VALUES ('quran', ?, ?)
       ON CONFLICT(book_id) DO UPDATE SET position = excluded.position, updated_at = excluded.updated_at`
    )
    .run(JSON.stringify({ surah, ayah }), new Date().toISOString())
}

export function isLibraryEmpty(dbs: Databases): boolean {
  const row = dbs.quran.prepare('SELECT COUNT(*) AS count FROM surahs').get() as { count: number }
  return row.count === 0
}
