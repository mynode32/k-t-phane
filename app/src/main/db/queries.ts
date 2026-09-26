import type Database from 'better-sqlite3'
import { normalizeArabic } from './arabicNormalize'

export interface Databases {
  catalog: Database.Database
  quran: Database.Database
  tefsir: Database.Database
  hadis: Database.Database
  lugat: Database.Database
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

export interface HadithBook {
  id: string
  title: string
  author: string | null
  death_year_hijri: number | null
  total_hadiths: number
}

export interface HadithSection {
  section_number: number
  name: string
  hadith_first: number
  hadith_last: number
}

export interface Hadith {
  book_id: string
  hadith_number: number
  section_number: number
  text_ar: string
}

export function listHadithBooks(dbs: Databases): HadithBook[] {
  return dbs.hadis
    .prepare('SELECT id, title, author, death_year_hijri, total_hadiths FROM hadith_books ORDER BY title')
    .all() as HadithBook[]
}

export function getHadithSections(dbs: Databases, bookId: string): HadithSection[] {
  return dbs.hadis
    .prepare(
      `SELECT section_number, name, hadith_first, hadith_last FROM hadith_sections
       WHERE book_id = ? ORDER BY section_number`
    )
    .all(bookId) as HadithSection[]
}

export function getHadiths(dbs: Databases, bookId: string, sectionNumber: number): Hadith[] {
  return dbs.hadis
    .prepare(
      `SELECT book_id, hadith_number, section_number, text_ar FROM hadiths
       WHERE book_id = ? AND section_number = ? ORDER BY hadith_number`
    )
    .all(bookId, sectionNumber) as Hadith[]
}

export function getHadithByNumber(dbs: Databases, bookId: string, hadithNumber: number): Hadith | null {
  const row = dbs.hadis
    .prepare('SELECT book_id, hadith_number, section_number, text_ar FROM hadiths WHERE book_id = ? AND hadith_number = ?')
    .get(bookId, hadithNumber) as Hadith | undefined
  return row ?? null
}

export interface WordSegment {
  segment_position: number
  text_ar: string
  pos: string
  root: string | null
  lemma: string | null
}

export interface WordInfo {
  segments: WordSegment[]
  gloss_en: string | null
  transliteration: string | null
}

export function getWordInfo(dbs: Databases, surah: number, ayah: number, wordPosition: number): WordInfo {
  const segments = dbs.lugat
    .prepare(
      `SELECT segment_position, text_ar, pos, root, lemma FROM word_morphology
       WHERE surah = ? AND ayah = ? AND word_position = ? ORDER BY segment_position`
    )
    .all(surah, ayah, wordPosition) as WordSegment[]
  const gloss = dbs.lugat
    .prepare('SELECT gloss_en, transliteration FROM word_glosses WHERE surah = ? AND ayah = ? AND word_position = ?')
    .get(surah, ayah, wordPosition) as { gloss_en: string | null; transliteration: string | null } | undefined
  return { segments, gloss_en: gloss?.gloss_en ?? null, transliteration: gloss?.transliteration ?? null }
}

export interface RootOccurrence {
  surah: number
  ayah: number
  word_position: number
  text_ar: string
}

export function searchByRoot(dbs: Databases, root: string): RootOccurrence[] {
  return dbs.lugat
    .prepare(
      `SELECT DISTINCT surah, ayah, word_position, text_ar FROM word_morphology
       WHERE root = ? ORDER BY surah, ayah, word_position LIMIT 200`
    )
    .all(root) as RootOccurrence[]
}

export function isLibraryEmpty(dbs: Databases): boolean {
  const row = dbs.quran.prepare('SELECT COUNT(*) AS count FROM surahs').get() as { count: number }
  return row.count === 0
}
