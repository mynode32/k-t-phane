import { useEffect, useState } from 'react'
import type { RootOccurrence } from '../../../main/db/queries'

interface RootSearchProps {
  onGoToAyah: (surah: number, ayah: number) => void
  initialRoot?: string | null
}

export function RootSearch({ onGoToAyah, initialRoot }: RootSearchProps): React.JSX.Element {
  const [root, setRoot] = useState('')
  const [results, setResults] = useState<RootOccurrence[] | null>(null)

  function search(value: string): void {
    const r = value.trim()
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

  return (
    <div>
      <div className="mb-6 border-b border-stone-300 pb-4">
        <p className="text-xs tracking-wider text-stone-400">KÖK ARAMA</p>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            placeholder="Kök yazın (ör. كتب)…"
            value={root}
            onChange={(e) => setRoot(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') search(root)
            }}
            dir="rtl"
            className="flex-1 rounded-sm border border-stone-300 bg-stone-50 px-3 py-2 text-right font-arabic text-lg"
          />
          <button
            type="button"
            onClick={() => search(root)}
            className="rounded-sm border border-stone-300 px-4 py-2 text-xs uppercase tracking-wide hover:bg-stone-200"
          >
            Ara
          </button>
        </div>
      </div>

      {results === null ? (
        <p className="text-sm text-stone-500">
          Bir kök yazıp arayın; o kökten türeyen kelimelerin Kur'an'da geçtiği her yer listelenir.
        </p>
      ) : results.length === 0 ? (
        <p className="text-sm text-stone-500">Bu kökten Kur'an'da bir kelime bulunamadı.</p>
      ) : (
        <ul className="space-y-2">
          {results.map((r) => (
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
      )}
    </div>
  )
}
