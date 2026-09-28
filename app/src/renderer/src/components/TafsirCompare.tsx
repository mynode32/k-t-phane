import { useEffect, useMemo, useState } from 'react'
import type { MealEntry, MealSourceOption, TafsirEntry, TafsirSourceOption } from '../../../main/db/queries'
import { SourcePicker, type PickerItem } from './SourcePicker'

interface TafsirCompareProps {
  selected: { surah: number; ayah: number } | null
  onSummarize?: (prompt: string) => void
}

const TAFSIR_SELECTION_KEY = 'tefsir:selected-sources'
const MEAL_SELECTION_KEY = 'meal:selected-sources'

function parseIdSet(raw: string | null): Set<string> {
  if (!raw) return new Set()
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? new Set(parsed) : new Set()
  } catch {
    return new Set()
  }
}

function buildSummaryPrompt(selected: { surah: number; ayah: number }, tafsirs: TafsirEntry[]): string {
  const parts = tafsirs.map((t) => `${t.title}${t.author ? ` (${t.author})` : ''}: ${t.text}`)
  return (
    `${selected.surah}:${selected.ayah} ayeti için aşağıdaki tefsirleri karşılaştır. ` +
    'Ortak görüşü ve tefsirlerin ayrıldığı noktaları özetle:\n\n' +
    parts.join('\n\n')
  )
}

function Header({ selected }: { selected: { surah: number; ayah: number } | null }): React.JSX.Element {
  return (
    <div className="mb-6 border-b border-stone-300 pb-4">
      <p className="text-xs tracking-wider text-stone-400">TEFSİR KARŞILAŞTIRMA</p>
      <h2 className="mt-1 text-lg text-stone-900">
        {selected ? (
          <>
            {selected.surah}
            <span className="text-stone-400">:</span>
            {selected.ayah}
          </>
        ) : (
          <span className="text-stone-400">—</span>
        )}
      </h2>
    </div>
  )
}

function SourcePickerToggle({
  label,
  count,
  open,
  onToggle
}: {
  label: string
  count: number
  open: boolean
  onToggle: () => void
}): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="mb-2 rounded-sm border border-stone-300 px-3 py-1.5 text-xs uppercase tracking-wide text-rubric-700 hover:bg-stone-200"
    >
      {label} {count > 0 ? `(${count} seçili)` : '(seçilmedi)'} {open ? '▲' : '▼'}
    </button>
  )
}

function MealComparison({ meals }: { meals: MealEntry[] }): React.JSX.Element | null {
  if (meals.length === 0) return null
  return (
    <section className="mb-8 border-y border-stone-300 py-4">
      <p className="mb-3 text-xs tracking-wider text-stone-400">MEAL KARŞILAŞTIRMA</p>
      <div className="space-y-4">
        {meals.map((meal) => (
          <article key={meal.source_id} className="border-t border-stone-200 pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-rubric-700">{meal.title}</h3>
            <p className="mt-1 whitespace-pre-line text-sm leading-6 text-stone-800">{meal.text}</p>
            <p className="mt-1 text-[11px] text-stone-500">
              {meal.license_note} —{' '}
              <a href={meal.origin_url} className="hover:underline">
                kaynak
              </a>
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}

const TRANSLATE_SYSTEM_PROMPT =
  'Sen bir Arapça-Türkçe çevirmensin. Sana verilen klasik Arapça tefsir metnini akıcı bir Türkçeye çevir. ' +
  'Sadece çeviriyi ver; yorum, ek açıklama veya dipnot ekleme. Cevabın SADECE Türkçe olsun; İngilizce, Çince ' +
  'veya başka bir dilden tek bir kelime bile kullanma.'

export function TafsirCompare({ selected, onSummarize }: TafsirCompareProps): React.JSX.Element {
  const [tafsirs, setTafsirs] = useState<TafsirEntry[] | null>(null)
  const [meals, setMeals] = useState<MealEntry[]>([])
  const [allTafsirSources, setAllTafsirSources] = useState<TafsirSourceOption[]>([])
  const [allMealSources, setAllMealSources] = useState<MealSourceOption[]>([])
  const [selectedTafsirIds, setSelectedTafsirIds] = useState<Set<string>>(new Set())
  const [selectedMealIds, setSelectedMealIds] = useState<Set<string>>(new Set())
  const [showTafsirPicker, setShowTafsirPicker] = useState(false)
  const [showMealPicker, setShowMealPicker] = useState(false)
  const [translations, setTranslations] = useState<Record<string, string>>({})
  const [translatingId, setTranslatingId] = useState<string | null>(null)
  const [translateErrors, setTranslateErrors] = useState<Record<string, string>>({})

  // Loaded once: the full catalog of sources to choose from, and the
  // reader's own saved choice -- independent of which ayah is selected, so
  // the picker's options and the reader's picks are ready before any ayah
  // is even chosen, and the same picks persist across every ayah visited.
  useEffect(() => {
    window.api.listTafsirSources().then(setAllTafsirSources)
    window.api.listMealSources().then(setAllMealSources)
    window.api.getSetting(TAFSIR_SELECTION_KEY).then((raw) => setSelectedTafsirIds(parseIdSet(raw)))
    window.api.getSetting(MEAL_SELECTION_KEY).then((raw) => setSelectedMealIds(parseIdSet(raw)))
  }, [])

  function toggleTafsirSource(id: string): void {
    setSelectedTafsirIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      window.api.setSetting(TAFSIR_SELECTION_KEY, JSON.stringify(Array.from(next)))
      return next
    })
  }

  function toggleMealSource(id: string): void {
    setSelectedMealIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      window.api.setSetting(MEAL_SELECTION_KEY, JSON.stringify(Array.from(next)))
      return next
    })
  }

  useEffect(() => {
    setTranslations({})
    setTranslateErrors({})
    setTranslatingId(null)
    if (!selected) {
      setTafsirs(null)
      setMeals([])
      return
    }
    window.api.getTafsirsForAyah(selected.surah, selected.ayah).then(setTafsirs)
    // Allows a renderer hot reload to remain usable while an old preload is
    // still attached; normal startup always provides this method.
    if (typeof window.api.getMealsForAyah === 'function') {
      window.api.getMealsForAyah(selected.surah, selected.ayah).then(setMeals)
    }
  }, [selected])

  async function translateToTurkish(t: TafsirEntry): Promise<void> {
    setTranslatingId(t.source_id)
    setTranslateErrors((prev) => {
      const next = { ...prev }
      delete next[t.source_id]
      return next
    })
    setTranslations((prev) => ({ ...prev, [t.source_id]: '' }))
    let unsubscribe: (() => void) | null = null
    try {
      const models = await window.api.listAiModels()
      const model = models.find((m) => m.capabilities.includes('completion'))
      if (!model) throw new Error('Kullanılabilir bir yapay zekâ modeli bulunamadı (Ollama çalışıyor mu?).')
      unsubscribe = window.api.onAiChatChunk((delta) => {
        setTranslations((prev) => ({ ...prev, [t.source_id]: (prev[t.source_id] ?? '') + delta }))
      })
      await window.api.aiChatStream(model.name, [
        { role: 'system', content: TRANSLATE_SYSTEM_PROMPT },
        { role: 'user', content: t.text }
      ])
    } catch (e) {
      setTranslateErrors((prev) => ({ ...prev, [t.source_id]: e instanceof Error ? e.message : String(e) }))
    } finally {
      unsubscribe?.()
      setTranslatingId((current) => (current === t.source_id ? null : current))
    }
  }

  const tafsirPickerItems: PickerItem[] = useMemo(
    () =>
      allTafsirSources.map((s) => ({
        id: s.id,
        label: s.title,
        sublabel: [s.author, s.mezhep].filter(Boolean).join(' — ') || undefined,
        group: s.language === 'tr' ? 'Türkçe Tefsirler' : 'Arapça Tefsirler'
      })),
    [allTafsirSources]
  )
  const mealPickerItems: PickerItem[] = useMemo(
    () => allMealSources.map((s) => ({ id: s.id, label: s.translator, sublabel: s.title, group: 'Mealler' })),
    [allMealSources]
  )

  const visible = (tafsirs ?? []).filter((t) => selectedTafsirIds.has(t.source_id))
  const visibleMeals = meals.filter((m) => selectedMealIds.has(m.source_id))

  if (!selected) {
    return (
      <div>
        <Header selected={selected} />
        <p className="text-sm text-stone-500">Karşılaştırmak için sol taraftan bir ayet seçin.</p>
      </div>
    )
  }

  if (tafsirs === null) {
    return (
      <div>
        <Header selected={selected} />
        <p className="text-sm text-stone-500">Yükleniyor…</p>
      </div>
    )
  }

  return (
    <div>
      <Header selected={selected} />
      <div className="mb-5 flex flex-wrap gap-3">
        <div>
          <SourcePickerToggle
            label="Meal Seç"
            count={selectedMealIds.size}
            open={showMealPicker}
            onToggle={() => setShowMealPicker((v) => !v)}
          />
          {showMealPicker ? (
            <SourcePicker items={mealPickerItems} selected={selectedMealIds} onToggle={toggleMealSource} />
          ) : null}
        </div>
        <div>
          <SourcePickerToggle
            label="Tefsir Seç"
            count={selectedTafsirIds.size}
            open={showTafsirPicker}
            onToggle={() => setShowTafsirPicker((v) => !v)}
          />
          {showTafsirPicker ? (
            <SourcePicker items={tafsirPickerItems} selected={selectedTafsirIds} onToggle={toggleTafsirSource} />
          ) : null}
        </div>
      </div>
      <MealComparison meals={visibleMeals} />
      {onSummarize && visible.length > 0 ? (
        <button
          type="button"
          onClick={() => onSummarize(buildSummaryPrompt(selected, visible))}
          className="mb-5 rounded-sm border border-stone-300 px-3 py-1.5 text-xs uppercase tracking-wide text-rubric-700 hover:bg-stone-200"
        >
          Yapay Zekâ ile Özetle
        </button>
      ) : null}
      {visible.length === 0 ? (
        <p className="text-sm text-stone-500">
          {selectedTafsirIds.size === 0
            ? 'Henüz tefsir seçmedin — yukarıdan "Tefsir Seç" ile istediğin kaynakları işaretle.'
            : 'Bu ayet için seçtiğin tefsirlerde içerik bulunamadı.'}
        </p>
      ) : (
        // Single column: this pane is already half the window width, so a
        // viewport-width breakpoint here would cram two narrow, hard-to-read
        // columns into it instead of reacting to the pane's own width.
        <div className="flex flex-col gap-8">
          {visible.map((t) => (
            <article key={t.source_id} className="border-t-2 border-stone-300 pt-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <h3 className="text-xs font-semibold tracking-wider text-rubric-700 uppercase">
                  {t.language === 'tr' ? (
                    <span className="mr-1.5 rounded-sm bg-rubric-700 px-1 py-0.5 text-[10px] text-mushaf-100 normal-case">
                      TR
                    </span>
                  ) : null}
                  {t.title}
                  {t.author ? <span className="font-normal text-stone-500 normal-case"> — {t.author}</span> : null}
                </h3>
                {t.language === 'tr' ? null : (
                  <button
                    type="button"
                    onClick={() => translateToTurkish(t)}
                    disabled={translatingId !== null}
                    className="shrink-0 text-xs normal-case text-rubric-700 hover:underline disabled:opacity-40"
                  >
                    {translatingId === t.source_id ? 'Çevriliyor…' : 'Türkçeye Çevir (yapay zekâ)'}
                  </button>
                )}
              </div>
              <div className={translations[t.source_id] !== undefined ? 'grid gap-5 lg:grid-cols-2' : ''}>
                {translations[t.source_id] !== undefined ? (
                  <div className="mb-3 rounded-sm border border-gold-600/40 bg-mushaf-100 px-3 py-2">
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-rubric-700">
                      Türkçe karşılık
                    </p>
                    <p className="whitespace-pre-line text-sm text-stone-800">{translations[t.source_id] || '…'}</p>
                    <p className="mt-1 text-[11px] text-red-700">
                      Yapay zekâ çevirisi, kaynak değil — yanlış olabilir, doğrulamadan güvenmeyin.
                    </p>
                  </div>
                ) : null}
                {translateErrors[t.source_id] ? (
                  <p className="mb-3 text-xs text-red-700">Hata: {translateErrors[t.source_id]}</p>
                ) : null}
                {t.language === 'tr' ? (
                  <p className="max-w-prose whitespace-pre-line text-sm leading-6 text-stone-800">{t.text}</p>
                ) : (
                  <p
                    dir="rtl"
                    className="max-w-prose whitespace-pre-line text-right font-arabic leading-[1.95] text-stone-800"
                    style={{ fontSize: 'calc(1.2rem * var(--arabic-scale, 1.2))' }}
                  >
                    {t.text}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
