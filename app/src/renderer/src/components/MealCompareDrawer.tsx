import { useEffect, useState } from 'react'
import type { MealEntry } from '../../../main/db/queries'
import { ScholarlyGuidanceBadge } from './ScholarlyGuidanceBadge'

interface MealCompareDrawerProps {
  surah: number
  ayah: number
  surahName?: string
  ayahText?: string
  onClose?: () => void
}

const SOURCE_ICONS: Record<string, string> = {
  diyanet: '',
  'elmalili-hamdi-yazir': '',
  'kuran-yolu': '',
  'omer-nasuhi-bilmen': ''
}

const SOURCE_TAGS: Record<string, { label: string; bg: string; text: string }> = {
  diyanet: { label: 'Resmî / Diyanet', bg: 'bg-emerald-100 dark:bg-emerald-950/60', text: 'text-emerald-900 dark:text-emerald-300' },
  'elmalili-hamdi-yazir': { label: 'Klasik / Hak Dini', bg: 'bg-amber-100 dark:bg-amber-950/60', text: 'text-amber-900 dark:text-amber-300' },
  'kuran-yolu': { label: 'Akademik / Komisyon', bg: 'bg-blue-100 dark:bg-blue-950/60', text: 'text-blue-900 dark:text-blue-300' },
  'omer-nasuhi-bilmen': { label: 'Klasik / Meâli Âli', bg: 'bg-purple-100 dark:bg-purple-950/60', text: 'text-purple-900 dark:text-purple-300' }
}

export function MealCompareDrawer({
  surah,
  ayah,
  surahName,
  ayahText,
  onClose
}: MealCompareDrawerProps): React.JSX.Element {
  const [meals, setMeals] = useState<MealEntry[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [layoutMode, setLayoutMode] = useState<'stacked' | 'grid'>('stacked')
  const [highlightKeyword, setHighlightKeyword] = useState<string>('')
  const [copiedSourceId, setCopiedSourceId] = useState<string | null>(null)
  const [copiedAll, setCopiedAll] = useState<boolean>(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    if (window.api?.getMealsForAyah) {
      window.api.getMealsForAyah(surah, ayah)
        .then((data) => {
          if (!cancelled) {
            setMeals(data)
            setLoading(false)
          }
        })
        .catch(() => {
          if (!cancelled) {
            setMeals([])
            setLoading(false)
          }
        })
    }
    return () => {
      cancelled = true
    }
  }, [surah, ayah])

  async function copySingleMeal(m: MealEntry): Promise<void> {
    const textToCopy = `« ${m.text} »\n\n— ${m.translator} (${surahName ? `${surahName} ` : ''}${surah}:${ayah})`
    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopiedSourceId(m.source_id)
      setTimeout(() => setCopiedSourceId(null), 2000)
    } catch {
      // fallback ignore
    }
  }

  async function copyAllMeals(): Promise<void> {
    const header = `### Çoklu Meal Karşılaştırması — ${surahName ? `${surahName} Sûresi ` : ''}${surah}:${ayah}\n`
    const arabicPart = ayahText ? `\n> ${ayahText}\n\n` : '\n'
    const mealsList = meals
      .map((m) => `**${m.translator}:**\n> "${m.text}"`)
      .join('\n\n')

    const fullText = header + arabicPart + mealsList
    try {
      await navigator.clipboard.writeText(fullText)
      setCopiedAll(true)
      setTimeout(() => setCopiedAll(false), 2000)
    } catch {
      // fallback ignore
    }
  }

  function renderHighlightedText(text: string): React.ReactNode {
    const kw = highlightKeyword.trim()
    if (!kw) return text

    const parts = text.split(new RegExp(`(${kw.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')})`, 'gi'))
    return (
      <>
        {parts.map((part, i) =>
          part.toLocaleLowerCase('tr-TR') === kw.toLocaleLowerCase('tr-TR') ? (
            <mark key={i} className="rounded bg-yellow-300 dark:bg-yellow-600/60 px-1 py-0.5 font-bold text-stone-950 dark:text-stone-50">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    )
  }

  return (
    <div className="my-3.5 rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-mushaf-50/70 dark:bg-stone-900/90 p-4.5 shadow-2xs backdrop-blur-md font-sans text-left" dir="ltr">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/80 dark:border-stone-700/80 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-600/20 text-gold-700 dark:text-gold-400 font-bold text-base">
            </span>
          <div>
            <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <span>Çoklu Meal Karşılaştırma</span>
              <span className="rounded-full bg-rubric-100 dark:bg-rubric-950/70 px-2 py-0.2 text-[11px] font-semibold text-rubric-800 dark:text-rubric-300">
                {surah}:{ayah}
              </span>
            </h3>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              Farklı müfessir ve mütercimlerin kelime ve mana tercihlerini eşzamanlı kıyaslayın.
            </p>
          </div>
        </div>

        {/* Action buttons & controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Keyword Search Highlighter */}
          <div className="relative">
            <input
              type="search"
              value={highlightKeyword}
              onChange={(e) => setHighlightKeyword(e.target.value)}
              placeholder="Kelime ara ve vurgula..."
              className="rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 px-2.5 py-1 text-xs text-stone-800 dark:text-stone-200 placeholder-stone-400 outline-none focus:border-gold-600 focus:ring-1 focus:ring-gold-500"
            />
          </div>

          {/* Layout Mode Toggle */}
          <div className="inline-flex rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setLayoutMode('stacked')}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                layoutMode === 'stacked'
                  ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-2xs font-semibold'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
              title="Mealleri alt alta kartlar halinde göster"
            >
              Alt Alta
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('grid')}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                layoutMode === 'grid'
                  ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-2xs font-semibold'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
              title="Mealleri yan yana sütunlar halinde kıyasla"
            >
              ⊞ Yan Yana
            </button>
          </div>

          {/* Copy All Button */}
          <button
            type="button"
            onClick={copyAllMeals}
            className="rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:text-stone-200 transition"
            title="Tüm mealleri kıyaslamalı metin olarak panoya kopyala"
          >
            {copiedAll ? '✓ Kopyalandı' : 'Kıyası Kopyala'}
          </button>

          {/* Close button if provided */}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition"
              title="Karşılaştırma panelini kapat"
              aria-label="Karşılaştırma panelini kapat"
            >
              Kapat
            </button>
          )}
        </div>
      </div>

      {/* Content body */}
      {loading ? (
        <div className="py-6 text-center text-xs text-stone-500">
          Mealler yükleniyor…
        </div>
      ) : meals.length === 0 ? (
        <div className="py-6 text-center text-xs text-stone-500">
          Bu âyet için ilave meal kaydı bulunamadı.
        </div>
      ) : (
        <div className={`mt-3.5 gap-3 ${layoutMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2' : 'space-y-3'}`}>
          {meals.map((meal) => {
            const icon = SOURCE_ICONS[meal.source_id] || ''
            const tag = SOURCE_TAGS[meal.source_id] || {
              label: 'Meal',
              bg: 'bg-stone-100 dark:bg-stone-800',
              text: 'text-stone-700 dark:text-stone-300'
            }

            return (
              <div
                key={meal.source_id}
                className="group relative flex flex-col justify-between rounded-xl border border-stone-200/90 dark:border-stone-700/80 bg-white dark:bg-stone-800/90 p-3.5 shadow-2xs hover:border-gold-500/60 dark:hover:border-gold-500/60 transition-all"
              >
                <div>
                  {/* Translator Header */}
                  <div className="flex items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-700/60 pb-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-base" aria-hidden="true">{icon}</span>
                      <div>
                        <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100 leading-tight">
                          {meal.translator}
                        </h4>
                        <span className="text-[10px] text-stone-400 dark:text-stone-500">
                          {meal.title}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className={`rounded-full px-2 py-0.2 text-[10px] font-bold ${tag.bg} ${tag.text}`}>
                        {tag.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => copySingleMeal(meal)}
                        className="rounded p-1 text-[11px] text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition opacity-80 group-hover:opacity-100"
                        title="Bu meali kopyala"
                      >
                        {copiedSourceId === meal.source_id ? '✓' : ''}
                      </button>
                    </div>
                  </div>

                  {/* Scholarly Guidance & Combined-Ayah Range Badges */}
                  <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    {meal.combined_from && meal.combined_to && meal.combined_to > meal.combined_from ? (
                      <span className="rounded-full border border-gold-200 bg-gold-100 px-2 py-0.5 text-[10px] font-semibold text-gold-700">
                        {meal.combined_from}–{meal.combined_to}. âyetler ortak meali
                      </span>
                    ) : null}
                    <ScholarlyGuidanceBadge sourceId={meal.source_id} showClassicNotes={false} />
                  </div>

                  {/* Meal Text */}
                  <p className="text-sm leading-relaxed text-stone-800 dark:text-stone-200 selection:bg-gold-500/30">
                    {renderHighlightedText(meal.text)}
                  </p>
                </div>

                {meal.license_note ? (
                  <div className="mt-2.5 pt-1.5 border-t border-stone-100 dark:border-stone-750 text-[10px] text-stone-400 italic">
                    {meal.license_note}
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
