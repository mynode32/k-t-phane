import { useEffect, useMemo, useState } from 'react'
import {
  buildMecelleBookletMarkdown,
  getMecelleArticle,
  getMecelleCategoryTitle,
  MECELLE_100_ARTICLES,
  MECELLE_CATEGORIES,
  type MecelleArticle,
  type MecelleCategoryId
} from '../data/mecelle'
import { downloadTextFile, printSurahReportPdf } from '../utils/surahExport'
import { recordStudyActivity } from '../utils/studyStats'

interface MecelleBookletProps {
  onSummarize?: (prompt: string) => void
  initialArticleNo?: number | null
}

type MecelleProgressMap = Record<number, 'memorized' | 'review'>

const MECELLE_PROGRESS_KEY = 'kutuphanem_mecelle_progress_v1'

function loadMecelleProgress(): MecelleProgressMap {
  try {
    const raw = localStorage.getItem(MECELLE_PROGRESS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as MecelleProgressMap) : {}
  } catch {
    return {}
  }
}

function saveMecelleProgress(map: MecelleProgressMap): void {
  try {
    localStorage.setItem(MECELLE_PROGRESS_KEY, JSON.stringify(map))
  } catch {
    // ignore
  }
  if (typeof window.api?.setSetting === 'function') {
    void window.api.setSetting(MECELLE_PROGRESS_KEY, JSON.stringify(map)).catch(() => undefined)
  }
}

function buildMecelleAiPrompt(a: MecelleArticle): string {
  return (
    `Mecelle-i Ahkâm-ı Adliyye Madde ${a.no} ("${a.arabic}" — "${a.ottoman}") kâidesini Ali Haydar Efendi (Dürerü’l-Hükkâm) ve Ahmed ez-Zerkâ (Şerhu’l-Kavâid) çizgisinde derinlemesine şerh et:\n\n` +
    `Güncel Türkçe: ${a.turkish}\n` +
    `Delil: ${a.evidence}\n` +
    `Kısa Şerh: ${a.commentary}\n\n` +
    `Lütfen cevabında:\n` +
    `1. Kâidedeki Arapça kelimelerin tek tek lügat ve ıstılah tahlilini yap.\n` +
    `2. İbadet, ticaret ve günümüz hukukundan 3 farklı somut örnek ver.\n` +
    `3. Bu kâidenin hangi durumlarda uygulanmayacağını (istisnalarını) ve kardeş maddelerle (${a.related.map((n) => `Md. ${n}`).join(', ') || 'ilgili maddeler'}) farkını açıkla.`
  )
}

export function MecelleBooklet({ onSummarize, initialArticleNo }: MecelleBookletProps): React.JSX.Element {
  const [mode, setMode] = useState<'booklet' | 'flashcard' | 'grid'>('booklet')
  const [selectedNo, setSelectedNo] = useState<number>(() =>
    initialArticleNo && initialArticleNo >= 1 && initialArticleNo <= MECELLE_100_ARTICLES.length
      ? initialArticleNo
      : 2
  )
  const [categoryFilter, setCategoryFilter] = useState<'all' | MecelleCategoryId>('all')
  const [search, setSearch] = useState('')
  const [progress, setProgress] = useState<MecelleProgressMap>(() => loadMecelleProgress())
  const [revealed, setRevealed] = useState(false)
  const [onlyUnmemorized, setOnlyUnmemorized] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (initialArticleNo && initialArticleNo >= 1 && initialArticleNo <= MECELLE_100_ARTICLES.length) {
      setSelectedNo(initialArticleNo)
      setMode('booklet')
      setCategoryFilter('all')
    }
  }, [initialArticleNo])

  // Hydrate persisted progress from user.db if available
  useEffect(() => {
    if (typeof window.api?.getSetting !== 'function') return
    window.api
      .getSetting(MECELLE_PROGRESS_KEY)
      .then((raw) => {
        if (!raw) return
        const parsed = JSON.parse(raw) as MecelleProgressMap
        if (parsed && typeof parsed === 'object') {
          setProgress((cur) => ({ ...parsed, ...cur }))
        }
      })
      .catch(() => undefined)
  }, [])

  const memorizedCount = useMemo(
    () => Object.values(progress).filter((v) => v === 'memorized').length,
    [progress]
  )
  const reviewCount = useMemo(
    () => Object.values(progress).filter((v) => v === 'review').length,
    [progress]
  )
  const progressPct = Math.round((memorizedCount / MECELLE_100_ARTICLES.length) * 100)

  // Daily 1-article suggestion (1..100 rotating by day)
  const dailyArticleNo = useMemo(() => {
    const dayIndex = Math.floor(Date.now() / 86_400_000) % 100
    return dayIndex + 1
  }, [])

  const filteredArticles = useMemo(() => {
    return MECELLE_100_ARTICLES.filter((a) => {
      if (categoryFilter !== 'all' && a.category !== categoryFilter) return false
      if (onlyUnmemorized && progress[a.no] === 'memorized') return false
      if (!search.trim()) return true
      const q = search.trim().toLocaleLowerCase('tr-TR')
      return (
        String(a.no) === q ||
        `madde ${a.no}`.includes(q) ||
        a.arabic.includes(search.trim()) ||
        a.translit.toLocaleLowerCase('tr-TR').includes(q) ||
        a.ottoman.toLocaleLowerCase('tr-TR').includes(q) ||
        a.turkish.toLocaleLowerCase('tr-TR').includes(q) ||
        a.commentary.toLocaleLowerCase('tr-TR').includes(q) ||
        a.examples.classic.toLocaleLowerCase('tr-TR').includes(q) ||
        a.examples.modern.toLocaleLowerCase('tr-TR').includes(q)
      )
    })
  }, [categoryFilter, onlyUnmemorized, progress, search])

  const activeArticle = useMemo(() => {
    return getMecelleArticle(selectedNo) ?? MECELLE_100_ARTICLES[0]
  }, [selectedNo])

  const activeIndexInFiltered = filteredArticles.findIndex((a) => a.no === activeArticle.no)

  function setArticleStatus(no: number, status: 'memorized' | 'review' | null): void {
    setProgress((prev) => {
      const next = { ...prev }
      if (status === null) {
        delete next[no]
      } else {
        next[no] = status
      }
      saveMecelleProgress(next)
      return next
    })
    if (status === 'memorized') {
      void recordStudyActivity('words', 1)
    }
  }

  function goToArticle(no: number): void {
    setSelectedNo(Math.max(1, Math.min(100, no)))
    setRevealed(false)
    if (mode === 'grid') setMode('booklet')
  }

  function goNextInFiltered(): void {
    if (filteredArticles.length === 0) return
    const nextIdx = activeIndexInFiltered >= 0 ? (activeIndexInFiltered + 1) % filteredArticles.length : 0
    goToArticle(filteredArticles[nextIdx].no)
  }

  function goPrevInFiltered(): void {
    if (filteredArticles.length === 0) return
    const prevIdx =
      activeIndexInFiltered > 0 ? activeIndexInFiltered - 1 : filteredArticles.length - 1
    goToArticle(filteredArticles[prevIdx].no)
  }

  async function copyArticle(a: MecelleArticle): Promise<void> {
    const txt =
      `Mecelle Madde ${a.no}\n` +
      `${a.arabic} (${a.translit})\n` +
      `Osmanlıca: ${a.ottoman}\n` +
      `Türkçe: ${a.turkish}\n` +
      `Delil: ${a.evidence}\n` +
      `Şerh: ${a.commentary}\n` +
      `Klasik Örnek: ${a.examples.classic}\n` +
      `Güncel Örnek: ${a.examples.modern}`
    try {
      await navigator.clipboard?.writeText(txt)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore
    }
  }

  function exportMarkdown(): void {
    const target = filteredArticles.length > 0 ? filteredArticles : MECELLE_100_ARTICLES
    const md = buildMecelleBookletMarkdown(target)
    downloadTextFile(`mecelle-100-kaide-kitapcigi.md`, md)
  }

  function exportPdf(): void {
    const target = filteredArticles.length > 0 ? filteredArticles : MECELLE_100_ARTICLES
    const md = buildMecelleBookletMarkdown(target)
    printSurahReportPdf('Mecelle-i Ahkâm-ı Adliyye — 100 Küllî Kâide Şerhli Kitapçığı', md)
  }

  const activeCategoryMeta = MECELLE_CATEGORIES.find((c) => c.id === activeArticle.category)
  const activeStatus = progress[activeArticle.no]

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-16">
      {/* Header & Progress Bar */}
      <div className="home-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="obsidian-pill obsidian-pill--emerald">100 Madde · Tek Tek Şerhli</span>
              <span className="text-[11px] font-medium text-stone-500">
                Ali Haydar Efendi &amp; Ahmed ez-Zerkâ Çizgisinde
              </span>
            </div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
              Mecelle-i Ahkâm-ı Adliyye — 100 Küllî Kâide Kitapçığı
            </h1>
            <p className="text-xs text-stone-600 leading-relaxed max-w-2xl">
              Her gün bir madde ezberle: önce harekeli Arapça kâideyi gör, ardından Osmanlıca aslı, güncel Türkçesi, şer’î delili, detaylı şerhi, klasik/güncel örnekleri ve kardeş maddeleriyle kavra.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedNo(dailyArticleNo)
                setMode('booklet')
              }}
              className="rounded-lg border border-amber-500/40 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              Bugünün Maddesi (Md. {dailyArticleNo})
            </button>
            <button
              type="button"
              onClick={exportPdf}
              className="rounded-lg border border-rubric-600/40 bg-rubric-50 px-3 py-1.5 text-xs font-semibold text-rubric-700 hover:bg-rubric-100 cursor-pointer"
              title="Tüm 100 maddeyi PDF kitapçık olarak yazdır / kaydet"
            >
              PDF Kitapçık
            </button>
            <button
              type="button"
              onClick={exportMarkdown}
              className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
              title="Markdown (.md) kitapçık olarak indir"
            >
              .md İndir
            </button>
          </div>
        </div>

        {/* Memorization Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-stone-700">
              Ezber İlerlemesi: <strong className="text-emerald-700">{memorizedCount} / 100</strong> Madde (%{progressPct})
              {reviewCount > 0 ? <span className="ml-2 text-amber-700">· {reviewCount} tekrar bekliyor</span> : null}
            </span>
            <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-stone-600 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyUnmemorized}
                onChange={(e) => setOnlyUnmemorized(e.target.checked)}
                className="rounded text-emerald-700"
              />
              Sadece ezberlenmeyenleri göster
            </label>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Mode Switcher + Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-stone-200/80">
          <div className="grid w-full grid-cols-3 gap-1 sm:inline-flex sm:w-auto rounded-xl border border-stone-200 bg-stone-100 p-1 text-xs">
            <button
              type="button"
              onClick={() => setMode('booklet')}
              className={`rounded-lg px-3 py-1.5 font-semibold transition cursor-pointer ${
                mode === 'booklet' ? 'bg-rubric-700 text-white shadow-2xs' : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              Şerh &amp; Kitapçık
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('flashcard')
                setRevealed(false)
              }}
              className={`rounded-lg px-3 py-1.5 font-semibold transition cursor-pointer ${
                mode === 'flashcard' ? 'bg-rubric-700 text-white shadow-2xs' : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              Arapça → Türkçe Ezber
            </button>
            <button
              type="button"
              onClick={() => setMode('grid')}
              className={`rounded-lg px-3 py-1.5 font-semibold transition cursor-pointer ${
                mode === 'grid' ? 'bg-rubric-700 text-white shadow-2xs' : 'text-stone-700 hover:text-stone-950'
              }`}
            >
              100 Madde Fihristi
            </button>
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Madde no, Arapça, Türkçe veya örnek ara (ör. 20, zarar, örf)…"
            className="w-full sm:w-72 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 focus:border-rubric-600 focus:outline-hidden"
          />
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
              categoryFilter === 'all'
                ? 'border-rubric-600 bg-rubric-700 text-white'
                : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-rubric-400'
            }`}
          >
            Tümü (100)
          </button>
          {MECELLE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategoryFilter(cat.id)
                const first = MECELLE_100_ARTICLES.find((a) => a.category === cat.id)
                if (first) setSelectedNo(first.no)
              }}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                categoryFilter === cat.id
                  ? 'border-rubric-600 bg-rubric-700 text-white'
                  : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-rubric-400'
              }`}
            >
              {cat.title} <span className="opacity-70">({cat.rangeLabel})</span>
            </button>
          ))}
        </div>
      </div>

      {/* ================= MODE 3: 100 MADDE FIHRIST GRID ================= */}
      {mode === 'grid' && (
        <div className="home-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-base font-bold text-stone-900">
              Tüm Maddeler ({filteredArticles.length} madde listeleniyor)
            </h2>
            <div className="flex items-center gap-3 text-[11px] text-stone-500">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Ezberlendi
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Tekrar
              </span>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((a) => {
              const st = progress[a.no]
              return (
                <button
                  key={a.no}
                  type="button"
                  onClick={() => goToArticle(a.no)}
                  className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                    st === 'memorized'
                      ? 'border-emerald-500/50 bg-emerald-50/50 hover:border-emerald-600'
                      : st === 'review'
                        ? 'border-amber-400/60 bg-amber-50/50 hover:border-amber-500'
                        : 'border-stone-200 bg-white/80 hover:border-rubric-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="rounded-md bg-rubric-700 px-2 py-0.5 text-[11px] font-bold text-white">
                      Madde {a.no}
                    </span>
                    <span className="text-[10px] font-semibold text-stone-500">
                      {st === 'memorized' ? '✓ Ezberlendi' : st === 'review' ? 'Tekrar' : getMecelleCategoryTitle(a.category).split(':')[0]}
                    </span>
                  </div>
                  <p dir="rtl" lang="ar" className="font-arabic text-lg font-bold text-right text-stone-900 leading-relaxed">
                    {a.arabic}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-stone-800 line-clamp-2">{a.ottoman}</p>
                  <p className="mt-0.5 text-[11px] text-stone-500 line-clamp-2">{a.turkish}</p>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* ================= MODE 2: ARAPÇA -> TÜRKÇE FLASHCARD EZBER ================= */}
      {mode === 'flashcard' && (
        <div className="home-card p-5 sm:p-8 space-y-5 max-w-3xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-rubric-700 px-3 py-0.5 text-xs font-bold text-white">
                Madde {activeArticle.no} / 100
              </span>
              {activeCategoryMeta && (
                <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${activeCategoryMeta.badgeClass}`}>
                  {activeCategoryMeta.title}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrevInFiltered}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                ← Önceki
              </button>
              <button
                type="button"
                onClick={goNextInFiltered}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                Sonraki →
              </button>
            </div>
          </div>

          {/* Front of Card: Arabic Only First! */}
          <div className="rounded-2xl border-2 border-amber-400/50 bg-amber-50/40 p-6 sm:p-8 text-center space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-800">
              Önce Arapçasını Oku &amp; Manasını Hatırla
            </p>
            <p dir="rtl" lang="ar" className="font-arabic text-3xl sm:text-4xl font-bold leading-[2.2] text-stone-950">
              {activeArticle.arabic}
            </p>
            <p className="text-xs italic text-stone-500">{activeArticle.translit}</p>
          </div>

          {!revealed ? (
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="rounded-xl bg-rubric-700 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-rubric-800 transition cursor-pointer"
              >
                Türkçesini ve Şerhini Göster ↓
              </button>
            </div>
          ) : (
            <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
              <div className="space-y-1.5 border-b border-stone-200 pb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-rubric-700">Osmanlıca Aslı</p>
                <p className="font-serif text-base font-bold text-stone-900">“{activeArticle.ottoman}”</p>
                <p className="text-sm leading-relaxed text-stone-700">{activeArticle.turkish}</p>
              </div>
              <p className="text-xs leading-relaxed text-stone-700">
                <strong className="text-stone-900">Şerh: </strong>
                {activeArticle.commentary}
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                  <strong className="block text-emerald-900 mb-1">Klasik Fıkıh Örneği</strong>
                  <p className="text-stone-800 leading-relaxed">{activeArticle.examples.classic}</p>
                </div>
                <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3">
                  <strong className="block text-sky-900 mb-1">Günümüz Örneği</strong>
                  <p className="text-stone-800 leading-relaxed">{activeArticle.examples.modern}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => {
                    setArticleStatus(activeArticle.no, 'review')
                    goNextInFiltered()
                  }}
                  className="flex-1 rounded-xl border border-amber-400 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
                >
                  Tekrar Edeceğim →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setArticleStatus(activeArticle.no, 'memorized')
                    goNextInFiltered()
                  }}
                  className="flex-1 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
                >
                  Ezberledim ✓ Sonraki Madde
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= MODE 1: ŞERH & KİTAPÇIK OKUMA ================= */}
      {mode === 'booklet' && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left 4 cols: Scrollable Article List */}
          <aside className="lg:col-span-4 home-card p-3.5 space-y-2.5 max-h-[72vh] overflow-y-auto">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Maddeler ({filteredArticles.length})
              </span>
              <span className="text-[11px] text-stone-400">Tıkla &amp; Oku</span>
            </div>
            <div className="space-y-1.5">
              {filteredArticles.map((a) => {
                const isActive = a.no === activeArticle.no
                const st = progress[a.no]
                return (
                  <button
                    key={a.no}
                    type="button"
                    onClick={() => goToArticle(a.no)}
                    className={`w-full rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                      isActive
                        ? 'border-rubric-600 bg-rubric-50/80 shadow-2xs'
                        : 'border-stone-200 bg-white/70 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-bold ${isActive ? 'text-rubric-700' : 'text-stone-900'}`}>
                        Madde {a.no}
                      </span>
                      {st === 'memorized' ? (
                        <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                          ✓
                        </span>
                      ) : st === 'review' ? (
                        <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                          Tekrar
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-stone-700">{a.ottoman}</p>
                  </button>
                )
              })}
            </div>
          </aside>

          {/* Right 8 cols: Full Deep Commentary Page for Selected Article */}
          <article className="lg:col-span-8 home-card p-5 sm:p-7 space-y-5">
            {/* Top Navigation & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-rubric-700 px-3 py-1 text-xs font-bold text-white">
                  Madde {activeArticle.no}
                </span>
                {activeCategoryMeta && (
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${activeCategoryMeta.badgeClass}`}>
                    {activeCategoryMeta.title}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrevInFiltered}
                  className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  ← Önceki
                </button>
                <button
                  type="button"
                  onClick={goNextInFiltered}
                  className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Sonraki →
                </button>
              </div>
            </div>

            {/* Arabic Rule Hero Box */}
            <div className="rounded-2xl border border-amber-300/70 bg-amber-50/50 p-5 text-right space-y-2">
              <p dir="rtl" lang="ar" className="font-arabic text-2xl sm:text-3xl font-bold leading-[2.15] text-stone-950">
                {activeArticle.arabic}
              </p>
              <p dir="ltr" className="text-left text-xs italic text-stone-500">
                Okunuşu: <strong className="not-italic text-stone-700">{activeArticle.translit}</strong>
              </p>
            </div>

            {/* Ottoman + Modern Turkish */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rubric-700">
                  Osmanlıca Asıl Mecelle İbaresi
                </span>
                <p className="font-serif text-base font-bold text-stone-900 leading-relaxed">
                  “{activeArticle.ottoman}”
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  Günümüz Sade Türkçesi
                </span>
                <p className="text-sm font-medium text-stone-900 leading-relaxed">{activeArticle.turkish}</p>
              </div>
            </div>

            {/* Shar'i Evidence */}
            <div className="rounded-xl border border-amber-200 bg-white p-4 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                Şer’î Delili (Âyet · Hadis · Usûl)
              </span>
              <p className="text-sm text-stone-800 leading-relaxed">{activeArticle.evidence}</p>
            </div>

            {/* Detailed Commentary */}
            <div className="space-y-1.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Detaylı Şerh (Niçin Konuldu &amp; Kapsamı)
              </h2>
              <p className="text-sm sm:text-[15px] leading-[1.85] text-stone-800">{activeArticle.commentary}</p>
            </div>

            {/* Classic & Modern Examples */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-stone-200 bg-white p-4 space-y-1.5">
                <span className="inline-block rounded bg-stone-100 px-2 py-0.5 text-[10px] font-bold uppercase text-stone-700">
                  Klasik Fıkıh Örneği
                </span>
                <p className="text-xs sm:text-sm leading-relaxed text-stone-800">{activeArticle.examples.classic}</p>
              </div>
              <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-4 space-y-1.5">
                <span className="inline-block rounded bg-sky-100 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-800">
                  Günümüz Hayatı Örneği
                </span>
                <p className="text-xs sm:text-sm leading-relaxed text-stone-800">{activeArticle.examples.modern}</p>
              </div>
            </div>

            {/* Exception / Boundary */}
            <div className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-4 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800">
                İstisnası &amp; Uygulama Sınırı
              </span>
              <p className="text-xs sm:text-sm leading-relaxed text-stone-800">{activeArticle.exception}</p>
            </div>

            {/* Related Sibling Articles */}
            {activeArticle.related.length > 0 && (
              <div className="space-y-2 pt-1">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-500">
                  Kardeş Maddeler (Bağlantılı Kâideler)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {activeArticle.related.map((relNo) => {
                    const rel = getMecelleArticle(relNo)
                    return (
                      <button
                        key={relNo}
                        type="button"
                        onClick={() => goToArticle(relNo)}
                        className="rounded-lg border border-rubric-600/30 bg-rubric-50/70 px-2.5 py-1 text-xs font-semibold text-rubric-700 hover:bg-rubric-100 cursor-pointer"
                        title={rel?.ottoman}
                      >
                        Madde {relNo}
                        {rel ? `: ${rel.ottoman.slice(0, 32)}${rel.ottoman.length > 32 ? '…' : ''}` : ''} ↗
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Bottom Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setArticleStatus(activeArticle.no, activeStatus === 'memorized' ? null : 'memorized')}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    activeStatus === 'memorized'
                      ? 'bg-emerald-700 text-white'
                      : 'border border-emerald-600/40 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  {activeStatus === 'memorized' ? '✓ Ezberlendi' : 'Ezberledim İşaretle'}
                </button>
                <button
                  type="button"
                  onClick={() => setArticleStatus(activeArticle.no, activeStatus === 'review' ? null : 'review')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    activeStatus === 'review'
                      ? 'bg-amber-600 text-white'
                      : 'border border-amber-400 bg-amber-50 text-amber-900 hover:bg-amber-100'
                  }`}
                >
                  {activeStatus === 'review' ? 'Tekrar Listesinde' : 'Tekrara Ekle'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void copyArticle(activeArticle)}
                  className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  {copied ? 'Kopyalandı ✓' : 'Künyeli Kopyala'}
                </button>
                {onSummarize && (
                  <button
                    type="button"
                    onClick={() => onSummarize(buildMecelleAiPrompt(activeArticle))}
                    className="rounded-lg border border-amber-400 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100 cursor-pointer"
                  >
                    AI ile Derin Şerh
                  </button>
                )}
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  )
}
