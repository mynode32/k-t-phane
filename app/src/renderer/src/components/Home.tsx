import { useEffect, useMemo, useRef, useState } from 'react'
import type { Ayah, Hadith, RecentlyRead } from '../../../main/db/queries'
import { NavIcon } from './Sidebar'
import { StudyStatsDashboard } from './StudyStatsDashboard'
import { ShareCardModal, type ShareCardData } from './ShareCardModal'
import {
  DAILY_WISDOM_FALLBACK,
  getDailyAyahRef,
  getDailyHadithRef,
  getDailyMecelleArticle,
  getLocalDayNumber
} from '../data/dailyWisdom'

interface HomeProps {
  onSelect: (id: string) => void
  onOpenBook: (bookId: string, sectionId?: number) => void
  onOpenAyah: (surah: number, ayah: number) => void
  onOpenHadith: (bookId: string, hadithNumber: number) => void
  onOpenMecelle?: (articleNo: number) => void
  onSearch: (query: string) => void
  onReplayLaunchAnimation?: () => void
}

const QUICK_SHELVES = [
  { label: 'Sûreni Bul', id: 'sure_calis', icon: 'compass' },
  { label: "Kur'an-ı Kerim", id: 'quran', icon: 'book-open' },
  { label: 'Tefsir (38)', id: 'tefsir', icon: 'layers' },
  { label: 'Hadis (74.5K)', id: 'hadis', icon: 'book' },
  { label: 'Hanefî Fıkhı', id: 'hanefi_fikih', icon: 'scale' },
  { label: 'Mecelle 100 Kâide', id: 'mecelle', icon: 'scroll' },
  { label: 'Lügat & Istılah', id: 'lugat', icon: 'search' },
  { label: 'Çalışma Masası', id: 'favoriler', icon: 'bookmark' }
]

interface ResolvedDailyAyah {
  ref: string
  surah: number
  ayahNo: number
  ar: string
  tr: string
}

interface ResolvedDailyHadith {
  ref: string
  bookId: string
  hadithNo: number
  ar: string
  tr: string
}

function formatRecentPosition(item: RecentlyRead): string {
  if (item.book_id === 'quran') {
    try {
      const { surah, ayah } = JSON.parse(item.position) as { surah: number; ayah: number }
      if (surah > 0 && ayah > 0) return `Sûre ${surah} · Âyet ${ayah}`
    } catch {
      return "Kur'an-ı Kerim"
    }
  }
  const num = Number(item.position)
  if (Number.isFinite(num) && num > 0) return `Bölüm ${num}`
  return 'Son okunan yer'
}

export function Home({ onSelect, onOpenBook, onOpenAyah, onOpenHadith, onOpenMecelle, onSearch }: HomeProps): React.JSX.Element {
  const [recent, setRecent] = useState<RecentlyRead[]>([])
  const [query, setQuery] = useState('')
  const [wisdomTab, setWisdomTab] = useState<'ayah' | 'hadith' | 'kaide'>('ayah')
  const [dayNumber] = useState<number>(() => getLocalDayNumber())
  const [wisdomOffset, setWisdomOffset] = useState<number>(0)
  const [dailyAyah, setDailyAyah] = useState<ResolvedDailyAyah | null>(null)
  const [dailyHadith, setDailyHadith] = useState<ResolvedDailyHadith | null>(null)
  const [shareCard, setShareCard] = useState<ShareCardData | null>(null)

  const surahCacheRef = useRef<Map<number, Ayah[]>>(new Map())
  const hadithCacheRef = useRef<Map<string, Hadith | null>>(new Map())

  const ayahRef = useMemo(() => getDailyAyahRef(dayNumber, wisdomOffset), [dayNumber, wisdomOffset])
  const hadithRef = useMemo(() => getDailyHadithRef(dayNumber, wisdomOffset), [dayNumber, wisdomOffset])
  const currentKaide = useMemo(() => getDailyMecelleArticle(dayNumber, wisdomOffset), [dayNumber, wisdomOffset])

  useEffect(() => {
    let alive = true
    Promise.resolve(window.api.listRecentlyRead?.() ?? [])
      .then((history) => {
        if (alive) {
          setRecent(history)
        }
      })
      .catch(() => {
        // Opsiyonel okuma geçmişi yüklenemese de diğer bölümler çalışmaya devam eder.
      })
    return () => {
      alive = false
    }
  }, [])

  // Load live daily Ayah from quran.db (366 unique daily verses)
  useEffect(() => {
    let alive = true
    const applyFromList = (list: Ayah[]): boolean => {
      const match = list.find((a) => a.ayah === ayahRef.ayah)
      if (!match || !match.text_uthmani?.trim()) return false
      const tr = (match.translation_tr ?? '').trim()
      if (!tr) return false
      setDailyAyah({
        ref: ayahRef.ref,
        surah: ayahRef.surah,
        ayahNo: ayahRef.ayah,
        ar: match.text_uthmani.trim(),
        tr
      })
      return true
    }

    const cached = surahCacheRef.current.get(ayahRef.surah)
    if (cached && applyFromList(cached)) return

    if (typeof window.api?.getAyahs !== 'function') return
    Promise.resolve(window.api.getAyahs(ayahRef.surah))
      .then((list) => {
        if (!alive || !Array.isArray(list)) return
        surahCacheRef.current.set(ayahRef.surah, list)
        applyFromList(list)
      })
      .catch(() => undefined)

    return () => {
      alive = false
    }
  }, [ayahRef])

  // Load live daily Sahîh Hadith from hadis.db (366 unique daily hadiths)
  useEffect(() => {
    let alive = true
    const key = `${hadithRef.bookId}:${hadithRef.hadithNumber}`
    const applyHadith = (h: Hadith | null): boolean => {
      if (!h || !h.text_ar?.trim() || !h.text_tr?.trim()) return false
      setDailyHadith({
        ref: `${h.book_title || hadithRef.bookLabel} · No. ${h.hadith_number}`,
        bookId: h.book_id,
        hadithNo: h.hadith_number,
        ar: h.text_ar.trim(),
        tr: h.text_tr.trim()
      })
      return true
    }

    if (hadithCacheRef.current.has(key)) {
      applyHadith(hadithCacheRef.current.get(key) ?? null)
      return
    }

    if (typeof window.api?.getHadithByNumber !== 'function') return
    Promise.resolve(window.api.getHadithByNumber(hadithRef.bookId, hadithRef.hadithNumber))
      .then((h) => {
        if (!alive) return
        hadithCacheRef.current.set(key, h ?? null)
        applyHadith(h ?? null)
      })
      .catch(() => undefined)

    return () => {
      alive = false
    }
  }, [hadithRef])

  function openRecent(item: RecentlyRead): void {
    if (item.book_id === 'quran') {
      try {
        const { surah, ayah } = JSON.parse(item.position) as { surah: number; ayah: number }
        if (surah > 0 && ayah > 0) onOpenAyah(surah, ayah)
        else onSelect('quran')
      } catch {
        onSelect('quran')
      }
    } else {
      const sectionId = Number(item.position)
      onOpenBook(item.book_id, Number.isFinite(sectionId) && sectionId > 0 ? sectionId : undefined)
    }
  }

  const activeAyah = dailyAyah ?? DAILY_WISDOM_FALLBACK.ayah
  const activeHadith = dailyHadith ?? DAILY_WISDOM_FALLBACK.hadith
  const kaideRef = `Mecelle · Madde ${currentKaide.no}`
  const ayahArSize = activeAyah.ar.length > 150 ? 'text-2xl sm:text-3xl leading-[2.05]' : 'text-3xl sm:text-4xl leading-[2.15]'
  const hadithArSize = activeHadith.ar.length > 180 ? 'text-xl sm:text-2xl leading-[2.0]' : 'text-2xl sm:text-3xl leading-[2.15]'

  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 pb-16 sm:px-8 space-y-6">
      {/* 1. Hero Search Bar inside Double-Bezel */}
      <form
        className="bezel-outer max-w-3xl mx-auto"
        onSubmit={(event) => {
          event.preventDefault()
          if (query.trim()) onSearch(query.trim())
        }}
      >
        <div className="bezel-inner flex items-center gap-3 px-4 py-2">
          <span className="h-4 w-4 text-stone-400 shrink-0">
            <NavIcon icon="search" />
          </span>
          <input
            aria-label="Kütüphanede ara"
            placeholder="Âyet, 38 tefsir, 74.566 hadis, Hanefî fıkhı veya lügatte ara…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-stone-900 placeholder:text-stone-400"
          />
          <button type="submit" className="island-cta shrink-0">
            <span>Ara</span>
            <span className="island-cta__orb" aria-hidden="true">↗</span>
          </button>
        </div>
      </form>

      {/* 2. Asymmetrical Bento Grid (8 cols Hero Wisdom + 4 cols Stacked Recent/Quick) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 8 cols: Featured Daily Wisdom Double-Bezel */}
        <section className="lg:col-span-8 bezel-outer" aria-label="Günün İlim Köşesi">
          <div className="bezel-inner p-4 sm:p-8 h-full flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="grid w-full grid-cols-3 sm:w-auto sm:inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 p-1 text-[11px] sm:text-xs">
                  {(
                    [
                      { id: 'ayah', label: 'Günün Âyeti' },
                      { id: 'hadith', label: 'Günün Hadisi' },
                      { id: 'kaide', label: 'Fıkıh Kâidesi' }
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setWisdomTab(tab.id)}
                      className={`whitespace-nowrap rounded-full px-2 sm:px-3 py-1 text-center font-medium transition cursor-pointer ${
                        wisdomTab === tab.id
                          ? 'bg-rubric-50 text-rubric-700 font-semibold'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <span className="obsidian-pill">
                  {wisdomTab === 'ayah'
                    ? activeAyah.ref
                    : wisdomTab === 'hadith'
                      ? activeHadith.ref
                      : kaideRef}
                </span>
              </div>

              {wisdomTab === 'ayah' && (
                <div className="mt-7">
                  <p dir="rtl" lang="ar" className={`font-arabic ${ayahArSize} text-right text-stone-900`}>
                    {activeAyah.ar}
                  </p>
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-stone-600 max-w-2xl">
                    “{activeAyah.tr}”
                  </p>
                </div>
              )}

              {wisdomTab === 'hadith' && (
                <div className="mt-7">
                  <p dir="rtl" lang="ar" className={`font-arabic ${hadithArSize} text-right text-stone-900`}>
                    {activeHadith.ar}
                  </p>
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-stone-600 max-w-2xl">
                    “{activeHadith.tr}”
                  </p>
                </div>
              )}

              {wisdomTab === 'kaide' && (
                <div className="mt-7">
                  <p dir="rtl" lang="ar" className="font-arabic text-3xl sm:text-4xl leading-[2.15] text-right text-stone-900">
                    {currentKaide.arabic}
                  </p>
                  <p className="mt-4 text-sm sm:text-base font-medium leading-relaxed text-stone-800 max-w-2xl">
                    “{currentKaide.turkish}”
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-500 max-w-2xl">
                    {currentKaide.commentary}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-8 pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setWisdomOffset((o) => o + 1)}
                  className="text-xs font-medium text-stone-500 hover:text-stone-900 transition cursor-pointer"
                >
                  Başka hikmet göster →
                </button>
                {wisdomOffset > 0 && (
                  <button
                    type="button"
                    onClick={() => setWisdomOffset(0)}
                    className="text-xs font-medium text-rubric-700 hover:underline transition cursor-pointer"
                  >
                    Bugüne dön
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (wisdomTab === 'ayah') {
                      setShareCard({
                        kind: 'ayah',
                        badge: "Kur'an-ı Kerim",
                        reference: activeAyah.ref,
                        arabic: activeAyah.ar,
                        turkish: activeAyah.tr,
                        filenameSlug: `ayet-${activeAyah.surah}-${activeAyah.ayahNo}`
                      })
                    } else if (wisdomTab === 'hadith') {
                      setShareCard({
                        kind: 'hadith',
                        badge: 'Hadîs-i Şerîf',
                        reference: activeHadith.ref,
                        arabic: activeHadith.ar,
                        turkish: activeHadith.tr,
                        filenameSlug: `hadis-${activeHadith.bookId}-${activeHadith.hadithNo}`
                      })
                    } else {
                      setShareCard({
                        kind: 'hadith',
                        badge: 'Fıkıh Kâidesi',
                        reference: kaideRef,
                        arabic: currentKaide.arabic,
                        turkish: currentKaide.turkish,
                        filenameSlug: `mecelle-madde-${currentKaide.no}`
                      })
                    }
                  }}
                  className="rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-stone-700 hover:border-rubric-600/50 hover:text-rubric-800 transition cursor-pointer"
                >
                  Kart Paylaş
                </button>
              </div>

              {wisdomTab === 'ayah' ? (
                <button
                  type="button"
                  onClick={() => onOpenAyah(activeAyah.surah, activeAyah.ayahNo)}
                  className="island-cta"
                >
                  <span>Âyeti ve Tefsiri Oku</span>
                  <span className="island-cta__orb" aria-hidden="true">↗</span>
                </button>
              ) : wisdomTab === 'hadith' ? (
                <button
                  type="button"
                  onClick={() => onOpenHadith(activeHadith.bookId, activeHadith.hadithNo)}
                  className="island-cta"
                >
                  <span>Hadise Git</span>
                  <span className="island-cta__orb" aria-hidden="true">↗</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenMecelle) onOpenMecelle(currentKaide.no)
                    else onSelect('mecelle')
                  }}
                  className="island-cta"
                >
                  <span>Madde {currentKaide.no} · Şerhini Oku</span>
                  <span className="island-cta__orb" aria-hidden="true">↗</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Right 4 cols: Stacked Continue Reading + Quick Launch */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          {/* Continue Reading Card */}
          <section className="bezel-outer flex-1" aria-label="Son okunanlar">
            <div className="bezel-inner p-5 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="obsidian-pill obsidian-pill--emerald">Kaldığın Yer</span>
                  {recent.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onSelect('favoriler')}
                      className="text-[11px] font-medium text-stone-500 hover:text-stone-900 cursor-pointer"
                    >
                      Notlar →
                    </button>
                  )}
                </div>

                {recent.length > 0 ? (
                  <div className="mt-3.5 space-y-2">
                    {recent.slice(0, 3).map((item) => (
                      <button
                        key={item.book_id}
                        type="button"
                        onClick={() => openRecent(item)}
                        className="group flex w-full items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-left transition hover:border-rubric-600/40 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-serif text-sm font-medium text-stone-900">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-stone-500">{formatRecentPosition(item)}</div>
                        </div>
                        <span className="h-7 w-7 shrink-0 rounded-full border border-stone-200 flex items-center justify-center text-xs text-rubric-700 group-hover:translate-x-0.5 transition">
                          ↗
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="mt-4">
                    <p className="text-xs leading-relaxed text-stone-500">
                      Kur’an, tefsir, hadis veya Hanefî fıkhı okumaya başladığında son kaldığın yerler burada görünür.
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelect('quran')}
                      className="mt-4 island-cta"
                    >
                      <span>Kur’an-ı Kerim’i Aç</span>
                      <span className="island-cta__orb" aria-hidden="true">↗</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Quick Sections Card */}
          <section className="bezel-outer" aria-label="Bölümler">
            <div className="bezel-inner p-4">
              <div className="grid grid-cols-2 gap-1.5">
                {QUICK_SHELVES.map((shelf) => (
                  <button
                    key={shelf.id}
                    type="button"
                    onClick={() => onSelect(shelf.id)}
                    className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-left text-xs font-medium text-stone-800 hover:border-rubric-600/40 hover:text-rubric-700 transition cursor-pointer"
                  >
                    <span className="h-3.5 w-3.5 text-rubric-600 shrink-0">
                      <NavIcon icon={shelf.icon} />
                    </span>
                    <span className="truncate">{shelf.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* 2.5 Daily Study Stats & Streak Dashboard */}
      <StudyStatsDashboard
        onOpenSurahStudy={() => onSelect('sure_calis')}
        onOpenQuran={() => onSelect('quran')}
      />

      {shareCard && <ShareCardModal data={shareCard} onClose={() => setShareCard(null)} />}
    </div>
  )
}
