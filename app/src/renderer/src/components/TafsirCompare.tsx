import { useEffect, useMemo, useState } from 'react'
import type { TafsirEntry } from '../../../main/db/queries'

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

export function TafsirCompare({ selected, onSummarize }: TafsirCompareProps): React.JSX.Element {
  const [tafsirs, setTafsirs] = useState<TafsirEntry[] | null>(null)
  const [hiddenMezheps, setHiddenMezheps] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!selected) {
      setTafsirs(null)
      return
    }
    window.api.getTafsirsForAyah(selected.surah, selected.ayah).then(setTafsirs)
  }, [selected])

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
            <h3 className="mb-2 text-xs font-semibold tracking-wider text-rubric-700 uppercase">
              {t.title}
              {t.author ? <span className="font-normal text-stone-500 normal-case"> — {t.author}</span> : null}
            </h3>
            <p
              dir="rtl"
              className="max-w-prose whitespace-pre-line text-right font-arabic leading-[1.95] text-stone-800"
              style={{ fontSize: 'calc(1.2rem * var(--arabic-scale, 1.2))' }}
            >
              {t.text}
            </p>
          </article>
        ))}
      </div>
    </div>
  )
}
