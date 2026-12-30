import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  Ayah,
  Surah,
  SurahTafsirPageResult,
  TafsirEntry,
  TafsirSourceOption
} from '../../../main/db/queries'
import { normalizeArabic } from '../../../main/db/arabicNormalize'
import { stripEditionArtifacts } from '../editionText'
import { parseTafsirBakRedirect, resolveTafsirBakChain } from './TafsirCompare'
import { OPEN_CORE_ONLY_SETTING_KEY, isOpenCoreTafsirId } from '../utils/sourceLicenses'
import { getScholarlyGuidance, isClassicalSunniSource } from '../data/scholarlyGuidance'
import { ScholarlyGuidanceBadge } from './ScholarlyGuidanceBadge'
import { tokenizeAyahWords } from '../utils/ayahWords'
import { splitTextIntoBookPages } from '../utils/bookPagination'

const SURAH_TAFSIR_SOURCE_KEY = 'kutuphanem:surah-tafsir-source-v1'
const SURAH_TAFSIR_LAYOUT_KEY = 'kutuphanem:surah-tafsir-layout-v1'
const PAGE_SIZE = 25

interface SurahBookPage {
  key: string
  entry: TafsirEntry
  entryIndex: number
  subPageIndex: number
  subPageCount: number
  pageText: string
  cleanText: string
  bakTarget: number | null
  isArabic: boolean
}

function loadInitialLayout(): 'book' | 'list' {
  try {
    const saved = localStorage.getItem(SURAH_TAFSIR_LAYOUT_KEY)
    if (saved === 'list' || saved === 'book') return saved
  } catch {
    // ignore storage errors
  }
  return 'book'
}

const PREFERRED_DEFAULT_SOURCES = [
  'tr-tefsir-elmalili-sade',
  'tr-tefsir-taberi',
  'tr-tefsir-ibn-kesir',
  'tr-tefsir-kurtubi',
  'tr-tefsir-celaleyn',
  'tr-tefsir-tefhim',
  'ar-tafsir-al-tabari',
  'ar-tafsir-ibn-kathir'
]

export interface SurahReturnPoint {
  surah: number
  ayah: number
  sourceId: string
  sourceTitle: string
  token: number
}

interface SurahTafsirReaderProps {
  surah: Surah | undefined
  surahNumber: number
  ayahs: Ayah[]
  restorePoint?: SurahReturnPoint | null
  onSurahChange: (surahNumber: number) => void
  onCompareAyah: (surah: number, ayah: number, sourceId: string, sourceTitle: string) => void
  onWordClick?: (surah: number, ayah: number, position: number) => void
  onSummarize?: (prompt: string) => void
  hasPrevSurah: boolean
  hasNextSurah: boolean
}

function highlightMatch(text: string, query: string): React.ReactNode {
  const needle = query.trim().split(/\s+/)[0]
  if (!needle || needle.length < 2) return text
  const idx = text.toLocaleLowerCase('tr-TR').indexOf(needle.toLocaleLowerCase('tr-TR'))
  if (idx < 0) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-amber-300/70 px-0.5 text-stone-950">
        {text.slice(idx, idx + needle.length)}
      </mark>
      {text.slice(idx + needle.length)}
    </>
  )
}

function pickInitialSource(sources: TafsirSourceOption[], preferredId?: string): string {
  if (sources.length === 0) return ''
  if (preferredId && sources.some((s) => s.id === preferredId)) return preferredId
  try {
    const saved = localStorage.getItem(SURAH_TAFSIR_SOURCE_KEY)?.trim()
    if (saved && sources.some((s) => s.id === saved)) return saved
  } catch {
    // ignore storage errors
  }
  for (const preferred of PREFERRED_DEFAULT_SOURCES) {
    if (sources.some((s) => s.id === preferred)) return preferred
  }
  const firstTr = sources.find((s) => s.language === 'tr')
  return firstTr?.id ?? sources[0].id
}

async function fetchSurahPage(
  surahNumber: number,
  sourceId: string,
  limit: number,
  offset: number,
  search: string
): Promise<SurahTafsirPageResult> {
  if (typeof window.api.getTafsirsForSurahPage === 'function') {
    return window.api.getTafsirsForSurahPage(surahNumber, sourceId, { limit, offset, search })
  }
  const all =
    typeof window.api.getTafsirsForSurah === 'function'
      ? await window.api.getTafsirsForSurah(surahNumber, sourceId)
      : []
  const ayahRanges = all.map((e) => ({ ayah_from: e.ayah_from, ayah_to: e.ayah_to }))
  const q = search.trim()
  const filtered = q
    ? all.filter((e) => {
        const clean = stripEditionArtifacts(e.text)
        const qTr = q.toLocaleLowerCase('tr-TR')
        const qAr = normalizeArabic(q).toLocaleLowerCase('tr-TR')
        return (
          clean.toLocaleLowerCase('tr-TR').includes(qTr) ||
          (Boolean(qAr) && normalizeArabic(clean).toLocaleLowerCase('tr-TR').includes(qAr))
        )
      })
    : all
  const slice = filtered.slice(offset, offset + limit)
  return {
    entries: slice,
    totalCount: filtered.length,
    hasMore: offset + slice.length < filtered.length,
    ayahRanges
  }
}

export function SurahTafsirReader({
  surah,
  surahNumber,
  ayahs,
  restorePoint,
  onSurahChange,
  onCompareAyah,
  onWordClick,
  onSummarize,
  hasPrevSurah,
  hasNextSurah
}: SurahTafsirReaderProps): React.JSX.Element {
  const [sources, setSources] = useState<TafsirSourceOption[]>([])
  const [selectedSourceId, setSelectedSourceId] = useState(restorePoint?.sourceId ?? '')
  const [entries, setEntries] = useState<TafsirEntry[]>([])
  const [ayahRanges, setAyahRanges] = useState<Array<{ ayah_from: number; ayah_to: number }>>([])
  const [windowStartOffset, setWindowStartOffset] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadingPrev, setLoadingPrev] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [showArabic, setShowArabic] = useState(true)
  const [showMeal, setShowMeal] = useState(true)
  const [hideEditionMarks, setHideEditionMarks] = useState(true)
  const [classicSunniOnly, setClassicSunniOnly] = useState(false)
  const [viewStyle, setViewStyle] = useState<'book' | 'list'>(loadInitialLayout)
  const [bookPageIndex, setBookPageIndex] = useState(0)
  const [showContinuationAyah, setShowContinuationAyah] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [jumpAyah, setJumpAyah] = useState<number>(restorePoint?.ayah ?? 1)
  const [missingAyahNotice, setMissingAyahNotice] = useState<{
    ayah: number
    nearestAyah: number | null
    reason?: string
  } | null>(null)
  const [highlightedKey, setHighlightedKey] = useState<string | null>(null)

  const blockRefs = useRef<Record<string, HTMLElement | null>>({})
  const bookCardRef = useRef<HTMLElement | null>(null)
  const requestSeq = useRef(0)
  const appliedRestoreTokenRef = useRef<number>(0)
  // Coordinates search-clear + ayah-jump into a single race-free SQL window fetch
  const pendingJumpRef = useRef<{ ayah: number; exactIdx: number; targetKey: string } | null>(null)
  const pendingBookNavRef = useRef<
    { type: 'key'; key: string } | { type: 'index'; index: number } | null
  >(null)

  function handleViewStyleChange(next: 'book' | 'list'): void {
    setViewStyle(next)
    try {
      localStorage.setItem(SURAH_TAFSIR_LAYOUT_KEY, next)
    } catch {
      // ignore storage errors
    }
  }

  // Debounce SQL search slightly so typing feels instant
  useEffect(() => {
    const trimmed = searchQuery.trim()
    if (!trimmed) {
      setDebouncedSearch('')
      return
    }
    const t = setTimeout(() => setDebouncedSearch(trimmed), 180)
    return () => clearTimeout(t)
  }, [searchQuery])

  // Load available tafsir sources once
  useEffect(() => {
    let active = true
    Promise.all([
      window.api.listTafsirSources(),
      window.api.getSetting?.(OPEN_CORE_ONLY_SETTING_KEY).catch(() => null) ?? Promise.resolve(null)
    ])
      .then(([rawSources, openCoreRaw]) => {
        if (!active) return
        const openCoreOnly = openCoreRaw === 'true'
        const filtered = openCoreOnly
          ? rawSources.filter((s) => isOpenCoreTafsirId(s.id))
          : rawSources
        const sorted = [...filtered].sort((a, b) => {
          const langOrder = (a.language === 'tr' ? 0 : 1) - (b.language === 'tr' ? 0 : 1)
          if (langOrder !== 0) return langOrder
          return a.title.localeCompare(b.title, 'tr-TR')
        })
        setSources(sorted)
        setSelectedSourceId((prev) =>
          prev && sorted.some((s) => s.id === prev)
            ? prev
            : pickInitialSource(sorted, restorePoint?.sourceId)
        )
      })
      .catch((err: unknown) => {
        if (!active) return
        setLoadError(err instanceof Error ? err.message : String(err))
      })
    return () => {
      active = false
    }
  }, [restorePoint?.sourceId])

  // Sync selectedSourceId if restorePoint changes
  useEffect(() => {
    if (restorePoint?.sourceId && sources.some((s) => s.id === restorePoint.sourceId)) {
      setSelectedSourceId(restorePoint.sourceId)
    }
  }, [restorePoint?.token, restorePoint?.sourceId, sources])

  function focusCard(key: string): void {
    setHighlightedKey(key)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = blockRefs.current[key]
        if (el && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      })
    })
    setTimeout(() => {
      setHighlightedKey((cur) => (cur === key ? null : cur))
    }, 2600)
  }

  // Primary SQL page fetch: always clears stale loadingMore/loadingPrev locks and honors pending jump window
  useEffect(() => {
    if (!selectedSourceId) return
    const seq = ++requestSeq.current
    const pendingJump = !debouncedSearch ? pendingJumpRef.current : null
    if (pendingJump) {
      pendingJumpRef.current = null
    }
    const startOffset = pendingJump ? Math.max(0, pendingJump.exactIdx - 2) : 0

    setLoading(true)
    setLoadingMore(false)
    setLoadingPrev(false)
    setLoadError(null)
    setMissingAyahNotice(null)

    fetchSurahPage(surahNumber, selectedSourceId, PAGE_SIZE, startOffset, debouncedSearch)
      .then((res) => {
        if (seq !== requestSeq.current) return
        pendingBookNavRef.current = pendingJump
          ? { type: 'key', key: pendingJump.targetKey }
          : { type: 'index', index: 0 }
        setEntries(res.entries)
        setAyahRanges(res.ayahRanges)
        setWindowStartOffset(startOffset)
        setTotalCount(res.totalCount)
        setHasMore(res.hasMore)
        setLoading(false)
        if (pendingJump) {
          focusCard(pendingJump.targetKey)
        }
      })
      .catch((err: unknown) => {
        if (seq !== requestSeq.current) return
        setEntries([])
        setAyahRanges([])
        setWindowStartOffset(0)
        setTotalCount(0)
        setHasMore(false)
        setLoadError(err instanceof Error ? err.message : String(err))
        setLoading(false)
      })
  }, [surahNumber, selectedSourceId, debouncedSearch])

  function handleSourceChange(nextId: string): void {
    pendingJumpRef.current = null
    setSelectedSourceId(nextId)
    setSearchQuery('')
    setDebouncedSearch('')
    setMissingAyahNotice(null)
    try {
      localStorage.setItem(SURAH_TAFSIR_SOURCE_KEY, nextId)
    } catch {
      // ignore storage errors
    }
  }

  async function loadPreviousEntries(landAtPrependedEnd = false): Promise<void> {
    if (!selectedSourceId || loadingPrev || windowStartOffset <= 0 || debouncedSearch) return
    const seq = requestSeq.current
    const prevOffset = Math.max(0, windowStartOffset - PAGE_SIZE)
    const countToFetch = windowStartOffset - prevOffset
    setLoadingPrev(true)
    try {
      const res = await fetchSurahPage(surahNumber, selectedSourceId, countToFetch, prevOffset, '')
      if (seq !== requestSeq.current) return
      const addedPages = res.entries.reduce((sum, entry) => {
        const clean = hideEditionMarks ? stripEditionArtifacts(entry.text) : entry.text
        if (parseTafsirBakRedirect(clean)) return sum + 1
        return sum + splitTextIntoBookPages(clean, entry.language).length
      }, 0)
      pendingBookNavRef.current = landAtPrependedEnd
        ? { type: 'index', index: Math.max(0, addedPages - 1) }
        : { type: 'index', index: bookPageIndex + addedPages }
      setEntries((prev) => [...res.entries, ...prev])
      setWindowStartOffset(prevOffset)
    } catch (err: unknown) {
      if (seq === requestSeq.current) {
        setLoadError(err instanceof Error ? err.message : String(err))
      }
    } finally {
      if (seq === requestSeq.current) setLoadingPrev(false)
    }
  }

  async function loadMoreEntries(loadAll = false, advanceToFirstNewPage = false): Promise<void> {
    if (!selectedSourceId || loadingMore || !hasMore) return
    const seq = requestSeq.current
    const prevPageCount = bookPages.length
    setLoadingMore(true)
    try {
      const nextOffset = windowStartOffset + entries.length
      const remaining = Math.max(PAGE_SIZE, totalCount - nextOffset)
      const fetchLimit = loadAll ? Math.min(300, remaining) : PAGE_SIZE
      const res = await fetchSurahPage(
        surahNumber,
        selectedSourceId,
        fetchLimit,
        nextOffset,
        debouncedSearch
      )
      if (seq !== requestSeq.current) return
      if (advanceToFirstNewPage && res.entries.length > 0) {
        pendingBookNavRef.current = { type: 'index', index: prevPageCount }
      }
      setEntries((prev) => [...prev, ...res.entries])
      setTotalCount(res.totalCount)
      setHasMore(res.hasMore)
    } catch (err: unknown) {
      if (seq === requestSeq.current) {
        setLoadError(err instanceof Error ? err.message : String(err))
      }
    } finally {
      if (seq === requestSeq.current) setLoadingMore(false)
    }
  }

  /**
   * Jump to a specific ayah WITHOUT silent fallback to another ayah,
   * using a lightweight SQL offset window around targetAyah (so Bakara 255 loads ~25 rows, not 279!).
   */
  async function jumpToExactAyah(targetAyah: number, customReason?: string): Promise<void> {
    setJumpAyah(targetAyah)
    setMissingAyahNotice(null)

    const exactIdx = ayahRanges.findIndex(
      (r) => targetAyah >= r.ayah_from && targetAyah <= r.ayah_to
    )

    if (exactIdx < 0) {
      const nearest =
        ayahRanges.find((r) => r.ayah_from > targetAyah) ??
        [...ayahRanges].reverse().find((r) => r.ayah_to < targetAyah) ??
        null
      setMissingAyahNotice({
        ayah: targetAyah,
        nearestAyah: nearest ? nearest.ayah_from : null,
        reason: customReason
      })
      return
    }

    const targetRange = ayahRanges[exactIdx]
    const targetKey = `${targetRange.ayah_from}-${targetRange.ayah_to}`

    // If a debounced SQL search is already active, hand off the jump to the main useEffect via pendingJumpRef
    // so clearing search + fetching the target window executes as ONE atomic request (zero race!).
    if (debouncedSearch) {
      pendingJumpRef.current = { ayah: targetAyah, exactIdx, targetKey }
      setSearchQuery('')
      setDebouncedSearch('')
      return
    }
    // If the user typed in search but debounce hasn't fired yet, cancel the pending search input cleanly
    if (searchQuery.trim()) {
      setSearchQuery('')
    }

    // If target ayah is already inside the currently loaded DOM window, jump straight to it
    const alreadyLoaded = entries.some(
      (e) => e.ayah_from === targetRange.ayah_from && e.ayah_to === targetRange.ayah_to
    )
    if (alreadyLoaded) {
      if (viewStyle === 'book') {
        const pageIdx = bookPages.findIndex((p) => p.key === targetKey)
        if (pageIdx >= 0) goToBookPage(pageIdx)
      } else {
        focusCard(targetKey)
      }
      return
    }

    // Otherwise fetch ONLY a focused 25-row SQL window starting near exactIdx!
    const seq = ++requestSeq.current
    const startOffset = Math.max(0, exactIdx - 2)
    setLoadingMore(true)
    setLoadingPrev(false)
    try {
      const res = await fetchSurahPage(surahNumber, selectedSourceId, PAGE_SIZE, startOffset, '')
      if (seq !== requestSeq.current) return
      pendingBookNavRef.current = { type: 'key', key: targetKey }
      setEntries(res.entries)
      setAyahRanges(res.ayahRanges)
      setWindowStartOffset(startOffset)
      setTotalCount(res.totalCount)
      setHasMore(res.hasMore)
      if (viewStyle === 'list') {
        focusCard(targetKey)
      }
    } catch (err: unknown) {
      if (seq === requestSeq.current) {
        setLoadError(err instanceof Error ? err.message : String(err))
      }
    } finally {
      if (seq === requestSeq.current) setLoadingMore(false)
    }
  }

  // Restore exact reading position when returning from Multi-Tafsir Comparison
  useEffect(() => {
    if (
      !restorePoint ||
      loading ||
      restorePoint.surah !== surahNumber ||
      (restorePoint.sourceId && restorePoint.sourceId !== selectedSourceId) ||
      appliedRestoreTokenRef.current === restorePoint.token ||
      ayahRanges.length === 0
    ) {
      return
    }
    appliedRestoreTokenRef.current = restorePoint.token
    void jumpToExactAyah(restorePoint.ayah)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restorePoint?.token, loading, surahNumber, selectedSourceId, ayahRanges.length])

  async function followBakLink(fromAyah: number, firstTargetAyah: number): Promise<void> {
    const result = await resolveTafsirBakChain(fromAyah, firstTargetAyah, async (ayahNo) => {
      const local = entries.find((e) => ayahNo >= e.ayah_from && ayahNo <= e.ayah_to)
      if (local) return local
      if (typeof window.api.getTafsirsForAyah === 'function') {
        const rows = await window.api.getTafsirsForAyah(surahNumber, ayahNo, [selectedSourceId])
        return rows.find((r) => r.source_id === selectedSourceId) ?? null
      }
      return null
    })

    if (result.status === 'cycle') {
      setMissingAyahNotice({
        ayah: fromAyah,
        nearestAyah: null,
        reason: `Bu kaynakta yönlendirme döngüsü tespit edildi (${result.chain.join(' → ')}). Bağımsız tefsir metni bulunamadı.`
      })
      return
    }

    if (result.status === 'max_depth') {
      setMissingAyahNotice({
        ayah: fromAyah,
        nearestAyah: null,
        reason: `Yönlendirme zinciri 6 adım sınırını aştı (${result.chain.join(' → ')}). Hedef ayet otomatik açılamadı.`
      })
      return
    }

    const finalTarget = result.chain[result.chain.length - 1]
    if (result.status === 'missing') {
      await jumpToExactAyah(
        finalTarget,
        `Yönlendirilen ${finalTarget}. âyet (${result.chain.join(' → ')}) bu tefsirde bulunamadı.`
      )
      return
    }

    await jumpToExactAyah(finalTarget)
  }

  const ayahByNumber = useMemo(() => {
    const map = new Map<number, Ayah>()
    for (const a of ayahs) map.set(a.ayah, a)
    return map
  }, [ayahs])

  const selectedSource = useMemo(
    () => sources.find((s) => s.id === selectedSourceId) ?? null,
    [sources, selectedSourceId]
  )

  const visibleSources = useMemo(
    () => (classicSunniOnly ? sources.filter((s) => isClassicalSunniSource(s.id)) : sources),
    [sources, classicSunniOnly]
  )
  const turkishSources = useMemo(() => visibleSources.filter((s) => s.language === 'tr'), [visibleSources])
  const arabicSources = useMemo(() => visibleSources.filter((s) => s.language !== 'tr'), [visibleSources])

  // If user toggles "Sadece Klasik Ehl-i Sünnet" while reading a non-Sunni/contemporary source, switch cleanly
  useEffect(() => {
    if (classicSunniOnly && selectedSourceId && !isClassicalSunniSource(selectedSourceId)) {
      const next = visibleSources[0]?.id
      if (next) handleSourceChange(next)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classicSunniOnly, visibleSources])

  const coveredAyahSet = useMemo(() => {
    const set = new Set<number>()
    for (const r of ayahRanges) {
      for (let n = r.ayah_from; n <= r.ayah_to; n++) set.add(n)
    }
    return set
  }, [ayahRanges])

  const totalSurahAyahs = surah?.ayah_count ?? ayahs.length
  const coveredAyahCount = coveredAyahSet.size
  const isPartialCoverage =
    totalSurahAyahs > 0 && coveredAyahCount > 0 && coveredAyahCount < totalSurahAyahs
  const remainingAfterWindow = Math.max(0, totalCount - (windowStartOffset + entries.length))

  // Flatten loaded surah entries into screen-sized book pages for zero-scroll page-turn reading
  const bookPages = useMemo<SurahBookPage[]>(() => {
    const pages: SurahBookPage[] = []
    entries.forEach((entry, entryIndex) => {
      const key = `${entry.ayah_from}-${entry.ayah_to}`
      const cleanText = hideEditionMarks ? stripEditionArtifacts(entry.text) : entry.text
      const bakTarget = parseTafsirBakRedirect(cleanText)
      const isArabic = entry.language !== 'tr'
      if (bakTarget) {
        pages.push({
          key,
          entry,
          entryIndex,
          subPageIndex: 0,
          subPageCount: 1,
          pageText: cleanText,
          cleanText,
          bakTarget,
          isArabic
        })
        return
      }
      const chunks = splitTextIntoBookPages(cleanText, entry.language)
      chunks.forEach((chunk, subPageIndex) => {
        pages.push({
          key,
          entry,
          entryIndex,
          subPageIndex,
          subPageCount: chunks.length,
          pageText: chunk,
          cleanText,
          bakTarget: null,
          isArabic
        })
      })
    })
    return pages
  }, [entries, hideEditionMarks])

  // Apply deferred book-page jump/advance whenever bookPages updates after an async SQL window fetch
  useEffect(() => {
    if (bookPages.length === 0) {
      setBookPageIndex(0)
      return
    }
    const nav = pendingBookNavRef.current
    if (nav) {
      pendingBookNavRef.current = null
      if (nav.type === 'key') {
        const idx = bookPages.findIndex((p) => p.key === nav.key)
        setBookPageIndex(idx >= 0 ? idx : 0)
      } else {
        setBookPageIndex(Math.max(0, Math.min(bookPages.length - 1, nav.index)))
      }
      setShowContinuationAyah(false)
      return
    }
    setBookPageIndex((prev) => Math.max(0, Math.min(bookPages.length - 1, prev)))
  }, [bookPages])

  const safeBookPageIndex = Math.min(bookPageIndex, Math.max(0, bookPages.length - 1))
  const currentBookPage = bookPages[safeBookPageIndex] ?? null

  function goToBookPage(nextIndex: number): void {
    const clamped = Math.max(0, Math.min(bookPages.length - 1, nextIndex))
    setBookPageIndex(clamped)
    setShowContinuationAyah(false)
    const targetPage = bookPages[clamped]
    if (targetPage) {
      setJumpAyah(targetPage.entry.ayah_from)
    }
    if (bookCardRef.current && typeof bookCardRef.current.scrollIntoView === 'function') {
      bookCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }

  function handleBookNext(): void {
    if (safeBookPageIndex < bookPages.length - 1) {
      goToBookPage(safeBookPageIndex + 1)
      return
    }
    if (hasMore && !loadingMore) {
      void loadMoreEntries(false, true)
      return
    }
    if (!hasMore && hasNextSurah) {
      onSurahChange(surahNumber + 1)
    }
  }

  function handleBookPrev(): void {
    if (safeBookPageIndex > 0) {
      goToBookPage(safeBookPageIndex - 1)
      return
    }
    if (windowStartOffset > 0 && !debouncedSearch && !loadingPrev) {
      void loadPreviousEntries(true)
      return
    }
    if (windowStartOffset === 0 && hasPrevSurah) {
      onSurahChange(surahNumber - 1)
    }
  }

  // Keyboard ArrowLeft / ArrowRight page turning in Kitap Sayfası mode
  useEffect(() => {
    if (viewStyle !== 'book' || loading || bookPages.length === 0) return
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.ctrlKey || event.altKey || event.metaKey) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      if (event.key === 'ArrowRight') {
        if (safeBookPageIndex < bookPages.length - 1 || hasMore) {
          event.preventDefault()
          handleBookNext()
        }
      } else if (event.key === 'ArrowLeft') {
        if (safeBookPageIndex > 0 || (windowStartOffset > 0 && !debouncedSearch)) {
          event.preventDefault()
          handleBookPrev()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    viewStyle,
    loading,
    bookPages.length,
    safeBookPageIndex,
    hasMore,
    loadingMore,
    windowStartOffset,
    debouncedSearch,
    loadingPrev
  ])

  return (
    <div className="kp-screen-enter space-y-5">
      {/* Control Card: Pick ONE Tafsir + Full-Surah Ayah Jump & Normalized Search */}
      <div className="home-card p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="surah-tafsir-source-select"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-stone-500"
            >
              Tek Tefsir Seç (Tüm Sûreyi Bu Tefsirden Oku)
            </label>
            <select
              id="surah-tafsir-source-select"
              aria-label="Sûre boyu okunacak tefsiri seç"
              value={selectedSourceId}
              onChange={(e) => handleSourceChange(e.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs sm:text-sm font-semibold text-stone-900 shadow-2xs"
            >
              {turkishSources.length > 0 && (
                <optgroup label={`Türkçe Tefsirler (${turkishSources.length})`}>
                  {turkishSources.map((s) => {
                    const g = getScholarlyGuidance(s.id)
                    const suffix = g && g.tier !== 'sunni_classic' ? ` [${g.shortTag}]` : ''
                    return (
                      <option key={s.id} value={s.id}>
                        {s.title}{s.author ? ` — ${s.author}` : ''}{suffix}
                      </option>
                    )
                  })}
                </optgroup>
              )}
              {arabicSources.length > 0 && (
                <optgroup label={`Arapça Klasik Tefsirler (${arabicSources.length})`}>
                  {arabicSources.map((s) => {
                    const g = getScholarlyGuidance(s.id)
                    const suffix = g && g.tier !== 'sunni_classic' ? ` [${g.shortTag}]` : ''
                    return (
                      <option key={s.id} value={s.id}>
                        {s.title}{s.author ? ` — ${s.author}` : ''}{suffix}
                      </option>
                    )
                  })}
                </optgroup>
              )}
            </select>
          </div>

          {totalSurahAyahs > 0 && (
            <div className="w-full sm:w-48 shrink-0">
              <label
                htmlFor="surah-tafsir-jump-select"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-stone-500"
              >
                Âyete Hızlı Git
              </label>
              <select
                id="surah-tafsir-jump-select"
                aria-label="Sûre içi âyete git"
                value={jumpAyah}
                onChange={(e) => void jumpToExactAyah(Number(e.target.value))}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs sm:text-sm font-semibold text-stone-900 shadow-2xs"
              >
                {Array.from({ length: totalSurahAyahs }, (_, i) => i + 1).map((n) => {
                  const hasCoverage = ayahRanges.length === 0 || coveredAyahSet.has(n)
                  return (
                    <option key={n} value={n}>
                      {n}. Âyet{!hasCoverage ? ' (açıklama yok)' : ''}
                    </option>
                  )
                })}
              </select>
            </div>
          )}
        </div>

        {/* Search + Display Toggles */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-stone-200/70">
          <input
            type="search"
            aria-label="Sûre tefsirinde ara"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Bu sûrenin tefsirinde kelime ara…"
            className="min-w-44 flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:border-rubric-600 focus:outline-none"
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Reading Layout Mode: Kitap Sayfası (zero scroll) vs Akıcı Liste */}
            <div
              role="group"
              aria-label="Okuma düzeni"
              className="inline-flex rounded-full border border-stone-300 bg-stone-50 p-0.5"
            >
              <button
                type="button"
                onClick={() => handleViewStyleChange('book')}
                aria-pressed={viewStyle === 'book'}
                className={`rounded-full px-3 py-0.5 text-xs font-semibold transition cursor-pointer ${
                  viewStyle === 'book'
                    ? 'bg-rubric-700 text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Kitap Sayfası
              </button>
              <button
                type="button"
                onClick={() => handleViewStyleChange('list')}
                aria-pressed={viewStyle === 'list'}
                className={`rounded-full px-3 py-0.5 text-xs font-semibold transition cursor-pointer ${
                  viewStyle === 'list'
                    ? 'bg-rubric-700 text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Akıcı Liste
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowArabic((v) => !v)}
              aria-pressed={showArabic}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                showArabic
                  ? 'border-rubric-600/50 bg-rubric-50 text-rubric-700 font-semibold'
                  : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
              }`}
            >
              Arapça Âyet: {showArabic ? 'Açık' : 'Kapalı'}
            </button>
            <button
              type="button"
              onClick={() => setShowMeal((v) => !v)}
              aria-pressed={showMeal}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                showMeal
                  ? 'border-rubric-600/50 bg-rubric-50 text-rubric-700 font-semibold'
                  : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
              }`}
            >
              Meal: {showMeal ? 'Açık' : 'Kapalı'}
            </button>
            <button
              type="button"
              onClick={() => setClassicSunniOnly((v) => !v)}
              aria-pressed={classicSunniOnly}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                classicSunniOnly
                  ? 'border-emerald-600/50 bg-emerald-500/12 text-emerald-800 font-semibold'
                  : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
              }`}
              title="Şîa, Mu'tezile, Zeydî ve çağdaş/tartışmalı kaynakları gizleyip sadece klasik Ehl-i Sünnet tefsirlerini gösterir"
            >
              Sadece Klasik Ehl-i Sünnet: {classicSunniOnly ? 'Açık' : 'Kapalı'}
            </button>
            <button
              type="button"
              onClick={() => setHideEditionMarks((v) => !v)}
              aria-pressed={hideEditionMarks}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                hideEditionMarks
                  ? 'border-stone-300 bg-stone-100 text-stone-800'
                  : 'border-stone-200 bg-stone-50 text-stone-500'
              }`}
              title="Baskı ve sayfa işaretlerini ([[...]], PageV..) gizler"
            >
              Temiz Metin: {hideEditionMarks ? 'Açık' : 'Kapalı'}
            </button>
          </div>
        </div>
      </div>

      {/* Explicit Missing-Ayah Notice (Never Silently Jumps to Wrong Ayah!) */}
      {missingAyahNotice && (
        <div
          role="status"
          className="rounded-2xl border-2 border-amber-500/60 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="space-y-0.5 text-xs sm:text-sm">
            <p className="font-bold text-stone-900">
              {missingAyahNotice.reason ??
                `Bu kaynakta (${selectedSource?.title ?? 'Seçili tefsir'}) ${
                  surah ? `${surah.name_tr} ` : ''
                }${missingAyahNotice.ayah}. âyetin bağımsız açıklaması bulunamadı.`}
            </p>
            <p className="text-xs text-stone-600">
              Yanlış âyete sessizce geçiş yapılmadı — istersen en yakın bölüme geçebilir veya diğer tefsirlerde inceleyebilirsin.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {missingAyahNotice.nearestAyah !== null && (
              <button
                type="button"
                onClick={() => void jumpToExactAyah(missingAyahNotice.nearestAyah!)}
                className="rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100 cursor-pointer"
              >
                En Yakın Bölüm ({missingAyahNotice.nearestAyah}. Âyet) →
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onCompareAyah(
                  surahNumber,
                  missingAyahNotice.ayah,
                  selectedSourceId,
                  selectedSource?.title ?? ''
                )
              }
              className="rounded-lg bg-rubric-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rubric-800 cursor-pointer"
            >
              Diğer Tefsirlerde Bak ↗
            </button>
            <button
              type="button"
              onClick={() => setMissingAyahNotice(null)}
              aria-label="Uyarıyı kapat"
              className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs text-stone-500 hover:text-stone-900 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Surah + Selected Tafsir Book Header */}
      <header className="reader-paper p-5 sm:p-6 text-center space-y-2">
        {surah?.name_ar && (
          <p dir="rtl" lang="ar" className="mushaf-arabic-text text-2xl sm:text-3xl text-stone-900">
            سُورَةُ {surah.name_ar}
          </p>
        )}
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
          {surah ? `${surah.number}. ${surah.name_tr} Sûresi` : `${surahNumber}. Sûre`}
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-stone-500">
          {selectedSource && (
            <span className="rounded-full border border-rubric-200 bg-rubric-50 px-3 py-0.5 font-semibold text-rubric-700">
              {selectedSource.title}
              {selectedSource.author ? ` · ${selectedSource.author}` : ''}
            </span>
          )}
          {surah && (
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-medium text-stone-600">
              {surah.ayah_count} Âyet · {ayahRanges.length} Tefsir Bölümü
            </span>
          )}
          {isPartialCoverage && (
            <span className="rounded-full border border-amber-500/40 bg-amber-500/12 px-2.5 py-0.5 font-semibold text-amber-800">
              Kapsam: {coveredAyahCount}/{totalSurahAyahs} âyet
            </span>
          )}
          {debouncedSearch && (
            <span className="rounded-full border border-gold-200 bg-gold-100 px-2.5 py-0.5 font-semibold text-gold-700">
              Arama sonucu: {totalCount} bölüm
            </span>
          )}
        </div>
        {selectedSourceId && (
          <div className="pt-2">
            <ScholarlyGuidanceBadge sourceId={selectedSourceId} showInlineNotice={true} />
          </div>
        )}
      </header>

      {/* Loading / Error / Empty states */}
      {loading && (
        <div role="status" className="home-card p-8 text-center text-sm text-stone-500">
          Sûre tefsiri yükleniyor…
        </div>
      )}

      {!loading && loadError && (
        <div className="home-card border-red-500/40 p-5 text-sm text-red-700">
          Tefsir yüklenirken bir hata oluştu: {loadError}
        </div>
      )}

      {!loading && !loadError && ayahRanges.length === 0 && (
        <div className="home-card p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-stone-800">
            Seçili tefsirde bu sûre için kayıt bulunamadı.
          </p>
          <p className="text-xs text-stone-500">
            Yukarıdaki listeden başka bir tefsir seçebilir veya mobildeyseniz tam tefsir paketini indirebilirsiniz.
          </p>
        </div>
      )}

      {!loading && !loadError && ayahRanges.length > 0 && entries.length === 0 && (
        <div className="home-card p-6 text-center text-sm text-stone-500">
          “{debouncedSearch}” için bu sûrenin tefsirinde eşleşme bulunamadı.
        </div>
      )}

      {/* Book-Page Reading Mode (Scroll-Free Page Turn — Default) */}
      {!loading && entries.length > 0 && viewStyle === 'book' && currentBookPage && (() => {
        const entry = currentBookPage.entry
        const rangeAyahs: Ayah[] = []
        for (let n = entry.ayah_from; n <= entry.ayah_to; n++) {
          const found = ayahByNumber.get(n)
          if (found) rangeAyahs.push(found)
        }
        const canGoPrev =
          safeBookPageIndex > 0 || (windowStartOffset > 0 && !debouncedSearch) || hasPrevSurah
        const canGoNext =
          safeBookPageIndex < bookPages.length - 1 || hasMore || hasNextSurah
        const prevButtonLabel = loadingPrev
          ? 'Yükleniyor…'
          : safeBookPageIndex === 0 && windowStartOffset === 0 && hasPrevSurah
            ? '◀ Önceki Sûre'
            : '◀ Önceki Sayfa'
        const nextButtonLabel = loadingMore
          ? 'Yükleniyor…'
          : safeBookPageIndex >= bookPages.length - 1 && !hasMore && hasNextSurah
            ? 'Sonraki Sûre ▶'
            : 'Sonraki Sayfa ▶'
        const shouldShowVerseBlock =
          (showArabic || showMeal) &&
          rangeAyahs.length > 0 &&
          (currentBookPage.subPageIndex === 0 || showContinuationAyah)
        const pageParagraphs = currentBookPage.pageText
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean)

        return (
          <article
            ref={bookCardRef}
            className="reader-paper rounded-2xl overflow-visible shadow-sm"
          >
            {/* Section Top Bar: Ayah Badge + Sub-page indicator + Compare */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50 px-4 py-2.5 sm:px-6 rounded-t-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-rubric-700 px-3 py-0.5 text-xs font-bold text-white">
                  {entry.ayah_to > entry.ayah_from
                    ? `${surahNumber}:${entry.ayah_from}–${entry.ayah_to}`
                    : `${surahNumber}:${entry.ayah_from}`}
                </span>
                <span className="text-xs font-semibold text-stone-800">
                  {entry.ayah_to > entry.ayah_from
                    ? `${entry.ayah_from} – ${entry.ayah_to}. Âyetler`
                    : `${entry.ayah_from}. Âyet`}
                </span>
                {currentBookPage.subPageCount > 1 && (
                  <span className="rounded-full border border-gold-200 bg-gold-100 px-2 py-0.5 text-[11px] font-semibold text-gold-700">
                    Bölüm {currentBookPage.subPageIndex + 1}/{currentBookPage.subPageCount}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {currentBookPage.subPageIndex > 0 && (showArabic || showMeal) && rangeAyahs.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowContinuationAyah((v) => !v)}
                    className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-600 hover:border-rubric-600/40 hover:text-rubric-700 transition cursor-pointer"
                  >
                    {showContinuationAyah ? 'Âyeti Gizle ▴' : 'Âyeti Göster ▾'}
                  </button>
                )}
                {onSummarize && !currentBookPage.bakTarget && (
                  <button
                    type="button"
                    onClick={() => {
                      const excerpt = currentBookPage.cleanText.slice(0, 5000)
                      onSummarize(
                        `${surah?.name_tr ?? `${surahNumber}. Sûre`} ${entry.ayah_from}${
                          entry.ayah_to > entry.ayah_from ? `–${entry.ayah_to}` : ''
                        }. âyet hakkında "${entry.title}" tefsirindeki şu metni anlaşılır bir Türkçe ders notu hâlinde özetle:\n\n${excerpt}`
                      )
                    }}
                    className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-600 hover:border-rubric-600/40 hover:text-rubric-700 transition cursor-pointer"
                  >
                    Özetle
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    onCompareAyah(
                      surahNumber,
                      entry.ayah_from,
                      selectedSourceId,
                      selectedSource?.title ?? entry.title
                    )
                  }
                  className="rounded-lg border border-rubric-200 bg-rubric-50 px-2.5 py-1 text-[11px] font-semibold text-rubric-700 hover:bg-rubric-100 transition cursor-pointer"
                  title="Bu âyeti 30+ tefsirle yan yana karşılaştır"
                >
                  Çoklu Karşılaştır ↗
                </button>
              </div>
            </div>

            {/* Verses Block (shown automatically on first page of each ayah, collapsible on continuation pages) */}
            {shouldShowVerseBlock && (
              <div className="border-b border-stone-200/80 bg-mushaf-50/70 px-4 py-3.5 sm:px-6 space-y-2.5">
                {showArabic && (
                  <div
                    dir="rtl"
                    lang="ar"
                    className="mushaf-arabic-text text-right text-stone-950 leading-[2.25]"
                    style={{ fontSize: 'var(--arabic-ayat)' }}
                  >
                    {rangeAyahs.map((ay) => (
                      <span key={ay.ayah} className="inline">
                        {onWordClick
                          ? tokenizeAyahWords(ay.text_uthmani, ay.surah, ay.ayah, true).map((tok, ti) =>
                              tok.position === null ? (
                                <span key={ti} className="text-amber-700/80 mx-0.5 select-none">
                                  {tok.text}{' '}
                                </span>
                              ) : (
                                <span
                                  key={ti}
                                  onClick={() => onWordClick(tok.targetSurah, tok.targetAyah, tok.position!)}
                                  className="cursor-pointer rounded-sm hover:bg-gold-600/20 transition-colors"
                                >
                                  {tok.text}{' '}
                                </span>
                              )
                            )
                          : ay.text_uthmani}{' '}
                        <span className="mushaf-ayah-badge" aria-label={`${ay.ayah}. ayet`}>
                          {ay.ayah}
                        </span>{' '}
                      </span>
                    ))}
                  </div>
                )}

                {showMeal && (
                  <div className="space-y-1.5 border-l-2 border-gold-500/60 pl-3 text-xs sm:text-sm leading-relaxed text-stone-700">
                    {rangeAyahs.map((ay) =>
                      ay.translation_tr ? (
                        <p key={ay.ayah}>
                          {rangeAyahs.length > 1 && (
                            <strong className="mr-1.5 font-mono text-[11px] text-rubric-700">
                              ({ay.ayah})
                            </strong>
                          )}
                          {debouncedSearch
                            ? highlightMatch(ay.translation_tr, debouncedSearch)
                            : ay.translation_tr}
                        </p>
                      ) : null
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Single Screen-Sized Book Page Commentary Body */}
            <div className="min-h-[18rem] sm:min-h-[22rem] px-5 py-5 sm:px-8 sm:py-6">
              {currentBookPage.bakTarget ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs sm:text-sm text-stone-700">
                  <span>
                    Bu âyetin tefsiri kaynakta <strong>{currentBookPage.bakTarget}. âyet</strong> bölümünde birlikte işlenmiştir.
                  </span>
                  <button
                    type="button"
                    onClick={() => void followBakLink(entry.ayah_from, currentBookPage.bakTarget!)}
                    className="rounded-lg bg-rubric-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rubric-800 cursor-pointer"
                  >
                    {currentBookPage.bakTarget}. Âyete Git →
                  </button>
                </div>
              ) : (
                <div
                  dir={currentBookPage.isArabic ? 'rtl' : 'ltr'}
                  lang={currentBookPage.isArabic ? 'ar' : 'tr'}
                  className={
                    currentBookPage.isArabic
                      ? 'font-arabic text-right leading-[2.2] text-stone-900 space-y-4'
                      : 'font-serif text-[15px] sm:text-base leading-[1.95] text-stone-800 space-y-4'
                  }
                  style={currentBookPage.isArabic ? { fontSize: 'var(--arabic-prose)' } : undefined}
                >
                  {(pageParagraphs.length > 0 ? pageParagraphs : [currentBookPage.pageText]).map(
                    (para, pi) => (
                      <p key={pi} className="whitespace-pre-line">
                        {debouncedSearch ? highlightMatch(para, debouncedSearch) : para}
                      </p>
                    )
                  )}
                </div>
              )}
            </div>

            {/* Always-Visible Sticky Page-Turn Bar */}
            <div
              className="sticky bottom-0 z-20 border-t border-stone-200 px-4 py-3 rounded-b-2xl shadow-sm"
              style={{ backgroundColor: 'var(--popover-bg)' }}
            >
              <div className="mb-2.5 h-1 w-full overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-rubric-600 transition-all duration-200"
                  style={{
                    width: `${Math.round(((safeBookPageIndex + 1) / Math.max(1, bookPages.length)) * 100)}%`
                  }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Önceki sûre tefsir sayfası"
                  disabled={!canGoPrev || loadingPrev}
                  onClick={handleBookPrev}
                  className="min-h-[42px] rounded-xl border border-stone-300 bg-stone-50 px-4 py-2 text-xs sm:text-sm font-bold text-stone-800 hover:bg-stone-100 shadow-2xs transition disabled:pointer-events-none disabled:opacity-35 cursor-pointer"
                >
                  {prevButtonLabel}
                </button>

                <div className="flex items-center gap-2 text-xs font-semibold text-stone-700">
                  <span>
                    Sayfa {safeBookPageIndex + 1} / {bookPages.length}
                    {hasMore ? '+' : ''}
                  </span>
                  <span className="hidden sm:inline text-[11px] font-normal text-stone-400">
                    (← / →)
                  </span>
                </div>

                <button
                  type="button"
                  aria-label="Sonraki sûre tefsir sayfası"
                  disabled={!canGoNext || loadingMore}
                  onClick={handleBookNext}
                  className={`min-h-[42px] rounded-xl px-4 py-2 text-xs sm:text-sm font-bold shadow-2xs transition disabled:pointer-events-none disabled:opacity-35 cursor-pointer ${
                    canGoNext
                      ? 'bg-rubric-700 text-white hover:bg-rubric-800'
                      : 'border border-stone-300 bg-stone-50 text-stone-500'
                  }`}
                >
                  {nextButtonLabel}
                </button>
              </div>
            </div>
          </article>
        )
      })()}

      {/* Continuous Surah Tafsir Flow (Akıcı Liste — Windowed SQL Pagination) */}
      {!loading && entries.length > 0 && viewStyle === 'list' && (
        <div className="space-y-5">
          {/* Load Previous Window Button when user jumped deep into a long surah (e.g. Bakara 255) */}
          {windowStartOffset > 0 && !debouncedSearch && (
            <div className="home-card p-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                disabled={loadingPrev}
                onClick={() => void loadPreviousEntries()}
                className="min-h-[38px] rounded-xl border border-stone-300 bg-stone-50 px-4 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100 disabled:opacity-50 transition cursor-pointer"
              >
                {loadingPrev
                  ? 'Önceki bölümler yükleniyor…'
                  : `↑ Önceki Bölümleri Yükle (+${Math.min(PAGE_SIZE, windowStartOffset)} · Öncesinde ${windowStartOffset} bölüm)`}
              </button>
            </div>
          )}

          {entries.map((entry, idx) => {
            const key = `${entry.ayah_from}-${entry.ayah_to}`
            const isHighlighted = highlightedKey === key
            const isArabicTafsir = entry.language !== 'tr'
            const rangeAyahs: Ayah[] = []
            for (let n = entry.ayah_from; n <= entry.ayah_to; n++) {
              const found = ayahByNumber.get(n)
              if (found) rangeAyahs.push(found)
            }
            const cleanText = hideEditionMarks ? stripEditionArtifacts(entry.text) : entry.text
            const bakTarget = parseTafsirBakRedirect(cleanText)
            const paragraphs = cleanText
              .split(/\n\s*\n/)
              .map((p) => p.trim())
              .filter(Boolean)

            return (
              <article
                key={`${key}-${idx}`}
                ref={(el) => {
                  blockRefs.current[key] = el
                }}
                className={`reader-paper scroll-mt-24 overflow-hidden transition-all ${
                  isHighlighted ? 'ring-2 ring-rubric-600 shadow-lg' : ''
                }`}
              >
                {/* Section Top Bar: Ayah Badge + Quick Switch to Multi-Tafsir Compare */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50/80 px-4 py-2.5 sm:px-6">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-rubric-700 px-3 py-0.5 text-xs font-bold text-white">
                      {entry.ayah_to > entry.ayah_from
                        ? `${surahNumber}:${entry.ayah_from}–${entry.ayah_to}`
                        : `${surahNumber}:${entry.ayah_from}`}
                    </span>
                    <span className="text-xs font-semibold text-stone-700">
                      {entry.ayah_to > entry.ayah_from
                        ? `${entry.ayah_from} – ${entry.ayah_to}. Âyetler`
                        : `${entry.ayah_from}. Âyet`}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {onSummarize && !bakTarget && (
                      <button
                        type="button"
                        onClick={() => {
                          const excerpt = cleanText.slice(0, 5000)
                          onSummarize(
                            `${surah?.name_tr ?? `${surahNumber}. Sûre`} ${entry.ayah_from}${
                              entry.ayah_to > entry.ayah_from ? `–${entry.ayah_to}` : ''
                            }. âyet hakkında "${entry.title}" tefsirindeki şu metni anlaşılır bir Türkçe ders notu hâlinde özetle:\n\n${excerpt}`
                          )
                        }}
                        className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-600 hover:border-rubric-600/40 hover:text-rubric-700 transition cursor-pointer"
                      >
                        Özetle
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onCompareAyah(
                          surahNumber,
                          entry.ayah_from,
                          selectedSourceId,
                          selectedSource?.title ?? entry.title
                        )
                      }
                      className="rounded-lg border border-rubric-200 bg-rubric-50 px-2.5 py-1 text-[11px] font-semibold text-rubric-700 hover:bg-rubric-100 transition cursor-pointer"
                      title="Bu âyeti 30+ tefsirle yan yana karşılaştır"
                    >
                      Çoklu Karşılaştır ↗
                    </button>
                  </div>
                </div>

                {/* Verses Block (Arabic Mushaf + Optional Turkish Meal) */}
                {(showArabic || showMeal) && rangeAyahs.length > 0 && (
                  <div className="border-b border-stone-200/80 bg-mushaf-50/70 px-4 py-4 sm:px-6 space-y-3">
                    {showArabic && (
                      <div
                        dir="rtl"
                        lang="ar"
                        className="mushaf-arabic-text text-right text-stone-950 leading-[2.35]"
                        style={{ fontSize: 'var(--arabic-ayat)' }}
                      >
                        {rangeAyahs.map((ay) => (
                          <span key={ay.ayah} className="inline">
                            {onWordClick
                              ? tokenizeAyahWords(ay.text_uthmani, ay.surah, ay.ayah, true).map((tok, ti) =>
                                  tok.position === null ? (
                                    <span key={ti} className="text-amber-700/80 mx-0.5 select-none">
                                      {tok.text}{' '}
                                    </span>
                                  ) : (
                                    <span
                                      key={ti}
                                      onClick={() => onWordClick(tok.targetSurah, tok.targetAyah, tok.position!)}
                                      className="cursor-pointer rounded-sm hover:bg-gold-600/20 transition-colors"
                                    >
                                      {tok.text}{' '}
                                    </span>
                                  )
                                )
                              : ay.text_uthmani}{' '}
                            <span className="mushaf-ayah-badge" aria-label={`${ay.ayah}. ayet`}>
                              {ay.ayah}
                            </span>{' '}
                          </span>
                        ))}
                      </div>
                    )}

                    {showMeal && (
                      <div className="space-y-1.5 border-l-2 border-gold-500/60 pl-3 text-xs sm:text-sm leading-relaxed text-stone-700">
                        {rangeAyahs.map((ay) =>
                          ay.translation_tr ? (
                            <p key={ay.ayah}>
                              {rangeAyahs.length > 1 && (
                                <strong className="mr-1.5 font-mono text-[11px] text-rubric-700">
                                  ({ay.ayah})
                                </strong>
                              )}
                              {debouncedSearch
                                ? highlightMatch(ay.translation_tr, debouncedSearch)
                                : ay.translation_tr}
                            </p>
                          ) : null
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Commentary Body */}
                <div className="px-5 py-5 sm:px-8 sm:py-6">
                  {bakTarget ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs sm:text-sm text-stone-700">
                      <span>
                        Bu âyetin tefsiri kaynakta <strong>{bakTarget}. âyet</strong> bölümünde birlikte işlenmiştir.
                      </span>
                      <button
                        type="button"
                        onClick={() => void followBakLink(entry.ayah_from, bakTarget)}
                        className="rounded-lg bg-rubric-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rubric-800 cursor-pointer"
                      >
                        {bakTarget}. Âyete Git →
                      </button>
                    </div>
                  ) : (
                    <div
                      dir={isArabicTafsir ? 'rtl' : 'ltr'}
                      lang={isArabicTafsir ? 'ar' : 'tr'}
                      className={
                        isArabicTafsir
                          ? 'font-arabic text-right leading-[2.3] text-stone-900 space-y-4'
                          : 'font-serif text-[15px] sm:text-base leading-[1.95] text-stone-800 space-y-4'
                      }
                      style={isArabicTafsir ? { fontSize: 'var(--arabic-prose)' } : undefined}
                    >
                      {(paragraphs.length > 0 ? paragraphs : [cleanText]).map((para, pi) => (
                        <p key={pi} className="whitespace-pre-line">
                          {debouncedSearch ? highlightMatch(para, debouncedSearch) : para}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            )
          })}

          {/* Real SQL Pagination Controls for Long Surahs */}
          {hasMore && (
            <div className="home-card p-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => void loadMoreEntries(false)}
                className="min-h-[42px] rounded-xl bg-rubric-700 px-5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-rubric-800 disabled:opacity-50 transition cursor-pointer"
              >
                {loadingMore
                  ? 'Yükleniyor…'
                  : `Devamını Yükle (+${Math.min(PAGE_SIZE, remainingAfterWindow)} bölüm · Kalan ${remainingAfterWindow})`}
              </button>
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => void loadMoreEntries(true)}
                className="min-h-[42px] rounded-xl border border-stone-300 bg-stone-50 px-4 py-2 text-xs sm:text-sm font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-50 transition cursor-pointer"
              >
                Kalan Bölümleri Göster ({remainingAfterWindow} bölüm)
              </button>
            </div>
          )}

          {/* Bottom Surah-to-Surah Reading Bar */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={!hasPrevSurah}
              onClick={() => onSurahChange(surahNumber - 1)}
              className="min-h-[42px] rounded-xl border border-stone-300 bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 disabled:opacity-35 transition cursor-pointer"
            >
              ◀ Önceki Sûre
            </button>
            <span className="text-xs font-medium text-stone-500">
              {surah ? `${surah.number}. ${surah.name_tr} Sûresi` : ''}
            </span>
            <button
              type="button"
              disabled={!hasNextSurah}
              onClick={() => onSurahChange(surahNumber + 1)}
              className="min-h-[42px] rounded-xl border border-stone-300 bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 disabled:opacity-35 transition cursor-pointer"
            >
              Sonraki Sûre ▶
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
