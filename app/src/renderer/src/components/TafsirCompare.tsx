import { useEffect, useState } from 'react'
import type { TafsirEntry } from '../../../main/db/queries'

interface TafsirCompareProps {
  selected: { surah: number; ayah: number } | null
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
    return <p className="text-stone-500">Karşılaştırmak için bir ayet seçin.</p>
  }

  if (tafsirs === null) {
    return <p className="text-stone-500">Yükleniyor…</p>
  }

  if (tafsirs.length === 0) {
    return <p className="text-stone-500">Bu ayet için seçili kaynaklarda tefsir bulunamadı.</p>
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {tafsirs.map((t) => (
        <article key={t.source_id} className="rounded border border-stone-200 p-4">
          <h3 className="mb-2 font-semibold">
            {t.title} {t.author ? `— ${t.author}` : ''}
          </h3>
          <p dir="rtl" className="whitespace-pre-line text-right font-serif text-lg leading-relaxed">
            {t.text}
          </p>
        </article>
      ))}
    </div>
  )
}
