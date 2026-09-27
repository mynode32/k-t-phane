import { useEffect, useRef, useState } from 'react'
import type { Ayah, Surah, WordInfo } from '../../../main/db/queries'
import { NotesBookmark } from './NotesBookmark'

interface QuranReaderProps {
  selected: { surah: number; ayah: number } | null
  onAyahSelect: (surah: number, ayah: number) => void
  onSearchRoot?: (root: string) => void
}

interface ActiveWord {
  surah: number
  ayah: number
  position: number
  info: WordInfo | null
}

const POS_TR: Record<string, string> = {
  N: 'İsim',
  V: 'Fiil',
  P: 'Edat',
  PN: 'Özel isim',
  DET: 'Belirteç (el-)',
  PRON: 'Zamir',
  ADJ: 'Sıfat'
}

function WordInfoPanel({
  word,
  ayahText,
  onSearchRoot
}: {
  word: ActiveWord
  ayahText: string
  onSearchRoot?: (root: string) => void
}): React.JSX.Element {
  const [translating, setTranslating] = useState(false)
  const [turkish, setTurkish] = useState<string | null>(null)
  const [translateError, setTranslateError] = useState<string | null>(null)

  const wordText = word.info ? word.info.segments.map((s) => s.text_ar).join('') : ''

  // Auto-translates as soon as the word's morphology loads (word.info goes
  // from null to set) -- the user asked for the meaning "kelimeye tıklayınca"
  // (right when the word is clicked), not behind a second button press.
  useEffect(() => {
    if (!word.info) return
    setTranslating(true)
    setTranslateError(null)
    window.api
      .listAiModels()
      .then((models) => {
        const model = models.find((m) => m.capabilities.includes('completion'))
        if (!model) throw new Error('Kullanılabilir bir yapay zekâ modeli bulunamadı (Ollama çalışıyor mu?).')
        return window.api.translateArabicWord(model.name, wordText, ayahText)
      })
      .then(setTurkish)
      .catch((e) => setTranslateError(e instanceof Error ? e.message : String(e)))
      .finally(() => setTranslating(false))
    // wordText/ayahText are derived from word.info and stable per mount
    // (this component is remounted via a `key` per word, see QuranReader).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word.info])

  if (!word.info) return <p className="text-xs text-stone-500">Yükleniyor…</p>
  const { segments } = word.info

  return (
    <div dir="rtl" className="space-y-1 text-right text-sm text-stone-700">
      {segments.map((s) => (
        <p key={s.segment_position}>
          <span className="font-arabic text-lg text-stone-950">{s.text_ar}</span>{' '}
          <span className="text-xs text-stone-500">({POS_TR[s.pos] ?? s.pos})</span>
          {s.lemma ? (
            <>
              {' '}
              — lugat: <span className="font-arabic">{s.lemma}</span>
            </>
          ) : null}
          {s.root ? (
            <>
              {' '}
              — kök:{' '}
              {onSearchRoot ? (
                <button
                  type="button"
                  onClick={() => onSearchRoot(s.root as string)}
                  className="font-arabic text-rubric-700 hover:underline"
                >
                  {s.root}
                </button>
              ) : (
                <span className="font-arabic">{s.root}</span>
              )}
            </>
          ) : null}
        </p>
      ))}
      <div dir="ltr" className="text-left text-xs">
        {turkish ? (
          <div>
            <p className="text-stone-700">
              <span className="text-stone-400">(TR)</span> {turkish}
            </p>
            <p className="mt-0.5 text-[11px] text-red-700">
              Yapay zekâ tahmini, sözlük değil — yanlış olabilir, doğrulamadan güvenmeyin.
            </p>
          </div>
        ) : translating ? (
          <p className="text-stone-400">Türkçe anlamı getiriliyor…</p>
        ) : null}
        {translateError ? <p className="mt-1 text-red-700">Hata: {translateError}</p> : null}
      </div>
    </div>
  )
}

export function QuranReader({ selected, onAyahSelect, onSearchRoot }: QuranReaderProps): React.JSX.Element {
  const [surahs, setSurahs] = useState<Surah[]>([])
  const [currentSurah, setCurrentSurah] = useState(1)
  const [ayahs, setAyahs] = useState<Ayah[]>([])
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Ayah[]>([])
  const [activeWord, setActiveWord] = useState<ActiveWord | null>(null)
  const ayahRefs = useRef(new Map<number, HTMLLIElement>())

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

  useEffect(() => {
    window.api.listSurahs().then(setSurahs)
    window.api.getReadingProgress().then((progress) => {
      if (progress) {
        setCurrentSurah(progress.surah)
        onAyahSelect(progress.surah, progress.ayah)
      }
    })
    // onAyahSelect is expected to be a stable setState-style callback from
    // the parent; re-running this on every render would re-fire selection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    window.api.getAyahs(currentSurah).then(setAyahs)
  }, [currentSurah])

  useEffect(() => {
    if (!selected || selected.surah !== currentSurah) return
    ayahRefs.current.get(selected.ayah)?.scrollIntoView({ block: 'center' })
  }, [selected, currentSurah, ayahs])

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }
    window.api.searchAyahs(query).then(setResults)
  }, [query])

  function jumpTo(ayah: Ayah): void {
    setQuery('')
    setCurrentSurah(ayah.surah)
    onAyahSelect(ayah.surah, ayah.ayah)
    window.api.setReadingProgress(ayah.surah, ayah.ayah)
  }

  const canGoPrev = currentSurah > 1
  const canGoNext = currentSurah < surahs.length
  const current = surahs.find((s) => s.number === currentSurah)

  return (
    <div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Kur'an'da ara…"
        dir="rtl"
        className="mb-4 w-full rounded-sm border border-stone-300 bg-stone-50 px-3 py-1.5 text-right font-arabic text-lg text-stone-800"
      />

      {query.trim() ? (
        <ul dir="rtl" className="space-y-2 text-right font-arabic text-xl">
          {results.length === 0 ? (
            <li className="text-sm text-stone-500" dir="ltr">
              Sonuç bulunamadı.
            </li>
          ) : (
            results.map((a) => (
              <li
                key={`${a.surah}:${a.ayah}`}
                onClick={() => jumpTo(a)}
                className="cursor-pointer rounded-sm px-3 py-1.5 text-stone-950 hover:bg-mushaf-100"
              >
                {a.text_uthmani} <span className="text-sm text-stone-400">({a.surah}:{a.ayah})</span>
              </li>
            ))
          )}
        </ul>
      ) : (
        <>
      <div className="mb-6 flex items-start justify-between gap-4 border-b border-stone-300 pb-4">
        <div>
          <p className="text-xs tracking-wider text-stone-400">
            {current ? `${current.number}. SURE · ${current.revelation_place === 'Mekki' ? 'Mekkî' : 'Medenî'}` : ''}
          </p>
          <h2 className="mt-1 font-arabic text-3xl font-bold text-stone-950">{current?.name_ar ?? ''}</h2>
          <p className="text-sm text-stone-500">{current?.name_tr ?? ''}</p>
        </div>
        <select
          aria-label="Sure seç"
          value={currentSurah}
          onChange={(e) => setCurrentSurah(Number(e.target.value))}
          className="mt-1 rounded-sm border border-stone-300 bg-stone-50 px-2 py-1 text-sm text-stone-700"
        >
          {surahs.map((s) => (
            <option key={s.number} value={s.number}>
              {s.number}. {s.name_tr}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-6 flex items-center justify-between text-xs tracking-wide text-stone-500">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => setCurrentSurah((s) => s - 1)}
          className="uppercase transition-colors hover:text-rubric-700 disabled:pointer-events-none disabled:opacity-30"
        >
          Önceki sure
        </button>
        <button
          type="button"
          disabled={!canGoNext}
          onClick={() => setCurrentSurah((s) => s + 1)}
          className="uppercase transition-colors hover:text-rubric-700 disabled:pointer-events-none disabled:opacity-30"
        >
          Sonraki sure
        </button>
      </div>

      <ul
        dir="rtl"
        className="space-y-4 text-right font-arabic leading-[2.15]"
        style={{ fontSize: 'calc(1.75rem * var(--arabic-scale, 1.2))' }}
      >
        {ayahs.map((a) => (
          <li key={a.ayah}>
            <div
              ref={(el) => {
                if (el) ayahRefs.current.set(a.ayah, el)
                else ayahRefs.current.delete(a.ayah)
              }}
              onClick={() => {
                onAyahSelect(a.surah, a.ayah)
                window.api.setReadingProgress(a.surah, a.ayah)
              }}
              className={`cursor-pointer rounded-sm px-3 py-1.5 font-bold text-stone-950 transition-colors hover:bg-mushaf-100 ${
                selected?.surah === a.surah && selected.ayah === a.ayah ? 'bg-mushaf-200' : ''
              }`}
            >
              {a.text_uthmani.split(/\s+/).map((word, i) => (
                <span
                  key={i}
                  onClick={(e) => {
                    e.stopPropagation()
                    onAyahSelect(a.surah, a.ayah)
                    window.api.setReadingProgress(a.surah, a.ayah)
                    clickWord(a.surah, a.ayah, i + 1)
                  }}
                  className="rounded-sm hover:bg-gold-600/20"
                >
                  {word}{' '}
                </span>
              ))}
              <span
                aria-hidden="true"
                className="mx-0.5 inline-flex h-[1.4em] w-[1.4em] items-center justify-center rounded-full border-2 border-gold-600 align-middle text-[0.5em] font-bold text-gold-700"
              >
                {a.ayah}
              </span>
            </div>
            {activeWord && activeWord.surah === a.surah && activeWord.ayah === a.ayah ? (
              <div className="mb-2 rounded-sm border border-gold-600/40 bg-mushaf-100 px-3 py-2">
                <WordInfoPanel
                  key={`${activeWord.surah}:${activeWord.ayah}:${activeWord.position}`}
                  word={activeWord}
                  ayahText={a.text_uthmani}
                  onSearchRoot={onSearchRoot}
                />
              </div>
            ) : null}
            {selected?.surah === a.surah && selected.ayah === a.ayah ? (
              <NotesBookmark targetType="ayah" targetId={`${a.surah}:${a.ayah}`} />
            ) : null}
          </li>
        ))}
      </ul>
        </>
      )}
    </div>
  )
}
