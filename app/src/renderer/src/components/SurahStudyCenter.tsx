import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  AsbabAlNuzulEntry,
  Ayah,
  RootOccurrence,
  Surah,
  SurahBookMention,
  SurahHadithBundle,
  SurahLexiconBundle,
  TafsirEntry
} from '../../../main/db/queries'
import {
  cleanTafsirText,
  computeNoveltyParagraphs,
  computeSurahLetterStats,
  computeTodayTargetRange,
  createDefaultCamp,
  formatMorphologyTr,
  parseSurahCamps,
  SURAH_CAMPS_SETTING_KEY,
  TAFSIR_LADDER_WINDOWS,
  type CampPlanDays,
  type SurahCampRecord,
  type SurahCampsStore,
  type TafsirTwinPair
} from '../utils/surahStudyEngine'
import { createSrsCard, parseSrsDeck, SRS_SETTING_KEY, type SrsWordCard } from '../utils/srsEngine'
import { buildSurahMarkdownReport, downloadTextFile, printSurahReportPdf } from '../utils/surahExport'
import { recordStudyActivity } from '../utils/studyStats'
import { getSurahThemeMap } from '../utils/surahThemes'
import { SurahHifzPlayer } from './SurahHifzPlayer'
import { SurahSrsReview } from './SurahSrsReview'
import {
  findSeriesVideosForAyah,
  formatTimestamp,
  loadSurahExtraLectures,
  loadSurahLectureIndex,
  loadSurahLectures,
  type SurahLectureIndexMap,
  type SurahScholarLecture
} from '../data/surahLectures'

interface SurahStudyCenterProps {
  initialSurah?: number | null
  onOpenQuranAyah?: (surah: number, ayah: number) => void
  onOpenHadith?: (bookId: string, hadithNumber: number) => void
  onOpenBook?: (bookId: string, sectionId?: number) => void
  onOpenFullTafsir?: (surah: number, ayah: number) => void
  onSummarize?: (prompt: string) => void
}

type StudyTab = 'ayetler' | 'hadisler' | 'kelimeler' | 'tefsir' | 'dersler'

export function SurahStudyCenter({
  initialSurah,
  onOpenQuranAyah,
  onOpenHadith,
  onOpenBook,
  onOpenFullTafsir,
  onSummarize
}: SurahStudyCenterProps): React.JSX.Element {
  const [surahs, setSurahs] = useState<Surah[]>([])
  const [campsStore, setCampsStore] = useState<SurahCampsStore>({ activeSurah: null, camps: {} })
  const [srsDeck, setSrsDeck] = useState<SrsWordCard[]>([])
  const [selectedSurahNum, setSelectedSurahNum] = useState<number | null>(initialSurah ?? null)
  const [pickerSearch, setPickerSearch] = useState('')
  const [pickerFilter, setPickerFilter] = useState<'all' | 'has_lecture' | 'no_lecture'>('all')
  const [crossRootModal, setCrossRootModal] = useState<{ root: string; loading: boolean; hits: RootOccurrence[] } | null>(null)

  // Active surah loaded data
  const [activeTab, setActiveTab] = useState<StudyTab>('ayetler')
  const [ayahs, setAyahs] = useState<Ayah[]>([])
  const [asbabList, setAsbabList] = useState<AsbabAlNuzulEntry[]>([])
  const [hadithBundle, setHadithBundle] = useState<SurahHadithBundle | null>(null)
  const [lexiconBundle, setLexiconBundle] = useState<SurahLexiconBundle | null>(null)
  const [bookMentions, setBookMentions] = useState<SurahBookMention[]>([])
  const [loadingSurah, setLoadingSurah] = useState(false)

  // Tab-specific controls
  const [onlyTodayTarget, setOnlyTodayTarget] = useState(false)
  const [activeThemeRange, setActiveThemeRange] = useState<{ from: number; to: number } | null>(null)
  const [showWeakHadiths, setShowWeakHadiths] = useState(false)
  const [wordSearch, setWordSearch] = useState('')
  const [grammarAyah, setGrammarAyah] = useState(1)
  const [tafsirAyah, setTafsirAyah] = useState(1)
  const [tafsirEntries, setTafsirEntries] = useState<TafsirEntry[]>([])
  const [loadingTafsir, setLoadingTafsir] = useState(false)
  const [hideTafsirRepeats, setHideTafsirRepeats] = useState(true)
  const [tafsirViewMode, setTafsirViewMode] = useState<'ladder' | 'all38'>('ladder')
  const [selectedSourceByWindow, setSelectedSourceByWindow] = useState<Record<string, string>>({})
  const [langPrefByPair, setLangPrefByPair] = useState<Record<string, 'tr' | 'ar' | 'alt'>>({})
  const [bookCatFilter, setBookCatFilter] = useState<string>('Tümü')
  const [allLectures, setAllLectures] = useState<SurahScholarLecture[]>([])
  const [extraSurahLectures, setExtraSurahLectures] = useState<SurahScholarLecture[]>([])
  const [lectureIndex, setLectureIndex] = useState<SurahLectureIndexMap>({})
  const [seriesQuery, setSeriesQuery] = useState('')
  const [seriesListOpen, setSeriesListOpen] = useState(false)
  const [onlyWrittenSeries, setOnlyWrittenSeries] = useState(true)
  const [selectedLectureId, setSelectedLectureId] = useState<string | null>(null)
  const [expandedStories, setExpandedStories] = useState<Record<string, boolean>>({})
  const lectureReaderRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let alive = true
    void loadSurahLectures().then((items) => {
      if (alive) setAllLectures(items)
    })
    void loadSurahLectureIndex().then((idx) => {
      if (alive) setLectureIndex(idx)
    })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    setSelectedLectureId(null)
    setExpandedStories({})
    setSeriesQuery('')
    setSeriesListOpen(false)
    setOnlyWrittenSeries(true)
    setExtraSurahLectures([])
    if (!selectedSurahNum) return
    let alive = true
    void loadSurahExtraLectures(selectedSurahNum).then((extra) => {
      if (alive && extra.length > 0) setExtraSurahLectures(extra)
    })
    return () => {
      alive = false
    }
  }, [selectedSurahNum])

  const lectureCountBySurah = useMemo(() => {
    const map = new Map<number, number>()
    for (const lec of allLectures) {
      map.set(lec.surah, (map.get(lec.surah) ?? 0) + 1)
    }
    for (const [surahKey, vids] of Object.entries(lectureIndex)) {
      const sNum = Number(surahKey)
      if (sNum > 0 && vids.length > 0) {
        map.set(sNum, Math.max(map.get(sNum) ?? 0, vids.length))
      }
    }
    return map
  }, [allLectures, lectureIndex])

  const surahLectures = useMemo(() => {
    if (!selectedSurahNum) return []
    const base = allLectures.filter((l) => l.surah === selectedSurahNum)
    if (extraSurahLectures.length === 0) return base
    const byVideo = new Map<string, SurahScholarLecture>()
    for (const lec of base) byVideo.set(lec.videoId, lec)
    for (const lec of extraSurahLectures) byVideo.set(lec.videoId, lec)
    return Array.from(byVideo.values()).sort((a, b) => (a.lessonNo ?? 9999) - (b.lessonNo ?? 9999))
  }, [allLectures, extraSurahLectures, selectedSurahNum])

  const writtenLectureByVideoId = useMemo(() => {
    const map = new Map<string, SurahScholarLecture>()
    for (const lec of surahLectures) map.set(lec.videoId, lec)
    return map
  }, [surahLectures])
  const surahSeriesVideos = useMemo(
    () => (selectedSurahNum ? lectureIndex[String(selectedSurahNum)] ?? [] : []),
    [lectureIndex, selectedSurahNum]
  )
  const filteredSeriesVideos = useMemo(() => {
    const q = seriesQuery.trim().toLowerCase()
    const baseList =
      onlyWrittenSeries && writtenLectureByVideoId.size > 0
        ? surahSeriesVideos.filter((v) => writtenLectureByVideoId.has(v.videoId))
        : surahSeriesVideos
    if (!q) return baseList
    const num = Number(q)
    return baseList.filter((v) => {
      if (Number.isFinite(num) && num > 0 && v.ayahStart !== null && v.ayahEnd !== null) {
        if (num >= v.ayahStart && num <= v.ayahEnd) return true
      }
      return (
        v.title.toLowerCase().includes(q) ||
        v.ayahRange.toLowerCase().includes(q) ||
        String(v.lessonNo) === q
      )
    })
  }, [surahSeriesVideos, seriesQuery, onlyWrittenSeries, writtenLectureByVideoId])
  const activeLecture = useMemo(
    () => surahLectures.find((l) => l.id === selectedLectureId) ?? surahLectures[0] ?? null,
    [surahLectures, selectedLectureId]
  )

  function openWrittenLecture(lectureId: string): void {
    setSelectedLectureId(lectureId)
    setExpandedStories({})
    setSeriesListOpen(false)
    window.setTimeout(() => {
      lectureReaderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }

  // Load 114 surahs + persisted camps + SRS deck once
  useEffect(() => {
    let alive = true
    Promise.all([
      typeof window.api?.listSurahs === 'function' ? window.api.listSurahs().catch(() => []) : Promise.resolve([]),
      typeof window.api?.getSetting === 'function'
        ? window.api.getSetting(SURAH_CAMPS_SETTING_KEY).catch(() => null)
        : Promise.resolve(null),
      typeof window.api?.getSetting === 'function'
        ? window.api.getSetting(SRS_SETTING_KEY).catch(() => null)
        : Promise.resolve(null)
    ]).then(([sList, rawCamps, rawSrs]) => {
      if (!alive) return
      setSurahs(sList)
      setCampsStore(parseSurahCamps(rawCamps))
      setSrsDeck(parseSrsDeck(rawSrs))
    })
    return () => {
      alive = false
    }
  }, [initialSurah])

  function persistSrsDeck(next: SrsWordCard[]): void {
    setSrsDeck(next)
    if (typeof window.api?.setSetting === 'function') {
      void window.api.setSetting(SRS_SETTING_KEY, JSON.stringify(next))
    }
  }

  function addWordToSrs(wordAr: string, root: string, meaningTr: string, ayah: number): void {
    if (!selectedSurahNum || !selectedSurah) return
    const id = `${selectedSurahNum}:${root}`
    if (srsDeck.some((c) => c.id === id)) return
    const card = createSrsCard({
      surah: selectedSurahNum,
      surahName: selectedSurah.name_tr,
      wordAr,
      root,
      meaningTr: meaningTr || '—',
      ayah
    })
    persistSrsDeck([...srsDeck, card])
  }

  async function inspectCrossSurahRoot(root: string): Promise<void> {
    if (typeof window.api?.searchByRoot !== 'function') return
    setCrossRootModal({ root, loading: true, hits: [] })
    try {
      const hits = await window.api.searchByRoot(root)
      setCrossRootModal({ root, loading: false, hits: hits.slice(0, 60) })
    } catch {
      setCrossRootModal({ root, loading: false, hits: [] })
    }
  }

  function persistStore(next: SurahCampsStore): void {
    setCampsStore(next)
    if (typeof window.api?.setSetting === 'function') {
      void window.api.setSetting(SURAH_CAMPS_SETTING_KEY, JSON.stringify(next))
    }
  }

  function updateCamp(surahNum: number, updater: (cur: SurahCampRecord) => SurahCampRecord): void {
    const key = String(surahNum)
    const cur = campsStore.camps[key] ?? createDefaultCamp(surahNum, 30)
    const updated = updater(cur)
    persistStore({
      ...campsStore,
      camps: { ...campsStore.camps, [key]: updated }
    })
  }

  function setActiveCampSurah(surahNum: number, planDays?: CampPlanDays): void {
    const key = String(surahNum)
    const cur = campsStore.camps[key] ?? createDefaultCamp(surahNum, planDays ?? 30)
    const nextCamp: SurahCampRecord = planDays !== undefined ? { ...cur, planDays } : cur
    persistStore({
      activeSurah: surahNum,
      camps: { ...campsStore.camps, [key]: nextCamp }
    })
  }

  // Load full surah bundle whenever selectedSurahNum changes
  useEffect(() => {
    if (!selectedSurahNum) return
    let alive = true
    setLoadingSurah(true)
    setGrammarAyah(1)
    setTafsirAyah(1)
    setOnlyTodayTarget(false)
    setShowWeakHadiths(false)
    setBookCatFilter('Tümü')

    Promise.all([
      typeof window.api?.getAyahs === 'function' ? window.api.getAyahs(selectedSurahNum).catch(() => []) : Promise.resolve([]),
      typeof window.api?.listAllAsbabAlNuzul === 'function'
        ? window.api.listAllAsbabAlNuzul(selectedSurahNum).catch(() => [])
        : Promise.resolve([]),
      typeof window.api?.getSurahHadiths === 'function'
        ? window.api.getSurahHadiths(selectedSurahNum).catch(() => null)
        : Promise.resolve(null),
      typeof window.api?.getSurahLexiconAndGrammar === 'function'
        ? window.api.getSurahLexiconAndGrammar(selectedSurahNum).catch(() => null)
        : Promise.resolve(null),
      typeof window.api?.getSurahBookMentions === 'function'
        ? window.api.getSurahBookMentions(selectedSurahNum).catch(() => [])
        : Promise.resolve([])
    ]).then(([aList, asb, hBundle, lBundle, bMentions]) => {
      if (!alive) return
      setAyahs(aList)
      setAsbabList(asb)
      setHadithBundle(hBundle)
      setLexiconBundle(lBundle)
      setBookMentions(bMentions)
      setLoadingSurah(false)
    })

    return () => {
      alive = false
    }
  }, [selectedSurahNum])

  // Load tafsirs for the active ayah when Tafsir tab is opened
  useEffect(() => {
    if (!selectedSurahNum || activeTab !== 'tefsir') return
    if (typeof window.api?.getTafsirsForAyah !== 'function') return
    let alive = true
    setLoadingTafsir(true)
    window.api
      .getTafsirsForAyah(selectedSurahNum, tafsirAyah)
      .then((list) => {
        if (alive) setTafsirEntries(list)
      })
      .catch(() => {
        if (alive) setTafsirEntries([])
      })
      .finally(() => {
        if (alive) setLoadingTafsir(false)
      })
    return () => {
      alive = false
    }
  }, [selectedSurahNum, tafsirAyah, activeTab])

  const selectedSurah = useMemo(
    () => surahs.find((s) => s.number === selectedSurahNum) ?? null,
    [surahs, selectedSurahNum]
  )

  const currentCamp: SurahCampRecord | null = selectedSurahNum
    ? campsStore.camps[String(selectedSurahNum)] ?? createDefaultCamp(selectedSurahNum, 30)
    : null

  const todayTarget = useMemo(
    () => (currentCamp && selectedSurah ? computeTodayTargetRange(currentCamp, selectedSurah.ayah_count) : null),
    [currentCamp, selectedSurah]
  )

  const letterStats = useMemo(() => computeSurahLetterStats(ayahs), [ayahs])

  const tafsirsById = useMemo(() => {
    const map = new Map<string, TafsirEntry>()
    for (const t of tafsirEntries) {
      if (t.text && t.text.trim().length > 0) map.set(t.source_id, t)
    }
    return map
  }, [tafsirEntries])

  // Resolve the active entry for each of the 5 Tafsir Ladder windows
  const resolvedWindows = useMemo(() => {
    return TAFSIR_LADDER_WINDOWS.map((win) => {
      const availablePairs = win.sources.filter(
        (pair) =>
          (pair.trId && tafsirsById.has(pair.trId)) ||
          (pair.arId && tafsirsById.has(pair.arId)) ||
          (pair.altTrId && tafsirsById.has(pair.altTrId))
      )
      const chosenPairKey = selectedSourceByWindow[win.id]
      const activePair: TafsirTwinPair | null =
        availablePairs.find((p) => p.key === chosenPairKey) ?? availablePairs[0] ?? null

      let activeEntry: TafsirEntry | null = null
      let activeLang: 'tr' | 'ar' | 'alt' = 'tr'
      if (activePair) {
        const pref = langPrefByPair[activePair.key]
        const hasTr = Boolean(activePair.trId && tafsirsById.has(activePair.trId))
        const hasAr = Boolean(activePair.arId && tafsirsById.has(activePair.arId))
        const hasAlt = Boolean(activePair.altTrId && tafsirsById.has(activePair.altTrId))

        if (pref === 'ar' && hasAr && activePair.arId) {
          activeEntry = tafsirsById.get(activePair.arId) ?? null
          activeLang = 'ar'
        } else if (pref === 'alt' && hasAlt && activePair.altTrId) {
          activeEntry = tafsirsById.get(activePair.altTrId) ?? null
          activeLang = 'alt'
        } else if (hasTr && activePair.trId) {
          activeEntry = tafsirsById.get(activePair.trId) ?? null
          activeLang = 'tr'
        } else if (hasAlt && activePair.altTrId) {
          activeEntry = tafsirsById.get(activePair.altTrId) ?? null
          activeLang = 'alt'
        } else if (hasAr && activePair.arId) {
          activeEntry = tafsirsById.get(activePair.arId) ?? null
          activeLang = 'ar'
        }
      }

      return { win, availablePairs, activePair, activeEntry, activeLang }
    })
  }, [tafsirsById, selectedSourceByWindow, langPrefByPair])

  // Compute paragraph-level novelty diff across the 5 ladder windows
  const noveltyBySourceId = useMemo(() => {
    const ordered = resolvedWindows
      .filter((rw) => rw.activeEntry && rw.activePair)
      .map((rw) => ({ label: rw.activePair!.label, entry: rw.activeEntry! }))
    return computeNoveltyParagraphs(ordered, 0.38)
  }, [resolvedWindows])

  const grammarWordsForAyah = useMemo(
    () => (lexiconBundle?.ayah_words ?? []).filter((w) => w.ayah === grammarAyah),
    [lexiconBundle, grammarAyah]
  )

  const bookCategories = useMemo(() => {
    const cats = Array.from(new Set(bookMentions.map((b) => b.category)))
    return ['Tümü', ...cats]
  }, [bookMentions])

  const filteredBookMentions = useMemo(
    () => (bookCatFilter === 'Tümü' ? bookMentions : bookMentions.filter((b) => b.category === bookCatFilter)),
    [bookMentions, bookCatFilter]
  )

  // ============================================================================
  // VIEW 1: "SÛRENİ BUL" PICKER LANDING
  // ============================================================================

  if (!selectedSurahNum) {
    const activeCampSurahObj = campsStore.activeSurah
      ? surahs.find((s) => s.number === campsStore.activeSurah) ?? null
      : null
    const activeCampRec = campsStore.activeSurah ? campsStore.camps[String(campsStore.activeSurah)] : null
    const activeCampTarget =
      activeCampRec && activeCampSurahObj ? computeTodayTargetRange(activeCampRec, activeCampSurahObj.ayah_count) : null
    const activeCampPct =
      activeCampRec && activeCampSurahObj && activeCampSurahObj.ayah_count > 0
        ? Math.min(100, Math.round((activeCampRec.completedAyahs.length / activeCampSurahObj.ayah_count) * 100))
        : 0

    const filteredSurahs = surahs.filter((s) => {
      if (pickerFilter === 'has_lecture' && !lectureCountBySurah.has(s.number)) return false
      if (pickerFilter === 'no_lecture' && lectureCountBySurah.has(s.number)) return false
      if (!pickerSearch.trim()) return true
      const q = pickerSearch.trim().toLocaleLowerCase('tr-TR')
      return (
        String(s.number) === q ||
        s.name_tr.toLocaleLowerCase('tr-TR').includes(q) ||
        s.name_ar.includes(pickerSearch.trim())
      )
    })

    return (
      <div className="mx-auto max-w-6xl space-y-6 pb-16">
        <header className="border-b border-stone-200 pb-4">
          <span className="obsidian-pill obsidian-pill--emerald">Derin Sûre Çalışma Merkezi</span>
          <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-stone-900">Sûreni Bul ve İnceden İnceye Çalış</h1>
          <p className="mt-1.5 max-w-3xl text-xs sm:text-sm leading-relaxed text-stone-600">
            Bir sûre seç; o sûreyle ilgili tekrarsız ve sahîh hadisleri, nadir/zor kelimelerin bağlamsal anlamlarını, kelime kelime sarf-nahiv ve harf analizini, 5 ekollü tekrarsız tefsir merdivenini ve klasik kitaplardaki yerini tek bir çalışma masasında haftalarca takip et.
          </p>
        </header>

        {/* Active Surah Camp Hero Card */}
        {activeCampSurahObj && activeCampRec ? (
          <section className="bezel-outer" aria-label="Aktif Sûre Kampı">
            <div className="bezel-inner p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="obsidian-pill">Aktif Sûre Kampın</span>
                  {activeCampTarget ? (
                    <span className="rounded-full bg-rubric-50 border border-rubric-600/30 px-2.5 py-0.5 text-[11px] font-semibold text-rubric-700">
                      Gün {activeCampTarget.dayIndex} / {activeCampRec.planDays} · Bugün {activeCampTarget.fromAyah}–{activeCampTarget.toAyah}. Âyetler
                    </span>
                  ) : (
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-600">
                      Serbest Tempo
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h2 className="font-serif text-xl font-bold text-stone-900">
                    {activeCampSurahObj.number}. {activeCampSurahObj.name_tr} Sûresi
                  </h2>
                  <span dir="rtl" lang="ar" className="font-arabic text-2xl text-gold-600">
                    {activeCampSurahObj.name_ar}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600">
                  <span>
                    Âyetler: <strong>{activeCampRec.completedAyahs.length}/{activeCampSurahObj.ayah_count}</strong> (%{activeCampPct})
                  </span>
                  <span>
                    Hadisler: <strong>{activeCampRec.completedHadiths.length}</strong>
                  </span>
                  <span>
                    Kelimeler: <strong>{activeCampRec.completedWords.length}</strong>
                  </span>
                </div>
                <div className="h-2 w-full max-w-md overflow-hidden rounded-full bg-stone-200">
                  <div className="h-full rounded-full bg-rubric-600 transition-all" style={{ width: `${activeCampPct}%` }} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSurahNum(activeCampSurahObj.number)}
                className="island-cta shrink-0 self-start sm:self-center"
              >
                <span>Çalışmaya Devam Et</span>
                <span className="island-cta__orb" aria-hidden="true">↗</span>
              </button>
            </div>
          </section>
        ) : (
          <div className="home-card p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-stone-600">
              Örnek başlangıç: <strong>Vâkıa Sûresi (56)</strong>, <strong>Yâsîn (36)</strong>, <strong>Mülk (67)</strong> veya <strong>Kehf (18)</strong> ile 1 haftalık ya da 1 aylık derin çalışma kampı başlatabilirsin.
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setPickerFilter('has_lecture')
                }}
                className="rounded-lg border border-amber-500/60 bg-amber-50 dark:bg-amber-950/50 px-3 py-1.5 text-xs font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-100 cursor-pointer"
              >
                ▶ Hoca Dersleri ({lectureCountBySurah.size} Sûre) →
              </button>
              {[
                { num: 56, label: '56. Vâkıa' },
                { num: 36, label: '36. Yâsîn' },
                { num: 67, label: '67. Mülk' },
                { num: 18, label: '18. Kehf' }
              ].map((q) => (
                <button
                  key={q.num}
                  type="button"
                  onClick={() => setSelectedSurahNum(q.num)}
                  className="rounded-lg border border-rubric-600/40 bg-rubric-50 px-3 py-1.5 text-xs font-semibold text-rubric-700 hover:bg-rubric-100 cursor-pointer"
                >
                  {q.label} →
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Due SRS Flashcards Banner on Picker */}
        <SurahSrsReview deck={srsDeck} onUpdateDeck={persistSrsDeck} />

        {/* Search & Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <input
            type="search"
            value={pickerSearch}
            onChange={(e) => setPickerSearch(e.target.value)}
            placeholder="Sûre adı veya numarası ara (örn. Vâkıa, 56, Kehf)…"
            className="w-full sm:max-w-sm rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-sm text-stone-900"
          />
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(
              [
                { id: 'all', label: `Tümü (${surahs.length})` },
                { id: 'has_lecture', label: `▶ Hoca Dersi Var (${lectureCountBySurah.size})` },
                { id: 'no_lecture', label: `Hoca Dersi Yok (${Math.max(0, surahs.length - lectureCountBySurah.size)})` }
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setPickerFilter(f.id)}
                className={`rounded-lg px-3 py-1.5 font-semibold transition cursor-pointer ${
                  pickerFilter === f.id
                    ? 'bg-rubric-700 text-white shadow-2xs'
                    : 'border border-stone-200 bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* 114 Surah Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredSurahs.map((s) => {
            const camp = campsStore.camps[String(s.number)]
            const doneCount = camp?.completedAyahs.length ?? 0
            const pct = s.ayah_count > 0 ? Math.min(100, Math.round((doneCount / s.ayah_count) * 100)) : 0
            const isActiveCamp = campsStore.activeSurah === s.number
            return (
              <button
                key={s.number}
                type="button"
                onClick={() => setSelectedSurahNum(s.number)}
                className={`home-card p-3.5 text-left transition hover:border-rubric-600/60 cursor-pointer ${
                  isActiveCamp ? 'ring-2 ring-rubric-600' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rubric-50 border border-rubric-600/30 text-xs font-bold text-rubric-700">
                      {s.number}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate font-serif text-sm font-bold text-stone-900">{s.name_tr}</p>
                        {lectureCountBySurah.has(s.number) && (
                          <span className="shrink-0 rounded-md bg-emerald-100 dark:bg-emerald-900/50 border border-emerald-300/70 dark:border-emerald-700/60 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
                            ▶ Ders
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-500">
                        {s.revelation_place === 'Mekki' ? 'Mekkî' : 'Medenî'} · {s.ayah_count} âyet
                      </p>
                    </div>
                  </div>
                  <span dir="rtl" lang="ar" className="shrink-0 font-arabic text-xl font-bold text-stone-800">
                    {s.name_ar}
                  </span>
                </div>
                {(doneCount > 0 || isActiveCamp) && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-200">
                      <div className="h-full rounded-full bg-rubric-600" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="shrink-0 text-[10px] font-semibold text-rubric-700">%{pct}</span>
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  // ============================================================================
  // VIEW 2: SELECTED SURAH 6-TAB STUDY WORKSPACE
  // ============================================================================

  const completedAyahSet = new Set(currentCamp?.completedAyahs ?? [])
  const completedHadithSet = new Set(currentCamp?.completedHadiths ?? [])
  const completedWordSet = new Set(currentCamp?.completedWords ?? [])
  const completedWindowSet = new Set(currentCamp?.completedWindows ?? [])

  const surahPct =
    selectedSurah && selectedSurah.ayah_count > 0
      ? Math.min(100, Math.round((completedAyahSet.size / selectedSurah.ayah_count) * 100))
      : 0

  const themeBlocks = selectedSurah
    ? getSurahThemeMap(selectedSurah.number, selectedSurah.ayah_count)
    : []

  const visibleAyahs = ayahs.filter((a) => {
    if (onlyTodayTarget && todayTarget && (a.ayah < todayTarget.fromAyah || a.ayah > todayTarget.toAyah)) {
      return false
    }
    if (activeThemeRange && (a.ayah < activeThemeRange.from || a.ayah > activeThemeRange.to)) {
      return false
    }
    return true
  })

  const filteredRareWords = (lexiconBundle?.rare_words ?? []).filter((w) => {
    if (!wordSearch.trim()) return true
    const q = wordSearch.trim().toLocaleLowerCase('tr-TR')
    return (
      w.word_ar.includes(wordSearch.trim()) ||
      w.root.includes(wordSearch.trim()) ||
      (w.meaning_tr ?? '').toLocaleLowerCase('tr-TR').includes(q)
    )
  })

  function toggleCompletedItem(
    field: 'completedAyahs' | 'completedHadiths' | 'completedWords' | 'completedWindows',
    val: number | string
  ): void {
    if (!selectedSurahNum) return
    const key = String(selectedSurahNum)
    const cur = campsStore.camps[key] ?? createDefaultCamp(selectedSurahNum, 30)
    const list = cur[field] as (number | string)[]
    const exists = list.includes(val)
    updateCamp(selectedSurahNum, (c) => {
      const l = c[field] as (number | string)[]
      return { ...c, [field]: l.includes(val) ? l.filter((x) => x !== val) : [...l, val] }
    })
    if (!exists) {
      const kindMap = {
        completedAyahs: 'ayahs',
        completedHadiths: 'hadiths',
        completedWords: 'words',
        completedWindows: 'tafsirs'
      } as const
      void recordStudyActivity(kindMap[field], 1)
    }
  }

  function handleExportMarkdown(): void {
    if (!selectedSurah || !currentCamp) return
    const md = buildSurahMarkdownReport({
      surah: selectedSurah,
      camp: currentCamp,
      ayahs,
      hadiths: hadithBundle,
      lexicon: lexiconBundle,
      letterStats
    })
    downloadTextFile(`${selectedSurah.number}-${selectedSurah.name_tr.toLowerCase()}-calisma-raporu.md`, md)
  }

  function handleExportPdf(): void {
    if (!selectedSurah || !currentCamp) return
    const md = buildSurahMarkdownReport({
      surah: selectedSurah,
      camp: currentCamp,
      ayahs,
      hadiths: hadithBundle,
      lexicon: lexiconBundle,
      letterStats
    })
    printSurahReportPdf(`${selectedSurah.number}. ${selectedSurah.name_tr} Sûresi Çalışma Raporu`, md)
  }

  function handleAiCompare5Schools(): void {
    if (!onSummarize || !selectedSurah) return
    const currentAyahObj = ayahs[tafsirAyah - 1]
    const excerpts = resolvedWindows
      .filter((rw) => rw.activeEntry && rw.activePair)
      .map((rw) => `### ${rw.win.title} — ${rw.activePair!.label}\n${cleanTafsirText(rw.activeEntry!.text).slice(0, 900)}`)
      .join('\n\n')
    const prompt =
      `${selectedSurah.number}. ${selectedSurah.name_tr} Sûresi ${tafsirAyah}. Âyet (${currentAyahObj?.text_uthmani ?? ''}) için aşağıdaki 5 farklı tefsir ekolünün açıklamalarını karşılaştır:\n\n` +
      `${excerpts}\n\n` +
      `Lütfen cevabında:\n1. Müfessirlerin İTTİFAK ettiği temel manayı 3 maddede özetle.\n2. Müfessirlerin FARKLI GÖRÜŞ bildirdiği kelime veya hükümleri kaynak adıyla tabloda göster.\n3. Belâgat ve amelî ders olarak 1 kısa sonuç çıkar.`
    onSummarize(prompt)
  }

  return (
    <div className="kp-screen-enter mx-auto max-w-7xl space-y-5 pb-16">
      {/* Top Surah Camp Header */}
      <div className="home-card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedSurahNum(null)}
                className="rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-rubric-700 hover:bg-stone-100 cursor-pointer"
              >
                ← Sûreni Bul
              </button>
              <span className="obsidian-pill">
                {selectedSurah?.revelation_place === 'Mekki' ? 'Mekkî' : 'Medenî'} · {selectedSurah?.ayah_count ?? ayahs.length} Âyet
              </span>
              {letterStats.totalWords > 0 && (
                <span className="text-[11px] text-stone-500">
                  {letterStats.totalWords.toLocaleString('tr-TR')} kelime · {letterStats.totalLetters.toLocaleString('tr-TR')} harf
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-baseline gap-3 pt-1">
              <h1 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
                {selectedSurahNum}. {selectedSurah?.name_tr ?? 'Sûre'} Sûresi
              </h1>
              <span dir="rtl" lang="ar" className="font-arabic text-2xl sm:text-3xl font-bold text-gold-600">
                {selectedSurah?.name_ar ?? ''}
              </span>
            </div>
          </div>

          {/* Camp Tempo & Pin Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Çalışma kampı süresi"
              value={currentCamp?.planDays ?? 30}
              onChange={(e) => {
                const days = Number(e.target.value) as CampPlanDays
                setActiveCampSurah(selectedSurahNum, days)
              }}
              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-800"
            >
              <option value={0}>Serbest Tempo</option>
              <option value={7}>7 Günlük Kamp</option>
              <option value={14}>14 Günlük Kamp</option>
              <option value={30}>30 Günlük Kamp</option>
            </select>
            <button
              type="button"
              onClick={() => setActiveCampSurah(selectedSurahNum)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                campsStore.activeSurah === selectedSurahNum
                  ? 'bg-rubric-700 text-white shadow-2xs'
                  : 'border border-rubric-600/50 bg-rubric-50 text-rubric-700 hover:bg-rubric-100'
              }`}
            >
              {campsStore.activeSurah === selectedSurahNum ? 'Aktif Sûrem ✓' : 'Aktif Sûrem Yap'}
            </button>
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
              title="Çalışma raporunu Markdown (.md) olarak indir"
            >
              MD Rapor
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
              title="Çalışma raporunu PDF olarak yazdır"
            >
              PDF
            </button>
          </div>
        </div>

        {/* Progress Bar & Today Target */}
        <div className="space-y-1.5 border-t border-stone-200 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-3 text-stone-600">
              <span>
                Çalışılan Âyet: <strong className="text-stone-900">{completedAyahSet.size}/{selectedSurah?.ayah_count ?? ayahs.length}</strong> (%{surahPct})
              </span>
              <span>
                Hadis: <strong className="text-stone-900">{completedHadithSet.size}</strong>
              </span>
              <span>
                Kelime: <strong className="text-stone-900">{completedWordSet.size}</strong>
              </span>
              <span>
                Tefsir Penceresi: <strong className="text-stone-900">{completedWindowSet.size}/5</strong>
              </span>
            </div>
            {todayTarget && (
              <span className="rounded-full bg-rubric-50 border border-rubric-600/30 px-2.5 py-0.5 text-[11px] font-semibold text-rubric-700">
                Gün {todayTarget.dayIndex}/{currentCamp?.planDays} Hedefi: {todayTarget.fromAyah}–{todayTarget.toAyah}. Âyetler
              </span>
            )}
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
            <div className="h-full rounded-full bg-rubric-600 transition-all" style={{ width: `${surahPct}%` }} />
          </div>
        </div>
      </div>

      {/* 5-Tab Workspace Navigation */}
      <div
        role="tablist"
        aria-label="Sûre çalışma sekmeleri"
        className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 rounded-2xl border border-stone-200 bg-stone-100 p-1.5"
      >
        {(
          [
            { id: 'ayetler', label: `Âyetler (${ayahs.length})` },
            { id: 'hadisler', label: `Sahîh Hadisler (${hadithBundle?.authentic.length ?? 0})` },
            { id: 'kelimeler', label: `Zor Kelimeler (${lexiconBundle?.rare_words.length ?? 0})` },
            { id: 'tefsir', label: 'Tekrarsız Tefsir' },
            {
              id: 'dersler',
              label:
                surahSeriesVideos.length > 0
                  ? `Hoca Dersleri (${surahSeriesVideos.length})`
                  : surahLectures.length > 0
                    ? `Hoca Dersleri (${surahLectures.length})`
                    : 'Hoca Dersleri'
            }
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex min-h-[40px] sm:min-h-0 items-center justify-center rounded-xl px-3 py-1.5 text-center text-xs font-semibold leading-tight transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-rubric-700 text-white shadow-xs'
                : 'text-stone-600 hover:bg-white/70 hover:text-stone-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loadingSurah ? (
        <div className="home-card p-8 text-center text-sm text-stone-500">
          Sûrenin âyetleri, sahîh hadisleri, nadir kelimeleri ve kitap kayıtları hazırlanıyor…
        </div>
      ) : (
        <>
          {/* ================= TAB 1: ÂYETLER & PLAN ================= */}
          {activeTab === 'ayetler' && (
            <div className="space-y-4">
              {selectedSurah && (
                <SurahHifzPlayer
                  surah={selectedSurah.number}
                  surahName={selectedSurah.name_tr}
                  totalAyahs={selectedSurah.ayah_count}
                  defaultFrom={todayTarget?.fromAyah ?? 1}
                  defaultTo={todayTarget?.toAyah ?? Math.min(5, selectedSurah.ayah_count)}
                />
              )}

              {/* Sûre Konu Haritası (Münâsebât & Tematik Akış) */}
              {themeBlocks.length > 0 && (
                <div className="rounded-xl border border-stone-200 bg-white/80 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-rubric-700">
                        Sûre Konu Haritası &amp; Münâsebât Akışı
                      </p>
                      <p className="text-xs text-stone-500">
                        Bir tematik bölüme tıklayarak sadece o âyet dilimine odaklanabilirsin.
                      </p>
                    </div>
                    {activeThemeRange && (
                      <button
                        type="button"
                        onClick={() => setActiveThemeRange(null)}
                        className="rounded-md border border-rubric-600/40 bg-rubric-50 px-2.5 py-1 text-[11px] font-semibold text-rubric-700 hover:bg-rubric-100 cursor-pointer"
                      >
                        Tüm Sûreyi Göster
                      </button>
                    )}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {themeBlocks.map((blk) => {
                      const isSelected =
                        activeThemeRange?.from === blk.from && activeThemeRange?.to === blk.to
                      const totalInBlock = blk.to - blk.from + 1
                      let doneInBlock = 0
                      for (let n = blk.from; n <= blk.to; n++) {
                        if (completedAyahSet.has(n)) doneInBlock++
                      }
                      return (
                        <button
                          key={`${blk.from}-${blk.to}`}
                          type="button"
                          onClick={() =>
                            setActiveThemeRange((cur) =>
                              cur?.from === blk.from && cur?.to === blk.to
                                ? null
                                : { from: blk.from, to: blk.to }
                            )
                          }
                          className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                            isSelected
                              ? 'border-rubric-600 bg-rubric-50/70 shadow-2xs'
                              : 'border-stone-200 bg-stone-50/70 hover:border-rubric-400'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="rounded bg-rubric-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                              Âyet {blk.from}–{blk.to}
                            </span>
                            <span className="text-[10px] font-mono text-stone-500">
                              {doneInBlock}/{totalInBlock} ✓
                            </span>
                          </div>
                          <p className="text-xs font-bold text-stone-900 leading-snug">{blk.title}</p>
                          <p className="mt-0.5 text-[11px] text-stone-600 leading-relaxed line-clamp-2">
                            {blk.summary}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
              {asbabList.length > 0 && (
                <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                    Esbâb-ı Nüzûl ({asbabList.length} kayıt)
                  </p>
                  {asbabList.slice(0, 3).map((asb) => (
                    <p key={asb.id} className="text-xs leading-relaxed text-stone-800">
                      <strong>
                        {asb.ayah_from === asb.ayah_to ? `${asb.ayah_from}. Âyet` : `${asb.ayah_from}–${asb.ayah_to}. Âyetler`} ({asb.source}):
                      </strong>{' '}
                      {asb.text_tr}
                    </p>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-stone-500">
                  Her âyeti inceledikçe <strong>Çalıştım ✓</strong> işaretleyebilir, tek tıkla tekrarsız tefsirine veya kelime gramerine geçebilirsin.
                </p>
                {todayTarget && (
                  <button
                    type="button"
                    onClick={() => setOnlyTodayTarget((v) => !v)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      onlyTodayTarget
                        ? 'border-rubric-600 bg-rubric-700 text-white'
                        : 'border-stone-300 bg-white text-stone-700'
                    }`}
                  >
                    {onlyTodayTarget
                      ? `Bugünün Hedefi (${todayTarget.fromAyah}–${todayTarget.toAyah}) ✓`
                      : `Sadece Bugünün Hedefini Göster (${todayTarget.fromAyah}–${todayTarget.toAyah})`}
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {visibleAyahs.map((a) => {
                  const done = completedAyahSet.has(a.ayah)
                  return (
                    <article
                      key={a.ayah}
                      className={`home-card p-4 space-y-3 transition ${
                        done ? 'border-rubric-600/50 bg-rubric-50/20' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-rubric-50 border border-rubric-600/30 px-2 text-xs font-bold text-rubric-700">
                            {selectedSurahNum}:{a.ayah}
                          </span>
                          {a.page ? <span className="text-[11px] text-stone-500">Sayfa {a.page} · Cüz {a.juz}</span> : null}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setTafsirAyah(a.ayah)
                              setActiveTab('tefsir')
                            }}
                            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-rubric-700 hover:bg-stone-100 cursor-pointer"
                          >
                            Tekrarsız Tefsiri
                          </button>
                          {(() => {
                            const matchedLectures = findSeriesVideosForAyah(surahSeriesVideos, a.ayah)
                            if (matchedLectures.length === 0) return null
                            const firstLec = matchedLectures[0]
                            const written = writtenLectureByVideoId.get(firstLec.videoId)
                            if (written) {
                              return (
                                <button
                                  type="button"
                                  onClick={() => {
                                    openWrittenLecture(written.id)
                                    setActiveTab('dersler')
                                  }}
                                  title={`${written.videoTitle} — Yazılı dersi oku`}
                                  className="rounded-lg border border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 transition cursor-pointer"
                                >
                                  📖 İhsan Hoca ({firstLec.ayahRange})
                                </button>
                              )
                            }
                            return (
                              <a
                                href={`https://www.youtube.com/watch?v=${firstLec.videoId}`}
                                target="_blank"
                                rel="noreferrer"
                                title={firstLec.title}
                                className="rounded-lg border border-amber-400/70 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-[11px] font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100 transition"
                              >
                                ▶ İhsan Hoca ({firstLec.ayahRange}) ↗
                              </a>
                            )
                          })()}
                          {onOpenQuranAyah && (
                            <button
                              type="button"
                              onClick={() => onOpenQuranAyah(selectedSurahNum, a.ayah)}
                              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
                            >
                              Mushaf ↗
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => toggleCompletedItem('completedAyahs', a.ayah)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                              done
                                ? 'bg-rubric-700 text-white'
                                : 'border border-stone-300 bg-stone-50 text-stone-700 hover:bg-stone-100'
                            }`}
                          >
                            {done ? 'Çalıştım ✓' : 'Çalıştım İşaretle'}
                          </button>
                        </div>
                      </div>

                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-right leading-[2.2] text-stone-950"
                        style={{ fontSize: 'var(--arabic-ayat)' }}
                      >
                        {a.text_uthmani}
                      </p>

                      {a.translation_tr && (
                        <p className="text-sm leading-relaxed text-stone-700 border-l-2 border-gold-600/70 pl-3">
                          {a.translation_tr}
                        </p>
                      )}
                    </article>
                  )
                })}
              </div>
            </div>
          )}

          {/* ================= TAB 2: SAHÎH & TEKRARSIZ HADİSLER ================= */}
          {activeTab === 'hadisler' && (
            <div className="space-y-4">
              <div className="home-card p-4 flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <h2 className="text-sm font-bold text-stone-900">
                    Tekrarsız &amp; Sahîh Hadis Derlemesi
                  </h2>
                  <p className="text-xs text-stone-600">
                    Toplam <strong>{hadithBundle?.total_raw ?? 0}</strong> rivayet tarandı;{' '}
                    <strong>{hadithBundle?.deduplicated_count ?? 0}</strong> tekrar eden tarîk birleştirildi.
                    Önce <strong>{hadithBundle?.authentic.length ?? 0}</strong> sahîh/hasen rivayet gösteriliyor.
                  </p>
                </div>
                {(hadithBundle?.weak.length ?? 0) > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowWeakHadiths((v) => !v)}
                    className="rounded-lg border border-amber-400/60 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 cursor-pointer"
                  >
                    {showWeakHadiths
                      ? 'Zayıf / Kayıtsız Rivayetleri Gizle'
                      : `Zayıf / İhtilaflı Rivayetler (${hadithBundle?.weak.length ?? 0})`}
                  </button>
                )}
              </div>

              {(hadithBundle?.authentic.length ?? 0) === 0 ? (
                <div className="home-card p-6 text-center text-sm text-stone-500">
                  Bu sûre adıyla doğrudan eşleşen sahîh/hasen hadis kaydı bulunamadı.
                  {(hadithBundle?.weak.length ?? 0) > 0
                    ? ' Yukarıdaki düğmeden sıhhat uyarılı rivayetleri inceleyebilirsin.'
                    : ''}
                </div>
              ) : (
                <div className="space-y-3">
                  {hadithBundle!.authentic.map((h) => {
                    const hKey = `${h.book_id}:${h.hadith_number}`
                    const done = completedHadithSet.has(hKey)
                    return (
                      <article key={hKey} className={`home-card p-4 space-y-2.5 ${done ? 'border-rubric-600/50' : ''}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-emerald-100 border border-emerald-300 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                              ✓ {h.grade_label}
                            </span>
                            <span className="text-xs font-bold text-stone-900">
                              {h.book_title} · No. {h.hadith_number}
                            </span>
                            {h.ayah_ref !== null && (
                              <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                                {selectedSurahNum}:{h.ayah_ref} bağlantılı
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            {onOpenHadith && (
                              <button
                                type="button"
                                onClick={() => onOpenHadith(h.book_id, h.hadith_number)}
                                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-rubric-700 cursor-pointer"
                              >
                                Hadise Git ↗
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleCompletedItem('completedHadiths', hKey)}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                done ? 'bg-rubric-700 text-white' : 'border border-stone-300 bg-stone-50 text-stone-700'
                              }`}
                            >
                              {done ? 'Çalıştım ✓' : 'Çalıştım'}
                            </button>
                          </div>
                        </div>

                        {h.also_in.length > 0 && (
                          <p className="text-[11px] text-stone-500">
                            <strong>Tekrar birleştirildi:</strong> Ayrıca {h.also_in.slice(0, 4).join(' · ')}
                            {h.also_in.length > 4 ? ` (+${h.also_in.length - 4} kaynak)` : ''} kaynaklarında geçer.
                          </p>
                        )}

                        <p dir="rtl" lang="ar" className="font-arabic text-right leading-[2.15] text-stone-900" style={{ fontSize: 'var(--arabic-prose)' }}>
                          {h.text_ar}
                        </p>

                        {h.text_tr && (
                          <p className="text-sm leading-relaxed text-stone-700 border-l-2 border-gold-600/70 pl-3">
                            {h.text_tr}
                          </p>
                        )}
                      </article>
                    )
                  })}
                </div>
              )}

              {showWeakHadiths && (hadithBundle?.weak.length ?? 0) > 0 && (
                <div className="space-y-3 pt-2 border-t border-stone-200">
                  <div className="rounded-xl border border-amber-400/70 bg-amber-50/70 p-3 text-xs text-amber-950">
                    <strong>İlmî Uyarı:</strong> Aşağıdaki rivayetler kaynaklarda zayıf (<em>Daîf</em>) olarak değerlendirilmiş veya dijital veride sıhhat hükmü belirtilmemiş rivayetlerdir; delil olarak kullanılmadan önce tahkîk edilmelidir.
                  </div>
                  {hadithBundle!.weak.map((h) => {
                    const hKey = `${h.book_id}:${h.hadith_number}`
                    return (
                      <article key={hKey} className="home-card p-4 space-y-2 opacity-90">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-amber-100 border border-amber-300 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                              {h.grade_label}
                            </span>
                            <span className="text-xs font-semibold text-stone-800">
                              {h.book_title} · No. {h.hadith_number}
                            </span>
                          </div>
                          {onOpenHadith && (
                            <button
                              type="button"
                              onClick={() => onOpenHadith(h.book_id, h.hadith_number)}
                              className="text-xs font-semibold text-rubric-700 hover:underline cursor-pointer"
                            >
                              İncele ↗
                            </button>
                          )}
                        </div>
                        <p dir="rtl" lang="ar" className="font-arabic text-right text-base leading-[2] text-stone-800">
                          {h.text_ar}
                        </p>
                        {h.text_tr && <p className="text-xs leading-relaxed text-stone-600">{h.text_tr}</p>}
                      </article>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 3: ZOR KELİMELER & LÜGAT ================= */}
          {activeTab === 'kelimeler' && (
            <div className="space-y-4">
              <SurahSrsReview deck={srsDeck} onUpdateDeck={persistSrsDeck} filterSurah={selectedSurahNum} />
              <div className="home-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-stone-900">
                    Bu Sûrede Geçen Zor &amp; Nadir Kelimeler (Garîbü&apos;l-Kur&apos;ân)
                  </h2>
                  <p className="text-xs text-stone-600">
                    Tüm Kur&apos;ân-ı Kerîm&apos;de nadir geçen (≤ 12 kez) kökler otomatik ayıklanıp bu sûredeki bağlamsal manalarıyla listelendi.
                  </p>
                </div>
                <input
                  type="search"
                  value={wordSearch}
                  onChange={(e) => setWordSearch(e.target.value)}
                  placeholder="Kelime, kök veya anlam ara…"
                  className="w-full sm:w-60 rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs text-stone-900"
                />
              </div>

              {filteredRareWords.length === 0 ? (
                <div className="home-card p-6 text-center text-sm text-stone-500">
                  Eşleşen nadir kelime kaydı bulunamadı.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredRareWords.map((w) => {
                    const done = completedWordSet.has(w.root)
                    return (
                      <article
                        key={`${w.root}:${w.word_ar}`}
                        className={`home-card p-4 space-y-2.5 ${done ? 'border-rubric-600/50' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                              Kök: {w.root}
                            </span>
                            <span className="rounded bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-600">
                              Kur&apos;an&apos;da {w.quran_freq} kez
                            </span>
                            <span className="rounded bg-rubric-50 px-2 py-0.5 text-[10px] font-semibold text-rubric-700">
                              Bu sûrede {w.surah_freq} kez
                            </span>
                          </div>
                          <span dir="rtl" lang="ar" className="font-arabic text-2xl font-bold text-stone-950 shrink-0">
                            {w.word_ar}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-stone-900">
                            Bu sûredeki manası: <span className="text-rubric-700">{w.meaning_tr || '—'}</span>
                          </p>
                          <p className="text-[11px] text-stone-500">{formatMorphologyTr(w.pos, w.features)}</p>
                        </div>

                        {w.mufredat_tr && (
                          <p className="rounded-lg border border-amber-200 bg-amber-50/50 p-2.5 text-xs leading-relaxed text-stone-700">
                            <strong>el-Müfredât:</strong> {w.mufredat_tr}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-stone-200">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="text-[10px] text-stone-500">Âyetler:</span>
                            {w.ayahs.slice(0, 6).map((aNum) => (
                              <button
                                key={aNum}
                                type="button"
                                onClick={() => {
                                  setTafsirAyah(aNum)
                                  setActiveTab('tefsir')
                                }}
                                className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-rubric-700 hover:bg-rubric-100 cursor-pointer"
                              >
                                {selectedSurahNum}:{aNum}
                              </button>
                            ))}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void inspectCrossSurahRoot(w.root)}
                              className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-[10px] font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                            >
                              Diğer Sûrelerde Gör
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                addWordToSrs(w.word_ar, w.root, w.meaning_tr ?? '—', w.ayahs[0] ?? 1)
                                toggleCompletedItem('completedWords', w.root)
                              }}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                done ? 'bg-rubric-700 text-white' : 'border border-stone-300 bg-stone-50 text-stone-700'
                              }`}
                            >
                              {done ? 'Öğrendim ✓' : 'Öğrendim + SRS'}
                            </button>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 5: TEKRARSIZ TEFSİR MERDİVENİ ================= */}
          {activeTab === 'tefsir' && (
            <div className="space-y-4">
              {/* Ayah Selector + Deduplication Controls */}
              <div className="home-card p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={tafsirAyah <= 1}
                      onClick={() => setTafsirAyah((n) => Math.max(1, n - 1))}
                      className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-rubric-700 disabled:opacity-30 cursor-pointer"
                    >
                      ◀ Önceki
                    </button>
                    <select
                      aria-label="Tefsir ayeti seç"
                      value={tafsirAyah}
                      onChange={(e) => setTafsirAyah(Number(e.target.value))}
                      className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-800"
                    >
                      {ayahs.map((a) => (
                        <option key={a.ayah} value={a.ayah}>
                          {selectedSurahNum}:{a.ayah} · Âyet {a.ayah}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={tafsirAyah >= ayahs.length}
                      onClick={() => setTafsirAyah((n) => Math.min(ayahs.length, n + 1))}
                      className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-rubric-700 disabled:opacity-30 cursor-pointer"
                    >
                      Sonraki ▶
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setHideTafsirRepeats((v) => !v)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                        hideTafsirRepeats
                          ? 'border-rubric-600 bg-rubric-700 text-white'
                          : 'border-stone-300 bg-white text-stone-700'
                      }`}
                    >
                      {hideTafsirRepeats ? 'Tekrarları Gizle: Açık ✓' : 'Tekrarları Gizle: Kapalı'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTafsirViewMode((m) => (m === 'ladder' ? 'all38' : 'ladder'))}
                      className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                    >
                      {tafsirViewMode === 'ladder' ? `Tüm ${tafsirEntries.length} Tefsiri Göster` : '5 Ekol (Tekrarsız) Görünümüne Dön'}
                    </button>
                    {onSummarize && tafsirEntries.length > 0 && (
                      <button
                        type="button"
                        onClick={handleAiCompare5Schools}
                        className="rounded-lg border border-amber-400 bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-200 cursor-pointer"
                      >
                        5 Ekolü Kıyasla (AI)
                      </button>
                    )}
                    {onOpenFullTafsir && (
                      <button
                        type="button"
                        onClick={() => onOpenFullTafsir(selectedSurahNum, tafsirAyah)}
                        className="text-xs font-semibold text-rubric-700 hover:underline cursor-pointer"
                      >
                        Tam Ekran Karşılaştır ↗
                      </button>
                    )}
                  </div>
                </div>

                {ayahs[tafsirAyah - 1] && (
                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 space-y-2">
                    <p dir="rtl" lang="ar" className="font-arabic text-right text-2xl leading-[2.1] text-stone-950">
                      {ayahs[tafsirAyah - 1].text_uthmani}
                    </p>
                    {ayahs[tafsirAyah - 1].translation_tr && (
                      <p className="text-xs sm:text-sm text-stone-700">{ayahs[tafsirAyah - 1].translation_tr}</p>
                    )}
                  </div>
                )}
              </div>

              {loadingTafsir ? (
                <div className="home-card p-6 text-center text-sm text-stone-500">Tefsirler yükleniyor ve tekrarlar ayrıştırılıyor…</div>
              ) : tafsirEntries.length === 0 ? (
                <div className="home-card p-6 text-center text-sm text-stone-500">
                  Bu âyet için yüklü tefsir kaydı bulunamadı. (Android cihazda büyük 3,19 GB tefsir paketini Ayarlar&apos;dan içe aktarabilirsin.)
                </div>
              ) : tafsirViewMode === 'ladder' ? (
                <div className="space-y-4">
                  {resolvedWindows.map(({ win, availablePairs, activePair, activeEntry, activeLang }) => {
                    if (availablePairs.length === 0) return null
                    const winDone = completedWindowSet.has(win.id)
                    const paragraphs = activeEntry
                      ? noveltyBySourceId.get(activeEntry.source_id) ?? [
                          { text: cleanTafsirText(activeEntry.text), repeatedFrom: null, overlapRatio: 0 }
                        ]
                      : []
                    const repeatedCount = paragraphs.filter((p) => p.repeatedFrom).length
                    const isAr = activeEntry?.language === 'ar'

                    return (
                      <section key={win.id} className={`home-card p-4 sm:p-5 space-y-3 ${winDone ? 'border-rubric-600/50' : ''}`}>
                        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-200 pb-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="obsidian-pill obsidian-pill--emerald">{win.badge}</span>
                              <h3 className="font-serif text-base font-bold text-stone-900">{win.title}</h3>
                              {hideTafsirRepeats && repeatedCount > 0 && (
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                                  {repeatedCount} benzer paragraf gizlendi
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-stone-500">{win.subtitle}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleCompletedItem('completedWindows', win.id)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                              winDone ? 'bg-rubric-700 text-white' : 'border border-stone-300 bg-stone-50 text-stone-700'
                            }`}
                          >
                            {winDone ? 'Okudum ✓' : 'Okudum'}
                          </button>
                        </div>

                        {/* Source Picker inside this Window (Twins merged into 1 pill) */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-1.5">
                            {availablePairs.map((pair) => (
                              <button
                                key={pair.key}
                                type="button"
                                onClick={() => setSelectedSourceByWindow((prev) => ({ ...prev, [win.id]: pair.key }))}
                                className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                                  activePair?.key === pair.key
                                    ? 'border-rubric-600 bg-rubric-700 text-white'
                                    : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                                }`}
                              >
                                {pair.label}
                              </button>
                            ))}
                          </div>

                          {/* Twin Language / Edition Toggle (TR vs AR or Sade vs Orijinal) */}
                          {activePair && (
                            <div className="flex items-center gap-1 text-[11px]">
                              {activePair.trId && tafsirsById.has(activePair.trId) && (
                                <button
                                  type="button"
                                  onClick={() => setLangPrefByPair((p) => ({ ...p, [activePair.key]: 'tr' }))}
                                  className={`rounded-md px-2 py-0.5 font-semibold cursor-pointer ${
                                    activeLang === 'tr' ? 'bg-rubric-50 text-rubric-700 border border-rubric-600/40' : 'text-stone-500'
                                  }`}
                                >
                                  Türkçe
                                </button>
                              )}
                              {activePair.altTrId && tafsirsById.has(activePair.altTrId) && (
                                <button
                                  type="button"
                                  onClick={() => setLangPrefByPair((p) => ({ ...p, [activePair.key]: 'alt' }))}
                                  className={`rounded-md px-2 py-0.5 font-semibold cursor-pointer ${
                                    activeLang === 'alt' ? 'bg-rubric-50 text-rubric-700 border border-rubric-600/40' : 'text-stone-500'
                                  }`}
                                >
                                  {activePair.altTrLabel || 'Alternatif'}
                                </button>
                              )}
                              {activePair.arId && tafsirsById.has(activePair.arId) && (
                                <button
                                  type="button"
                                  onClick={() => setLangPrefByPair((p) => ({ ...p, [activePair.key]: 'ar' }))}
                                  className={`rounded-md px-2 py-0.5 font-semibold cursor-pointer ${
                                    activeLang === 'ar' ? 'bg-rubric-50 text-rubric-700 border border-rubric-600/40' : 'text-stone-500'
                                  }`}
                                >
                                  Arapça Aslı
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Deduplicated Paragraphs */}
                        <div className="space-y-2.5 pt-1">
                          {paragraphs.map((p, idx) => {
                            if (hideTafsirRepeats && p.repeatedFrom) {
                              return (
                                <details
                                  key={idx}
                                  className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-500"
                                >
                                  <summary className="cursor-pointer font-medium">
                                    Önceki pencerede benzer nakil geçti ({p.repeatedFrom}) · Görmek için aç
                                  </summary>
                                  <p
                                    dir={isAr ? 'rtl' : 'ltr'}
                                    lang={isAr ? 'ar' : 'tr'}
                                    className={`mt-2 ${isAr ? 'font-arabic text-right text-lg leading-[2.1]' : 'text-xs leading-6'} text-stone-700`}
                                  >
                                    {p.text}
                                  </p>
                                </details>
                              )
                            }
                            return (
                              <p
                                key={idx}
                                dir={isAr ? 'rtl' : 'ltr'}
                                lang={isAr ? 'ar' : 'tr'}
                                className={
                                  isAr
                                    ? 'font-arabic text-right leading-[2.2] text-stone-900'
                                    : 'text-sm leading-7 text-stone-800'
                                }
                                style={isAr ? { fontSize: 'var(--arabic-prose)' } : undefined}
                              >
                                {p.text}
                              </p>
                            )
                          })}
                        </div>
                      </section>
                    )
                  })}
                </div>
              ) : (
                /* Raw All-38 Fallback View */
                <div className="space-y-3">
                  {tafsirEntries.map((t) => (
                    <article key={t.source_id} className="home-card p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-2">
                        <h3 className="text-sm font-bold text-stone-900">{t.title}</h3>
                        <span className="text-[10px] uppercase text-stone-500">{t.language === 'ar' ? 'Arapça' : 'Türkçe'}</span>
                      </div>
                      <p
                        dir={t.language === 'ar' ? 'rtl' : 'ltr'}
                        className={t.language === 'ar' ? 'font-arabic text-right text-lg leading-[2.1] text-stone-900' : 'text-sm leading-7 text-stone-800'}
                      >
                        {cleanTafsirText(t.text).slice(0, 2600)}
                        {t.text.length > 2600 ? '…' : ''}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 5: HOCA DERSLERİ (YOUTUBE TEFSİR ÖZETLERİ & TÜM SERİ ARŞİVİ) ================= */}
          {activeTab === 'dersler' && (
            <div className="space-y-5">
              {!activeLecture && surahSeriesVideos.length === 0 ? (
                <section className="home-card p-6 text-center space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    Dr. İhsan Şenocak · Tefsir Dersleri
                  </p>
                  <p className="text-sm text-stone-600 dark:text-stone-300 max-w-xl mx-auto">
                    Bu sûre için Dr. İhsan Şenocak&apos;ın YouTube&apos;da henüz yayınlanmış tefsir dersi kaydı bulunmamaktadır. Şu an{' '}
                    <strong>{lectureCountBySurah.size} sûrenin</strong> ders kaydı hazır.
                  </p>
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSurahNum(null)
                        setPickerFilter('has_lecture')
                      }}
                      className="rounded-xl bg-rubric-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rubric-800 cursor-pointer"
                    >
                      Dersi Hazır Olan {lectureCountBySurah.size} Sûreyi Gör →
                    </button>
                  </div>
                </section>
              ) : (
                <>
                  {/* Mobil-Öncelikli Üst Ders Seçici & Tüm Dersler Aç/Kapa */}
                  <div ref={lectureReaderRef} className="space-y-3">
                    {activeLecture && (
                      <div className="home-card p-3 sm:p-4 flex flex-col gap-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {surahLectures.length > 1 ? (
                            <div className="flex w-full sm:w-auto flex-wrap items-center gap-1.5">
                              {(() => {
                                const curIdx = surahLectures.findIndex((l) => l.id === activeLecture.id)
                                return (
                                  <>
                                    <button
                                      type="button"
                                      disabled={curIdx <= 0}
                                      onClick={() => {
                                        if (curIdx > 0) openWrittenLecture(surahLectures[curIdx - 1].id)
                                      }}
                                      className="min-h-[40px] rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-200 disabled:opacity-35 hover:bg-stone-50 cursor-pointer"
                                    >
                                      ◀ Önceki
                                    </button>
                                    <select
                                      aria-label="Yazılı ders seç"
                                      value={activeLecture.id}
                                      onChange={(e) => openWrittenLecture(e.target.value)}
                                      className="min-w-0 flex-1 sm:flex-initial sm:max-w-sm min-h-[40px] rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 px-3 py-1.5 text-xs font-semibold text-stone-800 dark:text-stone-100"
                                    >
                                      {surahLectures.map((lec) => (
                                        <option key={lec.id} value={lec.id}>
                                          {lec.lessonNo ? `Ders ${lec.lessonNo}` : lec.scholarName}
                                          {lec.ayahRange ? ` (Âyet ${lec.ayahRange})` : ''} · {lec.durationMinutes} dk
                                        </option>
                                      ))}
                                    </select>
                                    <button
                                      type="button"
                                      disabled={curIdx < 0 || curIdx >= surahLectures.length - 1}
                                      onClick={() => {
                                        if (curIdx >= 0 && curIdx < surahLectures.length - 1) {
                                          openWrittenLecture(surahLectures[curIdx + 1].id)
                                        }
                                      }}
                                      className="min-h-[40px] rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-200 disabled:opacity-35 hover:bg-stone-50 cursor-pointer"
                                    >
                                      Sonraki ▶
                                    </button>
                                  </>
                                )
                              })()}
                            </div>
                          ) : (
                            <span className="rounded-xl bg-rubric-700 px-3.5 py-2 text-xs font-semibold text-white">
                              {activeLecture.scholarName} · {activeLecture.durationMinutes} dk
                            </span>
                          )}

                          <div className="flex w-full sm:w-auto flex-wrap items-center gap-1.5">
                            {surahSeriesVideos.length > 0 && (
                              <button
                                type="button"
                                aria-expanded={seriesListOpen}
                                onClick={() => setSeriesListOpen((o) => !o)}
                                className="min-h-[40px] flex-1 sm:flex-initial rounded-xl border border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 transition cursor-pointer"
                              >
                                {seriesListOpen
                                  ? 'Ders Listesini Gizle ▴'
                                  : `Tüm Ders Listesi (${surahSeriesVideos.length}) ▾`}
                              </button>
                            )}
                            <a
                              href={`https://www.youtube.com/watch?v=${activeLecture.videoId}`}
                              target="_blank"
                              rel="noreferrer"
                              className="min-h-[40px] inline-flex items-center justify-center gap-1 rounded-xl border border-amber-400/60 bg-amber-50 dark:bg-amber-950/40 px-3 py-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100 transition"
                            >
                              <span>YouTube&apos;da İzle</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Tüm Sûre Ders Arşivi (Mobilde katlanabilir — yer kaplamaz; yazılı dersi olmayan sûrelerde açık) */}
                  {surahSeriesVideos.length > 0 && (!activeLecture || seriesListOpen) && (
                    <section className="home-card p-4 sm:p-5 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 dark:border-stone-800 pb-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="obsidian-pill obsidian-pill--emerald">Resmî Tefsir Serisi</span>
                            <span className="text-xs font-semibold text-stone-500">
                              {surahSeriesVideos.length} Ders · {writtenLectureByVideoId.size} Yazılı Okunabilir
                            </span>
                          </div>
                          <h3 className="mt-1 font-serif text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100">
                            {selectedSurah?.name_tr} Sûresi Tüm Tefsir Dersleri
                          </h3>
                        </div>
                        <div className="flex w-full sm:w-auto flex-wrap items-center gap-1.5">
                          {writtenLectureByVideoId.size > 0 && (
                            <button
                              type="button"
                              onClick={() => setOnlyWrittenSeries((v) => !v)}
                              className={`min-h-[36px] rounded-xl border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                                onlyWrittenSeries
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                              }`}
                            >
                              {onlyWrittenSeries
                                ? `Sadece Yazılı (${writtenLectureByVideoId.size})`
                                : `Tüm Seri (${surahSeriesVideos.length})`}
                            </button>
                          )}
                          {surahSeriesVideos.length > 6 && (
                            <input
                              type="search"
                              value={seriesQuery}
                              onChange={(e) => setSeriesQuery(e.target.value)}
                              placeholder="Âyet no veya ders no ara…"
                              aria-label="Sûre derslerinde ara"
                              className="w-full sm:w-56 rounded-xl border border-stone-200 bg-white dark:bg-stone-900 px-3 py-1.5 text-xs text-stone-800 dark:text-stone-100 outline-none focus:border-rubric-600"
                            />
                          )}
                        </div>
                      </div>

                      {filteredSeriesVideos.length === 0 ? (
                        <p className="text-xs text-stone-500 py-2">
                          &ldquo;{seriesQuery}&rdquo; ile eşleşen ders bulunamadı.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[360px] overflow-y-auto pr-1">
                          {filteredSeriesVideos.map((vid) => {
                            const written = writtenLectureByVideoId.get(vid.videoId)
                            const isSelectedWritten = written && activeLecture?.id === written.id
                            return (
                              <div
                                key={vid.videoId}
                                role={written ? 'button' : undefined}
                                tabIndex={written ? 0 : undefined}
                                onClick={written ? () => openWrittenLecture(written.id) : undefined}
                                onKeyDown={
                                  written
                                    ? (e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                          e.preventDefault()
                                          openWrittenLecture(written.id)
                                        }
                                      }
                                    : undefined
                                }
                                className={`min-h-[48px] flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition ${
                                  written ? 'cursor-pointer' : ''
                                } ${
                                  isSelectedWritten
                                    ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40 ring-1 ring-emerald-500/40'
                                    : 'border-stone-200/80 dark:border-stone-800 bg-white/80 dark:bg-stone-900/60 hover:border-rubric-600/50'
                                }`}
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="rounded-md bg-rubric-50 dark:bg-rubric-950/50 px-1.5 py-0.5 text-[10px] font-bold text-rubric-700 dark:text-amber-300">
                                      Ders {vid.lessonNo}
                                    </span>
                                    {vid.ayahRange && (
                                      <span className="text-[11px] font-semibold text-stone-700 dark:text-stone-200">
                                        Âyet {vid.ayahRange}
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-0.5 truncate text-[11px] text-stone-500 dark:text-stone-400">
                                    {vid.title}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {written && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        openWrittenLecture(written.id)
                                      }}
                                      className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                                        isSelectedWritten
                                          ? 'bg-emerald-700 text-white'
                                          : 'border border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100'
                                      }`}
                                    >
                                      {isSelectedWritten ? 'Okunuyor ✓' : '📖 Oku'}
                                    </button>
                                  )}
                                  <a
                                    href={`https://www.youtube.com/watch?v=${vid.videoId}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    title="YouTube'da izle"
                                    className="rounded-lg border border-amber-400/60 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1.5 text-[11px] font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-100"
                                  >
                                    ▶ ↗
                                  </a>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </section>
                  )}

                  {activeLecture && (
                <>

                  {/* Lecture Overview Card */}
                  <section className="home-card p-5 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-200/80 dark:border-stone-800 pb-3.5">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="obsidian-pill obsidian-pill--emerald">
                            {activeLecture.scholarName}
                          </span>
                          <span className="text-xs text-stone-500 dark:text-stone-400">
                            {activeLecture.scholarTitle}
                          </span>
                          <span className="rounded-full bg-stone-100 dark:bg-stone-800 px-2.5 py-0.5 text-[11px] font-medium text-stone-600 dark:text-stone-300">
                            {activeLecture.durationMinutes} dk video → okunabilir ilmî ders notu
                          </span>
                        </div>
                        <h3 className="font-serif text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
                          {activeLecture.videoTitle}
                        </h3>
                      </div>
                    </div>

                    {/* Core Thesis */}
                    <div className="rounded-xl border border-amber-200/80 dark:border-amber-800/40 bg-amber-50/70 dark:bg-amber-950/20 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1.5">
                        Dersin Ana Ekseni
                      </p>
                      <p className="text-sm sm:text-[15px] leading-relaxed text-stone-800 dark:text-stone-200">
                        {activeLecture.coreThesis}
                      </p>
                    </div>

                    {/* Key Takeaways */}
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                        Öne Çıkan 5 Temel Mesaj
                      </p>
                      <ul className="grid gap-2 sm:grid-cols-2">
                        {activeLecture.keyTakeaways.map((point, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 rounded-xl border border-stone-200/80 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/60 px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed text-stone-700 dark:text-stone-200"
                          >
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rubric-700/15 text-[11px] font-bold text-rubric-700 dark:text-amber-300">
                              {idx + 1}
                            </span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Quick Section Jump Bar */}
                    <div className="space-y-2 border-t border-stone-200/70 dark:border-stone-800 pt-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                        Ders Bölümleri ({activeLecture.sections.length} Bölüm · Tam Anlatım)
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {activeLecture.sections.map((sec, idx) => (
                          <button
                            key={`toc-${sec.timestampSec}-${idx}`}
                            type="button"
                            onClick={() => {
                              document
                                .getElementById(`lecture-sec-${activeLecture.id}-${idx}`)
                                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                            }}
                            className="rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 px-2.5 py-1 text-[11px] font-semibold text-stone-700 dark:text-stone-200 hover:border-rubric-600 hover:text-rubric-700 transition cursor-pointer"
                          >
                            <span className="text-stone-400 mr-1">{formatTimestamp(sec.timestampSec)}</span>
                            {sec.ayahLabel}
                          </button>
                        ))}
                      </div>
                    </div>
                  </section>

                  {/* Ayah-by-Ayah Readable Sections */}
                  <div className="space-y-4">
                    {activeLecture.sections.map((sec, idx) => (
                      <article
                        key={`${sec.timestampSec}-${idx}`}
                        id={`lecture-sec-${activeLecture.id}-${idx}`}
                        className="home-card p-5 sm:p-6 space-y-3.5 scroll-mt-24"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/70 dark:border-stone-800 pb-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-lg bg-rubric-700/12 dark:bg-emerald-900/40 px-2.5 py-1 text-xs font-bold text-rubric-700 dark:text-emerald-300">
                              {sec.ayahLabel}
                            </span>
                            <h4 className="font-serif text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100">
                              {sec.title}
                            </h4>
                          </div>
                          <a
                            href={`https://www.youtube.com/watch?v=${activeLecture.videoId}&t=${sec.timestampSec}s`}
                            target="_blank"
                            rel="noreferrer"
                            title="Videoda bu bölüme git"
                            className="inline-flex items-center gap-1 rounded-full border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-2.5 py-1 text-[11px] font-semibold text-stone-600 dark:text-stone-300 hover:border-rubric-600 hover:text-rubric-700 transition"
                          >
                            <span>▶ {formatTimestamp(sec.timestampSec)}</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        </div>

                        <div className="space-y-3 text-sm sm:text-[15px] leading-[1.85] text-stone-800 dark:text-stone-200">
                          {sec.summary.split('\n\n').map((para, pIdx) => (
                            <p key={pIdx}>{para}</p>
                          ))}
                        </div>

                        {sec.highlights.length > 0 && (
                          <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-stone-50/90 dark:bg-stone-950/60 p-4 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-rubric-700 dark:text-amber-300">
                                Dersten Kıssalar, İncelikler ve Nakiller ({sec.highlights.length})
                              </p>
                              <button
                                type="button"
                                onClick={() => {
                                  const keys = sec.highlights.map((_, hIdx) => `${activeLecture.id}:${idx}:${hIdx}`)
                                  const allOpen = keys.every((k) => expandedStories[k])
                                  setExpandedStories((prev) => {
                                    const next = { ...prev }
                                    for (const k of keys) next[k] = !allOpen
                                    return next
                                  })
                                }}
                                className="text-[11px] font-semibold text-stone-500 hover:text-rubric-700 dark:text-stone-400 dark:hover:text-amber-300 cursor-pointer"
                              >
                                {sec.highlights.every((_, hIdx) => expandedStories[`${activeLecture.id}:${idx}:${hIdx}`])
                                  ? 'Tümünü Kapat ▴'
                                  : 'Tüm Kıssaları Aç ▾'}
                              </button>
                            </div>
                            <ul className="space-y-2">
                              {sec.highlights.map((hl, hIdx) => {
                                const storyKey = `${activeLecture.id}:${idx}:${hIdx}`
                                const isOpen = Boolean(expandedStories[storyKey])
                                return (
                                  <li
                                    key={storyKey}
                                    className="rounded-xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900/80 p-3 transition"
                                  >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                      <div className="min-w-0 flex-1 space-y-0.5">
                                        <div className="flex items-center gap-2">
                                          <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                                          <span className="text-xs sm:text-[13.5px] font-bold text-stone-900 dark:text-stone-100">
                                            {hl.title}
                                          </span>
                                        </div>
                                        <p className="pl-4 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                                          {hl.teaser}
                                        </p>
                                      </div>
                                      <div className="flex items-center gap-1.5 shrink-0">
                                        {typeof hl.timestampSec === 'number' && (
                                          <a
                                            href={`https://www.youtube.com/watch?v=${activeLecture.videoId}&t=${hl.timestampSec}s`}
                                            target="_blank"
                                            rel="noreferrer"
                                            title="Bu kıssayı videoda aç"
                                            className="rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-2 py-1 text-[11px] font-semibold text-stone-600 dark:text-stone-300 hover:border-rubric-600 hover:text-rubric-700 transition"
                                          >
                                            ▶ {formatTimestamp(hl.timestampSec)}
                                          </a>
                                        )}
                                        <button
                                          type="button"
                                          aria-expanded={isOpen}
                                          onClick={() =>
                                            setExpandedStories((prev) => ({
                                              ...prev,
                                              [storyKey]: !prev[storyKey]
                                            }))
                                          }
                                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                                            isOpen
                                              ? 'bg-rubric-700 text-white'
                                              : 'border border-amber-400/70 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 hover:bg-amber-100'
                                          }`}
                                        >
                                          {isOpen ? 'Kıssayı Gizle ▴' : 'Uzun Kıssayı Oku ▾'}
                                        </button>
                                      </div>
                                    </div>

                                    {isOpen && (
                                      <div className="mt-3 border-t border-amber-200/60 dark:border-stone-800 pt-3 pl-4 space-y-2.5 text-xs sm:text-[14px] leading-[1.8] text-stone-800 dark:text-stone-200">
                                        {hl.fullStory.split('\n\n').map((p, pi) => (
                                          <p key={pi}>{p}</p>
                                        ))}
                                        {typeof hl.timestampSec === 'number' && (
                                          <div className="pt-1">
                                            <a
                                              href={`https://www.youtube.com/watch?v=${activeLecture.videoId}&t=${hl.timestampSec}s`}
                                              target="_blank"
                                              rel="noreferrer"
                                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-rubric-700 dark:text-amber-300 hover:underline"
                                            >
                                              <span>Bu kıssayı {activeLecture.scholarName}&apos;tan dinle ({formatTimestamp(hl.timestampSec)})</span>
                                              <span aria-hidden="true">↗</span>
                                            </a>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </li>
                                )
                              })}
                            </ul>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </>
                  )}
                </>
              )}
            </div>
          )}
        </>
      )}

      {/* Cross-Surah Root Explorer Modal (Kur'an'ı Kur'an'la Tefsir) */}
      {crossRootModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3"
          onClick={() => setCrossRootModal(null)}
        >
          <div
            className="bezel-outer w-full max-w-2xl max-h-[82vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="bezel-inner flex flex-1 min-h-0 flex-col overflow-hidden p-4 space-y-3"
              style={{ backgroundColor: 'var(--popover-bg)' }}
            >
              <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-2.5">
                <div>
                  <span className="obsidian-pill obsidian-pill--emerald">Kur&apos;an&apos;ı Kur&apos;an&apos;la Tefsir</span>
                  <h3 className="mt-1 text-sm font-bold text-stone-900">
                    Kök: <span className="font-arabic text-lg text-rubric-700">{crossRootModal.root}</span> — Diğer Sûrelerdeki Geçişleri
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCrossRootModal(null)}
                  className="rounded-full border border-stone-200 px-3 py-1 text-xs font-semibold text-stone-600 cursor-pointer"
                >
                  Kapat
                </button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {crossRootModal.loading ? (
                  <p className="py-6 text-center text-xs text-stone-500">Kur&apos;ân-ı Kerîm taranıyor…</p>
                ) : crossRootModal.hits.length === 0 ? (
                  <p className="py-6 text-center text-xs text-stone-500">Başka geçiş bulunamadı.</p>
                ) : (
                  crossRootModal.hits.map((hit, idx) => (
                    <div
                      key={`${hit.surah}:${hit.ayah}:${hit.word_position}:${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-rubric-700">
                          {surahs.find((s) => s.number === hit.surah)?.name_tr ?? `Sûre ${hit.surah}`} ({hit.surah}:{hit.ayah})
                        </span>
                        <p dir="rtl" lang="ar" className="font-arabic text-lg text-stone-900">
                          {hit.text_ar}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setCrossRootModal(null)
                            if (onOpenQuranAyah) onOpenQuranAyah(hit.surah, hit.ayah)
                            else setSelectedSurahNum(hit.surah)
                          }}
                          className="rounded-lg border border-rubric-600/40 bg-rubric-50 px-2.5 py-1 text-[11px] font-semibold text-rubric-700 cursor-pointer"
                        >
                          Âyete Git ↗
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
