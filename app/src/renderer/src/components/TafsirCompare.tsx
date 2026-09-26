import { useEffect, useState } from 'react'
import type { TafsirEntry } from '../../../main/db/queries'

interface TafsirCompareProps {
  selected: { surah: number; ayah: number } | null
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

export function TafsirCompare({ selected }: TafsirCompareProps): React.JSX.Element {
  const [tafsirs, setTafsirs] = useState<TafsirEntry[] | null>(null)

  useEffect(() => {
    if (!selected) {
      setTafsirs(null)
      return
    }
    window.api.getTafsirsForAyah(selected.surah, selected.ayah).then(setTafsirs)
  }, [selected])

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
      {/* Single column: this pane is already half the window width, so a
          viewport-width breakpoint here would cram two narrow, hard-to-read
          columns into it instead of reacting to the pane's own width. */}
      <div className="flex flex-col gap-8">
        {tafsirs.map((t) => (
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
