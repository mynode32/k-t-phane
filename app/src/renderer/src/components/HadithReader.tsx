import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  ArabicPhraseTranslation,
  AyahHadithCrossLink,
  DictionaryMatch,
  Hadith,
  HadithBook,
  HadithNarrator,
  HadithPage,
  HadithSection,
  HadithTakhrij,
  HadithTakhrijMatch,
  MufredatEntry,
  NawawiHadith,
  RiyadusSalihinHadith
} from '../../../main/db/queries'
import { normalizeArabic } from '../../../main/db/arabicNormalize'
import { stripArabicAffixes } from './BookReader'
import { NotesBookmark } from './NotesBookmark'
import { HadithCommentary } from './HadithCommentary'
import { AyahHadithMatrix } from './AyahHadithMatrix'
import { formatIsnadHadith } from '../utils/isnadCitation'
import { ShareCardModal, type ShareCardData } from './ShareCardModal'
import { classifyHadithGrade } from '../utils/hadithAnalyzer'
import {
  classifySectionGroup,
  formatHadithSectionTitle,
  groupHadithSections,
  HADITH_BOOK_META,
  HADITH_STUDY_TOPICS,
  isBookTurkishReady,
  type HadithGroupId,
  type HadithStudyTopicMeta
} from '../data/hadithCatalog'

export { formatHadithSectionTitle }

function InteractiveHadithArabicText({
  text,
  contextTr,
  onSelect
}: {
  text: string
  contextTr?: string | null
  onSelect: (selectedText: string, contextText?: string) => void
}): React.JSX.Element {
  const hasArabic = /[\u0600-\u06FF]/.test(text)
  const tokens = useMemo(() => {
    if (!hasArabic) return [text]
    return text.split(/(\s+|[،.؛:!؟()«»""]+)/)
  }, [text, hasArabic])

  const contextPayload = contextTr ? `${text}|||${contextTr}` : undefined

  if (!hasArabic) {
    return <span>{text}</span>
  }

  return (
    <span
      onMouseUp={() => {
        if (typeof window === 'undefined' || !window.getSelection) return
        const sel = window.getSelection()?.toString().trim() ?? ''
        if (sel.length >= 3 && /[\u0600-\u06FF]/.test(sel) && /\s/.test(sel)) {
          onSelect(sel, contextPayload)
        }
      }}
    >
      {tokens.map((token, i) => {
        const isWord = /[\u0600-\u06FF]/.test(token) && token.trim().length > 0
        if (!isWord) return token
        return (
          <span
            key={i}
            onClick={() => {
              const sel =
                typeof window !== 'undefined' && window.getSelection
                  ? window.getSelection()?.toString().trim() ?? ''
                  : ''
              if (sel.length >= 3 && /\s/.test(sel)) return
              onSelect(token, contextPayload)
            }}
            className="cursor-pointer rounded-xs px-0.5 transition hover:bg-amber-400/30 dark:hover:bg-amber-500/25 hover:text-rubric-800 dark:hover:text-amber-200 selection:bg-amber-300/70 dark:selection:bg-amber-700/60"
            title="Kelime manası için tıkla veya cümle meali için fareyle seç"
          >
            {token}
          </span>
        )
      })}
    </span>
  )
}

const HADITH_TRANSLATION_PROMPT =
  'Sen Arapça-Türkçe hadis metni çevirmenisin. Verilen Arapça hadisi anlamı koruyarak akıcı Türkçeye çevir. ' +
  'Sadece Türkçe çeviriyi ver; açıklama, hüküm, kaynak veya yeni bilgi ekleme.'

export interface HadithGoTo {
  bookId: string
  hadithNumber: number
}

interface HadithReaderProps {
  goTo?: HadithGoTo | null
  onGoToAyah?: (surah: number, ayah: number) => void
  onSummarize?: (prompt: string) => void
}

interface SegmentedHadith {
  sanad: string | null
  matn: string
}

function segmentArabicHadith(text: string): SegmentedHadith {
  if (!text || text.length < 35) return { sanad: null, matn: text }

  // 1. Quoted Prophet speech in chevrons « ... »
  const chevronStart = text.indexOf('«')
  const chevronEnd = text.lastIndexOf('»')
  if (chevronStart > 15 && chevronEnd > chevronStart) {
    const sanad = text.substring(0, chevronStart).trim()
    const matn = text.substring(chevronStart + 1, chevronEnd).trim()
    const trailing = text.substring(chevronEnd + 1).trim()
    return {
      sanad,
      matn: trailing ? `${matn} (${trailing})` : matn
    }
  }

  // 2. Attribution pivot phrases (normalized check)
  const normalized = text.replace(/[\u064B-\u065F\u0670]/g, '')
  const pivotPhrases = [
    'قال رسول الله صلى الله عليه وسلم :',
    'قال رسول الله صلى الله عليه وسلم:',
    'قال رسول الله صلى الله عليه وسلم',
    'سمعت رسول الله صلى الله عليه وسلم يقول :',
    'سمعت رسول الله صلى الله عليه وسلم يقول:',
    'سمعت رسول الله صلى الله عليه وسلم يقول',
    'عن النبي صلى الله عليه وسلم قال :',
    'عن النبي صلى الله عليه وسلم قال:',
    'عن النبي صلى الله عليه وسلم قال',
    'أن رسول الله صلى الله عليه وسلم قال :',
    'أن رسول الله صلى الله عليه وسلم قال:',
    'أن رسول الله صلى الله عليه وسلم قال'
  ]

  for (const phrase of pivotPhrases) {
    const pNorm = phrase.replace(/[\u064B-\u065F\u0670]/g, '')
    const idx = normalized.indexOf(pNorm)
    if (idx > 15) {
      let origIdx = 0
      let normCount = 0
      const targetNormEnd = idx + pNorm.length
      while (origIdx < text.length && normCount < targetNormEnd) {
        if (!/[\u064B-\u065F\u0670]/.test(text[origIdx])) {
          normCount++
        }
        origIdx++
      }
      if (origIdx > 0 && origIdx < text.length - 10) {
        return {
          sanad: text.substring(0, origIdx).trim(),
          matn: text.substring(origIdx).trim()
        }
      }
    }
  }

  return { sanad: null, matn: text }
}

interface ParsedNarratorNode {
  name: string
  nameAr?: string
  generation?: string
  reliability?: string
  deathYear?: string | null
  matchedNarrator?: HadithNarrator | null
}

function parseIsnadChain(
  sanadText: string,
  bookTitle: string | null,
  knownNarrators: HadithNarrator[]
): ParsedNarratorNode[] {
  const nodes: ParsedNarratorNode[] = [
    {
      name: bookTitle || 'Musannif (İmam)',
      generation: 'Musannif',
      reliability: 'İmam & Muhaddis'
    }
  ]

  const cleaned = sanadText.replace(/[«»"'\d]/g, '').trim()
  const rawSegments = cleaned
    .split(/(?:حَدَّثَنَا|حَدَّثَنِي|أَخْبَرَنَا|أَخْبَرَنِي|أَنْبَأَنَا|عَنْ|عَنِ|سَمِعْتُ|سَمِعَ|قَالَ|أَنَّ|أَنَّهُ)\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3 && !s.match(/^(رسول|النبي|النَّبِيِّ|رَسُولَ|رَسُولُ|صلى|عليه|وسلم)/))

  for (const seg of rawSegments) {
    const normSeg = seg.replace(/[\u064B-\u065F\u0670]/g, '').trim()
    let matched: HadithNarrator | null = null
    for (const n of knownNarrators) {
      const normNAr = n.name_ar.replace(/[\u064B-\u065F\u0670]/g, '').trim()
      if (normSeg.includes(normNAr) || normNAr.includes(normSeg)) {
        matched = n
        break
      }
    }

    nodes.push({
      name: matched ? matched.name_tr : seg,
      nameAr: seg,
      generation: matched ? matched.generation : undefined,
      reliability: matched ? matched.reliability_grade : undefined,
      deathYear: matched ? matched.death_year_ah : undefined,
      matchedNarrator: matched
    })
  }

  nodes.push({
    name: 'Hz. Muhammed (s.a.v.) ﷺ',
    nameAr: 'رَسُولُ اللَّهِ ﷺ',
    generation: 'Nübüvvet',
    reliability: 'Masûm & Vahiy Kaynağı'
  })

  return nodes
}

export function HadithReader({ goTo, onGoToAyah, onSummarize }: HadithReaderProps = {}): React.JSX.Element {
  const [books, setBooks] = useState<HadithBook[]>([])
  const [view, setView] = useState<'browse' | 'topics' | 'nawawi' | 'flashcard' | 'cross_matrix' | 'search'>('browse')
  const [nawawiSubTab, setNawawiSubTab] = useState<'forty' | 'riyad'>('forty')
  const [searchBookId, setSearchBookId] = useState('')
  const [bookId, setBookId] = useState<string | null>(null)
  const [sections, setSections] = useState<HadithSection[]>([])
  const [sectionQuery, setSectionQuery] = useState('')
  const [sectionNumber, setSectionNumber] = useState<number | null>(null)
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})
  const [mobileTreeOpen, setMobileTreeOpen] = useState(false)
  const [hadiths, setHadiths] = useState<HadithPage | null>(null)
  const [browsePage, setBrowsePage] = useState(0)
  const [jumpNumber, setJumpNumber] = useState('')
  const [selectedHadith, setSelectedHadith] = useState<Hadith | null>(null)
  const [jumpError, setJumpError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<HadithPage | null>(null)
  const [searchPage, setSearchPage] = useState(0)
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [separateSanadMatn, setSeparateSanadMatn] = useState(true)
  const [readDisplayMode, setReadDisplayMode] = useState<'both' | 'tr_only'>('both')
  const [hideSanad, setHideSanad] = useState(false)
  const [showIsnadTree, setShowIsnadTree] = useState(false)
  const [onlyTurkish, setOnlyTurkish] = useState(false)
  const [onlySahihHasan, setOnlySahihHasan] = useState(false)

  // Thematic Study ("Konulara Göre Çalış") state
  const [activeTopic, setActiveTopic] = useState<HadithStudyTopicMeta | null>(null)
  const [topicCategoryFilter, setTopicCategoryFilter] = useState<string>('Tümü')
  const [topicSearchQuery, setTopicSearchQuery] = useState('')
  const [topicBookFilter, setTopicBookFilter] = useState('')
  const [topicCoreHadiths, setTopicCoreHadiths] = useState<Hadith[]>([])
  const [topicExtraPage, setTopicExtraPage] = useState<HadithPage | null>(null)
  const [topicPage, setTopicPage] = useState(0)
  const [topicLoading, setTopicLoading] = useState(false)

  // Cross-reference (Tahrîc) & Memorization & Linked Ayahs state
  const [crossRef, setCrossRef] = useState<HadithTakhrij | null>(null)
  const [comparingMatch, setComparingMatch] = useState<HadithTakhrijMatch | null>(null)
  const [memorizeStatus, setMemorizeStatus] = useState<string | null>(null)
  const [linkedAyahs, setLinkedAyahs] = useState<AyahHadithCrossLink[]>([])
  const [copiedHadith, setCopiedHadith] = useState<number | null>(null)

  // Interactive Arabic Word & Sentence Translation Popup state
  const [activeWord, setActiveWord] = useState<{
    word: string
    cleaned: string
    isPhrase: boolean
    phraseTranslation?: ArabicPhraseTranslation | null
    meanings: DictionaryMatch[]
    mufredat?: MufredatEntry
    loading: boolean
  } | null>(null)

  async function handleArabicSelection(rawWord: string, contextText?: string): Promise<void> {
    const trimmed = rawWord.trim()
    if (!trimmed || !/[\u0600-\u06FF]/.test(trimmed)) return
    const isPhrase = /\s/.test(trimmed)
    const cleaned = isPhrase
      ? normalizeArabic(trimmed).trim()
      : normalizeArabic(trimmed).replace(/[^\u0621-\u064A]/g, '').trim()
    if (!cleaned) return

    setActiveWord({
      word: trimmed,
      cleaned,
      isPhrase,
      phraseTranslation: null,
      meanings: [],
      loading: true
    })

    try {
      const phrasePromise =
        typeof window.api.translateArabicText === 'function'
          ? window.api.translateArabicText(trimmed, contextText).catch(() => null)
          : Promise.resolve(null)

      let matches: DictionaryMatch[] = []
      let mufredatMatch: MufredatEntry | undefined

      if (isPhrase) {
        if (typeof window.api.searchDictionary === 'function') {
          const res = await window.api.searchDictionary(trimmed)
          if (res && res.length > 0) {
            matches = res.filter((m) => !m.meaning_tr.includes('•'))
          }
        }
      } else {
        const candidates = stripArabicAffixes(trimmed)
        if (typeof window.api.searchDictionary === 'function') {
          for (const cand of candidates) {
            if (!cand) continue
            const res = await window.api.searchDictionary(cand)
            if (res && res.length > 0) {
              matches = res
              break
            }
          }
        }
        if (typeof window.api.searchMufredat === 'function') {
          for (const cand of candidates) {
            if (!cand) continue
            const mres = await window.api.searchMufredat(cand)
            if (mres && mres.length > 0) {
              mufredatMatch = mres[0]
              break
            }
          }
        }
      }

      const phraseRes = await phrasePromise

      setActiveWord({
        word: trimmed,
        cleaned,
        isPhrase,
        phraseTranslation: phraseRes,
        meanings: matches,
        mufredat: mufredatMatch,
        loading: false
      })
    } catch {
      setActiveWord((cur) => (cur ? { ...cur, loading: false } : null))
    }
  }

  // Nawawi Forty state
  const [nawawiList, setNawawiList] = useState<NawawiHadith[]>([])
  const [selectedNawawi, setSelectedNawawi] = useState<NawawiHadith | null>(null)
  const [nawawiFilter, setNawawiFilter] = useState('')

  // Riyadus Salihin state
  const [riyadList, setRiyadList] = useState<RiyadusSalihinHadith[]>([])
  const [riyadChapterFilter, setRiyadChapterFilter] = useState<number>(0)
  const [riyadSearch, setRiyadSearch] = useState('')

  // Narrators (Rical) state
  const [narratorsList, setNarratorsList] = useState<HadithNarrator[]>([])
  const [narratorFilter, setNarratorFilter] = useState('')
  const [narratorGenFilter, setNarratorGenFilter] = useState<string>('all')
  const [selectedNarrator, setSelectedNarrator] = useState<HadithNarrator | null>(null)

  // Daily Hadith & Flashcard state
  const [dailyHadith, setDailyHadith] = useState<Hadith | null>(null)
  const [dailySeedOffset, setDailySeedOffset] = useState(0)
  const [flashcardRevealed, setFlashcardRevealed] = useState(false)
  const [memorizedList, setMemorizedList] = useState<
    { book_id: string; hadith_number: number; status: string; updated_at: string; text_tr: string | null; book_title: string }[]
  >([])
  const [memorizeFilter, setMemorizeFilter] = useState<'all' | 'memorized' | 'reviewing' | 'to_memorize'>('all')

  const [aiTranslations, setAiTranslations] = useState<Record<string, string>>({})
  const [translatingId, setTranslatingId] = useState<string | null>(null)
  const [translationErrors, setTranslationErrors] = useState<Record<string, string>>({})
  const [cloudConfig, setCloudConfig] = useState<{ baseUrl: string; apiKey: string; model: string } | null>(null)
  const searchSequence = useRef(0)
  const readerRef = useRef<HTMLDivElement>(null)
  const resultScrollTop = useRef(0)
  const cloudConfigured = Boolean(cloudConfig?.baseUrl.trim() && cloudConfig.apiKey.trim() && cloudConfig.model.trim())

  useEffect(() => {
    window.api.listHadithBooks().then((b) => {
      setBooks(b)
      if (b.length > 0) {
        const preferred =
          b.find((book) => /bukhari|buhari|buhârî/i.test(`${book.id} ${book.title}`)) ??
          b.find((book) => /muslim|müslim/i.test(`${book.id} ${book.title}`)) ??
          b[0]
        setBookId((current) => current ?? goTo?.bookId ?? preferred.id)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (typeof window.api.getSetting !== 'function') return
    Promise.all([
      window.api.getSetting('ai:cloud-base-url'),
      window.api.getSetting('ai:cloud-api-key'),
      window.api.getSetting('ai:cloud-model')
    ]).then(([baseUrl, apiKey, model]) => setCloudConfig({ baseUrl: baseUrl ?? '', apiKey: apiKey ?? '', model: model ?? '' }))
  }, [])

  useEffect(() => {
    if (!goTo) return
    setBookId(goTo.bookId)
    setJumpNumber(String(goTo.hadithNumber))
    setView('search')
    setExpanded(false)
    window.api.getHadithByNumber(goTo.bookId, goTo.hadithNumber).then(setSelectedHadith)
  }, [goTo])

  useEffect(() => {
    if (!bookId) return
    let active = true
    setSections([])
    setSectionNumber(null)
    setHadiths(null)
    setBrowsePage(0)
    window.api.getHadithSections(bookId).then((s) => {
      if (!active) return
      setSections(s)
      const preferredSec = s.find((sec) => sec.section_number >= 1) ?? s[0]
      setSectionNumber(preferredSec ? preferredSec.section_number : null)
    })
    return () => { active = false }
  }, [bookId])

  useEffect(() => {
    const query = searchQuery.trim()
    const sequence = ++searchSequence.current
    setSearchError(null)
    if (!query) {
      setSearchResults(null)
      setSearching(false)
      return
    }
    setSearching(true)
    setSearchResults(null)
    const timer = window.setTimeout(() => {
      window.api.searchHadithsPage(query, searchBookId || undefined, searchPage).then((results) => {
        if (sequence === searchSequence.current) {
          setSearchResults(results)
          setSearching(false)
        }
      }).catch((error: unknown) => {
        if (sequence === searchSequence.current) {
          setSearchResults({ items: [], total: 0, page: searchPage, pageSize: 20 })
          setSearching(false)
          setSearchError(error instanceof Error ? error.message : String(error))
        }
      })
    }, 250)
    return () => window.clearTimeout(timer)
  }, [searchQuery, searchBookId, searchPage])

  useEffect(() => {
    if (view !== 'browse' || !bookId || sectionNumber === null) {
      setHadiths(null)
      return
    }
    let active = true
    const fetcher = window.api.getHadithsPage
      ? window.api.getHadithsPage(bookId, sectionNumber, browsePage)
      : window.api.getHadiths
      ? window.api.getHadiths(bookId, sectionNumber).then((items) => ({
          items,
          page: 0,
          pageSize: items.length,
          total: items.length
        }))
      : Promise.resolve({ items: [], page: 0, pageSize: 0, total: 0 })
    fetcher.then((results) => {
      if (active) setHadiths(results)
    })
    return () => { active = false }
  }, [view, bookId, sectionNumber, browsePage])

  // Load Nawawi list & Riyadus Salihin when switching to nawawi tab
  useEffect(() => {
    if (view === 'nawawi' && nawawiList.length === 0 && window.api.listNawawiForty) {
      window.api.listNawawiForty().then(setNawawiList)
    }
    if (view === 'nawawi' && nawawiSubTab === 'riyad' && riyadList.length === 0 && window.api.listRiyadusSalihin) {
      window.api.listRiyadusSalihin().then(setRiyadList)
    }
  }, [view, nawawiSubTab, nawawiList.length, riyadList.length])

  // Load thematic study hadiths (curated core + live Kütüb-i Sitte search)
  useEffect(() => {
    if (view !== 'topics' || !activeTopic) {
      return
    }
    let alive = true
    setTopicLoading(true)
    const corePromise =
      typeof window.api.getHadithsForTopic === 'function'
        ? window.api.getHadithsForTopic(activeTopic.id).catch(() => [])
        : Promise.resolve([])
    const searchKw = activeTopic.searchKeywords[0] ?? activeTopic.title
    const extraPromise =
      typeof window.api.searchHadithsPage === 'function'
        ? window.api.searchHadithsPage(searchKw, topicBookFilter || undefined, topicPage).catch(() => null)
        : Promise.resolve(null)

    Promise.all([corePromise, extraPromise]).then(([core, extra]) => {
      if (!alive) return
      setTopicCoreHadiths(Array.isArray(core) ? core : [])
      setTopicExtraPage(extra)
      setTopicLoading(false)
    })
    return () => {
      alive = false
    }
  }, [view, activeTopic, topicBookFilter, topicPage])

  // Auto-open the umbrella group that owns the currently selected section
  useEffect(() => {
    if (sectionNumber === null || sections.length === 0) return
    const sec = sections.find((s) => s.section_number === sectionNumber)
    if (!sec) return
    const gid = classifySectionGroup(sec)
    setOpenGroups((cur) => (cur[gid] ? cur : { ...cur, [gid]: true }))
  }, [sectionNumber, sections])

  // Load Narrators for isnad tree matching & narrators tab
  useEffect(() => {
    if (narratorsList.length === 0 && window.api?.listHadithNarrators) {
      window.api.listHadithNarrators().then(setNarratorsList)
    }
  }, [narratorsList.length])

  // Load Daily Hadith & memorized list when switching to flashcard tab
  useEffect(() => {
    if (view === 'flashcard') {
      if (window.api.getDailyHadith) {
        const d = new Date()
        d.setDate(d.getDate() + dailySeedOffset)
        const dateSeed = d.toISOString().slice(0, 10)
        window.api.getDailyHadith(dateSeed).then(setDailyHadith)
      }
      if (window.api.listMemorizedHadiths) {
        window.api.listMemorizedHadiths().then(setMemorizedList)
      }
    }
  }, [view, dailySeedOffset])

  // Load Cross-references, memorization status, and linked Ayahs for selected hadith
  useEffect(() => {
    if (!selectedHadith) {
      setCrossRef(null)
      setComparingMatch(null)
      setMemorizeStatus(null)
      setLinkedAyahs([])
      return
    }
    if (window.api.getHadithCrossReferences) {
      window.api.getHadithCrossReferences(selectedHadith.book_id, selectedHadith.hadith_number).then(setCrossRef)
    }
    if (window.api.getHadithMemorization) {
      window.api.getHadithMemorization(selectedHadith.book_id, selectedHadith.hadith_number).then(setMemorizeStatus)
    }
    if (window.api.getAyahsForHadith) {
      window.api.getAyahsForHadith(selectedHadith.book_id, selectedHadith.hadith_number).then((links) => setLinkedAyahs(links || []))
    }
  }, [selectedHadith])

  function handleJump(): void {
    const n = Number(jumpNumber)
    setJumpError(null)
    if (!bookId || !Number.isInteger(n) || n <= 0) {
      setJumpError('Hadis numarasını pozitif tam sayı olarak gir.')
      return
    }
    window.api.getHadithByNumber(bookId, n).then((hadith) => {
      if (hadith) {
        setSelectedHadith(hadith)
        setExpanded(false)
      } else {
        setJumpError('Bu numarayla hadis bulunamadı. Numara edisyona göre değişebilir.')
      }
    }).catch((error: unknown) => setJumpError(error instanceof Error ? error.message : String(error)))
  }

  function hadithKey(hadith: Hadith): string {
    return `${hadith.book_id}:${hadith.hadith_number}`
  }

  async function updateMemorization(hadith: Hadith, newStatus: string | null): Promise<void> {
    if (!window.api.setHadithMemorization) return
    await window.api.setHadithMemorization(hadith.book_id, hadith.hadith_number, newStatus)
    setMemorizeStatus(newStatus)
    if (window.api.listMemorizedHadiths) {
      const list = await window.api.listMemorizedHadiths()
      setMemorizedList(list)
    }
  }

  async function translateWithAi(hadith: Hadith): Promise<void> {
    const key = hadithKey(hadith)
    setTranslatingId(key)
    setTranslationErrors((current) => ({ ...current, [key]: '' }))
    setAiTranslations((current) => ({ ...current, [key]: '' }))
    let unsubscribe: (() => void) | null = null
    try {
      unsubscribe = window.api.onAiChatChunk((delta) => {
        setAiTranslations((current) => ({ ...current, [key]: (current[key] ?? '') + delta }))
      })
      const messages: { role: 'system' | 'user'; content: string }[] = [
        { role: 'system', content: HADITH_TRANSLATION_PROMPT },
        { role: 'user', content: hadith.text_ar }
      ]
      if (cloudConfigured) {
        await window.api.aiChatStream(cloudConfig!.model, messages, 'cloud', {
          baseUrl: cloudConfig!.baseUrl,
          apiKey: cloudConfig!.apiKey
        })
      } else {
        const models = await window.api.listAiModels()
        const model = models.find((candidate) => candidate.capabilities.includes('completion'))
        if (!model) throw new Error('Evren ayarları eksik ve kullanılabilir yerel model bulunamadı.')
        await window.api.aiChatStream(model.name, messages)
      }
    } catch (error) {
      setTranslationErrors((current) => ({ ...current, [key]: error instanceof Error ? error.message : String(error) }))
    } finally {
      unsubscribe?.()
      setTranslatingId((current) => (current === key ? null : current))
    }
  }

  function renderActiveWordCard(): React.JSX.Element | null {
    if (!activeWord) return null
    return (
      <div className="sticky top-2 z-20 mb-5 rounded-2xl border-2 border-amber-400/90 dark:border-amber-700/80 bg-amber-50/95 dark:bg-stone-900/95 p-4 shadow-xl backdrop-blur-md font-sans">
        <div className="flex items-start justify-between gap-3 border-b border-amber-200 dark:border-stone-700 pb-2.5 mb-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span dir="rtl" lang="ar" className="font-arabic text-2xl font-bold text-stone-950 dark:text-stone-100 leading-relaxed">
              {activeWord.word.length > 140 ? activeWord.word.slice(0, 140) + '…' : activeWord.word}
            </span>
            {!activeWord.isPhrase && activeWord.cleaned && activeWord.cleaned !== activeWord.word ? (
              <span className="text-xs text-stone-500 font-arabic">({activeWord.cleaned})</span>
            ) : null}
            <span className="rounded-md bg-amber-200 dark:bg-amber-950 text-amber-950 dark:text-amber-200 text-[10px] font-bold px-2.5 py-0.5 border border-amber-400/60">
              {activeWord.isPhrase ? 'Cümle / İfade Meali & Kelime Lügati' : 'Kelime Manası & Istılah Lügati'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveWord(null)}
            className="shrink-0 rounded-lg border border-amber-300 dark:border-stone-700 bg-white/80 dark:bg-stone-800 px-2.5 py-1 text-stone-600 dark:text-stone-300 hover:text-stone-950 text-xs font-bold transition"
          >
            Kapat
          </button>
        </div>

        {activeWord.loading ? (
          <p className="text-xs text-stone-600 dark:text-stone-400 py-2 font-medium">
            ⏳ Arapça ifade ve kelime lügati çözümleniyor…
          </p>
        ) : (
          <div className="space-y-3 text-xs">
            {activeWord.phraseTranslation?.translation_tr ? (
              <div className="rounded-xl border border-emerald-400/80 dark:border-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/50 p-3.5 shadow-2xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-emerald-950 dark:text-emerald-300 text-[11px] uppercase tracking-wider">
                    {activeWord.isPhrase ? 'Seçilen Cümlenin / İfadenin Meali:' : 'Türkçe Manası:'}
                  </span>
                  <span className="text-[10px] text-emerald-800 dark:text-emerald-400 font-medium">
                    {activeWord.phraseTranslation.source}
                  </span>
                </div>
                <p className="text-stone-900 dark:text-stone-100 text-sm sm:text-base font-semibold leading-relaxed">
                  {activeWord.phraseTranslation.translation_tr}
                </p>
              </div>
            ) : null}

            {activeWord.phraseTranslation && activeWord.phraseTranslation.word_by_word.length > 1 ? (
              <div className="space-y-1.5">
                <p className="font-bold text-stone-700 dark:text-stone-300 text-[11px] uppercase tracking-wide">
                  Kelime Kelime Manaları ({activeWord.phraseTranslation.word_by_word.length} kelime):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
                  {activeWord.phraseTranslation.word_by_word.map((wb, wIdx) => (
                    <button
                      key={wIdx}
                      type="button"
                      onClick={() => void handleArabicSelection(wb.word_ar)}
                      className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white/90 dark:bg-stone-800 px-3 py-2 text-left hover:border-amber-400 transition shadow-2xs"
                    >
                      <span dir="rtl" lang="ar" className="font-arabic text-lg font-bold text-rubric-800 dark:text-amber-300 shrink-0">
                        {wb.word_ar}
                      </span>
                      <span className="text-stone-800 dark:text-stone-200 text-xs font-medium line-clamp-2 text-right">
                        {wb.meaning_tr}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {activeWord.meanings.length > 0 ? (
              <div className="space-y-1.5">
                <p className="font-bold text-stone-700 dark:text-stone-300 text-[11px] uppercase tracking-wide">
                  Lügat & Istılah Kayıtları:
                </p>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {activeWord.meanings.slice(0, 4).map((m, mIdx) => (
                    <div key={mIdx} className="rounded-lg bg-white/90 dark:bg-stone-800 p-2.5 border border-stone-200 dark:border-stone-700 shadow-2xs">
                      <span className="font-arabic text-base font-bold text-rubric-800 dark:text-amber-300 mr-2">{m.headword_ar}:</span>
                      <span className="font-semibold text-stone-850 dark:text-stone-100">{m.meaning_tr}</span>
                      <span className="ml-2 text-[10px] text-stone-400 font-sans">({m.source})</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : !activeWord.phraseTranslation?.translation_tr ? (
              <p className="text-stone-500 text-xs">Bu ifade için doğrudan sözlük kaydı bulunamadı.</p>
            ) : null}

            {(activeWord.mufredat || (activeWord.phraseTranslation?.mufredat_notes && activeWord.phraseTranslation.mufredat_notes.length > 0)) && (
              <div className="rounded-xl border border-amber-300/80 bg-white dark:bg-stone-950 p-3 shadow-2xs space-y-2">
                <p className="font-bold text-amber-950 dark:text-amber-300 text-[11px]">
                  Râgıb el-İsfahânî — Müfredâtü Elfâzi'l-Kur'ân:
                </p>
                {activeWord.mufredat ? (
                  <p className="text-stone-800 dark:text-stone-200 leading-relaxed text-xs">
                    {activeWord.mufredat.definition_tr}
                  </p>
                ) : (
                  activeWord.phraseTranslation?.mufredat_notes.slice(0, 2).map((mn, idx) => (
                    <p key={idx} className="text-stone-800 dark:text-stone-200 leading-relaxed text-xs">
                      <strong className="font-arabic text-sm">{mn.word_ar} ({mn.root})</strong> — {mn.title_tr}: {mn.definition_tr}
                    </p>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  function renderTranslation(hadith: Hadith): React.JSX.Element {
    const key = hadithKey(hadith)
    if (hadith.text_tr) {
      return (
        <div className="reader-translation mt-5 border-l-2 border-gold-600/70 pl-4">
          <div className="flex items-center gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-rubric-700">Türkçe çeviri</p>
            <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-800 border border-emerald-200">
              ✓ Hazır Tercüme (Çevrimdışı)
            </span>
          </div>
          <p className="mt-2 max-w-4xl whitespace-pre-line text-base leading-7 text-stone-800">{hadith.text_tr}</p>
          <p className="mt-2 text-[11px] text-stone-500">Kaynak: {hadith.translation_source ?? 'Kaynak bilgisi henüz eklenmedi'}</p>
        </div>
      )
    }
    return (
      <div className="reader-translation reader-translation--missing mt-5 border-l-2 border-stone-300 pl-4">
        {aiTranslations[key] !== undefined ? (
          <>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-rubric-700">Yapay zekâ çevirisi</p>
            <p className="mt-2 max-w-4xl whitespace-pre-line text-base leading-7 text-stone-800">{aiTranslations[key] || 'Çevriliyor…'}</p>
            <p className="mt-2 text-[11px] text-red-700">Bu çeviri kaynak metin değildir; doğrulamadan kullanmayın.</p>
          </>
        ) : null}
        {translationErrors[key] ? <p className="mb-2 text-xs text-red-700">Hata: {translationErrors[key]}</p> : null}
        <button
          type="button"
          onClick={() => void translateWithAi(hadith)}
          disabled={translatingId !== null}
          className="text-xs text-rubric-700 hover:underline disabled:opacity-40"
        >
          {translatingId === key
            ? 'Türkçeye çevriliyor…'
            : cloudConfigured
              ? 'Türkçe kaynak yok — EVREN ile çevir'
              : 'Türkçe kaynak yok — yapay zekâyla çevir'}
        </button>
      </div>
    )
  }

  const currentBook = books.find((b) => b.id === bookId)
  const selectedBook = books.find((b) => b.id === selectedHadith?.book_id)
  const visibleSections = useMemo(
    () =>
      sections.filter((section) =>
        `${section.section_number} ${formatHadithSectionTitle(section.name, section.name_tr)} ${section.name ?? ''}`
          .toLocaleLowerCase('tr')
          .includes(sectionQuery.toLocaleLowerCase('tr'))
      ),
    [sections, sectionQuery]
  )
  const groupedSections = useMemo(() => groupHadithSections(visibleSections), [visibleSections])
  const turkishReadyBooks = useMemo(() => books.filter((b) => isBookTurkishReady(b.id)), [books])
  const arabicOnlyBooks = useMemo(() => books.filter((b) => !isBookTurkishReady(b.id)), [books])

  const topicCoreKeySet = useMemo(
    () => new Set(topicCoreHadiths.map((h) => hadithKey(h))),
    [topicCoreHadiths]
  )

  const topicCombinedHadiths = useMemo(() => {
    const out: Hadith[] = []
    const seen = new Set<string>()
    const add = (h: Hadith): void => {
      const k = hadithKey(h)
      if (seen.has(k)) return
      if (topicBookFilter && h.book_id !== topicBookFilter) return
      if (onlyTurkish && !h.text_tr) return
      if (onlySahihHasan) {
        const g = classifyHadithGrade(h.book_id, h.text_ar, h.text_tr)
        if (g.level === 'daif') return
      }
      seen.add(k)
      out.push(h)
    }
    if (topicPage === 0) {
      for (const h of topicCoreHadiths) add(h)
    }
    for (const h of topicExtraPage?.items ?? []) add(h)
    return out
  }, [topicCoreHadiths, topicExtraPage, topicBookFilter, topicPage, onlyTurkish, onlySahihHasan])

  function filterSections(query: string): void {
    setSectionQuery(query)
    setBrowsePage(0)
    const first = sections.find((section) =>
      `${section.section_number} ${formatHadithSectionTitle(section.name, section.name_tr)} ${section.name ?? ''}`
        .toLocaleLowerCase('tr')
        .includes(query.toLocaleLowerCase('tr'))
    )
    if (first) {
      setSectionNumber(first.section_number)
    } else if (query.trim()) {
      setSectionNumber(null)
    }
    setSelectedHadith(null)
  }

  function toggleGroup(gid: HadithGroupId): void {
    setOpenGroups((cur) => ({ ...cur, [gid]: !cur[gid] }))
  }

  function selectHadith(hadith: Hadith): void {
    resultScrollTop.current = readerRef.current?.parentElement?.scrollTop ?? 0
    setSelectedHadith(hadith)
    setExpanded(false)
    window.requestAnimationFrame(() => readerRef.current?.parentElement?.scrollTo?.({ top: 0, behavior: 'smooth' }))
  }

  function returnToResults(): void {
    setSelectedHadith(null)
    setExpanded(false)
    window.requestAnimationFrame(() => readerRef.current?.parentElement?.scrollTo?.({ top: resultScrollTop.current }))
  }

  function buildHadithAiPrompt(hadith: Hadith): string {
    const bookTitle = books.find((b) => b.id === hadith.book_id)?.title ?? hadith.book_title ?? hadith.book_id
    const secTitle = hadith.section_name ? formatHadithSectionTitle(hadith.section_name) : ''
    return (
      `Şu hadîs-i şerîfi klasik şerh geleneği (Fethu'l-Bârî, Nevevî Şerhi, Aynî Umdetü'l-Kârî) ışığında ilim talebesi için derinlemesine şerh et:\n\n` +
      `Kaynak: ${bookTitle} · Hadis No. ${hadith.hadith_number}${secTitle ? ` (${secTitle})` : ''}\n` +
      `Arapça Metin: ${hadith.text_ar}\n` +
      (hadith.text_tr ? `Türkçe Meal: ${hadith.text_tr}\n\n` : '\n') +
      `Lütfen cevabında:\n` +
      `1. Hadisin ana mesajını ve bağlamını (vürûd sebebi varsa) açıkla.\n` +
      `2. Önemli Arapça lafızların ince manalarını izah et.\n` +
      `3. Bu hadisten çıkan fıkhî ve ahlâkî 3-4 temel dersi madde madde sun.`
    )
  }

  function renderPageControls(data: HadithPage | null, changePage: (page: number) => void): React.JSX.Element | null {
    if (!data || data.total <= data.pageSize) return null
    const pages = Math.ceil(data.total / data.pageSize)
    return (
      <nav aria-label="Hadis sonuç sayfaları" className="mt-6 flex items-center justify-center gap-3 text-sm text-stone-700">
        <button
          type="button"
          disabled={data.page === 0}
          onClick={() => changePage(data.page - 1)}
          className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-rubric-700 hover:border-rubric-600/50 disabled:opacity-40 cursor-pointer"
        >
          ← Önceki Sayfa
        </button>
        <span className="text-xs font-medium text-stone-500">
          Sayfa {data.page + 1} / {pages} · {data.total.toLocaleString('tr-TR')} hadis
        </span>
        <button
          type="button"
          disabled={data.page >= pages - 1}
          onClick={() => changePage(data.page + 1)}
          className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-rubric-700 hover:border-rubric-600/50 disabled:opacity-40 cursor-pointer"
        >
          Sonraki Sayfa →
        </button>
      </nav>
    )
  }

  function renderReadingToolbar(
    title: string,
    subtitle: string | null,
    countText?: string,
    extraControl?: React.ReactNode
  ): React.JSX.Element {
    return (
      <div className="mb-4 rounded-2xl border border-stone-200 bg-stone-50/90 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-serif text-lg font-semibold text-stone-900 leading-snug">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-xs text-stone-500">{subtitle}</p> : null}
          </div>
          {countText ? (
            <span className="shrink-0 rounded-full border border-stone-200 bg-white px-3 py-1 text-[11px] font-semibold text-stone-600">
              {countText}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-stone-200/80 pt-3">
          {/* Reading view toggles */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex rounded-xl border border-stone-200 bg-white p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setReadDisplayMode('both')}
                aria-pressed={readDisplayMode === 'both'}
                className={`rounded-lg px-2.5 py-1 font-medium transition cursor-pointer ${
                  readDisplayMode === 'both' ? 'bg-rubric-700 text-white' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Arapça + Türkçe
              </button>
              <button
                type="button"
                onClick={() => setReadDisplayMode('tr_only')}
                aria-pressed={readDisplayMode === 'tr_only'}
                className={`rounded-lg px-2.5 py-1 font-medium transition cursor-pointer ${
                  readDisplayMode === 'tr_only' ? 'bg-rubric-700 text-white' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Sadece Türkçe
              </button>
            </div>
            {readDisplayMode === 'both' ? (
              <button
                type="button"
                onClick={() => setHideSanad((v) => !v)}
                aria-pressed={hideSanad}
                className={`rounded-xl border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  hideSanad
                    ? 'border-rubric-600 bg-rubric-50 text-rubric-700 font-semibold'
                    : 'border-stone-200 bg-white text-stone-600 hover:text-stone-900'
                }`}
                title="Uzun râvî zincirini (senedi) gizleyip doğrudan Peygamber Efendimiz’in sözüne odaklan"
              >
                {hideSanad ? '✓ Sened Gizli (Sadece Metin)' : 'Senedi Gizle'}
              </button>
            ) : null}
          </div>

          {/* Quality & Language Filters */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {extraControl}
            <label className="inline-flex items-center gap-1.5 font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyTurkish}
                onChange={(e) => setOnlyTurkish(e.target.checked)}
                className="rounded text-rubric-700"
              />
              Yalnızca Türkçe
            </label>
            <label className="inline-flex items-center gap-1.5 font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlySahihHasan}
                onChange={(e) => setOnlySahihHasan(e.target.checked)}
                className="rounded text-emerald-700"
              />
              Sahîh &amp; Hasen
            </label>
          </div>
        </div>
      </div>
    )
  }

  function renderResult(hadith: Hadith, isCoreTopic = false): React.JSX.Element {
    const key = hadithKey(hadith)
    const bookLabel = books.find((b) => b.id === hadith.book_id)?.title ?? hadith.book_title ?? hadith.book_id
    const sectionLabel = hadith.section_name ? formatHadithSectionTitle(hadith.section_name) : null
    const segmented = segmentArabicHadith(hadith.text_ar)
    const showArabic = readDisplayMode === 'both' && Boolean(hadith.text_ar)
    const arabicToShow = hideSanad && segmented.sanad ? segmented.matn : hadith.text_ar
    const gradeInfo =
      hadith.book_id === 'bukhari' || hadith.book_id === 'muslim'
        ? { label: '✓ Sahîhayn', cls: 'border-emerald-300/70 bg-emerald-50 text-emerald-800' }
        : hadith.grades && hadith.grades.length > 0
          ? { label: hadith.grades[0].grade, cls: 'border-amber-300/70 bg-amber-50 text-amber-900' }
          : (() => {
              const g = classifyHadithGrade(hadith.book_id, hadith.text_ar, hadith.text_tr)
              return { label: g.label, cls: g.badgeClass }
            })()

    return (
      <li key={key} className="home-card rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 transition hover:border-rubric-600/40">
        {/* Card Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 pb-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-rubric-700">
              {bookLabel} · Hadis {hadith.hadith_number}
            </span>
            {sectionLabel ? (
              <span className="text-stone-500">· {sectionLabel}</span>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {isCoreTopic ? (
              <span className="rounded-full border border-rubric-600/40 bg-rubric-50 px-2 py-0.5 text-[10px] font-bold text-rubric-700">
                ★ Temel Hadis
              </span>
            ) : null}
            <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${gradeInfo.cls}`}>
              {gradeInfo.label}
            </span>
          </div>
        </div>

        {/* Arabic Text (Breathable & Clickable) */}
        {showArabic ? (
          <div className="mt-4 rounded-xl border border-stone-200/80 bg-stone-50/70 px-4 py-4 sm:px-6 sm:py-5" dir="rtl" lang="ar">
            {hideSanad && segmented.sanad ? (
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-sans text-stone-400" dir="ltr">
                <span>Sened gizli — doğrudan metin</span>
              </div>
            ) : null}
            <p
              className="text-right font-arabic leading-[2.15] text-stone-900"
              style={{ fontSize: 'calc(1.32rem * var(--arabic-scale, 1))' }}
            >
              <InteractiveHadithArabicText
                text={arabicToShow}
                contextTr={hadith.text_tr}
                onSelect={handleArabicSelection}
              />
            </p>
          </div>
        ) : null}

        {/* Full Turkish Translation (No truncation!) */}
        {hadith.text_tr ? (
          <div className="mt-4 border-l-2 border-rubric-600/60 pl-4">
            <p className="whitespace-pre-line text-[15px] sm:text-base leading-[1.85] text-stone-800">
              {hadith.text_tr}
            </p>
            {hadith.translation_source ? (
              <p className="mt-1.5 text-[11px] text-stone-500">
                Kaynak: {hadith.translation_source}
              </p>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 border-l-2 border-stone-300 pl-4">
            {aiTranslations[key] !== undefined ? (
              <p className="whitespace-pre-line text-[15px] leading-[1.8] text-stone-800">
                {aiTranslations[key] || 'Türkçeye çevriliyor…'}
              </p>
            ) : (
              <button
                type="button"
                onClick={() => void translateWithAi(hadith)}
                disabled={translatingId !== null}
                className="text-xs font-semibold text-rubric-700 hover:underline disabled:opacity-40 cursor-pointer"
              >
                {translatingId === key
                  ? 'Türkçeye çevriliyor…'
                  : 'Türkçe tercüme yok — Yapay Zekâ ile hemen çevir →'}
              </button>
            )}
          </div>
        )}

        {/* Clean Action Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200/70 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {hadith.text_ar ? (
              <button
                type="button"
                onClick={() =>
                  void handleArabicSelection(
                    hideSanad && segmented.sanad ? segmented.matn : hadith.text_ar,
                    hadith.text_tr ? `${hadith.text_ar}|||${hadith.text_tr}` : undefined
                  )
                }
                className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-700 hover:border-rubric-600/40 hover:text-rubric-700 transition cursor-pointer"
              >
                Kelime Analizi
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => void copyHadithToClipboard(hadith)}
              className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-700 hover:border-rubric-600/40 hover:text-rubric-700 transition cursor-pointer"
            >
              {copiedHadith === hadith.hadith_number ? '✓ Kopyalandı' : 'Kopyala'}
            </button>
            <button
              type="button"
              onClick={() => {
                const turkishText = hadith.text_tr?.trim() || aiTranslations[key]?.trim() || ''
                setShareCardData({
                  kind: 'hadith',
                  badge: 'Hadîs-i Şerîf',
                  reference: `${bookLabel} · Hadis No. ${hadith.hadith_number}`,
                  arabic: hadith.text_ar,
                  turkish: turkishText || 'Hadis metni',
                  filenameSlug: `hadis-${hadith.book_id}-${hadith.hadith_number}`
                })
              }}
              className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-700 hover:border-rubric-600/40 hover:text-rubric-700 transition cursor-pointer"
            >
              Kart Paylaş
            </button>
            {onSummarize ? (
              <button
                type="button"
                onClick={() => onSummarize(buildHadithAiPrompt(hadith))}
                className="rounded-lg border border-rubric-600/30 bg-rubric-50 px-2.5 py-1 text-xs font-semibold text-rubric-700 hover:bg-rubric-100 transition cursor-pointer"
              >
                AI Şerh Et
              </button>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => selectHadith(hadith)}
            className="inline-flex items-center gap-1 rounded-lg border border-rubric-600/40 bg-white px-3 py-1 text-xs font-semibold text-rubric-700 hover:bg-rubric-50 transition cursor-pointer"
          >
            <span>Derin İncele (Şerh · İsnad · Not)</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </li>
    )
  }

  const [copiedIsnadHadith, setCopiedIsnadHadith] = useState<number | null>(null)
  const [shareCardData, setShareCardData] = useState<ShareCardData | null>(null)

  async function copyHadithToClipboard(hadith: Hadith): Promise<void> {
    const bookName = selectedBook?.title ?? hadith.book_title ?? hadith.book_id
    const content = `${hadith.text_ar}\n\n${hadith.text_tr ? `"${hadith.text_tr}"\n\n` : ''}(${bookName}, Hadis No: ${hadith.hadith_number}${hadith.section_name ? ` · ${formatHadithSectionTitle(hadith.section_name)}` : ''})`
    try {
      await navigator.clipboard.writeText(content)
      setCopiedHadith(hadith.hadith_number)
      setTimeout(() => setCopiedHadith(null), 2000)
    } catch {
      // ignore
    }
  }

  async function copyHadithIsnad(hadith: Hadith): Promise<void> {
    const citation = formatIsnadHadith({
      bookId: hadith.book_id,
      bookTitle: selectedBook?.title ?? hadith.book_title,
      sectionName: hadith.section_name ? formatHadithSectionTitle(hadith.section_name) : null,
      hadithNumber: hadith.hadith_number
    })
    try {
      await navigator.clipboard.writeText(citation)
      setCopiedIsnadHadith(hadith.hadith_number)
      setTimeout(() => setCopiedIsnadHadith(null), 2000)
    } catch {
      // ignore
    }
  }

  function renderHadithCard(hadith: Hadith): React.JSX.Element {
    const segmented = segmentArabicHadith(hadith.text_ar)
    const hasSanad = Boolean(segmented.sanad)

    return (
      <article key={`${hadith.book_id}:${hadith.hadith_number}`} className="reader-hadith">
        {/* Top bar with meta, Müttefekun Aleyh, typography split toggle */}
        <div className="reader-hadith__meta mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
          <div className="flex flex-wrap items-center gap-2 text-sm text-stone-600">
            <span className="font-semibold">{selectedBook?.title ?? hadith.book_title ?? hadith.book_id} · Hadis No. {hadith.hadith_number}</span>
            {hadith.section_name ? <span> · {formatHadithSectionTitle(hadith.section_name)}</span> : null}
            {hadith.reference_book !== null && hadith.reference_hadith !== null ? (
              <span> · Kaynak ref. {hadith.reference_book}:{hadith.reference_hadith}</span>
            ) : null}
            {hadith.book_id === 'bukhari' || hadith.book_id === 'muslim' ? (
              <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                ✓ Sahîh (Sahîhayn)
              </span>
            ) : hadith.grades && hadith.grades.length > 0 ? (
              <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                {hadith.grades[0].grade}
              </span>
            ) : (() => {
              const g = classifyHadithGrade(hadith.book_id, hadith.text_ar, hadith.text_tr)
              return (
                <span
                  title={g.detail}
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${g.badgeClass}`}
                >
                  {g.label}
                </span>
              )
            })()}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void copyHadithToClipboard(hadith)}
              className="rounded-sm border border-stone-300 bg-white px-2.5 py-1 text-xs text-stone-700 hover:bg-stone-100 transition-colors"
              title="Hadis Arapça metni ve Türkçe tercümesini panoya kopyala"
            >
              {copiedHadith === hadith.hadith_number ? '✓ Kopyalandı' : 'Kopyala'}
            </button>
            <button
              type="button"
              onClick={() => void copyHadithIsnad(hadith)}
              className="rounded-sm border border-stone-300 bg-white px-2.5 py-1 text-xs text-rubric-800 hover:bg-rubric-50 transition-colors cursor-pointer"
              title="İSNAD 2 akademik dipnot künyesini kopyala"
            >
              {copiedIsnadHadith === hadith.hadith_number ? '✓ İSNAD Kopyalandı' : 'İSNAD Künye'}
            </button>
            <button
              type="button"
              onClick={() => {
                const turkishText =
                  hadith.text_tr?.trim() ||
                  aiTranslations[`${hadith.book_id}:${hadith.hadith_number}`]?.trim() ||
                  ''
                setShareCardData({
                  kind: 'hadith',
                  badge: 'Hadîs-i Şerîf',
                  reference: `${selectedBook?.title ?? hadith.book_title ?? hadith.book_id} · Hadis No. ${hadith.hadith_number}`,
                  arabic: hadith.text_ar,
                  turkish: turkishText || 'Hadis metni',
                  filenameSlug: `hadis-${hadith.book_id}-${hadith.hadith_number}`
                })
              }}
              className="rounded-sm border border-emerald-500/50 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 transition-colors cursor-pointer"
              title="Bu hadisten PNG görsel paylaşım kartı oluştur"
            >
              Kart Paylaş
            </button>
            {hasSanad ? (
              <button
                type="button"
                onClick={() => setSeparateSanadMatn((v) => !v)}
                className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                  separateSanadMatn ? 'border-amber-400 bg-amber-50 text-amber-900' : 'border-stone-300 bg-white text-stone-600'
                }`}
                title="Sened (Râvî zinciri) ile Peygamber Efendimiz'in sözünü görsel olarak ayır"
              >
                {separateSanadMatn ? 'Sened/Metin Ayrımı: Açık' : 'Sened/Metin Ayrımı: Kapalı'}
              </button>
            ) : null}
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((current) => !current)}
              className="rounded-sm border border-stone-300 px-3 py-1 text-xs text-rubric-700 hover:bg-stone-200"
            >
              {expanded ? 'Kaynakları Gizle' : 'Kaynak ve Değerlendirme'}
            </button>
          </div>
        </div>

        {/* Tahrîc & Müttefekun Aleyh (Cross-collection correlation) */}
        {crossRef ? (
          <div className="mb-4 rounded-sm border border-amber-300 bg-amber-50/70 p-3.5 text-sm text-amber-950">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {crossRef.is_muttafaq_alayh ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                    Müttefekun Aleyh (Buhârî & Müslim İttifakı)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-stone-200 px-2.5 py-0.5 text-xs font-semibold text-stone-800">
                    Çapraz Tahrîc Rivayeti
                  </span>
                )}
                <span className="font-medium text-xs">{crossRef.title_tr}</span>
              </div>
            </div>
            {crossRef.matches.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="text-xs text-amber-800">Diğer Kütüb-i Sitte Rivayetleri:</span>
                {crossRef.matches.map((m) => {
                  const isCurrent = m.book_id === hadith.book_id && m.hadith_number === hadith.hadith_number
                  if (isCurrent) return null
                  return (
                    <button
                      key={`${m.book_id}:${m.hadith_number}`}
                      type="button"
                      onClick={() => setComparingMatch(m)}
                      className="rounded border border-amber-400 bg-white px-2 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100 transition-colors"
                    >
                      {m.book_title} No. {m.hadith_number} ile Karşılaştır </button>
                  )
                })}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Memorization / Tefekkür quick actions */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded bg-stone-100 px-3 py-2 text-xs">
          <span className="font-medium text-stone-700">Ezber & Tefekkür Durumu:</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void updateMemorization(hadith, memorizeStatus === 'memorized' ? null : 'memorized')}
              className={`rounded px-2 py-1 font-semibold transition-colors ${
                memorizeStatus === 'memorized' ? 'bg-emerald-700 text-white' : 'bg-white border border-stone-300 text-emerald-800 hover:bg-emerald-50'
              }`}
            >
              ✓ Ezberledim
            </button>
            <button
              type="button"
              onClick={() => void updateMemorization(hadith, memorizeStatus === 'reviewing' ? null : 'reviewing')}
              className={`rounded px-2 py-1 font-semibold transition-colors ${
                memorizeStatus === 'reviewing' ? 'bg-amber-700 text-white' : 'bg-white border border-stone-300 text-amber-800 hover:bg-amber-50'
              }`}
            >
              Tekrar Ediliyor
            </button>
            <button
              type="button"
              onClick={() => void updateMemorization(hadith, memorizeStatus === 'to_memorize' ? null : 'to_memorize')}
              className={`rounded px-2 py-1 font-semibold transition-colors ${
                memorizeStatus === 'to_memorize' ? 'bg-blue-700 text-white' : 'bg-white border border-stone-300 text-blue-800 hover:bg-blue-50'
              }`}
            >
              Ezber Listesine Ekle
            </button>
          </div>
        </div>

        {renderActiveWordCard()}

        {/* Arabic text with Sanad & Matn typographic distinction */}
        {separateSanadMatn && segmented.sanad ? (
          <div className="my-4 rounded-sm border border-stone-200 bg-mushaf-50 p-6 sm:p-8" dir="rtl" lang="ar">
            <div className="mb-4 rounded bg-stone-100/70 p-4 border border-stone-200/60">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="block text-[11px] font-sans font-semibold uppercase tracking-wider text-stone-500">
                  Râvî Zinciri (İsnad / Sened)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowIsnadTree((v) => !v)}
                    className="rounded border border-amber-300 bg-white/90 hover:bg-amber-100 px-2.5 py-0.5 text-xs font-sans font-semibold text-amber-900 transition shadow-2xs cursor-pointer"
                  >
                    {showIsnadTree ? 'İsnad Şemasını Kapat' : 'Görsel Râvî Silsilesi / Ricâl Şeması'}
                  </button>
                  <span className="text-[10px] font-sans text-stone-400">Kelimeye tıkla veya cümle seç</span>
                </div>
              </div>
              <p className="font-arabic text-lg italic text-stone-600 leading-[2.1]">
                <InteractiveHadithArabicText
                  text={segmented.sanad}
                  contextTr={hadith.text_tr}
                  onSelect={handleArabicSelection}
                />
              </p>

              {/* Visual Isnad Flowchart / Ricâl Ağacı */}
              {showIsnadTree && (
                <div className="mt-4 pt-3 border-t border-stone-200/80 bg-white/80 dark:bg-stone-900/80 p-3 rounded-xl border border-stone-200 dark:border-stone-700" dir="ltr">
                  <p className="text-xs font-bold text-amber-900 dark:text-amber-300 mb-2.5 flex items-center gap-1.5">
                    <span>Râvî İsnad Silsilesi &amp; Rivayet Akışı (Ricâl Haritası)</span>
                    <span className="text-[10px] text-stone-400 font-normal">(Râvîlerin üzerine tıklayarak tercüme-i hallerini açabilirsiniz)</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2 overflow-x-auto pb-2">
                    {parseIsnadChain(segmented.sanad, currentBook?.title ?? null, narratorsList).map((node, i, arr) => (
                      <div key={i} className="flex items-center gap-2">
                        <div
                          onClick={() => {
                            if (node.matchedNarrator) {
                              setSelectedNarrator(node.matchedNarrator)
                            }
                          }}
                          className={`rounded-xl border p-2.5 text-left transition-all shadow-2xs ${
                            node.matchedNarrator
                              ? 'cursor-pointer hover:border-amber-500 hover:shadow-md bg-stone-50 dark:bg-stone-800 border-amber-300/80'
                              : node.generation === 'Nübüvvet'
                              ? 'bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 border-emerald-400 text-emerald-950 dark:text-emerald-100 font-bold'
                              : 'bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[10px] font-bold text-rubric-700 dark:text-rubric-400">
                              #{i + 1}
                            </span>
                            {node.generation && (
                              <span className="rounded bg-amber-100 dark:bg-amber-900/50 px-1.5 py-0.5 text-[9px] font-semibold text-amber-900 dark:text-amber-200">
                                {node.generation}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate max-w-[150px]" title={node.name}>
                            {node.name}
                          </p>
                          {node.nameAr && (
                            <p className="font-arabic text-sm text-stone-600 dark:text-stone-400 truncate max-w-[150px]" dir="rtl" title={node.nameAr}>
                              {node.nameAr}
                            </p>
                          )}
                          <div className="mt-1 flex flex-wrap gap-1 text-[9px]">
                            {node.reliability && (
                              <span className="rounded bg-emerald-50 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 px-1 py-0.5 font-medium">
                                {node.reliability}
                              </span>
                            )}
                            {node.deathYear && (
                              <span className="rounded bg-stone-100 dark:bg-stone-700 text-stone-600 dark:text-stone-300 px-1 py-0.5 font-mono">
                                v. H. {node.deathYear}
                              </span>
                            )}
                          </div>
                        </div>
                        {i < arr.length - 1 && (
                          <span className="text-stone-400 dark:text-stone-500 font-bold text-sm select-none" aria-hidden="true">
                            →
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="rounded-xl bg-amber-50/50 p-3.5 sm:p-5 border border-amber-200/60 shadow-inner">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="block text-[11px] font-sans font-semibold uppercase tracking-wider text-rubric-700">
                  Kavl-i Şerîf (Hadis Metni)
                </span>
                <button
                  type="button"
                  onClick={() => void handleArabicSelection(segmented.matn, hadith.text_tr ? `${segmented.matn}|||${hadith.text_tr}` : undefined)}
                  className="inline-flex h-7 items-center rounded-lg border border-amber-300 bg-white/80 hover:bg-amber-100 px-2.5 text-[10px] font-sans font-semibold text-amber-900 transition"
                >
                  Metni Kelime Kelime Çözümle
                </button>
              </div>
              <p
                className="font-arabic font-bold text-stone-950 leading-[2.4] text-center"
                style={{ fontSize: 'var(--arabic-ayat)' }}
              >
                <InteractiveHadithArabicText
                  text={segmented.matn}
                  contextTr={hadith.text_tr}
                  onSelect={handleArabicSelection}
                />
              </p>
            </div>
          </div>
        ) : (
          <div className="my-3 bg-mushaf-50 px-3.5 py-5 sm:px-10 sm:py-8 rounded-xl border border-stone-200/80">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5" dir="ltr">
              <span className="text-[10px] font-sans text-stone-500">
                İpucu: Arapça kelimenin üzerine dokunarak manasını görebilirsiniz.
              </span>
              <button
                type="button"
                onClick={() => void handleArabicSelection(hadith.text_ar, hadith.text_tr ? `${hadith.text_ar}|||${hadith.text_tr}` : undefined)}
                className="inline-flex h-7 items-center rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-2.5 text-[10px] font-sans font-semibold text-amber-900 transition"
              >
                Hadisi Kelime Kelime Çözümle
              </button>
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="reader-arabic text-center font-arabic leading-[2.35] text-stone-950"
              style={{ fontSize: 'var(--arabic-ayat)' }}
            >
              <InteractiveHadithArabicText
                text={hadith.text_ar}
                contextTr={hadith.text_tr}
                onSelect={handleArabicSelection}
              />
            </p>
          </div>
        )}

        {renderTranslation(hadith)}

        {/* Side-by-side Cross-reference Comparison Modal / Drawer */}
        {comparingMatch ? (
          <div className="my-5 rounded-xl border-2 border-amber-400 bg-stone-50 p-3.5 sm:p-5 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-3">
              <div>
                <h3 className="font-bold text-base text-stone-900">Çapraz Rivayet ve Lafız Karşılaştırması</h3>
                <p className="text-xs text-stone-600">
                  {selectedBook?.title ?? hadith.book_title} Hadis No. {hadith.hadith_number} ⟷ {comparingMatch.book_title} Hadis No. {comparingMatch.hadith_number}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setComparingMatch(null)}
                className="rounded border border-stone-300 bg-white px-3 py-1 text-xs text-stone-700 hover:bg-stone-200"
              >
                Kapat </button>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded border border-stone-300 bg-white p-3.5">
                <span className="block text-xs font-bold text-rubric-700">{selectedBook?.title ?? hadith.book_title} (Bu Hadis)</span>
                <p dir="rtl" lang="ar" className="mt-2 text-right font-arabic text-base leading-relaxed text-stone-900">{hadith.text_ar}</p>
                {hadith.text_tr ? <p className="mt-2 text-xs leading-5 text-stone-700 border-t pt-2">{hadith.text_tr}</p> : null}
              </div>
              <div className="rounded border border-amber-300 bg-amber-50/50 p-3.5">
                <span className="block text-xs font-bold text-amber-900">{comparingMatch.book_title} (No. {comparingMatch.hadith_number})</span>
                {comparingMatch.text_tr ? (
                  <p className="mt-2 text-xs leading-5 text-stone-800">{comparingMatch.text_tr}</p>
                ) : (
                  <p className="mt-2 text-xs italic text-stone-500">Tercüme kaydı bu rivayette ayrıca belirtilmedi.</p>
                )}
                {comparingMatch.notes_tr ? (
                  <div className="mt-3 rounded bg-white p-2.5 border border-amber-200 text-xs text-amber-950">
                    <span className="font-bold block mb-1">Rivayet & Lafız Farkı Notu:</span>
                    {comparingMatch.notes_tr}
                  </div>
                ) : null}
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      window.api.getHadithByNumber(comparingMatch.book_id, comparingMatch.hadith_number).then((h) => {
                        if (h) {
                          setComparingMatch(null)
                          selectHadith(h)
                        }
                      })
                    }}
                    className="rounded bg-amber-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-900 transition-colors"
                  >
                    Bu Rivayete Git →
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Ayet-Hadis Çapraz Bağlantıları (Kur'an Âyetleri) */}
        {linkedAyahs.length > 0 ? (
          <div className="my-4 rounded-sm border border-emerald-300 bg-emerald-50/70 p-4 text-emerald-950">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-bold text-sm text-emerald-900">Bu Hadis-i Şerif ile İlgili Kur'ân-ı Kerîm Ayetleri</span>
              <span className="rounded bg-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-900">{linkedAyahs.length} Âyet</span>
            </div>
            <div className="space-y-2.5">
              {linkedAyahs.map((link) => (
                <div key={link.id} className="rounded border border-emerald-200 bg-white p-3 text-xs">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-emerald-900">{link.surah}. Sûre, {link.ayah}. Âyet</span>
                    {link.relationship_type ? (
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] uppercase font-semibold text-emerald-800">
                        {link.relationship_type === 'tefsir' ? 'Tefsir/Açıklama' : link.relationship_type === 'hukum' ? 'Ahkâm' : link.relationship_type === 'fazilet' ? 'Fazilet' : 'Nüzul Sebebi'}
                      </span>
                    ) : null}
                  </div>
                  {link.ayah_text_uthmani ? (
                    <p dir="rtl" lang="ar" className="font-arabic text-base text-stone-900 my-1 leading-relaxed text-right">{link.ayah_text_uthmani}</p>
                  ) : null}
                  {link.note_tr ? (
                    <p className="text-stone-700 leading-normal mt-1 text-[11px]"><strong className="text-stone-900">İrtibat:</strong> {link.note_tr}</p>
                  ) : null}
                  {onGoToAyah ? (
                    <div className="mt-2 pt-1 border-t border-emerald-100 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onGoToAyah(link.surah, link.ayah)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline"
                      >
                        Mushaf'ta Âyeti Aç ({link.surah}:{link.ayah}) →
                      </button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {expanded ? (
          <div className="reader-source-details mt-4 rounded-sm border border-stone-300 bg-stone-50 px-4 py-4 text-sm text-stone-700">
            <p className="font-semibold">Kaynak: {selectedBook?.title ?? hadith.book_title ?? hadith.book_id}</p>
            {selectedBook?.author ? <p>Müellif: {selectedBook.author}{selectedBook.death_year_hijri ? ` (ö. ${selectedBook.death_year_hijri} H)` : ''}</p> : null}
            <p>Metin dili: Arapça. {hadith.text_tr ? `Türkçe tercüme kaydı: ${hadith.translation_source ?? 'kaynağı belirtilmemiş'}.` : 'Kayıtlı Türkçe tercüme yok.'}</p>
            {hadith.section_name ? <p>Bölüm başlığı (kaynak dilinde): {hadith.section_name}</p> : null}
            {hadith.reference_book !== null && hadith.reference_hadith !== null ? (
              <p>Kaynak numaralandırması: kitap {hadith.reference_book}, hadis {hadith.reference_hadith}</p>
            ) : <p>Bu kayıtta ayrı bir kaynak içi referans sağlanmamış.</p>}
            {hadith.grades && hadith.grades.length > 0 ? (
              <div className="mt-2">
                <p className="font-semibold">Kaynak verideki değerlendirmeler</p>
                <ul className="list-inside list-disc">
                  {hadith.grades.map((grade, index) => <li key={`${grade.grader}:${grade.grade}:${index}`}>{grade.grade} - {grade.grader}{grade.source_url ? <> | <a className="text-rubric-700 underline" href={grade.source_url}>kaynak</a></> : null}</li>)}
                </ul>
                <p className="mt-1 text-xs text-stone-500">Bu notlar kaynakta belirtilen âlimlere aittir; uygulamanın kendi hükmü değildir.</p>
              </div>
            ) : hadith.book_id === 'bukhari' || hadith.book_id === 'muslim' ? (
              <p className="mt-2 text-sm font-medium text-emerald-800">
                Sıhhat Derecesi: Sahîh — Sahîhayn (Buhârî ve Müslim) müsned rivayetleri İslâm ulemâsının telakkî bi'l-kabûlü ile sahîh kabul edilmiştir.
              </p>
            ) : <p className="mt-2 text-sm text-stone-600">Kaynak veride bu hadis için ayrı bir tahric veya sıhhat notu yok.</p>}
            <p className="mt-2">Edisyon / numaralandırma: {selectedBook?.edition_label || 'Kaynak veride doğrulanmış baskı bilgisi yok'}</p>
            <p className="mt-1">Dijital veri kökeni: {selectedBook?.source_url ? <a className="text-rubric-700 underline" href={selectedBook.source_url}>{selectedBook.source_name ?? selectedBook.source_url}</a> : 'Kaynak veride belirtilmemiş'}</p>
            {selectedBook?.license_note ? <p className="mt-1 text-xs text-stone-500">{selectedBook.license_note}</p> : null}
          </div>
        ) : null}

        <HadithCommentary bookId={hadith.book_id} hadithNumber={hadith.hadith_number} />
        <div className="mt-5 border-t border-stone-200 pt-3">
          <NotesBookmark
            targetType="hadith"
            targetId={`${hadith.book_id}:${hadith.hadith_number}`}
            snippet={{
              arabicText: hadith.text_ar || undefined,
              turkishText: hadith.text_tr || undefined,
              sourceTitle: `${selectedBook?.title ?? hadith.book_id} — No. ${hadith.hadith_number}`
            }}
          />
        </div>
      </article>
    )
  }

  // Filter items in browse & search tabs by Turkish translation and Sahih/Hasan grade
  const displayedHadiths = (hadiths?.items ?? []).filter((h) => {
    if (onlyTurkish && !h.text_tr) return false
    if (onlySahihHasan) {
      const g = classifyHadithGrade(h.book_id, h.text_ar, h.text_tr)
      if (g.level === 'daif') return false
    }
    return true
  })

  const displayedSearchItems = (searchResults?.items ?? []).filter((h) => {
    if (onlyTurkish && !h.text_tr) return false
    if (!onlySahihHasan) return true
    const g = classifyHadithGrade(h.book_id, h.text_ar, h.text_tr)
    return g.level !== 'daif'
  })

  // Active list for Prev/Next stepping in detail view
  const activeDetailList =
    view === 'topics'
      ? topicCombinedHadiths
      : view === 'search'
        ? displayedSearchItems
        : displayedHadiths

  const activeDetailIndex = selectedHadith
    ? activeDetailList.findIndex(
        (h) => h.book_id === selectedHadith.book_id && h.hadith_number === selectedHadith.hadith_number
      )
    : -1

  function stepDetailHadith(delta: -1 | 1): void {
    if (!selectedHadith) return
    if (activeDetailIndex >= 0) {
      const target = activeDetailList[activeDetailIndex + delta]
      if (target) {
        setSelectedHadith(target)
        setExpanded(false)
        window.requestAnimationFrame(() => readerRef.current?.parentElement?.scrollTo?.({ top: 0, behavior: 'smooth' }))
        return
      }
    }
    const nextNo = selectedHadith.hadith_number + delta
    if (nextNo >= 1 && typeof window.api.getHadithByNumber === 'function') {
      window.api.getHadithByNumber(selectedHadith.book_id, nextNo).then((h) => {
        if (h) {
          setSelectedHadith(h)
          setExpanded(false)
          window.requestAnimationFrame(() => readerRef.current?.parentElement?.scrollTo?.({ top: 0, behavior: 'smooth' }))
        }
      })
    }
  }

  useEffect(() => {
    if (!selectedHadith) return
    function onKeyDown(e: KeyboardEvent): void {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        stepDetailHadith(-1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        stepDetailHadith(1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  // --- VIEW: Detail Single Hadith ---
  if (selectedHadith) {
    const canPrev = activeDetailIndex > 0 || (activeDetailIndex === -1 && selectedHadith.hadith_number > 1)
    const canNext =
      (activeDetailIndex >= 0 && activeDetailIndex < activeDetailList.length - 1) ||
      activeDetailIndex === -1
    const formattedDetailSection = selectedHadith.section_name
      ? formatHadithSectionTitle(selectedHadith.section_name)
      : ''

    return (
      <div ref={readerRef} className="reader-screen reader-screen--hadith mx-auto max-w-5xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={returnToResults}
            className="reader-back inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-stone-50 px-4 py-2 text-xs sm:text-sm font-semibold text-rubric-700 hover:bg-stone-200 cursor-pointer"
          >
            <span aria-hidden="true">←</span>
            {view === 'search'
              ? searchResults
                ? `Arama sonuçlarına dön (${searchResults.total})`
                : 'Hadis aramaya dön'
              : view === 'topics' && activeTopic
                ? `${activeTopic.title} konusuna dön`
                : 'Listeye dön'}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {onSummarize ? (
              <button
                type="button"
                onClick={() => onSummarize(buildHadithAiPrompt(selectedHadith))}
                className="rounded-xl border border-rubric-600/40 bg-rubric-50 px-3 py-2 text-xs font-semibold text-rubric-700 hover:bg-rubric-100 cursor-pointer"
              >
                AI ile Şerh &amp; Ders Çıkar
              </button>
            ) : null}
            <div className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 p-1 text-xs">
              <button
                type="button"
                disabled={!canPrev}
                onClick={() => stepDetailHadith(-1)}
                className="rounded-lg px-2.5 py-1.5 font-semibold text-stone-700 hover:bg-white hover:text-rubric-700 disabled:opacity-35 cursor-pointer"
                title="Önceki Hadis (←)"
              >
                ← Önceki
              </button>
              {activeDetailIndex >= 0 ? (
                <span className="px-2 text-[11px] font-medium text-stone-500 tabular-nums">
                  {activeDetailIndex + 1} / {activeDetailList.length}
                </span>
              ) : null}
              <button
                type="button"
                disabled={!canNext}
                onClick={() => stepDetailHadith(1)}
                className="rounded-lg px-2.5 py-1.5 font-semibold text-stone-700 hover:bg-white hover:text-rubric-700 disabled:opacity-35 cursor-pointer"
                title="Sonraki Hadis (→)"
              >
                Sonraki →
              </button>
            </div>
          </div>
        </div>

        <header className="reader-heading mb-5">
          <p className="reader-heading__eyebrow text-xs font-semibold tracking-widest text-rubric-700">HADİS ÇALIŞMA MASASI</p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-stone-900">
            {selectedBook?.title ?? selectedHadith.book_title ?? selectedHadith.book_id}
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            Hadis No. {selectedHadith.hadith_number}
            {formattedDetailSection ? ` · ${formattedDetailSection}` : ''}
          </p>
        </header>

        <section aria-label="Seçilen hadis" className="reader-paper reader-paper--hadith rounded-2xl border border-stone-200 bg-stone-50 p-5 sm:p-9">
          {renderHadithCard(selectedHadith)}
        </section>

        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => stepDetailHadith(-1)}
            className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:border-rubric-600/50 hover:text-rubric-700 disabled:opacity-35 cursor-pointer"
          >
            ← Önceki Hadis
          </button>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => stepDetailHadith(1)}
            className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:border-rubric-600/50 hover:text-rubric-700 disabled:opacity-35 cursor-pointer"
          >
            Sonraki Hadis →
          </button>
        </div>
        {shareCardData && <ShareCardModal data={shareCardData} onClose={() => setShareCardData(null)} />}
      </div>
    )
  }

  // Filter Nawawi Forty hadiths
  const filteredNawawi = nawawiList.filter((n) => {
    if (!nawawiFilter.trim()) return true
    const q = nawawiFilter.toLocaleLowerCase('tr')
    return (
      String(n.hadith_no).includes(q) ||
      n.title_tr.toLocaleLowerCase('tr').includes(q) ||
      (n.narrator && n.narrator.toLocaleLowerCase('tr').includes(q)) ||
      n.text_tr.toLocaleLowerCase('tr').includes(q)
    )
  })

  // Filter memorized list
  const filteredMemorized = memorizedList.filter((m) => {
    if (memorizeFilter === 'all') return true
    return m.status === memorizeFilter
  })

  const topicCategories = ['Tümü', ...Array.from(new Set(HADITH_STUDY_TOPICS.map((t) => t.category)))]
  const filteredTopics = HADITH_STUDY_TOPICS.filter((t) => {
    if (topicCategoryFilter !== 'Tümü' && t.category !== topicCategoryFilter) return false
    if (!topicSearchQuery.trim()) return true
    const q = topicSearchQuery.toLocaleLowerCase('tr')
    return (
      t.title.toLocaleLowerCase('tr').includes(q) ||
      t.summary.toLocaleLowerCase('tr').includes(q) ||
      t.category.toLocaleLowerCase('tr').includes(q) ||
      t.searchKeywords.some((kw) => kw.toLocaleLowerCase('tr').includes(q))
    )
  })

  const totalHadithCount = books.reduce((sum, item) => sum + (item.total_hadiths ?? 0), 0)
  const activeSectionObj = sections.find((s) => s.section_number === sectionNumber)
  const activeSectionTitle = activeSectionObj
    ? formatHadithSectionTitle(activeSectionObj.name, activeSectionObj.name_tr)
    : 'Bölümdeki hadisler'
  const currentBookMeta = bookId ? HADITH_BOOK_META[bookId] : undefined

  return (
    <div ref={readerRef} className="kp-screen-enter mx-auto max-w-[1440px]">
      <header className="reader-topbar flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-widest text-rubric-700">HADİS KÜTÜPHANESİ</p>
          <h1 className="mt-0.5 font-serif text-xl sm:text-2xl font-semibold text-stone-900">
            Kütüb-i Sitte, Konulara Göre Çalışma ve Kırk Hadis
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-stone-500">
            {totalHadithCount > 0 ? `${totalHadithCount.toLocaleString('tr-TR')} hadis` : 'Kütüb-i Sitte hadis mecmuası'} · 10 ana çatı altında gruplu Türkçe bablar, 22 çalışma konusu ve akıcı okuma.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setView(view === 'flashcard' ? 'browse' : 'flashcard')
            setSelectedHadith(null)
          }}
          className={`reader-pill border font-semibold transition cursor-pointer ${
            view === 'flashcard'
              ? 'border-rubric-700 bg-rubric-700 text-white'
              : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-rubric-600/40 hover:text-rubric-700'
          }`}
        >
          {view === 'flashcard' ? '← Hadis Okumaya Dön' : 'Ezber & Tekrar Defterim'}
        </button>
      </header>

      {/* Main Mode Tabs — Clean 5-tab layout */}
      <div
        className="mb-6 grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 rounded-2xl border border-stone-200/90 bg-stone-100/80 p-1.5 shadow-2xs backdrop-blur-xs"
        role="tablist"
        aria-label="Hadis gezinme"
      >
        <button
          type="button"
          role="tab"
          aria-selected={view === 'browse'}
          onClick={() => { setView('browse'); setSelectedHadith(null) }}
          className={`flex min-h-[40px] items-center justify-center text-center leading-tight rounded-xl px-3.5 py-1.5 text-xs sm:min-h-0 sm:text-sm font-semibold transition cursor-pointer ${
            view === 'browse' ? 'bg-rubric-700 text-white shadow-xs' : 'text-stone-600 hover:text-stone-900 hover:bg-white/70'
          }`}
        >
          Kitap &amp; Bablar
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'topics'}
          onClick={() => { setView('topics'); setSelectedHadith(null) }}
          className={`flex min-h-[40px] items-center justify-center text-center leading-tight rounded-xl px-3.5 py-1.5 text-xs sm:min-h-0 sm:text-sm font-semibold transition cursor-pointer ${
            view === 'topics' ? 'bg-rubric-700 text-white shadow-xs' : 'text-stone-600 hover:text-stone-900 hover:bg-white/70'
          }`}
        >
          Konulara Göre Çalış
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'nawawi'}
          onClick={() => { setView('nawawi'); setSelectedHadith(null) }}
          className={`flex min-h-[40px] items-center justify-center text-center leading-tight rounded-xl px-3.5 py-1.5 text-xs sm:min-h-0 sm:text-sm font-semibold transition cursor-pointer ${
            view === 'nawawi' ? 'bg-rubric-700 text-white shadow-xs' : 'text-stone-600 hover:text-stone-900 hover:bg-white/70'
          }`}
        >
          İmam Nevevî&apos;nin Kırk Hadis&apos;i
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'cross_matrix'}
          onClick={() => { setView('cross_matrix'); setSelectedHadith(null) }}
          className={`flex min-h-[40px] items-center justify-center text-center leading-tight rounded-xl px-3.5 py-1.5 text-xs sm:min-h-0 sm:text-sm font-semibold transition cursor-pointer ${
            view === 'cross_matrix' ? 'bg-rubric-700 text-white shadow-xs' : 'text-stone-600 hover:text-stone-900 hover:bg-white/70'
          }`}
        >
          Âyet ↔ Hadis Çapraz Matrisi
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'search'}
          onClick={() => { setView('search'); setSelectedHadith(null) }}
          className={`flex min-h-[40px] items-center justify-center text-center leading-tight rounded-xl px-3.5 py-1.5 text-xs sm:min-h-0 sm:text-sm font-semibold transition cursor-pointer ${
            view === 'search' ? 'bg-rubric-700 text-white shadow-xs' : 'text-stone-600 hover:text-stone-900 hover:bg-white/70'
          }`}
        >
          Hadis Ara
        </button>
      </div>

      {renderActiveWordCard()}

      {/* --- TAB: AYET-HADİS ÇAPRAZ REFERANS MATRİSİ --- */}
      {view === 'cross_matrix' && (
        <div role="tabpanel" className="mb-6">
          <AyahHadithMatrix
            onGoToAyah={onGoToAyah}
            onGoToHadith={(bId, num) => {
              window.api.getHadithByNumber(bId, num).then((h) => {
                if (h) {
                  setBookId(bId)
                  setSelectedHadith(h)
                  setExpanded(false)
                }
              })
            }}
          />
        </div>
      )}

      {/* --- TAB: KONULARA GÖRE ÇALIŞ --- */}
      {view === 'topics' && (
        <div role="tabpanel" className="mb-8">
          {!activeTopic ? (
            <div className="space-y-5">
              <div className="rounded-2xl border border-stone-200 bg-stone-50/90 p-4 sm:p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-lg font-semibold text-stone-900">
                      Konulara Göre Hadis Çalışması
                    </h2>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Kitap ve bablar arasında kaybolmadan doğrudan bir konu seç; Kütüb-i Sitte’deki en sahih rivayetleri akıcı biçimde oku.
                    </p>
                  </div>
                  <input
                    type="search"
                    value={topicSearchQuery}
                    onChange={(e) => setTopicSearchQuery(e.target.value)}
                    placeholder="Konu ara (namaz, sabır, ahlak, ticaret…)"
                    className="w-full sm:w-72 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs text-stone-900 outline-none focus:border-rubric-600"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {topicCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setTopicCategoryFilter(cat)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                        topicCategoryFilter === cat
                          ? 'bg-rubric-700 text-white'
                          : 'border border-stone-200 bg-white text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredTopics.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => {
                      setActiveTopic(topic)
                      setTopicBookFilter('')
                      setTopicPage(0)
                    }}
                    className="home-card group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 text-left transition hover:border-rubric-600/50 cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full border border-rubric-600/30 bg-rubric-50 px-2.5 py-0.5 text-[10px] font-bold text-rubric-700">
                          {topic.category}
                        </span>
                        <span className="text-xs text-stone-400 group-hover:text-rubric-700 transition">→</span>
                      </div>
                      <h3 className="mt-2.5 font-serif text-base font-semibold text-stone-900 group-hover:text-rubric-700 transition">
                        {topic.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-stone-500">
                        {topic.summary}
                      </p>
                    </div>
                    <p className="mt-3 pt-2.5 border-t border-stone-200/70 text-[11px] font-semibold text-rubric-700">
                      Konu hadislerini çalış →
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTopic(null)
                    setTopicCoreHadiths([])
                    setTopicExtraPage(null)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-rubric-700 hover:bg-stone-100 cursor-pointer"
                >
                  ← Tüm Konulara Dön
                </button>
                <span className="rounded-full border border-rubric-600/30 bg-rubric-50 px-3 py-1 text-xs font-semibold text-rubric-700">
                  {activeTopic.category}
                </span>
              </div>

              {renderReadingToolbar(
                activeTopic.title,
                activeTopic.summary,
                topicLoading
                  ? 'Yükleniyor…'
                  : `${topicCombinedHadiths.length} hadis listelendi`,
                <select
                  aria-label="Konu kitap filtresi"
                  value={topicBookFilter}
                  onChange={(e) => {
                    setTopicBookFilter(e.target.value)
                    setTopicPage(0)
                  }}
                  className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700"
                >
                  <option value="">Tüm Kütüb-i Sitte</option>
                  {turkishReadyBooks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title}
                    </option>
                  ))}
                </select>
              )}

              {topicLoading ? (
                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-8 text-center text-sm text-stone-500">
                  Konuya ait sahîh hadisler derleniyor…
                </div>
              ) : topicCombinedHadiths.length === 0 ? (
                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-8 text-center text-sm text-stone-500">
                  Bu filtrede eşleşen hadis bulunamadı. Kitap veya dil filtresini gevşetebilirsin.
                </div>
              ) : (
                <ul className="space-y-4">
                  {topicCombinedHadiths.map((h) => renderResult(h, topicCoreKeySet.has(hadithKey(h))))}
                </ul>
              )}

              {renderPageControls(topicExtraPage, setTopicPage)}
            </div>
          )}
        </div>
      )}

      {/* --- TAB: SEARCH --- */}
      {view === 'search' && (
        <div role="tabpanel" className="mb-6 rounded-2xl border border-stone-200 bg-stone-50/90 p-4 sm:p-5">
          <label htmlFor="hadith-search" className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
            Hadis metninde ara
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="hadith-search"
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => { setSearchPage(0); setSearchQuery(e.target.value) }}
              placeholder="Bir kelime veya ifade yaz (ör. niyet, merhamet, sabır, abdest…)"
              className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm sm:text-base outline-none focus:border-rubric-600"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => { setSearchPage(0); setSearchQuery('') }}
                className="rounded-xl border border-stone-300 bg-white px-3.5 text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
              >
                Temizle
              </button>
            ) : null}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <label className="block text-xs font-semibold text-stone-600">
              Arama kapsamı
              <select
                aria-label="Arama kapsamı"
                value={searchBookId}
                onChange={(e) => { setSearchPage(0); setSearchBookId(e.target.value) }}
                className="mt-1 block w-full max-w-md rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs sm:text-sm font-normal"
              >
                <option value="">Tüm hadis kitapları</option>
                {books.map((book) => <option key={book.id} value={book.id}>{book.title}</option>)}
              </select>
            </label>
            <label className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlySahihHasan}
                onChange={(e) => setOnlySahihHasan(e.target.checked)}
                className="rounded text-emerald-700"
              />
              Sadece Sahîh &amp; Hasen rivâyetleri göster
            </label>
          </div>
        </div>
      )}

      {/* --- TAB: KİTAP & BABLAR (2-Column Studio with 10 Umbrellas + Fluid Stream) --- */}
      {view === 'browse' && (
        <div role="tabpanel" className="mb-8 flex flex-col lg:flex-row lg:items-start gap-6">
          {/* Left Sticky Sidebar: Book Selector + Jump + 10-Umbrella Accordion Tree */}
          <aside
            aria-label="Kitap ve bab fihristi"
            className="w-full lg:w-[330px] shrink-0 lg:sticky lg:top-4 space-y-3"
          >
            <div className="rounded-2xl border border-stone-200 bg-stone-50/90 p-4 space-y-3.5">
              {/* Book selector grouped by Turkish readiness */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Hadis Kitabı
                  <select
                    aria-label="Hadis kitabı seç"
                    value={bookId ?? ''}
                    onChange={(e) => {
                      setBookId(e.target.value)
                      setBrowsePage(0)
                      setSectionQuery('')
                      setSelectedHadith(null)
                    }}
                    className="mt-1.5 h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm font-medium text-stone-900"
                  >
                    {turkishReadyBooks.length > 0 && arabicOnlyBooks.length > 0 ? (
                      <>
                        <optgroup label="Türkçe Hazır (Kütüb-i Sitte, Muvattâ & Riyâzü's-Sâlihîn)">
                          {turkishReadyBooks.map((book) => (
                            <option key={book.id} value={book.id}>
                              {book.title}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Arapça Külliyat (Yapay Zekâ Çevirili)">
                          {arabicOnlyBooks.map((book) => (
                            <option key={book.id} value={book.id}>
                              {book.title} (Arapça)
                            </option>
                          ))}
                        </optgroup>
                      </>
                    ) : (
                      books.map((book) => (
                        <option key={book.id} value={book.id}>
                          {book.title}
                        </option>
                      ))
                    )}
                  </select>
                </label>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                  {currentBook?.author ? <span className="text-stone-500 truncate">{currentBook.author}</span> : <span />}
                  {currentBookMeta ? (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        currentBookMeta.hasTurkish
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-50 text-amber-900 border border-amber-200'
                      }`}
                    >
                      {currentBookMeta.turkishCoverageLabel}
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Jump by Hadith Number */}
              <div className="flex items-end gap-2">
                <label className="min-w-0 flex-1 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Hadis no ile git
                  <input
                    type="number"
                    min="1"
                    placeholder="Hadis no"
                    value={jumpNumber}
                    onChange={(e) => setJumpNumber(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleJump() }}
                    className="mt-1 block h-9 w-full rounded-xl border border-stone-300 bg-white px-3 text-xs font-normal text-stone-900"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleJump}
                  className="h-9 rounded-xl border border-stone-300 bg-white px-3.5 text-xs font-semibold text-rubric-700 hover:bg-stone-100 cursor-pointer"
                >
                  Git
                </button>
              </div>
              {jumpError ? <p role="status" className="text-xs text-red-700">{jumpError}</p> : null}

              {/* Bab search + mobile toggle */}
              <div className="border-t border-stone-200/80 pt-3">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                    Konu Çatıları &amp; Bablar ({sections.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileTreeOpen((v) => !v)}
                    className="lg:hidden rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-rubric-700 cursor-pointer"
                  >
                    {mobileTreeOpen ? 'Listeyi Gizle' : 'Babları Seç ▾'}
                  </button>
                </div>
                <input
                  type="search"
                  aria-label="Bölüm bul"
                  value={sectionQuery}
                  onChange={(e) => filterSections(e.target.value)}
                  placeholder="Bab ara (namaz, iman, ahlak, ticaret…)"
                  className="block h-9 w-full rounded-xl border border-stone-300 bg-white px-3 text-xs text-stone-900 outline-none focus:border-rubric-600"
                />
              </div>

              {/* 10 Classical Umbrella Accordion Tree */}
              <div
                className={`${mobileTreeOpen || sectionQuery.trim() ? 'block' : 'hidden'} lg:block max-h-[58vh] overflow-y-auto pr-1 space-y-1.5`}
              >
                {groupedSections.length === 0 ? (
                  <p className="py-3 text-xs text-stone-500">
                    {sections.length === 0 ? 'Bu kitapta bölüm bulunamadı.' : 'Eşleşen bab bulunamadı.'}
                  </p>
                ) : (
                  groupedSections.map(({ group, sections: groupSecs }) => {
                    const isSearching = sectionQuery.trim().length > 0
                    const hasActive = groupSecs.some((s) => s.section_number === sectionNumber)
                    const isOpen = isSearching || Boolean(openGroups[group.id]) || hasActive
                    return (
                      <div key={group.id} className="rounded-xl border border-stone-200/90 bg-white overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleGroup(group.id)}
                          aria-expanded={isOpen}
                          className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition cursor-pointer ${
                            hasActive ? 'bg-rubric-50/70 text-rubric-800' : 'hover:bg-stone-50 text-stone-800'
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="block truncate text-xs font-bold">{group.title}</span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-500">
                              {groupSecs.length}
                            </span>
                            <span className="text-[10px] text-stone-400" aria-hidden="true">
                              {isOpen ? '▾' : '▸'}
                            </span>
                          </div>
                        </button>
                        {isOpen ? (
                          <ul className="border-t border-stone-100 divide-y divide-stone-100/80 py-1">
                            {groupSecs.map((sec) => {
                              const isCurrent = sec.section_number === sectionNumber
                              const trTitle = formatHadithSectionTitle(sec.name, sec.name_tr)
                              return (
                                <li key={sec.section_number}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSectionNumber(sec.section_number)
                                      setBrowsePage(0)
                                      setSelectedHadith(null)
                                      setMobileTreeOpen(false)
                                    }}
                                    aria-current={isCurrent ? 'true' : undefined}
                                    className={`flex w-full items-start gap-2 px-3 py-2 text-left text-xs transition cursor-pointer ${
                                      isCurrent
                                        ? 'bg-rubric-700 text-white font-semibold'
                                        : 'text-stone-700 hover:bg-stone-50 hover:text-rubric-700'
                                    }`}
                                  >
                                    <span className={`shrink-0 font-mono text-[10px] mt-0.5 ${isCurrent ? 'text-white/80' : 'text-stone-400'}`}>
                                      {sec.section_number}.
                                    </span>
                                    <span className="leading-snug">{trTitle}</span>
                                  </button>
                                </li>
                              )
                            })}
                          </ul>
                        ) : null}
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </aside>

          {/* Right Wide Reading Area */}
          <section aria-label="Bölümdeki hadisler" className="min-w-0 flex-1">
            {renderReadingToolbar(
              activeSectionTitle,
              currentBook ? `${currentBook.title}${sectionNumber !== null ? ` · Bab ${sectionNumber}` : ''}` : null,
              hadiths ? `${hadiths.total.toLocaleString('tr-TR')} hadis` : undefined
            )}

            {displayedHadiths.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-stone-50 p-8 text-center text-sm text-stone-500">
                {sections.length === 0
                  ? 'Bu kitapta bölüm bulunamadı.'
                  : onlyTurkish
                    ? 'Bu babda hazır Türkçe tercümeli hadis yok. “Yalnızca Türkçe” filtresini kaldırarak Arapça metni ve yapay zekâ çevirisini görebilirsin.'
                    : 'Bu bölümde gösterilecek hadis bulunamadı.'}
              </div>
            ) : (
              <ul className="space-y-4">
                {displayedHadiths.map((h) => renderResult(h))}
              </ul>
            )}

            {renderPageControls(hadiths, setBrowsePage)}
          </section>
        </div>
      )}

      {/* --- TAB 4: NAWAWI FORTY & RIYADUS-SALIHIN (İmam Nevevî Seçkileri) --- */}
      {view === 'nawawi' && (
        <div role="tabpanel" className="mb-6 space-y-4">
          <div className="inline-flex rounded-xl border border-stone-200 bg-stone-50 p-1 text-xs">
            <button
              type="button"
              onClick={() => { setNawawiSubTab('forty'); setSelectedNawawi(null) }}
              aria-pressed={nawawiSubTab === 'forty'}
              className={`rounded-lg px-3.5 py-1.5 font-semibold transition cursor-pointer ${
                nawawiSubTab === 'forty' ? 'bg-rubric-700 text-white' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Kırk Hadis (el-Erba‘în · 42 Hadis)
            </button>
            <button
              type="button"
              onClick={() => { setNawawiSubTab('riyad'); setSelectedNawawi(null) }}
              aria-pressed={nawawiSubTab === 'riyad'}
              className={`rounded-lg px-3.5 py-1.5 font-semibold transition cursor-pointer ${
                nawawiSubTab === 'riyad' ? 'bg-rubric-700 text-white' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Riyâzü&apos;s-Sâlihîn Seçkisi
            </button>
          </div>

          {nawawiSubTab === 'forty' ? (!selectedNawawi ? (
            <div>
              <div className="mb-4 rounded bg-stone-100 p-4 border border-stone-200">
                <h2 className="text-base font-bold text-stone-900">İmam Nevevî'nin Kırk Hadis'i (el-Erba'în en-Neveviyye)</h2>
                <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                  İslam dünyasının en çok okunan başucu hadis mecmuası. 42 hadis-i şerifin Arapça metni, sahih tercümesi, tahrîci ve fıkhî faydaları.
                </p>
                <div className="mt-3">
                  <input
                    type="search"
                    placeholder="Hadis no, sahabi râvî veya kelime ara…"
                    value={nawawiFilter}
                    onChange={(e) => setNawawiFilter(e.target.value)}
                    className="w-full max-w-md rounded-sm border border-stone-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {filteredNawawi.map((item) => (
                  <div
                    key={item.hadith_no}
                    className="flex flex-col justify-between rounded border border-stone-300 bg-white p-4 transition hover:border-rubric-600 hover:bg-stone-50"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="shrink-0 whitespace-nowrap rounded bg-rubric-100 px-2.5 py-0.5 text-xs font-bold text-rubric-800">
                          Hadis {item.hadith_no}
                        </span>
                        <span className="truncate text-xs text-stone-500">{item.takhrij}</span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-stone-900">{item.title_tr}</h3>
                      <p dir="rtl" lang="ar" className="mt-0.5 font-arabic text-xs text-stone-500">{item.title_ar}</p>
                      <p className="mt-1 text-xs font-medium text-stone-700">Râvî: {item.narrator}</p>
                      <p className="mt-2 text-xs leading-5 text-stone-600 line-clamp-3">{item.text_tr}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedNawawi(item)}
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-rubric-700 hover:underline"
                    >
                      Hadisi ve Fıkhî Faydalarını İncele →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-sm border border-stone-300 bg-white p-6 shadow-sm">
              <button
                type="button"
                onClick={() => setSelectedNawawi(null)}
                className="mb-4 inline-flex items-center gap-1.5 rounded border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-medium text-rubric-700 hover:bg-stone-200"
              >
                ← Kırk Hadis Listesine Dön
              </button>
              <div className="border-b border-stone-200 pb-4">
                <span className="rounded bg-rubric-100 px-2.5 py-0.5 text-xs font-bold text-rubric-800">
                  Kırk Hadis — No. {selectedNawawi.hadith_no}
                </span>
                <h2 className="mt-2 text-xl font-bold text-stone-900">{selectedNawawi.title_tr}</h2>
                <p dir="rtl" lang="ar" className="mt-1 font-arabic text-base text-stone-600">{selectedNawawi.title_ar}</p>
                <p className="mt-2 text-xs text-stone-600 font-medium">Rivayet Eden: {selectedNawawi.narrator}</p>
              </div>

              {/* Arabic */}
              <div className="my-6 rounded bg-mushaf-50 p-6 border border-stone-200 text-center" dir="rtl" lang="ar">
                <p className="font-arabic text-xl leading-[2.4] text-stone-950 font-bold">
                  <InteractiveHadithArabicText
                    text={selectedNawawi.text_ar}
                    contextTr={selectedNawawi.text_tr}
                    onSelect={handleArabicSelection}
                  />
                </p>
              </div>

              {/* Turkish */}
              <div className="border-l-2 border-gold-600 pl-4 py-1">
                <p className="text-xs font-bold uppercase tracking-wider text-rubric-700">Türkçe Meali</p>
                <p className="mt-2 text-base leading-7 text-stone-800 whitespace-pre-line">{selectedNawawi.text_tr}</p>
              </div>

              {/* Fıkhî Faydaları */}
              {selectedNawawi.benefits_tr ? (
                <div className="mt-5 rounded bg-amber-50/70 p-4 border border-amber-200 text-sm text-amber-950">
                  <h4 className="font-bold text-xs uppercase tracking-wide text-amber-900 mb-1">
                    Fıkhî & Ahlâkî Faydaları (Dersler ve Hükümler)
                  </h4>
                  <p className="text-xs leading-relaxed">{selectedNawawi.benefits_tr}</p>
                </div>
              ) : null}

              {/* Tahrîc & Collection Jump */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-3 text-xs text-stone-600">
                <span>Tahrîc Kaynağı: {selectedNawawi.takhrij}</span>
                {selectedNawawi.book_ref_id && selectedNawawi.book_ref_num ? (
                  <button
                    type="button"
                    onClick={() => {
                      window.api.getHadithByNumber(selectedNawawi.book_ref_id!, selectedNawawi.book_ref_num!).then((h) => {
                        if (h) selectHadith(h)
                      })
                    }}
                    className="rounded border border-rubric-700 bg-rubric-50 px-3 py-1 font-semibold text-rubric-700 hover:bg-rubric-100"
                  >
                    Külliyatta Oku ({selectedNawawi.book_ref_id} No: {selectedNawawi.book_ref_num}) →
                  </button>
                ) : null}
              </div>
            </div>
          )) : null}

          {/* --- SUB-TAB: RIYADUS-SALIHIN (İmam Nevevî Seçkisi) --- */}
          {nawawiSubTab === 'riyad' && (
            <div className="space-y-4">
          <div className="rounded-sm border border-emerald-300 bg-emerald-50/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200 pb-3">
              <div>
                <h2 className="text-base font-bold text-emerald-950">Riyâzü's-Sâlihîn (Sâlihlerin Bahçesi)</h2>
                <p className="text-xs text-stone-600">İmam Nevevî'nin başucu ahlâk, zühd ve amel hadisleri mecmuası</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  placeholder="Riyâz'da hadis ara..."
                  value={riyadSearch}
                  onChange={(e) => setRiyadSearch(e.target.value)}
                  className="rounded border border-stone-300 bg-white px-3 py-1 text-xs text-stone-800 placeholder-stone-400"
                />
                <select
                  value={riyadChapterFilter}
                  onChange={(e) => setRiyadChapterFilter(Number(e.target.value))}
                  className="rounded border border-stone-300 bg-white px-2.5 py-1 text-xs text-stone-700"
                >
                  <option value={0}>Tüm Bölümler ({riyadList.length} Hadis)</option>
                  {Array.from(new Set(riyadList.map((r) => r.chapter_no))).map((cNo) => {
                    const chapter = riyadList.find((r) => r.chapter_no === cNo)
                    return (
                      <option key={cNo} value={cNo}>
                        {cNo}. {chapter?.chapter_title_tr}
                      </option>
                    )
                  })}
                </select>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {riyadList
                .filter((r) => {
                  if (riyadChapterFilter !== 0 && r.chapter_no !== riyadChapterFilter) return false
                  if (!riyadSearch.trim()) return true
                  const q = riyadSearch.toLocaleLowerCase('tr')
                  return (
                    r.chapter_title_tr.toLocaleLowerCase('tr').includes(q) ||
                    r.text_tr.toLocaleLowerCase('tr').includes(q) ||
                    (r.narrator && r.narrator.toLocaleLowerCase('tr').includes(q))
                  )
                })
                .map((item) => (
                  <div key={item.id} className="rounded border border-stone-300 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-2 mb-2">
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-900">
                          Bölüm {item.chapter_no}: {item.chapter_title_tr}
                        </span>
                        {item.chapter_title_ar ? (
                          <span dir="rtl" className="font-arabic text-xs text-stone-500">
                            {item.chapter_title_ar}
                          </span>
                        ) : null}
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-stone-500">Hadis #{item.hadith_no}</span>
                    </div>

                    {item.narrator ? (
                      <p className="text-xs font-semibold text-rubric-700 mb-2">Râvî: {item.narrator}</p>
                    ) : null}

                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-right text-lg text-stone-950 leading-[2.2] bg-mushaf-50/60 p-3 rounded"
                    >
                      <InteractiveHadithArabicText
                        text={item.text_ar}
                        contextTr={item.text_tr}
                        onSelect={handleArabicSelection}
                      />
                    </p>

                    <div className="mt-3 border-l-2 border-emerald-600/70 pl-3">
                      <p className="text-xs text-stone-800 leading-relaxed font-sans">{item.text_tr}</p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2 text-[11px] text-stone-500">
                      <span>Kaynak: {item.source_book_id ? item.source_book_id.toUpperCase() : 'Kütüb-i Sitte'} (No: {item.source_hadith_no})</span>
                      {item.source_book_id && item.source_hadith_no ? (
                        <button
                          type="button"
                          onClick={() => {
                            window.api.getHadithByNumber(item.source_book_id!, item.source_hadith_no!).then((h) => {
                              if (h) selectHadith(h)
                            })
                          }}
                          className="rounded border border-stone-300 bg-stone-50 px-2 py-0.5 text-xs font-medium text-rubric-700 hover:bg-stone-200"
                        >
                          Külliyatta Gör →
                        </button>
                      ) : null}
                    </div>
                  </div>
                ))}
            </div>
          </div>
          </div>
          )}
        </div>
      )}

      {/* --- TAB: FLASHCARD & MEMORIZATION (Günün Hadisi & Ezber Modu) --- */}
      {view === 'flashcard' && (
        <div role="tabpanel" className="mb-6 space-y-6">
          {/* Daily Hadith / Flashcard View */}
          <div className="rounded-sm border border-amber-300 bg-amber-50/40 p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-200 px-3 py-0.5 text-xs font-bold text-amber-900">
                  Günün Hadis Kartı (Tefekkür & Ezber)
                </span>
                <span className="text-xs text-stone-600">
                  {new Date(Date.now() + dailySeedOffset * 86400000).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDailySeedOffset((offset) => offset + 1)}
                  className="rounded border border-stone-300 bg-white px-2.5 py-1 text-xs text-stone-700 hover:bg-stone-100"
                >
                  Sonraki Hadis Kartı ⏭️
                </button>
                <button
                  type="button"
                  onClick={() => setDailySeedOffset(Math.floor(Math.random() * 50))}
                  className="rounded border border-stone-300 bg-white px-2.5 py-1 text-xs text-stone-700 hover:bg-stone-100"
                >
                  Rastgele Hadis </button>
              </div>
            </div>

            {dailyHadith ? (
              <div className="mt-4">
                <div className="text-xs text-stone-600 mb-2">
                  <span className="font-semibold">{dailyHadith.book_title ?? dailyHadith.book_id} · Hadis No. {dailyHadith.hadith_number}</span>
                  {dailyHadith.section_name ? <span> · {dailyHadith.section_name}</span> : null}
                </div>

                {/* Card Arabic */}
                <div className="rounded bg-mushaf-50 p-6 border border-amber-200 text-center my-3" dir="rtl" lang="ar">
                  <p className="font-arabic text-2xl font-bold leading-[2.4] text-stone-950">{dailyHadith.text_ar}</p>
                </div>

                {/* Reveal Translation Toggle */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setFlashcardRevealed((v) => !v)}
                    className="rounded bg-amber-800 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-900 transition"
                  >
                    {flashcardRevealed ? 'Türkçe Tercümeyi Gizle ' : 'Türkçe Tercümeyi Göster (Kendini Sına)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectHadith(dailyHadith)}
                    className="text-xs font-semibold text-rubric-700 hover:underline"
                  >
                    Külliyatta Detaylı Oku →
                  </button>
                </div>

                {flashcardRevealed && dailyHadith.text_tr ? (
                  <div className="mt-4 rounded bg-white p-4 border border-stone-200">
                    <p className="text-xs font-bold text-rubric-700 uppercase">Türkçe Tercüme</p>
                    <p className="mt-1.5 text-base leading-7 text-stone-800">{dailyHadith.text_tr}</p>
                  </div>
                ) : null}

                {/* Status action buttons */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-amber-200 pt-3">
                  <span className="text-xs font-semibold text-stone-700">Ezber Durumu:</span>
                  <button
                    type="button"
                    onClick={() => void updateMemorization(dailyHadith, 'memorized')}
                    className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    ✓ Ezberledim
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateMemorization(dailyHadith, 'reviewing')}
                    className="rounded bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                  >
                    Tekrar Ediliyor
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateMemorization(dailyHadith, 'to_memorize')}
                    className="rounded bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    Ezberlenecek Listeme Ekle
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-stone-600">Günün hadisi yükleniyor…</p>
            )}
          </div>

          {/* User's Memorization Tracker List */}
          <div className="rounded-sm border border-stone-300 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-stone-900">Ezber Takip Defteri</h3>
                <p className="text-xs text-stone-500">
                  Kişisel hadis ezber listeniz ({memorizedList.length} kayıtlı hadis)
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setMemorizeFilter('all')}
                  className={`rounded px-2.5 py-1 font-medium ${memorizeFilter === 'all' ? 'bg-rubric-700 text-white' : 'bg-stone-100 text-stone-700'}`}
                >
                  Tümü ({memorizedList.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMemorizeFilter('memorized')}
                  className={`rounded px-2.5 py-1 font-medium ${memorizeFilter === 'memorized' ? 'bg-emerald-700 text-white' : 'bg-stone-100 text-stone-700'}`}
                >
                  Ezberlenen ({memorizedList.filter((m) => m.status === 'memorized').length})
                </button>
                <button
                  type="button"
                  onClick={() => setMemorizeFilter('reviewing')}
                  className={`rounded px-2.5 py-1 font-medium ${memorizeFilter === 'reviewing' ? 'bg-amber-700 text-white' : 'bg-stone-100 text-stone-700'}`}
                >
                  Tekrar Edilen ({memorizedList.filter((m) => m.status === 'reviewing').length})
                </button>
              </div>
            </div>

            {filteredMemorized.length === 0 ? (
              <p className="mt-4 text-xs text-stone-500">
                Henüz bu filtrede hadis bulunmuyor. Hadis okurken "Ezberledim" veya "Ezber Listesine Ekle" butonlarını kullanarak listenizi oluşturabilirsiniz.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-stone-200">
                {filteredMemorized.map((item) => (
                  <li key={`${item.book_id}:${item.hadith_number}`} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-rubric-700">{item.book_title} No. {item.hadith_number}</span>
                        <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          item.status === 'memorized' ? 'bg-emerald-100 text-emerald-800' : item.status === 'reviewing' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {item.status === 'memorized' ? 'Ezberlendi' : item.status === 'reviewing' ? 'Tekrar Ediliyor' : 'Ezberlenecek'}
                        </span>
                      </div>
                      {item.text_tr ? <p className="mt-1 text-xs text-stone-700 line-clamp-2">{item.text_tr}</p> : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          window.api.getHadithByNumber(item.book_id, item.hadith_number).then((h) => {
                            if (h) selectHadith(h)
                          })
                        }}
                        className="rounded border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-rubric-700 hover:bg-stone-200"
                      >
                        Oku →
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateMemorization({ book_id: item.book_id, hadith_number: item.hadith_number } as Hadith, null)}
                        className="rounded border border-red-200 bg-red-50 px-2 py-1 text-[11px] text-red-700 hover:bg-red-100"
                        title="Listeden Çıkar"
                      >
                        </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {searchError && view === 'search' ? <p role="status" className="mb-4 text-sm text-red-700">Arama yapılamadı: {searchError}</p> : null}

      {/* Results for Search */}
      {view === 'search' && (
        <div className="max-w-5xl">
          <section aria-label="Arama sonuçları">
            {renderReadingToolbar(
              searching ? 'Aranıyor…' : searchResults ? `Arama Sonuçları (${searchResults.total.toLocaleString('tr-TR')})` : 'Tüm Kitaplarda Arama',
              searchQuery ? `“${searchQuery}” için eşleşen hadisler` : 'Arama kutusuna Arapça veya Türkçe bir kelime yaz.'
            )}
            {searchResults === null && !searching ? (
              <p className="rounded-2xl border border-stone-200 bg-stone-50 p-5 text-sm leading-6 text-stone-600">
                Arama kutusuna Arapça veya Türkçe bir kelime yaz. Bir kitaba göre daraltmak istersen arama kapsamını seç.
              </p>
            ) : null}
            {searchResults?.total === 0 ? (
              <p className="rounded-2xl border border-stone-200 bg-stone-50 p-5 text-sm text-stone-600">
                Eşleşen hadis bulunamadı. Başka bir kelime deneyebilir veya arama kapsamını genişletebilirsin.
              </p>
            ) : null}
            <ul className="space-y-4">{displayedSearchItems.map((h) => renderResult(h))}</ul>
            {renderPageControls(searchResults, setSearchPage)}
          </section>
        </div>
      )}
      {shareCardData && (
        <ShareCardModal data={shareCardData} onClose={() => setShareCardData(null)} />
      )}
    </div>
  )
}
