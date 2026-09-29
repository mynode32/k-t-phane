import { useEffect, useState } from 'react'
import type { Ayah, Surah } from '../../../main/db/queries'
import { TafsirCompare } from './TafsirCompare'
import { WordDictionary } from './WordDictionary'
import { WordInfoPanel, type ActiveWord } from './WordInfoPanel'

interface TafsirScreenProps {
  selected: { surah: number; ayah: number } | null
  onAyahChange: (surah: number, ayah: number) => void
  onSummarize?: (prompt: string) => void
  onSearchRoot?: (root: string) => void
}

export function TafsirScreen({ selected, onAyahChange, onSummarize, onSearchRoot }: TafsirScreenProps): React.JSX.Element {
  const [surahs, setSurahs] = useState<Surah[]>([])
  const [ayahs, setAyahs] = useState<Ayah[]>([])
  const [activeWord, setActiveWord] = useState<ActiveWord | null>(null)
  const [dictionaryOpen, setDictionaryOpen] = useState(false)

  // No ayet chosen yet anywhere in the app -- default to the first ayah so
  // the picker and the sections below always have something to show.
  useEffect(() => {
    if (!selected) onAyahChange(1, 1)
    // Runs once on mount; onAyahChange is a stable setState-style callback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    window.api.listSurahs().then(setSurahs)
  }, [])

  useEffect(() => {
    setActiveWord(null)
    if (!selected) return
    window.api.getAyahs(selected.surah).then(setAyahs)
  }, [selected?.surah])

  function clickWord(position: number): void {
    if (!selected) return
    setActiveWord({ surah: selected.surah, ayah: selected.ayah, position, info: null })
    window.api.getWordInfo(selected.surah, selected.ayah, position).then((info) => {
      setActiveWord((current) => (current && current.position === position ? { ...current, info } : current))
    })
  }

  function goToPrevious(): void {
    if (!selected) return
    if (selected.ayah > 1) {
      onAyahChange(selected.surah, selected.ayah - 1)
      return
    }
    const prevSurah = surahs.find((s) => s.number === selected.surah - 1)
    if (prevSurah) onAyahChange(prevSurah.number, prevSurah.ayah_count)
  }

  function goToNext(): void {
    if (!selected) return
    const currentSurah = surahs.find((s) => s.number === selected.surah)
    if (currentSurah && selected.ayah < currentSurah.ayah_count) {
      onAyahChange(selected.surah, selected.ayah + 1)
      return
    }
    const nextSurah = surahs.find((s) => s.number === selected.surah + 1)
    if (nextSurah) onAyahChange(nextSurah.number, 1)
  }

  const currentSurah = selected ? surahs.find((s) => s.number === selected.surah) : undefined
  const currentAyah = selected ? ayahs.find((a) => a.ayah === selected.ayah) : undefined
  const isFirstAyah = selected?.surah === 1 && selected.ayah === 1
  const isLastAyah = selected ? surahs.length > 0 && !surahs.find((s) => s.number === selected.surah + 1) && !!currentSurah && selected.ayah >= currentSurah.ayah_count : true

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3 border-b border-stone-300 pb-4">
        <button
          type="button"
          disabled={isFirstAyah}
          onClick={goToPrevious}
          className="rounded-sm border border-stone-300 px-3 py-1.5 text-xs uppercase tracking-wide text-rubric-700 hover:bg-stone-200 disabled:pointer-events-none disabled:opacity-30"
        >
          ◀ Önceki ayet
        </button>
        <div className="flex items-center gap-2">
          <select
            aria-label="Sure seç"
            value={selected?.surah ?? 1}
            onChange={(e) => onAyahChange(Number(e.target.value), 1)}
            className="rounded-sm border border-stone-300 bg-stone-50 px-2 py-1 text-sm text-stone-700"
          >
            {surahs.map((s) => (
              <option key={s.number} value={s.number}>
                {s.number}. {s.name_tr}
              </option>
            ))}
          </select>
          <select
            aria-label="Ayet seç"
            value={selected?.ayah ?? 1}
            onChange={(e) => selected && onAyahChange(selected.surah, Number(e.target.value))}
            className="rounded-sm border border-stone-300 bg-stone-50 px-2 py-1 text-sm text-stone-700"
          >
            {Array.from({ length: currentSurah?.ayah_count ?? 1 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          disabled={isLastAyah}
          onClick={goToNext}
          className="rounded-sm border border-stone-300 px-3 py-1.5 text-xs uppercase tracking-wide text-rubric-700 hover:bg-stone-200 disabled:pointer-events-none disabled:opacity-30"
        >
          Sonraki ayet ▶
        </button>
      </div>

      <div className={dictionaryOpen ? 'mb-2' : 'mb-6 border-b border-stone-300 pb-4'}>
        <button
          type="button"
          onClick={() => setDictionaryOpen((open) => !open)}
          className="rounded-sm border border-stone-300 px-3 py-1.5 text-xs uppercase tracking-wide text-rubric-700 hover:bg-stone-200"
        >
          {dictionaryOpen ? 'Sözlüğü Gizle' : 'Sözlükte Ara (Arapça Klavye)'}
        </button>
      </div>
      {dictionaryOpen ? <WordDictionary /> : null}

      {currentAyah ? (
        <div className="mb-6 border-b border-stone-300 pb-6">
          <p
            dir="rtl"
            className="text-right font-arabic leading-[2.15] text-stone-950"
            style={{ fontSize: 'calc(2rem * var(--arabic-scale, 1.2))' }}
          >
            {currentAyah.text_uthmani.split(/\s+/).map((word, i) => (
              <span
                key={i}
                onClick={() => clickWord(i + 1)}
                className="cursor-pointer rounded-sm hover:bg-gold-600/20"
              >
                {word}{' '}
              </span>
            ))}
          </p>
          {activeWord ? (
            <div className="mt-4 rounded-sm border border-gold-600/40 bg-mushaf-100 px-3 py-2">
              <WordInfoPanel word={activeWord} onSearchRoot={onSearchRoot} />
            </div>
          ) : null}
        </div>
      ) : null}

      <TafsirCompare selected={selected} ayahText={currentAyah?.text_uthmani} onSummarize={onSummarize} />
    </div>
  )
}
