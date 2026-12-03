import { useMemo, useState } from 'react'
import {
  HANEFI_FIQH_TOPICS,
  HANEFI_LEVEL_CONFIG,
  type HanefiFiqhIssue,
  type HanefiLevelKey
} from '../data/hanefiFiqhData'
import { HANEFI_DECISION_TREES } from '../data/hanefiDecisionTrees'
import { BookReader, type BookGoTo } from './BookReader'

function detectUsulEvidenceTags(issue: HanefiFiqhIssue): string[] {
  const combined = `${issue.imamNote} ${issue.kolay.dalilNote ?? ''} ${issue.orta.dalilNote ?? ''} ${issue.zor.dalilNote ?? ''}`
  const tags: string[] = []
  if (/\d{1,3}\s*[/:\.]\s*\d{1,3}|âyet|kur'an|nass|sûre/i.test(combined)) tags.push('Nass · Kur’an')
  if (/buhârî|müslim|tirmizî|ebû dâvûd|hadis|sünnet|rivayet/i.test(combined)) tags.push('Sünnet · Hadis')
  if (/istihsan|istihsân/i.test(combined)) tags.push('İstihsân')
  if (/kıyas|kıyâs/i.test(combined)) tags.push('Kıyas')
  if (/icmâ|icma|ittifak/i.test(combined)) tags.push('İcmâ')
  if (/örf|teâmül/i.test(combined)) tags.push('Örf')
  return tags.length > 0 ? tags : ['Zâhirü’r-Rivâye']
}
import type { ArabicPhraseTranslation, DictionaryMatch } from '../../../main/db/queries'

interface HanefiFikihProps {
  onSummarize?: (prompt: string) => void
  onOpenBook?: (bookId: string, sectionId?: number) => void
  onOpenAyah?: (surah: number, ayah: number) => void
  onOpenHadith?: () => void
  initialBookGoTo?: BookGoTo | null
}

function extractAyahRefs(text: string): { label: string; surah: number; ayah: number }[] {
  const out: { label: string; surah: number; ayah: number }[] = []
  const seen = new Set<string>()
  const re = /([A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû'’\-]+)?\s*(\d{1,3})\s*[/:\.]\s*(\d{1,3})/g
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    const surah = Number(m[2])
    const ayah = Number(m[3])
    if (surah < 1 || surah > 114 || ayah < 1 || ayah > 286) continue
    const key = `${surah}:${ayah}`
    if (seen.has(key)) continue
    seen.add(key)
    const name = m[1] && m[1].length >= 3 ? `${m[1]} ` : ''
    out.push({ label: `${name}${surah}:${ayah}`, surah, ayah })
  }
  return out
}

function InteractiveHanefiArabic({
  text,
  onWordOrSentenceSelect
}: {
  text: string
  onWordOrSentenceSelect: (selectedAr: string, fullContextAr: string) => void
}): React.JSX.Element {
  const tokens = useMemo(() => {
    return text.split(/(\s+|[،.؛:!؟()«»""﴿﴾]+)/)
  }, [text])

  function handleMouseUp(): void {
    if (typeof window === 'undefined' || !window.getSelection) return
    const sel = window.getSelection()?.toString().trim() ?? ''
    if (sel.length >= 3 && /[\u0600-\u06FF]/.test(sel) && /\s/.test(sel)) {
      onWordOrSentenceSelect(sel, text)
    }
  }

  return (
    <span onMouseUp={handleMouseUp}>
      {tokens.map((token, idx) => {
        const isWord = /[\u0600-\u06FF]/.test(token) && token.trim().length > 0
        if (!isWord) return token
        return (
          <span
            key={idx}
            onClick={() => {
              const sel =
                typeof window !== 'undefined' && window.getSelection
                  ? window.getSelection()?.toString().trim() ?? ''
                  : ''
              if (sel.length >= 3 && /\s/.test(sel)) return
              onWordOrSentenceSelect(token, text)
            }}
            className="cursor-pointer rounded-xs px-0.5 transition hover:bg-amber-400/35 dark:hover:bg-amber-500/30 hover:text-rubric-800 dark:hover:text-amber-200 selection:bg-amber-300/75"
            title="Kelime manası için tıklayın veya cümle tercümesi için fareyle seçin"
          >
            {token}
          </span>
        )
      })}
    </span>
  )
}

function buildHanefiIssuePrompt(
  topicTitle: string,
  issue: HanefiFiqhIssue,
  selectedLevels: HanefiLevelKey[]
): string {
  const levelBlocks = selectedLevels
    .map((lvl) => {
      const cfg = HANEFI_LEVEL_CONFIG[lvl]
      const data = issue[lvl]
      return (
        `### ${cfg.name} — ${data.sourceTitle} (${data.author})\n` +
        `Arapça Metin:\n${data.textAr}\n` +
        `Türkçe İzah:\n${data.textTr}`
      )
    })
    .join('\n\n')

  return (
    `Hanefî Fıkhı "${topicTitle} — ${issue.title}" meselesini seçilen kaynak kademelerine (Kolay/Az Ayrıntılı, Orta/Delilli Ayrıntılı, Zor/Çok Ayrıntılı) göre derinlemesine tahlil et:\n\n` +
    `Müftâ-bih Hüküm Özeti: ${issue.muftaBihSummary}\n` +
    `İmamlar Arası Not: ${issue.imamNote}\n\n` +
    `${levelBlocks}\n\n` +
    `Lütfen cevabında:\n` +
    `1. Hanefî mezhebinde fetvaya esas olan (müftâ-bih) hükmü maddeler halinde özetle.\n` +
    `2. İmâm-ı Âzam Ebû Hanîfe ile İmâmeyn (İmam Ebû Yûsuf ve İmam Muhammed) arasındaki ittifak ve ihtilaf noktalarını açıkla.\n` +
    `3. Arapça ibaredeki kilit fıkıh ıstılahlarını ve usûlî delilleri izah et.`
  )
}

export function HanefiFikih({
  onSummarize,
  onOpenAyah,
  onOpenHadith,
  initialBookGoTo
}: HanefiFikihProps): React.JSX.Element {
  const [topicId, setTopicId] = useState<string>(HANEFI_FIQH_TOPICS[0].id)
  const [selectedSubtopic, setSelectedSubtopic] = useState<string>('Tümü')
  const [searchFilter, setSearchFilter] = useState<string>('')
  const [viewMode, setViewMode] = useState<'kademe_okuma' | 'matris' | 'cozucu' | 'kulliyat'>(
    initialBookGoTo ? 'kulliyat' : 'kademe_okuma'
  )
  const [activeTreeId, setActiveTreeId] = useState<string>(HANEFI_DECISION_TREES[0].id)
  const [treeHistory, setTreeHistory] = useState<string[]>([HANEFI_DECISION_TREES[0].startId])
  const [selectedLevels, setSelectedLevels] = useState<HanefiLevelKey[]>(['kolay', 'orta', 'zor'])
  const [bilingualLayout, setBilingualLayout] = useState<'yan_yana' | 'alt_alta'>('yan_yana')
  const [internalBookGoTo, setInternalBookGoTo] = useState<BookGoTo | null>(initialBookGoTo ?? null)
  const [lookupResult, setLookupResult] = useState<{
    textAr: string
    loading: boolean
    phraseRes: ArabicPhraseTranslation | null
    dictMatches: DictionaryMatch[]
  } | null>(null)

  const currentTopic = useMemo(() => {
    return HANEFI_FIQH_TOPICS.find((t) => t.id === topicId) ?? HANEFI_FIQH_TOPICS[0]
  }, [topicId])

  const displayIssues = useMemo(() => {
    let list = currentTopic.issues
    if (selectedSubtopic !== 'Tümü') {
      list = list.filter((iss) => iss.subtopic === selectedSubtopic)
    }
    if (searchFilter.trim()) {
      const q = searchFilter.toLocaleLowerCase('tr-TR').trim()
      list = list.filter(
        (iss) =>
          iss.title.toLocaleLowerCase('tr-TR').includes(q) ||
          iss.muftaBihSummary.toLocaleLowerCase('tr-TR').includes(q) ||
          iss.kolay.textTr.toLocaleLowerCase('tr-TR').includes(q) ||
          iss.orta.textTr.toLocaleLowerCase('tr-TR').includes(q) ||
          iss.zor.textTr.toLocaleLowerCase('tr-TR').includes(q) ||
          iss.kolay.textAr.includes(q) ||
          iss.orta.textAr.includes(q) ||
          iss.zor.textAr.includes(q)
      )
    }
    return list
  }, [currentTopic, selectedSubtopic, searchFilter])

  function toggleLevel(key: HanefiLevelKey): void {
    if (selectedLevels.includes(key)) {
      if (selectedLevels.length > 1) {
        setSelectedLevels(selectedLevels.filter((k) => k !== key))
      }
    } else {
      const order: HanefiLevelKey[] = ['kolay', 'orta', 'zor']
      setSelectedLevels(order.filter((k) => k === key || selectedLevels.includes(k)))
    }
  }

  async function handleArabicLookup(selectedAr: string, contextAr: string): Promise<void> {
    const clean = selectedAr.trim()
    if (!clean) return
    setLookupResult({ textAr: clean, loading: true, phraseRes: null, dictMatches: [] })
    try {
      const [phraseRes, dictMatches] = await Promise.all([
        typeof window.api.translateArabicText === 'function'
          ? window.api.translateArabicText(clean, contextAr).catch(() => null)
          : Promise.resolve(null),
        typeof window.api.searchDictionary === 'function'
          ? window.api.searchDictionary(clean).catch(() => [])
          : Promise.resolve([])
      ])
      setLookupResult({
        textAr: clean,
        loading: false,
        phraseRes,
        dictMatches: dictMatches ?? []
      })
    } catch {
      setLookupResult((cur) => (cur ? { ...cur, loading: false } : null))
    }
  }

  function openInHanefiLibrary(bookId: string): void {
    setInternalBookGoTo({ bookId })
    setViewMode('kulliyat')
  }

  return (
    <div className="space-y-5">
      {/* Unified Hanefi Fiqh Command Bar */}
      <div className="rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-stone-50/95 dark:bg-stone-900/80 p-4 shadow-xs backdrop-blur-xs">
        {/* Top Row: Topic Selector, View Mode Switcher, Search & AI */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/80 dark:border-stone-800 pb-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0 w-full sm:w-auto">
            {viewMode !== 'kulliyat' && viewMode !== 'cozucu' && (
              <>
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                  <span>Hanefî Fıkıh Babı:</span>
                </span>
                <select
                  aria-label="Hanefî Fıkıh Konusu Seç"
                  value={topicId}
                  onChange={(e) => {
                    setTopicId(e.target.value)
                    setSelectedSubtopic('Tümü')
                  }}
                  className="w-full max-w-full min-w-0 sm:w-auto truncate rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-3 py-1.5 text-xs font-bold text-stone-900 dark:text-stone-100 shadow-2xs focus:border-emerald-600 focus:outline-hidden"
                >
                  {HANEFI_FIQH_TOPICS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </>
            )}

            {/* Mode Switcher */}
            <div className="grid w-full grid-cols-1 gap-1 sm:inline-flex sm:w-auto sm:items-center sm:gap-0 rounded-xl sm:rounded-lg border border-stone-300/80 dark:border-stone-700 bg-stone-200/60 dark:bg-stone-800 p-1 sm:p-0.5 text-xs shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode('kademe_okuma')}
                className={`rounded-lg sm:rounded-md px-3 py-1.5 sm:py-1 text-center text-xs font-semibold transition ${
                  viewMode === 'kademe_okuma'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-950'
                }`}
              >
                Kademeli Okuma (Arapça & Türkçe)
              </button>
              <button
                type="button"
                onClick={() => setViewMode('matris')}
                className={`rounded-lg sm:rounded-md px-3 py-1.5 sm:py-1 text-center text-xs font-semibold transition ${
                  viewMode === 'matris'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-950'
                }`}
              >
                3 Kademe Kıyas Tablosu
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cozucu')}
                className={`rounded-lg sm:rounded-md px-3 py-1.5 sm:py-1 text-center text-xs font-semibold transition ${
                  viewMode === 'cozucu'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-950'
                }`}
              >
                Mesele Çözücü (Karar Ağacı)
              </button>
              <button
                type="button"
                onClick={() => setViewMode('kulliyat')}
                className={`rounded-lg sm:rounded-md px-3 py-1.5 sm:py-1 text-center text-xs font-semibold transition ${
                  viewMode === 'kulliyat'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-950'
                }`}
              >
                Hanefî Eserler Kitaplığı (Tam Metin)
              </button>
            </div>
          </div>

          {viewMode !== 'kulliyat' && viewMode !== 'cozucu' && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                placeholder="Mesele, Arapça ibare veya hüküm ara..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-900 placeholder:text-stone-400 shadow-2xs focus:border-emerald-600 focus:outline-hidden w-full sm:w-64 transition"
              />

              {/* Bilingual Layout Toggle */}
              <div className="inline-flex items-center rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setBilingualLayout('yan_yana')}
                  className={`rounded px-2 py-0.5 font-semibold transition ${
                    bilingualLayout === 'yan_yana'
                      ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-950 dark:text-amber-200'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                  title="Arapça ve Türkçe metni yan yana sütunlarda göster"
                >
                  ◫ Yan Yana (Ar/Tr)
                </button>
                <button
                  type="button"
                  onClick={() => setBilingualLayout('alt_alta')}
                  className={`rounded px-2 py-0.5 font-semibold transition ${
                    bilingualLayout === 'alt_alta'
                      ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-950 dark:text-amber-200'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                  title="Önce Arapça metni, hemen altında Türkçe tercümeyi göster"
                >
                  ▤ Alt Alta (Ar/Tr)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Second Row: 3 Detail Levels (Kolay / Orta / Zor) & Presets */}
        {viewMode !== 'kulliyat' && viewMode !== 'cozucu' && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider mr-1">
                Kaynak Ayrıntı Kademesi:
              </span>
              {(['kolay', 'orta', 'zor'] as HanefiLevelKey[]).map((key) => {
                const cfg = HANEFI_LEVEL_CONFIG[key]
                const isChecked = selectedLevels.includes(key)
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleLevel(key)}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition border ${
                      isChecked
                        ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 border-stone-300 dark:border-stone-600 shadow-2xs'
                        : 'bg-stone-100/60 dark:bg-stone-850 text-stone-400 border-stone-200 dark:border-stone-800 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <span
                      className={`text-[10px] font-bold ${
                        isChecked ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-400'
                      }`}
                    >
                      {isChecked ? '✓' : '+'}
                    </span>
                    <span>{cfg.shortTitle}</span>
                  </button>
                )
              })}
            </div>

            {/* Quick Level Presets */}
            <div className="flex flex-wrap items-center gap-1 text-xs">
              <span className="text-[10px] font-semibold text-stone-400 uppercase mr-1">Ayrıntı Seçimi:</span>
              <button
                type="button"
                onClick={() => setSelectedLevels(['kolay'])}
                className={`rounded-md px-2.5 py-0.5 text-xs font-medium transition border ${
                  selectedLevels.length === 1 && selectedLevels[0] === 'kolay'
                    ? 'bg-emerald-800 text-white border-emerald-900 font-semibold shadow-2xs'
                    : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-100'
                }`}
              >
                Sadece Kolay (Az Ayrıntı)
              </button>
              <button
                type="button"
                onClick={() => setSelectedLevels(['kolay', 'orta'])}
                className={`rounded-md px-2.5 py-0.5 text-xs font-medium transition border ${
                  selectedLevels.length === 2 &&
                  selectedLevels.includes('kolay') &&
                  selectedLevels.includes('orta')
                    ? 'bg-emerald-800 text-white border-emerald-900 font-semibold shadow-2xs'
                    : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-100'
                }`}
              >
                Kolay ⟷ Orta
              </button>
              <button
                type="button"
                onClick={() => setSelectedLevels(['orta', 'zor'])}
                className={`rounded-md px-2.5 py-0.5 text-xs font-medium transition border ${
                  selectedLevels.length === 2 &&
                  selectedLevels.includes('orta') &&
                  selectedLevels.includes('zor')
                    ? 'bg-emerald-800 text-white border-emerald-900 font-semibold shadow-2xs'
                    : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-100'
                }`}
              >
                Orta ⟷ Zor
              </button>
              <button
                type="button"
                onClick={() => setSelectedLevels(['kolay', 'orta', 'zor'])}
                className={`rounded-md px-2.5 py-0.5 text-xs font-medium transition border ${
                  selectedLevels.length === 3
                    ? 'bg-emerald-800 text-white border-emerald-900 font-semibold shadow-2xs'
                    : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-100'
                }`}
              >
                3 Kademe Birden (Tam İhâta)
              </button>
            </div>
          </div>
        )}

        {/* Subtopic Filter Chips */}
        {viewMode !== 'kulliyat' && currentTopic.subtopics.length > 1 && (
          <div className="mt-2.5 pt-2 border-t border-stone-200/60 dark:border-stone-800 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-semibold text-stone-400 uppercase mr-1">Alt Fasıllar:</span>
            {currentTopic.subtopics.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedSubtopic(st)}
                className={`rounded-md px-2.5 py-0.5 text-xs font-medium transition ${
                  selectedSubtopic === st
                    ? 'bg-emerald-800 text-white font-semibold shadow-2xs'
                    : 'bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3-Tier Overview Cards (Kolay, Orta, Zor Kaynak Rehberi) */}
      {viewMode !== 'kulliyat' && viewMode !== 'cozucu' && (
        <div className="grid gap-3 md:grid-cols-3">
          {(['kolay', 'orta', 'zor'] as HanefiLevelKey[]).map((key) => {
            const cfg = HANEFI_LEVEL_CONFIG[key]
            const active = selectedLevels.includes(key)
            return (
              <div
                key={key}
                className={`rounded-xl border-2 p-3.5 transition ${cfg.borderClass} ${cfg.bgClass} ${
                  active ? 'opacity-100 shadow-xs' : 'opacity-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className={`font-bold text-xs ${cfg.accentTextClass}`}>{cfg.name}</span>
                  <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${cfg.badgeClass}`}>
                    {cfg.detailBadge}
                  </span>
                </div>
                <p className="text-[11px] text-stone-700 dark:text-stone-300 leading-relaxed mb-2">
                  {cfg.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 border-t border-stone-200/70 dark:border-stone-700/60">
                  {cfg.books.map((bk) => (
                    <button
                      key={bk.id}
                      type="button"
                      onClick={() => openInHanefiLibrary(bk.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-stone-300/80 dark:border-stone-700 bg-white/90 dark:bg-stone-800 px-2 py-0.5 text-[10px] font-semibold text-stone-800 dark:text-stone-200 hover:border-amber-500 transition cursor-pointer"
                      title={`${bk.title} (${bk.author}) — ${bk.role}. Tam metni okumak için tıklayın.`}
                    >
                      <span>{bk.title.split(' (')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Interactive Arabic Word / Sentence Lookup Card */}
      {lookupResult && (
        <div className="rounded-2xl border-2 border-amber-400/90 dark:border-amber-700 bg-amber-50/95 dark:bg-stone-900/95 p-4 shadow-md">
          <div className="flex items-start justify-between gap-3 border-b border-amber-200 dark:border-stone-700 pb-2 mb-2.5">
            <div>
              <span className="inline-block rounded bg-amber-200 dark:bg-amber-950 text-amber-950 dark:text-amber-200 text-[10px] font-bold px-2 py-0.5 mb-1">
                Hanefî Fıkıh İbaresi & Kelime Tahlili
              </span>
              <p dir="rtl" lang="ar" className="font-arabic text-xl font-bold text-stone-950 dark:text-stone-100">
                {lookupResult.textAr}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLookupResult(null)}
              className="rounded-lg border border-amber-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1 text-xs font-bold text-stone-600 dark:text-stone-300 hover:text-stone-950"
            >
              Kapat
            </button>
          </div>
          {lookupResult.loading ? (
            <p className="text-xs text-stone-600 dark:text-stone-400 py-1">⏳ Türkçe manası ve ıstılah karşılığı getiriliyor…</p>
          ) : (
            <div className="space-y-2 text-xs">
              {lookupResult.phraseRes?.translation_tr && (
                <div className="rounded-xl border border-emerald-400/80 dark:border-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/40 p-3">
                  <p className="text-sm font-semibold text-stone-900 dark:text-stone-100 leading-relaxed">
                    {lookupResult.phraseRes.translation_tr}
                  </p>
                </div>
              )}
              {lookupResult.phraseRes && lookupResult.phraseRes.word_by_word.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {lookupResult.phraseRes.word_by_word.map((wb, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1"
                    >
                      <strong className="font-arabic text-base text-rubric-800 dark:text-amber-300">{wb.word_ar}</strong>
                      <span className="text-stone-700 dark:text-stone-200">{wb.meaning_tr}</span>
                    </span>
                  ))}
                </div>
              )}
              {(!lookupResult.phraseRes || lookupResult.phraseRes.word_by_word.length === 0) &&
                lookupResult.dictMatches.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {lookupResult.dictMatches.slice(0, 6).map((dm, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1"
                      >
                        <strong className="font-arabic text-base text-rubric-800 dark:text-amber-300">
                          {dm.headword_ar}
                        </strong>
                        <span className="text-stone-700 dark:text-stone-200">{dm.meaning_tr}</span>
                      </span>
                    ))}
                  </div>
                )}
            </div>
          )}
        </div>
      )}

      {/* VIEW: MESELE ÇÖZÜCÜ (PRATİK HANEFÎ FIKIH KARAR AĞAÇLARI) */}
      {viewMode === 'cozucu' && (() => {
        const tree = HANEFI_DECISION_TREES.find((t) => t.id === activeTreeId) ?? HANEFI_DECISION_TREES[0]
        const currentNodeId = treeHistory[treeHistory.length - 1] ?? tree.startId
        const node = tree.nodes[currentNodeId] ?? tree.nodes[tree.startId]
        return (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {HANEFI_DECISION_TREES.map((t) => {
                const active = t.id === tree.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveTreeId(t.id)
                      setTreeHistory([t.startId])
                    }}
                    className={`rounded-xl border-2 p-3.5 text-left transition cursor-pointer ${
                      active
                        ? 'border-emerald-700 bg-emerald-50/80 dark:bg-emerald-950/40 shadow-xs'
                        : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-emerald-400'
                    }`}
                  >
                    <span className="inline-block rounded bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 text-[10px] font-bold text-emerald-900 dark:text-emerald-200 mb-1.5">
                      {t.category}
                    </span>
                    <h3 className="font-serif text-sm font-bold text-stone-900 dark:text-stone-100">{t.title}</h3>
                    <p className="mt-1 text-[11px] text-stone-600 dark:text-stone-400 leading-relaxed">{t.summary}</p>
                  </button>
                )
              })}
            </div>

            <div className="rounded-2xl border-2 border-emerald-700/30 bg-white dark:bg-stone-900 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 dark:border-stone-800 pb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                    Hanefî Mesele Çözücü · Adım {treeHistory.length}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">{tree.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  {treeHistory.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setTreeHistory((h) => h.slice(0, -1))}
                      className="rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-1 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100"
                    >
                      ← Önceki Adım
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setTreeHistory([tree.startId])}
                    className="rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-1 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100"
                  >
                    Başa Dön
                  </button>
                </div>
              </div>

              {node.ruling ? (
                <div className="rounded-xl border-2 border-emerald-600/40 bg-emerald-50/70 dark:bg-emerald-950/30 p-5 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-emerald-800 px-3 py-0.5 text-xs font-bold text-white">
                      Hüküm: {node.ruling.badge}
                    </span>
                    <h4 className="font-serif text-base font-bold text-stone-900 dark:text-stone-100">
                      {node.ruling.title}
                    </h4>
                  </div>
                  <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                    {node.ruling.verdict}
                  </p>
                  <p className="text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                    {node.ruling.explanation}
                  </p>
                  <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-800/50 text-xs text-stone-600 dark:text-stone-400">
                    <strong>Klasik Kaynak:</strong> {node.ruling.source}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-base font-semibold text-stone-900 dark:text-stone-100 leading-relaxed">
                    {node.question}
                  </p>
                  {node.hint && (
                    <p className="rounded-lg bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-950 dark:text-amber-200">
                      <strong>Not:</strong> {node.hint}
                    </p>
                  )}
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {(node.options ?? []).map((opt) => (
                      <button
                        key={opt.nextId}
                        type="button"
                        onClick={() => setTreeHistory((h) => [...h, opt.nextId])}
                        className="rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-4 py-3 text-left text-sm font-medium text-stone-900 dark:text-stone-100 hover:border-emerald-600 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40 transition cursor-pointer"
                      >
                        {opt.label} →
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      })()}

      {/* VIEW 1: KADEMELİ ARAPÇA + TÜRKÇE OKUMA ALANI */}
      {viewMode === 'kademe_okuma' && (
        <div className="space-y-6">
          {/* Topic Usul & Zahirü'r-Rivaye Banner */}
          <div className="grid gap-4 md:grid-cols-2 text-xs">
            <div className="rounded-xl border border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 shadow-2xs">
              <div className="flex items-center justify-between mb-1.5">
                <h4 className="font-bold text-sm text-emerald-950 dark:text-emerald-200 flex items-center gap-1.5">
                  Hanefî Usûl Kaidesi ({currentTopic.title.split(' (')[0]})
                </h4>
                <span className="font-arabic text-base font-bold text-emerald-800 dark:text-emerald-300">
                  {currentTopic.arabicTitle}
                </span>
              </div>
              <p className="leading-relaxed text-stone-800 dark:text-stone-200">{currentTopic.usulPrinciple}</p>
            </div>

            <div className="rounded-xl border border-amber-300 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/30 p-4 shadow-2xs">
              <h4 className="font-bold text-sm text-amber-950 dark:text-amber-200 mb-1.5 flex items-center gap-1.5">
                Zâhirü’r-Rivâye & Fetva Esası
              </h4>
              <p className="leading-relaxed text-stone-800 dark:text-stone-200">{currentTopic.zahiruRivayeNote}</p>
            </div>
          </div>

          {/* Issues List with 3-Tier Bilingual Cards */}
          {displayIssues.map((issue, idx) => (
            <article
              key={issue.id}
              className="rounded-2xl border border-stone-300/90 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm overflow-hidden"
            >
              {/* Issue Header */}
              <div className="border-b border-stone-200 dark:border-stone-800 bg-stone-100/80 dark:bg-stone-850 px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-800 text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <span className="rounded-md bg-emerald-100 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-800 px-2 py-0.5 text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
                        {issue.subtopic}
                      </span>
                      <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
                        {issue.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-stone-800 dark:text-stone-200 leading-relaxed pt-1">
                      <strong className="text-emerald-800 dark:text-emerald-300">Müftâ-bih Hüküm: </strong>
                      {issue.muftaBihSummary}
                    </p>
                    <p className="text-xs text-stone-600 dark:text-stone-400">
                      <strong>İmamlar İttifakı / İhtilafı: </strong>
                      {issue.imamNote}
                    </p>
                  </div>

                  {onSummarize && (
                    <button
                      type="button"
                      onClick={() =>
                        onSummarize(buildHanefiIssuePrompt(currentTopic.title, issue, selectedLevels))
                      }
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-950 transition shadow-2xs cursor-pointer"
                    >
                      <span>AI ile Hanefî Şerhi</span>
                    </button>
                  )}
                </div>

                {/* Key Fiqh Terms Strip */}
                {issue.keyTerms.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-stone-200/80 dark:border-stone-800 flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                      Kilit Istılahlar:
                    </span>
                    {issue.keyTerms.map((kt, kIdx) => (
                      <span
                        key={kIdx}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1 text-xs shadow-2xs"
                        title={kt.meaning}
                      >
                        <strong className="font-arabic text-sm text-rubric-700 dark:text-amber-300">
                          {kt.termAr}
                        </strong>
                        <span className="font-bold text-stone-800 dark:text-stone-200">{kt.termTr}:</span>
                        <span className="text-stone-600 dark:text-stone-400">{kt.meaning}</span>
                      </span>
                    ))}
                  </div>
                )}

                {/* İmamlar Arası İhtilaf & Usûlî Delil Matrisi */}
                <div className="mt-3 grid gap-2.5 sm:grid-cols-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-white/80 dark:bg-stone-900/70 p-3 text-xs">
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                      Müftâ-bih (Fetva Esası)
                    </span>
                    <p className="mt-0.5 text-stone-800 dark:text-stone-200 leading-relaxed">{issue.muftaBihSummary}</p>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                      İmâm-ı Âzam · İmâmeyn İhtilafı
                    </span>
                    <p className="mt-0.5 text-stone-700 dark:text-stone-300 leading-relaxed">{issue.imamNote}</p>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-500">
                      Usûlî Delil Katmanı
                    </span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {detectUsulEvidenceTags(issue).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-emerald-600/30 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 3 Detail Tiers (Kolay / Orta / Zor) Bilingual Reading Area */}
              <div className="p-5 space-y-5">
                {selectedLevels.map((lvlKey) => {
                  const cfg = HANEFI_LEVEL_CONFIG[lvlKey]
                  const tier = issue[lvlKey]
                  return (
                    <div
                      key={lvlKey}
                      className={`rounded-xl border-2 ${cfg.borderClass} ${cfg.bgClass} overflow-hidden shadow-xs`}
                    >
                      {/* Tier Header */}
                      <div
                        className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b ${cfg.borderClass} ${cfg.headerBgClass}`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold ${cfg.badgeClass}`}>
                            {cfg.shortTitle}
                          </span>
                          <span className={`font-bold text-xs sm:text-sm ${cfg.accentTextClass}`}>
                            {tier.sourceTitle}
                          </span>
                          <span className="text-xs text-stone-600 dark:text-stone-400">
                            ({tier.author})
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-white/80 dark:bg-stone-900/70 px-2 py-0.5 text-[10px] font-semibold text-stone-700 dark:text-stone-300 border border-stone-300/60 dark:border-stone-700">
                            {tier.detailLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => openInHanefiLibrary(tier.bookId)}
                            className="shrink-0 whitespace-nowrap rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-0.5 text-[11px] font-bold text-stone-800 dark:text-stone-200 hover:bg-amber-50 transition cursor-pointer"
                          >
                            Eseri Aç →
                          </button>
                        </div>
                      </div>

                      {/* Bilingual Arabic + Turkish Content */}
                      <div
                        className={
                          bilingualLayout === 'yan_yana'
                            ? 'grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-stone-200/80 dark:divide-stone-800'
                            : 'space-y-4 p-4'
                        }
                      >
                        {/* Arabic Original Box */}
                        <div className={bilingualLayout === 'yan_yana' ? 'p-4 sm:p-5 lg:order-2' : ''}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-950/70 px-2 py-0.5 rounded">
                              Arapça Orijinal İbare (Kelimeye Tıkla / Cümle Seç)
                            </span>
                          </div>
                          <p
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-xl sm:text-2xl leading-[2.15] text-stone-950 dark:text-stone-100 text-right"
                          >
                            <InteractiveHanefiArabic
                              text={tier.textAr}
                              onWordOrSentenceSelect={handleArabicLookup}
                            />
                          </p>
                        </div>

                        {/* Turkish Translation Box */}
                        <div className={bilingualLayout === 'yan_yana' ? 'p-4 sm:p-5 lg:order-1' : ''}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-950/70 px-2 py-0.5 rounded">
                              Tam Türkçe Tercüme & Fıkhî İzah
                            </span>
                          </div>
                          <p className="text-sm sm:text-[15px] leading-[1.85] text-stone-900 dark:text-stone-100 font-medium">
                            {tier.textTr}
                          </p>
                          {tier.dalilNote && (
                            <div className="mt-2.5 rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/40 px-3 py-1.5 text-xs text-stone-800 dark:text-stone-200 space-y-1.5">
                              <p>
                                <strong className="text-amber-900 dark:text-amber-300">Şer‘î Delil: </strong>
                                {tier.dalilNote}
                              </p>
                              {(onOpenAyah || onOpenHadith) && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {onOpenAyah &&
                                    extractAyahRefs(tier.dalilNote).map((ref) => (
                                      <button
                                        key={`${ref.surah}:${ref.ayah}`}
                                        type="button"
                                        onClick={() => onOpenAyah(ref.surah, ref.ayah)}
                                        className="rounded-md border border-rubric-600/40 bg-rubric-50 px-2 py-0.5 text-[10px] font-bold text-rubric-700 hover:bg-rubric-100 cursor-pointer"
                                      >
                                        Âyet Delili: {ref.label} ↗
                                      </button>
                                    ))}
                                  {onOpenHadith && /Buhârî|Müslim|Ebû Dâvûd|Tirmizî|Nesâî|İbn Mâce|Hadis/i.test(tier.dalilNote) && (
                                    <button
                                      type="button"
                                      onClick={() => onOpenHadith()}
                                      className="rounded-md border border-amber-400/60 bg-amber-100/80 px-2 py-0.5 text-[10px] font-bold text-amber-900 hover:bg-amber-200 cursor-pointer"
                                    >
                                      Hadis Kütüphanesinde İncele ↗
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* VIEW 2: 3 KADEME MUKAYESE TABLOSU (Mukayeseli Fıkıh Matrisi Tarzında) */}
      {viewMode === 'matris' && (
        <div className="overflow-hidden rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-xs">
          <div className="border-b border-stone-200 dark:border-stone-800 bg-stone-100/80 dark:bg-stone-850 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                {currentTopic.title} — Hanefî Kaynakları 3 Kademe Mukayese Tablosu
              </h3>
              <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">
                Aynı fıkhî meselenin Kolay (Az Ayrıntılı), Orta (Delilli) ve Zor (Çok Ayrıntılı) Hanefî kaynaklarındaki Arapça ve Türkçe metinlerinin yan yana kıyası.
              </p>
            </div>
            <span className="rounded bg-emerald-100 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-800 px-2.5 py-0.5 text-xs font-bold text-emerald-900 dark:text-emerald-200">
              {displayIssues.length} Mesele • {selectedLevels.length} Kademe
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-stone-300 dark:border-stone-700 bg-stone-100 dark:bg-stone-850 font-bold text-stone-800 dark:text-stone-200">
                  <th className="p-3.5 w-1/5 min-w-[180px]">Mesele & Müftâ-bih Hüküm</th>
                  {selectedLevels.map((lvl) => {
                    const cfg = HANEFI_LEVEL_CONFIG[lvl]
                    return (
                      <th
                        key={lvl}
                        className={`p-3.5 min-w-[260px] border-l border-stone-200 dark:border-stone-700 ${cfg.headerBgClass} ${cfg.accentTextClass}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span>{cfg.name}</span>
                          <span className={`rounded px-1.5 py-0.5 text-[10px] ${cfg.badgeClass}`}>
                            {cfg.detailBadge}
                          </span>
                        </div>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                {displayIssues.map((iss) => (
                  <tr key={iss.id} className="align-top hover:bg-stone-50/60 dark:hover:bg-stone-850/40">
                    <td className="p-3.5 bg-stone-50/50 dark:bg-stone-900/50">
                      <p className="text-sm font-bold text-stone-900 dark:text-stone-100 mb-1">{iss.title}</p>
                      <span className="inline-block rounded bg-emerald-100 dark:bg-emerald-950 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900 dark:text-emerald-200 mb-2">
                        {iss.subtopic}
                      </span>
                      <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                        {iss.muftaBihSummary}
                      </p>
                    </td>
                    {selectedLevels.map((lvl) => {
                      const cfg = HANEFI_LEVEL_CONFIG[lvl]
                      const tier = iss[lvl]
                      return (
                        <td
                          key={lvl}
                          className={`p-3.5 border-l border-stone-200 dark:border-stone-800 ${cfg.bgClass} space-y-2.5`}
                        >
                          <div className="flex items-center justify-between border-b border-stone-200/70 dark:border-stone-700 pb-1">
                            <span className="font-bold text-[11px] text-stone-800 dark:text-stone-200">
                              {tier.sourceTitle}
                            </span>
                            <button
                              type="button"
                              onClick={() => openInHanefiLibrary(tier.bookId)}
                              className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 underline cursor-pointer"
                            >
                              Eseri Aç
                            </button>
                          </div>
                          <p
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-lg leading-[1.95] text-stone-950 dark:text-stone-100 text-right bg-white/70 dark:bg-stone-900/60 rounded-lg p-2.5 border border-stone-200/70 dark:border-stone-800"
                          >
                            <InteractiveHanefiArabic
                              text={tier.textAr}
                              onWordOrSentenceSelect={handleArabicLookup}
                            />
                          </p>
                          <p className="text-xs leading-relaxed text-stone-900 dark:text-stone-100 font-medium">
                            {tier.textTr}
                          </p>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 3: HANEFÎ ESERLER KİTAPLIĞI (TAM METİN OKUYUCU — Kolay / Orta / Zor Hanefî Klasikleri) */}
      {viewMode === 'kulliyat' && (
        <div className="h-[78vh] rounded-2xl border border-stone-200 dark:border-stone-800 bg-white/50 dark:bg-stone-900/50 p-3 overflow-hidden flex flex-col">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-2">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-emerald-800 px-2.5 py-1 text-xs font-bold text-white">
                Hanefî Fıkhı Tam Metin Kitaplığı
              </span>
              <span className="text-xs text-stone-600 dark:text-stone-300">
                Kolay (Nûru’l-Îzâh, Kudûrî, Mültekâ) • Orta (el-İhtiyâr, Câmiu’s-Sağîr, el-Hidâye) • Zor (el-Mebsût, el-Binâye)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setViewMode('kademe_okuma')}
              className="rounded-lg border border-emerald-600/50 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 text-xs font-bold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 transition cursor-pointer"
            >
              ← 3 Kademeli Konu Okumasına Dön
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-hidden">
            <BookReader scope="hanefi" goTo={internalBookGoTo} onSummarize={onSummarize} />
          </div>
        </div>
      )}
    </div>
  )
}
