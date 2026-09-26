import { useEffect, useState } from 'react'
import type { Ayah, Surah } from '../../../main/db/queries'

interface QuranReaderProps {
  selected: { surah: number; ayah: number } | null
  onAyahSelect: (surah: number, ayah: number) => void
}

export function QuranReader({ selected, onAyahSelect }: QuranReaderProps): React.JSX.Element {
  const [surahs, setSurahs] = useState<Surah[]>([])
  const [currentSurah, setCurrentSurah] = useState(1)
  const [ayahs, setAyahs] = useState<Ayah[]>([])

  useEffect(() => {
    window.api.listSurahs().then(setSurahs)
    window.api.getReadingProgress().then((progress) => {
      if (progress) setCurrentSurah(progress.surah)
    })
  }, [])

  useEffect(() => {
    window.api.getAyahs(currentSurah).then(setAyahs)
  }, [currentSurah])

  const canGoPrev = currentSurah > 1
  const canGoNext = currentSurah < surahs.length

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => setCurrentSurah((s) => s - 1)}
          className="rounded border px-3 py-1 text-sm disabled:opacity-40"
        >
          Önceki sure
        </button>
        <select
          value={currentSurah}
          onChange={(e) => setCurrentSurah(Number(e.target.value))}
          className="rounded border px-2 py-1"
        >
          {surahs.map((s) => (
            <option key={s.number} value={s.number}>
              {s.number}. {s.name_tr}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={!canGoNext}
          onClick={() => setCurrentSurah((s) => s + 1)}
          className="rounded border px-3 py-1 text-sm disabled:opacity-40"
        >
          Sonraki sure
        </button>
      </div>
      <ul dir="rtl" className="space-y-3 text-right font-serif text-2xl leading-loose">
        {ayahs.map((a) => (
          <li
            key={a.ayah}
            onClick={() => {
              onAyahSelect(a.surah, a.ayah)
              window.api.setReadingProgress(a.surah, a.ayah)
            }}
            className={`cursor-pointer rounded p-2 hover:bg-amber-50 ${
              selected?.surah === a.surah && selected.ayah === a.ayah ? 'bg-amber-100' : ''
            }`}
          >
            {a.text_uthmani} <span className="text-base text-stone-400">﴿{a.ayah}﴾</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
