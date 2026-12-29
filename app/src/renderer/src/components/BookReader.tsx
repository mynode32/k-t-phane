import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  ArabicPhraseTranslation,
  Book,
  BookSection,
  DictionaryMatch,
  MufredatEntry,
  SiraEvent
} from '../../../main/db/queries'
import { normalizeArabic } from '../../../main/db/arabicNormalize'
import { NotesBookmark } from './NotesBookmark'

export interface BookGoTo {
  bookId: string
  sectionId?: number
}

export type BookReadingMode = 'turkish' | 'parallel' | 'scroll' | 'paged'

const WORDS_PER_PAGE = 260
const bookScrollPositions = new Map<string, number>()

export function stripArabicAffixes(word: string): string[] {
  const norm = normalizeArabic(word).trim()
  const candidates: string[] = [norm]
  if (norm.startsWith('ال') && norm.length > 3) candidates.push(norm.slice(2))
  if (norm.startsWith('و') && norm.length > 3) {
    candidates.push(norm.slice(1))
    if (norm.slice(1).startsWith('ال') && norm.length > 5) candidates.push(norm.slice(3))
  }
  if (norm.startsWith('ف') && norm.length > 3) candidates.push(norm.slice(1))
  if (norm.startsWith('ب') && norm.length > 3) candidates.push(norm.slice(1))
  if (norm.startsWith('ل') && norm.length > 3) candidates.push(norm.slice(1))
  return Array.from(new Set(candidates))
}

function cleanBilingualHeader(para: string): string {
  return para
    .replace(/^【(?:Tam Türkçe Metin|Arapça Orijinal Metin|Faslın Türkçe İzahı[^】]*|Bölümün Türkçe İzahı[^】]*)】\s*/g, '')
    .replace(/^—{3,}\s*$/gm, '')
    .trim()
}

export function parseBilingualSection(text: string): {
  isBilingual: boolean
  arabicParagraphs: string[]
  turkishParagraphs: string[]
} {
  if (!text) return { isBilingual: false, arabicParagraphs: [], turkishParagraphs: [] }

  const rawBlocks = text
    .replace(/\n—{3,}\n/g, '\n\n')
    .split(/(?=【(?:Tam Türkçe Metin|Arapça Orijinal Metin|Faslın Türkçe İzahı|Bölümün Türkçe İzahı))/)
    .map((b) => b.trim())
    .filter(Boolean)

  const arabicParagraphs: string[] = []
  const turkishParagraphs: string[] = []

  for (const block of rawBlocks) {
    const cleanedBlock = cleanBilingualHeader(block)
    const subParas = cleanedBlock
      .split(/\n\n+/)
      .map((p) => cleanBilingualHeader(p))
      .filter((p) => p.length > 0 && !/^—{3,}$/.test(p))

    for (const para of subParas) {
      if (isArabicParagraph(para)) {
        arabicParagraphs.push(para)
      } else {
        turkishParagraphs.push(para)
      }
    }
  }

  return {
    isBilingual: arabicParagraphs.length > 0 && turkishParagraphs.length > 0,
    arabicParagraphs,
    turkishParagraphs
  }
}

function InteractiveArabicText({
  text,
  onWordClick,
  onSentenceSelect
}: {
  text: string
  onWordClick: (word: string) => void
  onSentenceSelect?: (selectedText: string) => void
}): React.JSX.Element {
  const tokens = useMemo(() => {
    return text.split(/(\s+|[،.؛:!؟()«»""]+)/)
  }, [text])

  function handleMouseUp(): void {
    if (!onSentenceSelect || typeof window === 'undefined' || !window.getSelection) return
    const sel = window.getSelection()?.toString().trim() ?? ''
    if (sel.length >= 3 && /[\u0600-\u06FF]/.test(sel) && /\s/.test(sel)) {
      onSentenceSelect(sel)
    }
  }

  return (
    <span onMouseUp={handleMouseUp}>
      {tokens.map((token, i) => {
        const isWord = /[\u0600-\u06FF]/.test(token) && token.trim().length > 0
        if (!isWord) return token
        return (
          <span
            key={i}
            onClick={() => {
              const sel = typeof window !== 'undefined' && window.getSelection ? window.getSelection()?.toString().trim() ?? '' : ''
              if (sel.length >= 3 && /\s/.test(sel)) return
              onWordClick(token)
            }}
            className="cursor-pointer rounded-xs px-0.5 transition hover:bg-amber-400/30 dark:hover:bg-amber-500/25 hover:text-rubric-800 dark:hover:text-amber-200 selection:bg-amber-300/70 dark:selection:bg-amber-700/60"
            title="Kelime manası için tıkla veya cümle tercümesi için fareyle seç"
          >
            {token}
          </span>
        )
      })}
    </span>
  )
}

export function paginateText(text: string, wordsPerPage: number = WORDS_PER_PAGE): string[] {
  const paragraphs = text.split(/\n+/).filter((p) => p.trim().length > 0)
  if (paragraphs.length === 0) return ['']

  const pages: string[] = []
  let currentParagraphs: string[] = []
  let currentWordCount = 0

  function flush(): void {
    if (currentParagraphs.length > 0) {
      pages.push(currentParagraphs.join('\n\n'))
      currentParagraphs = []
      currentWordCount = 0
    }
  }

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean)
    if (words.length > wordsPerPage) {
      flush()
      for (let i = 0; i < words.length; i += wordsPerPage) {
        pages.push(words.slice(i, i + wordsPerPage).join(' '))
      }
      continue
    }
    if (currentWordCount + words.length > wordsPerPage && currentParagraphs.length > 0) {
      flush()
    }
    currentParagraphs.push(paragraph)
    currentWordCount += words.length
  }
  flush()
  return pages
}

function isArabicParagraph(text: string): boolean {
  const trimmed = text.trim()
  if (!trimmed) return false
  const arabicMatches = trimmed.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g)
  const letterMatches = trimmed.match(/[\p{L}]/gu)
  const arabicCount = arabicMatches ? arabicMatches.length : 0
  const letterCount = letterMatches ? letterMatches.length : 0
  return letterCount > 0 && arabicCount / letterCount > 0.35
}

export function resolveMainCategory(b: Book): string {
  if (
    b.category === 'Fıkıh Usûlü' ||
    b.id.includes('usul') ||
    b.id.includes('shashi') ||
    b.id.includes('mustasfa') ||
    b.id.includes('manar') ||
    b.id.includes('muwafaqat') ||
    b.id.includes('mecelle') ||
    b.id.includes('kavaid') ||
    b.id.includes('mebadi')
  ) {
    return 'Fıkıh Usûlü'
  }
  if (
    b.category === 'Fıkıh' ||
    b.mezhep === 'Hanefî' ||
    b.mezhep === 'Şâfiî' ||
    b.mezhep === 'Mâlikî' ||
    b.mezhep === 'Hanbelî' ||
    b.id.includes('quduri') ||
    b.id.includes('hidaya') ||
    b.id.includes('khalil') ||
    b.id.includes('muzani') ||
    b.id.includes('khiraqi') ||
    b.id.includes('binaya') ||
    b.id.includes('nur-al-idah') ||
    b.id.includes('shaybani')
  ) {
    return 'Fıkıh'
  }
  if (b.category === 'Şemâil' || b.id.includes('semail')) {
    return 'Şemâil & Hilye'
  }
  if (b.category === 'Siyer' || b.id.includes('sirat') || b.id.includes('sira') || b.id.includes('fusul')) {
    return 'Siyer & Megâzî'
  }
  if (b.category === 'Akaid' || b.category === 'Kelâm' || b.id.includes('aqid') || b.id.includes('aqaid') || b.id.includes('fiqh-al-akbar')) {
    return 'Akaid & Kelâm'
  }
  if (
    b.category === 'Ahlâk' ||
    b.category === 'Tasavvuf' ||
    b.id.includes('ghazzali') ||
    b.id.includes('hikam') ||
    b.id.includes('adab') ||
    b.id.includes('bidayat')
  ) {
    return 'Ahlâk & Tasavvuf'
  }
  return 'Klasik Eserler'
}

export function resolveSubCategory(b: Book): string {
  const main = resolveMainCategory(b)
  if (main === 'Fıkıh') {
    if (b.mezhep) return `${b.mezhep} Fıkhı`
    if (b.id.includes('quduri') || b.id.includes('hidaya') || b.id.includes('nur') || b.id.includes('shaybani') || b.id.includes('binaya')) return 'Hanefî Fıkhı'
    if (b.id.includes('muzani')) return 'Şâfiî Fıkhı'
    if (b.id.includes('khalil')) return 'Mâlikî Fıkhı'
    if (b.id.includes('khiraqi')) return 'Hanbelî Fıkhı'
    return 'Dört Mezhep Fıkhı'
  }
  if (main === 'Şemâil & Hilye') {
    return 'Şemâil-i Şerîfe'
  }
  if (main === 'Siyer & Megâzî') {
    return 'Siyer-i Nebî & Megâzî'
  }
  if (main === 'Akaid & Kelâm') {
    return b.category === 'Kelâm' ? 'Kelâm Metinleri' : 'Ehl-i Sünnet Akaidi'
  }
  if (main === 'Ahlâk & Tasavvuf') {
    if (b.id.includes('adab')) return 'Nebevî Edeb & Ahlâk'
    return b.id.includes('ghazzali') || b.id.includes('bidayat') ? 'Ahlâk & Nasîhat (İmam Gazâlî)' : 'Tasavvuf & Hikmet'
  }
  if (main === 'Fıkıh Usûlü') {
    if (b.id.includes('shashi')) return 'Usûlü\'ş-Şâşî'
    if (b.id.includes('mecelle') || b.id.includes('kavaid')) return 'Mecelle (99 Kaide)'
    if (b.id.includes('mebadi')) return 'Mebâdiü\'l-Usûl'
    if (b.id.includes('mustasfa')) return 'el-Müstasfâ (İmam Gazzâlî)'
    if (b.id.includes('manar')) return 'Menârü\'l-Envâr'
    return 'Klasik Fıkıh Usûlü'
  }
  return b.category || 'Klasik Eser'
}

export function isHanefiFiqhBook(b: Book): boolean {
  if (b.mezhep === 'Hanefî' && resolveMainCategory(b) === 'Fıkıh') return true
  return (
    b.id.includes('nur-al-idah') ||
    b.id.includes('quduri') ||
    b.id.includes('multaqa') ||
    b.id.includes('ikhtiyar') ||
    b.id.includes('shaybani') ||
    b.id.includes('hidaya') ||
    b.id.includes('mabsut') ||
    b.id.includes('binaya') ||
    b.id.includes('badai') ||
    b.id.includes('radd-al-muhtar')
  )
}

export function resolveHanefiLevelCategory(b: Book): string {
  if (b.id.includes('nur-al-idah') || b.id.includes('quduri') || b.id.includes('multaqa')) {
    return 'Kolay (Az Ayrıntılı)'
  }
  if (b.id.includes('ikhtiyar') || b.id.includes('shaybani') || b.id === 'al-hidaya-marghinani') {
    return 'Orta (Ayrıntılı & Delilli)'
  }
  return 'Zor (Çok Ayrıntılı)'
}

function resolveCategory(b: Book): string {
  return resolveMainCategory(b)
}

export type BookReaderScope = 'siyer' | 'usul' | 'klasikler' | 'hanefi' | 'all'

interface BookReaderProps {
  goTo?: BookGoTo | null
  onSummarize?: (prompt: string) => void
  scope?: BookReaderScope
}

export function BookReader({ goTo, onSummarize, scope = 'all' }: BookReaderProps = {}): React.JSX.Element {
  const [books, setBooks] = useState<Book[]>([])
  const [bookId, setBookId] = useState<string | null>(null)
  const [sections, setSections] = useState<BookSection[]>([])
  const [activeId, setActiveId] = useState<number | null>(null)
  const [events, setEvents] = useState<SiraEvent[]>([])
  const [pageIndex, setPageIndex] = useState(0)
  const [activeCategory, setActiveCategory] = useState<string>('Tümü')
  const [subFilter, setSubFilter] = useState<string>('Tümü')
  const [sectionFilter, setSectionFilter] = useState<string>('')
  const [visibleTocCount, setVisibleTocCount] = useState<number>(120)
  const [eventFilter, setEventFilter] = useState<string>('')
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  )
  const [timelineModalOpen, setTimelineModalOpen] = useState(false)
  const [timelinePeriodFilter, setTimelinePeriodFilter] = useState<'all' | 'mekke_once' | 'mekke_nubuwwat' | 'medine_ilk' | 'medine_son'>('all')
  const [timelinePlaceFilter, setTimelinePlaceFilter] = useState<string>('Tümü')
  const [timelinePersonFilter, setTimelinePersonFilter] = useState<string>('Tümü')
  const [comparingEvent, setComparingEvent] = useState<{ event: SiraEvent; sections: BookSection[] } | null>(null)
  const [readingMode, setReadingMode] = useState<BookReadingMode>(scope !== 'all' ? 'parallel' : 'paged')
  const scrollMode = readingMode === 'scroll' || readingMode === 'parallel' || readingMode === 'turkish'
  const [copiedSection, setCopiedSection] = useState<boolean>(false)
  const [activeWord, setActiveWord] = useState<{
    word: string
    cleaned: string
    isPhrase: boolean
    phraseTranslation?: ArabicPhraseTranslation | null
    meanings: DictionaryMatch[]
    mufredat?: MufredatEntry
    loading: boolean
  } | null>(null)

  async function handleArabicWordClick(rawWord: string): Promise<void> {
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
      const currentSectionText = sections.find((s) => s.id === activeId)?.text
      const phrasePromise =
        typeof window.api.translateArabicText === 'function'
          ? window.api.translateArabicText(trimmed, currentSectionText).catch(() => null)
          : Promise.resolve(null)

      let matches: DictionaryMatch[] = []
      let mufredatMatch: MufredatEntry | undefined

      if (isPhrase) {
        const res = await window.api.searchDictionary(trimmed)
        if (res && res.length > 0) {
          matches = res.filter((m) => !m.meaning_tr.includes('•'))
        }
      } else {
        const candidates = stripArabicAffixes(trimmed)
        for (const cand of candidates) {
          if (!cand) continue
          const res = await window.api.searchDictionary(cand)
          if (res && res.length > 0) {
            matches = res
            break
          }
        }
        for (const cand of candidates) {
          if (!cand) continue
          const mres = await window.api.searchMufredat(cand)
          if (mres && mres.length > 0) {
            mufredatMatch = mres[0]
            break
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

  const pendingSectionRef = useRef<number | null>(null)
  const readerPageRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const fetchBooks = window.api.listBooksWithMeta ? window.api.listBooksWithMeta() : window.api.listBooks()
    fetchBooks.then((b) => {
      setBooks(b)
      let initialAllowed = b
      if (scope === 'siyer') {
        initialAllowed = b.filter((bk) => {
          const cat = resolveMainCategory(bk)
          return cat === 'Siyer & Megâzî' || cat === 'Şemâil & Hilye'
        })
      } else if (scope === 'usul') {
        initialAllowed = b.filter((bk) => resolveMainCategory(bk) === 'Fıkıh Usûlü')
      } else if (scope === 'hanefi') {
        initialAllowed = b.filter((bk) => isHanefiFiqhBook(bk))
      } else if (scope === 'klasikler') {
        initialAllowed = b.filter((bk) => {
          const cat = resolveMainCategory(bk)
          return cat === 'Ahlâk & Tasavvuf' || cat === 'Akaid & Kelâm' || cat === 'Klasik Eserler' || cat === 'Fıkıh'
        })
      }
      if (goTo?.bookId) {
        const targetBook = b.find((x) => x.id === goTo.bookId)
        if (targetBook && !initialAllowed.some((x) => x.id === targetBook.id)) {
          initialAllowed = [targetBook, ...initialAllowed]
        }
      }
      if (initialAllowed.length > 0) {
        setBookId((current) => {
          if (goTo?.bookId && initialAllowed.some((x) => x.id === goTo.bookId)) return goTo.bookId
          if (current && initialAllowed.some((x) => x.id === current)) return current
          if (scope === 'siyer') {
            const preferred = initialAllowed.find((x) => x.id.includes('fusul'))
            if (preferred) return preferred.id
          } else if (scope === 'usul') {
            const preferred = initialAllowed.find((x) => x.id.includes('mecelle'))
            if (preferred) return preferred.id
          } else if (scope === 'hanefi') {
            const preferred = initialAllowed.find((x) => x.id.includes('quduri') || x.id.includes('nur-al-idah'))
            if (preferred) return preferred.id
          } else if (scope === 'klasikler') {
            const preferred = initialAllowed.find((x) => x.id.includes('bidayat') || x.id.includes('ghazzali'))
            if (preferred) return preferred.id
          }
          return initialAllowed[0].id
        })
      }
    })
    window.api.listSiraEvents().then(setEvents)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope])

  useEffect(() => {
    setVisibleTocCount(120)
  }, [bookId, sectionFilter])

  useEffect(() => {
    if (!bookId) return
    let cancelled = false
    const pending = pendingSectionRef.current
    pendingSectionRef.current = null
    setActiveId(null)
    Promise.all([window.api.getBookSections(bookId), window.api.getBookProgress(bookId)]).then(([loaded, progress]) => {
      if (cancelled) return
      setSections(loaded)
      const validPending = pending !== null && loaded.some((s) => s.id === pending) ? pending : null
      const validProgress = progress !== null && loaded.some((s) => s.id === progress) ? progress : null
      const targetId = validPending ?? validProgress ?? loaded[0]?.id ?? null
      setActiveId(targetId)
      if (targetId !== null) {
        window.api.setBookProgress(bookId, targetId)
      }
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookId])

  function selectSection(id: number): void {
    if (bookId) {
      bookScrollPositions.set(`${bookId}:${id}`, 0)
    }
    setActiveId(id)
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setSidebarOpen(false)
    }
    if (bookId) window.api.setBookProgress(bookId, id)
    if (readerPageRef.current) {
      if (typeof readerPageRef.current.scrollTo === 'function') {
        readerPageRef.current.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        readerPageRef.current.scrollTop = 0
      }
    }
  }

  useEffect(() => {
    setPageIndex(0)
    const el = readerPageRef.current
    if (!el) return
    const key = `${bookId}:${activeId}`
    const savedTop = bookScrollPositions.get(key)
    if (savedTop !== undefined && savedTop > 0) {
      el.scrollTop = savedTop
      requestAnimationFrame(() => {
        if (readerPageRef.current) readerPageRef.current.scrollTop = savedTop
      })
    } else {
      if (typeof el.scrollTo === 'function') {
        el.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        el.scrollTop = 0
      }
    }
  }, [activeId, bookId])

  function goToSection(targetBookId: string, sectionId?: number): void {
    const targetBook = books.find((b) => b.id === targetBookId)
    if (targetBook) {
      if (scope === 'usul') {
        if (targetBookId.includes('mecelle')) setActiveCategory('Mecelle (99 Kaide)')
        else if (targetBookId.includes('shashi')) setActiveCategory("Usûlü'ş-Şâşî")
        else if (targetBookId.includes('mebadi')) setActiveCategory("Mebâdiü'l-Usûl")
        else if (targetBookId.includes('manar') || targetBookId.includes('mustasfa')) setActiveCategory('Klasik Fıkıh Usûlü')
        else setActiveCategory('Tümü')
      } else if (scope === 'hanefi') {
        setActiveCategory('Tümü')
      } else {
        const cat = resolveMainCategory(targetBook)
        if (activeCategory !== 'Tümü' && activeCategory !== cat) {
          setActiveCategory(cat)
        }
      }
      setSubFilter('Tümü')
    }
    if (targetBookId === bookId) {
      if (sectionId !== undefined) selectSection(sectionId)
    } else {
      pendingSectionRef.current = sectionId ?? null
      setBookId(targetBookId)
    }
  }

  useEffect(() => {
    if (goTo) goToSection(goTo.bookId, goTo.sectionId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goTo])

  function jumpToEvent(eventId: string): void {
    window.api.getSiraEventSections(eventId).then((matches) => {
      if (matches.length === 0) return
      const currentMatch = matches.find((m) => m.book_id === bookId) ?? matches[0]
      goToSection(currentMatch.book_id, currentMatch.id)
    })
  }

  // Scope-aware books: Siyer, Fıkıh Usûlü, Hanefî Fıkhı, Klasikler or All
  const scopedBooks = useMemo(() => {
    if (scope === 'siyer') {
      return books.filter((b) => {
        const cat = resolveMainCategory(b)
        return cat === 'Siyer & Megâzî' || cat === 'Şemâil & Hilye'
      })
    }
    if (scope === 'usul') {
      return books.filter((b) => resolveMainCategory(b) === 'Fıkıh Usûlü')
    }
    if (scope === 'hanefi') {
      return books.filter((b) => isHanefiFiqhBook(b))
    }
    if (scope === 'klasikler') {
      return books.filter((b) => {
        const cat = resolveMainCategory(b)
        return cat === 'Ahlâk & Tasavvuf' || cat === 'Akaid & Kelâm' || cat === 'Fıkıh' || cat === 'Klasik Eserler'
      })
    }
    return books
  }, [books, scope])

  const classicalBooks = scopedBooks

  const currentBook = classicalBooks.find((b) => b.id === bookId) ?? books.find((b) => b.id === bookId)

  const categories = useMemo(() => {
    if (scope === 'siyer') {
      const list = ['Tümü', 'Siyer & Megâzî', 'Şemâil & Hilye']
      const available = new Set(classicalBooks.map((b) => resolveMainCategory(b)))
      return list.filter((cat) => cat === 'Tümü' || available.has(cat))
    }
    if (scope === 'usul') {
      return ['Tümü', 'Mecelle (99 Kaide)', "Usûlü'ş-Şâşî", "Mebâdiü'l-Usûl", 'Klasik Fıkıh Usûlü']
    }
    if (scope === 'hanefi') {
      return [
        'Tümü',
        'Kolay (Az Ayrıntılı)',
        'Orta (Ayrıntılı & Delilli)',
        'Zor (Çok Ayrıntılı)'
      ]
    }
    if (scope === 'klasikler') {
      const list = ['Tümü', 'Ahlâk & Tasavvuf', 'Akaid & Kelâm', 'Fıkıh', 'Klasik Eserler']
      const available = new Set(classicalBooks.map((b) => resolveMainCategory(b)))
      return list.filter((cat) => cat === 'Tümü' || available.has(cat))
    }
    const list = [
      'Tümü',
      'Fıkıh',
      'Fıkıh Usûlü',
      'Siyer & Megâzî',
      'Şemâil & Hilye',
      'Akaid & Kelâm',
      'Ahlâk & Tasavvuf'
    ]
    const available = new Set(classicalBooks.map((b) => resolveMainCategory(b)))
    return list.filter((cat) => cat === 'Tümü' || available.has(cat))
  }, [classicalBooks, scope])

  const subFilterOptions = useMemo(() => {
    if (scope === 'usul' || scope === 'hanefi') {
      return []
    }
    if (activeCategory === 'Fıkıh') {
      return ['Tümü', 'Hanefî Fıkhı', 'Şâfiî Fıkhı', 'Mâlikî Fıkhı', 'Hanbelî Fıkhı']
    }
    if (activeCategory === 'Fıkıh Usûlü') {
      return ['Tümü', 'Mecelle (99 Kaide)', "Usûlü'ş-Şâşî", "Mebâdiü'l-Usûl", 'Klasik Fıkıh Usûlü']
    }
    if (activeCategory === 'Siyer & Megâzî') {
      return ['Tümü', 'Siyer-i Nebî & Megâzî']
    }
    if (activeCategory === 'Şemâil & Hilye') {
      return ['Tümü', 'Şemâil-i Şerîfe']
    }
    if (activeCategory === 'Akaid & Kelâm') {
      return ['Tümü', 'Ehl-i Sünnet Akaidi', 'Kelâm Metinleri']
    }
    if (activeCategory === 'Ahlâk & Tasavvuf') {
      return ['Tümü', 'Ahlâk & Nasîhat (İmam Gazâlî)', 'Nebevî Edeb & Ahlâk', 'Tasavvuf & Hikmet']
    }
    return []
  }, [activeCategory, scope])

  const filteredBooks = useMemo(() => {
    let result = classicalBooks
    if (scope === 'usul') {
      if (activeCategory === 'Mecelle (99 Kaide)') {
        result = result.filter((b) => b.id.includes('mecelle'))
      } else if (activeCategory === "Usûlü'ş-Şâşî") {
        result = result.filter((b) => b.id.includes('shashi'))
      } else if (activeCategory === "Mebâdiü'l-Usûl") {
        result = result.filter((b) => b.id.includes('mebadi'))
      } else if (activeCategory === 'Klasik Fıkıh Usûlü') {
        result = result.filter((b) => b.id.includes('manar') || b.id.includes('mustasfa'))
      }
      return result
    }
    if (scope === 'hanefi') {
      if (activeCategory !== 'Tümü') {
        result = result.filter((b) => resolveHanefiLevelCategory(b) === activeCategory)
      }
      return result
    }
    if (activeCategory !== 'Tümü') {
      result = result.filter((b) => resolveMainCategory(b) === activeCategory)
    }
    if (subFilter !== 'Tümü') {
      result = result.filter((b) => resolveSubCategory(b).toLowerCase().includes(subFilter.toLowerCase()))
    }
    return result
  }, [classicalBooks, scope, activeCategory, subFilter])

  const groupedBooks = useMemo(() => {
    const groups: Record<string, Book[]> = {}
    filteredBooks.forEach((b) => {
      const grp = scope === 'hanefi' ? resolveHanefiLevelCategory(b) : resolveSubCategory(b)
      if (!groups[grp]) groups[grp] = []
      groups[grp].push(b)
    })
    return groups
  }, [filteredBooks, scope])

  const filteredSections = useMemo(() => {
    if (!sectionFilter.trim()) return sections
    const q = sectionFilter.toLowerCase().trim()
    return sections.filter((s) => s.title.toLowerCase().includes(q) || (s.text && s.text.toLowerCase().includes(q)))
  }, [sections, sectionFilter])

  const filteredEvents = useMemo(() => {
    if (!eventFilter.trim()) return events
    const q = eventFilter.toLowerCase().trim()
    return events.filter(
      (ev) =>
        ev.name.toLowerCase().includes(q) ||
        (ev.place && ev.place.toLowerCase().includes(q)) ||
        (ev.year_hijri && String(ev.year_hijri).includes(q))
    )
  }, [events, eventFilter])

  const isSiraBook = Boolean(
    scope !== 'usul' &&
      scope !== 'klasikler' &&
      currentBook &&
      (resolveMainCategory(currentBook) === 'Siyer & Şemâil' ||
        currentBook.id.includes('sira') ||
        currentBook.id.includes('semail'))
  )

  const active = sections.find((s) => s.id === activeId)
  const pages = useMemo(() => (active ? paginateText(active.text) : []), [active])
  const clampedPageIndex = Math.min(pageIndex, Math.max(pages.length - 1, 0))
  const pageText = pages[clampedPageIndex] ?? ''
  async function copySectionToClipboard(): Promise<void> {
    if (!active) return
    const bookTitle = currentBook ? `${currentBook.title}${currentBook.author ? ` (${currentBook.author})` : ''}` : ''
    const content = `${active.title ? `${active.title}\n\n` : ''}${active.text}\n\n— Kaynak: ${bookTitle}`
    try {
      await navigator.clipboard.writeText(content)
      setCopiedSection(true)
      setTimeout(() => setCopiedSection(false), 2000)
    } catch {
      // ignore
    }
  }

  const paragraphsToRender = useMemo(() => {
    if (!active) return []
    const sourceText = scrollMode ? active.text : pageText
    return sourceText.split(/\n\n+/).filter((p) => p.trim().length > 0)
  }, [active, scrollMode, pageText])

  const rawParsedBilingual = useMemo(() => {
    return parseBilingualSection(active?.text ?? '')
  }, [active?.text])

  const [autoTurkishParagraphs, setAutoTurkishParagraphs] = useState<string[]>([])

  useEffect(() => {
    setAutoTurkishParagraphs([])
    if (
      !active ||
      rawParsedBilingual.turkishParagraphs.length > 0 ||
      rawParsedBilingual.arabicParagraphs.length === 0 ||
      typeof window.api?.translateArabicText !== 'function'
    ) {
      return
    }
    let cancelled = false
    const parasToTranslate = rawParsedBilingual.arabicParagraphs.slice(0, 6)
    Promise.all(
      parasToTranslate.map((p) =>
        window.api
          .translateArabicText(p, active.text)
          .then((res) => res?.translation_tr ?? '')
          .catch(() => '')
      )
    ).then((translated) => {
      if (cancelled) return
      const valid = translated.map((t) => t.trim()).filter(Boolean)
      if (valid.length > 0) {
        setAutoTurkishParagraphs(valid)
      }
    })
    return () => {
      cancelled = true
    }
  }, [active, rawParsedBilingual])

  const parsedBilingual = useMemo(() => {
    if (rawParsedBilingual.turkishParagraphs.length > 0) {
      return rawParsedBilingual
    }
    if (autoTurkishParagraphs.length > 0 && rawParsedBilingual.arabicParagraphs.length > 0) {
      return {
        isBilingual: true,
        arabicParagraphs: rawParsedBilingual.arabicParagraphs,
        turkishParagraphs: autoTurkishParagraphs
      }
    }
    return rawParsedBilingual
  }, [rawParsedBilingual, autoTurkishParagraphs])

  return (
    <div className="kp-screen-enter premium-book-reader flex h-full gap-6">
      {sidebarOpen ? (
        <aside
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="premium-book-reader__toc fixed inset-0 z-[65] flex w-full flex-col overflow-hidden bg-[var(--app-canvas-bg)] p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-8 md:static md:z-auto md:w-80 md:shrink-0 md:border-r md:border-stone-300 md:dark:border-stone-800 md:bg-transparent md:p-0 md:pr-4"
        >
        <div className="mb-3 flex items-center justify-between border-b border-stone-200 pb-2 md:hidden">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500">Kitap & İçindekiler</span>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-full border border-stone-300 px-3 py-1 text-xs font-semibold text-stone-700"
          >
            Kapat
          </button>
        </div>
        {/* Category Filters */}
        <div className="mb-2">
          <p className="mb-1 text-[11px] font-semibold tracking-wider uppercase text-stone-400">Kategori</p>
          <div className="flex flex-wrap gap-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat)
                  setSubFilter('Tümü')
                  if (scope === 'usul') {
                    let match: Book | undefined
                    if (cat === 'Mecelle (99 Kaide)') match = classicalBooks.find((b) => b.id.includes('mecelle'))
                    else if (cat === "Usûlü'ş-Şâşî") match = classicalBooks.find((b) => b.id.includes('shashi'))
                    else if (cat === "Mebâdiü'l-Usûl") match = classicalBooks.find((b) => b.id.includes('mebadi'))
                    else if (cat === 'Klasik Fıkıh Usûlü') match = classicalBooks.find((b) => b.id.includes('manar') || b.id.includes('mustasfa'))
                    else match = classicalBooks[0]
                    if (match) setBookId(match.id)
                  } else if (scope === 'hanefi') {
                    const match = classicalBooks.find((b) => cat === 'Tümü' || resolveHanefiLevelCategory(b) === cat)
                    if (match) setBookId(match.id)
                  } else {
                    const match = classicalBooks.find((b) => cat === 'Tümü' || resolveMainCategory(b) === cat)
                    if (match && currentBook && resolveMainCategory(currentBook) !== cat && cat !== 'Tümü') {
                      setBookId(match.id)
                    }
                  }
                }}
                className={`rounded px-2 py-0.5 text-xs font-medium transition ${
                  activeCategory === cat
                    ? 'border border-rubric-600 bg-rubric-50 text-rubric-800'
                    : 'border border-stone-200 bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-category Filters */}
        {subFilterOptions.length > 0 ? (
          <div className="mb-2.5">
            <p className="mb-1 text-[10px] font-semibold tracking-wider uppercase text-stone-400">
              Alt Tür / Eser
            </p>
            <div className="flex flex-wrap gap-1">
              {subFilterOptions.map((sf) => (
                <button
                  key={sf}
                  type="button"
                  onClick={() => {
                    setSubFilter(sf)
                    let match: Book | undefined
                    if (sf === 'Tümü') {
                      match = classicalBooks.find((b) => resolveMainCategory(b) === activeCategory)
                    } else {
                      match = classicalBooks.find(
                        (b) =>
                          resolveMainCategory(b) === activeCategory &&
                          (resolveSubCategory(b).toLowerCase().includes(sf.toLowerCase()) ||
                           b.title.toLowerCase().includes(sf.toLowerCase()))
                      )
                    }
                    if (match) setBookId(match.id)
                  }}
                  className={`rounded px-1.5 py-0.5 text-[11px] transition ${
                    subFilter === sf
                      ? 'border border-amber-600 bg-amber-100 font-semibold text-amber-900'
                      : 'border border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {sf}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* Book Selector */}
        <div className="mb-3">
          <label htmlFor="book-select" className="mb-1 block text-[11px] font-semibold tracking-wider uppercase text-stone-400">
            Kitap ({filteredBooks.length})
          </label>
          <select
            id="book-select"
            aria-label="Kitap seç"
            value={bookId ?? ''}
            onChange={(e) => setBookId(e.target.value)}
            className="w-full rounded border border-stone-300 bg-stone-50 px-2 py-1.5 text-sm text-stone-800 shadow-xs focus:border-rubric-600 focus:outline-hidden"
          >
            {Object.keys(groupedBooks).length > 1 ? (
              Object.entries(groupedBooks).map(([grp, bList]) => (
                <optgroup key={grp} label={grp}>
                  {bList.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title}{b.author ? `\u200E — ${b.author}` : ''}
                    </option>
                  ))}
                </optgroup>
              ))
            ) : (
              filteredBooks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}{b.author ? `\u200E — ${b.author}` : ''}
                </option>
              ))
            )}
          </select>
        </div>

        {/* Chronological Siyer Timeline - Only for Siyer Books */}
        {events.length > 0 && isSiraBook ? (
          <div className="mb-3 rounded-xl border border-amber-300/80 bg-amber-50/60 p-3 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-amber-950 uppercase tracking-wider">
                SİYER KRONOLOJİSİ ({events.length})
              </span>
              <button
                type="button"
                onClick={() => setTimelineModalOpen(true)}
                className="rounded-md bg-amber-200/90 hover:bg-amber-300 text-amber-950 font-bold px-2 py-0.5 text-[10px] border border-amber-400/80 shadow-2xs transition"
              >
                Çizelge & Harita
              </button>
            </div>
            {events.length > 6 ? (
              <input
                type="text"
                placeholder="Siyer olayı ara..."
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                className="mb-2 w-full rounded-md border border-stone-300 bg-stone-100/80 px-2.5 py-1 text-xs text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-hidden shadow-2xs transition"
              />
            ) : null}
            <ul className="max-h-36 space-y-1 overflow-y-auto pr-1 text-xs">
              {filteredEvents.map((ev) => (
                <li key={ev.id}>
                  <button
                    type="button"
                    onClick={() => jumpToEvent(ev.id)}
                    className="w-full rounded-md px-2.5 py-1.5 text-left border border-stone-200 bg-stone-50 hover:bg-amber-100/70 hover:border-amber-300 transition text-stone-800 shadow-2xs"
                  >
                    <span className="font-semibold text-stone-900">{ev.name}</span>
                    {ev.year_hijri ? (
                      <span className="ml-1 text-[10px] text-stone-600 font-mono">({ev.year_hijri} h.)</span>
                    ) : (
                      <span className="ml-1 text-[9px] text-amber-800 font-medium">(Hicret Öncesi)</span>
                    )}
                    {ev.place ? <span className="ml-1 text-[10px] text-stone-500">· {ev.place}</span> : null}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="flex flex-1 flex-col overflow-hidden">
          <p className="mb-1 text-[11px] font-semibold tracking-wider uppercase text-stone-400">
            İÇİNDEKİLER ({filteredSections.length})
          </p>
          {sections.length > 5 ? (
            <input
              type="text"
              placeholder="Bölüm başlığı veya kitap metni ara..."
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="mb-2 w-full rounded-md border border-stone-300 bg-stone-100/80 px-2.5 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-hidden shadow-2xs transition"
            />
          ) : null}
          <ul className="flex-1 space-y-1 overflow-y-auto pr-1 text-sm">
            {filteredSections.slice(0, visibleTocCount).map((s) => {
              const q = sectionFilter.toLowerCase().trim()
              const matchedInBodyOnly = Boolean(q && !s.title.toLowerCase().includes(q) && s.text?.toLowerCase().includes(q))
              return (
                <li key={s.id} className={s.parent_id ? 'pl-3 border-l border-stone-200 dark:border-stone-800 ml-1' : ''}>
                  <button
                    type="button"
                    onClick={() => selectSection(s.id)}
                    className={`block w-full text-left py-1.5 px-3 rounded-md transition text-xs leading-snug ${
                      activeId === s.id
                        ? 'bg-amber-100/90 font-bold text-amber-950 border-l-4 border-amber-600 shadow-2xs'
                        : s.parent_id
                          ? 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/80 hover:text-stone-950 font-normal'
                          : 'text-stone-900 dark:text-stone-100 hover:bg-stone-200/80 hover:text-stone-950 font-semibold'
                    }`}
                  >
                    <span>
                      {(s.title || '(başlıksız bölüm)').replace(/\s*\(([^)]*[\u0600-\u06FF][^)]*)\)\s*$/, (_, ar: string) => ` — ${ar}`)}
                    </span>
                    {matchedInBodyOnly ? (
                      <span className="ml-1.5 inline-block rounded bg-amber-200/80 px-1.5 py-0.2 text-[9px] font-bold text-amber-950">
                        Metinde geçti
                      </span>
                    ) : null}
                  </button>
                </li>
              )
            })}
            {filteredSections.length > visibleTocCount ? (
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleTocCount((n) => n + 120)}
                  className="w-full rounded-md border border-stone-300 bg-stone-100/80 px-2.5 py-1.5 text-center text-[11px] font-semibold text-stone-700 hover:bg-stone-200 transition cursor-pointer"
                >
                  Daha fazla bölüm göster (+120 · Kalan {(filteredSections.length - visibleTocCount).toLocaleString('tr-TR')})
                </button>
              </li>
            ) : null}
            {filteredSections.length === 0 ? (
              <li className="text-xs text-stone-400 py-2">Eşleşen bölüm bulunamadı.</li>
            ) : null}
          </ul>
        </div>
      </aside>
    ) : null}

      {/* Main Reading Canvas */}
      <section
        ref={readerPageRef}
        onScroll={(e) => {
          const top = (e.currentTarget as HTMLElement).scrollTop
          if (bookId && activeId !== null) {
            bookScrollPositions.set(`${bookId}:${activeId}`, top)
          }
        }}
        className="premium-book-reader__page flex-1 overflow-auto pr-2"
      >
        {currentBook ? (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded bg-rubric-100 px-2 py-0.5 text-[11px] font-semibold text-rubric-800">
                  {resolveMainCategory(currentBook)}
                </span>
                <span className="rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-900">
                  {resolveSubCategory(currentBook)}
                </span>
                {currentBook.language ? (
                  <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] text-stone-500 uppercase">
                    {currentBook.language === 'ar' ? 'Arapça Matn' : currentBook.language === 'ar-tr' ? 'Arapça / Türkçe' : currentBook.language}
                  </span>
                ) : null}
              </div>
              <h1 className="mt-1 text-lg font-bold text-stone-900" dir="ltr">
                <span>{currentBook.title}</span>
                {currentBook.author ? <span dir="ltr" className="font-normal text-stone-500">{'\u200E'} — {currentBook.author}</span> : null}
              </h1>
            </div>

            <div className="flex w-full sm:w-auto flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSidebarOpen((v) => !v)}
                className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-700 transition shadow-2xs"
                title={sidebarOpen ? 'Kenar çubuğunu gizle (tam genişlikte okuma)' : 'İçindekiler menüsünü aç'}
              >
                {sidebarOpen ? '⇤ Geniş Ekran' : '⇥ İçindekiler'}
              </button>

              {/* 4-Way Reading Mode Selector */}
              <div className="grid w-full grid-cols-2 gap-1 sm:inline-flex sm:w-auto sm:items-center sm:gap-0 rounded-xl sm:rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-100/90 dark:bg-stone-800 p-1 sm:p-0.5 text-xs shadow-2xs">
                <button
                  type="button"
                  onClick={() => setReadingMode('turkish')}
                  className={`rounded-lg sm:rounded-md px-2.5 py-1.5 sm:py-1 text-center text-xs font-semibold transition ${
                    readingMode === 'turkish'
                      ? 'bg-rubric-700 text-white shadow-xs'
                      : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
                  }`}
                  title="Bölümün eksiksiz tam Türkçe metnini oku"
                >
                  Tam Türkçe Metin
                </button>
                <button
                  type="button"
                  onClick={() => setReadingMode('parallel')}
                  className={`rounded-lg sm:rounded-md px-2.5 py-1.5 sm:py-1 text-center text-xs font-semibold transition ${
                    readingMode === 'parallel'
                      ? 'bg-rubric-700 text-white shadow-xs'
                      : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
                  }`}
                  title="Tam Türkçe metin ile Arapça orijinal metni yan yana paralel oku"
                >
                  İki Dilli (Paralel)
                </button>
                <button
                  type="button"
                  onClick={() => setReadingMode('scroll')}
                  className={`rounded-lg sm:rounded-md px-2.5 py-1.5 sm:py-1 text-center text-xs font-semibold transition ${
                    readingMode === 'scroll'
                      ? 'bg-rubric-700 text-white shadow-xs'
                      : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
                  }`}
                  title="Tüm bölümü kesintisiz tam sayfa oku"
                >
                  Kesintisiz Akış
                </button>
                <button
                  type="button"
                  onClick={() => setReadingMode('paged')}
                  className={`rounded-lg sm:rounded-md px-2.5 py-1.5 sm:py-1 text-center text-xs font-semibold transition ${
                    readingMode === 'paged'
                      ? 'bg-rubric-700 text-white shadow-xs'
                      : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
                  }`}
                  title="Sayfa sayfa e-kitap düzeni"
                >
                  Sayfa Sayfa
                </button>
              </div>

              {active ? (
                <button
                  type="button"
                  onClick={() => void copySectionToClipboard()}
                  className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1 text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-700 transition shadow-2xs"
                  title="Bölümü panoya kopyala"
                >
                  {copiedSection ? '✓ Kopyalandı' : 'Kopyala'}
                </button>
              ) : null}

              {onSummarize && active ? (
                <button
                  type="button"
                  onClick={() => {
                    const prompt = `"${currentBook?.title ?? ''}" eserinin "${active.title}" bölümünü tahlil et. Metindeki temel İslami ve ahlaki nasihatleri, belağat inceliklerini, kinayeleri ve hayata yansıyan dersleri şemalı ve maddeli olarak açıkla:\n\n${active.text.slice(0, 4500)}`
                    onSummarize(prompt)
                  }}
                  className="rounded-lg border border-rubric-300 dark:border-rubric-800 bg-rubric-50 dark:bg-rubric-950/60 px-2.5 py-1 text-xs font-semibold text-rubric-800 dark:text-rubric-300 hover:bg-rubric-100 transition shadow-2xs"
                  title="Yapay zekâ ile bu bölümün nasihatlerini ve hikmetlerini şemalaştır"
                >
                  Yapay Zekâ ile Tahlil Et
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {active ? (
          <article className="w-full max-w-5xl xl:max-w-6xl mx-auto px-1 sm:px-4">
            {active.title ? (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-2">
                <div className="min-w-0">
                  {(() => {
                    const trailingArMatch = active.title.match(/^(.*?)\s*\(([^)]*[\u0600-\u06FF][^)]*)\)\s*$/)
                    if (trailingArMatch && trailingArMatch[1].trim()) {
                      return (
                        <>
                          <div className="flex items-center gap-2">
                            <span className="text-rubric-600 dark:text-rubric-400 text-lg shrink-0">✦</span>
                            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100" dir="ltr">
                              {trailingArMatch[1].trim()}
                            </h2>
                          </div>
                          <p dir="rtl" lang="ar" className="mt-1 font-arabic text-base font-medium text-stone-500 text-right sm:text-left">
                            {trailingArMatch[2].trim()}
                          </p>
                        </>
                      )
                    }
                    return (
                      <div className="flex items-center gap-2">
                        <span className="text-rubric-600 dark:text-rubric-400 text-lg shrink-0">✦</span>
                        <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100" dir="auto">
                          {active.title}
                        </h2>
                      </div>
                    )
                  })()}
                </div>
                <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                  {sections.length > 1 ? (
                    <span className="rounded bg-stone-100 dark:bg-stone-800 px-2 py-0.5 font-medium tabular-nums">
                      Bölüm {sections.findIndex((s) => s.id === active.id) + 1} / {sections.length}
                    </span>
                  ) : null}
                  <span className="rounded bg-stone-100 dark:bg-stone-800 px-2 py-0.5 tabular-nums">
                    ~{Math.max(1, Math.round(active.text.split(/\s+/).length / 180))} dk okuma
                  </span>
                  {!parsedBilingual.isBilingual && parsedBilingual.arabicParagraphs.length > 0 && onSummarize ? (
                    <button
                      type="button"
                      onClick={() => {
                        const prompt = `"${currentBook?.title ?? ''}" eserinin "${active.title}" bölümündeki şu Arapça metni akıcı Türkçeye tercüme et ve içindeki fıkhî/ilmî hükümleri maddeler halinde izah et:\n\n${active.text.slice(0, 4500)}`
                        onSummarize(prompt)
                      }}
                      className="rounded-md border border-amber-400 bg-amber-100 hover:bg-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-950 transition shadow-2xs"
                    >
                      Türkçeye Tercüme & Şerh Et
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* Kelime & Cümle Tahlil Kartı (Arapça kelimeye tıklandığında veya cümle fareyle seçildiğinde açılır) */}
            {activeWord && (
              <div className="sticky top-2 z-20 mb-6 rounded-2xl border-2 border-amber-400/90 dark:border-amber-700/80 bg-amber-50/95 dark:bg-stone-900/95 p-4 shadow-xl backdrop-blur-md font-sans">
                <div className="flex items-start justify-between gap-3 border-b border-amber-200 dark:border-stone-700 pb-2.5 mb-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span dir="rtl" lang="ar" className="font-arabic text-2xl font-bold text-stone-950 dark:text-stone-100 leading-relaxed">
                      {activeWord.word.length > 140 ? activeWord.word.slice(0, 140) + '…' : activeWord.word}
                    </span>
                    {!activeWord.isPhrase && activeWord.cleaned && activeWord.cleaned !== activeWord.word ? (
                      <span className="text-xs text-stone-500 font-arabic">({activeWord.cleaned})</span>
                    ) : null}
                    <span className="rounded-md bg-amber-200 dark:bg-amber-950 text-amber-950 dark:text-amber-200 text-[10px] font-bold px-2.5 py-0.5 border border-amber-400/60">
                      {activeWord.isPhrase ? 'Cümle / İfade Tercümesi & Lügat' : 'Kelime Tahlili & Lügat'}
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
                    Arapça ifade ve kelime lügati çözümleniyor…
                  </p>
                ) : (
                  <div className="space-y-3 text-xs">
                    {/* Tam Türkçe Cümle / İfade Tercümesi */}
                    {activeWord.phraseTranslation?.translation_tr ? (
                      <div className="rounded-xl border border-emerald-400/80 dark:border-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/50 p-3.5 shadow-2xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-emerald-950 dark:text-emerald-300 text-[11px] uppercase tracking-wider">
                            {activeWord.isPhrase ? 'Seçilen İfadenin / Cümlenin Türkçesi:' : 'Türkçe Karşılığı:'}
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

                    {/* Cümledeki Kelimelerin Tek Tek Çözümlemesi */}
                    {activeWord.phraseTranslation && activeWord.phraseTranslation.word_by_word.length > 1 ? (
                      <div className="space-y-1.5">
                        <p className="font-bold text-stone-700 dark:text-stone-300 text-[11px] uppercase tracking-wide">
                          Kelime Kelime Çözümleme ({activeWord.phraseTranslation.word_by_word.length} kelime):
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
                          {activeWord.phraseTranslation.word_by_word.map((wb, wIdx) => (
                            <button
                              key={wIdx}
                              type="button"
                              onClick={() => void handleArabicWordClick(wb.word_ar)}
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

                    {/* Sözlük Eşleşmeleri (Tek kelime veya ek lügat kayıtları) */}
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

                    {/* Müfredât / Belağat Kök İzahı */}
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

                    {/* Cümle / Belağat Tahlili Butonu */}
                    {onSummarize && (
                      <div className="pt-2 flex items-center justify-end gap-2 border-t border-amber-200/60 dark:border-stone-800">
                        <button
                          type="button"
                          onClick={() => {
                            const prompt = `"${currentBook?.title ?? ''}" eserindeki "${activeWord.word}" ifadesinin/cümlenin nahiv (i'rab), belağat inceliği ve akıcı Türkçe tercümesini maddeler halinde açıkla:\n\nSeçilen İfade: ${activeWord.word}\nMetin Bağlamı:\n${active?.text?.slice(0, 1000) ?? ''}`
                            onSummarize(prompt)
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-amber-100 hover:bg-amber-200 px-3 py-1 text-xs font-bold text-amber-950 transition shadow-2xs"
                        >
                          <span>Yapay Zekâ ile Cümle ve İ'rab Tahlili</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 1. Tam Türkçe Okuma Görünümü */}
            {readingMode === 'turkish' && parsedBilingual.turkishParagraphs.length > 0 ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/80 dark:border-stone-700 bg-amber-50/70 dark:bg-stone-850 px-4 py-2.5">
                  <span className="text-xs font-bold text-amber-950 dark:text-amber-200 uppercase tracking-wider flex items-center gap-2">
                    <span>Tam Türkçe Metin ({parsedBilingual.turkishParagraphs.length} Paragraf)</span>
                  </span>
                  {parsedBilingual.arabicParagraphs.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setReadingMode('parallel')}
                      className="text-xs font-semibold text-rubric-700 dark:text-amber-300 hover:underline"
                    >
                      Arapça Orijinal Metin ile Yan Yana Aç →
                    </button>
                  ) : null}
                </div>

                {parsedBilingual.turkishParagraphs.map((para, pIdx) => (
                  <div
                    key={pIdx}
                    dir="ltr"
                    className="rounded-2xl border border-stone-200/90 dark:border-stone-700 bg-white/90 dark:bg-stone-850 p-6 sm:p-7 text-left font-sans text-base sm:text-lg leading-relaxed text-stone-850 dark:text-stone-100 shadow-xs"
                  >
                    <div className="whitespace-pre-line">{para}</div>
                  </div>
                ))}

                {parsedBilingual.arabicParagraphs.length > 0 ? (
                  <details className="mt-6 rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50/70 dark:bg-stone-900/50 p-4">
                    <summary className="cursor-pointer text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider select-none">
                      Bu Bölümün Arapça Orijinal Metnini Göster ({parsedBilingual.arabicParagraphs.length} Paragraf — Kelimeye Tıkla veya Cümle Seç)
                    </summary>
                    <div className="mt-4 space-y-4">
                      {parsedBilingual.arabicParagraphs.map((para, pIdx) => (
                        <div
                          key={pIdx}
                          dir="rtl"
                          lang="ar"
                          className="rounded-2xl border border-stone-200/90 dark:border-stone-700 bg-mushaf-50/70 dark:bg-stone-900 p-6 text-right font-arabic leading-[2.6] text-stone-900 dark:text-stone-100 shadow-xs"
                          style={{ fontSize: 'var(--arabic-page)' }}
                        >
                          <InteractiveArabicText
                            text={para}
                            onWordClick={handleArabicWordClick}
                            onSentenceSelect={handleArabicWordClick}
                          />
                          <div className="mt-2 flex justify-start" dir="ltr">
                            <button
                              type="button"
                              onClick={() => void handleArabicWordClick(para)}
                              className="rounded-md border border-amber-300 dark:border-stone-700 bg-amber-50 dark:bg-stone-800 hover:bg-amber-100 px-2.5 py-0.5 text-[11px] font-sans font-semibold text-amber-950 dark:text-amber-200 transition"
                            >
                              Bu Paragrafı / Cümleyi Çözümle
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </details>
                ) : null}
              </div>
            ) : readingMode === 'parallel' && parsedBilingual.isBilingual ? (
              /* 2. İki Dilli (Paralel) Görünüm: Sol Sütun Tam Türkçe, Sağ Sütun Arapça Orijinal */
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                {/* Sol Sütun: Tam Türkçe Tercüme ve İzah */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-amber-500/40 dark:border-stone-700 pb-2 mb-2">
                    <span className="text-xs font-bold text-stone-800 dark:text-stone-200 uppercase tracking-wider flex items-center gap-1.5">
                      <span>Tam Türkçe Metin</span>
                    </span>
                    {onSummarize && (
                      <button
                        type="button"
                        onClick={() => {
                          const prompt = `"${currentBook?.title ?? ''}" eserinin "${active.title}" bölümünün şu Türkçe metnini fıkhî/tarihî tahlille genişlet:\n\n${parsedBilingual.turkishParagraphs.join('\n\n')}`
                          onSummarize(prompt)
                        }}
                        className="text-[11px] text-rubric-700 dark:text-rubric-400 font-bold hover:underline"
                      >
                        İlim Tahlili
                      </button>
                    )}
                  </div>
                  {parsedBilingual.turkishParagraphs.map((para, pIdx) => (
                    <div
                      key={pIdx}
                      dir="ltr"
                      className="rounded-2xl border border-stone-200/90 dark:border-stone-700 bg-white/90 dark:bg-stone-850 p-5 sm:p-6 text-left font-sans text-base leading-relaxed text-stone-850 dark:text-stone-100 shadow-xs"
                    >
                      <div className="whitespace-pre-line">{para}</div>
                    </div>
                  ))}
                </div>

                {/* Sağ Sütun: Arapça Tahkikli Orijinal Metin */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-gold-600/30 pb-2 mb-2">
                    <span className="text-xs font-bold text-rubric-800 dark:text-rubric-300 uppercase tracking-wider flex items-center gap-1.5">
                      <span>Arapça Orijinal Metin</span>
                    </span>
                    <span className="text-[10px] text-stone-500 dark:text-stone-400 font-sans">
                      (Kelimeye tıkla veya cümleyi fareyle seç)
                    </span>
                  </div>
                  {parsedBilingual.arabicParagraphs.map((para, pIdx) => (
                    <div
                      key={pIdx}
                      dir="rtl"
                      lang="ar"
                      className="rounded-2xl border border-stone-200/90 dark:border-stone-700 bg-mushaf-50/70 dark:bg-stone-900/70 p-6 sm:p-7 text-right font-arabic leading-[2.6] text-stone-900 dark:text-stone-100 shadow-xs"
                      style={{ fontSize: 'var(--arabic-page)' }}
                    >
                      <InteractiveArabicText
                        text={para}
                        onWordClick={handleArabicWordClick}
                        onSentenceSelect={handleArabicWordClick}
                      />
                      <div className="mt-3 pt-2 border-t border-stone-200/60 dark:border-stone-800 flex justify-start" dir="ltr">
                        <button
                          type="button"
                          onClick={() => void handleArabicWordClick(para)}
                          className="rounded-md border border-amber-300 dark:border-stone-700 bg-amber-50/90 dark:bg-stone-800 hover:bg-amber-100 px-2.5 py-1 text-[11px] font-sans font-semibold text-amber-950 dark:text-amber-200 transition shadow-2xs"
                        >
                          Bu Cümleyi / Paragrafı Çözümle
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Tek Sütun / Kesintisiz veya Sayfalı Görünüm */
              <div className="space-y-4">
                {paragraphsToRender.map((paragraph, idx) => {
                  const cleanedPara = cleanBilingualHeader(paragraph)
                  if (!cleanedPara) return null
                  const isAr = isArabicParagraph(cleanedPara)
                  if (isAr) {
                    return (
                      <div
                        key={idx}
                        dir="rtl"
                        lang="ar"
                        className="rounded-2xl border border-stone-200/90 dark:border-stone-700 bg-mushaf-50/70 dark:bg-stone-900/70 p-6 sm:p-8 text-right font-arabic leading-[2.6] text-stone-900 dark:text-stone-100 shadow-xs"
                        style={{ fontSize: 'var(--arabic-page)' }}
                      >
                        <InteractiveArabicText
                          text={cleanedPara}
                          onWordClick={handleArabicWordClick}
                          onSentenceSelect={handleArabicWordClick}
                        />
                        <div className="mt-3 pt-2 border-t border-stone-200/60 dark:border-stone-800 flex justify-start" dir="ltr">
                          <button
                            type="button"
                            onClick={() => void handleArabicWordClick(cleanedPara)}
                            className="rounded-md border border-amber-300 dark:border-stone-700 bg-amber-50/90 dark:bg-stone-800 hover:bg-amber-100 px-2.5 py-1 text-[11px] font-sans font-semibold text-amber-950 dark:text-amber-200 transition shadow-2xs"
                          >
                            Bu Cümleyi / Paragrafı Çözümle
                          </button>
                        </div>
                      </div>
                    )
                  }

                  const trimmed = cleanedPara.trim()
                  const isMadde = trimmed.startsWith('MADDE ') || trimmed.startsWith('المَادَّةُ ')

                  if (isMadde) {
                    const lines = trimmed.split('\n')
                    const headerLine = lines[0]
                    const bodyLines = lines.slice(1)

                    return (
                      <div
                        key={idx}
                        className="rounded-2xl border-2 border-amber-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 p-6 shadow-xs transition hover:border-amber-400"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 dark:border-stone-700 pb-3 mb-3">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-200 dark:bg-amber-950 text-amber-950 dark:text-amber-200 text-xs font-bold shadow-2xs">
                              </span>
                            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 leading-snug">
                              {headerLine}
                            </h3>
                          </div>
                          {onSummarize ? (
                            <button
                              type="button"
                              onClick={() => {
                                const prompt = `Mecelle'nin "${headerLine}" kaidesini fıkhî usûl ve günümüz hukuk/ticaret hayatındaki tatbikatı açısından şemalı ve maddeli olarak açıkla:\n\n${trimmed}`
                                onSummarize(prompt)
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-400 bg-amber-100 dark:bg-amber-950 hover:bg-amber-200 px-2.5 py-1 text-xs font-bold text-amber-950 dark:text-amber-200 transition shadow-2xs"
                              title="Bu kaidenin tatbikatını yapay zekâ ile incele"
                            >
                              <span>Kaideyi Tahlil Et</span>
                            </button>
                          ) : null}
                        </div>

                        {bodyLines.length > 0 ? (
                          <div className="space-y-2 text-stone-800 dark:text-stone-200 text-sm leading-relaxed">
                            {bodyLines.map((line, lIdx) => {
                              const trimmedLine = line.trim()
                              if (!trimmedLine) return null
                              if (trimmedLine.startsWith('* ') || trimmedLine.startsWith('- ')) {
                                return (
                                  <div key={lIdx} className="flex items-start gap-2 pl-1">
                                    <span className="text-amber-700 font-bold mt-0.5">•</span>
                                    <span>{trimmedLine.replace(/^[*\-]\s+/, '')}</span>
                                  </div>
                                )
                              }
                              return <p key={lIdx}>{trimmedLine}</p>
                            })}
                          </div>
                        ) : null}
                      </div>
                    )
                  }

                  const isTurkishExplanation = paragraph.trim().startsWith('【') || trimmed.startsWith('') || trimmed.startsWith('[İzah')
                  if (isTurkishExplanation) {
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl border border-amber-300/80 dark:border-stone-700 bg-amber-50/70 dark:bg-stone-850 p-6 sm:p-7 shadow-xs text-stone-900 dark:text-stone-100 leading-relaxed font-sans text-base sm:text-lg"
                      >
                        <div className="whitespace-pre-line font-medium">{trimmed}</div>
                      </div>
                    )
                  }

                  return (
                    <div
                      key={idx}
                      dir="ltr"
                      className="rounded-xl border border-stone-200 dark:border-stone-700 bg-white/90 dark:bg-stone-850 p-5 text-left font-sans text-base leading-relaxed text-stone-800 dark:text-stone-200 shadow-2xs"
                    >
                      <div className="whitespace-pre-line">{trimmed}</div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Chapter Navigation Buttons */}
            {(() => {
              const currentSectionIdx = sections.findIndex((s) => s.id === activeId)
              const prevSection = currentSectionIdx > 0 ? sections[currentSectionIdx - 1] : null
              const nextSection = currentSectionIdx >= 0 && currentSectionIdx < sections.length - 1 ? sections[currentSectionIdx + 1] : null
              return (
                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-5">
                  {prevSection ? (
                    <button
                      type="button"
                      aria-label="Önceki Bölüm"
                      title={prevSection.title}
                      onClick={() => selectSection(prevSection.id)}
                      className="flex items-center gap-2 rounded-lg border border-stone-300 bg-stone-50 hover:bg-stone-100 px-4 py-2 text-xs font-semibold text-stone-800 transition shadow-2xs"
                    >
                      <span>◀ Önceki Bölüm</span>
                    </button>
                  ) : <div />}
                  {nextSection ? (
                    <button
                      type="button"
                      aria-label="Sonraki Bölüm"
                      title={nextSection.title}
                      onClick={() => selectSection(nextSection.id)}
                      className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-100/80 hover:bg-amber-200 px-4 py-2 text-xs font-bold text-amber-950 transition shadow-2xs ml-auto"
                    >
                      <span>Sonraki Bölüm ▶</span>
                    </button>
                  ) : null}
                </div>
              )
            })()}

            {!scrollMode && pages.length > 1 ? (
              <div className="mt-6 flex items-center justify-between gap-3 border-t border-stone-200 pt-3">
                <button
                  type="button"
                  disabled={clampedPageIndex === 0}
                  onClick={() => setPageIndex((i) => Math.max(0, i - 1))}
                  className="rounded border border-stone-300 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-rubric-800 transition hover:bg-stone-200 disabled:pointer-events-none disabled:opacity-30"
                >
                  ◀ Önceki sayfa
                </button>
                <span className="text-xs text-stone-500">
                  Sayfa {clampedPageIndex + 1} / {pages.length}
                </span>
                <button
                  type="button"
                  disabled={clampedPageIndex >= pages.length - 1}
                  onClick={() => setPageIndex((i) => Math.min(pages.length - 1, i + 1))}
                  className="rounded border border-stone-300 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-rubric-800 transition hover:bg-stone-200 disabled:pointer-events-none disabled:opacity-30"
                >
                  Sonraki sayfa ▶
                </button>
              </div>
            ) : null}

            <div className="mt-6 border-t border-stone-200 pt-4">
              <NotesBookmark targetType="book_section" targetId={`${active.book_id}:${active.id}`} />
            </div>
          </article>
        ) : (
          <div className="py-12 text-center text-sm text-stone-500">
            Soldaki listeden bir bölüm veya Siyer olayı seçerek okumaya başlayabilirsiniz.
          </div>
        )}
      </section>

      {/* Interactive Siyer Timeline Modal */}
      {timelineModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
              <div>
                <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100">İnteraktif Siyer-i Nebî Zaman Çizelgesi, Mekân & Şahıs İndeksi</h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                  Resûlullah'ın (s.a.v.) mübarek velâdetinden (571 M) refîk-i a'lâya irtihaline (632 M / 11 H) kadar dönüm noktaları, mekânlar ve çok kaynaklı (İbn İshâk ⟷ İbn Kesîr) karşılaştırma
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTimelineModalOpen(false)
                  setComparingEvent(null)
                }}
                className="rounded p-1 text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800 hover:text-stone-700 dark:hover:text-stone-200"
              >
                </button>
            </div>

            {/* Period Filter Tabs */}
            <div className="my-3 flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                onClick={() => setTimelinePeriodFilter('all')}
                className={`rounded px-3 py-1 font-semibold transition ${
                  timelinePeriodFilter === 'all'
                    ? 'bg-rubric-700 text-white'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                }`}
              >
                Tümü ({events.length} Hadise)
              </button>
              <button
                type="button"
                onClick={() => setTimelinePeriodFilter('mekke_once')}
                className={`rounded px-3 py-1 font-semibold transition ${
                  timelinePeriodFilter === 'mekke_once'
                    ? 'bg-amber-800 text-white'
                    : 'bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/60'
                }`}
              >
                Mekke — Bi'set Öncesi (571–610 M)
              </button>
              <button
                type="button"
                onClick={() => setTimelinePeriodFilter('mekke_nubuwwat')}
                className={`rounded px-3 py-1 font-semibold transition ${
                  timelinePeriodFilter === 'mekke_nubuwwat'
                    ? 'bg-orange-800 text-white'
                    : 'bg-orange-50 dark:bg-orange-950/60 text-orange-900 dark:text-orange-200 hover:bg-orange-100 dark:hover:bg-orange-900/60'
                }`}
              >
                Mekke — Peygamberlik & Çile (610–622 M)
              </button>
              <button
                type="button"
                onClick={() => setTimelinePeriodFilter('medine_ilk')}
                className={`rounded px-3 py-1 font-semibold transition ${
                  timelinePeriodFilter === 'medine_ilk'
                    ? 'bg-emerald-800 text-white'
                    : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
                }`}
              >
                Medine — Kuruluş & Gazveler (1–5 H)
              </button>
              <button
                type="button"
                onClick={() => setTimelinePeriodFilter('medine_son')}
                className={`rounded px-3 py-1 font-semibold transition ${
                  timelinePeriodFilter === 'medine_son'
                    ? 'bg-purple-800 text-white'
                    : 'bg-purple-50 dark:bg-purple-950/60 text-purple-900 dark:text-purple-200 hover:bg-purple-100 dark:hover:bg-purple-900/60'
                }`}
              >
                Medine — Fetihler & Vefat (6–11 H)
              </button>
            </div>

            {/* Place (Mekân) & Person (Şahsiyet) Index Filters */}
            <div className="mb-4 grid gap-2 sm:grid-cols-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-white/80 dark:bg-stone-850 p-3 text-xs">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">Mekân İndeksi</span>
                <div className="flex flex-wrap gap-1">
                  {(['Tümü', ...Array.from(new Set(events.map((e) => e.place).filter((p): p is string => Boolean(p)))).slice(0, 8)]).map((pl) => (
                    <button
                      key={pl}
                      type="button"
                      onClick={() => setTimelinePlaceFilter(pl)}
                      className={`rounded px-2 py-0.5 text-[11px] font-medium transition ${
                        timelinePlaceFilter === pl
                          ? 'bg-amber-700 text-white'
                          : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200'
                      }`}
                    >
                      {pl}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">Şahsiyet & Konu Etiketi</span>
                <div className="flex flex-wrap gap-1">
                  {['Tümü', 'Vahiy', 'Hicret', 'Gazve', 'Bedir', 'Uhud', 'Hendek', 'Hudeybiye', 'Mekke', 'Veda'].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setTimelinePersonFilter(tag)}
                      className={`rounded px-2 py-0.5 text-[11px] font-medium transition ${
                        timelinePersonFilter === tag
                          ? 'bg-emerald-700 text-white'
                          : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Multi-Source Comparison Drawer inside Modal */}
            {comparingEvent ? (
              <div className="mb-5 rounded-xl border-2 border-amber-400 dark:border-amber-600 bg-amber-50/60 dark:bg-stone-850 p-4 shadow-md">
                <div className="flex items-center justify-between border-b border-amber-200 dark:border-stone-700 pb-2.5 mb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      Çok Kaynaklı Siyer Karşılaştırması (İbn İshâk ⟷ İbn Kesîr)
                    </span>
                    <h4 className="text-base font-bold text-stone-900 dark:text-stone-100">{comparingEvent.event.name}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setComparingEvent(null)}
                    className="rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:text-stone-200"
                  >
                    Karşılaştırmayı Kapat </button>
                </div>
                {comparingEvent.sections.length === 0 ? (
                  <p className="text-xs text-stone-600">Bu olay için eşleşen bölüm bulunamadı.</p>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {comparingEvent.sections.map((sec) => {
                      const bk = books.find((b) => b.id === sec.book_id)
                      return (
                        <div key={`${sec.book_id}:${sec.id}`} className="flex flex-col justify-between rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 p-3.5">
                          <div>
                            <span className="inline-block rounded bg-rubric-50 dark:bg-stone-800 px-2 py-0.5 text-[10px] font-bold text-rubric-800 dark:text-amber-300">
                              {bk?.title ?? sec.book_id} {bk?.author ? `— ${bk.author}` : ''}
                            </span>
                            <h5 className="mt-1.5 text-xs font-bold text-stone-900 dark:text-stone-100">{sec.title}</h5>
                            <p className="mt-1.5 text-xs text-stone-600 dark:text-stone-300 line-clamp-4 leading-relaxed">
                              {sec.text.replace(/【[^】]+】/g, '').trim().slice(0, 320)}…
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setTimelineModalOpen(false)
                              setComparingEvent(null)
                              goToSection(sec.book_id, sec.id)
                            }}
                            className="mt-3 w-full rounded bg-amber-800 hover:bg-amber-900 px-3 py-1.5 text-xs font-semibold text-white transition"
                          >
                            Bu Eserde Tam Metni Oku →
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            ) : null}

            {/* Events Timeline Stepper Cards */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {events
                .filter((ev) => {
                  if (timelinePlaceFilter !== 'Tümü' && ev.place !== timelinePlaceFilter) return false
                  if (timelinePersonFilter !== 'Tümü') {
                    const q = timelinePersonFilter.toLocaleLowerCase('tr')
                    if (!ev.name.toLocaleLowerCase('tr').includes(q) && !(ev.place ?? '').toLocaleLowerCase('tr').includes(q)) {
                      return false
                    }
                  }
                  if (timelinePeriodFilter === 'all') return true
                  if (timelinePeriodFilter === 'mekke_once') return ev.year_hijri === null && !ev.id.includes('hira') && !ev.id.includes('nubuwwat') && !ev.id.includes('davet')
                  if (timelinePeriodFilter === 'mekke_nubuwwat') return ev.year_hijri === null && (ev.id.includes('hira') || ev.id.includes('davet') || ev.id.includes('habes') || ev.id.includes('taif') || ev.id.includes('isra') || ev.id.includes('akabe') || ev.id.includes('boykot') || ev.id.includes('huzun'))
                  if (timelinePeriodFilter === 'medine_ilk') return ev.year_hijri !== null && ev.year_hijri >= 1 && ev.year_hijri <= 5
                  if (timelinePeriodFilter === 'medine_son') return ev.year_hijri !== null && ev.year_hijri >= 6
                  return true
                })
                .map((ev, idx) => (
                  <div key={ev.id} className="flex flex-col justify-between rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-100/70 dark:bg-stone-850 p-3.5 hover:border-rubric-600 dark:hover:border-rubric-500 hover:bg-white dark:hover:bg-stone-800 transition-all shadow-2xs">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs text-rubric-700 dark:text-rubric-400">#{idx + 1} {ev.year_hijri ? `${ev.year_hijri}. Hicrî Yıl` : 'Hicret Öncesi'}</span>
                        {ev.place ? (
                          <span className="rounded bg-stone-200 dark:bg-stone-800 px-1.5 py-0.5 text-[10px] font-medium text-stone-700 dark:text-stone-300">{ev.place}</span>
                        ) : null}
                      </div>
                      <h4 className="font-semibold text-sm text-stone-900 dark:text-stone-100 leading-snug">{ev.name}</h4>
                    </div>
                    <div className="mt-3 pt-2 border-t border-stone-200/60 dark:border-stone-800 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setTimelineModalOpen(false)
                          jumpToEvent(ev.id)
                        }}
                        className="flex-1 rounded bg-stone-50 dark:bg-stone-800 hover:bg-rubric-50 dark:hover:bg-rubric-950/80 hover:text-rubric-700 dark:hover:text-rubric-300 text-stone-700 dark:text-stone-200 font-semibold px-2 py-1 text-xs text-center border border-stone-200 dark:border-stone-700 transition-colors"
                      >
                        Bölümü Kitapta Aç →
                      </button>
                      <button
                        type="button"
                        title="Bu olayı farklı Siyer kaynaklarından karşılaştır"
                        onClick={() => {
                          window.api.getSiraEventSections(ev.id).then((secs) => {
                            setComparingEvent({ event: ev, sections: secs })
                          })
                        }}
                        className="rounded border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-stone-800 px-2 py-1 text-xs font-semibold text-amber-900 dark:text-amber-300 hover:bg-amber-100 transition-colors"
                      >
                        Kıyas
                      </button>
                    </div>
                  </div>
                ))}
            </div>

            <div className="mt-5 flex justify-end border-t border-stone-200 dark:border-stone-800 pt-3">
              <button
                type="button"
                onClick={() => setTimelineModalOpen(false)}
                className="rounded border border-stone-300 dark:border-stone-700 px-4 py-2 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
