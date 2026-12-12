import { useEffect, useState } from 'react'
import type { AsbabAlNuzulEntry, Surah } from '../../../main/db/queries'

interface AsbabNuzulBrowserProps {
  surahs: Surah[]
  onGoToAyah: (surah: number, ayah: number) => void
}

type AsbabFilterMode = 'all' | 'sahih' | 'wahidi' | 'turkish'

function isSahihEntry(entry: AsbabAlNuzulEntry): boolean {
  const s = (entry.source || '').toLowerCase()
  return s.includes('sahîh') || s.includes('sahih') || s.includes('müsned') || s.includes('buhârî') || s.includes('müslim')
}

function isWahidiHumaydanEntry(entry: AsbabAlNuzulEntry): boolean {
  return (entry.source || '').includes('Humeydân')
}

function isCuratedTurkishEntry(entry: AsbabAlNuzulEntry): boolean {
  return !isWahidiHumaydanEntry(entry) && !(entry.source || '').includes('Mukbil')
}

export function AsbabNuzulBrowser({ surahs, onGoToAyah }: AsbabNuzulBrowserProps): React.JSX.Element {
  const [entries, setEntries] = useState<AsbabAlNuzulEntry[]>([])
  const [selectedSurah, setSelectedSurah] = useState<number>(0)
  const [sourceFilter, setSourceFilter] = useState<AsbabFilterMode>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [visibleCount, setVisibleCount] = useState<number>(30)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    setLoading(true)
    setVisibleCount(30)
    if (window.api.listAllAsbabAlNuzul) {
      window.api
        .listAllAsbabAlNuzul(selectedSurah > 0 ? selectedSurah : undefined)
        .then((data) => {
          setEntries(data || [])
          setLoading(false)
        })
        .catch(() => {
          setEntries([])
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [selectedSurah])

  const counts = {
    all: entries.length,
    sahih: entries.filter(isSahihEntry).length,
    wahidi: entries.filter(isWahidiHumaydanEntry).length,
    turkish: entries.filter(isCuratedTurkishEntry).length
  }

  const filtered = entries.filter((e) => {
    if (sourceFilter === 'sahih' && !isSahihEntry(e)) return false
    if (sourceFilter === 'wahidi' && !isWahidiHumaydanEntry(e)) return false
    if (sourceFilter === 'turkish' && !isCuratedTurkishEntry(e)) return false
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return (
      e.text_tr.toLowerCase().includes(q) ||
      (e.source && e.source.toLowerCase().includes(q)) ||
      (e.text_ar && e.text_ar.includes(searchQuery))
    )
  })

  const visibleEntries = filtered.slice(0, visibleCount)

  function getSurahName(num: number): string {
    const s = surahs.find((item) => item.number === num)
    return s ? `${s.number}. ${s.name_tr}` : `${num}. Sûre`
  }

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="rounded-xl border border-amber-300/80 dark:border-stone-700 bg-linear-to-r from-amber-50 via-amber-100/50 to-stone-50 dark:from-stone-900 dark:via-stone-900 dark:to-stone-900 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-amber-950 dark:text-amber-200 flex items-center gap-2">
              <span>Esbâb-ı Nüzûl Külliyatı (İniş Sebepleri)</span>
            </h2>
            <p className="mt-1 text-xs text-amber-800 dark:text-stone-400 leading-relaxed">
              İmam el-Vâhidî (<em>Esbâb-ı Nüzûli&apos;l-Kur&apos;ân · Humeydân tahkîki</em>), Mukbil b. Hâdî el-Vâdiî (<em>es-Sahîhu&apos;l-Müsned · Sahîh Sened</em>) ve klasik Türkçe özetlerden derlenen âyet iniş sebepleri.
            </p>
          </div>
          <span className="rounded-full bg-amber-200/80 dark:bg-amber-900/40 border border-amber-300 dark:border-amber-700/60 px-3 py-1 text-xs font-semibold text-amber-900 dark:text-amber-200">
            {filtered.length} Rivayet
          </span>
        </div>

        {/* Source / Authenticity Filter Pills */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Esbâb-ı Nüzûl kaynak filtresi">
          {(
            [
              { id: 'all', label: `Tümü (${counts.all})` },
              { id: 'sahih', label: `✓ Sadece Sahîh Sened (${counts.sahih})` },
              { id: 'wahidi', label: `el-Vâhidî · Humeydân (${counts.wahidi})` },
              { id: 'turkish', label: `Türkçe Özetler (${counts.turkish})` }
            ] as const
          ).map((tab) => {
            const active = sourceFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSourceFilter(tab.id)
                  setVisibleCount(30)
                }}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? tab.id === 'sahih'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-amber-700 text-white shadow-xs'
                    : 'border border-amber-300/80 dark:border-stone-700 bg-white/80 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-amber-100/70 dark:hover:bg-stone-700'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Filter Controls */}
        <div className="mt-3.5 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-amber-950 dark:text-stone-300">
            <span>Sûre:</span>
            <select
              value={selectedSurah}
              onChange={(e) => setSelectedSurah(Number(e.target.value))}
              className="rounded-lg border border-amber-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1.5 text-xs text-stone-800 dark:text-stone-100 shadow-2xs"
            >
              <option value="0">Tüm Sûreler (Genel Liste)</option>
              {surahs.map((s) => (
                <option key={s.number} value={s.number}>
                  {s.number}. {s.name_tr} ({s.name_ar})
                </option>
              ))}
            </select>
          </label>

          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setVisibleCount(30)
              }}
              placeholder="Olay, sahabe veya Arapça/Türkçe ifade ara (örn: Kıble, Bedir, Uhud, جبريل...)"
              className="w-full rounded-lg border border-amber-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-3 py-1.5 text-xs text-stone-800 dark:text-stone-100 placeholder-stone-400 shadow-2xs"
            />
          </div>

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="rounded-lg bg-amber-200 dark:bg-stone-700 px-2.5 py-1.5 text-xs font-medium text-amber-900 dark:text-stone-200 hover:bg-amber-300 cursor-pointer"
            >
              Temizle
            </button>
          )}
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="p-8 text-center text-sm text-stone-500">İniş sebepleri yükleniyor…</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-8 text-center text-sm text-stone-500">
          Arama kriterine uygun iniş sebebi kaydı bulunamadı.
        </div>
      ) : (
        /* Results Cards Grid */
        <div className="space-y-4">
          {visibleEntries.map((entry) => {
            const sahih = isSahihEntry(entry)
            return (
              <article
                key={entry.id}
                className="rounded-xl border border-amber-200 dark:border-stone-800 bg-white dark:bg-stone-900/90 p-5 shadow-xs transition hover:border-amber-400 dark:hover:border-amber-700/70 hover:shadow-md"
              >
                {/* Card Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-100 dark:border-stone-800 pb-3 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-amber-100 dark:bg-amber-900/40 px-2.5 py-1 text-xs font-bold text-amber-950 dark:text-amber-200 border border-amber-200 dark:border-amber-700/50">
                      {getSurahName(entry.surah)}
                    </span>
                    <span className="text-xs font-semibold text-stone-600 dark:text-stone-300">
                      {entry.ayah_from === entry.ayah_to
                        ? `${entry.ayah_from}. Âyet`
                        : `${entry.ayah_from} - ${entry.ayah_to}. Âyetler`}
                    </span>
                    {sahih ? (
                      <span className="rounded-full bg-emerald-100 dark:bg-emerald-900/40 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/60">
                        ✓ Sahîh Sened
                      </span>
                    ) : null}
                    <span className="rounded-full bg-stone-100 dark:bg-stone-800 px-2 py-0.5 text-[11px] font-medium text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                      {entry.source}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onGoToAyah(entry.surah, entry.ayah_from)}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-700 px-3 py-1 text-xs font-semibold text-white shadow-2xs hover:bg-amber-800 transition cursor-pointer"
                  >
                    <span>Mushaf&apos;ta Âyeti Aç</span>
                    <span>→</span>
                  </button>
                </div>

                {/* Arabic narration (if present) */}
                {entry.text_ar ? (
                  <div className="mb-3 rounded-xl bg-mushaf-50/90 dark:bg-stone-950/80 p-4 border border-amber-200/80 dark:border-stone-800 shadow-2xs" dir="rtl" lang="ar">
                    <p className="font-arabic text-lg sm:text-xl text-right leading-[2.3] text-stone-900 dark:text-stone-100 font-medium whitespace-pre-line">
                      {entry.text_ar}
                    </p>
                  </div>
                ) : null}

                {/* Turkish explanation */}
                <div className="text-sm sm:text-base leading-relaxed text-stone-800 dark:text-stone-200">
                  <p className="whitespace-pre-line">{entry.text_tr}</p>
                </div>
              </article>
            )
          })}

          {visibleCount < filtered.length ? (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 30)}
                className="rounded-xl border border-amber-300 dark:border-stone-700 bg-amber-50 dark:bg-stone-800 px-5 py-2 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-stone-700 transition cursor-pointer"
              >
                Daha Fazla Rivayet Göster ({filtered.length - visibleCount} kaldı)
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}
