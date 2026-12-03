import { useState, useEffect } from 'react'
import type { WordInfo, RootSemanticDetails } from '../../../main/db/queries'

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
  onSearchRoot,
  onAiAnalyze
}: {
  word: ActiveWord
  onSearchRoot?: (root: string) => void
  onAiAnalyze?: (prompt: string) => void
}): React.JSX.Element {
  const [semanticDetails, setSemanticDetails] = useState<RootSemanticDetails | null>(null)
  const [selectedMeaning, setSelectedMeaning] = useState<string | null>(null)
  const [loadingRoot, setLoadingRoot] = useState(false)
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [playingWord, setPlayingWord] = useState(false)

  function playWordAudio(): void {
    const s = String(word.surah).padStart(3, '0')
    const a = String(word.ayah).padStart(3, '0')
    const p = String(word.position).padStart(3, '0')
    const url = `https://audio.qurancdn.com/wbw/${s}_${a}_${p}.mp3`
    try {
      const audio = new Audio(url)
      setPlayingWord(true)
      audio.onended = () => setPlayingWord(false)
      audio.onerror = () => setPlayingWord(false)
      void audio.play().catch(() => setPlayingWord(false))
    } catch {
      setPlayingWord(false)
    }
  }

  const segments = word.info?.segments ?? []
  const meaning_tr = word.info?.meaning_tr
  const currentRoot = segments.find((s) => s.root)?.root ?? null
  const currentText = segments.map((s) => s.text_ar).join('')

  useEffect(() => {
    if (!currentRoot || !window.api.getRootSemanticDetails) {
      setSemanticDetails(null)
      return
    }
    let cancelled = false
    setLoadingRoot(true)
    window.api
      .getRootSemanticDetails(currentRoot)
      .then((res) => {
        if (!cancelled) {
          setSemanticDetails(res)
          setLoadingRoot(false)
        }
      })
      .catch(() => {
        if (!cancelled) setLoadingRoot(false)
      })
    return () => {
      cancelled = true
    }
  }, [currentRoot])

  if (!word.info) return <p className="text-xs text-stone-500">Yükleniyor…</p>

  const aiPrompt = `"${currentText}" kelimesini ve Arapça "${currentRoot ?? ''}" kökünü tahlil et. Bu kökün Kur'an'daki farklı vecihlerini (vechler ve nezâir), belağat inceliklerini (mesela rayb ile şekk arasındaki farkı) ve ${word.surah}:${word.ayah} ayet bağlamındaki nüanslarını maddeler halinde açıkla.`

  return (
    <div className="space-y-3 font-sans text-xs">
      {/* Kelime Morfoloji Çözümlemesi */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <button
          type="button"
          onClick={playWordAudio}
          disabled={playingWord}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/40 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 disabled:opacity-60 cursor-pointer"
          title="Bu kelimenin Arapça telaffuzunu dinle"
        >
          <span>{playingWord ? 'Çalınıyor…' : 'Kelimeyi Dinle'}</span>
        </button>
        <div dir="rtl" className="flex-1 space-y-1 text-right text-sm text-stone-700 dark:text-stone-200">
        {segments.map((s) => (
          <p key={s.segment_position}>
            <span className="font-arabic text-lg text-stone-950 dark:text-stone-100">{s.text_ar}</span>{' '}
            <span className="text-xs text-stone-500 dark:text-stone-400">({POS_TR[s.pos] ?? s.pos})</span>
            {s.lemma ? (
              <>
                {' '}
                — lugat: <span className="font-arabic text-stone-800 dark:text-stone-200">{s.lemma}</span>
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
                    className="font-arabic text-rubric-700 dark:text-rubric-400 font-bold hover:underline"
                    title="Bu kökün geçtiği tüm ayetleri ara"
                  >
                    {s.root}
                  </button>
                ) : (
                  <span className="font-arabic font-bold text-rubric-700 dark:text-rubric-400">{s.root}</span>
                )}
              </>
            ) : null}
          </p>
        ))}
        </div>
      </div>

      {/* Türkçe Ayet İçi Kelime Manası */}
      <div dir="ltr" className="text-left rounded-md bg-stone-100/80 dark:bg-stone-800/70 p-2.5">
        {meaning_tr ? (
          <div>
            <p className="text-stone-800 dark:text-stone-100 font-medium text-xs">
              <span className="rounded bg-rubric-100 dark:bg-rubric-950 text-rubric-800 dark:text-rubric-300 px-1 py-0.5 text-[10px] font-bold mr-1.5">
                AYET İÇİ MEAL
              </span>
              {meaning_tr}
            </p>
            <p className="mt-1 text-[10px] text-stone-400 dark:text-stone-500">Kaynak: Açık Kuran (CC BY-NC-SA 4.0)</p>
          </div>
        ) : (
          <p className="text-stone-400">Bu kelime için Türkçe anlam bulunamadı.</p>
        )}
      </div>

      {/* Semantic Root Details & Meanings ("Raybe / Şüphe / Zaman Musibeti" vb.) */}
      {currentRoot && (
        <div dir="ltr" className="rounded-lg border border-amber-300/80 dark:border-stone-700 bg-amber-50/40 dark:bg-stone-900/60 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/80 dark:border-stone-700 pb-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-amber-950 dark:text-amber-300 text-sm">
                Kök İncelemesi: <span className="font-arabic text-base font-bold">[{currentRoot}]</span>
              </span>
              {semanticDetails ? (
                <span className="rounded bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 text-[10px] px-1.5 py-0.5 font-semibold">
                  Kur'an'da {semanticDetails.total_occurrences} kez
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              {onAiAnalyze ? (
                <button
                  type="button"
                  onClick={() => onAiAnalyze(aiPrompt)}
                  className="rounded bg-amber-200/80 hover:bg-amber-300 dark:bg-amber-900/80 dark:hover:bg-amber-800 text-amber-950 dark:text-amber-200 px-2 py-0.5 text-[10px] font-bold transition shadow-2xs"
                  title="Yapay zeka ile kökün belağat ve vecihlerini tahlil et"
                >
                  Belağat Tahlili
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(aiPrompt)
                    setCopiedPrompt(true)
                    setTimeout(() => setCopiedPrompt(false), 2000)
                  }}
                  className="rounded border border-amber-300 bg-white/80 dark:bg-stone-800 hover:bg-amber-100 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 px-2 py-0.5 text-[10px] font-medium transition"
                  title="Tahlil sorusunu panoya kopyala"
                >
                  {copiedPrompt ? '✓ Kopyalandı' : 'Tahlil Sorusu'}
                </button>
              )}

              {onSearchRoot && (
                <button
                  type="button"
                  onClick={() => onSearchRoot(currentRoot)}
                  className="rounded border border-rubric-300 bg-rubric-50 dark:bg-stone-800 hover:bg-rubric-100 text-rubric-800 dark:text-rubric-300 px-2 py-0.5 text-[10px] font-semibold transition"
                >
                  Tüm Ayetler ↗
                </button>
              )}
            </div>
          </div>

          {loadingRoot && <p className="text-xs text-stone-400 py-1">Kök anlamları taranıyor…</p>}

          {/* Müfredâtü Elfâzı'l-Kur'ân (Râgıb el-İsfahânî) */}
          {semanticDetails?.mufredat && (
            <div className="mb-3 rounded-md border border-amber-300/90 bg-white/90 dark:bg-stone-950/80 p-3 shadow-2xs">
              <div className="flex items-center justify-between border-b border-amber-200/60 dark:border-stone-800 pb-1.5 mb-1.5 font-bold text-amber-950 dark:text-amber-300 text-xs">
                <span className="flex items-center gap-1.5">
                  <span>{semanticDetails.mufredat.title_tr}</span>
                </span>
                <span className="font-arabic text-base">{semanticDetails.mufredat.word_ar}</span>
              </div>
              <div className="whitespace-pre-line text-stone-800 dark:text-stone-200 text-xs leading-relaxed">
                {semanticDetails.mufredat.definition_tr}
              </div>
            </div>
          )}

          {/* Kur'an'daki Farklı Anlamlar ve Kullanım Vecihleri */}
          {semanticDetails && semanticDetails.meanings.length > 0 && (
            <div>
              <p className="text-[11px] font-bold text-stone-600 dark:text-stone-300 mb-1.5">
                Kur'an'daki Diğer Anlamları ve Vecihleri:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {semanticDetails.meanings.map((m, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedMeaning(selectedMeaning === m.meaning_tr ? null : m.meaning_tr)}
                    className={`rounded-md px-2 py-1 text-xs transition border cursor-pointer ${
                      selectedMeaning === m.meaning_tr
                        ? 'border-amber-500 bg-amber-200 dark:bg-amber-900 font-bold text-amber-950 dark:text-amber-100 shadow-xs'
                        : 'border-stone-300/80 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:border-amber-400'
                    }`}
                  >
                    <span>{m.meaning_tr}</span>
                    <span className="ml-1 text-[10px] text-stone-400 dark:text-stone-500 font-mono">({m.count})</span>
                  </button>
                ))}
              </div>

              {/* Tıklanan Anlamın Örnek Ayetleri */}
              {selectedMeaning && (
                <div className="mt-2.5 rounded border border-amber-300/60 bg-white/95 dark:bg-stone-800/90 p-2.5 shadow-2xs">
                  <div className="text-[11px] font-semibold text-stone-700 dark:text-stone-300 mb-1.5 flex items-center justify-between">
                    <span>"{selectedMeaning}" geçtiği ayetlerden örnekler:</span>
                    <button
                      type="button"
                      onClick={() => setSelectedMeaning(null)}
                      className="text-stone-400 hover:text-stone-600 text-xs font-bold"
                    >
                      </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {semanticDetails.meanings
                      .find((m) => m.meaning_tr === selectedMeaning)
                      ?.examples.map((ex, exIdx) => (
                        <span
                          key={exIdx}
                          className="inline-flex items-center gap-1.5 rounded bg-stone-50 dark:bg-stone-900 px-2 py-1 border border-stone-200 dark:border-stone-700 text-xs"
                        >
                          <span className="font-arabic font-bold text-stone-900 dark:text-stone-100">{ex.text_ar}</span>
                          <span className="text-[10px] text-stone-500 font-mono">
                            {ex.surah}:{ex.ayah}
                          </span>
                        </span>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
