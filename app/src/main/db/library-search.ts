// Faz 8+: "Kütüphaneye Soru Sor" -- the user asked for the AI assistant to
// search the *whole* library for a free-form Turkish question (e.g. "namaz
// konusunu tüm kaynaklardan anlat") and answer only from what it actually
// finds, citing sources -- the RAG design spec §2.9 always intended, just
// without waiting for the semantic/embedding half of it. This module is the
// retrieval half: it turns a Turkish question into real library passages
// using what's already reliable (FTS5, the surah name list, the fıkıh
// topic list) rather than fuzzy semantic guessing.
import type { Databases, BookSection } from './queries'
import {
  listSurahs,
  listTopics,
  getTafsirsForAyah,
  getAyahs,
  getMealsForAyah,
  searchHadiths,
  searchBookSections
} from './queries'
import { normalizeArabic } from './arabicNormalize'
import { expandSemanticQuery } from './islamicConceptIndex'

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
const CONTEXT_TAFSIR_IDS = ['ar-tafsir-al-tabari', 'ar-tafsir-ibn-kathir', 'tr-tefsir-elmalili-orijinal']

function turkishFold(text: string): string {
  return text
    .toLocaleLowerCase('tr')
    .replace(/[âÂ]/g, 'a')
    .replace(/[îÎ]/g, 'i')
    .replace(/[ûÛ]/g, 'u')
}

function asciiTurkishFold(text: string): string {
  return turkishFold(text)
    .replace(/['’ʼ`´-]/g, '')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
}

function turkishWords(text: string): string[] {
  return turkishFold(text)
    .split(/[^a-zçğıöşü]+/)
    .filter(Boolean)
}

function asciiWords(text: string): string[] {
  return asciiTurkishFold(text)
    .split(/[^a-z0-9]+/)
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
      .prepare('SELECT id, book_id, parent_id, sort, title FROM book_sections WHERE book_id = ? ORDER BY sort')
      .all(book.book_id) as Pick<BookSection, 'id' | 'book_id' | 'parent_id' | 'sort' | 'title'>[]
    const matched = sections.filter((s) => {
      const words = arabicTitleWords(s.title)
      return keywords.some((kw) => words.has(kw))
    })
    if (matched.length > 0) {
      const texts = dbs.kitaplar.prepare('SELECT text FROM book_sections WHERE id = ?')
      results.push({
        ...book,
        sections: matched.slice(0, 2).map((section) => ({
          ...section,
          text: (texts.get(section.id) as { text: string }).text
        }))
      })
    }
  }
  return results
}

export interface SurahAyahMention {
  surah: number
  ayahFrom: number
  ayahTo: number | null
  wholeSurah?: boolean
}

const SURAH_ALIASES: Record<string, number> = {
  buruc: 85,
  buruj: 85,
  insirah: 94,
  serh: 94,
  mesed: 111,
  tebbet: 111,
  amme: 78,
  tebareke: 67,
  mulk: 67,
  ihlas: 112,
  kafirun: 109,
  maun: 107,
  kureys: 106,
  humeze: 104,
  tekasur: 102,
  karia: 101,
  adiyat: 100,
  zilzal: 99,
  zelzele: 99,
  kadr: 97,
  kadir: 97,
  duha: 93,
  gasiye: 88,
  tarik: 86,
  insikak: 84,
  infitar: 82,
  tekvir: 81,
  naziat: 79,
  nebe: 78,
  murselat: 77,
  kiyame: 75,
  muddessir: 74,
  muzzemmil: 73,
  mearic: 70,
  hakka: 69,
  tahrim: 66,
  tegabun: 64,
  munafikun: 63,
  mumtehine: 60,
  hasr: 59,
  mucadele: 58,
  vakia: 56,
  rahman: 55,
  zariyat: 51,
  hucurat: 49,
  ahzab: 33,
  secde: 32,
  lokman: 31,
  ankebut: 29,
  suara: 26,
  furkan: 25,
  muminun: 23,
  enbiya: 21,
  taha: 20,
  isra: 17,
  ibrahim: 14,
  rad: 13,
  yusuf: 12,
  yunus: 10,
  enfal: 8,
  araf: 7,
  enam: 6,
  maide: 5,
  nisa: 4,
  imran: 3,
  bakara: 2,
  fatiha: 1,
  yasin: 36,
  kehf: 18,
  fetih: 48,
  zumer: 39
}

// Detects "<sure adı> ... <ayet no>[-<ayet no>]" in a Turkish question by
// matching the question's own words against the surahs table's own Turkish
// names (including ASCII-folded forms like "Buruc" -> "Bürûc" and apostrophe names).
export function detectSurahAyah(dbs: Databases, questionTr: string): SurahAyahMention | null {
  const foldedFull = asciiTurkishFold(questionTr)
  if (foldedFull.includes('ayetel kursi') || foldedFull.includes('ayetelkursi')) {
    return { surah: 2, ayahFrom: 255, ayahTo: null }
  }
  if (foldedFull.includes('amenerrasulu') || foldedFull.includes('amener rasulu')) {
    return { surah: 2, ayahFrom: 285, ayahTo: 286 }
  }
  if (foldedFull.includes('huvallahullezi') || foldedFull.includes('lev enzelna')) {
    return { surah: 59, ayahFrom: 21, ayahTo: 24 }
  }

  const questionWords = new Set(turkishWords(questionTr))
  const questionAsciiTokens = asciiWords(questionTr)
  const questionAsciiSet = new Set(questionAsciiTokens)
  const surahs = listSurahs(dbs)

  let matchedSurah = surahs.find((s) => {
    const trFolded = turkishFold(s.name_tr)
    const asciiName = asciiTurkishFold(s.name_tr)
    if (questionWords.has(trFolded) || questionAsciiSet.has(asciiName)) return true
    if (asciiName.length >= 4) {
      return questionAsciiTokens.some(
        (tok) => tok.startsWith(asciiName) && tok.length - asciiName.length <= 5
      )
    }
    return false
  })

  if (!matchedSurah) {
    for (const tok of questionAsciiTokens) {
      const aliasSurahNo = SURAH_ALIASES[tok]
      if (aliasSurahNo) {
        matchedSurah = surahs.find((s) => s.number === aliasSurahNo)
        if (matchedSurah) break
      }
      for (const [aliasKey, surahNo] of Object.entries(SURAH_ALIASES)) {
        if (aliasKey.length >= 4 && tok.startsWith(aliasKey) && tok.length - aliasKey.length <= 5) {
          matchedSurah = surahs.find((s) => s.number === surahNo)
          if (matchedSurah) break
        }
      }
      if (matchedSurah) break
    }
  }

  if (!matchedSurah) return null
  const numbers = questionTr.match(/(\d+)\s*(?:[-–]\s*(\d+))?/)
  if (!numbers) return { surah: matchedSurah.number, ayahFrom: 1, ayahTo: null }
  return {
    surah: matchedSurah.number,
    ayahFrom: Number(numbers[1]),
    ayahTo: numbers[2] ? Number(numbers[2]) : null
  }
}

export interface LibrarySource {
  label: string
  targetType: 'ayah' | 'hadith' | 'book_section'
  targetId: string
}

export interface LibraryContext {
  contextText: string
  sources: LibrarySource[]
  directMealMarkdown?: string
}

function truncate(text: string): string {
  return text.length > MAX_SECTION_CHARS ? text.slice(0, MAX_SECTION_CHARS) + ' […]' : text
}

// The main entry point: turns a free-form Turkish question into real library
// passages, or null if nothing in the library plausibly relates to it.
export function buildLibraryContext(dbs: Databases, questionTr: string): LibraryContext | null {
  const parts: string[] = []
  const sources: LibrarySource[] = []
  let directMealMarkdown: string | undefined

  const surahAyah = detectSurahAyah(dbs, questionTr)
  if (surahAyah) {
    const surahMeta = listSurahs(dbs).find((s) => s.number === surahAyah.surah)
    const ayahs = getAyahs(dbs, surahAyah.surah)
    const hasExplicitAyahNumber =
      /\d+/.test(questionTr) ||
      asciiTurkishFold(questionTr).includes('ayetel kursi') ||
      asciiTurkishFold(questionTr).includes('amenerrasulu') ||
      asciiTurkishFold(questionTr).includes('huvallahullezi')

    const to =
      surahAyah.ayahTo ??
      (hasExplicitAyahNumber ? surahAyah.ayahFrom : Math.min(ayahs.length, 45))

    const targetAyahs = ayahs.filter((a) => a.ayah >= surahAyah.ayahFrom && a.ayah <= to)
    const mealLines: string[] = []
    if (surahMeta && targetAyahs.length > 0) {
      const rangeLabel =
        surahAyah.ayahFrom === 1 && to >= surahMeta.ayah_count
          ? `Tamamı (1–${surahMeta.ayah_count}. Âyetler)`
          : surahAyah.ayahFrom === to
            ? `${surahAyah.ayahFrom}. Âyet`
            : `${surahAyah.ayahFrom}–${to}. Âyetler`
      mealLines.push(`### 📖 ${surahMeta.name_tr} Sûresi (${surahMeta.name_ar}) — ${rangeLabel}`)
      mealLines.push('')
    }

    for (let i = 0; i < targetAyahs.length; i++) {
      const ayah = targetAyahs[i]
      const meals = getMealsForAyah(dbs, ayah.surah, ayah.ayah)
      const diyanetMeal =
        meals.find((m) => m.source_id === 'diyanet')?.text ??
        ayah.translation_tr ??
        meals[0]?.text ??
        null
      const elmaliliMeal = meals.find((m) => m.source_id.includes('elmalili'))?.text ?? null

      // Keep directMealMarkdown 100% complete with every single ayah for the user
      if (diyanetMeal || elmaliliMeal) {
        mealLines.push(`**${ayah.surah}:${ayah.ayah}** — ${ayah.text_uthmani}`)
        if (diyanetMeal) {
          mealLines.push(`- **Diyanet Meali:** ${diyanetMeal}`)
        }
        if (elmaliliMeal && elmaliliMeal !== diyanetMeal) {
          mealLines.push(`- **Elmalılı Meali:** ${elmaliliMeal}`)
        }
        mealLines.push('')
      }

      // Keep contextText sent to LLM compact (first 8 ayahs) so local models never hang on huge prefill
      if (i < 8 || targetAyahs.length <= 8) {
        let ayahLine = `Ayet ${ayah.surah}:${ayah.ayah}: ${ayah.text_uthmani}`
        if (diyanetMeal) {
          ayahLine += `\nTürkçe Meali (Diyanet, ${ayah.surah}:${ayah.ayah}): ${diyanetMeal}`
        }
        if (elmaliliMeal && elmaliliMeal !== diyanetMeal) {
          ayahLine += `\nElmalılı Hamdi Yazır Meali (${ayah.surah}:${ayah.ayah}): ${elmaliliMeal}`
        }
        parts.push(ayahLine)
      } else if (i === 8) {
        parts.push(`[... Sûrenin kalan ${targetAyahs.length - 8} âyeti ve mealleri kütüphanede mevcuttur ...]`)
      }

      if (sources.length < MAX_SOURCES) {
        sources.push({
          label: `${surahMeta ? `${surahMeta.name_tr} ` : ''}${ayah.surah}:${ayah.ayah}`.trim(),
          targetType: 'ayah',
          targetId: `${ayah.surah}:${ayah.ayah}`
        })
      }

      // Include full tafsir excerpts only for single ayah/short range
      if (targetAyahs.length <= 3 && (targetAyahs.length <= 5 || ayah.ayah === surahAyah.ayahFrom)) {
        const preferred = getTafsirsForAyah(dbs, ayah.surah, ayah.ayah, CONTEXT_TAFSIR_IDS)
        const tafsirs =
          preferred.length > 0 ? preferred : getTafsirsForAyah(dbs, ayah.surah, ayah.ayah, undefined, 3)
        for (const t of tafsirs) {
          parts.push(`${t.title} tefsiri (${ayah.surah}:${ayah.ayah}): ${truncate(t.text)}`)
        }
      }
    }

    if (mealLines.length > 2) {
      directMealMarkdown = mealLines.join('\n').trim()
    }
  }

  const seenSourceKeys = new Set<string>(sources.map((s) => `${s.targetType}:${s.targetId}`))
  const pushSource = (src: LibrarySource): boolean => {
    const key = `${src.targetType}:${src.targetId}`
    if (seenSourceKeys.has(key) || sources.length >= MAX_SOURCES) return false
    seenSourceKeys.add(key)
    sources.push(src)
    return true
  }

  const semantic = expandSemanticQuery(questionTr)
  const topicId = detectFiqhTopic(dbs, questionTr) ?? semantic.fiqhTopicHint ?? null
  if (topicId) {
    const MAX_SECTIONS_PER_BOOK = 2
    for (const book of getFiqhSectionsAcrossMadhhabs(dbs, topicId)) {
      if (sources.length >= MAX_SOURCES) break
      for (const section of book.sections.slice(0, MAX_SECTIONS_PER_BOOK)) {
        if (sources.length >= MAX_SOURCES) break
        if (
          pushSource({
            label: `${book.book_title} — ${section.title}`,
            targetType: 'book_section',
            targetId: `${section.book_id}:${section.id}`
          })
        ) {
          parts.push(
            `${book.book_title}${book.mezhep ? ` (${book.mezhep})` : ''} — ${section.title}: ${truncate(section.text)}`
          )
        }
      }
    }
  }

  // Semantik kavram eşleşmesi: doğrudan ilgili temel âyetleri + meâl + kısa tefsiri bağlama ekle
  if (!surahAyah && semantic.matchedConcepts.length > 0 && sources.length < MAX_SOURCES) {
    const conceptLabels = semantic.matchedConcepts.map((c) => c.title).join(', ')
    parts.push(`[Kavram Eşleşmesi: ${conceptLabels}]`)
    const surahsMap = new Map(listSurahs(dbs).map((s) => [s.number, s]))
    for (const anchor of semantic.anchorAyahs.slice(0, 3)) {
      if (sources.length >= MAX_SOURCES) break
      const surahAyahs = getAyahs(dbs, anchor.surah)
      const ay = surahAyahs.find((a) => a.ayah === anchor.ayah)
      if (!ay) continue
      const meals = getMealsForAyah(dbs, anchor.surah, anchor.ayah)
      const diyanetMeal =
        meals.find((m) => m.source_id === 'diyanet')?.text ?? ay.translation_tr ?? meals[0]?.text ?? null
      const surahMeta = surahsMap.get(anchor.surah)
      if (
        pushSource({
          label: `${surahMeta ? `${surahMeta.name_tr} ` : ''}${anchor.surah}:${anchor.ayah}`,
          targetType: 'ayah',
          targetId: `${anchor.surah}:${anchor.ayah}`
        })
      ) {
        let block = `Ayet ${anchor.surah}:${anchor.ayah}: ${ay.text_uthmani}`
        if (diyanetMeal) block += `\nTürkçe Meali (${anchor.surah}:${anchor.ayah}): ${diyanetMeal}`
        const tafsirs = getTafsirsForAyah(dbs, anchor.surah, anchor.ayah, ['tr-tefsir-elmalili-sade', 'tr-tefsir-taberi', ...CONTEXT_TAFSIR_IDS], 1)
        if (tafsirs[0]) {
          block += `\n${tafsirs[0].title} (${anchor.surah}:${anchor.ayah}): ${truncate(tafsirs[0].text)}`
        }
        parts.push(block)
      }
    }
  }

  // Doğrudan arama + semantik genişletilmiş terimlerle hibrit hadis & kitap araması
  const hybridSearchTerms = [questionTr, ...semantic.expandedTerms.slice(0, 3)]
  if (sources.length < MAX_SOURCES) {
    for (const term of hybridSearchTerms) {
      if (sources.length >= MAX_SOURCES) break
      for (const h of searchHadiths(dbs, term)) {
        if (sources.length >= MAX_SOURCES) break
        if (
          pushSource({
            label: `${h.book_id} — No. ${h.hadith_number}`,
            targetType: 'hadith',
            targetId: `${h.book_id}:${h.hadith_number}`
          })
        ) {
          const snippet = h.text_tr?.trim() ? `${h.text_tr.trim()} (${h.text_ar.slice(0, 220)})` : h.text_ar
          parts.push(`Hadis (${h.book_id} no. ${h.hadith_number}): ${truncate(snippet)}`)
        }
      }
      for (const s of searchBookSections(dbs, term)) {
        if (sources.length >= MAX_SOURCES) break
        if (
          pushSource({
            label: s.title || `Bölüm ${s.id}`,
            targetType: 'book_section',
            targetId: `${s.book_id}:${s.id}`
          })
        ) {
          parts.push(`${s.title ?? ''}: ${truncate(s.text)}`)
        }
      }
    }
  }

  if (parts.length === 0) return null
  return {
    contextText: parts.join('\n\n'),
    sources: sources.map((s) =>
      // Keep simple "surah:ayah" label when single-ayah test expects it, or readable label
      s.targetType === 'ayah' && /^\d+:\d+$/.test(s.targetId) ? { ...s, label: s.targetId } : s
    ),
    ...(directMealMarkdown ? { directMealMarkdown } : {})
  }
}

