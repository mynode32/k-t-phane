import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { AsbabAlNuzulEntry, Ayah, PageAyah, QuranMarker, Surah } from '../../../main/db/queries'
import { WordInfoPanel, type ActiveWord } from './WordInfoPanel'
import { AyahHadithMatrix } from './AyahHadithMatrix'
import { AudioReciterPlayer, type AudioRepeatMode } from './AudioReciterPlayer'
import { QuranStudyPanel } from './QuranStudyPanel'
import { stripLeadingBasmala, tokenizeAyahWords } from '../utils/ayahWords'
import { getTajweedClass, TAJWEED_LEGEND, tokenizeTajweed } from '../utils/tajweedEngine'
import { recordStudyActivity } from '../utils/studyStats'

export function formatMushafSurahNameAr(nameAr: string): string {
  const trimmed = (nameAr || '').trim()
  if (!trimmed) return ''
  const plain = trimmed.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
  if (plain.startsWith('سورة')) return trimmed
  return `سُورَةُ ${trimmed}`
}

export function isMakkiRevelation(place?: string | null): boolean {
  return /mekk|makk|mecc/i.test((place ?? '').trim())
}

function renderTajweedText(text: string, enabled: boolean): React.ReactNode {
  if (!enabled) return text
  return tokenizeTajweed(text).map((seg, idx) =>
    seg.rule === 'none' ? (
      <span key={idx}>{seg.text}</span>
    ) : (
      <span key={idx} className={getTajweedClass(seg.rule)}>
        {seg.text}
      </span>
    )
  )
}

const LAFZATULLAH_RE = /([\u0648\u0641\u0628\u0644\u062A]?[\u064B-\u065F\u0670]*[اآٱ]?[\u064B-\u065F\u0670]*ل[\u064B-\u065F\u0670]*ل[\u064B-\u065F\u0670]*ه[\u064B-\u065F\u0670]*م?[\u064B-\u065F\u0670]*)/g

function renderMushafText(text: string, tajweedEnabled: boolean): React.ReactNode {
  if (tajweedEnabled) return renderTajweedText(text, true)
  const parts = text.split(LAFZATULLAH_RE)
  if (parts.length <= 1) return text
  return parts.map((part, idx) => {
    if (!part) return null
    const plain = part.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    const isAllah = /^(و|ف|ب|ل|ت)?(ا|ٱ)?لله(م)?$/.test(plain)
    return isAllah ? (
      <span key={idx} className="mushaf-allah">
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    )
  })
}

function toEasternArabic(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']
  return String(num).replace(/\d/g, (d) => digits[parseInt(d, 10)])
}

interface QuranReaderProps {
  selected: { surah: number; ayah: number } | null
  onAyahSelect: (surah: number, ayah: number) => void
  onGoToHadith?: (bookId: string, hadithNumber: number) => void
  onGoToTafsir?: (surah: number, ayah: number) => void
  onSearchRoot?: (root: string) => void
}

export function QuranReader({ selected, onAyahSelect, onGoToHadith, onGoToTafsir, onSearchRoot }: QuranReaderProps): React.JSX.Element {
  const [quranView, setQuranView] = useState<'mushaf' | 'page_mushaf' | 'cross_links'>('mushaf')
  const [studyPanelOpen, setStudyPanelOpen] = useState(false)
  const [studyAyahNum, setStudyAyahNum] = useState<number | null>(null)
  const [showTranslation, setShowTranslation] = useState(true)
  const [audioExpanded, setAudioExpanded] = useState(false)
  const [mushafFitScreen, setMushafFitScreen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('kutuphanem_mushaf_fit_v1') !== 'false'
    } catch {
      return true
    }
  })
  const [mushafFontScale, setMushafFontScale] = useState<number>(() => {
    try {
      const saved = parseFloat(localStorage.getItem('kutuphanem_mushaf_scale_v1') || '1')
      return Number.isFinite(saved) ? Math.min(1.45, Math.max(0.72, saved)) : 1
    } catch {
      return 1
    }
  })
  const [tajweedEnabled, setTajweedEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('kutuphanem_tajweed_v1') === 'true'
    } catch {
      return false
    }
  })
  const [copiedAyah, setCopiedAyah] = useState<number | null>(null)
  const [surahs, setSurahs] = useState<Surah[]>([])
  const [pages, setPages] = useState<QuranMarker[]>([])
  const [juzs, setJuzs] = useState<QuranMarker[]>([])
  const [currentSurah, setCurrentSurah] = useState(1)
  const [ayahs, setAyahs] = useState<Ayah[]>([])
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Ayah[]>([])
  const [searchError, setSearchError] = useState<string | null>(null)
  const [activeWord, setActiveWord] = useState<ActiveWord | null>(null)

  // 15-Satırlık Klasik Mushaf Sayfası State
  const [currentPageNumber, setCurrentPageNumber] = useState<number>(1)
  const [pageAyahs, setPageAyahs] = useState<PageAyah[]>([])
  const [loadingPage, setLoadingPage] = useState<boolean>(false)
  const [selectedPageAyah, setSelectedPageAyah] = useState<PageAyah | null>(null)
  const [pageInputVal, setPageInputVal] = useState<string>('1')

  // Audio Tilavet state
  const [isPlaying, setIsPlaying] = useState(false)
  const [playingAyah, setPlayingAyah] = useState<number | null>(null)
  const [audioPlayTrigger, setAudioPlayTrigger] = useState<number>(0)
  const [audioRepeatMode, setAudioRepeatMode] = useState<AudioRepeatMode>(1)

  // Saf "Kitap Gibi Okuma" Modu (Ayah/KSU standardı)
  const [bookMode, setBookMode] = useState<boolean>(false)
  const [bookFontScale, setBookFontScale] = useState<number>(1)

  // Ücretsiz Çevrimdışı Ezber (Hıfz) Modu
  const [hifzMode, setHifzMode] = useState<boolean>(false)
  const [hifzStyle, setHifzStyle] = useState<'all' | 'first_word'>('first_word')
  const [revealedWords, setRevealedWords] = useState<Set<string>>(() => new Set())
  const [revealedAyahs, setRevealedAyahs] = useState<Set<number>>(() => new Set())

  // Günlük okuma serisi için oturum içi tekil ayet sayacı
  const loggedAyahsRef = useRef<Set<string>>(new Set())
  function trackAyahRead(surah: number, ayah: number): void {
    const key = `${surah}:${ayah}`
    if (loggedAyahsRef.current.has(key)) return
    loggedAyahsRef.current.add(key)
    void recordStudyActivity('ayahs', 1)
  }

  function toggleHifzMode(): void {
    setHifzMode((prev) => {
      const next = !prev
      if (next) {
        setRevealedWords(new Set())
        setRevealedAyahs(new Set())
        if (audioRepeatMode === 1) setAudioRepeatMode(3)
      }
      return next
    })
  }

  function isWordHiddenInHifz(surah: number, ayah: number, wordPos: number): boolean {
    if (!hifzMode) return false
    if (revealedAyahs.has(ayah)) return false
    if (hifzStyle === 'first_word' && wordPos === 1) return false
    return !revealedWords.has(`${surah}:${ayah}:${wordPos}`)
  }

  function toggleRevealWord(surah: number, ayah: number, wordPos: number): void {
    const key = `${surah}:${ayah}:${wordPos}`
    setRevealedWords((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function toggleRevealAyah(ayah: number): void {
    setRevealedAyahs((prev) => {
      const next = new Set(prev)
      if (next.has(ayah)) next.delete(ayah)
      else next.add(ayah)
      return next
    })
  }

  useEffect(() => {
    if (!bookMode) return
    function onKey(e: KeyboardEvent): void {
      if (e.key === 'Escape') setBookMode(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [bookMode])

  async function copyAyahToClipboard(a: Ayah): Promise<void> {
    const cleanArabic = stripLeadingBasmala(a.text_uthmani, a.surah, a.ayah)
    const textToCopy = `${cleanArabic}\n\n${a.translation_tr ? `"${a.translation_tr}"\n\n` : ''}(${current?.name_tr ?? 'Sûre'} Sûresi, ${a.surah}:${a.ayah})`
    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopiedAyah(a.ayah)
      setTimeout(() => setCopiedAyah(null), 2000)
    } catch {
      // ignore
    }
  }

  // Per-ayah Asbab al-Nuzul map & Hadith link indicators for currentSurah
  const [surahAsbabMap, setSurahAsbabMap] = useState<Map<number, AsbabAlNuzulEntry[]>>(new Map())
  const [surahAsbabCount, setSurahAsbabCount] = useState<number>(0)
  const [expandedAsbabAyahs, setExpandedAsbabAyahs] = useState<Record<number, boolean>>({})
  const [surahHadithAyahs, setSurahHadithAyahs] = useState<Set<number>>(new Set())

  const ayahRefs = useRef(new Map<number, HTMLDivElement>())

  function clickWord(surah: number, ayah: number, position: number): void {
    setActiveWord({ surah, ayah, position, info: null })
    window.api.getWordInfo(surah, ayah, position).then((info) => {
      setActiveWord((current) =>
        current && current.surah === surah && current.ayah === ayah && current.position === position
          ? { ...current, info }
          : current
      )
    })
  }

  useEffect(() => {
    window.api.listSurahs().then(setSurahs)
    window.api.listQuranNavigation?.().then((navigation) => {
      setPages(navigation.pages)
      setJuzs(navigation.juzs)
    })
    window.api.getReadingProgress().then((progress) => {
      if (progress) {
        setCurrentSurah(progress.surah)
        onAyahSelect(progress.surah, progress.ayah)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (selected && selected.surah !== currentSurah) setCurrentSurah(selected.surah)
  }, [selected?.surah])

  useEffect(() => {
    window.api.getAyahs(currentSurah).then(setAyahs)
    setIsPlaying(false)
    setPlayingAyah(null)
    setRevealedWords(new Set())
    setRevealedAyahs(new Set())
    setExpandedAsbabAyahs({})
  }, [currentSurah])

  useEffect(() => {
    if (!selected || selected.surah !== currentSurah) return
    ayahRefs.current.get(selected.ayah)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [selected, currentSurah, ayahs])

  // Load ayahs for current page in 15-line Mushaf view
  useEffect(() => {
    if (typeof window.api?.getAyahsByPage !== 'function') return
    setLoadingPage(true)
    window.api
      .getAyahsByPage(currentPageNumber)
      .then((rows) => {
        setPageAyahs(rows)
        setPageInputVal(String(currentPageNumber))
        if (rows.length > 0) {
          const matched = selected ? rows.find((r) => r.surah === selected.surah && r.ayah === selected.ayah) : null
          setSelectedPageAyah(matched || rows[0])
        }
        setLoadingPage(false)
      })
      .catch(() => setLoadingPage(false))
  }, [currentPageNumber])

  // Sync page when selected ayah changes
  useEffect(() => {
    if (!selected) return
    const found = ayahs.find((a) => a.surah === selected.surah && a.ayah === selected.ayah)
    if (found?.page && found.page !== currentPageNumber) {
      setCurrentPageNumber(found.page)
    }
  }, [selected, ayahs])

  // Keyboard navigation for page flip
  useEffect(() => {
    if (quranView !== 'page_mushaf') return
    function handleKeyDown(e: KeyboardEvent): void {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'ArrowLeft') {
        setCurrentPageNumber((p) => Math.min(604, p + 1))
      } else if (e.key === 'ArrowRight') {
        setCurrentPageNumber((p) => Math.max(1, p - 1))
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [quranView])

  // Load inline Asbab al-Nuzul entries and Hadith indicators for currentSurah
  useEffect(() => {
    if (window.api.listAllAsbabAlNuzul) {
      window.api.listAllAsbabAlNuzul(currentSurah).then((items) => {
        const map = new Map<number, AsbabAlNuzulEntry[]>()
        for (const it of items) {
          for (let a = it.ayah_from; a <= it.ayah_to; a++) {
            const list = map.get(a) ?? []
            list.push(it)
            map.set(a, list)
          }
        }
        setSurahAsbabMap(map)
        setSurahAsbabCount(items.length)
      }).catch(() => {
        setSurahAsbabMap(new Map())
        setSurahAsbabCount(0)
      })
    }
    if (window.api.listAllAyahHadithLinks) {
      window.api.listAllAyahHadithLinks().then((items) => {
        const set = new Set<number>()
        for (const it of items) {
          if (it.surah === currentSurah) set.add(it.ayah)
        }
        setSurahHadithAyahs(set)
      }).catch(() => setSurahHadithAyahs(new Set()))
    }
  }, [currentSurah])

  function playAyah(ayahNumber: number): void {
    setPlayingAyah(ayahNumber)
    setIsPlaying(true)
    setAudioExpanded(true)
    onAyahSelect(currentSurah, ayahNumber)
    window.api.setReadingProgress(currentSurah, ayahNumber)
    trackAyahRead(currentSurah, ayahNumber)
    setAudioPlayTrigger(Date.now())
    ayahRefs.current.get(ayahNumber)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }

  useEffect(() => {
    const q = query.trim()
    if (!q) {
      setResults([])
      setSearchError(null)
      return
    }
    let cancelled = false
    const timer = window.setTimeout(() => {
      window.api.searchAyahs(q).then((matches) => {
        if (!cancelled) setResults(matches)
      }).catch((error: unknown) => {
        if (!cancelled) {
          setResults([])
          setSearchError(error instanceof Error ? error.message : String(error))
        }
      })
    }, 180)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [query])

  function jumpToMarker(marker: QuranMarker): void {
    setCurrentSurah(marker.surah)
    onAyahSelect(marker.surah, marker.ayah)
    window.api.setReadingProgress(marker.surah, marker.ayah)
  }

  function jumpTo(ayah: Ayah): void {
    setQuery('')
    setCurrentSurah(ayah.surah)
    onAyahSelect(ayah.surah, ayah.ayah)
    window.api.setReadingProgress(ayah.surah, ayah.ayah)
    setQuranView('mushaf')
  }

  const canGoPrev = currentSurah > 1
  const canGoNext = currentSurah < surahs.length
  const current = surahs.find((s) => s.number === currentSurah)
  const currentAyah = selected?.surah === currentSurah ? ayahs.find((a) => a.ayah === selected.ayah) : undefined

  // Keyboard ArrowDown / ArrowUp ayah navigation in mushaf view
  useEffect(() => {
    if (quranView !== 'mushaf' || ayahs.length === 0) return
    function onKey(e: KeyboardEvent): void {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
      const curNum = selected?.surah === currentSurah ? selected.ayah : 1
      const nextNum = e.key === 'ArrowDown' ? Math.min(ayahs.length, curNum + 1) : Math.max(1, curNum - 1)
      if (nextNum !== curNum) {
        e.preventDefault()
        onAyahSelect(currentSurah, nextNum)
        window.api.setReadingProgress(currentSurah, nextNum)
        trackAyahRead(currentSurah, nextNum)
        ayahRefs.current.get(nextNum)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [quranView, ayahs.length, selected, currentSurah, onAyahSelect])

  const showSplitStudio = quranView === 'mushaf' && studyPanelOpen
  const activeStudyAyah =
    ayahs.find((a) => a.ayah === (studyAyahNum ?? selected?.ayah ?? 1)) ?? currentAyah ?? ayahs[0]

  return (
    <div className="mx-auto max-w-4xl transition-all">
      {/* Compact Top Navigation & Action Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-stone-100 p-1" role="tablist" aria-label="Kur'an Görünümleri">
          <button
            type="button"
            role="tab"
            aria-selected={quranView === 'mushaf'}
            onClick={() => setQuranView('mushaf')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              quranView === 'mushaf' ? 'bg-white text-stone-900 shadow-2xs font-semibold' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Âyet &amp; Meal
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={quranView === 'page_mushaf'}
            onClick={() => {
              setQuranView('page_mushaf')
              const found = ayahs.find((a) => a.ayah === (selected?.ayah ?? 1))
              if (found?.page) setCurrentPageNumber(found.page)
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              quranView === 'page_mushaf' ? 'bg-white text-stone-900 shadow-2xs font-semibold' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Mushaf Sayfası
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={quranView === 'cross_links'}
            onClick={() => setQuranView('cross_links')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              quranView === 'cross_links' ? 'bg-white text-stone-900 shadow-2xs font-semibold' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Âyet–Hadis
          </button>
        </div>

        {(quranView === 'mushaf' || quranView === 'page_mushaf') && (
          <div className="flex flex-wrap items-center gap-1.5">
            {quranView === 'mushaf' && (
              <>
                <button
                  type="button"
                  onClick={() => setShowTranslation((prev) => !prev)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    showTranslation
                      ? 'border-rubric-500 bg-rubric-100/90 text-rubric-900 shadow-2xs'
                      : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-100'
                  }`}
                  title="Türkçe meali ayetlerin altında göster veya gizle"
                >
                  {showTranslation ? 'Meal: Açık' : 'Meal: Kapalı'}
                </button>
                <button
                  type="button"
                  onClick={() => setBookMode(true)}
                  aria-pressed={bookMode}
                  className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-semibold text-stone-700 hover:border-emerald-600/50 hover:text-emerald-800 transition cursor-pointer"
                  title="Tüm menü ve araçları gizleyerek saf kitap okuma görünümüne geç (Esc ile çık)"
                >
                  Saf Okuma
                </button>
                <button
                  type="button"
                  onClick={toggleHifzMode}
                  aria-pressed={hifzMode}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    hifzMode
                      ? 'border-amber-600 bg-amber-100 text-amber-950'
                      : 'border-stone-200 bg-white text-stone-700 hover:border-amber-600/50'
                  }`}
                  title="Kelimeleri gizleyip dokundukça açarak ezber çalış"
                >
                  {hifzMode ? 'Ezber: Açık' : 'Ezber (Hıfz)'}
                </button>
                <button
                  type="button"
                  onClick={() => setStudyPanelOpen((open) => !open)}
                  aria-pressed={studyPanelOpen}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    studyPanelOpen
                      ? 'border-rubric-600 bg-rubric-50 text-rubric-700'
                      : 'border-stone-200 bg-white text-stone-700 hover:border-rubric-600/50'
                  }`}
                >
                  {studyPanelOpen ? 'Panel Açık' : 'Tefsir & Meal'}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                setTajweedEnabled((prev) => {
                  const next = !prev
                  try {
                    localStorage.setItem('kutuphanem_tajweed_v1', String(next))
                  } catch {
                    // ignore
                  }
                  return next
                })
              }}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                tajweedEnabled
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 shadow-2xs'
                  : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-100'
              }`}
              title="Gunne, Kalkale, Med, İklâb ve İhfâ kurallarını renkli göster"
            >
              {tajweedEnabled ? 'Tecvid: Renkli' : 'Tecvid'}
            </button>

            <button
              type="button"
              onClick={() => setAudioExpanded((prev) => !prev)}
              aria-expanded={audioExpanded || isPlaying}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                audioExpanded || isPlaying
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
                  : 'border-emerald-600/40 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
              title="Sesli tilavet oynatıcısını aç veya gizle"
            >
              {isPlaying ? '♪ Dinleniyor' : audioExpanded ? 'Tilaveti Gizle' : '▶ Dinle'}
            </button>
          </div>
        )}
      </div>

      {/* Color-Coded Tajweed Legend */}
      {tajweedEnabled && (quranView === 'mushaf' || quranView === 'page_mushaf') && (
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-stone-200 bg-stone-50/80 px-3.5 py-2 text-[11px] text-stone-600">
          <span className="font-semibold uppercase tracking-wider text-stone-500">Tecvid Renkleri:</span>
          {TAJWEED_LEGEND.map((item) => (
            <span key={item.rule} className="inline-flex items-center gap-1.5" title={item.desc}>
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.dotColor }}
                aria-hidden="true"
              />
              <strong className={item.colorClass}>{item.label}</strong>
              <span className="hidden sm:inline text-stone-400">({item.desc})</span>
            </span>
          ))}
        </div>
      )}

      {/* Hifz (Memorization) Control Bar */}
      {hifzMode && quranView === 'mushaf' && (
        <div
          role="region"
          aria-label="Ezber (Hıfz) Çalışma Çubuğu"
          className="mb-4 rounded-xl border border-amber-300 bg-amber-50/80 p-3 text-xs text-amber-950 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-950">
                Ezber (Hıfz) Modu
              </span>
              <span className="text-[11px] text-amber-900">
                Gizli kelimelere dokunarak tek tek açın, ses döngüsüyle tekrar edin.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setRevealedWords(new Set())
                  setRevealedAyahs(new Set())
                }}
                className="rounded-lg border border-amber-400 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-950 hover:bg-amber-100 cursor-pointer"
              >
                Tümünü Gizle
              </button>
              <button
                type="button"
                onClick={() => setRevealedAyahs(new Set(ayahs.map((a) => a.ayah)))}
                className="rounded-lg border border-amber-400 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-950 hover:bg-amber-100 cursor-pointer"
              >
                Tümünü Göster
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-amber-200">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-amber-900">Gizleme:</span>
              <button
                type="button"
                onClick={() => {
                  setHifzStyle('first_word')
                  setRevealedWords(new Set())
                  setRevealedAyahs(new Set())
                }}
                aria-pressed={hifzStyle === 'first_word'}
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold cursor-pointer ${
                  hifzStyle === 'first_word'
                    ? 'bg-amber-800 text-white'
                    : 'border border-amber-300 bg-white text-amber-900'
                }`}
              >
                İlk Kelime Açık
              </button>
              <button
                type="button"
                onClick={() => {
                  setHifzStyle('all')
                  setRevealedWords(new Set())
                  setRevealedAyahs(new Set())
                }}
                aria-pressed={hifzStyle === 'all'}
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold cursor-pointer ${
                  hifzStyle === 'all'
                    ? 'bg-amber-800 text-white'
                    : 'border border-amber-300 bg-white text-amber-900'
                }`}
              >
                Tamamı Gizli
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1">
              <span className="text-[11px] font-semibold text-amber-900 mr-1">Ses Döngüsü:</span>
              {([1, 3, 5, 0] as AudioRepeatMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAudioRepeatMode(mode)}
                  aria-pressed={audioRepeatMode === mode}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                    audioRepeatMode === mode
                      ? 'bg-emerald-700 text-white'
                      : 'border border-amber-300 bg-white text-amber-900 hover:bg-amber-100'
                  }`}
                >
                  {mode === 0 ? '∞' : `${mode}x`}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Audio Quran Player Bar in Mushaf View (collapsed by default until ▶ Dinle or playing) */}
      {quranView === 'mushaf' && (audioExpanded || isPlaying) && (
        <div className="mb-4">
          <AudioReciterPlayer
            surah={currentSurah}
            surahName={current?.name_tr}
            currentAyah={playingAyah ?? 1}
            totalAyahs={ayahs.length}
            repeatMode={audioRepeatMode}
            onRepeatModeChange={setAudioRepeatMode}
            onAyahChange={(ayah) => {
              setPlayingAyah(ayah)
              onAyahSelect(currentSurah, ayah)
              window.api.setReadingProgress(currentSurah, ayah)
              trackAyahRead(currentSurah, ayah)
              ayahRefs.current.get(ayah)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
            }}
            onPlayingChange={(playing, ayah) => {
              setIsPlaying(playing)
              setPlayingAyah(ayah)
            }}
            playTrigger={audioPlayTrigger}
          />
        </div>
      )}

      {/* --- VIEW: ÂYET ↔ HADİS ÇAPRAZ REFERANS MATRİSİ --- */}
      {quranView === 'cross_links' ? (
        <div className="mb-6">
          <AyahHadithMatrix
            surahs={surahs}
            onGoToAyah={(s, a) => {
              setCurrentSurah(s)
              onAyahSelect(s, a)
              window.api.setReadingProgress(s, a)
              setQuranView('mushaf')
            }}
            onGoToHadith={onGoToHadith}
          />
        </div>
      ) : quranView === 'page_mushaf' ? (
        /* --- VIEW: 15 SATIRLIK KLASİK MUSHAF SAYFASI --- */
        <div className="space-y-3">
          {/* Audio Player in Page Mushaf View (only when expanded or playing) */}
          {(audioExpanded || isPlaying) && (
            <AudioReciterPlayer
              surah={selectedPageAyah?.surah ?? currentSurah}
              surahName={selectedPageAyah?.surah_name_tr ?? current?.name_tr}
              currentAyah={selectedPageAyah?.ayah ?? 1}
              totalAyahs={ayahs.length || 286}
              onAyahChange={(ayah) => {
                const matched = pageAyahs.find((p) => p.ayah === ayah)
                if (matched) {
                  setSelectedPageAyah(matched)
                  onAyahSelect(matched.surah, matched.ayah)
                  window.api.setReadingProgress(matched.surah, matched.ayah)
                }
              }}
              onPlayingChange={(playing, ayah) => {
                setIsPlaying(playing)
                setPlayingAyah(ayah)
              }}
              playTrigger={audioPlayTrigger}
            />
          )}

          {/* Page Top Controls, Fit-to-Screen & Size Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-100 dark:bg-stone-800/80 px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPageNumber <= 1 || loadingPage}
                onClick={() => setCurrentPageNumber((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-700 text-xs font-bold text-stone-800 dark:text-stone-200 hover:bg-stone-50 disabled:opacity-40 transition cursor-pointer"
                title="Önceki Sayfa (Klavye: Sağ Ok)"
              >
                ◀ Önceki
              </button>
              <button
                type="button"
                disabled={currentPageNumber >= 604 || loadingPage}
                onClick={() => setCurrentPageNumber((p) => Math.min(604, p + 1))}
                className="px-2.5 py-1 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-700 text-xs font-bold text-stone-800 dark:text-stone-200 hover:bg-stone-50 disabled:opacity-40 transition cursor-pointer"
                title="Sonraki Sayfa (Klavye: Sol Ok)"
              >
                Sonraki ▶
              </button>
            </div>

            {/* Page input jumper */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const p = parseInt(pageInputVal, 10)
                if (!isNaN(p) && p >= 1 && p <= 604) {
                  setCurrentPageNumber(p)
                }
              }}
              className="flex items-center gap-1.5"
            >
              <label htmlFor="mushaf-page-input" className="text-xs font-medium text-stone-600 dark:text-stone-400">
                Sayfa
              </label>
              <input
                id="mushaf-page-input"
                type="number"
                min={1}
                max={604}
                value={pageInputVal}
                onChange={(e) => setPageInputVal(e.target.value)}
                className="w-14 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-900 px-1.5 py-1 text-center text-xs font-bold text-stone-800 dark:text-stone-100"
              />
              <span className="text-xs text-stone-400 font-semibold">/ 604</span>
              <button
                type="submit"
                className="rounded-lg bg-rubric-700 text-white px-2.5 py-1 text-xs font-bold hover:bg-rubric-800 transition cursor-pointer"
              >
                Git
              </button>
            </form>

            {/* Fit-to-screen & Font Size Controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-pressed={mushafFitScreen}
                onClick={() => {
                  setMushafFitScreen((prev) => {
                    const next = !prev
                    try {
                      localStorage.setItem('kutuphanem_mushaf_fit_v1', String(next))
                    } catch {
                      // ignore
                    }
                    return next
                  })
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  mushafFitScreen
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-50'
                }`}
                title="Mushaf sayfasını kaydırmadan tek ekrana sığdır"
              >
                Ekrana Sığdır
              </button>
              <button
                type="button"
                aria-label="Mushaf yazısını küçült"
                onClick={() => {
                  setMushafFontScale((s) => {
                    const next = Math.max(0.72, Number((s - 0.08).toFixed(2)))
                    try {
                      localStorage.setItem('kutuphanem_mushaf_scale_v1', String(next))
                    } catch {
                      // ignore
                    }
                    return next
                  })
                }}
                className="rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-700 px-2 py-1 text-xs font-bold text-stone-800 dark:text-stone-200 hover:bg-stone-50 cursor-pointer"
              >
                A-
              </button>
              <button
                type="button"
                aria-label="Mushaf yazısını büyüt"
                onClick={() => {
                  setMushafFontScale((s) => {
                    const next = Math.min(1.45, Number((s + 0.08).toFixed(2)))
                    try {
                      localStorage.setItem('kutuphanem_mushaf_scale_v1', String(next))
                    } catch {
                      // ignore
                    }
                    return next
                  })
                }}
                className="rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-700 px-2 py-1 text-xs font-bold text-stone-800 dark:text-stone-200 hover:bg-stone-50 cursor-pointer"
              >
                A+
              </button>
            </div>
          </div>

          {/* Classical Clean Mushaf Page Frame */}
          {(() => {
            const pageChars = pageAyahs.reduce((acc, row) => acc + (row.text_uthmani?.length || 0), 0)
            const densityFactor = pageChars > 1300 ? 0.86 : pageChars > 900 ? 0.94 : pageChars < 450 ? 1.12 : 1
            const fittedFontSize = `clamp(15px, calc((100dvh - 230px) / 21 * ${(densityFactor * mushafFontScale).toFixed(3)}), 34px)`
            const customFontSize = `calc(var(--arabic-page) * ${mushafFontScale.toFixed(2)})`

            return (
              <div
                className={`relative mx-auto max-w-4xl rounded-2xl border border-stone-300/80 dark:border-stone-700/80 bg-mushaf-50 shadow-sm transition-all ${
                  mushafFitScreen ? 'p-3 sm:p-5' : 'p-5 sm:p-8'
                }`}
              >
                <div className={`flex flex-col justify-between ${mushafFitScreen ? 'min-h-0' : 'min-h-[540px]'}`}>
                  {/* Page Top Ribbon */}
                  <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-stone-700/70 pb-2 mb-3 text-xs font-semibold text-stone-600 dark:text-stone-300">
                    <span>Cüz {pageAyahs[0]?.juz ?? 1}</span>
                    <span className="font-arabic text-base font-bold text-stone-900 dark:text-stone-100">
                      {pageAyahs[0]?.surah_name_ar ?? ''} · {pageAyahs[0]?.surah_name_tr ?? ''}
                    </span>
                    <span>Sayfa {currentPageNumber}</span>
                  </div>

                  {/* Content Flow */}
                  <div className="flex-1">
                    {loadingPage ? (
                      <div className="flex items-center justify-center py-20 text-stone-500">
                        <span className="text-sm font-semibold">Sayfa yükleniyor…</span>
                      </div>
                    ) : (
                      <div
                        className="font-arabic mushaf-arabic-text font-normal text-justify select-text text-stone-950 dark:text-stone-100"
                        style={{
                          fontSize: mushafFitScreen ? fittedFontSize : customFontSize,
                          lineHeight: mushafFitScreen ? 2.05 : 2.35
                        }}
                        dir="rtl"
                        lang="ar"
                      >
                        {pageAyahs.map((a) => {
                          const isNewSurah = a.ayah === 1
                          const isSelected = selectedPageAyah?.surah === a.surah && selectedPageAyah?.ayah === a.ayah
                          const isCurrentPlaying = isPlaying && playingAyah === a.ayah && currentSurah === a.surah

                          return (
                            <span key={`${a.surah}:${a.ayah}`}>
                              {isNewSurah && (
                                <div className="my-3 block text-center" dir="ltr">
                                  <div className="mx-auto max-w-sm rounded-xl border border-amber-500/40 bg-amber-500/10 py-1.5 px-4 select-none">
                                    <p className="font-arabic text-lg font-bold text-stone-900 dark:text-amber-200" dir="rtl">
                                      {formatMushafSurahNameAr(a.surah_name_ar)}
                                    </p>
                                    <p className="text-[11px] font-semibold text-stone-600 dark:text-stone-300">
                                      {a.surah_name_tr} Sûresi · {isMakkiRevelation(a.revelation_place) ? 'Mekkî' : 'Medenî'}
                                    </p>
                                  </div>

                                  {a.surah !== 1 && a.surah !== 9 && (
                                    <div className="my-2 font-arabic text-xl font-bold text-amber-700 dark:text-amber-300 select-none" dir="rtl">
                                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                                    </div>
                                  )}
                                </div>
                              )}

                              <span
                                onClick={() => {
                                  setSelectedPageAyah(a)
                                  setCurrentSurah(a.surah)
                                  onAyahSelect(a.surah, a.ayah)
                                  window.api.setReadingProgress(a.surah, a.ayah)
                                }}
                                className={`cursor-pointer px-0.5 rounded transition-all inline ${
                                  isSelected
                                    ? 'bg-amber-200/70 dark:bg-amber-900/60 text-stone-950 dark:text-amber-50 ring-1 ring-amber-500'
                                    : isCurrentPlaying
                                    ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-100 ring-1 ring-emerald-500'
                                    : 'hover:bg-amber-100/40 dark:hover:bg-amber-950/30'
                                }`}
                                title={`${a.surah_name_tr} Sûresi, ${a.ayah}. Âyet`}
                              >
                                {renderMushafText(stripLeadingBasmala(a.text_uthmani, a.surah, a.ayah), tajweedEnabled)}
                                <span
                                  aria-hidden="true"
                                  className={`mushaf-ayah-badge ${isCurrentPlaying || isSelected ? 'mushaf-ayah-badge--active' : ''}`}
                                >
                                  {toEasternArabic(a.ayah)}
                                </span>{' '}
                              </span>
                            </span>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  {/* Page Footer */}
                  <div className="mt-3 pt-2 border-t border-stone-200/80 dark:border-stone-700/70 text-center text-xs font-semibold text-stone-500 dark:text-stone-400">
                    {toEasternArabic(currentPageNumber)} · Sayfa {currentPageNumber}
                  </div>
                </div>
              </div>
            )
          })()}

          {/* Selected Ayah Translation & Action Drawer */}
          {selectedPageAyah && (
            <div className="rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900/90 p-4 shadow-sm transition-all">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 dark:border-stone-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-rubric-700 px-2 py-0.5 text-xs font-bold text-white">
                    {selectedPageAyah.surah_name_tr} {selectedPageAyah.surah}:{selectedPageAyah.ayah}
                  </span>
                  <span className="text-xs text-stone-500 dark:text-stone-400">
                    Cüz {selectedPageAyah.juz} • Sayfa {selectedPageAyah.page}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentSurah(selectedPageAyah.surah)
                      setPlayingAyah(selectedPageAyah.ayah)
                      setAudioPlayTrigger((n) => n + 1)
                    }}
                    className="rounded border border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 transition shadow-2xs cursor-pointer"
                  >
                    Âyeti Dinle
                  </button>
                  <button
                    type="button"
                    onClick={() => clickWord(selectedPageAyah.surah, selectedPageAyah.ayah, 1)}
                    className="rounded border border-stone-300 dark:border-stone-600 bg-stone-50 dark:bg-stone-800 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 transition cursor-pointer"
                  >
                    Kelime Tahlili
                  </button>
                  {onGoToTafsir && (
                    <button
                      type="button"
                      onClick={() => onGoToTafsir(selectedPageAyah.surah, selectedPageAyah.ayah)}
                      className="rounded border border-stone-300 dark:border-stone-600 bg-stone-50 dark:bg-stone-800 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 transition cursor-pointer"
                    >
                      Tefsir Oku
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => copyAyahToClipboard(selectedPageAyah)}
                    className="rounded border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 transition cursor-pointer"
                  >
                    {copiedAyah === selectedPageAyah.ayah ? '✓ Kopyalandı' : 'Kopyala'}
                  </button>
                </div>
              </div>

              {/* Translation text */}
              <p className="mt-3 text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                {selectedPageAyah.translation_tr || 'Türkçe meal bulunamadı.'}
              </p>

              {/* Word Info drawer if opened */}
              {activeWord && activeWord.surah === selectedPageAyah.surah && activeWord.ayah === selectedPageAyah.ayah && (
                <div className="mt-3 border-t border-stone-200 dark:border-stone-800 pt-3">
                  <WordInfoPanel
                    key={`${activeWord.surah}:${activeWord.ayah}:${activeWord.position}`}
                    word={activeWord}
                    onSearchRoot={onSearchRoot}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* --- VIEW 2: MUSHAF OKUMA (KLASİK + TİLAVET + ESBÂB-I NÜZÛL) --- */
        <>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Kur'an'da ara…"
            dir={/[\u0600-\u06FF]/.test(query) ? 'rtl' : 'ltr'}
            className={`mb-4 w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2 text-stone-800 ${
              /[\u0600-\u06FF]/.test(query) ? 'text-right font-arabic text-lg' : 'text-left font-sans text-sm'
            }`}
          />
          {searchError ? <p role="status" className="mb-3 text-sm text-red-700">Arama yapılamadı: {searchError}</p> : null}

          {query.trim() ? (
            <ul dir="rtl" className="space-y-2 text-right font-arabic text-xl">
              {results.length === 0 ? (
                <li className="text-sm text-stone-500" dir="ltr">
                  Sonuç bulunamadı.
                </li>
              ) : (
                results.map((a) => (
                  <li
                    key={`${a.surah}:${a.ayah}`}
                    onClick={() => jumpTo(a)}
                    className="cursor-pointer rounded-sm px-3 py-1.5 text-stone-950 hover:bg-mushaf-100"
                  >
                    {a.text_uthmani} <span className="text-sm text-stone-400">({a.surah}:{a.ayah}{a.page ? ` · s. ${a.page}` : ''}{a.juz ? ` · cüz ${a.juz}` : ''})</span>
                  </li>
                ))
              )}
            </ul>
          ) : (
            <>
              {/* Clean Non-Overlapping Surah Header + Single-Row Finder (Sûre / Âyet / Sayfa / Cüz — NO Hizb) */}
              <div className="mb-4 rounded-xl border border-stone-200/80 bg-stone-50/70 dark:bg-stone-900/50 p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="block mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-500 leading-normal">
                      {current ? `${current.number}. SÛRE · ${isMakkiRevelation(current.revelation_place) ? 'Mekkî' : 'Medenî'}` : ''}
                      {surahAsbabCount > 0 ? ` · ${surahAsbabCount} İniş Sebebi` : ''}
                    </p>
                    <div className="flex flex-wrap items-baseline gap-3">
                      <h2 className="font-arabic text-3xl font-bold text-stone-950 leading-[1.6]">{current?.name_ar ?? ''}</h2>
                      <span className="font-serif text-base font-semibold text-stone-700">{current?.name_tr ?? ''}</span>
                    </div>
                    {currentAyah ? (
                      <p className="mt-1 text-xs text-stone-500">
                        Âyet {currentAyah.ayah} · Cüz {currentAyah.juz ?? '—'} · Sayfa {currentAyah.page ?? '—'}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-stone-500">
                    <button
                      type="button"
                      disabled={!canGoPrev}
                      onClick={() => setCurrentSurah((s) => s - 1)}
                      className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 font-semibold hover:text-rubric-700 disabled:opacity-35 cursor-pointer"
                    >
                      ◀ Önceki Sûre
                    </button>
                    <button
                      type="button"
                      disabled={!canGoNext}
                      onClick={() => setCurrentSurah((s) => s + 1)}
                      className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 font-semibold hover:text-rubric-700 disabled:opacity-35 cursor-pointer"
                    >
                      Sonraki Sûre ▶
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-stone-200/70 sm:grid-cols-4">
                  <label className="text-[11px] font-medium text-stone-600">
                    Sûre
                    <select
                      aria-label="Sure seç"
                      value={currentSurah}
                      onChange={(e) => setCurrentSurah(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs font-semibold text-stone-800"
                    >
                      {surahs.map((s) => (
                        <option key={s.number} value={s.number}>
                          {s.number}. {s.name_tr}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-[11px] font-medium text-stone-600">
                    Âyet
                    <select
                      aria-label="Sure içinde ayete git"
                      value={currentAyah?.ayah ?? ''}
                      onChange={(e) => {
                        const ayah = Number(e.target.value)
                        if (ayah > 0) jumpToMarker({ number: ayah, surah: currentSurah, ayah })
                      }}
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs font-semibold text-stone-800"
                    >
                      <option value="">Âyet seç</option>
                      {ayahs.map((ayah) => (
                        <option key={ayah.ayah} value={ayah.ayah}>
                          {ayah.ayah}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-[11px] font-medium text-stone-600">
                    Sayfa
                    <select
                      aria-label="Mushaf sayfasına git"
                      value={currentAyah?.page ?? ''}
                      onChange={(e) => {
                        const marker = pages.find((item) => item.number === Number(e.target.value))
                        if (marker) jumpToMarker(marker)
                      }}
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs font-semibold text-stone-800"
                    >
                      <option value="">Sayfa seç</option>
                      {pages.map((marker) => (
                        <option key={marker.number} value={marker.number}>
                          {marker.number} · {marker.surah}:{marker.ayah}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-[11px] font-medium text-stone-600">
                    Cüz
                    <select
                      aria-label="Cüze git"
                      value={currentAyah?.juz ?? ''}
                      onChange={(e) => {
                        const marker = juzs.find((item) => item.number === Number(e.target.value))
                        if (marker) jumpToMarker(marker)
                      }}
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-xs font-semibold text-stone-800"
                    >
                      <option value="">Cüz seç</option>
                      {juzs.map((marker) => (
                        <option key={marker.number} value={marker.number}>
                          {marker.number}. Cüz · {marker.surah}:{marker.ayah}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              <div>
              <div>
              {currentSurah !== 1 && currentSurah !== 9 && ayahs.length > 0 && (
                <div
                  dir="rtl"
                  lang="ar"
                  className="mb-5 text-center font-arabic text-2xl font-bold text-amber-700 dark:text-amber-300 select-none"
                >
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </div>
              )}
              <ul
                dir="rtl"
                className="space-y-4 text-right font-arabic mushaf-arabic-text"
                style={{ fontSize: 'var(--arabic-ayat)' }}
              >
                {ayahs.map((a, idx) => {
                  const isCurrentPlaying = playingAyah === a.ayah
                  const isSelectedAyah = selected?.surah === a.surah && selected.ayah === a.ayah
                  const isStudyTarget = studyPanelOpen && (studyAyahNum ?? selected?.ayah) === a.ayah

                  // Detect consecutive identical combined-ayah meals (e.g. Diyanet Vâkıa 1-3)
                  const tr = (a.translation_tr ?? '').trim()
                  let mealGroupStart = a.ayah
                  let mealGroupEnd = a.ayah
                  let isMealContinuation = false
                  if (tr) {
                    let s = idx
                    while (s > 0 && (ayahs[s - 1].translation_tr ?? '').trim() === tr) s--
                    let e = idx
                    while (e < ayahs.length - 1 && (ayahs[e + 1].translation_tr ?? '').trim() === tr) e++
                    mealGroupStart = ayahs[s].ayah
                    mealGroupEnd = ayahs[e].ayah
                    isMealContinuation = s < idx
                  }

                  return (
                    <li key={a.ayah}>
                      <div
                        ref={(el) => {
                          if (el) ayahRefs.current.set(a.ayah, el)
                          else ayahRefs.current.delete(a.ayah)
                        }}
                        onClick={() => {
                          onAyahSelect(a.surah, a.ayah)
                          if (studyPanelOpen) setStudyAyahNum(a.ayah)
                          window.api.setReadingProgress(a.surah, a.ayah)
                          trackAyahRead(a.surah, a.ayah)
                        }}
                        className={`group cursor-pointer rounded-sm px-4 py-3 font-normal text-stone-950 transition-all ${
                          isCurrentPlaying
                            ? 'ring-2 ring-gold-500 bg-amber-50/80 shadow-md border border-amber-300'
                            : isSelectedAyah
                            ? 'bg-mushaf-200 border-l-4 border-rubric-700'
                            : 'hover:bg-mushaf-100'
                        }`}
                      >
                        {tokenizeAyahWords(a.text_uthmani, a.surah, a.ayah, true).map((tok, i) => {
                          if (tok.position === null) {
                            return (
                              <span key={i} className="text-amber-700/80 dark:text-amber-400/80 mx-0.5 select-none">
                                {tok.text}{' '}
                              </span>
                            )
                          }
                          const wordPos = tok.position
                          const hiddenInHifz = isWordHiddenInHifz(a.surah, a.ayah, wordPos)
                          return (
                            <span
                              key={i}
                              onClick={(e) => {
                                e.stopPropagation()
                                if (hifzMode) {
                                  toggleRevealWord(a.surah, a.ayah, wordPos)
                                  return
                                }
                                onAyahSelect(a.surah, a.ayah)
                                window.api.setReadingProgress(a.surah, a.ayah)
                                trackAyahRead(a.surah, a.ayah)
                                clickWord(tok.targetSurah, tok.targetAyah, wordPos)
                              }}
                              title={hifzMode ? (hiddenInHifz ? 'Kelimeyi açmak için dokun' : 'Kelimeyi gizlemek için dokun') : undefined}
                              className={`rounded-sm transition-all ${
                                hiddenInHifz
                                  ? 'inline-block mx-0.5 px-1 bg-stone-300/70 text-transparent blur-[6px] select-none hover:bg-amber-200/80'
                                  : hifzMode
                                    ? 'rounded-sm bg-emerald-50/70 px-0.5 hover:bg-amber-100'
                                    : 'hover:bg-gold-600/20'
                              }`}
                            >
                              {renderMushafText(tok.text, tajweedEnabled)}{' '}
                            </span>
                          )
                        })}
                        <span
                          aria-hidden="true"
                          className={`mushaf-ayah-badge ${isCurrentPlaying || isSelectedAyah ? 'mushaf-ayah-badge--active' : ''}`}
                        >
                          {toEasternArabic(a.ayah)}
                        </span>

                        {/* Quick Listen Button on each Ayah */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            playAyah(a.ayah)
                          }}
                          className="sr-only"
                          aria-label="Dinle"
                        >
                          Dinle
                        </button>

                        {/* Inline Turkish Meal (Diyanet) — deduplicates combined multi-ayah translations */}
                        {showTranslation && tr ? (
                          isMealContinuation ? (
                            <div className="mt-1.5 text-left font-sans text-xs italic font-normal text-stone-500" dir="ltr">
                              ↑ {mealGroupStart}–{mealGroupEnd}. âyetler birlikte meal edilmiştir.
                            </div>
                          ) : (
                            <div className="mt-2 text-left font-sans text-sm font-normal text-stone-700 dark:text-stone-300 leading-relaxed" dir="ltr">
                              {mealGroupEnd > mealGroupStart && (
                                <span className="mr-1.5 inline-block rounded bg-stone-200/80 px-1.5 py-0.5 text-[11px] font-semibold text-stone-600 align-middle">
                                  {mealGroupStart}–{mealGroupEnd}. âyetler birlikte
                                </span>
                              )}
                              {tr}
                            </div>
                          )
                        ) : null}

                        {/* Inline Asbab al-Nuzul Card (when ayah has revelation reason) */}
                        {(() => {
                          const ayahAsbab = surahAsbabMap.get(a.ayah)
                          if (!ayahAsbab || ayahAsbab.length === 0) return null
                          const isAsbabOpen = Boolean(expandedAsbabAyahs[a.ayah])
                          return (
                            <div className="mt-2 font-sans text-left" dir="ltr" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                aria-expanded={isAsbabOpen}
                                onClick={() =>
                                  setExpandedAsbabAyahs((prev) => ({ ...prev, [a.ayah]: !prev[a.ayah] }))
                                }
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                                  isAsbabOpen
                                    ? 'border-amber-500 bg-amber-100 text-amber-950'
                                    : 'border-amber-400/60 bg-amber-50/80 text-amber-900 hover:bg-amber-100'
                                }`}
                              >
                                <span>İniş Sebebi ({ayahAsbab.length})</span>
                                <span>{isAsbabOpen ? '▴' : '▾'}</span>
                              </button>

                              {isAsbabOpen && (
                                <div className="mt-2 space-y-2 rounded-xl border border-amber-300/70 bg-amber-50/60 dark:bg-amber-950/30 p-3 text-xs text-stone-800 dark:text-stone-200">
                                  {ayahAsbab.map((entry) => (
                                    <div key={entry.id} className="space-y-1">
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-bold text-amber-900 dark:text-amber-300">
                                          {entry.source}
                                        </span>
                                        <span className="text-[10px] font-semibold text-stone-500">
                                          {entry.ayah_from === entry.ayah_to
                                            ? `${entry.ayah_from}. Âyet`
                                            : `${entry.ayah_from}–${entry.ayah_to}. Âyetler`}
                                        </span>
                                      </div>
                                      <p className="leading-relaxed font-normal">{entry.text_tr}</p>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )
                        })()}

                        {/* Calm 2-Action Bar: Dinle + Derinleş (opens unified study panel) */}
                        <div
                          className={`mt-2.5 pt-2 border-t border-stone-200/40 dark:border-stone-700/40 flex items-center justify-between gap-2 transition-opacity duration-200 ${
                            isSelectedAyah || isCurrentPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                          }`}
                          dir="ltr"
                        >
                          <div className="flex items-center gap-1.5 text-xs font-sans">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                playAyah(a.ayah)
                              }}
                              className={`inline-flex h-7 items-center justify-center rounded-lg px-2.5 text-[11px] font-semibold border transition cursor-pointer ${
                                isCurrentPlaying && isPlaying
                                  ? 'border-amber-500 bg-amber-100 text-amber-900 font-bold'
                                  : 'border-stone-300 bg-white hover:bg-stone-50 text-stone-800'
                              }`}
                              title="Bu ayeti dinle"
                            >
                              {isCurrentPlaying && isPlaying ? 'Çalıyor' : 'Dinle'}
                            </button>

                            {hifzMode && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  toggleRevealAyah(a.ayah)
                                }}
                                className="inline-flex h-7 items-center justify-center rounded-lg border border-amber-400 bg-amber-50 px-2.5 text-[11px] font-semibold text-amber-950 hover:bg-amber-100 transition cursor-pointer"
                              >
                                {revealedAyahs.has(a.ayah) ? 'Âyeti Gizle' : 'Âyeti Göster'}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                const alreadyOpenHere = isStudyTarget
                                onAyahSelect(a.surah, a.ayah)
                                setStudyAyahNum(a.ayah)
                                window.api.setReadingProgress(a.surah, a.ayah)
                                trackAyahRead(a.surah, a.ayah)
                                setStudyPanelOpen(!alreadyOpenHere)
                              }}
                              aria-expanded={isStudyTarget}
                              className={`inline-flex h-7 items-center justify-center gap-1.5 rounded-lg px-3 text-[11px] font-semibold border transition cursor-pointer ${
                                isStudyTarget
                                  ? 'border-rubric-600 bg-rubric-50 text-rubric-800 font-bold'
                                  : 'border-stone-300 bg-white hover:bg-stone-50 text-rubric-800'
                              }`}
                              title="Tefsir, meal, hadis, iniş sebebi ve notları tek panelde aç"
                            >
                              <span>{isStudyTarget ? 'Paneli Kapat' : 'Derinleş'}</span>
                              {(surahAsbabMap.has(a.ayah) || surahHadithAyahs.has(a.ayah)) && (
                                <span
                                  className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                                  title="Bu ayet için hadis veya iniş sebebi kaydı var"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Word Morphology Drawer (shown immediately when clicking an Arabic word while panel is closed) */}
                      {!showSplitStudio && activeWord && activeWord.surah === a.surah && activeWord.ayah === a.ayah ? (
                        <div className="mb-2 rounded-sm border border-gold-600/40 bg-mushaf-100 px-3 py-2">
                          <WordInfoPanel
                            key={`${activeWord.surah}:${activeWord.ayah}:${activeWord.position}`}
                            word={activeWord}
                            onSearchRoot={onSearchRoot}
                          />
                        </div>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
              <p className="mt-8 border-t border-stone-300 pt-3 text-xs leading-5 text-stone-500">
                Kur’an metni: Tanzil Project, Uthmani sürüm 1.1 (2007–2021), CC BY 3.0. Metin kaynakta verildiği biçimde kullanılır.{' '}
                <a className="text-rubric-700 underline" href="https://tanzil.net" target="_blank" rel="noreferrer">tanzil.net — kaynak, lisans ve güncellemeler</a>
              </p>
              </div>
              {showSplitStudio && activeStudyAyah && (
                <QuranStudyPanel
                  surah={currentSurah}
                  ayah={activeStudyAyah.ayah}
                  surahName={current?.name_tr}
                  ayahText={activeStudyAyah.text_uthmani}
                  ayahTranslation={activeStudyAyah.translation_tr}
                  activeWord={activeWord}
                  hasAsbab={surahAsbabMap.has(activeStudyAyah.ayah)}
                  hasHadith={surahHadithAyahs.has(activeStudyAyah.ayah)}
                  copied={copiedAyah === activeStudyAyah.ayah}
                  onCopyAyah={() => void copyAyahToClipboard(activeStudyAyah)}
                  onSearchRoot={onSearchRoot}
                  onOpenFullTafsir={onGoToTafsir}
                  onGoToHadith={onGoToHadith}
                  onOpenAsbab={() => {
                    setStudyPanelOpen(false)
                    setExpandedAsbabAyahs((prev) => ({ ...prev, [activeStudyAyah.ayah]: true }))
                  }}
                  onOpenMatrix={() => {
                    setStudyPanelOpen(false)
                    setQuranView('cross_links')
                  }}
                  onClose={() => setStudyPanelOpen(false)}
                />
              )}
              </div>
            </>
          )}
        </>
      )}

      {/* Saf "Kitap Gibi Okuma" Modu (Ayah/KSU standardı — tüm menü ve araçları gizleyen dingin okuma görünümü) */}
      {bookMode &&
        (() => {
          const bookOverlay = (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Saf Kitap Okuma Modu"
              className="fixed inset-0 z-[90] overflow-y-auto bg-mushaf-50 text-stone-900"
            >
          {/* İnce ve dikkat dağıtmayan üst şerit */}
          <div
            className="sticky top-0 z-10 border-b border-stone-200/70 backdrop-blur-md"
            style={{ background: 'var(--popover-bg, rgba(246, 244, 239, 0.92))' }}
          >
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 px-4 py-2.5">
              <button
                type="button"
                onClick={() => setBookMode(false)}
                className="rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-stone-800 hover:bg-stone-100 cursor-pointer"
              >
                ← Çık (Esc)
              </button>

              <div className="text-center">
                <span className="font-serif text-sm font-bold text-stone-900">
                  {current ? `${current.number}. ${current.name_tr}` : `${currentSurah}. Sûre`}
                </span>
                {current?.name_ar ? (
                  <span dir="rtl" lang="ar" className="ml-2 font-arabic text-base text-rubric-700">
                    {current.name_ar}
                  </span>
                ) : null}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowTranslation((v) => !v)}
                  className={`rounded-full border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    showTranslation
                      ? 'border-rubric-600/40 bg-rubric-50 text-rubric-800'
                      : 'border-stone-300 bg-white text-stone-600'
                  }`}
                >
                  {showTranslation ? 'Meal: Açık' : 'Sadece Arapça'}
                </button>
                <button
                  type="button"
                  onClick={() => setBookFontScale((s) => Math.max(0.85, Number((s - 0.1).toFixed(2))))}
                  aria-label="Yazıyı küçült"
                  className="rounded-full border border-stone-300 bg-white px-2 py-1 text-xs font-bold text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => setBookFontScale((s) => Math.min(1.45, Number((s + 0.1).toFixed(2))))}
                  aria-label="Yazıyı büyüt"
                  className="rounded-full border border-stone-300 bg-white px-2 py-1 text-xs font-bold text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  A+
                </button>
              </div>
            </div>
          </div>

          {/* Dingin Kitap Sayfası */}
          <article className="mx-auto max-w-3xl px-5 py-10 sm:px-10 sm:py-14">
            <header className="mb-10 text-center">
              <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">
                {current ? `${current.number}. Sûre · ${isMakkiRevelation(current.revelation_place) ? 'Mekkî' : 'Medenî'}` : ''}
              </p>
              <h1 dir="rtl" lang="ar" className="mt-2 font-arabic text-4xl font-bold text-stone-950">
                {formatMushafSurahNameAr(current?.name_ar ?? '')}
              </h1>
              <p className="mt-1 font-serif text-sm text-stone-600">{current?.name_tr ?? ''}</p>
              {currentSurah !== 1 && currentSurah !== 9 && ayahs.length > 0 && (
                <p dir="rtl" lang="ar" className="mt-7 font-arabic text-2xl font-bold text-amber-800 dark:text-amber-300">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
              )}
            </header>

            <div className="space-y-8">
              {ayahs.map((a) => {
                const cleanAr = stripLeadingBasmala(a.text_uthmani, a.surah, a.ayah)
                const isSelectedBookAyah = selected?.surah === a.surah && selected.ayah === a.ayah
                return (
                  <div
                    key={a.ayah}
                    onClick={() => {
                      onAyahSelect(a.surah, a.ayah)
                      window.api.setReadingProgress(a.surah, a.ayah)
                      trackAyahRead(a.surah, a.ayah)
                    }}
                    className={`cursor-pointer rounded-2xl px-4 py-3 transition ${
                      isSelectedBookAyah ? 'bg-mushaf-200/70' : 'hover:bg-mushaf-100/50'
                    }`}
                  >
                    <p
                      dir="rtl"
                      lang="ar"
                      className="text-right font-arabic mushaf-arabic-text font-normal leading-[2.35] text-stone-950"
                      style={{ fontSize: `calc(var(--arabic-ayat, 1.85rem) * ${bookFontScale})` }}
                    >
                      {renderMushafText(cleanAr, tajweedEnabled)}
                      <span
                        aria-hidden="true"
                        className="mushaf-ayah-badge"
                      >
                        {toEasternArabic(a.ayah)}
                      </span>
                    </p>
                    {showTranslation && a.translation_tr ? (
                      <p
                        className="mt-3 font-serif leading-relaxed text-stone-700"
                        style={{ fontSize: `${Math.round(15 * bookFontScale)}px` }}
                      >
                        <span className="mr-1.5 text-xs font-semibold text-stone-400">{a.ayah}.</span>
                        {a.translation_tr}
                      </p>
                    ) : null}
                  </div>
                )
              })}
            </div>

            <footer className="mt-12 flex items-center justify-between border-t border-stone-200 pt-6 text-xs font-semibold">
              <button
                type="button"
                disabled={!canGoPrev}
                onClick={() => setCurrentSurah((s) => s - 1)}
                className="rounded-full border border-stone-300 bg-white px-4 py-2 text-stone-700 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
              >
                ← Önceki Sûre
              </button>
              <button
                type="button"
                disabled={!canGoNext}
                onClick={() => setCurrentSurah((s) => s + 1)}
                className="rounded-full border border-stone-300 bg-white px-4 py-2 text-stone-700 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
              >
                Sonraki Sûre →
              </button>
            </footer>
          </article>
        </div>
          )
          return typeof document !== 'undefined' ? createPortal(bookOverlay, document.body) : bookOverlay
        })()}
    </div>
  )
}
