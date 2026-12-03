import { useEffect, useState } from 'react'
import type { AsbabAlNuzulEntry, Surah } from '../../../main/db/queries'

interface AsbabNuzulBrowserProps {
  surahs: Surah[]
  onGoToAyah: (surah: number, ayah: number) => void
}

export function AsbabNuzulBrowser({ surahs, onGoToAyah }: AsbabNuzulBrowserProps): React.JSX.Element {
  const [entries, setEntries] = useState<AsbabAlNuzulEntry[]>([])
  const [selectedSurah, setSelectedSurah] = useState<number>(0)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    setLoading(true)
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

  const filtered = entries.filter((e) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return (
      e.text_tr.toLowerCase().includes(q) ||
      (e.source && e.source.toLowerCase().includes(q)) ||
      (e.text_ar && e.text_ar.includes(searchQuery))
    )
  })

  function getSurahName(num: number): string {
    const s = surahs.find((item) => item.number === num)
    return s ? `${s.number}. ${s.name_tr}` : `${num}. Sûre`
  }

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="rounded-lg border border-amber-300/80 bg-linear-to-r from-amber-50 via-amber-100/50 to-stone-50 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-amber-950 flex items-center gap-2">
              <span>Esbâb-ı Nüzûl Ansiklopedisi (İniş Sebepleri Külliyatı)</span>
            </h2>
            <p className="mt-1 text-xs text-amber-800 leading-relaxed">
              İmam Vâhidî (<em>Esbâb-ı Nüzûli&apos;l-Kur&apos;ân</em>) ve İmam Celâleddin es-Süyûtî (<em>Lübâbü&apos;n-Nukûl</em>) klasik
              kaynaklarından derlenen, âyetlerin iniş şartları, sebepleri ve tarihî arka planları.
            </p>
          </div>
          <span className="rounded-full bg-amber-200/80 border border-amber-300 px-3 py-1 text-xs font-semibold text-amber-900">
            {filtered.length} Rivayet
          </span>
        </div>

        {/* Filter Controls */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-amber-950">
            <span>Sûre:</span>
            <select
              value={selectedSurah}
              onChange={(e) => setSelectedSurah(Number(e.target.value))}
              className="rounded border border-amber-300 bg-white px-2.5 py-1 text-xs text-stone-800 shadow-2xs"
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
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Olay veya nüzul sebebi ara (örn: Kıble, Bedir, Uhud, İfk, Hira, Ramazan...)"
              className="w-full rounded border border-amber-300 bg-white px-3 py-1 text-xs text-stone-800 placeholder-stone-400 shadow-2xs"
            />
          </div>

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="rounded bg-amber-200 px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-300"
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
        <div className="rounded border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          Arama kriterine uygun iniş sebebi kaydı bulunamadı.
        </div>
      ) : (
        /* Results Cards Grid */
        <div className="space-y-4">
          {filtered.map((entry) => (
            <article
              key={entry.id}
              className="rounded-lg border border-amber-200 bg-white p-5 shadow-xs transition hover:border-amber-400 hover:shadow-md"
            >
              {/* Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-100 pb-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-950 border border-amber-200">
                    {getSurahName(entry.surah)}
                  </span>
                  <span className="text-xs font-semibold text-stone-600">
                    {entry.ayah_from === entry.ayah_to
                      ? `${entry.ayah_from}. Âyet`
                      : `${entry.ayah_from} - ${entry.ayah_to}. Âyetler`}
                  </span>
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600 border border-stone-200">
                    {entry.source}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onGoToAyah(entry.surah, entry.ayah_from)}
                  className="inline-flex items-center gap-1 rounded bg-amber-700 px-3 py-1 text-xs font-semibold text-white shadow-2xs hover:bg-amber-800 transition"
                >
                  <span>Mushaf&apos;ta Âyeti Aç</span>
                  <span>→</span>
                </button>
              </div>

              {/* Arabic narration (if present) */}
              {entry.text_ar ? (
                <div className="mb-3 rounded-xl bg-mushaf-50/90 p-4 border border-amber-200/80 shadow-2xs" dir="rtl" lang="ar">
                  <p className="font-arabic text-lg sm:text-xl text-right leading-[2.4] text-stone-900 font-medium">
                    {entry.text_ar}
                  </p>
                </div>
              ) : null}

              {/* Turkish explanation */}
              <div className="text-sm sm:text-base leading-relaxed text-stone-900 font-medium">
                <p className="whitespace-pre-line">{entry.text_tr}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
