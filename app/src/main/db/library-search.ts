// Faz 8+: "Kütüphaneye Soru Sor" -- the user asked for the AI assistant to
// search the *whole* library for a free-form Turkish question (e.g. "namaz
// konusunu tüm kaynaklardan anlat") and answer only from what it actually
// finds, citing sources -- the RAG design spec §2.9 always intended, just
// without waiting for the semantic/embedding half of it. This module is the
// retrieval half: it turns a Turkish question into real library passages
// using what's already reliable (FTS5, the surah name list, the fıkıh
// topic list) rather than fuzzy semantic guessing.
import type { Databases, BookSection } from './queries'
import { listSurahs, listTopics, getTafsirsForAyah, getAyahs, globalSearch } from './queries'
import { normalizeArabic } from './arabicNormalize'

// Mirrors importers/import_book.py's TOPICS Arabic keyword lists exactly --
// kept in sync by hand, the same tradeoff normalizeArabic already makes
// between the Node and Python copies.
const FIQH_TOPIC_AR_KEYWORDS: Record<string, string[]> = {
  taharet: ['طهاره', 'طهارات'],
  namaz: ['صلاه'],
  zekat: ['زكاه'],
  oruc: ['صوم', 'صيام'],
  hac: ['حج']
}

const MAX_SECTION_CHARS = 1500
const MAX_SOURCES = 8

function turkishFold(text: string): string {
  return text
    .toLocaleLowerCase('tr')
    .replace(/[âÂ]/g, 'a')
    .replace(/[îÎ]/g, 'i')
    .replace(/[ûÛ]/g, 'u')
}

function turkishWords(text: string): string[] {
  return turkishFold(text)
    .split(/[^a-zçğıöşü]+/)
    .filter(Boolean)
}

// Detects a mentioned fıkıh topic (Taharet/Namaz/Zekât/Oruç/Hac) by matching
// the question's own words against the topics table's own Turkish titles --
// no translation needed, both are already Turkish.
export function detectFiqhTopic(dbs: Databases, questionTr: string): string | null {
  const questionWords = new Set(turkishWords(questionTr))
  for (const topic of listTopics(dbs)) {
    const titleWords = turkishWords(topic.title)
    if (titleWords.some((w) => w.length > 2 && questionWords.has(w))) return topic.id
  }
  return null
}

function arabicTitleWords(title: string): Set<string> {
  const words = new Set<string>()
  for (const w of normalizeArabic(title).split(/[^ء-ي]+/)) {
    if (!w) continue
    words.add(w.startsWith('ال') && w.length > 2 ? w.slice(2) : w)
  }
  return words
}

// Faz 7's own comparison screen was narrowed to Hanefî per the user's later
// request (see link_topics in import_book.py), but that was a *display*
// choice for that one screen -- the other madhhabs' books are still in the
// library, and "tüm kaynaklardan" (from every source) is exactly what was
// asked for here, so this searches book_sections directly instead of the
// now-Hanefî-only topic_links table.
export function getFiqhSectionsAcrossMadhhabs(
  dbs: Databases,
  topicId: string
): { book_id: string; book_title: string; mezhep: string | null; sections: BookSection[] }[] {
  const keywords = FIQH_TOPIC_AR_KEYWORDS[topicId]
  if (!keywords) return []

  const books = dbs.kitaplar
    .prepare(
      `SELECT b.id AS book_id, b.title AS book_title,
              (SELECT tg.name FROM catalog.source_tags st
               JOIN catalog.tags tg ON tg.id = st.tag_id
               WHERE st.source_id = b.source_id AND tg.group_name = 'mezhep'
               LIMIT 1) AS mezhep
       FROM books b
       WHERE b.source_id IN (
         SELECT st.source_id FROM catalog.source_tags st
         JOIN catalog.tags t ON t.id = st.tag_id
         WHERE t.group_name = 'tur' AND t.name = 'Fıkıh'
       )`
    )
    .all() as { book_id: string; book_title: string; mezhep: string | null }[]

  const results: { book_id: string; book_title: string; mezhep: string | null; sections: BookSection[] }[] = []
  for (const book of books) {
    const sections = dbs.kitaplar
      .prepare('SELECT id, book_id, parent_id, sort, title, text FROM book_sections WHERE book_id = ? ORDER BY sort')
      .all(book.book_id) as BookSection[]
    const matched = sections.filter((s) => {
      const words = arabicTitleWords(s.title)
      return keywords.some((kw) => words.has(kw))
    })
    if (matched.length > 0) results.push({ ...book, sections: matched })
  }
  return results
}

export interface SurahAyahMention {
  surah: number
  ayahFrom: number
  ayahTo: number | null
}

// Detects "<sure adı> ... <ayet no>[-<ayet no>]" in a Turkish question by
// matching the question's own words against the surahs table's own Turkish
// names -- same idea as detectFiqhTopic, no translation needed.
export function detectSurahAyah(dbs: Databases, questionTr: string): SurahAyahMention | null {
  const questionWords = new Set(turkishWords(questionTr))
  const surah = listSurahs(dbs).find((s) => questionWords.has(turkishFold(s.name_tr)))
  if (!surah) return null
  const numbers = questionTr.match(/(\d+)\s*(?:[-–]\s*(\d+))?/)
  if (!numbers) return { surah: surah.number, ayahFrom: 1, ayahTo: null }
  return { surah: surah.number, ayahFrom: Number(numbers[1]), ayahTo: numbers[2] ? Number(numbers[2]) : null }
}

export interface LibrarySource {
  label: string
  targetType: 'ayah' | 'hadith' | 'book_section'
  targetId: string
}

export interface LibraryContext {
  contextText: string
  sources: LibrarySource[]
}

function truncate(text: string): string {
  return text.length > MAX_SECTION_CHARS ? text.slice(0, MAX_SECTION_CHARS) + ' […]' : text
}

// The main entry point: turns a free-form Turkish question into real library
// passages, or null if nothing in the library plausibly relates to it (the
// caller must then say so rather than let the model answer ungrounded --
// spec §2.9's "kaynakta yoksa 'bulunamadı' der, uydurmaz" rule).
export function buildLibraryContext(dbs: Databases, questionTr: string): LibraryContext | null {
  const parts: string[] = []
  const sources: LibrarySource[] = []

  const surahAyah = detectSurahAyah(dbs, questionTr)
  if (surahAyah) {
    const ayahs = getAyahs(dbs, surahAyah.surah)
    const to = surahAyah.ayahTo ?? surahAyah.ayahFrom
    for (const ayah of ayahs.filter((a) => a.ayah >= surahAyah.ayahFrom && a.ayah <= to)) {
      if (sources.length >= MAX_SOURCES) break
      const tafsirs = getTafsirsForAyah(dbs, ayah.surah, ayah.ayah)
      parts.push(`Ayet ${ayah.surah}:${ayah.ayah}: ${ayah.text_uthmani}`)
      sources.push({ label: `${ayah.surah}:${ayah.ayah}`, targetType: 'ayah', targetId: `${ayah.surah}:${ayah.ayah}` })
      for (const t of tafsirs.slice(0, 3)) {
        parts.push(`${t.title} tefsiri (${ayah.surah}:${ayah.ayah}): ${truncate(t.text)}`)
      }
    }
  }

  const topicId = detectFiqhTopic(dbs, questionTr)
  if (topicId) {
    // Capped per book, not just overall: the point of "tüm kaynaklardan"
    // (from every source) is comparing across books, so one book with many
    // matching bab's must not fill the whole budget before the others are
    // even reached.
    const MAX_SECTIONS_PER_BOOK = 2
    for (const book of getFiqhSectionsAcrossMadhhabs(dbs, topicId)) {
      if (sources.length >= MAX_SOURCES) break
      for (const section of book.sections.slice(0, MAX_SECTIONS_PER_BOOK)) {
        if (sources.length >= MAX_SOURCES) break
        parts.push(
          `${book.book_title}${book.mezhep ? ` (${book.mezhep})` : ''} — ${section.title}: ${truncate(section.text)}`
        )
        sources.push({
          label: `${book.book_title} — ${section.title}`,
          targetType: 'book_section',
          targetId: `${section.book_id}:${section.id}`
        })
      }
    }
  }

  // A low-precision fallback: catches direct keyword/Arabic-script matches
  // the two targeted paths above miss, without being the only retrieval path.
  if (sources.length < MAX_SOURCES) {
    const results = globalSearch(dbs, questionTr)
    for (const h of results.hadiths) {
      if (sources.length >= MAX_SOURCES) break
      parts.push(`Hadis (${h.book_id} no. ${h.hadith_number}): ${h.text_ar}`)
      sources.push({ label: `${h.book_id} — No. ${h.hadith_number}`, targetType: 'hadith', targetId: `${h.book_id}:${h.hadith_number}` })
    }
    for (const s of results.bookSections) {
      if (sources.length >= MAX_SOURCES) break
      parts.push(`${s.title ?? ''}: ${truncate(s.text)}`)
      sources.push({ label: s.title || `Bölüm ${s.id}`, targetType: 'book_section', targetId: `${s.book_id}:${s.id}` })
    }
  }

  if (parts.length === 0) return null
  return { contextText: parts.join('\n\n'), sources }
}
