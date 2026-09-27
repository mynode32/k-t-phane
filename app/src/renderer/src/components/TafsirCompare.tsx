import { useEffect, useMemo, useState } from 'react'
import type { MealEntry, TafsirEntry } from '../../../main/db/queries'

interface TafsirCompareProps {
  selected: { surah: number; ayah: number } | null
  onSummarize?: (prompt: string) => void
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

function MezhepFilter({
  mezheps,
  hidden,
  onToggle
}: {
  mezheps: string[]
  hidden: Set<string>
  onToggle: (mezhep: string) => void
}): React.JSX.Element | null {
  if (mezheps.length < 2) return null
  return (
    <div className="mb-5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500">
      {mezheps.map((m) => (
        <label key={m} className="flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={!hidden.has(m)}
            onChange={() => onToggle(m)}
            className="accent-rubric-600"
          />
          {m}
        </label>
      ))}
    </div>
  )
}

function MealComparison({ meals }: { meals: MealEntry[] }): React.JSX.Element | null {
  const [visible, setVisible] = useState<Set<string>>(() => new Set(meals.map((m) => m.source_id)))

  useEffect(() => setVisible(new Set(meals.map((m) => m.source_id))), [meals])
  if (meals.length === 0) return null
  return (
    <section className="mb-8 border-y border-stone-300 py-4">
      <p className="mb-3 text-xs tracking-wider text-stone-400">MEAL KARŞILAŞTIRMA</p>
      <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-600">
        {meals.map((meal) => (
          <label key={meal.source_id} className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={visible.has(meal.source_id)}
              onChange={() => setVisible((previous) => {
                const next = new Set(previous)
                if (next.has(meal.source_id)) next.delete(meal.source_id)
                else next.add(meal.source_id)
                return next
              })}
              className="accent-rubric-600"
            />
            {meal.translator}
          </label>
        ))}
      </div>
      <div className="space-y-4">
        {meals.filter((meal) => visible.has(meal.source_id)).map((meal) => (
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
  const [hiddenMezheps, setHiddenMezheps] = useState<Set<string>>(new Set())
  const [translations, setTranslations] = useState<Record<string, string>>({})
  const [translatingId, setTranslatingId] = useState<string | null>(null)
  const [translateErrors, setTranslateErrors] = useState<Record<string, string>>({})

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

  const mezheps = useMemo(
    () => Array.from(new Set((tafsirs ?? []).map((t) => t.mezhep).filter((m): m is string => Boolean(m)))),
    [tafsirs]
  )
  const visible = (tafsirs ?? []).filter((t) => !t.mezhep || !hiddenMezheps.has(t.mezhep))

  function toggleMezhep(m: string): void {
    setHiddenMezheps((prev) => {
      const next = new Set(prev)
      if (next.has(m)) next.delete(m)
      else next.add(m)
      return next
    })
  }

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

  if (tafsirs.length === 0) {
    return (
      <div>
        <Header selected={selected} />
        <p className="text-sm text-stone-500">Bu ayet için seçili kaynaklarda tefsir bulunamadı.</p>
      </div>
    )
  }

  return (
    <div>
      <Header selected={selected} />
      <MealComparison meals={meals} />
      <MezhepFilter mezheps={mezheps} hidden={hiddenMezheps} onToggle={toggleMezhep} />
      {onSummarize ? (
        <button
          type="button"
          onClick={() => onSummarize(buildSummaryPrompt(selected, visible))}
          className="mb-5 rounded-sm border border-stone-300 px-3 py-1.5 text-xs uppercase tracking-wide text-rubric-700 hover:bg-stone-200"
        >
          Yapay Zekâ ile Özetle
        </button>
      ) : null}
      {/* Single column: this pane is already half the window width, so a
          viewport-width breakpoint here would cram two narrow, hard-to-read
          columns into it instead of reacting to the pane's own width. */}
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
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-rubric-700">Türkçe karşılık</p>
                <p className="whitespace-pre-line text-sm text-stone-800">
                  {translations[t.source_id] || '…'}
                </p>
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
    </div>
  )
}
