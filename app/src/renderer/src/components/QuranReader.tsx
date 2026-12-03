import { useEffect, useRef, useState } from 'react'
import type { AsbabAlNuzulEntry, Ayah, AyahHadithCrossLink, HatimJuz, PageAyah, QuranMarker, QuranTopic, QuranTopicAyahMatch, Surah } from '../../../main/db/queries'
import { NotesBookmark } from './NotesBookmark'
import { WordInfoPanel, type ActiveWord } from './WordInfoPanel'
import { AsbabNuzulBrowser } from './AsbabNuzulBrowser'
import { AyahHadithMatrix } from './AyahHadithMatrix'
import { AudioReciterPlayer } from './AudioReciterPlayer'
import { MealCompareDrawer } from './MealCompareDrawer'
import { QuranStudyPanel } from './QuranStudyPanel'
import { tokenizeAyahWords } from '../utils/ayahWords'
import { getTajweedClass, TAJWEED_LEGEND, tokenizeTajweed } from '../utils/tajweedEngine'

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
  const [quranView, setQuranView] = useState<'mushaf' | 'page_mushaf' | 'topics' | 'asbab' | 'cross_links'>('mushaf')
  const [studyPanelOpen, setStudyPanelOpen] = useState(false)
  const [showTranslation, setShowTranslation] = useState(true)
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
  const [hizbs, setHizbs] = useState<QuranMarker[]>([])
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

  // Audio Tilavet & Çoklu Meal state
  const [isPlaying, setIsPlaying] = useState(false)
  const [playingAyah, setPlayingAyah] = useState<number | null>(null)
  const [audioPlayTrigger, setAudioPlayTrigger] = useState<number>(0)
  const [comparingAyah, setComparingAyah] = useState<number | null>(null)

  // Esbâb-ı Nüzûl & Hadis Drawer toggle state
  const [asbabList, setAsbabList] = useState<AsbabAlNuzulEntry[]>([])
  const [expandedAsbabAyah, setExpandedAsbabAyah] = useState<number | null>(null)
  const [expandedHadithAyah, setExpandedHadithAyah] = useState<number | null>(null)

  // Hatim (cüz) takibi: Kur'an okurken görünür olsun diye buraya taşındı.
  const [hatim, setHatim] = useState<HatimJuz[]>([])

  useEffect(() => {
    if (typeof window.api?.getHatimTracker !== 'function') return
    window.api.getHatimTracker().then(setHatim).catch(() => setHatim([]))
  }, [])

  function reloadHatim(): void {
    if (typeof window.api?.getHatimTracker !== 'function') return
    window.api.getHatimTracker().then(setHatim).catch(() => undefined)
  }

  function toggleJuz(juzNumber: number, isCompleted: boolean): void {
    if (typeof window.api?.setHatimJuz !== 'function') return
    setHatim((current) =>
      current.map((juz) =>
        juz.juz_number === juzNumber
          ? { ...juz, is_completed: !isCompleted, completed_at: !isCompleted ? new Date().toISOString() : null }
          : juz
      )
    )
    window.api.setHatimJuz(juzNumber, !isCompleted).then(reloadHatim)
  }

  async function copyAyahToClipboard(a: Ayah): Promise<void> {
    const textToCopy = `${a.text_uthmani}\n\n${a.translation_tr ? `"${a.translation_tr}"\n\n` : ''}(${current?.name_tr ?? 'Sûre'} Sûresi, ${a.surah}:${a.ayah})`
    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopiedAyah(a.ayah)
      setTimeout(() => setCopiedAyah(null), 2000)
    } catch {
      // ignore
    }
  }

  // Ayet-Hadis Çapraz Bağlantıları state
  const [ayahHadithLinks, setAyahHadithLinks] = useState<AyahHadithCrossLink[]>([])

  // Sets of ayahs in the current surah that have Asbab al-Nuzul or Hadith links
  const [surahAsbabAyahs, setSurahAsbabAyahs] = useState<Set<number>>(new Set())
  const [surahHadithAyahs, setSurahHadithAyahs] = useState<Set<number>>(new Set())

  // Tematik Kur'an Topics state
  const [topics, setTopics] = useState<QuranTopic[]>([])
  const [selectedTopic, setSelectedTopic] = useState<QuranTopic | null>(null)
  const [topicAyahs, setTopicAyahs] = useState<QuranTopicAyahMatch[]>([])
  const [loadingTopic, setLoadingTopic] = useState(false)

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
      setHizbs(navigation.hizbs)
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

  // Load Asbab al-Nuzul & Related Hadiths for selected ayah
  useEffect(() => {
    if (!selected) {
      setAsbabList([])
      setAyahHadithLinks([])
      return
    }
    if (window.api.getAsbabAlNuzul) {
      window.api.getAsbabAlNuzul(selected.surah, selected.ayah).then(setAsbabList).catch(() => setAsbabList([]))
    }
    if (window.api.getHadithsForAyah) {
      window.api.getHadithsForAyah(selected.surah, selected.ayah).then(setAyahHadithLinks).catch(() => setAyahHadithLinks([]))
    }
  }, [selected])

  // Load Asbab and Hadith badge indicators for all ayahs in currentSurah
  useEffect(() => {
    if (window.api.listAllAsbabAlNuzul) {
      window.api.listAllAsbabAlNuzul(currentSurah).then((items) => {
        const set = new Set<number>()
        for (const it of items) {
          for (let a = it.ayah_from; a <= it.ayah_to; a++) {
            set.add(a)
          }
        }
        setSurahAsbabAyahs(set)
      }).catch(() => setSurahAsbabAyahs(new Set()))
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

  // Load Quran topics when topics view is activated
  useEffect(() => {
    if (quranView === 'topics' && topics.length === 0 && window.api.listQuranTopics) {
      window.api.listQuranTopics().then(setTopics)
    }
  }, [quranView, topics.length])

  function playAyah(ayahNumber: number): void {
    setPlayingAyah(ayahNumber)
    setIsPlaying(true)
    onAyahSelect(currentSurah, ayahNumber)
    window.api.setReadingProgress(currentSurah, ayahNumber)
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

  async function openTopic(topic: QuranTopic): Promise<void> {
    setSelectedTopic(topic)
    setLoadingTopic(true)
    if (window.api.getAyahsForQuranTopic) {
      const list = await window.api.getAyahsForQuranTopic(topic.id)
      setTopicAyahs(list)
    }
    setLoadingTopic(false)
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
        ayahRefs.current.get(nextNum)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [quranView, ayahs.length, selected, currentSurah, onAyahSelect])

  const showSplitStudio = quranView === 'mushaf' && studyPanelOpen

  return (
    <div className={`mx-auto transition-all ${showSplitStudio ? 'max-w-7xl' : 'max-w-4xl'}`}>
      {/* Top Navigation & View Switcher */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3.5">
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
            aria-selected={quranView === 'asbab'}
            onClick={() => setQuranView('asbab')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              quranView === 'asbab' ? 'bg-white text-stone-900 shadow-2xs font-semibold' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Esbâb-ı Nüzûl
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
          <button
            type="button"
            role="tab"
            aria-selected={quranView === 'topics'}
            onClick={() => setQuranView('topics')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              quranView === 'topics' ? 'bg-white text-stone-900 shadow-2xs font-semibold' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Konu Fihristi
          </button>
        </div>

        {quranView === 'mushaf' && (
          <button
            type="button"
            onClick={() => setStudyPanelOpen((open) => !open)}
            aria-pressed={studyPanelOpen}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              studyPanelOpen
                ? 'border-rubric-600 bg-rubric-50 text-rubric-700'
                : 'border-stone-200 bg-white text-stone-700 hover:border-rubric-600/50'
            }`}
          >
            {studyPanelOpen ? 'Çalışma Paneli Açık' : 'Tefsir & Meal Paneli'}
          </button>
        )}

        {/* Hatim (cüz) karnesi — Kur'an okurken elde olsun */}
        <details className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5">
          <summary className="flex cursor-pointer flex-wrap items-center gap-2 text-xs font-semibold text-stone-700">
            <span>Hatim Karnesi</span>
            <span className="text-rubric-700">
              %{Math.round((hatim.filter((j) => j.is_completed).length / 30) * 100)}
            </span>
            <span className="font-normal text-stone-500">
              ({hatim.filter((j) => j.is_completed).length}/30 cüz)
            </span>
            {currentAyah?.juz ? (
              <span className="rounded-sm bg-rubric-100 px-1.5 py-0.5 text-[10px] font-normal text-rubric-900">
                Şu an {currentAyah.juz}. cüz
              </span>
            ) : null}
          </summary>
          <div className="mt-2 grid grid-cols-6 sm:grid-cols-10 gap-1.5">
            {(hatim.length === 30
              ? hatim
              : Array.from({ length: 30 }, (_, i) => ({ juz_number: i + 1, is_completed: false, completed_at: null }))
            ).map((juz) => {
              const isCurrent = currentAyah?.juz === juz.juz_number
              return (
                <button
                  key={juz.juz_number}
                  type="button"
                  aria-label={`${juz.juz_number}. cüz ${juz.is_completed ? 'okundu' : 'okunmadı'}`}
                  aria-pressed={juz.is_completed}
                  title={`${juz.juz_number}. cüz — ${juz.is_completed ? 'okundu' : 'okunmadı'}`}
                  onClick={() => toggleJuz(juz.juz_number, juz.is_completed)}
                  className={`rounded-sm border px-1 py-1 text-[11px] font-medium transition ${
                    juz.is_completed
                      ? 'border-rubric-600 bg-rubric-600 text-white'
                      : 'border-stone-300 bg-stone-50 text-stone-600 hover:bg-stone-200'
                  } ${isCurrent ? 'ring-2 ring-gold-600/70' : ''}`}
                >
                  {juz.juz_number}
                </button>
              )
            })}
          </div>
          <p className="mt-1.5 text-[10px] text-stone-400">
            Cüze tıklayarak okundu/okunmadı işaretleyin. Kayıt kullanıcı veritabanınızda saklanır.
          </p>
        </details>

        {/* Inline Meal Display Toggle */}
        {quranView === 'mushaf' && (
          <button
            type="button"
            onClick={() => setShowTranslation((prev) => !prev)}
            className={`rounded px-3 py-1.5 text-xs font-semibold border transition ${
              showTranslation
                ? 'border-rubric-500 bg-rubric-100/90 text-rubric-900 shadow-2xs'
                : 'border-stone-300 bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
            title="Türkçe meali ayetlerin altında göster veya gizle"
          >
            {showTranslation ? 'Meal (Diyanet): Açık' : 'Meal: Kapalı'}
          </button>
        )}

        {/* Color-Coded Tajweed Toggle */}
        {(quranView === 'mushaf' || quranView === 'page_mushaf') && (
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
            className={`rounded px-3 py-1.5 text-xs font-semibold border transition ${
              tajweedEnabled
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800 shadow-2xs'
                : 'border-stone-300 bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
            title="Gunne, Kalkale, Med, İklâb ve İhfâ kurallarını renkli göster"
          >
            {tajweedEnabled ? 'Tecvid: Renkli' : 'Tecvid: Kapalı'}
          </button>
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

      {/* Audio Quran Player Bar in Mushaf View */}
      {quranView === 'mushaf' && (
        <div className="mb-5">
          <AudioReciterPlayer
            surah={currentSurah}
            surahName={current?.name_tr}
            currentAyah={playingAyah ?? 1}
            totalAyahs={ayahs.length}
            onAyahChange={(ayah) => {
              setPlayingAyah(ayah)
              onAyahSelect(currentSurah, ayah)
              window.api.setReadingProgress(currentSurah, ayah)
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

      {/* --- VIEW 1: ESBÂB-I NÜZÛL ANSİKLOPEDİSİ --- */}
      {quranView === 'asbab' ? (
        <div className="mb-6">
          <AsbabNuzulBrowser
            surahs={surahs}
            onGoToAyah={(s, a) => {
              setCurrentSurah(s)
              onAyahSelect(s, a)
              window.api.setReadingProgress(s, a)
              setQuranView('mushaf')
            }}
          />
        </div>
      ) : quranView === 'cross_links' ? (
        /* --- VIEW 2: ÂYET ↔ HADİS ÇAPRAZ REFERANS MATRİSİ --- */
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
      ) : quranView === 'topics' ? (
        <div className="mb-6">
          {!selectedTopic ? (
            <div>
              <div className="mb-4 rounded bg-stone-100 p-4 border border-stone-200">
                <h2 className="text-base font-bold text-stone-900">Tematik / Konulu Kur'an Fihristi (Mevzûî Tefsir Ağacı)</h2>
                <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                  Kur'an-ı Kerim'in temel mesajlarını 24 ana tema altında toplayan başvuru haritası. Bir konuyu seçerek ilgili ayetleri meal ve açıklamalarıyla okuyabilirsiniz.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {topics.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => void openTopic(t)}
                    className="flex flex-col justify-between rounded border border-stone-300 bg-white p-4 text-left transition hover:border-rubric-600 hover:bg-stone-50 hover:shadow-sm"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xl" aria-hidden="true">{t.icon ?? ''}</span>
                        <span className="rounded-full bg-rubric-50 px-2.5 py-0.5 text-xs font-bold text-rubric-800">
                          {t.link_count ?? 0} Ayet
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-stone-900">{t.title_tr}</h3>
                      {t.title_ar ? <p dir="rtl" lang="ar" className="mt-0.5 font-arabic text-xs text-stone-500">{t.title_ar}</p> : null}
                      {t.description_tr ? <p className="mt-1.5 text-xs text-stone-600 leading-relaxed line-clamp-2">{t.description_tr}</p> : null}
                    </div>
                    <span className="mt-3 block text-xs font-semibold text-rubric-700">Ayetleri İncele →</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <button
                type="button"
                onClick={() => setSelectedTopic(null)}
                className="mb-4 inline-flex items-center gap-1.5 rounded border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-medium text-rubric-700 hover:bg-stone-200"
              >
                ← Tüm Tematik Konulara Dön
              </button>
              <div className="mb-4 rounded bg-stone-100 p-4 border border-stone-200">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{selectedTopic.icon ?? ''}</span>
                  <div>
                    <h2 className="text-lg font-bold text-stone-900">{selectedTopic.title_tr}</h2>
                    {selectedTopic.title_ar ? <p dir="rtl" lang="ar" className="font-arabic text-sm text-stone-600">{selectedTopic.title_ar}</p> : null}
                  </div>
                </div>
                {selectedTopic.description_tr ? <p className="mt-2 text-xs text-stone-700 leading-relaxed">{selectedTopic.description_tr}</p> : null}
              </div>

              {loadingTopic ? (
                <p className="text-sm text-stone-600">Ayetler yükleniyor…</p>
              ) : (
                <div className="space-y-4">
                  {topicAyahs.map((match) => (
                    <div key={`${match.surah}:${match.ayah_from}:${match.ayah_to}`} className="rounded border border-stone-300 bg-white p-4 shadow-sm">
                      <div className="flex items-center justify-between border-b border-stone-200 pb-2 mb-3">
                        <span className="text-xs font-bold text-rubric-700">
                          {match.surah_name_tr} Sûresi · {match.ayah_from === match.ayah_to ? `Ayet ${match.ayah_from}` : `Ayet ${match.ayah_from}-${match.ayah_to}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentSurah(match.surah)
                            onAyahSelect(match.surah, match.ayah_from)
                            setQuranView('mushaf')
                          }}
                          className="rounded border border-rubric-600 bg-rubric-50 px-2.5 py-1 text-xs font-semibold text-rubric-700 hover:bg-rubric-100"
                        >
                          Mushaf'ta Oku →
                        </button>
                      </div>
                      {match.text_uthmani ? (
                        <p dir="rtl" lang="ar" className="font-arabic text-lg leading-relaxed text-right text-stone-950 font-bold mb-2">
                          {match.text_uthmani}
                        </p>
                      ) : null}
                      {match.text_tr ? (
                        <p className="text-sm leading-6 text-stone-800">{match.text_tr}</p>
                      ) : null}
                      {match.note_tr ? (
                        <p className="mt-2 text-xs text-amber-900 bg-amber-50 p-2 rounded border border-amber-200">
                          <strong>Not:</strong> {match.note_tr}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : quranView === 'page_mushaf' ? (
        /* --- VIEW: 15 SATIRLIK KLASİK MUSHAF SAYFASI (ÂYET-BERKENAR) --- */
        <div className="space-y-4">
          {/* Audio Player in Page Mushaf View */}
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

          {/* Page Top Controls & Jumper */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-stone-100 dark:bg-stone-800/80 p-3 rounded-xl border border-stone-300 dark:border-stone-700">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPageNumber <= 1 || loadingPage}
                onClick={() => setCurrentPageNumber((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-700 text-xs font-bold text-stone-800 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-600 disabled:opacity-40 transition shadow-2xs cursor-pointer"
                title="Önceki Sayfa (Klavye: Sağ Ok)"
              >
                Önceki Sayfa
              </button>
              <span className="text-xs text-stone-500 font-medium">|</span>
              <button
                type="button"
                disabled={currentPageNumber >= 604 || loadingPage}
                onClick={() => setCurrentPageNumber((p) => Math.min(604, p + 1))}
                className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-700 text-xs font-bold text-stone-800 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-600 disabled:opacity-40 transition shadow-2xs cursor-pointer"
                title="Sonraki Sayfa (Klavye: Sol Ok)"
              >
                Sonraki Sayfa </button>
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
              className="flex items-center gap-2"
            >
              <label htmlFor="mushaf-page-input" className="text-xs font-medium text-stone-600 dark:text-stone-400">
                Sayfa:
              </label>
              <input
                id="mushaf-page-input"
                type="number"
                min={1}
                max={604}
                value={pageInputVal}
                onChange={(e) => setPageInputVal(e.target.value)}
                className="w-16 rounded border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-900 px-2 py-1 text-center text-xs font-bold text-stone-800 dark:text-stone-100"
              />
              <span className="text-xs text-stone-400 font-semibold">/ 604</span>
              <button
                type="submit"
                className="rounded bg-rubric-700 text-white px-2.5 py-1 text-xs font-bold hover:bg-rubric-800 transition cursor-pointer"
              >
                Git
              </button>
            </form>

            {/* Info badges */}
            <div className="flex items-center gap-2 text-xs">
              {pageAyahs[0] && (
                <span className="rounded-md bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700/60 px-2.5 py-1 font-semibold text-amber-900 dark:text-amber-200">
                  Cüz {pageAyahs[0].juz} • {pageAyahs[0].hizb_quarter}. Çeyrek
                </span>
              )}
              <span className="hidden sm:inline-block text-[11px] text-stone-400">
                (← / → yön tuşlarıyla sayfa çevirebilirsiniz)
              </span>
            </div>
          </div>

          {/* Classical Illuminated Mushaf Page Frame */}
          <div className="relative mx-auto max-w-5xl rounded-2xl border-[6px] border-double border-amber-600/70 bg-mushaf-50 p-5 sm:p-10 shadow-xl transition-all">
            {/* Inner ornamental hairline border */}
            <div className="border border-amber-400/40 rounded-xl p-4 sm:p-6 min-h-[580px] flex flex-col justify-between">
              {/* Page Top Ornate Ribbon */}
              <div className="flex items-center justify-between border-b border-amber-400/40 pb-2.5 mb-4 text-xs font-bold text-amber-900">
                <span>Cüz {pageAyahs[0]?.juz ?? 1}</span>
                <span className="font-arabic text-base">{pageAyahs[0]?.surah_name_ar ?? ''} - {pageAyahs[0]?.surah_name_tr ?? ''} Sûresi</span>
                <span>Sayfa {currentPageNumber}</span>
              </div>

              {/* Content Flow */}
              <div className="flex-1">
                {loadingPage ? (
                  <div className="flex items-center justify-center py-24 text-amber-800">
                    <span className="animate-spin text-2xl mr-2">⏳</span>
                    <span className="text-sm font-semibold">Sayfa yükleniyor…</span>
                  </div>
                ) : (
                  <div
                    className="font-arabic text-justify leading-[2.45] select-text text-stone-900"
                    style={{ fontSize: 'var(--arabic-page)' }}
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
                            <div className="my-5 block text-center" dir="ltr">
                              {/* Surah Banner Cartouche */}
                              <div className="mx-auto max-w-md rounded-lg bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 py-2.5 px-4 text-white shadow-md border-2 border-amber-300/60 select-none">
                                <p className="font-arabic text-xl font-bold tracking-wide" dir="rtl">
                                  سُورَةُ {a.surah_name_ar}
                                </p>
                                <p className="text-xs font-medium text-amber-100 mt-0.5">
                                  {a.surah_name_tr} Sûresi • {a.revelation_place === 'makkah' ? 'Mekkî' : 'Medenî'}
                                </p>
                              </div>

                              {/* Basmalah (except Tawbah 9) */}
                              {a.surah !== 9 && (
                                <div className="my-3 font-arabic text-2xl font-bold text-amber-800 dark:text-amber-300 select-none" dir="rtl">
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
                            className={`cursor-pointer px-1 py-0.5 rounded transition-all inline ${
                              isSelected
                                ? 'bg-amber-200/90 dark:bg-amber-900/80 text-amber-950 dark:text-amber-100 font-bold ring-2 ring-amber-500 shadow-2xs'
                                : isCurrentPlaying
                                ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-100 ring-2 ring-emerald-500'
                                : 'hover:bg-amber-100/60 dark:hover:bg-amber-950/40'
                            }`}
                            title={`${a.surah_name_tr} Sûresi, ${a.ayah}. Âyet (Tıklayarak alt panelden mealini okuyun)`}
                          >
                            {renderTajweedText(a.text_uthmani, tajweedEnabled)}
                            <span className="inline-flex items-center justify-center text-amber-700 dark:text-amber-400 font-sans mx-1 text-base font-bold select-none align-middle">
                              ۝<span className="text-[11px] font-mono -mr-0.5">{toEasternArabic(a.ayah)}</span>
                            </span>{' '}
                          </span>
                        </span>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Page Footer */}
              <div className="mt-6 pt-3 border-t border-amber-400/40 text-center font-bold text-amber-800 dark:text-amber-300 text-xs">
                <span className="inline-block px-3 py-1 rounded-full border border-amber-400/60 bg-amber-50 dark:bg-stone-900/80">
                  {toEasternArabic(currentPageNumber)} • {currentPageNumber}
                </span>
              </div>
            </div>
          </div>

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
              <div className="mb-6 flex items-start justify-between gap-4 border-b border-stone-300 pb-4">
                <div>
                  <p className="text-xs tracking-wider text-stone-400">
                    {current ? `${current.number}. SURE · ${current.revelation_place === 'Mekki' ? 'Mekkî' : 'Medenî'}` : ''}
                  </p>
                  <h2 className="mt-1 font-arabic text-3xl font-bold text-stone-950">{current?.name_ar ?? ''}</h2>
                  <p className="text-sm text-stone-500">{current?.name_tr ?? ''}</p>
                  {currentAyah ? <p className="mt-1 text-xs text-stone-500">Ayet {currentAyah.ayah} · Cüz {currentAyah.juz ?? '—'} · Mushaf sayfası {currentAyah.page ?? '—'} · Hizb {currentAyah.hizb_quarter ? `${Math.ceil(currentAyah.hizb_quarter / 4)} (${((currentAyah.hizb_quarter - 1) % 4) + 1}/4)` : '—'}</p> : null}
                </div>
                <select
                  aria-label="Sure seç"
                  value={currentSurah}
                  onChange={(e) => setCurrentSurah(Number(e.target.value))}
                  className="mt-1 rounded-sm border border-stone-300 bg-stone-50 px-2 py-1 text-sm text-stone-700"
                >
                  {surahs.map((s) => (
                    <option key={s.number} value={s.number}>
                      {s.number}. {s.name_tr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-5 grid grid-cols-2 gap-2 border-b border-stone-300 pb-4 lg:grid-cols-4">
                <label className="text-xs text-stone-600">
                  Ayet numarası
                  <select aria-label="Sure içinde ayete git" value={currentAyah?.ayah ?? ''} onChange={(e) => {
                    const ayah = Number(e.target.value)
                    if (ayah > 0) jumpToMarker({ number: ayah, surah: currentSurah, ayah })
                  }} className="mt-1 w-full rounded-sm border border-stone-300 bg-stone-50 px-2 py-1.5 text-sm">
                    <option value="">Ayet seç</option>
                    {ayahs.map((ayah) => <option key={ayah.ayah} value={ayah.ayah}>{ayah.ayah}</option>)}
                  </select>
                </label>
                <label className="text-xs text-stone-600">
                  Mushaf sayfası
                  <select aria-label="Mushaf sayfasına git" value={currentAyah?.page ?? ''} onChange={(e) => {
                    const marker = pages.find((item) => item.number === Number(e.target.value))
                    if (marker) jumpToMarker(marker)
                  }} className="mt-1 w-full rounded-sm border border-stone-300 bg-stone-50 px-2 py-1.5 text-sm">
                    <option value="">Sayfa seç</option>
                    {pages.map((marker) => <option key={marker.number} value={marker.number}>{marker.number} · {marker.surah}:{marker.ayah}</option>)}
                  </select>
                </label>
                <label className="text-xs text-stone-600">
                  Cüz
                  <select aria-label="Cüze git" value={currentAyah?.juz ?? ''} onChange={(e) => {
                    const marker = juzs.find((item) => item.number === Number(e.target.value))
                    if (marker) jumpToMarker(marker)
                  }} className="mt-1 w-full rounded-sm border border-stone-300 bg-stone-50 px-2 py-1.5 text-sm">
                    <option value="">Cüz seç</option>
                    {juzs.map((marker) => <option key={marker.number} value={marker.number}>{marker.number}. cüz · {marker.surah}:{marker.ayah}</option>)}
                  </select>
                </label>
                <label className="text-xs text-stone-600">
                  Hizb çeyreği
                  <select aria-label="Hizb çeyreğine git" value={currentAyah?.hizb_quarter ?? ''} onChange={(e) => {
                    const marker = hizbs.find((item) => item.number === Number(e.target.value))
                    if (marker) jumpToMarker(marker)
                  }} className="mt-1 w-full rounded-sm border border-stone-300 bg-stone-50 px-2 py-1.5 text-sm">
                    <option value="">Hizb seç</option>
                    {hizbs.map((marker) => <option key={marker.number} value={marker.number}>Hizb {Math.ceil(marker.number / 4)} · {((marker.number - 1) % 4) + 1}/4 · {marker.surah}:{marker.ayah}</option>)}
                  </select>
                </label>
                {pages.length === 0 ? <p className="sm:col-span-3 text-xs text-amber-800">Sayfa ve cüz dizini henüz içe aktarılmamış.</p> : null}
              </div>

              <div className="mb-6 flex items-center justify-between text-xs tracking-wide text-stone-500">
                <button
                  type="button"
                  disabled={!canGoPrev}
                  onClick={() => setCurrentSurah((s) => s - 1)}
                  className="uppercase transition-colors hover:text-rubric-700 disabled:pointer-events-none disabled:opacity-30"
                >
                  Önceki sure
                </button>
                <button
                  type="button"
                  disabled={!canGoNext}
                  onClick={() => setCurrentSurah((s) => s + 1)}
                  className="uppercase transition-colors hover:text-rubric-700 disabled:pointer-events-none disabled:opacity-30"
                >
                  Sonraki sure
                </button>
              </div>

              <div className={showSplitStudio ? 'grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_410px] gap-6 items-start' : ''}>
              <div>
              <ul
                dir="rtl"
                className="space-y-4 text-right font-arabic leading-[2.15]"
                style={{ fontSize: 'var(--arabic-ayat)' }}
              >
                {ayahs.map((a) => {
                  const isCurrentPlaying = playingAyah === a.ayah
                  const isSelectedAyah = selected?.surah === a.surah && selected.ayah === a.ayah

                  return (
                    <li key={a.ayah}>
                      <div
                        ref={(el) => {
                          if (el) ayahRefs.current.set(a.ayah, el)
                          else ayahRefs.current.delete(a.ayah)
                        }}
                        onClick={() => {
                          onAyahSelect(a.surah, a.ayah)
                          window.api.setReadingProgress(a.surah, a.ayah)
                        }}
                        className={`group cursor-pointer rounded-sm px-4 py-3 font-bold text-stone-950 transition-all ${
                          isCurrentPlaying
                            ? 'ring-2 ring-gold-500 bg-amber-50/80 shadow-md border border-amber-300'
                            : isSelectedAyah
                            ? 'bg-mushaf-200 border-l-4 border-rubric-700'
                            : 'hover:bg-mushaf-100'
                        }`}
                      >
                        {tokenizeAyahWords(a.text_uthmani, a.surah, a.ayah).map((tok, i) => {
                          if (tok.position === null) {
                            return (
                              <span key={i} className="text-amber-700/80 dark:text-amber-400/80 mx-0.5 select-none">
                                {tok.text}{' '}
                              </span>
                            )
                          }
                          const wordPos = tok.position
                          return (
                            <span
                              key={i}
                              onClick={(e) => {
                                e.stopPropagation()
                                onAyahSelect(a.surah, a.ayah)
                                window.api.setReadingProgress(a.surah, a.ayah)
                                clickWord(tok.targetSurah, tok.targetAyah, wordPos)
                              }}
                              className="rounded-sm hover:bg-gold-600/20"
                            >
                              {renderTajweedText(tok.text, tajweedEnabled)}{' '}
                            </span>
                          )
                        })}
                        <span
                          aria-hidden="true"
                          className={`mx-1 inline-flex h-[1.4em] w-[1.4em] items-center justify-center rounded-full border-2 align-middle text-[0.5em] font-bold ${
                            isCurrentPlaying ? 'border-amber-700 bg-amber-200 text-amber-900' : 'border-gold-600 text-gold-700'
                          }`}
                        >
                          {a.ayah}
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

                        {/* Inline Turkish Meal (Diyanet) */}
                        {showTranslation && a.translation_tr ? (
                          <div className="mt-2 text-left font-sans text-sm font-normal text-stone-700 dark:text-stone-300 leading-relaxed" dir="ltr">
                            {a.translation_tr}
                          </div>
                        ) : null}

                        {/* Peaceful Contextual Action Bar: Gentle & Non-intrusive */}
                        <div
                          className={`mt-2.5 pt-2 border-t border-stone-200/40 dark:border-stone-700/40 flex flex-wrap items-center justify-between gap-2 transition-opacity duration-200 ${
                            isSelectedAyah || isCurrentPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                          }`}
                          dir="ltr"
                        >
                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-sans">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                playAyah(a.ayah)
                              }}
                              className={`inline-flex h-7 items-center justify-center rounded-lg px-2.5 text-[11px] font-semibold border transition ${
                                isCurrentPlaying && isPlaying
                                  ? 'border-amber-500 bg-amber-100 text-amber-900 font-bold'
                                  : 'border-stone-300 bg-white hover:bg-stone-50 text-stone-800'
                              }`}
                              title="Bu ayeti dinle"
                            >
                              {isCurrentPlaying && isPlaying ? 'Çalıyor' : 'Dinle'}
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setComparingAyah((cur) => (cur === a.ayah ? null : a.ayah))
                              }}
                              className={`inline-flex h-7 items-center justify-center rounded-lg px-2.5 text-[11px] font-semibold border transition ${
                                comparingAyah === a.ayah
                                  ? 'border-gold-600 bg-gold-100 text-gold-950 font-bold'
                                  : 'border-stone-300 bg-white hover:bg-stone-50 text-stone-800'
                              }`}
                              title="4 farklı meali kıyasla"
                            >
                              {comparingAyah === a.ayah ? 'Mealleri Kapat' : 'Çoklu Meal'}
                            </button>

                            {onGoToTafsir && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onGoToTafsir(a.surah, a.ayah)
                                }}
                                className="inline-flex h-7 items-center justify-center rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-2.5 text-[11px] font-semibold text-rubric-800 transition"
                                title="Bu ayetin tefsirini aç"
                              >
                                Tefsir
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                void copyAyahToClipboard(a)
                              }}
                              className="inline-flex h-7 items-center justify-center rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-2.5 text-[11px] font-semibold text-stone-800 transition"
                              title="Metni kopyala"
                            >
                              {copiedAyah === a.ayah ? 'Kopyalandı' : 'Kopyala'}
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5 text-xs font-sans">
                            {surahAsbabAyahs.has(a.ayah) && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onAyahSelect(a.surah, a.ayah)
                                  window.api.setReadingProgress(a.surah, a.ayah)
                                  if (window.api.getAsbabAlNuzul) {
                                    window.api.getAsbabAlNuzul(a.surah, a.ayah).then(setAsbabList).catch(() => setAsbabList([]))
                                  }
                                  setExpandedAsbabAyah((prev) => (prev === a.ayah ? null : a.ayah))
                                }}
                                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold border transition ${
                                  expandedAsbabAyah === a.ayah
                                    ? 'bg-amber-200 text-amber-950 border-amber-400 font-bold'
                                    : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200/60'
                                }`}
                                title="İniş sebebi mevcuttur"
                              >
                                <span>{expandedAsbabAyah === a.ayah ? 'İniş Sebebi Kapat' : 'İniş Sebebi'}</span>
                              </button>
                            )}

                            {surahHadithAyahs.has(a.ayah) && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onAyahSelect(a.surah, a.ayah)
                                  window.api.setReadingProgress(a.surah, a.ayah)
                                  if (window.api.getHadithsForAyah) {
                                    window.api.getHadithsForAyah(a.surah, a.ayah).then(setAyahHadithLinks).catch(() => setAyahHadithLinks([]))
                                  }
                                  setExpandedHadithAyah((prev) => (prev === a.ayah ? null : a.ayah))
                                }}
                                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold border transition ${
                                  expandedHadithAyah === a.ayah
                                    ? 'bg-emerald-200 text-emerald-950 border-emerald-400 font-bold'
                                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-200/60'
                                }`}
                                title="İlgili hadis-i şerifler mevcuttur"
                              >
                                <span>{expandedHadithAyah === a.ayah ? 'Hadisleri Kapat' : 'İlgili Hadis'}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Çoklu Meal Karşılaştırma Çekmecesi */}
                      {comparingAyah === a.ayah ? (
                        <div className="my-3">
                          <MealCompareDrawer
                            surah={a.surah}
                            ayah={a.ayah}
                            surahName={current?.name_tr}
                            ayahText={a.text_uthmani}
                            onClose={() => setComparingAyah(null)}
                          />
                        </div>
                      ) : null}

                      {/* Word Morphology Drawer */}
                      {activeWord && activeWord.surah === a.surah && activeWord.ayah === a.ayah ? (
                        <div className="mb-2 rounded-sm border border-gold-600/40 bg-mushaf-100 px-3 py-2">
                          <WordInfoPanel
                            key={`${activeWord.surah}:${activeWord.ayah}:${activeWord.position}`}
                            word={activeWord}
                            onSearchRoot={onSearchRoot}
                          />
                        </div>
                      ) : null}

                      {/* Esbâb-ı Nüzûl (İniş Sebebi) Display */}
                      {(isSelectedAyah || expandedAsbabAyah === a.ayah) && asbabList.length > 0 ? (
                        <div className="my-4 rounded-xl border border-amber-300/80 bg-stone-50/95 dark:bg-stone-900/80 p-5 shadow-sm text-left font-sans" dir="ltr">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/70 dark:border-stone-700 pb-2.5 mb-3">
                            <span className="flex items-center gap-2 font-bold text-base text-rubric-700 dark:text-rubric-400">
                              <span>Esbâb-ı Nüzûl (Âyetin İniş Sebebi)</span>
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="whitespace-nowrap text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300/60 dark:border-amber-800">
                                Kaynak: {asbabList[0].source}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setQuranView('asbab')
                                }}
                                className="whitespace-nowrap rounded bg-amber-100 hover:bg-amber-200 text-amber-900 px-2.5 py-0.5 text-xs font-medium border border-amber-300/60 transition"
                                title="İniş sebepleri ansiklopedisini aç"
                              >
                                Ansiklopedide Aç →
                              </button>
                            </div>
                          </div>
                          {asbabList[0].text_ar ? (
                            <div
                              dir="rtl"
                              lang="ar"
                              className="font-arabic text-xl text-right leading-[2.2] text-stone-900 dark:text-stone-100 mb-3 p-3 rounded-lg bg-mushaf-50/80 dark:bg-stone-950/40 border border-stone-200/60 dark:border-stone-800"
                            >
                              {asbabList[0].text_ar}
                            </div>
                          ) : null}
                          <div className="text-sm sm:text-base leading-relaxed text-stone-800 dark:text-stone-200 font-sans">
                            {asbabList[0].text_tr}
                          </div>
                        </div>
                      ) : null}

                      {/* İlgili Hadis-i Şerifler (Ayet ↔ Hadis Çapraz Bağlantısı) */}
                      {(isSelectedAyah || expandedHadithAyah === a.ayah) && ayahHadithLinks.length > 0 ? (
                        <div className="my-3 rounded-sm border border-emerald-300 bg-emerald-50/70 p-4 text-xs text-emerald-950 text-left font-sans shadow-sm" dir="ltr">
                          <div className="flex items-center justify-between border-b border-emerald-200 pb-2 mb-2">
                            <span className="font-bold text-emerald-900 text-sm">Bu Âyet ile İlgili Hadis-i Şerifler ({ayahHadithLinks.length})</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setQuranView('cross_links')
                              }}
                              className="rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-900 px-2 py-0.5 text-xs font-medium border border-emerald-300 transition"
                              title="Tüm bağlantıları matris tablosunda aç"
                            >
                              Matriste İncele →
                            </button>
                          </div>
                          <div className="space-y-2">
                            {ayahHadithLinks.map((l) => (
                              <div key={l.id} className="rounded border border-emerald-200 bg-white p-3 shadow-2xs">
                                <div className="flex items-center justify-between mb-1 font-bold text-emerald-900">
                                  <span>{l.book_title} · Hadis {l.hadith_number}</span>
                                  <div className="flex items-center gap-2">
                                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] uppercase font-semibold text-emerald-800">
                                      {l.relationship_type === 'tefsir' ? 'Tefsir' : l.relationship_type === 'hukum' ? 'Ahkâm' : l.relationship_type === 'fazilet' ? 'Fazilet' : 'Nüzul'}
                                    </span>
                                    {onGoToHadith && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          onGoToHadith(l.book_id, l.hadith_number)
                                        }}
                                        className="rounded bg-emerald-700 hover:bg-emerald-800 px-2 py-0.5 text-[10px] font-bold text-white transition shadow-2xs"
                                        title="Bu hadisi Hadis ekranında aç"
                                      >
                                        Hadise Git →
                                      </button>
                                    )}
                                  </div>
                                </div>
                                {l.hadith_text_tr ? (
                                  <p className="text-stone-800 text-xs leading-relaxed mb-1">{l.hadith_text_tr}</p>
                                ) : null}
                                {l.note_tr ? (
                                  <p className="text-[11px] text-stone-600 italic"><strong>İrtibat:</strong> {l.note_tr}</p>
                                ) : null}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {/* Notes and Bookmark */}
                      {isSelectedAyah ? (
                        <NotesBookmark
                          targetType="ayah"
                          targetId={`${a.surah}:${a.ayah}`}
                          snippet={{
                            arabicText: a.text_uthmani,
                            turkishText: a.translation_tr ?? undefined,
                            sourceTitle: `${current?.name_tr ?? 'Sûre'} ${a.surah}:${a.ayah}`
                          }}
                        />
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
              {showSplitStudio && (
                <QuranStudyPanel
                  surah={currentSurah}
                  ayah={currentAyah?.ayah ?? 1}
                  surahName={current?.name_tr}
                  ayahText={currentAyah?.text_uthmani}
                  ayahTranslation={currentAyah?.translation_tr}
                  activeWord={activeWord}
                  onSearchRoot={onSearchRoot}
                  onOpenFullTafsir={onGoToTafsir}
                  onClose={() => setStudyPanelOpen(false)}
                />
              )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
