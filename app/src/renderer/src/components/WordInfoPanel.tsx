import type { WordInfo } from '../../../main/db/queries'

export interface ActiveWord {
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

export function WordInfoPanel({
  word,
  onSearchRoot
}: {
  word: ActiveWord
  onSearchRoot?: (root: string) => void
}): React.JSX.Element {
  if (!word.info) return <p className="text-xs text-stone-500">Yükleniyor…</p>
  const { segments, meaning_tr } = word.info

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
        {meaning_tr ? (
          <div>
            <p className="text-stone-700">
              <span className="text-stone-400">(TR)</span> {meaning_tr}
            </p>
            <p className="mt-0.5 text-[11px] text-stone-400">Kaynak: Açık Kuran (CC BY-NC-SA 4.0)</p>
          </div>
        ) : (
          <p className="text-stone-400">Bu kelime için Türkçe anlam bulunamadı.</p>
        )}
      </div>
    </div>
  )
}
