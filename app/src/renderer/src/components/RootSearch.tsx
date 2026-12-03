import { useEffect, useMemo, useState } from 'react'
import type { RootOccurrence } from '../../../main/db/queries'

interface RootSearchProps {
  onGoToAyah: (surah: number, ayah: number) => void
  initialRoot?: string | null
}

const SAMPLE_ROOTS = ['كتب', 'رحم', 'علم', 'صبر', 'حكم', 'ذكر', 'شكر', 'هدي']

export function RootSearch({ onGoToAyah, initialRoot }: RootSearchProps): React.JSX.Element {
  const [root, setRoot] = useState('')
  const [results, setResults] = useState<RootOccurrence[] | null>(null)
  const [selectedForm, setSelectedForm] = useState<string | null>(null)

  function search(value: string): void {
    const r = value.trim()
    setSelectedForm(null)
    if (!r) {
      setResults(null)
      return
    }
    window.api.searchByRoot(r).then(setResults)
  }

  useEffect(() => {
    if (!initialRoot) return
    setRoot(initialRoot)
    search(initialRoot)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialRoot])

  const derivativeTree = useMemo(() => {
    if (!results || results.length === 0) return []
    const counts = new Map<string, { form: string; count: number; surahs: Set<number> }>()
    for (const r of results) {
      const form = r.text_ar.trim()
      const existing = counts.get(form)
      if (existing) {
        existing.count += 1
        existing.surahs.add(r.surah)
      } else {
        counts.set(form, { form, count: 1, surahs: new Set([r.surah]) })
      }
    }
    return [...counts.values()]
      .sort((a, b) => b.count - a.count)
      .map((item) => ({ form: item.form, count: item.count, surahCount: item.surahs.size }))
  }, [results])

  const filteredResults = useMemo(() => {
    if (!results) return null
    if (!selectedForm) return results
    return results.filter((r) => r.text_ar.trim() === selectedForm)
  }, [results, selectedForm])

  return (
    <div>
      <div className="mb-6 border-b border-stone-300 pb-4">
        <p className="text-xs tracking-wider text-stone-400">KÖK ARAMA & TÜREV AĞACI</p>
        <div className="mt-2 flex gap-2">
          <div className="relative min-w-0 flex-1">
            {!root && (
              <span
                aria-hidden="true"
                dir="ltr"
                className="pointer-events-none absolute inset-y-0 left-3 z-10 flex items-center text-sm text-stone-400 select-none"
              >
                <span dir="ltr">
                  Kök yazın (ör.{' '}
                  <span dir="rtl" className="inline-block font-arabic text-base leading-none">
                    كتب
                  </span>
                  {'\u200E'})…
                </span>
              </span>
            )}
            <input
              type="text"
              placeholder="Kök yazın (ör. كتب)…"
              value={root}
              onChange={(e) => setRoot(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') search(root)
              }}
              dir={/[\u0600-\u06FF]/.test(root) ? 'rtl' : 'ltr'}
              className={`w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 ${
                !root ? 'root-search-input--empty' : ''
              } ${
                /[\u0600-\u06FF]/.test(root) ? 'text-right font-arabic text-lg' : 'text-left font-sans text-sm'
              }`}
            />
          </div>
          <button
            type="button"
            onClick={() => search(root)}
            className="rounded-sm border border-stone-300 px-4 py-2 text-xs uppercase tracking-wide hover:bg-stone-200"
          >
            Ara
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-stone-400">Örnek kökler:</span>
          {SAMPLE_ROOTS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setRoot(sample)
                search(sample)
              }}
              className="rounded border border-stone-200 bg-stone-50 px-2 py-0.5 font-arabic text-sm text-stone-700 hover:border-rubric-600 hover:text-rubric-700"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {filteredResults === null ? (
        <p className="text-sm text-stone-500">
          Bir kök yazıp arayın; o kökten türeyen kelimelerin türev ağacı ve Kur'an'da geçtiği her yer listelenir.
        </p>
      ) : filteredResults.length === 0 ? (
        <p className="text-sm text-stone-500">Bu kökten Kur'an'da bir kelime bulunamadı.</p>
      ) : (
        <div className="space-y-4">
          {/* Derivative Tree Panel */}
          {derivativeTree.length > 0 && (
            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-600">
                  Kök Türev Ağacı · {derivativeTree.length} farklı biçim · {results?.length ?? 0} geçiş
                </p>
                {selectedForm && (
                  <button
                    type="button"
                    onClick={() => setSelectedForm(null)}
                    className="text-[11px] font-semibold text-rubric-700 hover:underline"
                  >
                    Filtreyi temizle (Tümü)
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {derivativeTree.slice(0, 24).map((item) => {
                  const active = selectedForm === item.form
                  return (
                    <button
                      key={item.form}
                      type="button"
                      onClick={() => setSelectedForm((cur) => (cur === item.form ? null : item.form))}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 transition cursor-pointer ${
                        active
                          ? 'border-rubric-600 bg-rubric-700 text-white'
                          : 'border-stone-200 bg-white text-stone-800 hover:border-rubric-500'
                      }`}
                    >
                      <span dir="rtl" className="font-arabic text-base leading-none">
                        {item.form} ({item.count})
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <ul className="space-y-2">
            {filteredResults.map((r) => (
              <li
                key={`${r.surah}-${r.ayah}-${r.word_position}`}
                className="flex items-center justify-between gap-3 border-t border-stone-300 pt-2"
              >
                <p dir="rtl" className="font-arabic text-xl text-stone-800">
                  {r.text_ar}
                </p>
                <button
                  type="button"
                  onClick={() => onGoToAyah(r.surah, r.ayah)}
                  className="shrink-0 text-xs uppercase text-rubric-700 hover:underline"
                >
                  {r.surah}:{r.ayah} — Git
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
