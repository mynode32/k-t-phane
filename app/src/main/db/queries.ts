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
  juz: number | null
  hizb_quarter: number | null
  page: number | null
  ruku: number | null
  sajda_type: string | null
  translation_tr?: string | null
}

export interface QuranMarker {
  number: number
  surah: number
  ayah: number
}

export interface QuranNavigation {
  pages: QuranMarker[]
  juzs: QuranMarker[]
  hizbs: QuranMarker[]
}

export function listQuranNavigation(dbs: Databases): QuranNavigation {
  const firstMarkers = (column: 'page' | 'juz' | 'hizb_quarter'): QuranMarker[] =>
    dbs.quran.prepare(
      `WITH ranked AS (
         SELECT ${column} AS number, surah, ayah,
                ROW_NUMBER() OVER (PARTITION BY ${column} ORDER BY surah, ayah) AS row_number
         FROM ayah_metadata
       )
       SELECT number, surah, ayah FROM ranked WHERE row_number = 1 ORDER BY number`
    ).all() as QuranMarker[]
  return { pages: firstMarkers('page'), juzs: firstMarkers('juz'), hizbs: firstMarkers('hizb_quarter') }
}

export interface MealEntry {
  source_id: string
  title: string
  translator: string
  origin_url: string
  license_note: string
  text: string
  combined_from?: number | null
  combined_to?: number | null
}

export function getMealsForAyah(dbs: Databases, surah: number, ayah: number): MealEntry[] {
  try {
    return dbs.quran
      .prepare(
        `SELECT m.source_id, s.title, s.translator, s.origin_url, s.license_note, m.text,
                r.ayah_from AS combined_from, r.ayah_to AS combined_to
         FROM meal_entries m
         JOIN meal_sources s ON s.id = m.source_id
         LEFT JOIN meal_combined_ranges r
           ON r.source_id = m.source_id AND r.surah = m.surah AND r.ayah = m.ayah
         WHERE m.surah = ? AND m.ayah = ? ORDER BY s.ordering, s.title`
      )
      .all(surah, ayah) as MealEntry[]
  } catch {
    return dbs.quran
      .prepare(
        `SELECT m.source_id, s.title, s.translator, s.origin_url, s.license_note, m.text
         FROM meal_entries m JOIN meal_sources s ON s.id = m.source_id
         WHERE m.surah = ? AND m.ayah = ? ORDER BY s.ordering, s.title`
      )
      .all(surah, ayah) as MealEntry[]
  }
}

export interface TafsirEntry {
  source_id: string
  title: string
  author: string | null
  text: string
  mezhep: string | null
  language: string
  origin_url: string | null
  license: string | null
  ayah_from: number
  ayah_to: number
}

export function listSurahs(dbs: Databases): Surah[] {
  return dbs.quran
    .prepare('SELECT number, name_ar, name_tr, ayah_count, revelation_place FROM surahs ORDER BY number')
    .all() as Surah[]
}

export function getAyahs(dbs: Databases, surah: number): Ayah[] {
  return dbs.quran
    .prepare(
      `SELECT a.surah, a.ayah, a.text_uthmani, a.text_simple, m.juz, m.hizb_quarter, m.page, m.ruku, m.sajda_type,
              me.text AS translation_tr
       FROM ayahs a
       LEFT JOIN ayah_metadata m ON m.surah = a.surah AND m.ayah = a.ayah
       LEFT JOIN meal_entries me ON me.source_id = 'diyanet' AND me.surah = a.surah AND me.ayah = a.ayah
       WHERE a.surah = ? ORDER BY a.ayah`
    )
    .all(surah) as Ayah[]
}

export interface PageAyah extends Ayah {
  surah_name_ar: string
  surah_name_tr: string
  revelation_place: string
}

export function getAyahsByPage(dbs: Databases, page: number): PageAyah[] {
  return dbs.quran
    .prepare(
      `SELECT a.surah, a.ayah, a.text_uthmani, a.text_simple, m.juz, m.hizb_quarter, m.page, m.ruku, m.sajda_type,
              me.text AS translation_tr, s.name_ar AS surah_name_ar, s.name_tr AS surah_name_tr, s.revelation_place
       FROM ayahs a
       JOIN ayah_metadata m ON m.surah = a.surah AND m.ayah = a.ayah
       JOIN surahs s ON s.number = a.surah
       LEFT JOIN meal_entries me ON me.source_id = 'diyanet' AND me.surah = a.surah AND me.ayah = a.ayah
       WHERE m.page = ?
       ORDER BY a.surah, a.ayah`
    )
    .all(page) as PageAyah[]
}

export interface AsbabAlNuzulEntry {
  id: number
  surah: number
  ayah_from: number
  ayah_to: number
  source: string
  text_ar: string | null
  text_tr: string
}

export function getAsbabAlNuzul(dbs: Databases, surah: number, ayah: number): AsbabAlNuzulEntry[] {
  return dbs.quran
    .prepare(
      `SELECT id, surah, ayah_from, ayah_to, source, text_ar, text_tr
       FROM asbab_al_nuzul
       WHERE surah = ? AND ? BETWEEN ayah_from AND ayah_to
       ORDER BY id`
    )
    .all(surah, ayah) as AsbabAlNuzulEntry[]
}

export function listAllAsbabAlNuzul(dbs: Databases, surah?: number): AsbabAlNuzulEntry[] {
  if (surah && surah > 0) {
    const curated = dbs.quran
      .prepare(
        `SELECT id, surah, ayah_from, ayah_to, source, text_ar, text_tr
         FROM asbab_al_nuzul
         WHERE surah = ?
         ORDER BY surah, ayah_from`
      )
      .all(surah) as AsbabAlNuzulEntry[]
    if (curated.length > 0) return curated

    // 114-Surah Fallback Index: extract nuzul narrations from Durr al-Manthur / Tabari / Kurtubi in tefsir.db
    try {
      const rows = dbs.tefsir
        .prepare(
          `SELECT source_id, ayah_from, ayah_to, text
           FROM tafsir_entries
           WHERE surah = ?
             AND source_id IN ('tr-tefsir-durrul-mensur', 'tr-tefsir-taberi', 'tr-tefsir-kurtubi', 'tr-tefsir-elmalili-sade')
             AND (text LIKE '%nüzul%' OR text LIKE '%nâzil%' OR text LIKE '%nazil%' OR text LIKE '%indi%' OR text LIKE '%sebeb%')
           ORDER BY ayah_from, CASE source_id WHEN 'tr-tefsir-durrul-mensur' THEN 1 WHEN 'tr-tefsir-taberi' THEN 2 WHEN 'tr-tefsir-kurtubi' THEN 3 ELSE 4 END
           LIMIT 8`
        )
        .all(surah) as { source_id: string; ayah_from: number; ayah_to: number; text: string }[]
      const labelMap: Record<string, string> = {
        'tr-tefsir-durrul-mensur': "ed-Dürrü'l-Mensûr (Süyûtî)",
        'tr-tefsir-taberi': 'Taberî Tefsiri',
        'tr-tefsir-kurtubi': 'Kurtubî Tefsiri',
        'tr-tefsir-elmalili-sade': 'Elmalılı Tefsiri'
      }
      return rows.map((r, idx) => ({
        id: 100000 + surah * 100 + idx,
        surah,
        ayah_from: r.ayah_from,
        ayah_to: r.ayah_to,
        source: labelMap[r.source_id] || r.source_id,
        text_ar: null,
        text_tr: r.text.replace(/\[\[[^\]]*\]\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 420)
      }))
    } catch {
      return []
    }
  }
  return dbs.quran
    .prepare(
      `SELECT id, surah, ayah_from, ayah_to, source, text_ar, text_tr
       FROM asbab_al_nuzul
       ORDER BY surah, ayah_from`
    )
    .all() as AsbabAlNuzulEntry[]
}

export interface QuranTopic {
  id: string
  title_tr: string
  title_ar: string | null
  description_tr: string | null
  icon: string | null
  sort: number
  link_count?: number
}

export function listQuranTopics(dbs: Databases): QuranTopic[] {
  return dbs.quran
    .prepare(
      `SELECT t.id, t.title_tr, t.title_ar, t.description_tr, t.icon, t.sort,
              count(tl.surah) AS link_count
       FROM quran_topics t
       LEFT JOIN quran_topic_links tl ON tl.topic_id = t.id
       GROUP BY t.id
       ORDER BY t.sort`
    )
    .all() as QuranTopic[]
}

export interface QuranTopicAyahMatch {
  topic_id: string
  surah: number
  ayah_from: number
  ayah_to: number
  note_tr: string | null
  surah_name_tr: string
  text_uthmani: string
  text_tr?: string | null
}

export function getAyahsForQuranTopic(dbs: Databases, topicId: string): QuranTopicAyahMatch[] {
  return dbs.quran
    .prepare(
      `SELECT tl.topic_id, tl.surah, tl.ayah_from, tl.ayah_to, tl.note_tr, s.name_tr AS surah_name_tr,
              (SELECT a.text_uthmani FROM ayahs a WHERE a.surah = tl.surah AND a.ayah = tl.ayah_from) AS text_uthmani,
              (SELECT me.text FROM meal_entries me WHERE me.surah = tl.surah AND me.ayah = tl.ayah_from AND me.source_id = 'diyanet') AS text_tr
       FROM quran_topic_links tl
       JOIN surahs s ON s.number = tl.surah
       WHERE tl.topic_id = ?
       ORDER BY tl.surah, tl.ayah_from`
    )
    .all(topicId) as QuranTopicAyahMatch[]
}


export function getTafsirsForAyah(dbs: Databases, surah: number, ayah: number, sourceIds?: string[], maxResults?: number): TafsirEntry[] {
  if (sourceIds && sourceIds.length === 0) return []
  const sourceFilter = sourceIds ? `AND t.source_id IN (${sourceIds.map(() => '?').join(',')})` : ''
  const resultLimit = maxResults && maxResults > 0 ? 'LIMIT ?' : ''
  return dbs.tefsir
    .prepare(
      `SELECT t.source_id AS source_id, s.title AS title, s.author AS author, t.text AS text, s.language AS language,
              s.origin_url AS origin_url, s.license AS license, t.ayah_from AS ayah_from, t.ayah_to AS ayah_to,
              (SELECT tg.name FROM catalog.source_tags st
               JOIN catalog.tags tg ON tg.id = st.tag_id
               WHERE st.source_id = s.id AND tg.group_name = 'mezhep'
               LIMIT 1) AS mezhep
       FROM tafsir_entries t
       JOIN catalog.sources s ON s.id = t.source_id
       WHERE t.surah = ? AND ? BETWEEN t.ayah_from AND t.ayah_to ${sourceFilter}
       ORDER BY s.language, s.title ${resultLimit}`
    )
    .all(surah, ayah, ...(sourceIds ?? []), ...(resultLimit ? [maxResults] : [])) as TafsirEntry[]
}

export function getTafsirHeadingsForAyah(dbs: Databases, surah: number, ayah: number, sourceIds: string[]): TafsirEntry[] {
  if (sourceIds.length === 0) return []
  const placeholders = sourceIds.map(() => '?').join(',')
  return dbs.tefsir.prepare(
    `SELECT t.source_id AS source_id, s.title AS title, s.author AS author, '' AS text,
            s.language AS language, s.origin_url AS origin_url, s.license AS license,
            t.ayah_from AS ayah_from, t.ayah_to AS ayah_to,
            (SELECT tg.name FROM catalog.source_tags st JOIN catalog.tags tg ON tg.id=st.tag_id
             WHERE st.source_id=s.id AND tg.group_name='mezhep' LIMIT 1) AS mezhep
     FROM tafsir_entries t JOIN catalog.sources s ON s.id=t.source_id
     WHERE t.surah=? AND ? BETWEEN t.ayah_from AND t.ayah_to
       AND t.source_id IN (${placeholders})
     ORDER BY s.language,s.title`
  ).all(surah, ayah, ...sourceIds) as TafsirEntry[]
}

export interface SurahTafsirPageOptions {
  limit?: number
  offset?: number
  search?: string
}

export interface SurahTafsirPageResult {
  entries: TafsirEntry[]
  totalCount: number
  hasMore: boolean
  ayahRanges: Array<{ ayah_from: number; ayah_to: number }>
}

export interface AyahTafsirCounts {
  total: number
  trCount: number
  arCount: number
}

export function getAyahTafsirCounts(
  dbs: Databases,
  surah: number,
  ayah: number,
  allowedSourceIds?: string[]
): AyahTafsirCounts {
  if (allowedSourceIds && allowedSourceIds.length === 0) {
    return { total: 0, trCount: 0, arCount: 0 }
  }
  const sourceFilter = allowedSourceIds
    ? `AND t.source_id IN (${allowedSourceIds.map(() => '?').join(',')})`
    : ''
  const row = dbs.tefsir
    .prepare(
      `SELECT COUNT(DISTINCT t.source_id) AS total,
              COUNT(DISTINCT CASE WHEN s.language = 'tr' THEN t.source_id END) AS tr_count,
              COUNT(DISTINCT CASE WHEN COALESCE(s.language, 'ar') != 'tr' THEN t.source_id END) AS ar_count
       FROM tafsir_entries t
       LEFT JOIN catalog.sources s ON s.id = t.source_id
       WHERE t.surah = ? AND ? BETWEEN t.ayah_from AND t.ayah_to ${sourceFilter}`
    )
    .get(surah, ayah, ...(allowedSourceIds ?? [])) as
    | { total?: number; tr_count?: number; ar_count?: number }
    | undefined
  return {
    total: Number(row?.total ?? 0),
    trCount: Number(row?.tr_count ?? 0),
    arCount: Number(row?.ar_count ?? 0)
  }
}

export function getTafsirsForSurah(dbs: Databases, surah: number, sourceId: string): TafsirEntry[] {
  if (!sourceId || !sourceId.trim()) return []
  return dbs.tefsir
    .prepare(
      `SELECT t.source_id AS source_id, COALESCE(s.title, t.source_id) AS title, s.author AS author, t.text AS text,
              COALESCE(s.language, 'ar') AS language, s.origin_url AS origin_url, s.license AS license,
              t.ayah_from AS ayah_from, t.ayah_to AS ayah_to,
              (SELECT tg.name FROM catalog.source_tags st
               JOIN catalog.tags tg ON tg.id = st.tag_id
               WHERE st.source_id = s.id AND tg.group_name = 'mezhep'
               LIMIT 1) AS mezhep
       FROM tafsir_entries t
       LEFT JOIN catalog.sources s ON s.id = t.source_id
       WHERE t.surah = ? AND t.source_id = ?
       ORDER BY t.ayah_from ASC, t.ayah_to ASC`
    )
    .all(surah, sourceId) as TafsirEntry[]
}

export function getTafsirsForSurahPage(
  dbs: Databases,
  surah: number,
  sourceId: string,
  options?: SurahTafsirPageOptions
): SurahTafsirPageResult {
  if (!sourceId || !sourceId.trim()) {
    return { entries: [], totalCount: 0, hasMore: false, ayahRanges: [] }
  }
  const limit = Math.max(1, Math.min(300, Number(options?.limit ?? 25)))
  const offset = Math.max(0, Number(options?.offset ?? 0))
  const search = options?.search?.trim() ?? ''

  const ayahRanges = dbs.tefsir
    .prepare(
      `SELECT t.ayah_from AS ayah_from, t.ayah_to AS ayah_to
       FROM tafsir_entries t
       WHERE t.surah = ? AND t.source_id = ?
       ORDER BY t.ayah_from ASC, t.ayah_to ASC`
    )
    .all(surah, sourceId) as Array<{ ayah_from: number; ayah_to: number }>

  if (search) {
    // Turkish locale-aware case-folding + Arabic diacritic normalization + literal '%'/'_' matching
    // Also matches the ayah's Arabic text and Turkish meal so search quality matches full-surah mode.
    const qTr = search.toLocaleLowerCase('tr-TR')
    const qAr = normalizeArabic(search).toLocaleLowerCase('tr-TR')
    const allEntries = getTafsirsForSurah(dbs, surah, sourceId)
    const ayahMap = new Map<number, { text_uthmani: string; translation_tr?: string | null }>()
    try {
      for (const ay of getAyahs(dbs, surah)) {
        ayahMap.set(ay.ayah, ay)
      }
    } catch {
      // ignore if quran DB unavailable in isolated unit test
    }

    const matched = allEntries.filter((entry) => {
      if (entry.text.toLocaleLowerCase('tr-TR').includes(qTr)) return true
      if (qAr && normalizeArabic(entry.text).toLocaleLowerCase('tr-TR').includes(qAr)) return true
      for (let n = entry.ayah_from; n <= entry.ayah_to; n++) {
        const ay = ayahMap.get(n)
        if (!ay) continue
        if (ay.translation_tr?.toLocaleLowerCase('tr-TR').includes(qTr)) return true
        if (qAr && normalizeArabic(ay.text_uthmani).toLocaleLowerCase('tr-TR').includes(qAr)) return true
      }
      return false
    })

    const totalCount = matched.length
    const entries = matched.slice(offset, offset + limit)
    return {
      entries,
      totalCount,
      hasMore: offset + entries.length < totalCount,
      ayahRanges
    }
  }

  const totalCount = ayahRanges.length
  const entries = dbs.tefsir
    .prepare(
      `SELECT t.source_id AS source_id, COALESCE(s.title, t.source_id) AS title, s.author AS author, t.text AS text,
              COALESCE(s.language, 'ar') AS language, s.origin_url AS origin_url, s.license AS license,
              t.ayah_from AS ayah_from, t.ayah_to AS ayah_to,
              (SELECT tg.name FROM catalog.source_tags st
               JOIN catalog.tags tg ON tg.id = st.tag_id
               WHERE st.source_id = s.id AND tg.group_name = 'mezhep'
               LIMIT 1) AS mezhep
       FROM tafsir_entries t
       LEFT JOIN catalog.sources s ON s.id = t.source_id
       WHERE t.surah = ? AND t.source_id = ?
       ORDER BY t.ayah_from ASC, t.ayah_to ASC
       LIMIT ? OFFSET ?`
    )
    .all(surah, sourceId, limit, offset) as TafsirEntry[]

  return {
    entries,
    totalCount,
    hasMore: offset + entries.length < totalCount,
    ayahRanges
  }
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

export function searchTafsirs(dbs: Databases, query: string, limit = 30): TafsirSearchResult[] {
  const matchQuery = toFtsMatchQuery(normalizeArabic(query))
  if (!matchQuery) return []
  return dbs.tefsir
    .prepare(
      `SELECT t.source_id AS source_id, s.title AS source_title, t.surah AS surah, t.ayah_from AS ayah, substr(t.text, 1, 600) AS text
       FROM tafsir_entries_fts f
       JOIN tafsir_entries t ON t.source_id = f.source_id AND t.surah = f.surah AND t.ayah_from = f.ayah_from
       JOIN catalog.sources s ON s.id = t.source_id
       WHERE f.text_normalized MATCH ? LIMIT ?`
    )
    .all(matchQuery, limit) as TafsirSearchResult[]
}

export function searchAyahs(dbs: Databases, query: string, limit = 50): Ayah[] {
  const matchQuery = toFtsMatchQuery(normalizeArabic(query))
  if (!matchQuery) return []
  return dbs.quran
    .prepare(
      `SELECT a.surah AS surah, a.ayah AS ayah, a.text_uthmani AS text_uthmani, a.text_simple AS text_simple,
              m.juz, m.hizb_quarter, m.page, m.ruku, m.sajda_type
       FROM ayahs_fts f JOIN ayahs a ON a.surah = f.surah AND a.ayah = f.ayah
       LEFT JOIN ayah_metadata m ON m.surah = a.surah AND m.ayah = a.ayah
       WHERE f.text_normalized MATCH ? ORDER BY a.surah, a.ayah LIMIT ?`
    )
    .all(matchQuery, limit) as Ayah[]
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
  source_url: string | null
  source_name: string | null
  edition_label: string | null
  license_note: string | null
}

export interface HadithSection {
  section_number: number
  name: string
  name_tr: string | null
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
  reference_book: number | null
  reference_hadith: number | null
  section_name: string | null
  book_title: string | null
  grades: HadithGrade[]
}

export interface HadithGrade {
  grader: string
  grade: string
  source_url: string | null
}

type HadithRow = Omit<Hadith, 'grades'>

function attachHadithGrades(dbs: Databases, rows: HadithRow[]): Hadith[] {
  if (rows.length === 0) return []
  const grouped = new Map<string, number[]>()
  const byNumber = new Map<string, HadithGrade[]>()
  for (const row of rows) {
    const list = grouped.get(row.book_id) ?? []
    list.push(row.hadith_number)
    grouped.set(row.book_id, list)
  }
  for (const [bookId, values] of grouped) {
    const numbers = [...new Set(values)]
    const placeholders = numbers.map(() => '?').join(',')
    const grades = dbs.hadis
      .prepare(`SELECT hadith_number, grader, grade, source_url FROM hadith_grades WHERE book_id = ? AND hadith_number IN (${placeholders}) ORDER BY grader`)
      .all(bookId, ...numbers) as (HadithGrade & { hadith_number: number })[]
    for (const grade of grades) {
      const key = `${bookId}:${grade.hadith_number}`
      const list = byNumber.get(key) ?? []
      list.push({ grader: grade.grader, grade: grade.grade, source_url: grade.source_url })
      byNumber.set(key, list)
    }
  }
  return rows.map((row) => ({ ...row, grades: byNumber.get(`${row.book_id}:${row.hadith_number}`) ?? [] }))
}

export function listHadithBooks(dbs: Databases): HadithBook[] {
  return dbs.hadis
    .prepare('SELECT id, title, author, death_year_hijri, total_hadiths, source_url, source_name, edition_label, license_note FROM hadith_books ORDER BY title')
    .all() as HadithBook[]
}

export function getHadithSections(dbs: Databases, bookId: string): HadithSection[] {
  return dbs.hadis
    .prepare(
      `SELECT section_number, name, name_tr, hadith_first, hadith_last FROM hadith_sections
       WHERE book_id = ? ORDER BY section_number`
    )
    .all(bookId) as HadithSection[]
}

export function getHadiths(dbs: Databases, bookId: string, sectionNumber: number): Hadith[] {
  const rows = dbs.hadis
    .prepare(
      `SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr, h.translation_source, h.translation_kind,
              h.reference_book, h.reference_hadith, s.name AS section_name, b.title AS book_title
       FROM hadiths h JOIN hadith_books b ON b.id = h.book_id
       LEFT JOIN hadith_sections s ON s.book_id = h.book_id AND s.section_number = h.section_number
       WHERE h.book_id = ? AND h.section_number = ? ORDER BY h.hadith_number`
    )
    .all(bookId, sectionNumber) as HadithRow[]
  return attachHadithGrades(dbs, rows)
}

export interface HadithPage {
  items: Hadith[]
  total: number
  page: number
  pageSize: number
}

const HADITH_PAGE_SIZE = 20

export function getHadithsPage(dbs: Databases, bookId: string, sectionNumber: number, requestedPage: number): HadithPage {
  const page = Number.isInteger(requestedPage) && requestedPage >= 0 ? requestedPage : 0
  const total = (dbs.hadis.prepare(
    'SELECT count(*) AS total FROM hadiths WHERE book_id=? AND section_number=?'
  ).get(bookId, sectionNumber) as { total: number }).total
  const rows = dbs.hadis.prepare(
    `SELECT h.book_id,h.hadith_number,h.section_number,h.text_ar,h.text_tr,h.translation_source,h.translation_kind,
            h.reference_book,h.reference_hadith,s.name AS section_name,b.title AS book_title
     FROM hadiths h JOIN hadith_books b ON b.id=h.book_id
     LEFT JOIN hadith_sections s ON s.book_id=h.book_id AND s.section_number=h.section_number
     WHERE h.book_id=? AND h.section_number=? ORDER BY h.hadith_number LIMIT ? OFFSET ?`
  ).all(bookId, sectionNumber, HADITH_PAGE_SIZE, page * HADITH_PAGE_SIZE) as HadithRow[]
  return { items: attachHadithGrades(dbs, rows), total, page, pageSize: HADITH_PAGE_SIZE }
}

export function getHadithByNumber(dbs: Databases, bookId: string, hadithNumber: number): Hadith | null {
  const row = dbs.hadis
    .prepare(
      `SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr, h.translation_source, h.translation_kind,
              h.reference_book, h.reference_hadith, s.name AS section_name, b.title AS book_title
       FROM hadiths h JOIN hadith_books b ON b.id = h.book_id
       LEFT JOIN hadith_sections s ON s.book_id = h.book_id AND s.section_number = h.section_number
       WHERE h.book_id = ? AND h.hadith_number = ?`
    )
    .get(bookId, hadithNumber) as HadithRow | undefined
  return row ? attachHadithGrades(dbs, [row])[0] : null
}

export function searchHadiths(dbs: Databases, query: string, bookId?: string, limit = 100): Hadith[] {
  const matchQuery = toFtsMatchQuery(normalizeArabic(query))
  if (!matchQuery) return []
  const bookClause = bookId ? 'WHERE h.book_id = ?' : ''
  const params = bookId ? [matchQuery, matchQuery, bookId] : [matchQuery, matchQuery]
  const rows = dbs.hadis
    .prepare(
      `WITH matches AS (
         SELECT book_id, hadith_number, bm25(hadiths_fts) AS rank
         FROM hadiths_fts WHERE text_normalized MATCH ?
         UNION ALL
         SELECT book_id, hadith_number, bm25(hadiths_tr_fts) AS rank
         FROM hadiths_tr_fts WHERE text_tr MATCH ?
       ), ranked AS (
         SELECT book_id, hadith_number, MIN(rank) AS rank
         FROM matches GROUP BY book_id, hadith_number
       )
       SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr, h.translation_source, h.translation_kind,
              h.reference_book, h.reference_hadith, s.name AS section_name, b.title AS book_title
       FROM ranked r JOIN hadiths h ON h.book_id = r.book_id AND h.hadith_number = r.hadith_number
       JOIN hadith_books b ON b.id = h.book_id
       LEFT JOIN hadith_sections s ON s.book_id = h.book_id AND s.section_number = h.section_number
       ${bookClause}
       ORDER BY r.rank, h.book_id, h.hadith_number LIMIT ?`
    )
    .all(...params, limit) as HadithRow[]
  return attachHadithGrades(dbs, rows)
}

export function searchHadithsPage(dbs: Databases, query: string, bookId: string | undefined, requestedPage: number): HadithPage {
  const page = Number.isInteger(requestedPage) && requestedPage >= 0 ? requestedPage : 0
  const matchQuery = toFtsMatchQuery(normalizeArabic(query))
  if (!matchQuery) return { items: [], total: 0, page, pageSize: HADITH_PAGE_SIZE }
  const cte = `WITH matches AS (
    SELECT book_id,hadith_number,bm25(hadiths_fts) AS rank FROM hadiths_fts WHERE text_normalized MATCH ?
    UNION ALL
    SELECT book_id,hadith_number,bm25(hadiths_tr_fts) AS rank FROM hadiths_tr_fts WHERE text_tr MATCH ?
  ), ranked AS (
    SELECT book_id,hadith_number,MIN(rank) AS rank FROM matches GROUP BY book_id,hadith_number
  )`
  const bookFilter = bookId ? 'WHERE book_id=?' : ''
  const params = [matchQuery, matchQuery, ...(bookId ? [bookId] : [])]
  const total = (dbs.hadis.prepare(`${cte} SELECT count(*) AS total FROM ranked ${bookFilter}`).get(...params) as { total: number }).total
  const rows = dbs.hadis.prepare(
    `${cte} SELECT h.book_id,h.hadith_number,h.section_number,h.text_ar,h.text_tr,h.translation_source,h.translation_kind,
            h.reference_book,h.reference_hadith,s.name AS section_name,b.title AS book_title
     FROM ranked r JOIN hadiths h ON h.book_id=r.book_id AND h.hadith_number=r.hadith_number
     JOIN hadith_books b ON b.id=h.book_id
     LEFT JOIN hadith_sections s ON s.book_id=h.book_id AND s.section_number=h.section_number
     ${bookId ? 'WHERE r.book_id=?' : ''}
     ORDER BY r.rank,h.book_id,h.hadith_number LIMIT ? OFFSET ?`
  ).all(...params, HADITH_PAGE_SIZE, page * HADITH_PAGE_SIZE) as HadithRow[]
  return { items: attachHadithGrades(dbs, rows), total, page, pageSize: HADITH_PAGE_SIZE }
}

export interface HadithTopic {
  id: string
  title_tr: string
  title_ar: string | null
  description_tr: string | null
  icon: string | null
  sort: number
  hadith_count?: number
}

export function listHadithTopics(dbs: Databases): HadithTopic[] {
  return dbs.hadis
    .prepare(
      `SELECT t.id, t.title_tr, t.title_ar, t.description_tr, t.icon, t.sort,
              count(tl.hadith_number) AS hadith_count
       FROM hadith_topics t
       LEFT JOIN hadith_topic_links tl ON tl.topic_id = t.id
       GROUP BY t.id ORDER BY t.sort`
    )
    .all() as HadithTopic[]
}

export function getHadithsForTopic(dbs: Databases, topicId: string): Hadith[] {
  const rows = dbs.hadis
    .prepare(
      `SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr,
              h.translation_source, h.translation_kind, h.reference_book, h.reference_hadith,
              s.name AS section_name, b.title AS book_title
       FROM hadith_topic_links tl
       JOIN hadiths h ON h.book_id = tl.book_id AND h.hadith_number = tl.hadith_number
       JOIN hadith_books b ON b.id = h.book_id
       LEFT JOIN hadith_sections s ON s.book_id = h.book_id AND s.section_number = h.section_number
       WHERE tl.topic_id = ?
       ORDER BY tl.importance, b.id, h.hadith_number`
    )
    .all(topicId) as HadithRow[]
  return attachHadithGrades(dbs, rows)
}

export interface HadithTakhrijMatch {
  book_id: string
  hadith_number: number
  book_title: string
  notes_tr: string | null
  text_tr: string | null
}

export interface HadithTakhrij {
  cluster_id: string
  title_tr: string
  is_muttafaq_alayh: boolean
  matches: HadithTakhrijMatch[]
}

export function getHadithCrossReferences(dbs: Databases, bookId: string, hadithNumber: number): HadithTakhrij | null {
  const takhrijRow = dbs.hadis
    .prepare(
      `SELECT cluster_id, title_tr, is_muttafaq_alayh FROM hadith_takhrij
       WHERE book_id = ? AND hadith_number = ? LIMIT 1`
    )
    .get(bookId, hadithNumber) as { cluster_id: string; title_tr: string; is_muttafaq_alayh: number } | undefined
  if (!takhrijRow) return null

  const matches = dbs.hadis
    .prepare(
      `SELECT t.book_id, t.hadith_number, b.title AS book_title, t.notes_tr, h.text_tr
       FROM hadith_takhrij t
       JOIN hadith_books b ON b.id = t.book_id
       LEFT JOIN hadiths h ON h.book_id = t.book_id AND h.hadith_number = t.hadith_number
       WHERE t.cluster_id = ?
       ORDER BY t.book_id, t.hadith_number`
    )
    .all(takhrijRow.cluster_id) as HadithTakhrijMatch[]

  return {
    cluster_id: takhrijRow.cluster_id,
    title_tr: takhrijRow.title_tr,
    is_muttafaq_alayh: Boolean(takhrijRow.is_muttafaq_alayh),
    matches
  }
}

export interface NawawiHadith {
  hadith_no: number
  title_tr: string
  title_ar: string
  narrator: string
  text_ar: string
  text_tr: string
  takhrij: string
  benefits_tr: string | null
  book_ref_id: string | null
  book_ref_num: number | null
}

export function listNawawiForty(dbs: Databases): NawawiHadith[] {
  return dbs.hadis
    .prepare(
      `SELECT hadith_no, title_tr, title_ar, narrator, text_ar, text_tr, takhrij, benefits_tr, book_ref_id, book_ref_num
       FROM nawawi_forty ORDER BY hadith_no`
    )
    .all() as NawawiHadith[]
}

export function getNawawiHadith(dbs: Databases, hadithNo: number): NawawiHadith | null {
  return (
    dbs.hadis
      .prepare(
        `SELECT hadith_no, title_tr, title_ar, narrator, text_ar, text_tr, takhrij, benefits_tr, book_ref_id, book_ref_num
         FROM nawawi_forty WHERE hadith_no = ?`
      )
      .get(hadithNo) as NawawiHadith | undefined
  ) ?? null
}

export function getHadithMemorization(dbs: Databases, bookId: string, hadithNumber: number): string | null {
  const row = dbs.user
    .prepare('SELECT status FROM hadith_memorization WHERE book_id = ? AND hadith_number = ?')
    .get(bookId, hadithNumber) as { status: string } | undefined
  return row ? row.status : null
}

export function setHadithMemorization(
  dbs: Databases,
  bookId: string,
  hadithNumber: number,
  status: string | null
): void {
  if (!status) {
    dbs.user.prepare('DELETE FROM hadith_memorization WHERE book_id = ? AND hadith_number = ?').run(bookId, hadithNumber)
  } else {
    dbs.user
      .prepare(
        `INSERT INTO hadith_memorization (book_id, hadith_number, status, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(book_id, hadith_number) DO UPDATE SET status = excluded.status, updated_at = excluded.updated_at`
      )
      .run(bookId, hadithNumber, status, new Date().toISOString())
  }
}

export function listMemorizedHadiths(dbs: Databases): { book_id: string; hadith_number: number; status: string; updated_at: string; text_tr: string | null; book_title: string }[] {
  const rows = dbs.user
    .prepare('SELECT book_id, hadith_number, status, updated_at FROM hadith_memorization ORDER BY updated_at DESC')
    .all() as { book_id: string; hadith_number: number; status: string; updated_at: string }[]
  return rows.map((r) => {
    const hadith = dbs.hadis
      .prepare(
        `SELECT h.text_tr, b.title AS book_title FROM hadiths h
         JOIN hadith_books b ON b.id = h.book_id
         WHERE h.book_id = ? AND h.hadith_number = ?`
      )
      .get(r.book_id, r.hadith_number) as { text_tr: string | null; book_title: string } | undefined
    return {
      book_id: r.book_id,
      hadith_number: r.hadith_number,
      status: r.status,
      updated_at: r.updated_at,
      text_tr: hadith?.text_tr ?? null,
      book_title: hadith?.book_title ?? r.book_id
    }
  })
}

export function getDailyHadith(dbs: Databases, dateSeed?: string): Hadith | null {
  const seed = dateSeed ?? new Date().toISOString().slice(0, 10)
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) & 0xfffffff
  const coreNumbers = [
    1, 8, 9, 10, 11, 13, 15, 16, 50, 69, 71, 75, 120, 1417, 1957,
    2989, 5027, 5971, 5985, 6011, 6012, 6018, 6029, 6035, 6064,
    6116, 6405, 6407, 6464, 6474, 6496, 6502, 7316, 7405, 7507
  ]
  const targetNum = coreNumbers[Math.abs(hash) % coreNumbers.length]
  return getHadithByNumber(dbs, 'bukhari', targetNum)
}

export interface HadithNarrator {
  id: string
  name_tr: string
  name_ar: string
  kunya: string | null
  generation: string
  death_year_ah: string | null
  reliability_grade: string
  narrations_count: number
  biography_tr: string
}

export function listHadithNarrators(dbs: Databases): HadithNarrator[] {
  return dbs.hadis
    .prepare(
      `SELECT id, name_tr, name_ar, kunya, generation, death_year_ah, reliability_grade, narrations_count, biography_tr
       FROM hadith_narrators ORDER BY narrations_count DESC, id`
    )
    .all() as HadithNarrator[]
}

export function getHadithNarrator(dbs: Databases, id: string): HadithNarrator | null {
  return (
    dbs.hadis
      .prepare(
        `SELECT id, name_tr, name_ar, kunya, generation, death_year_ah, reliability_grade, narrations_count, biography_tr
         FROM hadith_narrators WHERE id = ?`
      )
      .get(id) as HadithNarrator | undefined
  ) ?? null
}

export interface AyahHadithCrossLink {
  id: number
  surah: number
  ayah: number
  book_id: string
  hadith_number: number
  relationship_type: string
  note_tr: string | null
  book_title?: string
  hadith_text_tr?: string | null
  ayah_text_uthmani?: string
}

export function getHadithsForAyah(dbs: Databases, surah: number, ayah: number): AyahHadithCrossLink[] {
  const rows = dbs.hadis
    .prepare(
      `SELECT l.id, l.surah, l.ayah, l.book_id, l.hadith_number, l.relationship_type, l.note_tr,
              b.title AS book_title, h.text_tr AS hadith_text_tr
       FROM ayah_hadith_links l
       JOIN hadith_books b ON b.id = l.book_id
       LEFT JOIN hadiths h ON h.book_id = l.book_id AND h.hadith_number = l.hadith_number
       WHERE l.surah = ? AND l.ayah = ?
       ORDER BY l.id`
    )
    .all(surah, ayah) as AyahHadithCrossLink[]
  return rows
}

export function getAyahsForHadith(dbs: Databases, bookId: string, hadithNumber: number): AyahHadithCrossLink[] {
  const rows = dbs.hadis
    .prepare(
      `SELECT l.id, l.surah, l.ayah, l.book_id, l.hadith_number, l.relationship_type, l.note_tr
       FROM ayah_hadith_links l
       WHERE l.book_id = ? AND l.hadith_number = ?
       ORDER BY l.surah, l.ayah`
    )
    .all(bookId, hadithNumber) as AyahHadithCrossLink[]

  return rows.map((r) => {
    const ayahRow = dbs.quran
      .prepare('SELECT text_uthmani FROM ayahs WHERE surah = ? AND ayah = ?')
      .get(r.surah, r.ayah) as { text_uthmani: string } | undefined
    return {
      ...r,
      ayah_text_uthmani: ayahRow?.text_uthmani
    }
  })
}

export function listAllAyahHadithLinks(dbs: Databases): AyahHadithCrossLink[] {
  const rows = dbs.hadis
    .prepare(
      `SELECT l.id, l.surah, l.ayah, l.book_id, l.hadith_number, l.relationship_type, l.note_tr,
              b.title AS book_title, h.text_tr AS hadith_text_tr
       FROM ayah_hadith_links l
       JOIN hadith_books b ON b.id = l.book_id
       LEFT JOIN hadiths h ON h.book_id = l.book_id AND h.hadith_number = l.hadith_number
       ORDER BY l.surah, l.ayah, l.id`
    )
    .all() as AyahHadithCrossLink[]

  return rows.map((r) => {
    const ayahRow = dbs.quran
      .prepare('SELECT text_uthmani FROM ayahs WHERE surah = ? AND ayah = ?')
      .get(r.surah, r.ayah) as { text_uthmani: string } | undefined
    return {
      ...r,
      ayah_text_uthmani: ayahRow?.text_uthmani
    }
  })
}

export interface RiyadusSalihinHadith {
  id: number
  chapter_no: number
  chapter_title_tr: string
  chapter_title_ar: string | null
  hadith_no: number
  source_book_id: string | null
  source_hadith_no: number | null
  text_ar: string
  text_tr: string
  narrator: string | null
}

export function listRiyadusSalihin(dbs: Databases, chapterNo?: number): RiyadusSalihinHadith[] {
  if (chapterNo !== undefined && chapterNo > 0) {
    return dbs.hadis
      .prepare(
        `SELECT id, chapter_no, chapter_title_tr, chapter_title_ar, hadith_no, source_book_id, source_hadith_no, text_ar, text_tr, narrator
         FROM riyadus_salihin WHERE chapter_no = ? ORDER BY hadith_no`
      )
      .all(chapterNo) as RiyadusSalihinHadith[]
  }
  return dbs.hadis
    .prepare(
      `SELECT id, chapter_no, chapter_title_tr, chapter_title_ar, hadith_no, source_book_id, source_hadith_no, text_ar, text_tr, narrator
       FROM riyadus_salihin ORDER BY chapter_no, hadith_no`
    )
    .all() as RiyadusSalihinHadith[]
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
  let targetSurah = surah
  let targetAyah = ayah
  let targetPos = wordPosition
  let clickedTokenAr = ''

  try {
    const ayahRow = dbs.quran
      .prepare('SELECT text_uthmani FROM ayahs WHERE surah = ? AND ayah = ?')
      .get(surah, ayah) as { text_uthmani: string } | undefined

    if (ayahRow?.text_uthmani) {
      const rawTokens = ayahRow.text_uthmani.trim().split(/\s+/)
      const isRealArabicWord = (tok: string): boolean => /[\u0621-\u064A\u0671]/.test(tok)
      let effectiveWords = rawTokens.filter(isRealArabicWord)

      // Callers (tokenizeAyahWords) already pass exact 1-based lugat word positions with
      // pause marks skipped and prepended Bismillah (on surahs 2..114 except 9) excluded.
      if (
        surah !== 1 &&
        surah !== 9 &&
        ayah === 1 &&
        effectiveWords.length > 4 &&
        normalizeArabic(effectiveWords[0]) === 'بسم' &&
        normalizeArabic(effectiveWords[1]) === 'الله'
      ) {
        effectiveWords = effectiveWords.slice(4)
      }

      clickedTokenAr = effectiveWords[wordPosition - 1] ?? ''

      // Verify alignment with word_translations_tr in case of compound Uthmani tokens (e.g. بعد ما / إل ياسين)
      if (clickedTokenAr && isRealArabicWord(clickedTokenAr)) {
        const clickedNorm = canonicalizeArabic(clickedTokenAr)
        const exactAtPos = dbs.lugat
          .prepare('SELECT text_ar FROM word_translations_tr WHERE surah = ? AND ayah = ? AND word_position = ?')
          .get(targetSurah, targetAyah, targetPos) as { text_ar: string } | undefined

        if (exactAtPos && canonicalizeArabic(exactAtPos.text_ar) !== clickedNorm) {
          const nearby = dbs.lugat
            .prepare(
              `SELECT word_position, text_ar FROM word_translations_tr
               WHERE surah = ? AND ayah = ? AND word_position BETWEEN ? AND ?`
            )
            .all(targetSurah, targetAyah, Math.max(1, targetPos - 2), targetPos + 2) as {
            word_position: number
            text_ar: string
          }[]
          const matchedNeighbor = nearby.find(
            (n) =>
              canonicalizeArabic(n.text_ar) === clickedNorm ||
              canonicalizeArabic(n.text_ar).includes(clickedNorm) ||
              clickedNorm.includes(canonicalizeArabic(n.text_ar))
          )
          if (matchedNeighbor) {
            targetPos = matchedNeighbor.word_position
          }
        }
      }
    }
  } catch {
    // Fallback to direct parameters if ayahs table is not populated in unit test
  }

  const segments = dbs.lugat
    .prepare(
      `SELECT segment_position, text_ar, pos, root, lemma FROM word_morphology
       WHERE surah = ? AND ayah = ? AND word_position = ? ORDER BY segment_position`
    )
    .all(targetSurah, targetAyah, targetPos) as WordSegment[]
  const gloss = dbs.lugat
    .prepare('SELECT gloss_en, transliteration FROM word_glosses WHERE surah = ? AND ayah = ? AND word_position = ?')
    .get(targetSurah, targetAyah, targetPos) as { gloss_en: string | null; transliteration: string | null } | undefined
  const translation = dbs.lugat
    .prepare('SELECT meaning_tr FROM word_translations_tr WHERE surah = ? AND ayah = ? AND word_position = ?')
    .get(targetSurah, targetAyah, targetPos) as { meaning_tr: string | null } | undefined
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

export interface RootMeaningExample {
  surah: number
  ayah: number
  text_ar: string
}

export interface RootMeaningGroup {
  meaning_tr: string
  count: number
  examples: RootMeaningExample[]
}

export interface RootSemanticDetails {
  root: string
  total_occurrences: number
  meanings: RootMeaningGroup[]
  mufredat: {
    word_ar: string
    title_tr: string
    definition_tr: string
    quran_examples: string | null
  } | null
}

export function getRootSemanticDetails(dbs: Databases, root: string): RootSemanticDetails {
  const cleanRoot = root.trim()
  if (!cleanRoot) {
    return { root: '', total_occurrences: 0, meanings: [], mufredat: null }
  }

  const rows = dbs.lugat
    .prepare(
      `SELECT wm.surah, wm.ayah, wm.text_ar, wt.meaning_tr, wg.gloss_en
       FROM word_morphology wm
       LEFT JOIN word_translations_tr wt ON wt.surah = wm.surah AND wt.ayah = wm.ayah AND wt.word_position = wm.word_position
       LEFT JOIN word_glosses wg ON wg.surah = wm.surah AND wg.ayah = wm.ayah AND wg.word_position = wm.word_position
       WHERE wm.root = ?
       ORDER BY wm.surah, wm.ayah`
    )
    .all(cleanRoot) as { surah: number; ayah: number; text_ar: string; meaning_tr: string | null; gloss_en: string | null }[]

  const mufredat = (dbs.lugat
    .prepare(
      `SELECT word_ar, title_tr, definition_tr, quran_examples
       FROM mufredat_entries
       WHERE root = ? OR root LIKE ?
       LIMIT 1`
    )
    .get(cleanRoot, `%${cleanRoot}%`) ?? null) as {
    word_ar: string
    title_tr: string
    definition_tr: string
    quran_examples: string | null
  } | null

  const map = new Map<string, { count: number; examples: RootMeaningExample[] }>()

  for (const row of rows) {
    const rawMeaning = (row.meaning_tr || row.gloss_en || 'Diğer').trim()
    const entry = map.get(rawMeaning) ?? { count: 0, examples: [] }
    entry.count++
    if (entry.examples.length < 3) {
      entry.examples.push({ surah: row.surah, ayah: row.ayah, text_ar: row.text_ar })
    }
    map.set(rawMeaning, entry)
  }

  const meanings: RootMeaningGroup[] = Array.from(map.entries())
    .map(([meaning_tr, data]) => ({
      meaning_tr,
      count: data.count,
      examples: data.examples
    }))
    .sort((a, b) => b.count - a.count)

  return {
    root: cleanRoot,
    total_occurrences: rows.length,
    meanings,
    mufredat
  }
}

export interface DictionaryMatch {
  headword_ar: string
  meaning_tr: string
  source: string
  meanings_secondary?: string
  morphology_note?: string
  example_ar?: string
  example_tr?: string
}

export interface ArabicWordBreakdown {
  word_ar: string
  meaning_tr: string
  source: string
  root?: string | null
}

export interface ArabicPhraseTranslation {
  original_ar: string
  translation_tr: string
  word_by_word: ArabicWordBreakdown[]
  mufredat_notes: { word_ar: string; root: string; title_tr: string; definition_tr: string }[]
  source: string
}

const CLASSICAL_ARABIC_LEXICON: Record<string, { headword_ar: string; meaning_tr: string; source: string }> = {
  'قال': { headword_ar: 'قَالَ', meaning_tr: 'dedi, buyurdu, söyledi', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'فقال': { headword_ar: 'فَقَالَ', meaning_tr: 'bunun üzerine dedi ki, buyurdu ki', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'قالت': { headword_ar: 'قَالَتْ', meaning_tr: 'dedi ki, söyledi (müennes)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'قالوا': { headword_ar: 'قَالُوا', meaning_tr: 'dediler ki, söylediler', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'يقول': { headword_ar: 'يَقُولُ', meaning_tr: 'diyor, buyuruyor, söyler', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'قيل': { headword_ar: 'قِيلَ', meaning_tr: 'denildi, söylendi', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'قول': { headword_ar: 'قَوْل', meaning_tr: 'söz, kavil, görüş, beyan', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'حدثنا': { headword_ar: 'حَدَّثَنَا', meaning_tr: 'bize tahdis etti (rivayet etti)', source: 'Hadis & Siyer Istılahları' },
  'حدثني': { headword_ar: 'حَدَّثَنِي', meaning_tr: 'bana tahdis etti (rivayet etti)', source: 'Hadis & Siyer Istılahları' },
  'اخبرنا': { headword_ar: 'أَخْبَرَنَا', meaning_tr: 'bize haber verdi (rivayet etti)', source: 'Hadis & Siyer Istılahları' },
  'اخبرني': { headword_ar: 'أَخْبَرَنِي', meaning_tr: 'bana haber verdi', source: 'Hadis & Siyer Istılahları' },
  'سمعت': { headword_ar: 'سَمِعْتُ', meaning_tr: 'işittim, bizzat duydum', source: 'Hadis & Siyer Istılahları' },
  'سمع': { headword_ar: 'سَمِعَ', meaning_tr: 'işitti, dinledi, duydu', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'رايت': { headword_ar: 'رَأَيْتُ', meaning_tr: 'gördüm, müşahede ettim', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'راى': { headword_ar: 'رَأَى', meaning_tr: 'gördü, görüş bildirdi', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'عن': { headword_ar: 'عَنْ', meaning_tr: '-den, -dan (rivayet edatı / hakkında)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'ان': { headword_ar: 'أَنَّ / إِنَّ', meaning_tr: 'şüphesiz ki, muhakkak ki, -dığını', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'انما': { headword_ar: 'إِنَّمَا', meaning_tr: 'ancak, yalnız, şüphesiz ki sadece', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'كانما': { headword_ar: 'كَأَنَّمَا', meaning_tr: 'sanki, tıpkı ... gibi', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'بان': { headword_ar: 'بِأَنَّ', meaning_tr: 'şöyle ki, -dığı sebebiyle', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'لان': { headword_ar: 'لِأَنَّ', meaning_tr: 'çünkü, zira, -dığı için', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'فان': { headword_ar: 'فَإِنَّ', meaning_tr: 'zira şüphesiz, eğer ... ise', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'وان': { headword_ar: 'وَإِنْ / وَإِنَّ', meaning_tr: 'şayet, her ne kadar ... olsa da; ve şüphesiz', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'في': { headword_ar: 'فِي', meaning_tr: 'içinde, hakkında, -de/-da', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'من': { headword_ar: 'مِنْ / مَنْ', meaning_tr: '-den, -dan / kim, o kimse ki', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'الى': { headword_ar: 'إِلَى', meaning_tr: '-e, -a, -e kadar', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'على': { headword_ar: 'عَلَى', meaning_tr: 'üzerine, üzerinde, gereğince', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'عليه': { headword_ar: 'عَلَيْهِ', meaning_tr: 'onun üzerine, ona', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'عليهم': { headword_ar: 'عَلَيْهِمْ', meaning_tr: 'onların üzerine, onlara', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'له': { headword_ar: 'لَهُ', meaning_tr: 'onun için, ona aittir', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'لهم': { headword_ar: 'لَهُمْ', meaning_tr: 'onlar için, onlara', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'به': { headword_ar: 'بِهِ', meaning_tr: 'onunla, onu, onda', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'فيه': { headword_ar: 'فِيهِ', meaning_tr: 'onun içinde, onda, bu hususta', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'منه': { headword_ar: 'مِنْهُ', meaning_tr: 'ondan, onun tarafından', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'عنه': { headword_ar: 'عَنْهُ', meaning_tr: 'ondan (rivayetle / kendisinden)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'عنها': { headword_ar: 'عَنْهَا', meaning_tr: 'ondan (müennes / kendisinden)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'مع': { headword_ar: 'مَعَ', meaning_tr: 'ile birlikte, beraber', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'بين': { headword_ar: 'بَيْنَ', meaning_tr: 'arasında', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'عند': { headword_ar: 'عِنْدَ', meaning_tr: 'katında, yanında, göre', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'بعد': { headword_ar: 'بَعْدَ', meaning_tr: 'sonra, ardından', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'قبل': { headword_ar: 'قَبْلَ', meaning_tr: 'önce, evvel', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'ثم': { headword_ar: 'ثُمَّ', meaning_tr: 'sonra, daha sonra', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'او': { headword_ar: 'أَوْ', meaning_tr: 'veya, yahut', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'بل': { headword_ar: 'بَلْ', meaning_tr: 'bilakis, aksine, doğrusu', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'حتى': { headword_ar: 'حَتَّى', meaning_tr: 'ta ki, -e kadar, hatta', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'الا': { headword_ar: 'إِلَّا', meaning_tr: 'ancak, hariç, müstesna', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'لا': { headword_ar: 'لَا', meaning_tr: 'hayır, yoktur, değil, -ma/-me', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'ولا': { headword_ar: 'وَلَا', meaning_tr: 've ... değil, ne de', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'لم': { headword_ar: 'لَمْ', meaning_tr: '-madı, -medi (geçmiş zaman olumsuzluk)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'لن': { headword_ar: 'لَنْ', meaning_tr: 'asla -mayacak (gelecek zaman olumsuzluk)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'قد': { headword_ar: 'قَدْ', meaning_tr: 'gerçekten, muhakkak, -mıştır', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'لقد': { headword_ar: 'لَقَدْ', meaning_tr: 'andolsun ki, gerçekten', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'اذا': { headword_ar: 'إِذَا', meaning_tr: 'zaman, vakit, şayet, -dığında', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'اذ': { headword_ar: 'إِذْ', meaning_tr: 'hani, o vakit ki, çünkü', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'لو': { headword_ar: 'لَوْ', meaning_tr: 'eğer, şayet, keşke', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'لولا': { headword_ar: 'لَوْلَا', meaning_tr: 'eğer ... olmasaydı', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'لما': { headword_ar: 'لَمَّا', meaning_tr: '-dığı zaman, henüz', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'ما': { headword_ar: 'مَا', meaning_tr: 'ne, şey, -dığı şey; değil', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'كان': { headword_ar: 'كَانَ', meaning_tr: 'idi, oldu', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'كانت': { headword_ar: 'كَانَتْ', meaning_tr: 'idi, oldu (müennes)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'يكون': { headword_ar: 'يَكُونُ', meaning_tr: 'olur, olmakta', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'ليس': { headword_ar: 'لَيْسَ', meaning_tr: 'değildir, yoktur', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'هذا': { headword_ar: 'هَٰذَا', meaning_tr: 'bu (müzekker)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'هذه': { headword_ar: 'هَٰذِهِ', meaning_tr: 'bu (müennes)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'ذلك': { headword_ar: 'ذَٰلِكَ', meaning_tr: 'şu, o, işte bu', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'تلك': { headword_ar: 'تِلْكَ', meaning_tr: 'şu, o (müennes)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'هؤلاء': { headword_ar: 'هَٰؤُلَاءِ', meaning_tr: 'bunlar, şu kimseler', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'اولئك': { headword_ar: 'أُولَٰئِكَ', meaning_tr: 'işte onlar', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'الذي': { headword_ar: 'الَّذِي', meaning_tr: 'o kimse/şey ki (ismi mevsul)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'التي': { headword_ar: 'الَّتِي', meaning_tr: 'o (müennes) ki', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'الذين': { headword_ar: 'الَّذِينَ', meaning_tr: 'o kimseler ki', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'هو': { headword_ar: 'هُوَ', meaning_tr: 'o (müzekker zamir)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'هي': { headword_ar: 'هِيَ', meaning_tr: 'o (müennes zamir)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'هم': { headword_ar: 'هُمْ', meaning_tr: 'onlar', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'انا': { headword_ar: 'أَنَا', meaning_tr: 'ben', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'انت': { headword_ar: 'أَنْتَ', meaning_tr: 'sen', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'نحن': { headword_ar: 'نَحْنُ', meaning_tr: 'biz', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'كل': { headword_ar: 'كُلّ', meaning_tr: 'her, bütün, tamamı', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'بعض': { headword_ar: 'بَعْض', meaning_tr: 'bazı, bir kısım', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'غير': { headword_ar: 'غَيْر', meaning_tr: 'başka, dışında, olmayan', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'مثل': { headword_ar: 'مِثْل', meaning_tr: 'gibi, benzer, misil', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'اهل': { headword_ar: 'أَهْل', meaning_tr: 'ehil, aile, mensuplar, halk', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'ابن': { headword_ar: 'ابْن', meaning_tr: 'oğlu, İbn', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'بن': { headword_ar: 'بْن', meaning_tr: 'oğlu (nesep zincirinde)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'ابو': { headword_ar: 'أَبُو', meaning_tr: 'Ebû, babası', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'ابي': { headword_ar: 'أَبِي', meaning_tr: 'Ebî, babası', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'ام': { headword_ar: 'أُمّ / أَمْ', meaning_tr: 'anne, Ümmü; yoksa', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'عبد': { headword_ar: 'عَبْد', meaning_tr: 'kul, köle, ibadet eden', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'الله': { headword_ar: 'اللَّه', meaning_tr: 'Allah (c.c.)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'رب': { headword_ar: 'رَبّ', meaning_tr: 'Rab, terbiye eden, malik, sahip', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'رسول': { headword_ar: 'رَسُول', meaning_tr: 'Resûl, Peygamber, elçi', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'نبي': { headword_ar: 'نَبِيّ', meaning_tr: 'Nebî, Peygamber', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'صلى': { headword_ar: 'صَلَّى', meaning_tr: 'salât eylesin / namaz kıldı', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'وسلم': { headword_ar: 'وَسَلَّمَ', meaning_tr: 've selâm eylesin', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'رضي': { headword_ar: 'رَضِيَ', meaning_tr: 'razı olsun, hoşnut oldu', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'تعالى': { headword_ar: 'تَعَالَى', meaning_tr: 'شânı yüce olsun (Teâlâ)', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'سبحانه': { headword_ar: 'سُبْحَانَهُ', meaning_tr: 'O her türlü noksandan münezzehtir', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'عز': { headword_ar: 'عَزَّ', meaning_tr: 'azîz ve mutlak galip oldu', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'وجل': { headword_ar: 'وَجَلَّ', meaning_tr: 've celâl sahibi, yüce oldu', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'ايمان': { headword_ar: 'إِيمَان', meaning_tr: 'İman; kalp ile tasdik, dil ile ikrar', source: 'Akaid & Hadis Istılahları' },
  'اسلام': { headword_ar: 'إِسْلَام', meaning_tr: 'İslâm; Allah’a teslimiyet ve ilâhî nizama boyun eğme', source: 'Akaid & Hadis Istılahları' },
  'احسان': { headword_ar: 'إِحْسَان', meaning_tr: 'İhsan; Allah’ı görüyormuşçasına kulluk ve iyilik', source: 'Hadis & Tasavvuf Istılahları' },
  'تقوى': { headword_ar: 'تَقْوَى', meaning_tr: 'Takvâ; Allah’ın emirlerini tutup günahlardan korunma bilinci', source: 'Kur’ân & Ahlâk Istılahları' },
  'نية': { headword_ar: 'نِيَّة', meaning_tr: 'Niyet; kalbin bir ameli Allah rızası için kastetmesi', source: 'Fıkıh & Hadis Istılahları' },
  'نيات': { headword_ar: 'نِيَّات', meaning_tr: 'Niyetler; amellerin kendisine göre değer kazandığı kalbî kasıtlar', source: 'Fıkıh & Hadis Istılahları' },
  'عمل': { headword_ar: 'عَمَل', meaning_tr: 'Amel, iş, davranış, uygulama', source: 'Fıkıh & Hadis Istılahları' },
  'اعمال': { headword_ar: 'أَعْمَال', meaning_tr: 'Ameller, işler, ibadet ve davranışlar', source: 'Fıkıh & Hadis Istılahları' },
  'علم': { headword_ar: 'عِلْم', meaning_tr: 'İlim, kesin bilgi, marifet; bildi', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'عالم': { headword_ar: 'عَالِم', meaning_tr: 'Âlim, bilen, ilim sahibi', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'علماء': { headword_ar: 'عُلَمَاء', meaning_tr: 'Ulemâ, âlimler', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'قلب': { headword_ar: 'قَلْب', meaning_tr: 'Kalp, gönül, idrak merkezi', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'قلوب': { headword_ar: 'قُلُوب', meaning_tr: 'Kalpler, gönüller', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'نفس': { headword_ar: 'نَفْس', meaning_tr: 'Nefis, can, zat, kişinin kendisi', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'خير': { headword_ar: 'خَيْر', meaning_tr: 'Hayır, iyilik, daha hayırlı/üstün', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'شر': { headword_ar: 'شَرّ', meaning_tr: 'Şer, kötülük, daha kötü', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'حق': { headword_ar: 'حَقّ', meaning_tr: 'Hak, gerçek, sabit hüküm, doğruluk', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'باطل': { headword_ar: 'بَاطِل', meaning_tr: 'Bâtıl, geçersiz, hükümsüz, asılsız', source: 'Fıkıh & Usûl Istılahları' },
  'حلال': { headword_ar: 'حَلَال', meaning_tr: 'Helâl; dinen yapılmasına izin verilen, serbest olan', source: 'Fıkıh & Hadis Istılahları' },
  'صلاة': { headword_ar: 'صَلَاة', meaning_tr: 'Namaz (Salât), dua, rahmet', source: 'Fıkıh & Hadis Istılahları' },
  'زكاة': { headword_ar: 'زَكَاة', meaning_tr: 'Zekât, arınma, bereket', source: 'Fıkıh & Hadis Istılahları' },
  'صوم': { headword_ar: 'صَوْم', meaning_tr: 'Oruç (Savm), nefsi tutma', source: 'Fıkıh & Hadis Istılahları' },
  'صيام': { headword_ar: 'صِيَام', meaning_tr: 'Oruç ibadeti (Sıyâm)', source: 'Fıkıh & Hadis Istılahları' },
  'حج': { headword_ar: 'حَجّ', meaning_tr: 'Hac ibadeti, Kâbe’yi usûlüne göre ziyaret', source: 'Fıkıh & Hadis Istılahları' },
  'طهارة': { headword_ar: 'طَهَارَة', meaning_tr: 'Tahâret; maddî ve hükmî temizlik', source: 'Fıkıh Istılahları' },
  'وضوء': { headword_ar: 'وُضُوء', meaning_tr: 'Abdest (Vudû’)', source: 'Fıkıh Istılahları' },
  'غسل': { headword_ar: 'غُسْل', meaning_tr: 'Gusül, boy abdesti, yıkama', source: 'Fıkıh Istılahları' },
  'تيمم': { headword_ar: 'تَيَمُّم', meaning_tr: 'Teyemmüm; su bulunmadığında temiz toprakla alınan hükmî tahâret', source: 'Fıkıh Istılahları' },
  'نكاح': { headword_ar: 'نِكَاح', meaning_tr: 'Nikâh, evlilik akdi', source: 'Fıkıh Istılahları' },
  'طلاق': { headword_ar: 'طَلَاق', meaning_tr: 'Talâk, boşanma', source: 'Fıkıh Istılahları' },
  'بيع': { headword_ar: 'بَيْع', meaning_tr: 'Bey‘, alım-satım akdi', source: 'Fıkıh Istılahları' },
  'ربا': { headword_ar: 'رِبًا', meaning_tr: 'Ribâ, faiz', source: 'Fıkıh Istılahları' },
  'باب': { headword_ar: 'بَاب', meaning_tr: 'Bâb, bölüm, konu başlığı, kapı', source: 'Fıkıh & Hadis Istılahları' },
  'فصل': { headword_ar: 'فَصْل', meaning_tr: 'Fasıl, alt bölüm, ayırım', source: 'Fıkıh & Usûl Istılahları' },
  'كتاب': { headword_ar: 'كِتَاب', meaning_tr: 'Kitap, ana bölüm, ilâhî kelâm, yazgı', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'مسالة': { headword_ar: 'مَسْأَلَة', meaning_tr: 'Mesele, fıkhî/usûlî konu ve problem', source: 'Fıkıh & Usûl Istılahları' },
  'حكم': { headword_ar: 'حُكْم', meaning_tr: 'Hüküm; Şâriin mükellefin fiillerine ilişkin hitabının sonucu', source: 'Fıkıh Usûlü Istılahları' },
  'احكام': { headword_ar: 'أَحْكَام', meaning_tr: 'Ahkâm; şerî ve fıkhî hükümler', source: 'Fıkıh Usûlü Istılahları' },
  'اصل': { headword_ar: 'أَصْل', meaning_tr: 'Asıl; kök, temel kaide, kıyasın dayandığı delil', source: 'Fıkıh Usûlü Istılahları' },
  'اصول': { headword_ar: 'أُصُول', meaning_tr: 'Usûl; kökler, şerî deliller ve istinbat kaideleri', source: 'Fıkıh Usûlü Istılahları' },
  'فرع': { headword_ar: 'فَرْع', meaning_tr: 'Fer‘; dal, asla kıyas edilen tâlî fıkhî mesele', source: 'Fıkıh Usûlü Istılahları' },
  'فروع': { headword_ar: 'فُرُوع', meaning_tr: 'Fürû‘; amelî fıkıh meseleleri', source: 'Fıkıh Usûlü Istılahları' },
  'فقه': { headword_ar: 'فِقْه', meaning_tr: 'Fıkıh; tafsîlî delillerden amelî hükümleri bilme ilmi', source: 'Fıkıh Usûlü Istılahları' },
  'قياس': { headword_ar: 'قِيَاس', meaning_tr: 'Kıyas; hakkında nass bulunmayan meseleyi ortak illet sebebiyle nass bulunan asla bağlamak', source: 'Fıkıh Usûlü Istılahları' },
  'اجماع': { headword_ar: 'إِجْمَاع', meaning_tr: 'İcmâ; ümmetin müctehidlerinin bir asırda şerî bir hüküm üzerinde ittifakı', source: 'Fıkıh Usûlü Istılahları' },
  'علة': { headword_ar: 'عِلَّة', meaning_tr: 'İllet; hükmün kendisine bağlandığı açık ve istikrarlı vasıf', source: 'Fıkıh Usûlü Istılahları' },
  'دليل': { headword_ar: 'دَلِيل', meaning_tr: 'Delil; doğru bir nazarla kendisinden şerî hükme ulaşılan kaynak', source: 'Fıkıh Usûlü Istılahları' },
  'ادلة': { headword_ar: 'أَدِلَّة', meaning_tr: 'Edille; şerî deliller (Kitap, Sünnet, İcmâ, Kıyas)', source: 'Fıkıh Usûlü Istılahları' },
  'خاص': { headword_ar: 'خَاصّ', meaning_tr: 'Hâs; tek bir manayı veya sınırlı fertleri göstermek üzere vaz‘ edilen lafız', source: 'Fıkıh Usûlü Istılahları' },
  'عام': { headword_ar: 'عَامّ', meaning_tr: 'Âm; tek bir vaz‘ ile kendisine elverişli bütün fertleri kuşatan genel lafız', source: 'Fıkıh Usûlü Istılahları' },
  'مشترك': { headword_ar: 'مُشْتَرَك', meaning_tr: 'Müşterek; birden fazla manaya ayrı ayrı vaz‘ edilmiş lafız', source: 'Fıkıh Usûlü Istılahları' },
  'مطلق': { headword_ar: 'مُطْلَق', meaning_tr: 'Mutlak; herhangi bir sıfat veya kayıtla sınırlandırılmamış lafız', source: 'Fıkıh Usûlü Istılahları' },
  'مقيد': { headword_ar: 'مُقَيَّد', meaning_tr: 'Mukayyed; belirli bir vasıf, şart veya kayıtla sınırlandırılmış lafız', source: 'Fıkıh Usûlü Istılahları' },
  'امر': { headword_ar: 'أَمْر', meaning_tr: 'Emir; fiilin yapılmasını talep eden lafız / iş, husus', source: 'Fıkıh Usûlü Istılahları' },
  'نهي': { headword_ar: 'نَهْي', meaning_tr: 'Nehiy; fiilden el çekilmesini (terkini) talep eden lafız', source: 'Fıkıh Usûlü Istılahları' },
  'حقيقة': { headword_ar: 'حَقِيقَة', meaning_tr: 'Hakikat; konulduğu (vaz‘ edildiği) aslî manasında kullanılan lafız', source: 'Fıkıh Usûlü Istılahları' },
  'مجاز': { headword_ar: 'مَجَاز', meaning_tr: 'Mecaz; bir karîne ve alâka sebebiyle aslî manası dışında kullanılan lafız', source: 'Fıkıh Usûlü Istılahları' },
  'صريح': { headword_ar: 'صَرِيح', meaning_tr: 'Sarîh; çok kullanılması sebebiyle manası niyet aranmaksızın açıkça anlaşılan lafız', source: 'Fıkıh Usûlü Istılahları' },
  'كناية': { headword_ar: 'كِنَايَة', meaning_tr: 'Kinâye; kastedilen manası ancak niyet veya hal karînesiyle belirlenen kapalı lafız', source: 'Fıkıh Usûlü Istılahları' },
  'ظاهر': { headword_ar: 'ظَاهِر', meaning_tr: 'Zâhir; tevil ihtimali bulunmakla birlikte işitildiğinde manası hemen anlaşılan lafız', source: 'Fıkıh Usûlü Istılahları' },
  'نص': { headword_ar: 'نَصّ', meaning_tr: 'Nass; sözün bizzat kendisi için sevk edildiği açık manalı lafız', source: 'Fıkıh Usûlü Istılahları' },
  'مفسر': { headword_ar: 'مُفَسَّر', meaning_tr: 'Müfesser; tevil ve tahsis ihtimali ortadan kalkacak derecede açıklanmış lafız', source: 'Fıkıh Usûlü Istılahları' },
  'محكم': { headword_ar: 'مُحْكَم', meaning_tr: 'Muhkem; ne tevil ne de nesih ihtimali taşıyan kesin lafız', source: 'Fıkıh Usûlü Istılahları' },
  'خفي': { headword_ar: 'خَفِيّ', meaning_tr: 'Hafî; sîgası dışındaki arızî bir sebeple bazı fertlere delâleti gizli kalan lafız', source: 'Fıkıh Usûlü Istılahları' },
  'مشكل': { headword_ar: 'مُشْكِل', meaning_tr: 'Müşkil; kastedilen manası ancak tefekkür ve karîne araştırmasıyla anlaşılan lafız', source: 'Fıkıh Usûlü Istılahları' },
  'مجمل': { headword_ar: 'مُجْمَل', meaning_tr: 'Mücmel; kendisinden ne kastedildiği ancak Şâriin beyânıyla anlaşılabilen lafız', source: 'Fıkıh Usûlü Istılahları' },
  'متشابه': { headword_ar: 'مُتَشَابِه', meaning_tr: 'Müteşâbih; dünyada hakikatini bilme ümidi kesilmiş, ilmi Allah’a havale edilen lafız', source: 'Fıkıh Usûlü Istılahları' },
  'نسخ': { headword_ar: 'نَسْخ', meaning_tr: 'Nesih; önceki bir şerî hükmün süresinin sona erdiğinin sonraki delille açıklanması', source: 'Fıkıh Usûlü Istılahları' },
  'ناسخ': { headword_ar: 'نَاسِخ', meaning_tr: 'Nâsih; önceki hükmü yürürlükten kaldıran sonraki şerî delil', source: 'Fıkıh Usûlü Istılahları' },
  'منسوخ': { headword_ar: 'مَنْسُوخ', meaning_tr: 'Mensûh; hükmü sonraki bir delille kaldırılmış olan önceki delil', source: 'Fıkıh Usûlü Istılahları' },
  'واجب': { headword_ar: 'وَاجِب', meaning_tr: 'Vâcib; yapılması bağlayıcı olarak istenen şerî yükümlülük', source: 'Fıkıh Usûlü Istılahları' },
  'يجب': { headword_ar: 'يَجِبُ', meaning_tr: 'vâcib olur, gerekir, lâzım gelir', source: 'Fıkıh & Usûl Istılahları' },
  'يجوز': { headword_ar: 'يَجُوزُ', meaning_tr: 'câizdir, dinen/hukuken mümkündür', source: 'Fıkıh & Usûl Istılahları' },
  'يصح': { headword_ar: 'يَصِحُّ', meaning_tr: 'sahih ve geçerli olur', source: 'Fıkıh & Usûl Istılahları' },
  'صحيح': { headword_ar: 'صَحِيح', meaning_tr: 'Sahîh; rükün ve şartlarını tam taşıyan geçerli akit/ibadet veya sağlam hadis', source: 'Fıkıh & Hadis Istılahları' },
  'فاسد': { headword_ar: 'فَاسِد', meaning_tr: 'Fâsid; aslı meşru olmakla birlikte vasfında eksiklik bulunan bozuk işlem', source: 'Fıkıh & Usûl Istılahları' },
  'فرض': { headword_ar: 'فَرْض', meaning_tr: 'Farz; sübûtu ve delâleti katî delille sabit olan kesin yükümlülük', source: 'Fıkıh Usûlü Istılahları' },
  'سنة': { headword_ar: 'سُنَّة', meaning_tr: 'Sünnet; Hz. Peygamber’in (s.a.v.) söz, fiil ve takrirleri; dinde takip edilen yol', source: 'Fıkıh & Hadis Istılahları' },
  'مندوب': { headword_ar: 'مَنْدُوب', meaning_tr: 'Mendûb; yapılması kesin olmaksızın tavsiye edilen, işleyenin sevap kazandığı fiil', source: 'Fıkıh Usûlü Istılahları' },
  'مستحب': { headword_ar: 'مُسْتَحَبّ', meaning_tr: 'Müstehab; dinen sevilen ve tavsiye edilen güzel amel', source: 'Fıkıh Istılahları' },
  'مباح': { headword_ar: 'مُبَاح', meaning_tr: 'Mübâh; yapılması veya terk edilmesi mükellefin tercihine bırakılan fiil', source: 'Fıkıh Usûlü Istılahları' },
  'حرام': { headword_ar: 'حَرَام', meaning_tr: 'Haram; terk edilmesi kesin ve bağlayıcı bir delille emredilen yasak fiil', source: 'Fıkıh Usûlü Istılahları' },
  'مكروه': { headword_ar: 'مَكْرُوه', meaning_tr: 'Mekrûh; terk edilmesi yapılmasından evlâ görülen hoş karşılanmayan fiil', source: 'Fıkıh Usûlü Istılahları' },
  'شرط': { headword_ar: 'شَرْط', meaning_tr: 'Şart; yokluğu hükmün yokluğunu gerektiren, varlığı ise tek başına hükmü gerektirmeyen vasıf', source: 'Fıkıh Usûlü Istılahları' },
  'ركن': { headword_ar: 'رُكْن', meaning_tr: 'Rükün; bir ibadet veya akdin mahiyetinin kendisiyle kâim olduğu aslî cüz', source: 'Fıkıh Usûlü Istılahları' },
  'سبب': { headword_ar: 'سَبَب', meaning_tr: 'Sebep; varlığı hükmün varlığını, yokluğu hükmün yokluğunu gösteren alâmet', source: 'Fıkıh Usûlü Istılahları' },
  'مانع': { headword_ar: 'مَانِع', meaning_tr: 'Mâni; sebep bulunsa dahi hükmün meydana gelmesini engelleyen durum', source: 'Fıkıh Usûlü Istılahları' },
  'عزيمة': { headword_ar: 'عَزِيمَة', meaning_tr: 'Azîmet; kulların arızî özürlerine bağlı olmaksızın baştan konulan aslî şerî hükümler', source: 'Fıkıh Usûlü Istılahları' },
  'رخصة': { headword_ar: 'رُخْصَة', meaning_tr: 'Ruhsat; kulların özür ve meşakkatleri sebebiyle kolaylık olarak meşru kılınan istisnâî hüküm', source: 'Fıkıh Usûlü Istılahları' },
  'غزوة': { headword_ar: 'غَزْوَة', meaning_tr: 'Gazve; Resûlullah’ın (s.a.v.) bizzat ordunun başında katıldığı sefer', source: 'Siyer Istılahları' },
  'سرية': { headword_ar: 'سَرِيَّة', meaning_tr: 'Seriyye; Resûlullah’ın (s.a.v.) sahâbeden bir komutan idaresinde gönderdiği askeri birlik', source: 'Siyer Istılahları' },
  'هجرة': { headword_ar: 'هِجْرَة', meaning_tr: 'Hicret; Allah rızası için Mekke’den Medine’ye göç', source: 'Siyer Istılahları' },
  'انصار': { headword_ar: 'أَنْصَار', meaning_tr: 'Ensâr; Hz. Peygamber’e ve muhacirlere kucak açıp yardım eden Medineli Müslümanlar', source: 'Siyer Istılahları' },
  'مهاجرين': { headword_ar: 'مُهَاجِرِين', meaning_tr: 'Muhâcirîn; İslâm uğrunda yurtlarını bırakıp Medine’ye hicret eden sahâbîler', source: 'Siyer Istılahları' },
  'بيعة': { headword_ar: 'بَيْعَة', meaning_tr: 'Biat; Hz. Peygamber’e itaat ve bağlılık üzerine verilen söz ve ahit', source: 'Siyer Istılahları' },
  'صحابة': { headword_ar: 'صَحَابَة', meaning_tr: 'Sahâbe; Hz. Peygamber’i (s.a.v.) mümin olarak görüp sohbetinde bulunanlar', source: 'Hadis & Siyer Istılahları' },
  'اصحاب': { headword_ar: 'أَصْحَاب', meaning_tr: 'Ashâb; sahâbîler, dostlar, mensuplar', source: 'Hadis & Siyer Istılahları' },
  'ناس': { headword_ar: 'نَاس', meaning_tr: 'İnsanlar, halk, beşer', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'رجل': { headword_ar: 'رَجُل', meaning_tr: 'Adam, kişi, şahıs', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'امراة': { headword_ar: 'امْرَأَة', meaning_tr: 'Kadın, hanım', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'امرئ': { headword_ar: 'امْرِئ', meaning_tr: 'Kişi, kimse, insan', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'يوم': { headword_ar: 'يَوْم', meaning_tr: 'Gün, vakit', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'ليلة': { headword_ar: 'لَيْلَة', meaning_tr: 'Gece', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'دنيا': { headword_ar: 'دُنْيَا', meaning_tr: 'Dünya hayatı, yakın hayat', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'اخرة': { headword_ar: 'آخِرَة', meaning_tr: 'Âhiret, ebedî hayat', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'جنة': { headword_ar: 'جَنَّة', meaning_tr: 'Cennet, bahçe', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'نار': { headword_ar: 'نَار', meaning_tr: 'Ateş, Cehennem', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'خلق': { headword_ar: 'خُلُق / خَلَقَ', meaning_tr: 'Ahlâk, huy, seciye / yarattı', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'احسن': { headword_ar: 'أَحْسَن', meaning_tr: 'En güzel, en iyi; ihsanda bulundu', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'افضل': { headword_ar: 'أَفْضَل', meaning_tr: 'En faziletli, en üstün', source: 'Klasik İslâmî Istılah & Sarf Lügati' },
  'لفي': { headword_ar: 'لَفِي', meaning_tr: 'gerçekten ... içindedir, elbette ...-dadır', source: 'Kur’ân & Klasik Lügat' },
  'خسر': { headword_ar: 'خُسْر', meaning_tr: 'hüsran, ziyan, büyük kayıp ve zarar', source: 'Kur’ân & Klasik Lügat' },
  'انسان': { headword_ar: 'إِنْسَان', meaning_tr: 'insan, insanoğlu, beşer', source: 'Kur’ân & Klasik Lügat' },
  'الانسان': { headword_ar: 'الْإِنْسَان', meaning_tr: 'insan, insanoğlu', source: 'Kur’ân & Klasik Lügat' },
  'عصر': { headword_ar: 'عَصْر', meaning_tr: 'asır, ikindi vakti, çağ, zaman', source: 'Kur’ân & Klasik Lügat' },
  'والعصر': { headword_ar: 'وَالْعَصْرِ', meaning_tr: 'Asra (ikindi vaktine / çağa) andolsun ki', source: 'Kur’ân & Klasik Lügat' },
  'امنوا': { headword_ar: 'آمَنُوا', meaning_tr: 'iman ettiler, inandılar', source: 'Kur’ân & Klasik Lügat' },
  'عملوا': { headword_ar: 'عَمِلُوا', meaning_tr: 'işlediler, yaptılar, amel ettiler', source: 'Kur’ân & Klasik Lügat' },
  'صالحات': { headword_ar: 'صَالِحَات', meaning_tr: 'sâlih ameller, hayırlı ve yararlı işler', source: 'Kur’ân & Klasik Lügat' },
  'الصالحات': { headword_ar: 'الصَّالِحَات', meaning_tr: 'sâlih ameller, iyi ve yararlı işler', source: 'Kur’ân & Klasik Lügat' },
  'تواصوا': { headword_ar: 'تَوَاصَوْا', meaning_tr: 'birbirlerine tavsiye ettiler', source: 'Kur’ân & Klasik Lügat' },
  'وتواصوا': { headword_ar: 'وَتَوَاصَوْا', meaning_tr: 've birbirlerine tavsiye ettiler', source: 'Kur’ân & Klasik Lügat' },
  'بالحق': { headword_ar: 'بِالْحَقِّ', meaning_tr: 'hakkı, gerçeği, doğruluğu', source: 'Kur’ân & Klasik Lügat' },
  'صبر': { headword_ar: 'صَبْر', meaning_tr: 'sabır, metanet, direnç', source: 'Kur’ân & Klasik Lügat' },
  'بالصبر': { headword_ar: 'بِالصَّبْرِ', meaning_tr: 'sabrı, sabırlı ve metanetli olmayı', source: 'Kur’ân & Klasik Lügat' },
  'بسم': { headword_ar: 'بِسْمِ', meaning_tr: 'adıyla, ismiyle', source: 'Kur’ân & Klasik Lügat' },
  'الرحمن': { headword_ar: 'الرَّحْمَٰن', meaning_tr: 'Rahmân; dünyada bütün mahlûkata merhamet eden', source: 'Kur’ân & Klasik Lügat' },
  'الرحيم': { headword_ar: 'الرَّحِيم', meaning_tr: 'Rahîm; âhirette müminlere hususî merhamet eden', source: 'Kur’ân & Klasik Lügat' },
  'الحمد': { headword_ar: 'الْحَمْدُ', meaning_tr: 'hamd, bütün övgü ve şükür', source: 'Kur’ân & Klasik Lügat' },
  'العالمين': { headword_ar: 'الْعَالَمِين', meaning_tr: 'âlemler, bütün varlık dünyaları', source: 'Kur’ân & Klasik Lügat' },
  'ريب': { headword_ar: 'رَيْب', meaning_tr: 'şüphe, kuşku, tereddüt', source: 'Kur’ân & Klasik Lügat' },
  'هدى': { headword_ar: 'هُدًى', meaning_tr: 'hidayet, doğru yol rehberi', source: 'Kur’ân & Klasik Lügat' },
  'للمتقين': { headword_ar: 'لِلْمُتَّقِين', meaning_tr: 'müttakîler (takvâ sahipleri) için', source: 'Kur’ân & Klasik Lügat' }
}

export function canonicalizeArabic(text: string): string {
  const step1 = text
    .replace(/ـ\u0670/g, 'ا')
    .replace(/ء[\u064B-\u065F]*[اأإآٱ]/g, 'ا')
    .replace(/(?<![ىيو])\u0670(?=[\u0621-\u064A])/g, 'ا')
  return normalizeArabic(step1).replace(/ا+/g, 'ا').trim()
}

function uthmaniToStandardArabic(text: string): string {
  return text
    .replace(/ـ\u0670/g, 'ا')
    .replace(/ء[\u064B-\u065F]*[اأإآٱ]/g, 'آ')
    .replace(/(?<![ىيو])\u0670(?=[\u0621-\u064A])/g, 'ا')
    .replace(/[ؐ-ًؚ-ٰٟۖ-ۜ۟-۪ۨ-ۭـ]/g, '')
    .replace(/ٱ/g, 'ا')
    .replace(/\s+/g, ' ')
    .trim()
}

function isNoisyWiktionaryMeta(meaningTr: string): boolean {
  return /fiilinden isim|sözcüğünün çoğul çekimi|Kesin sözlü ismin yerine|eyleminin mastarı|eğik hâli|bir şekli$|^inlemek$/i.test(
    meaningTr.trim()
  )
}

function generateArabicStems(norm: string): string[] {
  const candidates = new Set<string>([norm, canonicalizeArabic(norm)])
  const prefixes = ['وال', 'فال', 'بال', 'كال', 'ولل', 'فلل', 'لل', 'ال', 'وي', 'في', 'وت', 'فت', 'و', 'ف', 'ب', 'ل', 'ك', 'س']
  const verbPrefixes = ['ي', 'ت', 'ن', 'ا']
  const suffixes = ['هم', 'هما', 'هن', 'كم', 'نا', 'ها', 'ه', 'ني', 'ي', 'ك', 'ون', 'ين', 'ات', 'ان', 'تان', 'تين', 'وا', 'تم', 'تن', 'ت', 'ة', 'ا']

  for (const base of Array.from(candidates)) {
    for (const p of prefixes) {
      if (base.startsWith(p) && base.length - p.length >= 2) {
        candidates.add(base.slice(p.length))
      }
    }
  }
  for (const cand of Array.from(candidates)) {
    for (const s of suffixes) {
      if (cand.endsWith(s) && cand.length - s.length >= 2) {
        candidates.add(cand.slice(0, -s.length))
      }
    }
  }
  for (const cand of Array.from(candidates)) {
    for (const vp of verbPrefixes) {
      if (cand.startsWith(vp) && cand.length - vp.length >= 3) {
        candidates.add(cand.slice(vp.length))
      }
    }
  }
  return Array.from(candidates)
}

const TEVAKKU_SOURCE_LABEL = 'Tevakku'

interface TevakkuDictRow {
  word_ar: string
  word_norm: string
  meanings_primary: string
  meanings_secondary: string | null
  morphology_note: string | null
  example_ar: string | null
  example_tr: string | null
}

function normalizeTevakkuKey(text: string): string {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[‎‏؜]/g, '')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Dedup key that merges orthographically identical vocalizations (e.g. صَلَاة vs صَلاة, كِتَاب vs كِتَابٌ)
 *  while keeping genuinely different vowel forms (عَلَم vs عَلِمَ vs عَلَّمَ) separate. */
function tevakkuVocalizedDedupKey(wordAr: string): string {
  return wordAr
    .trim()
    .replace(/[\u064B\u064C\u064D\u0652]/g, '') // drop tanwin & sukun
    .replace(/\u064E(?=[اآأإى])/g, '') // fatha before alef is redundant (صَلَاة == صَلاة)
    .replace(/\u064F(?=و)/g, '') // damma before waw
    .replace(/\u0650(?=ي)/g, '') // kasra before ya
    .replace(/\u0640/g, '')
}

function mergeMeaningLists(a?: string | null, b?: string | null): string {
  const out: string[] = []
  const seen = new Set<string>()
  for (const src of [a, b]) {
    if (!src) continue
    for (const part of src.split(' · ')) {
      const clean = part.trim()
      if (!clean) continue
      const low = clean.toLocaleLowerCase('tr-TR')
      if (!seen.has(low)) {
        seen.add(low)
        out.push(clean)
      }
    }
  }
  return out.join(' · ')
}

function mergeTevakkuRows(rows: TevakkuDictRow[]): TevakkuDictRow[] {
  const byKey = new Map<string, TevakkuDictRow>()
  for (const r of rows) {
    const k = tevakkuVocalizedDedupKey(r.word_ar)
    const existing = byKey.get(k)
    if (!existing) {
      byKey.set(k, { ...r })
      continue
    }
    const mergedPrimary = mergeMeaningLists(existing.meanings_primary, r.meanings_primary)
    const primarySet = new Set(mergedPrimary.split(' · ').map((s) => s.toLocaleLowerCase('tr-TR')))
    const mergedSecondaryRaw = mergeMeaningLists(existing.meanings_secondary, r.meanings_secondary)
    const mergedSecondary = mergedSecondaryRaw
      .split(' · ')
      .filter((s) => s && !primarySet.has(s.toLocaleLowerCase('tr-TR')))
      .join(' · ')
    existing.meanings_primary = mergedPrimary
    existing.meanings_secondary = mergedSecondary || null
    if (!existing.morphology_note && r.morphology_note) existing.morphology_note = r.morphology_note
    if (!existing.example_ar && r.example_ar) {
      existing.example_ar = r.example_ar
      existing.example_tr = r.example_tr
    }
  }
  return Array.from(byKey.values())
}

function expandTevakkuKeys(keys: string[]): string[] {
  const out = new Set<string>()
  for (const rawKey of keys) {
    const k = normalizeTevakkuKey(rawKey)
    if (!k) continue
    out.add(k)
    if (k.endsWith('ه') && k.length >= 2) out.add(`${k.slice(0, -1)}ة`)
    if (k.endsWith('ة') && k.length >= 2) out.add(`${k.slice(0, -1)}ه`)
  }
  return Array.from(out)
}

function mapTevakkuRowToMatch(row: TevakkuDictRow): DictionaryMatch {
  const match: DictionaryMatch = {
    headword_ar: row.word_ar,
    meaning_tr: row.meanings_primary,
    source: TEVAKKU_SOURCE_LABEL
  }
  if (row.meanings_secondary) match.meanings_secondary = row.meanings_secondary
  if (row.morphology_note) match.morphology_note = row.morphology_note
  if (row.example_ar) match.example_ar = row.example_ar
  if (row.example_tr) match.example_tr = row.example_tr
  return match
}

function hasArabicDictionaryTable(lugat: Database.Database): boolean {
  try {
    const row = lugat
      .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='arabic_dictionary' LIMIT 1")
      .get()
    return Boolean(row)
  } catch {
    return false
  }
}

function cleanArabicToken(token: string): string {
  return token.replace(/^[^\u0600-\u06FF]+|[^\u0600-\u06FF]+$/g, '').trim()
}

export function searchDictionary(dbs: Databases, query: string): DictionaryMatch[] {
  const raw = query.trim()
  if (!raw) return []

  const isArabic = /[\u0600-\u06FF]/.test(raw)
  const hasRichDict = hasArabicDictionaryTable(dbs.lugat)

  if (isArabic) {
    const cleanedRaw = cleanArabicToken(raw)
    const normalized = normalizeArabic(cleanedRaw || raw)
    if (!normalized) return []

    const quranRows = dbs.lugat
      .prepare(
        `SELECT text_ar, meaning_tr, COUNT(*) as freq
         FROM word_translations_tr
         WHERE meaning_tr IS NOT NULL AND TRIM(meaning_tr) != ''
         GROUP BY text_ar, meaning_tr
         ORDER BY freq DESC`
      )
      .all() as { text_ar: string; meaning_tr: string; freq: number }[]

    const dictRows = dbs.lugat
      .prepare(`SELECT headword_ar, meaning_tr, source FROM dictionary_entries`)
      .all() as { headword_ar: string; meaning_tr: string; source: string }[]

    let mufredatRows: { word_ar: string; root: string; title_tr: string; definition_tr: string }[] = []
    try {
      mufredatRows = dbs.lugat
        .prepare(`SELECT word_ar, root, title_tr, definition_tr FROM mufredat_entries`)
        .all() as { word_ar: string; root: string; title_tr: string; definition_tr: string }[]
    } catch {
      // ignore if table not present in minimal test schema
    }

    const queryTevakkuByKeys = (keys: string[], limit = 14): TevakkuDictRow[] => {
      if (!hasRichDict || keys.length === 0) return []
      const expanded = expandTevakkuKeys(keys).slice(0, 24)
      if (expanded.length === 0) return []
      const placeholders = expanded.map(() => '?').join(', ')
      try {
        return dbs.lugat
          .prepare(
            `SELECT word_ar, word_norm, meanings_primary, meanings_secondary, morphology_note, example_ar, example_tr
             FROM arabic_dictionary
             WHERE word_norm IN (${placeholders})
             LIMIT ?`
          )
          .all(...expanded, limit) as TevakkuDictRow[]
      } catch {
        return []
      }
    }

    const queryTevakkuByMorphology = (normKey: string, limit = 6): TevakkuDictRow[] => {
      if (!hasRichDict || normKey.length < 3) return []
      try {
        return dbs.lugat
          .prepare(
            `SELECT word_ar, word_norm, meanings_primary, meanings_secondary, morphology_note, example_ar, example_tr
             FROM arabic_dictionary
             WHERE morphology_norm LIKE ?
             LIMIT ?`
          )
          .all(`%${normKey}%`, limit) as TevakkuDictRow[]
      } catch {
        return []
      }
    }

    const findBestSingleWordMatches = (tokenAr: string): DictionaryMatch[] => {
      const cleanedTok = cleanArabicToken(tokenAr)
      const normToken = normalizeArabic(cleanedTok)
      const canonToken = canonicalizeArabic(cleanedTok)
      const tevakkuKey = normalizeTevakkuKey(cleanedTok)
      if (!normToken) return []

      const results: DictionaryMatch[] = []
      const seenMeanings = new Set<string>()
      const pushUnique = (item: DictionaryMatch): void => {
        if (isNoisyWiktionaryMeta(item.meaning_tr)) return
        const key = `${canonicalizeArabic(item.headword_ar)}::${item.meaning_tr.trim().toLowerCase()}`
        if (!seenMeanings.has(key)) {
          seenMeanings.add(key)
          results.push(item)
        }
      }

      // 1a. Exact Tevakku comprehensive dictionary match (B-tree indexed on word_norm)
      // When Tevakku matches, return ONLY clean deduplicated Tevakku entries (no Vikisözlük / Kur'an duplicates).
      const directTevakku = mergeTevakkuRows(queryTevakkuByKeys([tevakkuKey, canonToken], 16))
      const exactVocalizedTevakku = directTevakku.filter((r) => cleanArabicToken(r.word_ar) === cleanedTok)
      const otherVocalizedTevakku = directTevakku.filter((r) => cleanArabicToken(r.word_ar) !== cleanedTok)
      for (const r of [...exactVocalizedTevakku, ...otherVocalizedTevakku]) {
        pushUnique(mapTevakkuRowToMatch(r))
      }

      if (results.length > 0) {
        return results.slice(0, 16)
      }

      // 1b. Plural / Morphology note lookup in Tevakku (e.g. مساجد -> مسجد where morphology_note has ç. مساجد)
      const morphTevakku = mergeTevakkuRows(queryTevakkuByMorphology(tevakkuKey, 8))
      for (const r of morphTevakku) {
        pushUnique(mapTevakkuRowToMatch(r))
      }
      if (results.length > 0) {
        return results.slice(0, 12)
      }

      // 1c. Stem / Affix-stripped lookup in Tevakku (e.g. بالمسجد -> مسجد, والكتاب -> كتاب, يكتبون -> كتب)
      const stems = Array.from(
        new Set([...generateArabicStems(tevakkuKey), ...generateArabicStems(canonToken)])
      ).filter((s) => s !== normToken && s !== canonToken && s !== tevakkuKey)

      const stemTevakku = mergeTevakkuRows(queryTevakkuByKeys(stems, 14))
      for (const r of stemTevakku) {
        pushUnique(mapTevakkuRowToMatch(r))
      }
      if (results.length > 0) {
        return results.slice(0, 14)
      }

      // 2. Fallback to Quran word translations & Legacy Dictionary ONLY when Tevakku had no hit
      for (const r of quranRows) {
        if (cleanArabicToken(r.text_ar) === cleanedTok) {
          pushUnique({ headword_ar: r.text_ar, meaning_tr: r.meaning_tr, source: "Kur'an (Açık Kuran)" })
          if (results.length >= 6) break
        }
      }
      for (const r of dictRows) {
        if (canonicalizeArabic(r.headword_ar) === canonToken || normalizeArabic(r.headword_ar) === normToken) {
          pushUnique({ headword_ar: r.headword_ar, meaning_tr: r.meaning_tr, source: r.source })
        }
      }
      for (const r of quranRows) {
        if (canonicalizeArabic(r.text_ar) === canonToken || normalizeArabic(r.text_ar) === normToken) {
          pushUnique({ headword_ar: r.text_ar, meaning_tr: r.meaning_tr, source: "Kur'an (Açık Kuran)" })
          if (results.length >= 10) break
        }
      }

      if (results.length > 0) {
        return results.slice(0, 16)
      }

      for (const stem of [canonToken, ...stems]) {
        if (CLASSICAL_ARABIC_LEXICON[stem]) {
          pushUnique(CLASSICAL_ARABIC_LEXICON[stem])
        }
      }

      for (const stem of stems) {
        for (const r of quranRows) {
          if (canonicalizeArabic(r.text_ar) === stem || normalizeArabic(r.text_ar) === stem) {
            pushUnique({ headword_ar: r.text_ar, meaning_tr: r.meaning_tr, source: "Kur'an (Açık Kuran)" })
            if (results.length >= 12) break
          }
        }
        for (const r of dictRows) {
          if (canonicalizeArabic(r.headword_ar) === stem || normalizeArabic(r.headword_ar) === stem) {
            pushUnique({ headword_ar: r.headword_ar, meaning_tr: r.meaning_tr, source: r.source })
          }
        }
        for (const m of mufredatRows) {
          if (canonicalizeArabic(m.word_ar) === stem || canonicalizeArabic(m.root) === stem) {
            pushUnique({
              headword_ar: m.word_ar,
              meaning_tr: `${m.title_tr}: ${m.definition_tr.slice(0, 220)}`,
              source: 'el-Müfredât (Râgıb el-İsfahânî)'
            })
          }
        }
      }

      if (results.length > 0) {
        return results.slice(0, 16)
      }

      // 3. Prefix fallback in Tevakku, then Quran & Dictionary
      if (hasRichDict && tevakkuKey.length >= 2) {
        try {
          const prefixRows = mergeTevakkuRows(
            dbs.lugat
              .prepare(
                `SELECT word_ar, word_norm, meanings_primary, meanings_secondary, morphology_note, example_ar, example_tr
                 FROM arabic_dictionary
                 WHERE word_norm LIKE ?
                 LIMIT 12`
              )
              .all(`${tevakkuKey}%`) as TevakkuDictRow[]
          )
          for (const r of prefixRows) pushUnique(mapTevakkuRowToMatch(r))
        } catch {
          // ignore
        }
      }
      if (results.length > 0) {
        return results.slice(0, 14)
      }
      for (const r of quranRows) {
        if (results.length >= 10) break
        const n = canonicalizeArabic(r.text_ar)
        if (n !== canonToken && n.includes(canonToken)) {
          pushUnique({ headword_ar: r.text_ar, meaning_tr: r.meaning_tr, source: "Kur'an (Açık Kuran)" })
        }
      }
      for (const r of dictRows) {
        const n = canonicalizeArabic(r.headword_ar)
        if (n !== canonToken && n.includes(canonToken)) {
          pushUnique({ headword_ar: r.headword_ar, meaning_tr: r.meaning_tr, source: r.source })
        }
      }

      return results.slice(0, 16)
    }

    // Check if multi-word Arabic expression or sentence
    const arabicWords = raw
      .split(/\s+/)
      .map(cleanArabicToken)
      .filter((w) => /[\u0621-\u064A\u0671]/.test(w))

    if (arabicWords.length <= 1) {
      return findBestSingleWordMatches(raw)
    }

    // Multi-word phrase / sentence: return clean individual word matches without dot-joined strings
    const phraseResults: DictionaryMatch[] = []
    const seenWords = new Set<string>()

    for (const word of arabicWords.slice(0, 25)) {
      const normW = canonicalizeArabic(word)
      if (!normW || seenWords.has(normW)) continue
      seenWords.add(normW)
      const matches = findBestSingleWordMatches(word)
      if (matches.length > 0) {
        const top = matches[0]
        const item: DictionaryMatch = {
          headword_ar: top.headword_ar === word ? word : `${word} (${top.headword_ar})`,
          meaning_tr: top.meaning_tr,
          source: top.source
        }
        if (top.meanings_secondary) item.meanings_secondary = top.meanings_secondary
        if (top.morphology_note) item.morphology_note = top.morphology_note
        phraseResults.push(item)
      }
    }

    return phraseResults
  } else {
    // Turkish -> Arabic search
    const turkishLower = raw.toLocaleLowerCase('tr-TR')
    const tevakkuMatches: DictionaryMatch[] = []

    if (hasRichDict) {
      const safeFts = raw
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((t) => `"${t}"*`)
        .join(' AND ')

      if (safeFts) {
        try {
          const ftsRows = mergeTevakkuRows(
            dbs.lugat
              .prepare(
                `SELECT d.word_ar, d.word_norm, d.meanings_primary, d.meanings_secondary, d.morphology_note, d.example_ar, d.example_tr
                 FROM arabic_dictionary_fts f
                 JOIN arabic_dictionary d ON d.id = f.rowid
                 WHERE arabic_dictionary_fts MATCH ?
                 ORDER BY CASE
                   WHEN lower(d.meanings_primary) = ? THEN 0
                   WHEN lower(d.meanings_primary) LIKE ? THEN 1
                   ELSE 2
                 END
                 LIMIT 30`
              )
              .all(safeFts, turkishLower, `%${turkishLower}%`) as TevakkuDictRow[]
          )
          for (const r of ftsRows) tevakkuMatches.push(mapTevakkuRowToMatch(r))
        } catch {
          // fallback to LIKE if FTS table unavailable
          try {
            const likeRows = mergeTevakkuRows(
              dbs.lugat
                .prepare(
                  `SELECT word_ar, word_norm, meanings_primary, meanings_secondary, morphology_note, example_ar, example_tr
                   FROM arabic_dictionary
                   WHERE meanings_primary LIKE ? OR meanings_secondary LIKE ?
                   LIMIT 25`
                )
                .all(`%${raw}%`, `%${raw}%`) as TevakkuDictRow[]
            )
            for (const r of likeRows) tevakkuMatches.push(mapTevakkuRowToMatch(r))
          } catch {
            // ignore
          }
        }
      }
    }

    if (tevakkuMatches.length > 0) {
      return tevakkuMatches
    }

    const dictRows = dbs.lugat
      .prepare(`SELECT headword_ar, meaning_tr, source FROM dictionary_entries`)
      .all() as { headword_ar: string; meaning_tr: string; source: string }[]
    const dictMatches: DictionaryMatch[] = dictRows
      .filter((r) => !isNoisyWiktionaryMeta(r.meaning_tr) && r.meaning_tr.toLocaleLowerCase('tr-TR').includes(turkishLower))
      .slice(0, 20)
      .map((r) => ({ headword_ar: r.headword_ar, meaning_tr: r.meaning_tr, source: r.source }))

    const quranRows = dbs.lugat
      .prepare(`SELECT DISTINCT text_ar, meaning_tr FROM word_translations_tr WHERE meaning_tr IS NOT NULL`)
      .all() as { text_ar: string; meaning_tr: string }[]
    const quranMatches: DictionaryMatch[] = quranRows
      .filter((r) => r.meaning_tr.toLocaleLowerCase('tr-TR').includes(turkishLower))
      .slice(0, 12)
      .map((r) => ({ headword_ar: r.text_ar, meaning_tr: r.meaning_tr, source: "Kur'an (Açık Kuran)" }))

    return [...tevakkuMatches, ...dictMatches, ...quranMatches]
  }
}

export interface ClassicalLexiconMatch {
  book_id: string
  book_title: string
  section_id: number
  title: string
  snippet: string
}

const CLASSICAL_LEXICON_BOOK_IDS = ['mufredat-ragib-isfahani', 'mukhtar-al-sihah-razi']

export function searchClassicalLexicon(
  dbs: Databases,
  query: string,
  limit = 24
): ClassicalLexiconMatch[] {
  const raw = query.trim()
  if (!raw) return []

  const norm = normalizeArabic(raw)
  const ftsTerm = norm || raw
  const safeFts = ftsTerm
    .replace(/["'*()^:]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => `"${t}"`)
    .join(' ')

  if (safeFts) {
    try {
      const rows = dbs.kitaplar
        .prepare(
          `SELECT bs.book_id,
                  b.title AS book_title,
                  bs.id AS section_id,
                  bs.title AS title,
                  substr(bs.text, 1, 520) AS snippet
           FROM book_sections_fts f
           JOIN book_sections bs ON bs.id = f.section_id
           JOIN books b ON b.id = bs.book_id
           WHERE bs.book_id IN ('mufredat-ragib-isfahani', 'mukhtar-al-sihah-razi')
             AND book_sections_fts MATCH ?
           LIMIT ?`
        )
        .all(safeFts, limit) as ClassicalLexiconMatch[]
      if (rows.length > 0) return rows
    } catch {
      // Fall back to LIKE query below if FTS syntax or table is unavailable
    }
  }

  try {
    const like = `%${raw}%`
    return dbs.kitaplar
      .prepare(
        `SELECT bs.book_id,
                b.title AS book_title,
                bs.id AS section_id,
                bs.title AS title,
                substr(bs.text, 1, 520) AS snippet
         FROM book_sections bs
         JOIN books b ON b.id = bs.book_id
         WHERE bs.book_id IN (${CLASSICAL_LEXICON_BOOK_IDS.map(() => '?').join(', ')})
           AND (bs.title LIKE ? OR bs.text LIKE ?)
         LIMIT ?`
      )
      .all(...CLASSICAL_LEXICON_BOOK_IDS, like, like, limit) as ClassicalLexiconMatch[]
  } catch {
    return []
  }
}

const phraseTranslationCache = new Map<string, { text: string; source: string }>()

function polishIslamicTurkishTranslation(text: string): string {
  return text
    .replace(/\s*[•·]\s*/g, ', ')
    .replace(/Allah'ın salat ve selamı onun üzerine olsun/gi, '(s.a.v.)')
    .replace(/Allah ona rahmet etsin ve esenlik versin/gi, '(s.a.v.)')
    .replace(/Allah'ın rahmeti ve bereketi üzerine olsun/gi, '(s.a.v.)')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractAlignedTurkishFromBilingual(
  selectedAr: string,
  fullAr: string,
  fullTr: string,
  wordByWord: ArabicWordBreakdown[]
): string | null {
  const normSel = canonicalizeArabic(selectedAr).replace(/\s+/g, ' ').trim()
  const normFull = canonicalizeArabic(fullAr).replace(/\s+/g, ' ').trim()
  if (!normSel || !normFull || !fullTr.trim()) return null

  const cleanTr = fullTr
    .replace(/^【(?:Tam Türkçe Metin|Faslın Türkçe İzahı[^】]*|Bölümün Türkçe İzahı[^】]*)】\s*/g, '')
    .replace(/^—{3,}\s*$/gm, '')
    .trim()
  if (!cleanTr) return null

  // If the selected Arabic text is >= 55% of the full Arabic text, return the full Turkish text
  if (normSel.length >= normFull.length * 0.55) {
    return cleanTr
  }

  // Split fullTr into sentences
  const trSentences = cleanTr
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 8)

  if (trSentences.length <= 1) {
    return cleanTr
  }

  // Find relative position of selectedAr inside fullAr
  const idx = normFull.indexOf(normSel.slice(0, Math.min(normSel.length, 32)))
  const relPos = idx >= 0 ? idx / Math.max(1, normFull.length) : 0.5
  const spanRatio = Math.min(1, Math.max(0.15, normSel.length / Math.max(1, normFull.length)))

  // Extract Turkish keywords from wordByWord meanings to score sentences
  const trKeywords = wordByWord
    .flatMap((w) =>
      w.meaning_tr
        .toLocaleLowerCase('tr-TR')
        .split(/[;,/()]+/)
        .map((k) => k.trim())
        .filter((k) => k.length >= 3)
    )

  let bestIdx = Math.min(trSentences.length - 1, Math.floor(relPos * trSentences.length))
  let bestScore = -1

  for (let i = 0; i < trSentences.length; i++) {
    const sentLower = trSentences[i].toLocaleLowerCase('tr-TR')
    let kwHits = 0
    for (const kw of trKeywords) {
      const rootKw = kw.slice(0, Math.min(kw.length, 5))
      if (rootKw.length >= 3 && sentLower.includes(rootKw)) {
        kwHits += 2
      }
    }
    const posDist = Math.abs(i / trSentences.length - relPos)
    const posScore = Math.max(0, 3 * (1 - posDist * 2))
    const totalScore = kwHits + posScore
    if (totalScore > bestScore) {
      bestScore = totalScore
      bestIdx = i
    }
  }

  const count = Math.max(1, Math.round(spanRatio * trSentences.length))
  const start = Math.max(0, Math.min(bestIdx, trSentences.length - count))
  return trSentences.slice(start, start + count).join(' ')
}

function findLocalParallelTranslation(
  dbs: Databases,
  selectedAr: string,
  contextText: string | undefined,
  wordByWord: ArabicWordBreakdown[]
): { translation: string; source: string; contextualWords?: ArabicWordBreakdown[] } | null {
  const canonSel = canonicalizeArabic(selectedAr).replace(/\s+/g, ' ').trim()
  if (canonSel.length < 4) return null

  // 1. Check Quran ayahs + meal_entries FIRST (handles both Uthmani & Imlai selections anywhere in the app)
  try {
    let ayahRow: { surah: number; ayah: number; text_uthmani: string; text_simple: string } | undefined
    const rawTrimmed = selectedAr.replace(/\s*\d+\s*$/, '').trim()

    ayahRow = dbs.quran
      .prepare(
        `SELECT surah, ayah, text_uthmani, text_simple
         FROM ayahs
         WHERE text_uthmani LIKE ? OR text_simple LIKE ?
         ORDER BY length(text_uthmani) ASC
         LIMIT 1`
      )
      .get(`%${rawTrimmed.slice(0, 42)}%`, `%${uthmaniToStandardArabic(rawTrimmed).slice(0, 42)}%`) as
      | { surah: number; ayah: number; text_uthmani: string; text_simple: string }
      | undefined

    if (!ayahRow) {
      const normSel = normalizeArabic(rawTrimmed) || normalizeArabic(canonSel)
      const ftsQuery = toFtsMatchQuery(normSel.split(/\s+/).slice(0, 6).join(' '))
      if (ftsQuery) {
        const candidates = dbs.quran
          .prepare(
            `SELECT a.surah, a.ayah, a.text_uthmani, a.text_simple
             FROM ayahs_fts f
             JOIN ayahs a ON a.surah = f.surah AND a.ayah = f.ayah
             WHERE f.text_normalized MATCH ?
             LIMIT 10`
          )
          .all(ftsQuery) as { surah: number; ayah: number; text_uthmani: string; text_simple: string }[]

        ayahRow = candidates.find((c) => {
          const cCanon = canonicalizeArabic(c.text_uthmani).replace(/\s+/g, ' ')
          const sCanon = canonicalizeArabic(c.text_simple).replace(/\s+/g, ' ')
          const cNorm = normalizeArabic(c.text_uthmani).replace(/\s+/g, ' ')
          const sNorm = normalizeArabic(c.text_simple).replace(/\s+/g, ' ')
          return (
            cCanon.includes(canonSel) ||
            sCanon.includes(canonSel) ||
            canonSel.includes(cCanon) ||
            cNorm.includes(normSel) ||
            sNorm.includes(normSel) ||
            normSel.includes(cNorm)
          )
        }) ?? candidates[0]
      }
    }

    if (ayahRow) {
      const mealRow = dbs.quran
        .prepare(
          `SELECT m.text AS text_tr, ms.title AS source_title, ms.translator AS translator
           FROM meal_entries m
           JOIN meal_sources ms ON ms.id = m.source_id
           WHERE m.surah = ? AND m.ayah = ?
           ORDER BY CASE
             WHEN m.source_id = 'diyanet' THEN 0
             WHEN m.source_id = 'kuran-yolu' THEN 1
             WHEN m.source_id = 'elmalili-hamdi-yazir' THEN 2
             ELSE 3
           END
           LIMIT 1`
        )
        .get(ayahRow.surah, ayahRow.ayah) as { text_tr: string; source_title: string; translator: string } | undefined

      const ayahWordRows = dbs.lugat
        .prepare(
          `SELECT word_position, text_ar, meaning_tr
           FROM word_translations_tr
           WHERE surah = ? AND ayah = ? AND meaning_tr IS NOT NULL
           ORDER BY word_position`
        )
        .all(ayahRow.surah, ayahRow.ayah) as { word_position: number; text_ar: string; meaning_tr: string }[]

      const selectedWordTokens = selectedAr
        .split(/\s+/)
        .map(cleanArabicToken)
        .filter((w) => /[\u0621-\u064A\u0671]/.test(w))

      const contextualWords: ArabicWordBreakdown[] = []
      const usedPositions = new Set<number>()
      for (const sw of selectedWordTokens) {
        const swCanon = canonicalizeArabic(sw)
        const match = ayahWordRows.find(
          (aw) =>
            !usedPositions.has(aw.word_position) &&
            (canonicalizeArabic(aw.text_ar) === swCanon ||
              canonicalizeArabic(aw.text_ar).includes(swCanon) ||
              swCanon.includes(canonicalizeArabic(aw.text_ar)))
        )
        if (match) {
          usedPositions.add(match.word_position)
          contextualWords.push({
            word_ar: sw,
            meaning_tr: match.meaning_tr,
            source: `Kur'ân Kelime Meali (${ayahRow.surah}:${ayahRow.ayah})`
          })
        }
      }

      if (mealRow?.text_tr) {
        const ayahCanonLen = Math.max(1, canonicalizeArabic(ayahRow.text_uthmani).length)
        const isSubPhrase = canonSel.length < ayahCanonLen * 0.55 && contextualWords.length >= 2
        const phraseGloss = isSubPhrase
          ? `${contextualWords
              .map((cw) => cw.meaning_tr.replace(/^[•·\s.-]+|[•·\s.-]+$/g, '').trim())
              .filter(Boolean)
              .join(' ')} — [Âyetin Tam Meali: "${mealRow.text_tr}"]`
          : mealRow.text_tr

        return {
          translation: phraseGloss,
          source: `Kur'ân-ı Kerîm Meali (${ayahRow.surah}:${ayahRow.ayah} — ${mealRow.translator || mealRow.source_title})`,
          contextualWords: contextualWords.length > 0 ? contextualWords : undefined
        }
      }
    }
  } catch {
    // ignore if quran/meal_entries not populated in minimal test schema
  }

  // 2. Check contextText if provided from BookReader or HadithReader
  if (contextText && contextText.trim().length > 10) {
    if (contextText.includes('【Tam Türkçe Metin】') && contextText.includes('【Arapça Orijinal Metin】')) {
      const parts = contextText.split('【Arapça Orijinal Metin】')
      const trPart = parts[0] ?? ''
      const arPart = parts[1] ?? ''
      const aligned = extractAlignedTurkishFromBilingual(selectedAr, arPart, trPart, wordByWord)
      if (aligned) {
        return { translation: aligned, source: 'Eserin Tam Türkçe Metni (Yerel Tahkikli Tercüme)' }
      }
    } else if (!/[\u0600-\u06FF]/.test(contextText)) {
      const aligned = extractAlignedTurkishFromBilingual(selectedAr, selectedAr, contextText, wordByWord)
      if (aligned) {
        return { translation: aligned, source: 'Hadis-i Şerîf Türkçe Meali (Yerel Kaynak)' }
      }
    } else if (contextText.includes('|||')) {
      const [arPart, trPart] = contextText.split('|||')
      const aligned = extractAlignedTurkishFromBilingual(selectedAr, arPart ?? selectedAr, trPart ?? '', wordByWord)
      if (aligned) {
        return { translation: aligned, source: 'Yerel Kaynak Türkçe Meali' }
      }
    }
  }

  // 3. Check Hadiths (hadiths, nawawi_forty, riyadus_salihin)
  try {
    const rawProbe = selectedAr.trim().split(/\s+/).slice(0, 5).join(' ')
    if (rawProbe.length >= 6) {
      const hadithRow = dbs.hadis
        .prepare(`SELECT text_ar, text_tr, translation_source FROM hadiths WHERE text_tr IS NOT NULL AND text_ar LIKE ? LIMIT 1`)
        .get(`%${rawProbe}%`) as { text_ar: string; text_tr: string; translation_source: string | null } | undefined
      if (hadithRow?.text_tr) {
        const aligned = extractAlignedTurkishFromBilingual(selectedAr, hadithRow.text_ar, hadithRow.text_tr, wordByWord)
        if (aligned) {
          return {
            translation: aligned,
            source: hadithRow.translation_source || 'Hadis Külliyatı Türkçe Tercümesi'
          }
        }
      }
    }
  } catch {
    // ignore
  }

  // 4. Check Book Sections (kitaplar.db)
  try {
    const rawProbe = selectedAr.trim().split(/\s+/).slice(0, 5).join(' ')
    if (rawProbe.length >= 6) {
      const secRow = dbs.kitaplar
        .prepare(`SELECT text FROM book_sections WHERE text LIKE ? AND text LIKE '%【Tam Türkçe Metin】%' LIMIT 1`)
        .get(`%${rawProbe}%`) as { text: string } | undefined
      if (secRow?.text) {
        const parts = secRow.text.split('【Arapça Orijinal Metin】')
        const aligned = extractAlignedTurkishFromBilingual(selectedAr, parts[1] ?? '', parts[0] ?? '', wordByWord)
        if (aligned) {
          return {
            translation: aligned,
            source: 'Klasik Eser Tam Türkçe Tercümesi'
          }
        }
      }
    }
  } catch {
    // ignore
  }

  return null
}

function synthesizeFluentOfflineSentence(wordByWord: ArabicWordBreakdown[]): string {
  if (wordByWord.length === 0) return ''
  if (wordByWord.length === 1) return wordByWord[0].meaning_tr.replace(/^[•·\s.-]+|[•·\s.-]+$/g, '').trim()

  const clauses: string[] = []
  let verbAtEnd = ''

  for (let i = 0; i < wordByWord.length; i++) {
    const item = wordByWord[i]
    const norm = canonicalizeArabic(item.word_ar)
    const primary = item.meaning_tr
      .split(';')[0]
      .split('/')[0]
      .replace(/\([^)]*\)/g, '')
      .replace(/^[•·\s.-]+|[•·\s.-]+$/g, '')
      .trim()
    if (!primary) continue

    if ((norm === 'قال' || norm === 'فقal' || norm === 'فقال' || norm === 'يقول') && i < 3) {
      clauses.push('Şöyle buyurdu:')
      continue
    }
    if (norm === 'حدثنا' || norm === 'اخبرنا') {
      clauses.push('Bize rivayet edildiğine göre')
      continue
    }
    if (norm === 'ان' || norm === 'فان') {
      clauses.push('Şüphesiz')
      continue
    }
    if (norm === 'لفي') {
      verbAtEnd = 'içindedir.'
      continue
    }
    if (norm === 'كان' || norm === 'كانت') {
      verbAtEnd = 'idi.'
      continue
    }
    const firstGloss = primary
      .split(',')[0]
      .replace(/[.!?]/g, '')
      .replace(/^[•·\s.-]+|[•·\s.-]+$/g, '')
      .trim()
    if (firstGloss && !clauses.includes(firstGloss)) {
      clauses.push(firstGloss)
    }
  }

  const joined = clauses.join(' ').replace(/\s+/g, ' ').trim()
  if (!joined) return ''
  const capitalized = joined.charAt(0).toLocaleUpperCase('tr-TR') + joined.slice(1)
  return verbAtEnd ? `${capitalized} ${verbAtEnd}` : `${capitalized}.`
}

export async function translateArabicText(
  dbs: Databases,
  text: string,
  contextText?: string
): Promise<ArabicPhraseTranslation> {
  const raw = text.trim()
  if (!raw) {
    return {
      original_ar: '',
      translation_tr: '',
      word_by_word: [],
      mufredat_notes: [],
      source: ''
    }
  }

  const arabicWords = raw
    .split(/\s+/)
    .map(cleanArabicToken)
    .filter((w) => /[\u0621-\u064A\u0671]/.test(w))

  let wordByWord: ArabicWordBreakdown[] = []
  const mufredatNotes: { word_ar: string; root: string; title_tr: string; definition_tr: string }[] = []
  const seenMufredat = new Set<string>()

  let mufredatRows: { word_ar: string; root: string; title_tr: string; definition_tr: string }[] = []
  try {
    mufredatRows = dbs.lugat
      .prepare(`SELECT word_ar, root, title_tr, definition_tr FROM mufredat_entries`)
      .all() as { word_ar: string; root: string; title_tr: string; definition_tr: string }[]
  } catch {
    // ignore
  }

  for (const word of arabicWords.slice(0, 35)) {
    const canon = canonicalizeArabic(word)
    const stems = generateArabicStems(canon)
    let matchedMeaning = ''
    let matchedSource = ''

    // First check classical lexicon for exact/stem
    if (CLASSICAL_ARABIC_LEXICON[canon]) {
      matchedMeaning = CLASSICAL_ARABIC_LEXICON[canon].meaning_tr
      matchedSource = CLASSICAL_ARABIC_LEXICON[canon].source
    }

    // Also check searchDictionary for single word when not in hand-curated classical lexicon
    if (!matchedMeaning) {
      const dictMatches = searchDictionary(dbs, word)
      if (dictMatches.length > 0) {
        matchedMeaning = dictMatches[0].meaning_tr
        matchedSource = dictMatches[0].source
      }
    }

    if (!matchedMeaning) {
      for (const s of stems) {
        if (CLASSICAL_ARABIC_LEXICON[s]) {
          matchedMeaning = CLASSICAL_ARABIC_LEXICON[s].meaning_tr
          matchedSource = CLASSICAL_ARABIC_LEXICON[s].source
          break
        }
      }
    }

    if (matchedMeaning) {
      wordByWord.push({
        word_ar: word,
        meaning_tr: matchedMeaning,
        source: matchedSource
      })
    }

    // Check Mufredat for conceptual depth
    for (const stem of stems) {
      if (stem.length < 2) continue
      for (const m of mufredatRows) {
        if (
          !seenMufredat.has(m.word_ar) &&
          (canonicalizeArabic(m.word_ar) === stem || canonicalizeArabic(m.root) === stem)
        ) {
          seenMufredat.add(m.word_ar)
          mufredatNotes.push({
            word_ar: m.word_ar,
            root: m.root,
            title_tr: m.title_tr,
            definition_tr: m.definition_tr
          })
          break
        }
      }
      if (mufredatNotes.length >= 4) break
    }
  }

  // Single word: return rich dictionary/classical meaning immediately
  if (arabicWords.length === 1 && wordByWord.length > 0) {
    return {
      original_ar: raw,
      translation_tr: wordByWord[0].meaning_tr,
      word_by_word: wordByWord,
      mufredat_notes: mufredatNotes,
      source: wordByWord[0].source
    }
  }

  const cacheKey = `${raw}::${contextText ? contextText.slice(0, 120) : ''}`
  const cached = phraseTranslationCache.get(cacheKey)
  if (cached) {
    return {
      original_ar: raw,
      translation_tr: cached.text,
      word_by_word: wordByWord,
      mufredat_notes: mufredatNotes,
      source: cached.source
    }
  }

  // Tier 1: Check Local Parallel Database (Quran meal_entries, Hadith, Book context)
  const localParallel = findLocalParallelTranslation(dbs, raw, contextText, wordByWord)
  if (localParallel?.contextualWords && localParallel.contextualWords.length > 0) {
    wordByWord = localParallel.contextualWords
  }

  // Always return verified local Quran / Hadith / Book parallel translation first when matched!
  if (localParallel) {
    phraseTranslationCache.set(cacheKey, {
      text: localParallel.translation,
      source: localParallel.source
    })
    return {
      original_ar: raw,
      translation_tr: localParallel.translation,
      word_by_word: wordByWord,
      mufredat_notes: mufredatNotes,
      source: localParallel.source
    }
  }

  // Tier 2: Try MyMemory Neural Translation (with Uthmani-to-standard conversion and de parameter)
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 3200)
    const queryText = uthmaniToStandardArabic(raw).slice(0, 450)
    const myMemoryUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(queryText)}&langpair=ar|tr&de=ilmikutuphane_reader@gmail.com`
    const res = await fetch(myMemoryUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0' }
    })
    clearTimeout(timeout)
    if (res.ok) {
      const json = (await res.json()) as {
        responseStatus?: number
        responseData?: { translatedText?: string }
      }
      const rawTr = json?.responseData?.translatedText?.trim() ?? ''
      if (
        rawTr &&
        !rawTr.includes('MYMEMORY WARNING') &&
        !rawTr.includes('QUERY LENGTH LIMIT') &&
        !/^[\u0600-\u06FF\s]+$/.test(rawTr)
      ) {
        const polished = polishIslamicTurkishTranslation(rawTr)
        const srcLabel = 'Akıcı Cümle Meali & Kelime Çözümlemesi'
        phraseTranslationCache.set(cacheKey, { text: polished, source: srcLabel })
        return {
          original_ar: raw,
          translation_tr: polished,
          word_by_word: wordByWord,
          mufredat_notes: mufredatNotes,
          source: srcLabel
        }
      }
    }
  } catch {
    // Continue to next provider
  }

  // Tier 2b: Try Google GTX endpoint if available
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 2500)
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=tr&dt=t&q=${encodeURIComponent(raw.slice(0, 1200))}`
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0' }
    })
    clearTimeout(timeout)
    if (res.ok) {
      const data = (await res.json()) as unknown[]
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const translated = (data[0] as unknown[][])
          .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
          .join('')
          .trim()
        if (translated) {
          const polished = polishIslamicTurkishTranslation(translated)
          const srcLabel = 'Akıcı Cümle Meali & Kelime Çözümlemesi'
          phraseTranslationCache.set(cacheKey, { text: polished, source: srcLabel })
          return {
            original_ar: raw,
            translation_tr: polished,
            word_by_word: wordByWord,
            mufredat_notes: mufredatNotes,
            source: srcLabel
          }
        }
      }
    }
  } catch {
    // Continue to Tier 3
  }

  // Tier 3: Fluent Offline Sentence Synthesis (never uses dots between words)
  const fluentOffline = synthesizeFluentOfflineSentence(wordByWord)
  return {
    original_ar: raw,
    translation_tr: fluentOffline || 'Seçilen ifadenin kelime ve ıstılah tahlili aşağıda listelenmiştir.',
    word_by_word: wordByWord,
    mufredat_notes: mufredatNotes,
    source: 'Yerel Klasik Lügat & Cümle Çözümlemesi'
  }
}

export interface MufredatEntry {
  id: number
  root: string
  word_ar: string
  title_tr: string
  definition_tr: string
  quran_examples: string | null
  category: string
}

export function listMufredatEntries(dbs: Databases): MufredatEntry[] {
  return dbs.lugat
    .prepare('SELECT id, root, word_ar, title_tr, definition_tr, quran_examples, category FROM mufredat_entries ORDER BY id')
    .all() as MufredatEntry[]
}

export function searchMufredat(dbs: Databases, query: string): MufredatEntry[] {
  const q = query.trim()
  if (!q) return listMufredatEntries(dbs)
  return dbs.lugat
    .prepare(
      `SELECT id, root, word_ar, title_tr, definition_tr, quran_examples, category FROM mufredat_entries
       WHERE root LIKE ? OR word_ar LIKE ? OR title_tr LIKE ? OR definition_tr LIKE ?
       ORDER BY id`
    )
    .all(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`) as MufredatEntry[]
}


export interface WirdText {
  id: string
  title: string
  collection: string
  day_of_week: number | null
  ordering: number
  text_ar: string
  meaning_tr?: string | null
  virtue_tr?: string | null
}

export function listWirdTexts(dbs: Databases): WirdText[] {
  return dbs.zikir
    .prepare('SELECT id, title, collection, day_of_week, ordering, text_ar, meaning_tr, virtue_tr FROM wird_texts ORDER BY ordering')
    .all() as WirdText[]
}

export function getWirdForDay(dbs: Databases, dayOfWeek: number): WirdText[] {
  return dbs.zikir
    .prepare(
      'SELECT id, title, collection, day_of_week, ordering, text_ar, meaning_tr, virtue_tr FROM wird_texts WHERE day_of_week = ? ORDER BY ordering'
    )
    .all(dayOfWeek) as WirdText[]
}

export function listWirdsByCollection(dbs: Databases, collection: string): WirdText[] {
  return dbs.zikir
    .prepare(
      'SELECT id, title, collection, day_of_week, ordering, text_ar, meaning_tr, virtue_tr FROM wird_texts WHERE collection = ? ORDER BY ordering'
    )
    .all(collection) as WirdText[]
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
  category?: string | null
  language?: string | null
  mezhep?: string | null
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

export function listBooksWithMeta(dbs: Databases): Book[] {
  return dbs.kitaplar
    .prepare(
      `SELECT b.id, b.title, b.author,
              (SELECT tg.name FROM catalog.source_tags st
               JOIN catalog.tags tg ON tg.id = st.tag_id
               WHERE st.source_id = b.source_id AND tg.group_name = 'tur'
               LIMIT 1) AS category,
              (SELECT s.language FROM catalog.sources s WHERE s.id = b.source_id LIMIT 1) AS language,
              (SELECT tg.name FROM catalog.source_tags st
               JOIN catalog.tags tg ON tg.id = st.tag_id
               WHERE st.source_id = b.source_id AND tg.group_name = 'mezhep'
               LIMIT 1) AS mezhep
       FROM books b ORDER BY b.title`
    )
    .all() as Book[]
}

export function getBookSections(dbs: Databases, bookId: string): BookSection[] {
  return dbs.kitaplar
    .prepare('SELECT id, book_id, parent_id, sort, title, text FROM book_sections WHERE book_id = ? ORDER BY sort')
    .all(bookId) as BookSection[]
}

export function searchBookSections(dbs: Databases, query: string, limit = 30): BookSection[] {
  const matchQuery = toFtsMatchQuery(normalizeArabic(query))
  if (!matchQuery) return []
  return dbs.kitaplar
    .prepare(
      `SELECT bs.id, bs.book_id, bs.parent_id, bs.sort, bs.title, bs.text
       FROM book_sections_fts f
       JOIN book_sections bs ON bs.id = f.section_id
       WHERE f.text_normalized MATCH ? LIMIT ?`
    )
    .all(matchQuery, limit) as BookSection[]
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

const CANONICAL_FIQH_TOPICS: Topic[] = [
  { id: 'taharet', title: 'Tahâret / Abdest ve Gusül' },
  { id: 'namaz', title: 'Namaz (Salât)' },
  { id: 'zekat', title: 'Zekât ve Sadaka' },
  { id: 'oruc', title: 'Oruç (Savm) ve İtikâf' },
  { id: 'hac', title: 'Hac ve Umre' },
  { id: 'nikah', title: 'Nikâh ve Aile Hukuku' },
  { id: 'buyu', title: 'Büyû‘ / Alışveriş ve Muâmelât' },
  { id: 'yemin', title: 'Yeminler, Adaklar ve Kefâret' },
  { id: 'kurban', title: 'Kurban, Akîka ve Zebâih' },
  { id: 'feraiz', title: 'Ferâiz / Miras ve Vasiyet' }
]

const FIQH_TOPIC_KEYWORDS: Record<string, string[]> = {
  taharet: ['طهارة', 'طهاره', 'وضوء', 'غسل', 'تيمم', 'tahâret', 'abdest'],
  namaz: ['صلاة', 'صلاه', 'أذان', 'إمامة', 'وتر', 'جمعة', 'namaz', 'salât'],
  zekat: ['زكاة', 'زكاه', 'صدقة', 'فطر', 'zekât'],
  oruc: ['صوم', 'صيام', 'اعتكاف', 'oruç', 'savm'],
  hac: ['حج', 'عمرة', 'إحرام', 'مناسك', 'hac'],
  nikah: ['نكاح', 'طلاق', 'خلع', 'رضاع', 'عدة', 'نفقة', 'nikâh', 'talâk'],
  buyu: ['بيع', 'بيوع', 'ربا', 'سلم', 'إجارة', 'شركة', 'رهن', 'büyû', 'alışveriş'],
  yemin: ['يمين', 'أيمان', 'نذر', 'كفارة', 'yemin', 'adak'],
  kurban: ['أضحية', 'أضاحي', 'ذبائح', 'عقيقة', 'صيد', 'kurban'],
  feraiz: ['فرائض', 'مواريث', 'وصية', 'وصايا', 'miras', 'ferâiz']
}

export function listTopics(dbs: Databases): Topic[] {
  const rows = dbs.kitaplar.prepare('SELECT id, title FROM topics ORDER BY rowid').all() as Topic[]
  // Only auto-merge all 10 canonical topics when running against the full library database (rows.length >= 5)
  if (rows.length >= 5) {
    const map = new Map<string, Topic>(rows.map((r) => [r.id, r]))
    for (const topic of CANONICAL_FIQH_TOPICS) {
      if (!map.has(topic.id)) {
        map.set(topic.id, topic)
      }
    }
    return Array.from(map.values())
  }
  return rows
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

  const linkedResults: TopicMatch[] = bookRows.map((row) => ({
    ...row,
    sections: dbs.kitaplar
      .prepare(
        `SELECT bs.id, bs.book_id, bs.parent_id, bs.sort, bs.title, bs.text FROM topic_links tl
         JOIN book_sections bs ON bs.id = tl.book_section_id
         WHERE tl.topic_id = ? AND bs.book_id = ? ORDER BY bs.sort`
      )
      .all(topicId, row.book_id) as BookSection[]
  }))

  // If the full classical fiqh library is present and some madhhab books aren't linked via topic_links for this topic, supplement by section title keywords
  const keywords = FIQH_TOPIC_KEYWORDS[topicId]
  const totalBooksCount = (dbs.kitaplar.prepare('SELECT COUNT(*) AS c FROM books').get() as { c: number })?.c ?? 0
  if (keywords && totalBooksCount >= 8) {
    const existingBooks = new Set(linkedResults.map((r) => r.book_id))
    const fiqhBooks = dbs.kitaplar
      .prepare(
        `SELECT b.id AS book_id, b.title AS book_title,
                (SELECT tg.name FROM catalog.source_tags st
                 JOIN catalog.tags tg ON tg.id = st.tag_id
                 WHERE st.source_id = b.source_id AND tg.group_name = 'mezhep'
                 LIMIT 1) AS mezhep
         FROM books b
         WHERE b.id IN ('mukhtasar-al-quduri', 'al-hidaya-marghinani', 'nur-al-idah', 'mukhtasar-al-muzani', 'mukhtasar-khalil', 'mukhtasar-al-khiraqi')
         ORDER BY b.title`
      )
      .all() as { book_id: string; book_title: string; mezhep: string | null }[]

    for (const fb of fiqhBooks) {
      if (existingBooks.has(fb.book_id)) continue
      const allSecs = dbs.kitaplar
        .prepare('SELECT id, book_id, parent_id, sort, title, text FROM book_sections WHERE book_id = ? ORDER BY sort')
        .all(fb.book_id) as BookSection[]
      const matchedSecs = allSecs
        .filter((s) => keywords.some((kw) => s.title.toLowerCase().includes(kw) || s.text.slice(0, 300).toLowerCase().includes(kw)))
        .slice(0, 4)
      if (matchedSecs.length > 0) {
        linkedResults.push({
          book_id: fb.book_id,
          book_title: fb.book_title,
          mezhep: fb.mezhep,
          sections: matchedSecs
        })
      }
    }
  }

  return linkedResults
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

export function searchPersonalBooks(dbs: Databases, query: string, limit = 50): PersonalBook[] {
  const clean = query.trim().toLocaleLowerCase('tr-TR')
  if (!clean) return []
  const pattern = `%${clean}%`
  try {
    return dbs.user
      .prepare(
        `SELECT id, title, file_path, kind, shelf, added_at
         FROM personal_books
         WHERE lower(title) LIKE ? OR lower(coalesce(shelf, '')) LIKE ? OR lower(file_path) LIKE ?
         ORDER BY added_at DESC
         LIMIT ?`
      )
      .all(pattern, pattern, pattern, limit) as PersonalBook[]
  } catch {
    return []
  }
}

export interface GlobalSearchResults {
  ayahs: Ayah[]
  tafsirs: TafsirSearchResult[]
  hadiths: Hadith[]
  bookSections: BookSection[]
  personalBooks: PersonalBook[]
  /** Bölüm başına GERÇEK eşleşme sayısı (listeler kırpılmış olabilir). */
  totals: GlobalSearchTotals
}

export interface GlobalSearchTotals {
  ayahs: number
  tafsirs: number
  hadiths: number
  bookSections: number
  personalBooks: number
}

export const GLOBAL_SEARCH_PAGE_SIZE = 25

export const EMPTY_GLOBAL_SEARCH: GlobalSearchResults = {
  ayahs: [],
  tafsirs: [],
  hadiths: [],
  bookSections: [],
  personalBooks: [],
  totals: { ayahs: 0, tafsirs: 0, hadiths: 0, bookSections: 0, personalBooks: 0 }
}

function countFtsMatches(db: Database.Database, table: string, matchQuery: string): number {
  const row = db.prepare(`SELECT count(*) AS total FROM ${table} WHERE text_normalized MATCH ?`).get(matchQuery) as
    | { total: number }
    | undefined
  return row?.total ?? 0
}

function countHadithMatches(db: Database.Database, matchQuery: string): number {
  const row = db
    .prepare(
      `WITH matches AS (
         SELECT book_id, hadith_number FROM hadiths_fts WHERE text_normalized MATCH ?
         UNION ALL
         SELECT book_id, hadith_number FROM hadiths_tr_fts WHERE text_tr MATCH ?
       )
       SELECT count(*) AS total FROM (SELECT DISTINCT book_id, hadith_number FROM matches)`
    )
    .get(matchQuery, matchQuery) as { total: number } | undefined
  return row?.total ?? 0
}

export function globalSearch(
  dbs: Databases,
  query: string,
  limit = GLOBAL_SEARCH_PAGE_SIZE
): GlobalSearchResults {
  const matchQuery = toFtsMatchQuery(normalizeArabic(query))
  const cleanQ = query.trim().toLocaleLowerCase('tr-TR')
  const pageSize = Number.isInteger(limit) && limit > 0 ? Math.min(limit, 1000) : GLOBAL_SEARCH_PAGE_SIZE
  const personalList = cleanQ ? searchPersonalBooks(dbs, query, pageSize) : []

  if (!matchQuery) {
    if (personalList.length > 0) {
      return {
        ...EMPTY_GLOBAL_SEARCH,
        personalBooks: personalList,
        totals: { ...EMPTY_GLOBAL_SEARCH.totals, personalBooks: personalList.length }
      }
    }
    return EMPTY_GLOBAL_SEARCH
  }

  const personalPattern = `%${cleanQ}%`
  let personalTotal = personalList.length
  try {
    const personalCountRow = dbs.user
      .prepare(
        `SELECT count(*) AS total FROM personal_books
         WHERE lower(title) LIKE ? OR lower(coalesce(shelf, '')) LIKE ? OR lower(file_path) LIKE ?`
      )
      .get(personalPattern, personalPattern, personalPattern) as { total: number } | undefined
    if (personalCountRow) personalTotal = personalCountRow.total
  } catch {
    personalTotal = personalList.length
  }

  return {
    ayahs: searchAyahs(dbs, query, pageSize),
    tafsirs: searchTafsirs(dbs, query, pageSize),
    hadiths: searchHadiths(dbs, query, undefined, pageSize),
    bookSections: searchBookSections(dbs, query, pageSize),
    personalBooks: personalList,
    totals: {
      ayahs: countFtsMatches(dbs.quran, 'ayahs_fts', matchQuery),
      tafsirs: countFtsMatches(dbs.tefsir, 'tafsir_entries_fts', matchQuery),
      hadiths: countHadithMatches(dbs.hadis, matchQuery),
      bookSections: countFtsMatches(dbs.kitaplar, 'book_sections_fts', matchQuery),
      personalBooks: personalTotal
    }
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

export interface Highlight {
  id: number
  target_type: string
  target_id: string
  color: string
  text_snippet: string | null
  created_at: string
}

export function listHighlights(dbs: Databases, targetType?: string, targetId?: string): Highlight[] {
  if (targetType && targetId) {
    return dbs.user
      .prepare('SELECT id, target_type, target_id, color, text_snippet, created_at FROM highlights WHERE target_type = ? AND target_id = ? ORDER BY id')
      .all(targetType, targetId) as Highlight[]
  }
  return dbs.user
    .prepare('SELECT id, target_type, target_id, color, text_snippet, created_at FROM highlights ORDER BY id DESC')
    .all() as Highlight[]
}

export function addHighlight(dbs: Databases, targetType: string, targetId: string, color: string, textSnippet?: string): Highlight {
  const createdAt = new Date().toISOString()
  const info = dbs.user
    .prepare('INSERT INTO highlights (target_type, target_id, color, text_snippet, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(targetType, targetId, color, textSnippet ?? null, createdAt)
  return { id: Number(info.lastInsertRowid), target_type: targetType, target_id: targetId, color, text_snippet: textSnippet ?? null, created_at: createdAt }
}

export function removeHighlight(dbs: Databases, id: number): void {
  dbs.user.prepare('DELETE FROM highlights WHERE id = ?').run(id)
}

export interface HatimJuz {
  juz_number: number
  is_completed: boolean
  completed_at: string | null
}

export function getHatimTracker(dbs: Databases): HatimJuz[] {
  const rows = dbs.user
    .prepare('SELECT juz_number, is_completed, completed_at FROM hatim_tracker ORDER BY juz_number')
    .all() as { juz_number: number; is_completed: number; completed_at: string | null }[]

  const result: HatimJuz[] = []
  for (let i = 1; i <= 30; i++) {
    const found = rows.find((r) => r.juz_number === i)
    result.push({
      juz_number: i,
      is_completed: found ? Boolean(found.is_completed) : false,
      completed_at: found?.completed_at ?? null
    })
  }
  return result
}

export function setHatimJuz(dbs: Databases, juzNumber: number, isCompleted: boolean): void {
  const completedAt = isCompleted ? new Date().toISOString() : null
  dbs.user
    .prepare(
      `INSERT INTO hatim_tracker (juz_number, is_completed, completed_at) VALUES (?, ?, ?)
       ON CONFLICT(juz_number) DO UPDATE SET is_completed = excluded.is_completed, completed_at = excluded.completed_at`
    )
    .run(juzNumber, isCompleted ? 1 : 0, completedAt)
}

/** Bir gündeki tüm zikir sayaçlarını (wird_id -> count) döndürür. */
export function getWirdCounters(dbs: Databases, date: string): Record<string, number> {
  const rows = dbs.user
    .prepare('SELECT wird_id, count FROM wird_counters WHERE date = ?')
    .all(date) as { wird_id: string; count: number }[]
  const out: Record<string, number> = {}
  for (const row of rows) out[row.wird_id] = row.count
  return out
}

/** Belirli bir gün/vird için sayacı (yeniden) yazar. Negatif değerler 0'a çekilir. */
export function setWirdCounter(dbs: Databases, date: string, wirdId: string, count: number): void {
  const safe = Math.max(0, Math.trunc(Number.isFinite(count) ? count : 0))
  dbs.user
    .prepare(
      `INSERT INTO wird_counters (date, wird_id, count) VALUES (?, ?, ?)
       ON CONFLICT(date, wird_id) DO UPDATE SET count = excluded.count`
    )
    .run(date, wirdId, safe)
}

// ============================================================================
// SÛRENİ BUL — DERİN SÛRE ÇALIŞMA MERKEZİ SORGULARI
// ============================================================================

export type HadithAuthenticityTier = 'sahih' | 'hasan' | 'daif' | 'ungraded'

export interface SurahHadithItem {
  book_id: string
  book_title: string
  hadith_number: number
  section_name: string | null
  text_ar: string
  text_tr: string | null
  translation_source: string | null
  tier: HadithAuthenticityTier
  grade_label: string
  ayah_ref: number | null
  relationship_type: string | null
  note_tr: string | null
  also_in: string[]
}

export interface SurahHadithBundle {
  surah: number
  authentic: SurahHadithItem[]
  weak: SurahHadithItem[]
  total_raw: number
  deduplicated_count: number
}

export interface SurahAyahWordMorph {
  ayah: number
  position: number
  text_ar: string
  meaning_tr: string | null
  root: string | null
  lemma: string | null
  pos: string | null
  features: string | null
}

export interface SurahRareWord {
  word_ar: string
  root: string
  lemma: string | null
  meaning_tr: string | null
  pos: string | null
  features: string | null
  quran_freq: number
  surah_freq: number
  ayahs: number[]
  mufredat_tr: string | null
}

export interface SurahRootStat {
  root: string
  surah_freq: number
  quran_freq: number
  sample_words: string[]
  ayahs: number[]
}

export interface SurahLexiconBundle {
  surah: number
  rare_words: SurahRareWord[]
  top_roots: SurahRootStat[]
  ayah_words: SurahAyahWordMorph[]
}

export interface SurahBookMention {
  source_kind: 'book' | 'zikir'
  book_id: string
  section_id: number
  book_title: string
  author: string | null
  category: string
  title: string
  snippet: string
}

const HADITH_BOOK_AUTHORITY: Record<string, number> = {
  bukhari: 100,
  muslim: 95,
  tirmidhi: 80,
  abudawud: 78,
  nasai: 76,
  ibnmajah: 72,
  malik: 70,
  'musnad-ahmad': 65,
  'sunan-al-darimi': 60,
  'riyad-al-salihin': 55,
  'mishkat-al-masabih': 50
}

function classifyHadithTier(bookId: string, grades: string[]): { tier: HadithAuthenticityTier; label: string } {
  const joined = grades.join(' | ').toLowerCase()
  if (bookId === 'bukhari' || bookId === 'muslim') {
    return { tier: 'sahih', label: grades[0] || 'Sahîh (Sahîhayn)' }
  }
  if (/daif|weak|mawdu|munkar|batil|zayıf|mevzû/.test(joined)) {
    return { tier: 'daif', label: grades[0] || 'Zayıf' }
  }
  if (/sahih|agreed upon/.test(joined)) {
    return { tier: 'sahih', label: grades[0] || 'Sahîh' }
  }
  if (/hasan|good/.test(joined)) {
    return { tier: 'hasan', label: grades[0] || 'Hasen' }
  }
  return { tier: 'ungraded', label: grades[0] || 'Sıhhat kaydı yok' }
}

function hadithShingles(textAr: string): Set<string> {
  const words = normalizeArabic(textAr)
    .split(/\s+/)
    .filter((w) => w.length >= 2)
  const out = new Set<string>()
  if (words.length < 4) {
    if (words.length >= 2) out.add(words.join(' '))
    return out
  }
  for (let i = 0; i <= words.length - 4; i++) {
    out.add(words.slice(i, i + 4).join(' '))
  }
  return out
}

function turkishAsciiFold(text: string): string {
  return text
    .replace(/[âÂ]/g, 'a')
    .replace(/[îÎ]/g, 'i')
    .replace(/[ûÛ]/g, 'u')
    .replace(/['’`]/g, '')
    .trim()
}

const SURAH_ARABIC_ALIASES: Record<number, string[]> = {
  1: ['فاتحه الكتاب', 'ام القران', 'ام الكتاب', 'السبع المثاني'],
  67: ['تبارك الذي بيده الملك'],
  109: ['قل يا ايها الكافرون'],
  112: ['قل هو الله احد'],
  113: ['قل اعوذ برب الفلق'],
  114: ['قل اعوذ برب الناس']
}

function cleanSurahArabicName(nameAr: string): string {
  return normalizeArabic(
    nameAr
      .replace(/\u0671/g, 'ا')
      .replace(/[\u06D6-\u06ED]/g, '')
  )
    .replace(/^سوره\s+/, '')
    .trim()
}

function escapeFtsPhrase(phrase: string): string {
  return `"${phrase.replace(/"/g, ' ').replace(/\s+/g, ' ').trim()}"`
}

export function getSurahHadiths(dbs: Databases, surah: number): SurahHadithBundle {
  const surahRow = dbs.quran
    .prepare('SELECT number, name_ar, name_tr FROM surahs WHERE number = ?')
    .get(surah) as { number: number; name_ar: string; name_tr: string } | undefined

  if (!surahRow) {
    return { surah, authentic: [], weak: [], total_raw: 0, deduplicated_count: 0 }
  }

  type RawCandidate = {
    book_id: string
    book_title: string
    hadith_number: number
    section_name: string | null
    text_ar: string
    text_tr: string | null
    translation_source: string | null
    ayah_ref: number | null
    relationship_type: string | null
    note_tr: string | null
  }

  const byKey = new Map<string, RawCandidate>()
  const addRow = (row: RawCandidate): void => {
    const key = `${row.book_id}:${row.hadith_number}`
    const existing = byKey.get(key)
    if (!existing) {
      byKey.set(key, row)
    } else if (row.ayah_ref !== null && existing.ayah_ref === null) {
      byKey.set(key, { ...existing, ayah_ref: row.ayah_ref, relationship_type: row.relationship_type, note_tr: row.note_tr })
    }
  }

  // 1. Direct ayah_hadith_links for this surah (curated, highest precision)
  try {
    const linked = dbs.hadis
      .prepare(
        `SELECT l.book_id, b.title AS book_title, l.hadith_number,
                COALESCE(hs.name_tr, hs.name) AS section_name,
                h.text_ar, h.text_tr, h.translation_source,
                l.ayah AS ayah_ref, l.relationship_type, l.note_tr
         FROM ayah_hadith_links l
         JOIN hadiths h ON h.book_id = l.book_id AND h.hadith_number = l.hadith_number
         LEFT JOIN hadith_books b ON b.id = l.book_id
         LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number
         WHERE l.surah = ?
         ORDER BY l.ayah, l.book_id`
      )
      .all(surah) as RawCandidate[]
    for (const r of linked) addRow(r)
  } catch {
    // ignore if table absent
  }

  // 2. Strict Arabic phrase FTS: ONLY match explicit "سوره <name>" phrases or authentic Prophetic surah titles.
  // Never search the bare surah word alone (e.g. "النساء", "البقرة", "الحج", "النور") which causes unrelated matches.
  const normAr = cleanSurahArabicName(surahRow.name_ar)
  const arPhrases = new Set<string>()
  if (normAr.length >= 2) {
    arPhrases.add(`سوره ${normAr}`)
    if (normAr.startsWith('ال') && normAr.length >= 5) {
      arPhrases.add(`سوره ${normAr.slice(2)}`)
    }
  }
  for (const alias of SURAH_ARABIC_ALIASES[surah] ?? []) {
    arPhrases.add(alias)
  }
  if (arPhrases.size > 0) {
    const ftsAr = Array.from(arPhrases).map(escapeFtsPhrase).join(' OR ')
    try {
      const arMatches = dbs.hadis
        .prepare(
          `SELECT h.book_id, b.title AS book_title, h.hadith_number,
                  COALESCE(hs.name_tr, hs.name) AS section_name,
                  h.text_ar, h.text_tr, h.translation_source,
                  NULL AS ayah_ref, NULL AS relationship_type, NULL AS note_tr
           FROM hadiths_fts f
           JOIN hadiths h ON h.book_id = f.book_id AND h.hadith_number = f.hadith_number
           LEFT JOIN hadith_books b ON b.id = h.book_id
           LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number
           WHERE f.text_normalized MATCH ?
           LIMIT 120`
        )
        .all(ftsAr) as RawCandidate[]
      for (const r of arMatches) addRow(r)
    } catch {
      // ignore FTS error
    }
  }

  // 3. Strict Turkish phrase FTS: ONLY match "<surah> suresi/sûresi/..." phrases, never the bare word alone.
  const trVariants = Array.from(
    new Set([surahRow.name_tr.trim(), turkishAsciiFold(surahRow.name_tr)].filter((v) => v.length >= 2))
  )
  const trSuffixes = ['suresi', 'sûresi', 'suresini', 'sûresini', 'suresinde', 'sûresinde', 'suresinin', 'sûresinin']
  const trPhrases: string[] = []
  for (const variant of trVariants) {
    for (const suf of trSuffixes) {
      trPhrases.push(escapeFtsPhrase(`${variant} ${suf}`))
    }
  }
  if (trPhrases.length > 0) {
    try {
      const trMatches = dbs.hadis
        .prepare(
          `SELECT h.book_id, b.title AS book_title, h.hadith_number,
                  COALESCE(hs.name_tr, hs.name) AS section_name,
                  h.text_ar, h.text_tr, h.translation_source,
                  NULL AS ayah_ref, NULL AS relationship_type, NULL AS note_tr
           FROM hadiths_tr_fts f
           JOIN hadiths h ON h.book_id = f.book_id AND h.hadith_number = f.hadith_number
           LEFT JOIN hadith_books b ON b.id = h.book_id
           LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number
           WHERE f.text_tr MATCH ?
           LIMIT 100`
        )
        .all(trPhrases.join(' OR ')) as RawCandidate[]
      for (const r of trMatches) addRow(r)
    } catch {
      // ignore FTS error
    }
  }

  const rawList = Array.from(byKey.values())
  const totalRaw = rawList.length
  if (totalRaw === 0) {
    return { surah, authentic: [], weak: [], total_raw: 0, deduplicated_count: 0 }
  }

  // Load grades & takhrij cluster IDs for all candidates
  const gradeStmt = dbs.hadis.prepare('SELECT grade FROM hadith_grades WHERE book_id = ? AND hadith_number = ?')
  const clusterStmt = dbs.hadis.prepare('SELECT cluster_id FROM hadith_takhrij WHERE book_id = ? AND hadith_number = ? LIMIT 1')

  const enriched = rawList.map((r) => {
    const grades = (gradeStmt.all(r.book_id, r.hadith_number) as { grade: string }[]).map((g) => g.grade)
    const clusterRow = clusterStmt.get(r.book_id, r.hadith_number) as { cluster_id: string } | undefined
    const { tier, label } = classifyHadithTier(r.book_id, grades)
    const authority =
      (HADITH_BOOK_AUTHORITY[r.book_id] ?? 30) +
      (r.ayah_ref !== null ? 25 : 0) +
      (r.text_tr ? 10 : 0) +
      (tier === 'sahih' ? 20 : tier === 'hasan' ? 10 : 0)
    return {
      ...r,
      tier,
      grade_label: label,
      cluster_id: clusterRow?.cluster_id ?? null,
      authority,
      shingles: hadithShingles(r.text_ar)
    }
  })

  // Sort by highest authority first so the canonical copy is always Bukhari / Muslim / highest-grade
  enriched.sort((a, b) => b.authority - a.authority)

  const kept: (SurahHadithItem & { cluster_id: string | null; shingles: Set<string> })[] = []
  let deduplicatedCount = 0

  for (const item of enriched) {
    let duplicateOf: (typeof kept)[number] | null = null
    for (const existing of kept) {
      if (item.cluster_id && existing.cluster_id && item.cluster_id === existing.cluster_id) {
        duplicateOf = existing
        break
      }
      if (item.shingles.size >= 4 && existing.shingles.size >= 4) {
        let overlap = 0
        const smaller = item.shingles.size <= existing.shingles.size ? item.shingles : existing.shingles
        const larger = smaller === item.shingles ? existing.shingles : item.shingles
        for (const sh of smaller) {
          if (larger.has(sh)) overlap++
        }
        if (overlap / smaller.size >= 0.52) {
          duplicateOf = existing
          break
        }
      }
    }

    if (duplicateOf) {
      deduplicatedCount++
      const refLabel = `${item.book_title || item.book_id} #${item.hadith_number}`
      if (!duplicateOf.also_in.includes(refLabel)) {
        duplicateOf.also_in.push(refLabel)
      }
      if (!duplicateOf.text_tr && item.text_tr) {
        duplicateOf.text_tr = item.text_tr
        duplicateOf.translation_source = item.translation_source
      }
      if (duplicateOf.ayah_ref === null && item.ayah_ref !== null) {
        duplicateOf.ayah_ref = item.ayah_ref
        duplicateOf.relationship_type = item.relationship_type
        duplicateOf.note_tr = item.note_tr
      }
    } else {
      kept.push({
        book_id: item.book_id,
        book_title: item.book_title || item.book_id,
        hadith_number: item.hadith_number,
        section_name: item.section_name,
        text_ar: item.text_ar,
        text_tr: item.text_tr,
        translation_source: item.translation_source,
        tier: item.tier,
        grade_label: item.grade_label,
        ayah_ref: item.ayah_ref,
        relationship_type: item.relationship_type,
        note_tr: item.note_tr,
        also_in: [],
        cluster_id: item.cluster_id,
        shingles: item.shingles
      })
    }
  }

  const stripInternal = ({ cluster_id: _c, shingles: _s, ...rest }: (typeof kept)[number]): SurahHadithItem => rest
  const authentic = kept.filter((k) => k.tier === 'sahih' || k.tier === 'hasan').map(stripInternal)
  const weak = kept.filter((k) => k.tier === 'daif' || k.tier === 'ungraded').map(stripInternal)

  return {
    surah,
    authentic,
    weak,
    total_raw: totalRaw,
    deduplicated_count: deduplicatedCount
  }
}

let cachedQuranRootFreqs: Map<string, number> | null = null

function getQuranRootFreqs(lugatDb: Database.Database): Map<string, number> {
  if (cachedQuranRootFreqs) return cachedQuranRootFreqs
  const map = new Map<string, number>()
  try {
    const rows = lugatDb
      .prepare('SELECT root, COUNT(*) AS cnt FROM word_morphology WHERE root IS NOT NULL GROUP BY root')
      .all() as { root: string; cnt: number }[]
    for (const r of rows) map.set(r.root, r.cnt)
  } catch {
    // ignore
  }
  cachedQuranRootFreqs = map
  return map
}

export function getSurahLexiconAndGrammar(dbs: Databases, surah: number): SurahLexiconBundle {
  const rootFreqs = getQuranRootFreqs(dbs.lugat)

  const morphRows = dbs.lugat
    .prepare(
      `SELECT ayah, word_position, segment_position, text_ar, pos, root, lemma, features
       FROM word_morphology
       WHERE surah = ?
       ORDER BY ayah, word_position, segment_position`
    )
    .all(surah) as {
    ayah: number
    word_position: number
    segment_position: number
    text_ar: string
    pos: string | null
    root: string | null
    lemma: string | null
    features: string | null
  }[]

  const trRows = dbs.lugat
    .prepare(
      `SELECT ayah, word_position, text_ar, meaning_tr
       FROM word_translations_tr
       WHERE surah = ?
       ORDER BY ayah, word_position`
    )
    .all(surah) as { ayah: number; word_position: number; text_ar: string; meaning_tr: string | null }[]

  const trMap = new Map<string, { text_ar: string; meaning_tr: string | null }>()
  for (const r of trRows) {
    trMap.set(`${r.ayah}:${r.word_position}`, { text_ar: r.text_ar, meaning_tr: r.meaning_tr })
  }

  // Load mufredat definitions indexed by root
  const mufredatMap = new Map<string, string>()
  try {
    const mRows = dbs.lugat
      .prepare('SELECT root, definition_tr FROM mufredat_entries')
      .all() as { root: string; definition_tr: string }[]
    for (const m of mRows) {
      if (m.root) mufredatMap.set(m.root.replace(/\s+/g, ''), m.definition_tr)
    }
  } catch {
    // ignore
  }

  // Group morphology segments into per-word records (prefer stem segment with root)
  const wordMap = new Map<string, SurahAyahWordMorph>()
  for (const seg of morphRows) {
    const key = `${seg.ayah}:${seg.word_position}`
    const tr = trMap.get(key)
    const existing = wordMap.get(key)
    if (!existing) {
      wordMap.set(key, {
        ayah: seg.ayah,
        position: seg.word_position,
        text_ar: tr?.text_ar || seg.text_ar,
        meaning_tr: tr?.meaning_tr ?? null,
        root: seg.root,
        lemma: seg.lemma,
        pos: seg.pos,
        features: seg.features
      })
    } else if (!existing.root && seg.root) {
      existing.root = seg.root
      existing.lemma = seg.lemma
      existing.pos = seg.pos
      existing.features = seg.features
    }
  }

  const ayahWords = Array.from(wordMap.values()).sort((a, b) => a.ayah - b.ayah || a.position - b.position)

  // Compute root stats & rare words
  const rootGroups = new Map<
    string,
    {
      root: string
      surah_freq: number
      quran_freq: number
      sample_words: Set<string>
      ayahs: Set<number>
      firstWord: SurahAyahWordMorph
    }
  >()

  for (const w of ayahWords) {
    if (!w.root) continue
    const cleanRoot = w.root.trim()
    if (!cleanRoot) continue
    const qFreq = rootFreqs.get(cleanRoot) ?? 1
    let grp = rootGroups.get(cleanRoot)
    if (!grp) {
      grp = {
        root: cleanRoot,
        surah_freq: 0,
        quran_freq: qFreq,
        sample_words: new Set(),
        ayahs: new Set(),
        firstWord: w
      }
      rootGroups.set(cleanRoot, grp)
    }
    grp.surah_freq++
    grp.sample_words.add(w.text_ar)
    grp.ayahs.add(w.ayah)
  }

  const rareWords: SurahRareWord[] = Array.from(rootGroups.values())
    .filter((g) => g.quran_freq <= 12)
    .sort((a, b) => a.quran_freq - b.quran_freq || a.firstWord.ayah - b.firstWord.ayah)
    .slice(0, 60)
    .map((g) => ({
      word_ar: g.firstWord.text_ar,
      root: g.root,
      lemma: g.firstWord.lemma,
      meaning_tr: g.firstWord.meaning_tr,
      pos: g.firstWord.pos,
      features: g.firstWord.features,
      quran_freq: g.quran_freq,
      surah_freq: g.surah_freq,
      ayahs: Array.from(g.ayahs).sort((x, y) => x - y),
      mufredat_tr: mufredatMap.get(g.root.replace(/\s+/g, '')) ?? null
    }))

  const topRoots: SurahRootStat[] = Array.from(rootGroups.values())
    .sort((a, b) => b.surah_freq - a.surah_freq || a.quran_freq - b.quran_freq)
    .slice(0, 20)
    .map((g) => ({
      root: g.root,
      surah_freq: g.surah_freq,
      quran_freq: g.quran_freq,
      sample_words: Array.from(g.sample_words).slice(0, 4),
      ayahs: Array.from(g.ayahs).sort((x, y) => x - y)
    }))

  return {
    surah,
    rare_words: rareWords,
    top_roots: topRoots,
    ayah_words: ayahWords
  }
}

export function getSurahBookMentions(dbs: Databases, surah: number): SurahBookMention[] {
  const surahRow = dbs.quran
    .prepare('SELECT number, name_ar, name_tr FROM surahs WHERE number = ?')
    .get(surah) as { number: number; name_ar: string; name_tr: string } | undefined
  if (!surahRow) return []

  const results: SurahBookMention[] = []
  const seen = new Set<string>()
  const normAr = normalizeArabic(surahRow.name_ar).replace(/^سوره\s+/, '').trim()

  const categorize = (bookId: string, cat?: string | null): string => {
    if (bookId.includes('adhkar')) return 'Evrâd & Dua'
    if (bookId.includes('mufredat') || bookId.includes('sihah') || bookId.includes('mukhtar')) return 'Lügat & Sözlük'
    if (cat) return cat
    if (/quduri|nur-al-idah|multaqa|ikhtiyar|hidaya|mabsut|binaya|jami-al-saghir/.test(bookId)) return 'Hanefî Fıkhı'
    if (/sira|sirat|fusul|shamail/.test(bookId)) return 'Siyer & Şemâil'
    if (/mecelle|usul|manar/.test(bookId)) return 'Fıkıh Usûlü'
    return 'Klasik Eserler'
  }

  // 1. Classical books FTS search (Arabic surah name)
  if (normAr.length >= 3) {
    const ftsQ = toFtsMatchQuery(normAr)
    if (ftsQ) {
      try {
        const rows = dbs.kitaplar
          .prepare(
            `SELECT bs.id AS section_id, bs.book_id, b.title AS book_title, b.author,
                    bs.title, substr(bs.text, 1, 360) AS snippet
             FROM book_sections_fts f
             JOIN book_sections bs ON bs.id = f.rowid
             JOIN books b ON b.id = bs.book_id
             WHERE f.text_normalized MATCH ?
             LIMIT 48`
          )
          .all(ftsQ) as {
          section_id: number
          book_id: string
          book_title: string
          author: string | null
          title: string
          snippet: string
        }[]
        for (const r of rows) {
          const key = `book:${r.book_id}:${r.section_id}`
          if (seen.has(key)) continue
          seen.add(key)
          results.push({
            source_kind: 'book',
            book_id: r.book_id,
            section_id: r.section_id,
            book_title: r.book_title,
            author: r.author,
            category: categorize(r.book_id, null),
            title: r.title || '(Başlıksız bölüm)',
            snippet: r.snippet.trim()
          })
        }
      } catch {
        // ignore FTS error
      }
    }
  }

  // 2. Zikir / Wird texts mentioning this surah
  try {
    const patternTr = `%${surahRow.name_tr}%`
    const patternAr = `%${normAr}%`
    const wirds = dbs.zikir
      .prepare(
        `SELECT id, title, collection, text_ar, meaning_tr, virtue_tr
         FROM wird_texts
         WHERE title LIKE ? OR meaning_tr LIKE ? OR virtue_tr LIKE ? OR text_ar LIKE ?
         LIMIT 12`
      )
      .all(patternTr, patternTr, patternTr, patternAr) as {
      id: string
      title: string
      collection: string | null
      text_ar: string
      meaning_tr: string | null
      virtue_tr: string | null
    }[]
    for (const w of wirds) {
      results.push({
        source_kind: 'zikir',
        book_id: w.id,
        section_id: 0,
        book_title: w.collection === 'dalail-khayrat' ? "Delâilü'l-Hayrât" : w.collection === 'hisnul-muslim' ? "Hısnü'l-Müslim" : 'Zikir & Evrâd',
        author: null,
        category: 'Evrâd & Dua',
        title: w.title,
        snippet: (w.virtue_tr || w.meaning_tr || w.text_ar).slice(0, 320)
      })
    }
  } catch {
    // ignore
  }

  return results
}

export interface SahabeBookMatch {
  book_id: string
  book_title: string
  author: string | null
  section_id: number
  section_title: string
  snippet: string
}

export interface SahabeTafsirMatch {
  source_id: string
  source_title: string
  surah: number
  ayah: number
  snippet: string
}

export interface SahabeLibraryDossier {
  hadiths: Hadith[]
  hadithTotal: number
  bookSections: SahabeBookMatch[]
  bookTotal: number
  tafsirs: SahabeTafsirMatch[]
  tafsirTotal: number
  asbab: AsbabAlNuzulEntry[]
}

export function getSahabeLibraryDossier(
  dbs: Databases,
  termsTr: string[],
  termsAr: string[]
): SahabeLibraryDossier {
  const cleanTr = termsTr.map((t) => t.trim()).filter((t) => t.length >= 3).slice(0, 4)
  const cleanAr = termsAr.map((t) => t.trim()).filter((t) => t.length >= 3).slice(0, 3)

  const hadiths: Hadith[] = []
  let hadithTotal = 0
  const bookSections: SahabeBookMatch[] = []
  let bookTotal = 0
  const tafsirs: SahabeTafsirMatch[] = []
  let tafsirTotal = 0
  const asbab: AsbabAlNuzulEntry[] = []

  // 1. Hadisler (hadis.db) — önce Türkçe metinlerde, ayrıca toplam sayı
  try {
    const clauses: string[] = []
    const params: string[] = []
    for (const t of cleanTr) {
      clauses.push('h.text_tr LIKE ?')
      params.push(`%${t}%`)
    }
    for (const a of cleanAr) {
      clauses.push('h.text_ar LIKE ?')
      params.push(`%${a}%`)
    }
    if (clauses.length > 0) {
      const where = clauses.join(' OR ')
      const cntRow = dbs.hadis
        .prepare(`SELECT COUNT(*) AS c FROM hadiths h WHERE ${where}`)
        .get(...params) as { c: number } | undefined
      hadithTotal = Number(cntRow?.c ?? 0)

      const rows = dbs.hadis
        .prepare(
          `SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr,
                  h.translation_source, h.translation_kind, h.reference_book, h.reference_hadith,
                  b.title AS book_title, COALESCE(hs.name_tr, hs.name) AS section_name
           FROM hadiths h
           LEFT JOIN hadith_books b ON b.id = h.book_id
           LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number
           WHERE ${where}
           ORDER BY CASE WHEN h.text_tr IS NOT NULL AND length(h.text_tr) > 25 THEN 0 ELSE 1 END,
                    CASE WHEN h.book_id IN ('bukhari', 'muslim') THEN 0 ELSE 1 END,
                    h.hadith_number
           LIMIT 24`
        )
        .all(...params) as Omit<Hadith, 'grades'>[]
      for (const r of rows) {
        hadiths.push({ ...r, grades: [] })
      }
    }
  } catch {
    // ignore hadis error
  }

  // 2. Siyer & Fıkıh & Klasik Kitaplar (kitaplar.db) — FTS5 hızlı arama
  try {
    const seenSec = new Set<string>()
    const ftsQueries: string[] = []
    for (const a of cleanAr) {
      const q = toFtsMatchQuery(normalizeArabic(a))
      if (q) ftsQueries.push(q)
    }
    for (const t of cleanTr.slice(0, 2)) {
      const q = toFtsMatchQuery(t)
      if (q) ftsQueries.push(q)
    }
    for (const fq of ftsQueries) {
      try {
        if (bookTotal === 0) {
          const cnt = dbs.kitaplar
            .prepare('SELECT COUNT(*) AS c FROM book_sections_fts WHERE book_sections_fts MATCH ?')
            .get(fq) as { c: number } | undefined
          bookTotal = Number(cnt?.c ?? 0)
        }
        const rows = dbs.kitaplar
          .prepare(
            `SELECT bs.id AS section_id, bs.book_id, b.title AS book_title, b.author,
                    bs.title AS section_title, substr(bs.text, 1, 380) AS snippet
             FROM book_sections_fts f
             JOIN book_sections bs ON bs.id = f.rowid
             JOIN books b ON b.id = bs.book_id
             WHERE book_sections_fts MATCH ?
             ORDER BY CASE WHEN bs.book_id IN ('sirat-ibn-hisham', 'fusul-ibn-kathir', 'sirat-ibn-ishaq', 'asbab-al-nuzul-wahidi') THEN 0 ELSE 1 END,
                      bs.id
             LIMIT 24`
          )
          .all(fq) as SahabeBookMatch[]
        for (const r of rows) {
          const key = `${r.book_id}:${r.section_id}`
          if (seenSec.has(key)) continue
          seenSec.add(key)
          bookSections.push({
            ...r,
            section_title: r.section_title || '(Başlıksız bölüm)',
            snippet: (r.snippet || '').trim()
          })
          if (bookSections.length >= 20) break
        }
      } catch {
        // ignore single FTS query failure
      }
      if (bookSections.length >= 20) break
    }
  } catch {
    // ignore kitaplar error
  }

  // 3. Tefsir Kayıtları (tefsir.db) — FTS5 hızlı arama (Türkçe öncelikli, Arapça tamamlayıcı)
  try {
    const seenTafsir = new Set<string>()
    const ftsQueries: string[] = []
    for (const t of cleanTr.slice(0, 2)) {
      const q = toFtsMatchQuery(t)
      if (q) ftsQueries.push(q)
    }
    for (const a of cleanAr.slice(0, 2)) {
      const q = toFtsMatchQuery(normalizeArabic(a))
      if (q) ftsQueries.push(q)
    }
    for (const fq of ftsQueries) {
      try {
        const cnt = dbs.tefsir
          .prepare('SELECT COUNT(*) AS c FROM tafsir_entries_fts WHERE tafsir_entries_fts MATCH ?')
          .get(fq) as { c: number } | undefined
        if ((cnt?.c ?? 0) > tafsirTotal) tafsirTotal = Number(cnt?.c ?? 0)

        const rows = dbs.tefsir
          .prepare(
            `SELECT t.source_id, COALESCE(s.title, t.source_id) AS source_title,
                    t.surah, t.ayah_from AS ayah, substr(t.text, 1, 360) AS snippet
             FROM tafsir_entries_fts f
             JOIN tafsir_entries t ON t.source_id = f.source_id AND t.surah = f.surah AND t.ayah_from = f.ayah_from
             LEFT JOIN catalog.sources s ON s.id = t.source_id
             WHERE tafsir_entries_fts MATCH ?
             ORDER BY CASE WHEN s.language = 'tr' THEN 0 ELSE 1 END, t.surah, t.ayah_from
             LIMIT 16`
          )
          .all(fq) as SahabeTafsirMatch[]
        for (const r of rows) {
          const key = `${r.source_id}:${r.surah}:${r.ayah}`
          if (seenTafsir.has(key)) continue
          seenTafsir.add(key)
          tafsirs.push({ ...r, snippet: (r.snippet || '').trim() })
          if (tafsirs.length >= 14) break
        }
      } catch {
        // ignore single tafsir FTS query
      }
      if (tafsirs.length >= 14) break
    }
  } catch {
    // ignore tefsir error
  }

  // 4. Esbâb-ı Nüzûl (quran.db)
  try {
    const clauses: string[] = []
    const params: string[] = []
    for (const t of cleanTr) {
      clauses.push('text_tr LIKE ?')
      params.push(`%${t}%`)
    }
    for (const a of cleanAr) {
      clauses.push('text_ar LIKE ?')
      params.push(`%${a}%`)
    }
    if (clauses.length > 0) {
      const rows = dbs.quran
        .prepare(
          `SELECT id, surah, ayah_from, ayah_to, source, text_ar, text_tr
           FROM asbab_al_nuzul
           WHERE ${clauses.join(' OR ')}
           ORDER BY surah, ayah_from
           LIMIT 10`
        )
        .all(...params) as AsbabAlNuzulEntry[]
      asbab.push(...rows)
    }
  } catch {
    // ignore asbab error
  }

  return { hadiths, hadithTotal, bookSections, bookTotal, tafsirs, tafsirTotal, asbab }
}


