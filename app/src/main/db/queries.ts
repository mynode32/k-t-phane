import type Database from 'better-sqlite3'
import { normalizeArabic } from './arabicNormalize'

export interface Databases {
  catalog: Database.Database
  quran: Database.Database
  tefsir: Database.Database
  hadis: Database.Database
  lugat: Database.Database
  zikir: Database.Database
  kitaplar: Database.Database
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

export interface TafsirSearchResult {
  source_id: string
  source_title: string
  surah: number
  ayah: number
  text: string
}

export function searchTafsirs(dbs: Databases, query: string): TafsirSearchResult[] {
  const normalized = normalizeArabic(query)
  if (!normalized) return []
  return dbs.tefsir
    .prepare(
      `SELECT t.source_id AS source_id, s.title AS source_title, t.surah AS surah, t.ayah AS ayah, t.text AS text
       FROM tafsir_entries_fts f
       JOIN tafsir_entries t ON t.source_id = f.source_id AND t.surah = f.surah AND t.ayah = f.ayah
       JOIN catalog.sources s ON s.id = t.source_id
       WHERE f.text_normalized MATCH ? LIMIT 30`
    )
    .all(`${normalized}*`) as TafsirSearchResult[]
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

export function searchHadiths(dbs: Databases, query: string): Hadith[] {
  const normalized = normalizeArabic(query)
  if (!normalized) return []
  return dbs.hadis
    .prepare(
      `SELECT h.book_id AS book_id, h.hadith_number AS hadith_number, h.section_number AS section_number, h.text_ar AS text_ar
       FROM hadiths_fts f
       JOIN hadiths h ON h.book_id = f.book_id AND h.hadith_number = f.hadith_number
       WHERE f.text_normalized MATCH ? LIMIT 30`
    )
    .all(`${normalized}*`) as Hadith[]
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

export interface WirdText {
  id: string
  title: string
  collection: string
  day_of_week: number | null
  ordering: number
  text_ar: string
}

export function listWirdTexts(dbs: Databases): WirdText[] {
  return dbs.zikir
    .prepare('SELECT id, title, collection, day_of_week, ordering, text_ar FROM wird_texts ORDER BY ordering')
    .all() as WirdText[]
}

export function getWirdForDay(dbs: Databases, dayOfWeek: number): WirdText[] {
  return dbs.zikir
    .prepare(
      'SELECT id, title, collection, day_of_week, ordering, text_ar FROM wird_texts WHERE day_of_week = ? ORDER BY ordering'
    )
    .all(dayOfWeek) as WirdText[]
}

export function getWirdLog(dbs: Databases, date: string): Record<string, boolean> {
  const rows = dbs.user.prepare('SELECT wird_id, done FROM wird_log WHERE date = ?').all(date) as {
    wird_id: string
    done: number
  }[]
  return Object.fromEntries(rows.map((r) => [r.wird_id, r.done === 1]))
}

export function setWirdDone(dbs: Databases, date: string, wirdId: string, done: boolean): void {
  dbs.user
    .prepare(
      `INSERT INTO wird_log (date, wird_id, done) VALUES (?, ?, ?)
       ON CONFLICT(date, wird_id) DO UPDATE SET done = excluded.done`
    )
    .run(date, wirdId, done ? 1 : 0)
}

export interface Book {
  id: string
  title: string
  author: string | null
}

export interface BookSection {
  id: number
  book_id: string
  parent_id: number | null
  sort: number
  title: string
  text: string
}

export function listBooks(dbs: Databases): Book[] {
  return dbs.kitaplar.prepare('SELECT id, title, author FROM books ORDER BY title').all() as Book[]
}

export function getBookSections(dbs: Databases, bookId: string): BookSection[] {
  return dbs.kitaplar
    .prepare('SELECT id, book_id, parent_id, sort, title, text FROM book_sections WHERE book_id = ? ORDER BY sort')
    .all(bookId) as BookSection[]
}

export function searchBookSections(dbs: Databases, query: string): BookSection[] {
  const normalized = normalizeArabic(query)
  if (!normalized) return []
  return dbs.kitaplar
    .prepare(
      `SELECT bs.id, bs.book_id, bs.parent_id, bs.sort, bs.title, bs.text
       FROM book_sections_fts f
       JOIN book_sections bs ON bs.id = f.section_id
       WHERE f.text_normalized MATCH ? LIMIT 30`
    )
    .all(`${normalized}*`) as BookSection[]
}

export function getBookProgress(dbs: Databases, bookId: string): number | null {
  const row = dbs.user.prepare('SELECT position FROM reading_progress WHERE book_id = ?').get(bookId) as
    | { position: string }
    | undefined
  return row ? Number(row.position) : null
}

export function setBookProgress(dbs: Databases, bookId: string, sectionId: number): void {
  dbs.user
    .prepare(
      `INSERT INTO reading_progress (book_id, position, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(book_id) DO UPDATE SET position = excluded.position, updated_at = excluded.updated_at`
    )
    .run(bookId, String(sectionId), new Date().toISOString())
}

export interface Topic {
  id: string
  title: string
}

export function listTopics(dbs: Databases): Topic[] {
  return dbs.kitaplar.prepare('SELECT id, title FROM topics ORDER BY rowid').all() as Topic[]
}

export interface TopicMatch {
  book_id: string
  book_title: string
  mezhep: string | null
  sections: BookSection[]
}

export function getTopicComparison(dbs: Databases, topicId: string): TopicMatch[] {
  const bookRows = dbs.kitaplar
    .prepare(
      `SELECT DISTINCT b.id AS book_id, b.title AS book_title,
              (SELECT tg.name FROM catalog.source_tags st
               JOIN catalog.tags tg ON tg.id = st.tag_id
               WHERE st.source_id = b.source_id AND tg.group_name = 'mezhep'
               LIMIT 1) AS mezhep
       FROM topic_links tl
       JOIN book_sections bs ON bs.id = tl.book_section_id
       JOIN books b ON b.id = bs.book_id
       WHERE tl.topic_id = ?
       ORDER BY b.title`
    )
    .all(topicId) as { book_id: string; book_title: string; mezhep: string | null }[]

  return bookRows.map((row) => ({
    ...row,
    sections: dbs.kitaplar
      .prepare(
        `SELECT bs.id, bs.book_id, bs.parent_id, bs.sort, bs.title, bs.text FROM topic_links tl
         JOIN book_sections bs ON bs.id = tl.book_section_id
         WHERE tl.topic_id = ? AND bs.book_id = ? ORDER BY bs.sort`
      )
      .all(topicId, row.book_id) as BookSection[]
  }))
}

export interface SiraEvent {
  id: string
  name: string
  year_hijri: number | null
  place: string | null
}

export function listSiraEvents(dbs: Databases): SiraEvent[] {
  return dbs.kitaplar
    .prepare('SELECT id, name, year_hijri, place FROM sira_events ORDER BY rowid')
    .all() as SiraEvent[]
}

export function getSiraEventSections(dbs: Databases, eventId: string): BookSection[] {
  return dbs.kitaplar
    .prepare(
      `SELECT bs.id, bs.book_id, bs.parent_id, bs.sort, bs.title, bs.text FROM sira_links sl
       JOIN book_sections bs ON bs.id = sl.book_section_id
       WHERE sl.event_id = ? ORDER BY bs.sort`
    )
    .all(eventId) as BookSection[]
}

export interface PersonalBook {
  id: number
  title: string
  file_path: string
  kind: 'pdf' | 'epub'
  shelf: string | null
  added_at: string
}

export function addPersonalBook(
  dbs: Databases,
  title: string,
  filePath: string,
  kind: 'pdf' | 'epub',
  shelf: string | null
): number {
  const info = dbs.user
    .prepare('INSERT INTO personal_books (title, file_path, kind, shelf, added_at) VALUES (?, ?, ?, ?, ?)')
    .run(title, filePath, kind, shelf, new Date().toISOString())
  return Number(info.lastInsertRowid)
}

export function listPersonalBooks(dbs: Databases): PersonalBook[] {
  return dbs.user
    .prepare('SELECT id, title, file_path, kind, shelf, added_at FROM personal_books ORDER BY added_at DESC')
    .all() as PersonalBook[]
}

export function removePersonalBook(dbs: Databases, id: number): void {
  dbs.user.prepare('DELETE FROM personal_books WHERE id = ?').run(id)
}

export interface GlobalSearchResults {
  ayahs: Ayah[]
  tafsirs: TafsirSearchResult[]
  hadiths: Hadith[]
  bookSections: BookSection[]
}

export function globalSearch(dbs: Databases, query: string): GlobalSearchResults {
  return {
    ayahs: searchAyahs(dbs, query),
    tafsirs: searchTafsirs(dbs, query),
    hadiths: searchHadiths(dbs, query),
    bookSections: searchBookSections(dbs, query)
  }
}

export function isLibraryEmpty(dbs: Databases): boolean {
  const row = dbs.quran.prepare('SELECT COUNT(*) AS count FROM surahs').get() as { count: number }
  return row.count === 0
}
