import type Database from 'better-sqlite3'
import { normalizeArabic, toFtsMatchQuery } from './arabicNormalize'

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

export interface MealEntry {
  source_id: string
  title: string
  translator: string
  origin_url: string
  license_note: string
  text: string
}

export function getMealsForAyah(dbs: Databases, surah: number, ayah: number): MealEntry[] {
  return dbs.quran
    .prepare(
      `SELECT m.source_id, s.title, s.translator, s.origin_url, s.license_note, m.text
       FROM meal_entries m JOIN meal_sources s ON s.id = m.source_id
       WHERE m.surah = ? AND m.ayah = ? ORDER BY s.ordering, s.title`
    )
    .all(surah, ayah) as MealEntry[]
}

export interface TafsirEntry {
  source_id: string
  title: string
  author: string | null
  text: string
  mezhep: string | null
  language: string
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
      `SELECT t.source_id AS source_id, s.title AS title, s.author AS author, t.text AS text, s.language AS language,
              (SELECT tg.name FROM catalog.source_tags st
               JOIN catalog.tags tg ON tg.id = st.tag_id
               WHERE st.source_id = s.id AND tg.group_name = 'mezhep'
               LIMIT 1) AS mezhep
       FROM tafsir_entries t
       JOIN catalog.sources s ON s.id = t.source_id
       WHERE t.surah = ? AND ? BETWEEN t.ayah_from AND t.ayah_to
       ORDER BY s.language, s.title`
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

export interface TafsirSourceOption {
  id: string
  title: string
  author: string | null
  language: string
  mezhep: string | null
}

export function listTafsirSources(dbs: Databases): TafsirSourceOption[] {
  return dbs.tefsir
    .prepare(
      `SELECT s.id AS id, s.title AS title, s.author AS author, s.language AS language,
              (SELECT tg.name FROM catalog.source_tags st
               JOIN catalog.tags tg ON tg.id = st.tag_id
               WHERE st.source_id = s.id AND tg.group_name = 'mezhep'
               LIMIT 1) AS mezhep
       FROM catalog.sources s
       WHERE s.type = 'tefsir'
       ORDER BY s.language, s.title`
    )
    .all() as TafsirSourceOption[]
}

export interface MealSourceOption {
  id: string
  title: string
  translator: string
}

export function listMealSources(dbs: Databases): MealSourceOption[] {
  return dbs.quran
    .prepare('SELECT id, title, translator FROM meal_sources ORDER BY ordering, title')
    .all() as MealSourceOption[]
}

export function searchTafsirs(dbs: Databases, query: string): TafsirSearchResult[] {
  const matchQuery = toFtsMatchQuery(normalizeArabic(query))
  if (!matchQuery) return []
  return dbs.tefsir
    .prepare(
      `SELECT t.source_id AS source_id, s.title AS source_title, t.surah AS surah, t.ayah_from AS ayah, t.text AS text
       FROM tafsir_entries_fts f
       JOIN tafsir_entries t ON t.source_id = f.source_id AND t.surah = f.surah AND t.ayah_from = f.ayah_from
       JOIN catalog.sources s ON s.id = t.source_id
       WHERE f.text_normalized MATCH ? LIMIT 30`
    )
    .all(matchQuery) as TafsirSearchResult[]
}

export function searchAyahs(dbs: Databases, query: string): Ayah[] {
  const matchQuery = toFtsMatchQuery(normalizeArabic(query))
  if (!matchQuery) return []
  return dbs.quran
    .prepare(
      `SELECT a.surah AS surah, a.ayah AS ayah, a.text_uthmani AS text_uthmani
       FROM ayahs_fts f JOIN ayahs a ON a.surah = f.surah AND a.ayah = f.ayah
       WHERE f.text_normalized MATCH ? LIMIT 50`
    )
    .all(matchQuery) as Ayah[]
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
  text_tr: string | null
  translation_source: string | null
  translation_kind: 'source' | 'ai' | null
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
      `SELECT book_id, hadith_number, section_number, text_ar, text_tr, translation_source, translation_kind FROM hadiths
       WHERE book_id = ? AND section_number = ? ORDER BY hadith_number`
    )
    .all(bookId, sectionNumber) as Hadith[]
}

export function getHadithByNumber(dbs: Databases, bookId: string, hadithNumber: number): Hadith | null {
  const row = dbs.hadis
    .prepare('SELECT book_id, hadith_number, section_number, text_ar, text_tr, translation_source, translation_kind FROM hadiths WHERE book_id = ? AND hadith_number = ?')
    .get(bookId, hadithNumber) as Hadith | undefined
  return row ?? null
}

export function searchHadiths(dbs: Databases, query: string): Hadith[] {
  const matchQuery = toFtsMatchQuery(normalizeArabic(query))
  if (!matchQuery) return []
  return dbs.hadis
    .prepare(
      `SELECT h.book_id AS book_id, h.hadith_number AS hadith_number, h.section_number AS section_number, h.text_ar AS text_ar, h.text_tr AS text_tr,
              h.translation_source AS translation_source, h.translation_kind AS translation_kind
       FROM hadiths_fts f
       JOIN hadiths h ON h.book_id = f.book_id AND h.hadith_number = f.hadith_number
       WHERE f.text_normalized MATCH ? LIMIT 30`
    )
    .all(matchQuery) as Hadith[]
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
  meaning_tr: string | null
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
  const translation = dbs.lugat
    .prepare('SELECT meaning_tr FROM word_translations_tr WHERE surah = ? AND ayah = ? AND word_position = ?')
    .get(surah, ayah, wordPosition) as { meaning_tr: string | null } | undefined
  return {
    segments,
    gloss_en: gloss?.gloss_en ?? null,
    transliteration: gloss?.transliteration ?? null,
    meaning_tr: translation?.meaning_tr ?? null
  }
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

export interface DictionaryMatch {
  headword_ar: string
  meaning_tr: string
  source: string
}

// Both source tables are small enough (tens of thousands of short rows) for
// a full scan + in-process filter per search click to be effectively
// instant, so this reuses normalizeArabic directly instead of duplicating
// its diacritic-stripping rules as a SQL expression or registering it as a
// custom SQLite function on every place a `lugat` handle gets created.
export function searchDictionary(dbs: Databases, query: string): DictionaryMatch[] {
  const normalized = normalizeArabic(query.trim())
  if (!normalized) return []

  const quranRows = dbs.lugat
    .prepare(`SELECT DISTINCT text_ar, meaning_tr FROM word_translations_tr WHERE meaning_tr IS NOT NULL`)
    .all() as { text_ar: string; meaning_tr: string }[]
  const quranMatches: DictionaryMatch[] = quranRows
    .filter((r) => normalizeArabic(r.text_ar) === normalized)
    .slice(0, 10)
    .map((r) => ({ headword_ar: r.text_ar, meaning_tr: r.meaning_tr, source: "Kur'an (Açık Kuran)" }))

  const dictRows = dbs.lugat
    .prepare(`SELECT headword_ar, meaning_tr, source FROM dictionary_entries`)
    .all() as { headword_ar: string; meaning_tr: string; source: string }[]
  const dictMatches: DictionaryMatch[] = dictRows
    .filter((r) => normalizeArabic(r.headword_ar) === normalized)
    .map((r) => ({ headword_ar: r.headword_ar, meaning_tr: r.meaning_tr, source: r.source }))

  return [...quranMatches, ...dictMatches]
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

export function getWirdLogMonth(dbs: Databases, yearMonth: string): Record<string, number> {
  const rows = dbs.user
    .prepare("SELECT date, COUNT(*) AS count FROM wird_log WHERE date LIKE ? AND done = 1 GROUP BY date")
    .all(`${yearMonth}-%`) as { date: string; count: number }[]
  return Object.fromEntries(rows.map((r) => [r.date, r.count]))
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
  const matchQuery = toFtsMatchQuery(normalizeArabic(query))
  if (!matchQuery) return []
  return dbs.kitaplar
    .prepare(
      `SELECT bs.id, bs.book_id, bs.parent_id, bs.sort, bs.title, bs.text
       FROM book_sections_fts f
       JOIN book_sections bs ON bs.id = f.section_id
       WHERE f.text_normalized MATCH ? LIMIT 30`
    )
    .all(matchQuery) as BookSection[]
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

export interface Note {
  id: number
  target_type: string
  target_id: string
  text: string
  created_at: string
}

export function listNotes(dbs: Databases, targetType: string, targetId: string): Note[] {
  return dbs.user
    .prepare(
      'SELECT id, target_type, target_id, text, created_at FROM notes WHERE target_type = ? AND target_id = ? ORDER BY created_at'
    )
    .all(targetType, targetId) as Note[]
}

export function addNote(dbs: Databases, targetType: string, targetId: string, text: string): Note {
  const createdAt = new Date().toISOString()
  const info = dbs.user
    .prepare('INSERT INTO notes (target_type, target_id, text, created_at) VALUES (?, ?, ?, ?)')
    .run(targetType, targetId, text, createdAt)
  return { id: Number(info.lastInsertRowid), target_type: targetType, target_id: targetId, text, created_at: createdAt }
}

export function deleteNote(dbs: Databases, id: number): void {
  dbs.user.prepare('DELETE FROM notes WHERE id = ?').run(id)
}

export interface Bookmark {
  id: number
  target_type: string
  target_id: string
  created_at: string
}

export function isBookmarked(dbs: Databases, targetType: string, targetId: string): boolean {
  const row = dbs.user
    .prepare('SELECT 1 FROM bookmarks WHERE target_type = ? AND target_id = ?')
    .get(targetType, targetId)
  return row !== undefined
}

export function addBookmark(dbs: Databases, targetType: string, targetId: string): Bookmark {
  const createdAt = new Date().toISOString()
  const info = dbs.user
    .prepare('INSERT INTO bookmarks (target_type, target_id, created_at) VALUES (?, ?, ?)')
    .run(targetType, targetId, createdAt)
  return { id: Number(info.lastInsertRowid), target_type: targetType, target_id: targetId, created_at: createdAt }
}

export function removeBookmark(dbs: Databases, targetType: string, targetId: string): void {
  dbs.user.prepare('DELETE FROM bookmarks WHERE target_type = ? AND target_id = ?').run(targetType, targetId)
}

export interface LabeledTarget {
  target_type: string
  target_id: string
  label: string
  preview: string
}

function resolveTargetLabel(dbs: Databases, targetType: string, targetId: string): LabeledTarget | null {
  if (targetType === 'ayah') {
    const [surah, ayah] = targetId.split(':').map(Number)
    const row = dbs.quran
      .prepare('SELECT text_uthmani FROM ayahs WHERE surah = ? AND ayah = ?')
      .get(surah, ayah) as { text_uthmani: string } | undefined
    if (!row) return null
    return { target_type: targetType, target_id: targetId, label: `${surah}:${ayah}`, preview: row.text_uthmani }
  }
  if (targetType === 'hadith') {
    const [bookId, hadithNumberStr] = targetId.split(':')
    const hadithNumber = Number(hadithNumberStr)
    const row = dbs.hadis
      .prepare(
        `SELECT h.text_ar AS text_ar, b.title AS title FROM hadiths h
         JOIN hadith_books b ON b.id = h.book_id
         WHERE h.book_id = ? AND h.hadith_number = ?`
      )
      .get(bookId, hadithNumber) as { text_ar: string; title: string } | undefined
    if (!row) return null
    return {
      target_type: targetType,
      target_id: targetId,
      label: `${row.title} — No. ${hadithNumber}`,
      preview: row.text_ar
    }
  }
  if (targetType === 'book_section') {
    const [bookId, sectionIdStr] = targetId.split(':')
    const sectionId = Number(sectionIdStr)
    const row = dbs.kitaplar
      .prepare(
        `SELECT bs.title AS title, bs.text AS text, b.title AS book_title FROM book_sections bs
         JOIN books b ON b.id = bs.book_id
         WHERE bs.book_id = ? AND bs.id = ?`
      )
      .get(bookId, sectionId) as { title: string; text: string; book_title: string } | undefined
    if (!row) return null
    return {
      target_type: targetType,
      target_id: targetId,
      label: `${row.book_title}${row.title ? ' — ' + row.title : ''}`,
      preview: row.text
    }
  }
  return null
}

export interface BookmarkWithLabel extends Bookmark, LabeledTarget {}

export function listBookmarks(dbs: Databases): BookmarkWithLabel[] {
  const rows = dbs.user
    .prepare('SELECT id, target_type, target_id, created_at FROM bookmarks ORDER BY created_at DESC')
    .all() as Bookmark[]
  return rows.flatMap((row) => {
    const resolved = resolveTargetLabel(dbs, row.target_type, row.target_id)
    return resolved ? [{ ...row, ...resolved }] : []
  })
}

export interface NoteWithLabel extends Note, LabeledTarget {}

export function listAllNotes(dbs: Databases): NoteWithLabel[] {
  const rows = dbs.user.prepare('SELECT id, target_type, target_id, text, created_at FROM notes ORDER BY created_at DESC').all() as Note[]
  return rows.flatMap((row) => {
    const resolved = resolveTargetLabel(dbs, row.target_type, row.target_id)
    return resolved ? [{ ...row, ...resolved }] : []
  })
}

export interface RecentlyRead {
  book_id: string
  title: string
  position: string
  updated_at: string
}

export function listRecentlyRead(dbs: Databases): RecentlyRead[] {
  const rows = dbs.user
    .prepare('SELECT book_id, position, updated_at FROM reading_progress ORDER BY updated_at DESC')
    .all() as { book_id: string; position: string; updated_at: string }[]
  return rows.map((row) => {
    if (row.book_id === 'quran') return { ...row, title: "Kur'an-ı Kerim" }
    const book = dbs.kitaplar.prepare('SELECT title FROM books WHERE id = ?').get(row.book_id) as
      | { title: string }
      | undefined
    return { ...row, title: book?.title ?? row.book_id }
  })
}

export interface ChatMessageRecord {
  id: number
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export function listChatHistory(dbs: Databases): ChatMessageRecord[] {
  return dbs.user
    .prepare('SELECT id, role, content, created_at FROM ai_chat_messages ORDER BY id')
    .all() as ChatMessageRecord[]
}

export function addChatMessage(dbs: Databases, role: 'user' | 'assistant', content: string): void {
  dbs.user
    .prepare('INSERT INTO ai_chat_messages (role, content, created_at) VALUES (?, ?, ?)')
    .run(role, content, new Date().toISOString())
}

export function clearChatHistory(dbs: Databases): void {
  dbs.user.prepare('DELETE FROM ai_chat_messages').run()
}

export function getSetting(dbs: Databases, key: string): string | null {
  const row = dbs.user.prepare('SELECT value FROM settings WHERE key = ?').get(key) as { value: string } | undefined
  return row?.value ?? null
}

export function setSetting(dbs: Databases, key: string, value: string): void {
  dbs.user
    .prepare(
      `INSERT INTO settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`
    )
    .run(key, value)
}

export function isLibraryEmpty(dbs: Databases): boolean {
  const row = dbs.quran.prepare('SELECT COUNT(*) AS count FROM surahs').get() as { count: number }
  return row.count === 0
}
