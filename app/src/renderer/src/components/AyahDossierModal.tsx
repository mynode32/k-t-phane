import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import type {
  AsbabAlNuzulEntry,
  AyahHadithCrossLink,
  MealEntry,
  TafsirEntry,
  WordInfo
} from '../../../main/db/queries'
import { stripEditionArtifacts } from '../editionText'
import { stripLeadingBasmala, tokenizeAyahWords } from '../utils/ayahWords'
import { computeNoveltyParagraphs } from '../utils/surahStudyEngine'
import { formatIsnadAyah, formatIsnadHadith, formatIsnadTafsir } from '../utils/isnadCitation'
import { OPEN_CORE_ONLY_SETTING_KEY, isOpenCoreTafsirId } from '../utils/sourceLicenses'
import { parseTafsirBakRedirect } from './TafsirCompare'

interface AyahDossierModalProps {
  surah: number
  ayah: number
  surahName?: string
  ayahText?: string
  ayahTranslation?: string | null
  onGoToHadith?: (bookId: string, hadithNumber: number) => void
  onSearchRoot?: (root: string) => void
  onClose: () => void
}

const DOSSIER_TAFSIR_IDS = [
  'tr-tefsir-taberi',
  'tr-tefsir-ibn-kesir',
  'tr-tefsir-kurtubi',
  'tr-tefsir-elmalili-sade',
  'tr-tefsir-celaleyn'
]

interface WordGlossaryRow {
  position: number
  wordAr: string
  root: string | null
  lemma: string | null
  meaningTr: string | null
}

function buildDossierMarkdown(params: {
  surah: number
  ayah: number
  surahName?: string
  ayahText?: string
  meals: MealEntry[]
  tafsirs: TafsirEntry[]
  asbab: AsbabAlNuzulEntry[]
  hadiths: AyahHadithCrossLink[]
  words: WordGlossaryRow[]
}): string {
  const { surah, ayah, surahName, ayahText, meals, tafsirs, asbab, hadiths, words } = params
  const heading = `${surahName ?? `Sûre ${surah}`} · Âyet ${ayah}`
  const lines: string[] = [
    `# Âyet Dosyası: ${heading}`,
    `> **İSNAD Atıf:** ${formatIsnadAyah(surahName, surah, ayah)}`,
    ''
  ]

  if (ayahText) {
    lines.push('## 1. Âyet-i Kerîme', '', `> ${ayahText}`, '')
  }

  if (meals.length > 0) {
    lines.push('## 2. Mealler Kıyaslaması', '')
    for (const m of meals) {
      lines.push(`- **${m.title}:** ${m.text}`)
    }
    lines.push('')
  }

  if (asbab.length > 0) {
    lines.push('## 3. Esbâb-ı Nüzûl (İniş Sebebi)', '')
    for (const a of asbab) {
      lines.push(`**Kaynak:** ${a.source}`, '', a.text_tr, '')
    }
  }

  if (hadiths.length > 0) {
    lines.push('## 4. İlgili Sahîh / Bağlantılı Hadisler', '')
    for (const h of hadiths) {
      const ref = formatIsnadHadith({
        bookId: h.book_id,
        bookTitle: h.book_title,
        hadithNumber: h.hadith_number
      })
      lines.push(`- **${ref}** ${h.hadith_text_tr ?? ''}`)
      if (h.note_tr) lines.push(`  - *İrtibat:* ${h.note_tr}`)
    }
    lines.push('')
  }

  if (words.length > 0) {
    lines.push('## 5. Kelime & Kök Dökümü', '', '| Kelime | Kök | Türkçe Anlam |', '|---|---|---|')
    for (const w of words) {
      lines.push(`| ${w.wordAr} | ${w.root ?? '—'} | ${w.meaningTr ?? '—'} |`)
    }
    lines.push('')
  }

  if (tafsirs.length > 0) {
    lines.push('## 6. Tefsir Kaynakları', '')
    for (const t of tafsirs) {
      const ref = formatIsnadTafsir({
        author: t.author,
        title: t.title,
        surahName,
        surah,
        ayahFrom: t.ayah_from,
        ayahTo: t.ayah_to
      })
      const clean = stripEditionArtifacts(t.text).slice(0, 1800)
      lines.push(`### ${t.title}`, `*${ref}*`, '', clean, '')
    }
  }

  return lines.join('\n')
}

export function AyahDossierModal({
  surah,
  ayah,
  surahName,
  ayahText,
  ayahTranslation,
  onGoToHadith,
  onSearchRoot,
  onClose
}: AyahDossierModalProps): React.JSX.Element {
  const [loading, setLoading] = useState(true)
  const [meals, setMeals] = useState<MealEntry[]>([])
  const [tafsirs, setTafsirs] = useState<TafsirEntry[]>([])
  const [asbab, setAsbab] = useState<AsbabAlNuzulEntry[]>([])
  const [hadiths, setHadiths] = useState<AyahHadithCrossLink[]>([])
  const [words, setWords] = useState<WordGlossaryRow[]>([])
  const [copiedIsnad, setCopiedIsnad] = useState(false)

  useEffect(() => {
    function onKey(e: KeyboardEvent): void {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const cleanAyahText = useMemo(
    () => (ayahText ? stripLeadingBasmala(ayahText, surah, ayah) : undefined),
    [ayahText, surah, ayah]
  )

  useEffect(() => {
    let alive = true
    setLoading(true)

    const tokens = ayahText
      ? tokenizeAyahWords(ayahText, surah, ayah, true)
          .filter((t): t is typeof t & { position: number } => t.position !== null)
          .slice(0, 16)
      : []

    const fetchWords = async (): Promise<WordGlossaryRow[]> => {
      if (typeof window.api?.getWordInfo !== 'function' || tokens.length === 0) return []
      const settled = await Promise.all(
        tokens.map(async (tok) => {
          try {
            const info: WordInfo = await window.api.getWordInfo(tok.targetSurah, tok.targetAyah, tok.position)
            const seg = info.segments.find((s) => s.root) ?? info.segments[0]
            return {
              position: tok.position,
              wordAr: tok.text,
              root: seg?.root ?? null,
              lemma: seg?.lemma ?? null,
              meaningTr: info.meaning_tr ?? info.gloss_en ?? null
            }
          } catch {
            return null
          }
        })
      )
      return settled.filter((w): w is WordGlossaryRow => w !== null && Boolean(w.root || w.meaningTr))
    }

    const fetchTafsirs = async (openCoreOnly: boolean): Promise<TafsirEntry[]> => {
      if (typeof window.api?.getTafsirsForAyah !== 'function') return []
      let rawList: TafsirEntry[] = []
      if (!openCoreOnly) {
        rawList = await window.api.getTafsirsForAyah(surah, ayah, DOSSIER_TAFSIR_IDS).catch(() => [])
      }
      if (rawList.length === 0) {
        const anyList = await window.api.getTafsirsForAyah(surah, ayah).catch(() => [])
        rawList = (openCoreOnly ? anyList.filter((t) => isOpenCoreTafsirId(t.source_id)) : anyList).slice(0, 5)
      }
      // Resolve "bak:77" cross-references so the dossier contains real commentary
      const resolvedList = await Promise.all(
        rawList.map(async (entry) => {
          const targetAyah = parseTafsirBakRedirect(entry.text)
          if (targetAyah === null || targetAyah === ayah) return entry
          try {
            const res = await window.api.getTafsirsForAyah(surah, targetAyah, [entry.source_id])
            const target = res.find((r) => r.source_id === entry.source_id && r.text && !parseTafsirBakRedirect(r.text))
            if (!target) return entry
            return {
              ...entry,
              text: `[Bu âyetin tefsiri aynı sûrenin ${targetAyah}. âyetiyle birlikte yapılmıştır — ${surah}:${targetAyah} tefsiri otomatik getirildi]\n\n${target.text}`
            }
          } catch {
            return entry
          }
        })
      )
      return resolvedList
    }

    const openCorePromise =
      typeof window.api?.getSetting === 'function'
        ? window.api.getSetting(OPEN_CORE_ONLY_SETTING_KEY).then((v) => v === 'true').catch(() => false)
        : Promise.resolve(false)

    openCorePromise
      .then((openCoreOnly) =>
        Promise.all([
          openCoreOnly
            ? Promise.resolve([])
            : typeof window.api?.getMealsForAyah === 'function'
              ? window.api.getMealsForAyah(surah, ayah).catch(() => [])
              : Promise.resolve([]),
          fetchTafsirs(openCoreOnly),
          typeof window.api?.getAsbabAlNuzul === 'function'
            ? window.api.getAsbabAlNuzul(surah, ayah).catch(() => [])
            : Promise.resolve([]),
          typeof window.api?.getHadithsForAyah === 'function'
            ? window.api.getHadithsForAyah(surah, ayah).catch(() => [])
            : Promise.resolve([]),
          fetchWords()
        ])
      )
      .then(([m, t, a, h, w]) => {
        if (!alive) return
        setMeals(m)
        setTafsirs(t)
        setAsbab(a)
        setHadiths(h)
        setWords(w)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })

    return () => {
      alive = false
    }
  }, [surah, ayah, ayahText])

  const noveltyMap = useMemo(() => {
    if (tafsirs.length < 2) return null
    return computeNoveltyParagraphs(
      tafsirs.map((entry) => ({ label: entry.title, entry })),
      0.38
    )
  }, [tafsirs])

  const isnadRef = formatIsnadAyah(surahName, surah, ayah)

  function handleDownloadMarkdown(): void {
    const md = buildDossierMarkdown({
      surah,
      ayah,
      surahName,
      ayahText: cleanAyahText,
      meals,
      tafsirs,
      asbab,
      hadiths,
      words
    })
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ayet-dosyasi-${surah}-${ayah}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleCopyIsnad(): Promise<void> {
    try {
      await navigator.clipboard?.writeText(isnadRef)
      setCopiedIsnad(true)
      setTimeout(() => setCopiedIsnad(false), 1800)
    } catch {
      // ignore
    }
  }

  const modalNode = (
    <div
      className="ayah-dossier-print-root fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Âyet Çalışma Dosyası"
        onClick={(e) => e.stopPropagation()}
        className="ayah-dossier-dialog bezel-outer flex h-[90vh] w-full max-w-4xl flex-col shadow-2xl"
      >
        <div
          className="ayah-dossier-inner bezel-inner flex flex-1 min-h-0 flex-col overflow-hidden"
          style={{ background: 'var(--popover-bg)' }}
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 px-5 py-3.5 shrink-0">
            <div className="min-w-0">
              <span className="obsidian-pill obsidian-pill--emerald">Âyet Dosyası · Birleşik Rapor</span>
              <h2 className="mt-1 font-serif text-lg font-semibold text-stone-900 truncate">
                {surahName ?? `Sûre ${surah}`} · Âyet {ayah}
              </h2>
            </div>
            <div className="ayah-dossier-actions flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleCopyIsnad()}
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
                title={`İSNAD 2 atfını kopyala: ${isnadRef}`}
              >
                {copiedIsnad ? '✓ İSNAD Kopyalandı' : 'İSNAD Kopyala'}
              </button>
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                disabled={loading}
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-50 cursor-pointer"
              >
                Markdown İndir
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                disabled={loading}
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-50 cursor-pointer"
              >
                Yazdır / PDF
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Âyet dosyasını kapat"
                className="rounded-lg border border-stone-300 bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-900 hover:bg-stone-200 cursor-pointer"
              >
                Kapat
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="ayah-dossier-body flex-1 overflow-y-auto px-5 py-4 space-y-5 text-left">
            {/* Ayah Banner */}
            {cleanAyahText && (
              <section className="rounded-xl border border-gold-600/30 bg-mushaf-50 p-4">
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-right text-2xl leading-[2.2] text-stone-950"
                >
                  {cleanAyahText}
                </p>
                {ayahTranslation && (
                  <p className="mt-2.5 text-sm leading-relaxed text-stone-700">{ayahTranslation}</p>
                )}
                <p className="mt-2 text-[11px] font-medium text-stone-500">İSNAD: {isnadRef}</p>
              </section>
            )}

            {loading ? (
              <p className="py-10 text-center text-sm text-stone-500">
                Mealler, tefsirler, hadisler, iniş sebebi ve kelime tahlili birleştiriliyor…
              </p>
            ) : (
              <>
                {/* 1. Mealler */}
                {meals.length > 0 && (
                  <section className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                      1. Mealler Kıyaslaması ({meals.length})
                    </h3>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {meals.map((m) => (
                        <div key={m.source_id} className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                          <div className="text-[11px] font-semibold text-rubric-700">{m.title}</div>
                          <p className="mt-1 text-xs leading-relaxed text-stone-800">{m.text}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* 2. Esbâb-ı Nüzûl */}
                {asbab.length > 0 && (
                  <section className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800">
                      2. Esbâb-ı Nüzûl ({asbab.length})
                    </h3>
                    {asbab.map((entry, idx) => (
                      <div key={entry.id ?? idx} className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 space-y-2">
                        <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                          Kaynak: {entry.source}
                        </span>
                        <p className="text-xs sm:text-sm leading-relaxed text-stone-800">{entry.text_tr}</p>
                      </div>
                    ))}
                  </section>
                )}

                {/* 3. İlgili Hadisler */}
                {hadiths.length > 0 && (
                  <section className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                      3. İlgili Hadis-i Şerifler ({hadiths.length})
                    </h3>
                    <div className="space-y-2">
                      {hadiths.map((h) => {
                        const ref = formatIsnadHadith({
                          bookId: h.book_id,
                          bookTitle: h.book_title,
                          hadithNumber: h.hadith_number
                        })
                        return (
                          <div key={h.id} className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 text-xs space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-semibold text-emerald-900">{ref}</span>
                              {onGoToHadith && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose()
                                    onGoToHadith(h.book_id, h.hadith_number)
                                  }}
                                  className="rounded-md bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                                >
                                  Hadise Git →
                                </button>
                              )}
                            </div>
                            {h.hadith_text_tr && <p className="text-stone-800 leading-relaxed">{h.hadith_text_tr}</p>}
                            {h.note_tr && <p className="text-[11px] text-stone-600 italic">İrtibat: {h.note_tr}</p>}
                          </div>
                        )
                      })}
                    </div>
                  </section>
                )}

                {/* 4. Kelime & Kök Dökümü */}
                {words.length > 0 && (
                  <section className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                      4. Kelime &amp; Kök Tahlili ({words.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {words.map((w, wIdx) => (
                        <div
                          key={`${surah}:${ayah}:${w.position}:${wIdx}`}
                          className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs flex flex-col gap-0.5"
                        >
                          <div className="flex items-center gap-2">
                            <span dir="rtl" lang="ar" className="font-arabic text-base font-bold text-stone-900">
                              {w.wordAr}
                            </span>
                            {w.root && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (!onSearchRoot) return
                                  onClose()
                                  onSearchRoot(w.root!)
                                }}
                                className="rounded bg-rubric-50 px-1.5 py-0.5 font-arabic text-xs font-semibold text-rubric-700 hover:bg-rubric-100 cursor-pointer"
                                title="Bu kökü Lügat'ta ara"
                              >
                                {w.root}
                              </button>
                            )}
                          </div>
                          {w.meaningTr && <span className="text-[11px] text-stone-600">{w.meaningTr}</span>}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* 5. Tefsir Sentezi */}
                <section className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    5. Tefsir Kaynakları &amp; Özgün Noktalar ({tafsirs.length})
                  </h3>
                  {tafsirs.length === 0 ? (
                    <p className="text-xs text-stone-500">Bu âyet için yüklü tefsir kaydı bulunamadı.</p>
                  ) : (
                    tafsirs.map((t) => {
                      const ref = formatIsnadTafsir({
                        author: t.author,
                        title: t.title,
                        surahName,
                        surah,
                        ayahFrom: t.ayah_from,
                        ayahTo: t.ayah_to
                      })
                      const novelty = noveltyMap?.get(t.source_id)
                      const cleanText = stripEditionArtifacts(t.text)
                      const novelParagraphs = novelty
                        ? novelty.filter((p) => p.repeatedFrom === null).map((p) => p.text)
                        : []
                      const preview =
                        novelParagraphs.length > 0
                          ? novelParagraphs.join('\n\n').slice(0, 1400)
                          : cleanText.slice(0, 1400)

                      return (
                        <div key={t.source_id} className="rounded-xl border border-stone-200 bg-white p-4 space-y-2">
                          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-100 pb-2">
                            <h4 className="font-serif text-sm font-semibold text-stone-900">{t.title}</h4>
                            <span className="text-[11px] text-stone-500">{ref}</span>
                          </div>
                          {novelParagraphs.length > 0 && novelty && novelParagraphs.length < novelty.length && (
                            <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 border border-emerald-200">
                              Özgün vurgu ({novelParagraphs.length}/{novelty.length} paragraf öne çıkarıldı)
                            </span>
                          )}
                          <p
                            dir={t.language === 'ar' ? 'rtl' : 'ltr'}
                            lang={t.language === 'ar' ? 'ar' : 'tr'}
                            className="text-xs sm:text-[13px] leading-relaxed text-stone-700 whitespace-pre-line"
                          >
                            {preview}
                            {preview.length >= 1400 ? '…' : ''}
                          </p>
                        </div>
                      )
                    })
                  )}
                </section>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode
}
