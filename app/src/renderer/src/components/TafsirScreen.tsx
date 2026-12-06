import { useEffect, useState } from 'react'
import type { Ayah, Surah, AsbabAlNuzulEntry } from '../../../main/db/queries'
import { TafsirCompare } from './TafsirCompare'
import type { TafsirGoTo } from './TafsirCompare'
import { WordDictionary } from './WordDictionary'
import { WordInfoPanel, type ActiveWord } from './WordInfoPanel'
import { AudioReciterPlayer } from './AudioReciterPlayer'
import { MealCompareDrawer } from './MealCompareDrawer'
import { tokenizeAyahWords } from '../utils/ayahWords'

interface TafsirScreenProps {
  selected: { surah: number; ayah: number } | null
  goTo?: TafsirGoTo | null
  onAyahChange: (surah: number, ayah: number) => void
  onSummarize?: (prompt: string) => void
  onSearchRoot?: (root: string) => void
}

export function TafsirScreen({ selected, goTo, onAyahChange, onSummarize, onSearchRoot }: TafsirScreenProps): React.JSX.Element {
  const [surahs, setSurahs] = useState<Surah[]>([])
  const [ayahs, setAyahs] = useState<Ayah[]>([])
  const [activeWord, setActiveWord] = useState<ActiveWord | null>(null)
  const [dictionaryOpen, setDictionaryOpen] = useState(false)
  const [audioOpen, setAudioOpen] = useState(false)
  const [compareMealsOpen, setCompareMealsOpen] = useState(false)
  const [asbab, setAsbab] = useState<AsbabAlNuzulEntry | null>(null)

  const [asbabOpen, setAsbabOpen] = useState(false)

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
    window.api.getAsbabAlNuzul?.(selected.surah, selected.ayah).then((res) => {
      setAsbab(Array.isArray(res) && res.length > 0 ? res[0] : null)
    })
  }, [selected?.surah, selected?.ayah])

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
    <div className="tafsir-screen max-w-5xl mx-auto">
      {/* Unified Elegant Header: Navigation & Tools in Harmony */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3.5">
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
          <button
            type="button"
            disabled={isFirstAyah}
            onClick={goToPrevious}
            className="order-2 sm:order-1 whitespace-nowrap rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium uppercase tracking-wide text-rubric-700 hover:bg-stone-100 disabled:opacity-30 transition shadow-2xs"
          >
            ◀ Önceki ayet
          </button>
          <div className="order-1 col-span-2 flex items-center gap-1.5 sm:order-2 sm:col-span-1">
            <select
              aria-label="Sure seç"
              value={selected?.surah ?? 1}
              onChange={(e) => onAyahChange(Number(e.target.value), 1)}
              className="min-w-0 flex-1 sm:flex-initial rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-800 shadow-2xs"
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
              className="w-20 sm:w-auto shrink-0 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-800 shadow-2xs"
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
            className="order-3 whitespace-nowrap rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium uppercase tracking-wide text-rubric-700 hover:bg-stone-100 disabled:opacity-30 transition shadow-2xs"
          >
            Sonraki ayet ▶
          </button>
        </div>

        {/* Study Tools Pill Bar */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setAudioOpen((open) => !open)}
            className={`rounded-lg border px-3 py-1.5 font-medium transition cursor-pointer ${
              audioOpen
                ? 'border-rubric-600 bg-rubric-50 text-rubric-700 font-semibold'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
            }`}
          >
            {audioOpen ? 'Tilaveti Gizle' : 'Sesli Tilavet'}
          </button>

          <button
            type="button"
            onClick={() => setCompareMealsOpen((open) => !open)}
            className={`rounded-lg border px-3 py-1.5 font-medium transition cursor-pointer ${
              compareMealsOpen
                ? 'border-rubric-600 bg-rubric-50 text-rubric-700 font-semibold'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
            }`}
          >
            {compareMealsOpen ? 'Çoklu Meali Gizle' : 'Meal Karşılaştır'}
          </button>

          <button
            type="button"
            onClick={() => setDictionaryOpen((open) => !open)}
            className={`rounded-lg border px-3 py-1.5 font-medium transition cursor-pointer ${
              dictionaryOpen
                ? 'border-rubric-600 bg-rubric-50 text-rubric-700 font-semibold'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
            }`}
          >
            {dictionaryOpen ? 'Sözlüğü Gizle' : 'Sözlükte Ara'}
          </button>
        </div>
      </div>

      {dictionaryOpen ? <div className="mb-5"><WordDictionary /></div> : null}

      {/* Main Focus: The Holy Verse with Respect and Calm */}
      {currentAyah ? (
        <div className="tafsir-ayah mb-6 rounded-2xl bg-mushaf-50/60 dark:bg-stone-900/60 p-6 text-center border border-stone-200/60 dark:border-stone-800/60 shadow-2xs">
          <p
            dir="rtl"
            className="reader-arabic font-arabic leading-[2.4] text-stone-950 dark:text-stone-100"
            style={{ fontSize: 'var(--arabic-display)' }}
          >
            {tokenizeAyahWords(currentAyah.text_uthmani, currentAyah.surah, currentAyah.ayah, true).map((tok, i) => {
              if (tok.position === null) {
                return (
                  <span key={i} className="text-amber-700/80 mx-0.5 select-none">
                    {tok.text}{' '}
                  </span>
                )
              }
              const wordPos = tok.position
              return (
                <span
                  key={i}
                  onClick={() => clickWord(tok.targetSurah, tok.targetAyah, wordPos)}
                  className="cursor-pointer rounded-sm hover:bg-gold-600/20 transition-colors"
                >
                  {tok.text}{' '}
                </span>
              )
            })}
          </p>

          {activeWord ? (
            <div className="mt-4 rounded-xl border border-gold-600/30 bg-mushaf-100/80 px-4 py-2.5 text-left">
              <WordInfoPanel word={activeWord} onSearchRoot={onSearchRoot} />
            </div>
          ) : null}

          {/* Audio Reciter Drawer - Sits right below the verse */}
          {audioOpen && selected ? (
            <div className="mt-4 text-left">
              <AudioReciterPlayer
                surah={selected.surah}
                surahName={currentSurah?.name_tr}
                currentAyah={selected.ayah}
                totalAyahs={currentSurah?.ayah_count ?? ayahs.length}
                onAyahChange={(ayah) => onAyahChange(selected.surah, ayah)}
              />
            </div>
          ) : null}

          {/* Multi-Meal Comparison Drawer - Sits right below the verse */}
          {compareMealsOpen && selected ? (
            <div className="mt-4 text-left">
              <MealCompareDrawer
                surah={selected.surah}
                ayah={selected.ayah}
                surahName={currentSurah?.name_tr}
                ayahText={currentAyah?.text_uthmani}
                onClose={() => setCompareMealsOpen(false)}
              />
            </div>
          ) : null}

          {/* Asbab al-Nuzul - Elegant Collapsible Accordion */}
          {asbab ? (
            <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50/70 dark:bg-stone-850 p-4 text-left font-sans transition">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setAsbabOpen((o) => !o)}
                  className="flex items-center gap-2 font-semibold text-xs text-stone-800 hover:text-rubric-700 transition cursor-pointer"
                >
                  <span>Esbâb-ı Nüzûl (Âyetin İniş Sebebi)</span>
                  <span className="text-[11px] font-normal text-stone-500">
                    {asbabOpen ? 'Gizle' : 'Oku'}
                  </span>
                </button>
                {asbab.source ? (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-stone-200/60 dark:bg-stone-700 text-stone-700 dark:text-stone-300">
                    Kaynak: {asbab.source}
                  </span>
                ) : null}
              </div>

              {asbabOpen ? (
                <div className="mt-3 pt-3 border-t border-stone-200 dark:border-stone-700">
                  {asbab.text_ar ? (
                    <div
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-lg text-right leading-[2.2] text-stone-900 dark:text-stone-100 mb-2.5 p-3 rounded-lg bg-mushaf-50/70 dark:bg-stone-900 border border-stone-200/60 dark:border-stone-700"
                    >
                      {asbab.text_ar}
                    </div>
                  ) : null}
                  <div className="text-sm leading-relaxed text-stone-800 dark:text-stone-200 font-sans">
                    {asbab.text_tr}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      <TafsirCompare selected={selected} goTo={goTo} ayahText={currentAyah?.text_uthmani} onSummarize={onSummarize} />
    </div>
  )
}
