import { useEffect, useMemo, useRef, useState } from 'react'
import type { AyahTafsirCounts, MealEntry, MealSourceOption, TafsirEntry, TafsirSourceOption } from '../../../main/db/queries'
import { SourcePicker, type PickerItem } from './SourcePicker'
import { NotesBookmark } from './NotesBookmark'
import { normalizeArabic } from '../../../main/db/arabicNormalize'
import { hasEditionArtifacts, stripEditionArtifacts } from '../editionText'
import { computeNoveltyParagraphs } from '../utils/surahStudyEngine'
import { formatIsnadTafsir } from '../utils/isnadCitation'
import { OPEN_CORE_ONLY_SETTING_KEY, isOpenCoreTafsirId } from '../utils/sourceLicenses'
import { getScholarlyGuidance, isClassicalSunniSource } from '../data/scholarlyGuidance'
import { ScholarlyGuidanceBadge } from './ScholarlyGuidanceBadge'
import { COMPARE_PAGE_CHARS, splitTextIntoBookPages } from '../utils/bookPagination'

const SCHOOL_PRESETS: { id: string; label: string; patterns: string[] }[] = [
  {
    id: 'rivayet',
    label: 'Rivâyet Paketi (Taberî · İbn Kesîr · Süyûtî)',
    patterns: ['tabari', 'taberi', 'ibn-kathir', 'ibn-kesir', 'durr', 'baghawi', 'begavi']
  },
  {
    id: 'belagat',
    label: 'Dirâyet & Belâgat (Râzî · Zemahşerî · Ebüssuûd)',
    patterns: ['razi', 'kashshaf', 'kessaf', 'abu-suud', 'ebussuud', 'baydawi', 'beydavi', 'alusi']
  },
  {
    id: 'ahkam',
    label: 'Ahkâm & Hanefî (Cessâs · Nesefî · Kurtubî · Elmalılı)',
    patterns: ['jassas', 'cessas', 'nasafi', 'nesefi', 'qurtubi', 'kurtubi', 'elmalili']
  }
]

export interface TafsirGoTo {
  surah: number
  ayah: number
  sourceId: string
  term: string
  token: number
}

interface TafsirCompareProps {
  selected: { surah: number; ayah: number } | null
  ayahText?: string
  onSummarize?: (prompt: string) => void
  goTo?: TafsirGoTo | null
}

const TAFSIR_SELECTION_KEY = 'tefsir:selected-sources'
const MEAL_SELECTION_KEY = 'meal:selected-sources'
const CLEAN_EDITION_KEY = 'tefsir:hide-edition-marks'
const AI_SOURCE_CHAR_LIMIT = 6000
const AI_TOTAL_CHAR_LIMIT = 20000
const DEFAULT_TAFSIR_IDS = [
  'tr-tefsir-taberi',
  'tr-tefsir-ibn-kesir',
  'tr-tefsir-kurtubi',
  'tr-tefsir-elmalili-sade',
  'ar-tafsir-al-tabari',
  'ar-tafsir-ibn-kathir',
  'tr-tefsir-elmalili-orijinal',
  'tr-tefsir-tefhim'
]
const DEFAULT_TAFSIR_LIMIT = 4

function splitIntoComparePages(text: string): string[] {
  const paragraphs = text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean)
  const pages: string[] = []
  let page = ''

  for (const paragraph of paragraphs.length > 0 ? paragraphs : [text]) {
    if (page && page.length + paragraph.length + 2 > COMPARE_PAGE_CHARS) {
      pages.push(page)
      page = paragraph
    } else {
      page = page ? `${page}\n\n${paragraph}` : paragraph
    }
  }
  if (page) pages.push(page)
  return pages.length > 0 ? pages : ['']
}

function highlightReaderMatch(text: string, term: string): React.ReactNode {
  const needle = term.trim().split(/\s+/)[0]
  if (!needle) return text
  const index = text.toLocaleLowerCase('tr-TR').indexOf(needle.toLocaleLowerCase('tr-TR'))
  if (index < 0) return text
  return <>{text.slice(0, index)}<mark className="rounded bg-amber-200 px-0.5 text-stone-950">{text.slice(index, index + needle.length)}</mark>{text.slice(index + needle.length)}</>
}

function matchingReaderPage(pages: string[], term: string): number {
  const normalized = normalizeArabic(term).toLocaleLowerCase('tr-TR').trim()
  if (!normalized) return -1
  const contents = pages.map((page) => normalizeArabic(page).toLocaleLowerCase('tr-TR'))
  const exact = contents.findIndex((page) => page.includes(normalized))
  if (exact >= 0) return exact
  const firstWord = normalized.split(/\s+/)[0]
  return contents.findIndex((page) => page.includes(firstWord))
}

function parseIdSet(raw: string | null): Set<string> {
  if (!raw) return new Set()
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? new Set(parsed) : new Set()
  } catch {
    return new Set()
  }
}

export function parseTafsirBakRedirect(text: string): number | null {
  const trimmed = text.trim()
  if (!trimmed || trimmed.length > 180) return null
  const match = trimmed.match(/\bbak\s*:\s*(\d{1,3})\b/i)
  if (!match) return null
  const targetAyah = Number(match[1])
  return Number.isFinite(targetAyah) && targetAyah > 0 ? targetAyah : null
}

export interface BakChainResolution {
  status: 'resolved' | 'cycle' | 'max_depth' | 'missing'
  chain: number[]
  targetEntry?: TafsirEntry
}

export async function resolveTafsirBakChain(
  startAyah: number,
  firstTargetAyah: number,
  fetchTarget: (ayah: number) => Promise<TafsirEntry | null>,
  maxHops = 6
): Promise<BakChainResolution> {
  const visited = new Set<number>([startAyah])
  const chain: number[] = [startAyah]
  let currentTarget = firstTargetAyah

  for (let hop = 0; hop < maxHops; hop++) {
    if (visited.has(currentTarget)) {
      chain.push(currentTarget)
      return { status: 'cycle', chain }
    }
    visited.add(currentTarget)
    chain.push(currentTarget)
    const entry = await fetchTarget(currentTarget)
    if (!entry || !entry.text) {
      return { status: 'missing', chain }
    }
    const nextRedirect = parseTafsirBakRedirect(entry.text)
    if (nextRedirect === null) {
      return { status: 'resolved', chain, targetEntry: entry }
    }
    currentTarget = nextRedirect
  }

  return { status: 'max_depth', chain }
}

function buildStructuredSummaryPrompt(selected: { surah: number; ayah: number }, ayahText: string | undefined, tafsirs: TafsirEntry[], meals: MealEntry[]): string {
  const ayahSection = `AYAH ARABIC: ${ayahText ?? '(Arabic text unavailable; do not invent it)'}\n\n`
  let remainingChars = AI_TOTAL_CHAR_LIMIT
  const sources = tafsirs.map((t, index) => {
    if (remainingChars <= 0) return `SOURCE ${index + 1}: ${t.title} [text omitted to keep this request within the size limit]`
    const cleaned = stripEditionArtifacts(t.text)
    const allowance = Math.min(AI_SOURCE_CHAR_LIMIT, remainingChars)
    const clipped = cleaned.length > allowance
    const text = clipped ? `${cleaned.slice(0, allowance)}\n[Remaining source text omitted from this AI request.]` : cleaned
    remainingChars -= text.length
    return `SOURCE ${index + 1}: ${t.title}${t.author ? ` (${t.author})` : ''} [${t.language}]\n${text}`
  })
  const mealText = meals.map((m) => `MEAL: ${m.title} - ${m.translator}\n${m.text.slice(0, 1000)}${m.text.length > 1000 ? '\n[Remaining meal text omitted.]' : ''}`)
  return `${selected.surah}:${selected.ayah} ayah. Prepare a source-based study note using only the supplied texts.\n` +
    'Write the full note in Turkish. Use these headings in order: meaning; each source; shared readings; differences; key Arabic phrases and Turkish meanings; uncertainties. ' +
    'Tag each claim with [SOURCE 1] and never present information outside the supplied sources as certain.\n\n' +
    ayahSection + mealText.concat(sources).join('\n\n')
}

function Header({ selected }: { selected: { surah: number; ayah: number } | null }): React.JSX.Element | null {
  if (!selected) {
    return (
      <div className="reader-heading reader-heading--tafsir mb-6 text-center">
        <p className="text-xs tracking-wider text-stone-400">TEFSİR KARŞILAŞTIRMA</p>
        <h2 className="mt-1 text-lg text-stone-900">
          <span className="text-stone-400">—</span>
        </h2>
      </div>
    )
  }
  return null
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
      className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 shadow-2xs transition"
    >
      <span>{label}</span>
      <span className={count > 0 ? "font-bold text-rubric-700" : "text-stone-400 font-normal"}>
        {count > 0 ? `(${count} seçili)` : '(seçilmedi)'}
      </span>
      <span className="text-[10px] text-stone-400">{open ? '▲' : '▼'}</span>
    </button>
  )
}

function MealComparison({ meals }: { meals: MealEntry[] }): React.JSX.Element | null {
  if (meals.length === 0) return null
  return (
    <section className="reader-meals mb-6 rounded-xl border border-stone-200 bg-stone-50/60 p-4">
      <p className="mb-3 text-[11px] font-semibold tracking-wider text-stone-500 uppercase">Meal Karşılaştırma ({meals.length})</p>
      <div className="space-y-4">
        {meals.map((meal) => (
          <article key={meal.source_id} className="border-t border-stone-200/70 pt-3 first:border-t-0 first:pt-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xs font-bold text-rubric-700">{meal.title}</h3>
              {meal.combined_from && meal.combined_to && meal.combined_to > meal.combined_from ? (
                <span className="rounded-full border border-gold-200 bg-gold-100 px-2 py-0.5 text-[10px] font-semibold text-gold-700">
                  {meal.combined_from}–{meal.combined_to}. âyetler ortak meali
                </span>
              ) : null}
            </div>
            <div className="mt-1.5">
              <ScholarlyGuidanceBadge sourceId={meal.source_id} showClassicNotes={false} />
            </div>
            <p className="mt-1 whitespace-pre-line text-sm leading-6 text-stone-800">{meal.text}</p>
            <details className="mt-1.5 text-xs text-stone-500">
              <summary className="cursor-pointer font-medium hover:text-rubric-700">Meal kaynağı ve çevirmen</summary>
              <div className="mt-1 space-y-0.5 rounded-lg bg-stone-100/70 p-2.5 text-[11px]">
                <p><strong>Eser:</strong> {meal.title}</p>
                <p><strong>Çevirmen / hazırlayan:</strong> {meal.translator || 'Kaynakta belirtilmemiş'}</p>
                <p><strong>Dijital veri kökeni:</strong> {meal.origin_url ? <a href={meal.origin_url} className="underline hover:text-rubric-700">{meal.origin_url}</a> : 'Belirtilmemiş'}</p>
                <p><strong>Katalog notu:</strong> {meal.license_note || 'Belirtilmemiş'}</p>
                <p>Baskı bilgisi bu kayıtta doğrulanmış olarak bulunmuyor.</p>
              </div>
            </details>
          </article>
        ))}
      </div>
    </section>
  )
}

function TafsirSourceDetails({ entry }: { entry: TafsirEntry }): React.JSX.Element {
  return (
    <details className="border-t border-stone-200 px-4 py-3 text-xs leading-6 text-stone-600">
      <summary className="cursor-pointer font-medium text-rubric-700">Kaynak ve metin bilgisi</summary>
      <div className="mt-2 space-y-1">
        <p><strong>Eser:</strong> {entry.title}</p>
        <p><strong>Müellif:</strong> {entry.author || 'Katalogda belirtilmemiş'}</p>
        <p><strong>Dil:</strong> {entry.language === 'tr' ? 'Türkçe' : 'Arapça'}</p>
        {entry.ayah_to > entry.ayah_from ? (
          <p><strong>Kaydın ayet aralığı:</strong> {entry.ayah_from}–{entry.ayah_to}. Aynı kaynak metni bu aralıktaki ayetlere bağlanır.</p>
        ) : null}
        <p><strong>Dijital veri kökeni:</strong> {entry.origin_url ? <a className="underline hover:text-rubric-700" href={entry.origin_url}>{entry.origin_url}</a> : 'Katalogda belirtilmemiş'}</p>
        <p><strong>Katalog notu:</strong> {entry.license || 'Belirtilmemiş'}</p>
        <p>Baskı{entry.language === 'tr' ? ' ve çevirmen' : ''} bilgisi bu katalog kaydında doğrulanmış olarak bulunmuyor.</p>
      </div>
    </details>
  )
}

const TRANSLATE_SYSTEM_PROMPT =
  'Sen bir Arapça-Türkçe çevirmensin. Sana verilen klasik Arapça tefsir metnini akıcı bir Türkçeye çevir. ' +
  'Sadece çeviriyi ver; yorum, ek açıklama veya dipnot ekleme. Cevabın SADECE Türkçe olsun; İngilizce, Çince ' +
  'veya başka bir dilden tek bir kelime bile kullanma.'

export function TafsirCompare({ selected, ayahText, onSummarize, goTo }: TafsirCompareProps): React.JSX.Element {
  const [tafsirs, setTafsirs] = useState<TafsirEntry[] | null>(null)
  const [loadedDataKey, setLoadedDataKey] = useState('')
  const [loadingReaderSource, setLoadingReaderSource] = useState<string | null>(null)
  const [loadingAllSources, setLoadingAllSources] = useState(false)
  const [comparisonPages, setComparisonPages] = useState<Record<string, number>>({})
  const [summarizing, setSummarizing] = useState(false)
  const [readerFind, setReaderFind] = useState('')
  const [findStatus, setFindStatus] = useState('')
  const [meals, setMeals] = useState<MealEntry[]>([])
  const [allTafsirSources, setAllTafsirSources] = useState<TafsirSourceOption[]>([])
  const [allMealSources, setAllMealSources] = useState<MealSourceOption[]>([])
  const [selectedTafsirIds, setSelectedTafsirIds] = useState<Set<string>>(new Set())
  const [selectedMealIds, setSelectedMealIds] = useState<Set<string>>(new Set())
  const [sourceDrawerOpen, setSourceDrawerOpen] = useState(false)
  const [sourceDrawerTab, setSourceDrawerTab] = useState<'tefsir' | 'meal'>('tefsir')
  const [translations, setTranslations] = useState<Record<string, string>>({})
  const [translatingId, setTranslatingId] = useState<string | null>(null)
  const [translateErrors, setTranslateErrors] = useState<Record<string, string>>({})
  const [query, setQuery] = useState('')
  const [languageFilter, setLanguageFilter] = useState<'all' | 'ar' | 'tr'>('all')
  const [schoolFilter, setSchoolFilter] = useState('all')
  const [layout, setLayout] = useState<'stack' | 'columns'>('stack')
  const [diffMode, setDiffMode] = useState(false)
  const [copiedSourceId, setCopiedSourceId] = useState<string | null>(null)
  const [readingMode, setReadingMode] = useState<'reader' | 'compare'>('reader')
  const [readerSourceId, setReaderSourceId] = useState<string>('')
  const [readerPage, setReaderPage] = useState(0)
  const [cloudConfig, setCloudConfig] = useState<{ baseUrl: string; apiKey: string; model: string } | null>(null)
  const [sourcesReady, setSourcesReady] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [hideEditionMarks, setHideEditionMarks] = useState(true)
  const [syncColumns, setSyncColumns] = useState(false)
  const [openCoreOnly, setOpenCoreOnly] = useState(false)
  const [ayahCounts, setAyahCounts] = useState<AyahTafsirCounts | null>(null)
  const requestSequence = useRef(0)
  const readerCardRef = useRef<HTMLElement | null>(null)
  const cloudConfigured = Boolean(
    cloudConfig?.baseUrl.trim() && cloudConfig.apiKey.trim() && cloudConfig.model.trim()
  )
  const selectedTafsirKey = Array.from(selectedTafsirIds).sort().join('\u001f')
  const currentDataKey = `${selected?.surah ?? 0}:${selected?.ayah ?? 0}:${selectedTafsirKey}`

  useEffect(() => {
    if (!goTo || !sourcesReady) return
    setReadingMode('reader')
    setQuery('')
    setReaderSourceId(goTo.sourceId)
    setSelectedTafsirIds((current) => {
      if (current.has(goTo.sourceId)) return current
      const next = new Set(current)
      next.add(goTo.sourceId)
      void window.api.setSetting(TAFSIR_SELECTION_KEY, JSON.stringify(Array.from(next)))
      return next
    })
  }, [goTo?.token, sourcesReady])

  // Loaded once: the full catalog of sources to choose from, and the
  // reader's own saved choice -- independent of which ayah is selected, so
  // the picker's options and the reader's picks are ready before any ayah
  // is even chosen, and the same picks persist across every ayah visited.
  useEffect(() => {
    Promise.all([
      window.api.listTafsirSources(),
      window.api.listMealSources(),
      window.api.getSetting(TAFSIR_SELECTION_KEY),
      window.api.getSetting(MEAL_SELECTION_KEY),
      window.api.getSetting('ai:cloud-base-url'),
      window.api.getSetting('ai:cloud-api-key'),
      window.api.getSetting('ai:cloud-model'),
      window.api.getSetting(OPEN_CORE_ONLY_SETTING_KEY)
    ]).then(([rawTafsirSources, rawMealSources, savedTafsirIds, savedMealIds, baseUrl, apiKey, model, openCoreRaw]) => {
      const isOpenCore = openCoreRaw === 'true'
      setOpenCoreOnly(isOpenCore)
      const tafsirSources = isOpenCore
        ? rawTafsirSources.filter((s) => isOpenCoreTafsirId(s.id))
        : rawTafsirSources
      const mealSources = isOpenCore ? [] : rawMealSources
      setAllTafsirSources(tafsirSources)
      setAllMealSources(mealSources)
      const savedTafsirs = parseIdSet(savedTafsirIds)
      const defaultTafsirs = DEFAULT_TAFSIR_IDS.filter((id) => tafsirSources.some((source) => source.id === id)).slice(0, DEFAULT_TAFSIR_LIMIT)
      const initialTafsirs =
        savedTafsirIds === null
          ? defaultTafsirs
          : isOpenCore
            ? Array.from(savedTafsirs).filter((id) => isOpenCoreTafsirId(id))
            : Array.from(savedTafsirs)
      setSelectedTafsirIds(new Set(initialTafsirs))
      if (savedTafsirIds === null) void window.api.setSetting(TAFSIR_SELECTION_KEY, JSON.stringify(initialTafsirs))
      const initialMeals = isOpenCore || savedMealIds === null ? [] : Array.from(parseIdSet(savedMealIds))
      setSelectedMealIds(new Set(initialMeals))
      if (savedMealIds === null) void window.api.setSetting(MEAL_SELECTION_KEY, JSON.stringify(initialMeals))
      setCloudConfig({ baseUrl: baseUrl ?? '', apiKey: apiKey ?? '', model: model ?? '' })
      setSourcesReady(true)
    }).catch((error: unknown) => {
      setLoadError(error instanceof Error ? error.message : String(error))
      setSourcesReady(true)
    })
  }, [])

  useEffect(() => {
    void window.api.getSetting(CLEAN_EDITION_KEY).then((raw) => {
      if (raw !== null) setHideEditionMarks(raw !== 'false')
    })
  }, [])

  function toggleEditionMarks(): void {
    setHideEditionMarks((current) => {
      const next = !current
      void window.api.setSetting(CLEAN_EDITION_KEY, String(next))
      return next
    })
  }

  /**
   * Edisyon işaretleri ([[...]], PageVnnPnnn) yalnızca GÖSTERİMDE gizlenir.
   * Bölümlere ayırma, arama ve vurgulama bu temizlenmiş metin üzerinde çalışır
   * ki sayfa numaraları ile bulunan yer birbirini tutsun.
   */
  function displayText(text: string): string {
    return hideEditionMarks ? stripEditionArtifacts(text) : text
  }

  function setColumnPage(sourceId: string, nextPage: number): void {
    setComparisonPages((current) => {
      if (!syncColumns) return { ...current, [sourceId]: nextPage }
      const next = { ...current }
      for (const [id, pages] of comparePages) {
        next[id] = Math.min(nextPage, Math.max(pages.length - 1, 0))
      }
      return next
    })
  }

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

  function clearTafsirSelection(): void {
    setSelectedTafsirIds(new Set())
    window.api.setSetting(TAFSIR_SELECTION_KEY, JSON.stringify([]))
  }

  function applyRecommendedSources(): void {
    const tafsirIds = DEFAULT_TAFSIR_IDS.filter((id) => allTafsirSources.some((source) => source.id === id)).slice(0, DEFAULT_TAFSIR_LIMIT)
    const mealIds = allMealSources.map((source) => source.id)
    setSelectedTafsirIds(new Set(tafsirIds))
    setSelectedMealIds(new Set(mealIds))
    window.api.setSetting(TAFSIR_SELECTION_KEY, JSON.stringify(tafsirIds))
    window.api.setSetting(MEAL_SELECTION_KEY, JSON.stringify(mealIds))
  }

  function savePreset(name: 'arabic' | 'turkish' | 'all' | 'sunni_classic'): void {
    const ids = allTafsirSources
      .filter((source) => {
        if (name === 'all') return true
        if (name === 'sunni_classic') return isClassicalSunniSource(source.id)
        return source.language === (name === 'arabic' ? 'ar' : 'tr')
      })
      .map((source) => source.id)
    setSelectedTafsirIds(new Set(ids))
    window.api.setSetting(TAFSIR_SELECTION_KEY, JSON.stringify(ids))
  }

  function saveFavoriteSet(): void {
    const ids = Array.from(selectedTafsirIds)
    if (ids.length === 0) return
    window.api.setSetting('tefsir:favorite-set', JSON.stringify(ids))
  }

  function loadFavoriteSet(): void {
    if (typeof window.api?.getSetting !== 'function') return
    window.api.getSetting('tefsir:favorite-set').then((raw) => {
      const ids = Array.from(parseIdSet(raw))
      if (ids.length > 0) {
        setSelectedTafsirIds(new Set(ids))
        window.api.setSetting(TAFSIR_SELECTION_KEY, JSON.stringify(ids))
      }
    })
  }

  function applySchoolPreset(patterns: string[]): void {
    const ids = allTafsirSources
      .filter((s) => {
        const hay = `${s.id} ${s.title} ${s.author ?? ''}`.toLocaleLowerCase('tr-TR')
        return patterns.some((p) => hay.includes(p))
      })
      .map((s) => s.id)
    if (ids.length === 0) return
    setSelectedTafsirIds(new Set(ids))
    window.api.setSetting(TAFSIR_SELECTION_KEY, JSON.stringify(ids))
    setReadingMode('compare')
    setDiffMode(true)
  }

  async function copyCitation(t: TafsirEntry): Promise<void> {
    const citation = formatIsnadTafsir({
      author: t.author,
      title: t.title,
      surah: selected?.surah ?? 1,
      ayahFrom: selected?.ayah ?? t.ayah_from,
      ayahTo: t.ayah_to,
      originUrl: t.origin_url
    })
    await navigator.clipboard?.writeText(citation)
    setCopiedSourceId(t.source_id)
    setTimeout(() => setCopiedSourceId((cur) => (cur === t.source_id ? null : cur)), 1800)
  }

  useEffect(() => {
    if (!sourcesReady) return
    const sequence = ++requestSequence.current
    setTranslations({})
    setTranslateErrors({})
    setTranslatingId(null)
    setReaderPage(0)
    setComparisonPages({})
    setLoadError(null)
    setLoadedDataKey('')
    setLoadingReaderSource(null)
    setLoadingAllSources(false)
    setTafsirs(null)
    setMeals([])
    if (!selected) return
    const fetchTafsirs = window.api.getTafsirsForAyah
      ? window.api.getTafsirsForAyah(selected.surah, selected.ayah, Array.from(selectedTafsirIds))
      : window.api.getTafsirHeadingsForAyah
      ? window.api.getTafsirHeadingsForAyah(selected.surah, selected.ayah, Array.from(selectedTafsirIds))
      : Promise.resolve([])
    const activeCatalogIds = openCoreOnly ? allTafsirSources.map((s) => s.id) : undefined
    Promise.all([
      fetchTafsirs,
      window.api.getMealsForAyah?.(selected.surah, selected.ayah) ?? Promise.resolve([]),
      window.api.getAyahTafsirCounts?.(selected.surah, selected.ayah, activeCatalogIds).catch(() => null) ??
        Promise.resolve(null)
    ]).then(([entries, mealEntries, counts]) => {
      if (sequence !== requestSequence.current) return
      setTafsirs(entries)
      setMeals(mealEntries)
      setAyahCounts(counts)
      setLoadedDataKey(currentDataKey)
    }).catch((error: unknown) => {
      if (sequence !== requestSequence.current) return
      setTafsirs([])
      setLoadError(error instanceof Error ? error.message : String(error))
    })
    return () => { requestSequence.current += 1 }
  }, [selected?.surah, selected?.ayah, sourcesReady, selectedTafsirKey])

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
      const models = cloudConfigured ? [] : await window.api.listAiModels()
      const model = models.find((m) => m.capabilities.includes('completion'))
      if (!cloudConfigured && !model) throw new Error('Kullanılabilir bir yapay zekâ modeli bulunamadı (Ollama çalışıyor mu?).')
      unsubscribe = window.api.onAiChatChunk((delta) => {
        setTranslations((prev) => ({ ...prev, [t.source_id]: (prev[t.source_id] ?? '') + delta }))
      })
      await window.api.aiChatStream(cloudConfigured ? cloudConfig!.model : model!.name, [
        { role: 'system', content: TRANSLATE_SYSTEM_PROMPT },
        { role: 'user', content: t.text }
      ], cloudConfigured ? 'cloud' : 'ollama', cloudConfigured ? { baseUrl: cloudConfig!.baseUrl, apiKey: cloudConfig!.apiKey } : undefined)
    } catch (e) {
      setTranslateErrors((prev) => ({ ...prev, [t.source_id]: e instanceof Error ? e.message : String(e) }))
    } finally {
      unsubscribe?.()
      setTranslatingId((current) => (current === t.source_id ? null : current))
    }
  }

  const tafsirPickerItems: PickerItem[] = useMemo(
    () =>
      allTafsirSources.map((s) => {
        const g = getScholarlyGuidance(s.id)
        const noticePrefix =
          g?.tier === 'non_sunni'
            ? `⚠️ ${g.shortTag}`
            : g?.tier === 'caution_contemporary'
              ? `ℹ️ ${g.shortTag}`
              : null
        return {
          id: s.id,
          label: s.title,
          sublabel: [noticePrefix, s.author, s.mezhep].filter(Boolean).join(' — ') || undefined,
          group: s.language === 'tr' ? 'Türkçe Tefsirler' : 'Arapça Tefsirler'
        }
      }),
    [allTafsirSources]
  )
  const mealPickerItems: PickerItem[] = useMemo(
    () =>
      allMealSources.map((s) => {
        const g = getScholarlyGuidance(s.id)
        const noticeTag = g && g.tier !== 'sunni_classic' ? `ℹ️ ${g.shortTag} — ` : ''
        return {
          id: s.id,
          label: s.translator,
          sublabel: `${noticeTag}${s.title}`,
          group: 'Mealler'
        }
      }),
    [allMealSources]
  )

  const visible = (tafsirs ?? []).filter((t) => selectedTafsirIds.has(t.source_id))
  const effectiveVisible = visible
  const visibleMeals = meals.filter((m) => selectedMealIds.has(m.source_id))
  const schools = Array.from(new Set(effectiveVisible.map((t) => t.mezhep).filter(Boolean))) as string[]
  const filteredVisible = effectiveVisible.filter((t) => {
    const needle = query.trim().toLocaleLowerCase('tr-TR')
    const matchesText = !needle || [t.title, t.author ?? '', t.mezhep ?? '', t.text].join(' ').toLocaleLowerCase('tr-TR').includes(needle)
    const matchesLanguage = languageFilter === 'all' || t.language === languageFilter
    const matchesSchool = schoolFilter === 'all' || t.mezhep === schoolFilter
    return matchesText && matchesLanguage && matchesSchool
  })
  const readerEntry = filteredVisible.find((entry) => entry.source_id === readerSourceId) ?? filteredVisible[0]
  const readerPages = useMemo(
    () => (readerEntry ? splitTextIntoBookPages(displayText(readerEntry.text), readerEntry.language) : []),
    [readerEntry?.text, readerEntry?.language, hideEditionMarks]
  )
  const comparePages = useMemo(
    () => new Map((tafsirs ?? []).map((entry) => [entry.source_id, splitIntoComparePages(displayText(entry.text))])),
    [tafsirs, hideEditionMarks]
  )
  const noveltyMap = useMemo(() => {
    if (!diffMode || filteredVisible.length < 2) return null
    return computeNoveltyParagraphs(
      filteredVisible.map((entry) => ({ label: entry.title, entry })),
      0.38
    )
  }, [diffMode, filteredVisible])
  const safeReaderPage = Math.min(readerPage, Math.max(readerPages.length - 1, 0))

  function turnReaderPage(nextPage: number): void {
    const clamped = Math.max(0, Math.min(readerPages.length - 1, nextPage))
    setReaderPage(clamped)
    if (readerCardRef.current && typeof readerCardRef.current.scrollIntoView === 'function') {
      readerCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }

  // Keyboard ArrowLeft / ArrowRight book page-turn in single-tafsir reader mode
  useEffect(() => {
    if (readingMode !== 'reader' || readerPages.length <= 1) return
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.ctrlKey || event.altKey || event.metaKey) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      if (event.key === 'ArrowRight' && safeReaderPage < readerPages.length - 1) {
        event.preventDefault()
        turnReaderPage(safeReaderPage + 1)
      } else if (event.key === 'ArrowLeft' && safeReaderPage > 0) {
        event.preventDefault()
        turnReaderPage(safeReaderPage - 1)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [readingMode, safeReaderPage, readerPages.length])

  function findReaderPage(term: string): void {
    if (!term.trim() || !readerEntry?.text) return
    const index = matchingReaderPage(readerPages, term)
    if (index >= 0) {
      turnReaderPage(index)
      setFindStatus(`Aranan ifade ${index + 1}. sayfada.`)
    } else {
      setFindStatus('Bu tefsir metninde ifade bulunamadı.')
    }
  }

  useEffect(() => {
    if (!goTo || !readerEntry?.text || readerEntry.source_id !== goTo.sourceId ||
      selected?.surah !== goTo.surah || selected?.ayah !== goTo.ayah) return
    setReaderFind(goTo.term)
    const pages = splitTextIntoBookPages(displayText(readerEntry.text), readerEntry.language)
    const index = matchingReaderPage(pages, goTo.term)
    if (index >= 0) {
      setReaderPage(index)
      setFindStatus(`Arama sonucu ${index + 1}. sayfada açıldı.`)
    } else {
      setFindStatus('Kaynak açıldı; aranan ifade bu metinde birebir bulunamadı.')
    }
  }, [goTo?.token, readerEntry?.source_id, readerEntry?.text, readerEntry?.language, selected?.surah, selected?.ayah])

  useEffect(() => {
    if (!selected || !readerEntry || loadedDataKey !== currentDataKey || readingMode !== 'reader' || readerEntry.text) return
    let active = true
    const sourceId = readerEntry.source_id
    setLoadingReaderSource(sourceId)
    window.api.getTafsirsForAyah(selected.surah, selected.ayah, [sourceId]).then((entries) => {
      if (!active) return
      const entry = entries[0]
      if (entry) setTafsirs((current) => current?.map((item) => item.source_id === sourceId ? entry : item) ?? null)
    }).catch((error: unknown) => {
      if (active) setLoadError(error instanceof Error ? error.message : String(error))
    }).finally(() => { if (active) setLoadingReaderSource(null) })
    return () => { active = false }
  }, [selected?.surah, selected?.ayah, readerEntry?.source_id, readerEntry?.text, readingMode, loadedDataKey, currentDataKey])

  useEffect(() => {
    if (!selected || !tafsirs || loadedDataKey !== currentDataKey || (readingMode !== 'compare' && !query.trim()) || tafsirs.every((entry) => entry.text)) return
    let active = true
    setLoadingAllSources(true)
    window.api.getTafsirsForAyah(selected.surah, selected.ayah, Array.from(selectedTafsirIds)).then((entries) => {
      if (active) setTafsirs(entries)
    }).catch((error: unknown) => {
      if (active) setLoadError(error instanceof Error ? error.message : String(error))
    }).finally(() => { if (active) setLoadingAllSources(false) })
    return () => { active = false }
  }, [selected?.surah, selected?.ayah, selectedTafsirKey, loadedDataKey, currentDataKey, readingMode, Boolean(query.trim()), tafsirs])

  // Auto-resolve Turkish tafsir cross-references like "76 Âyetin tefsiri için bak:77"
  // Supports multi-hop chains (e.g., 97 -> 98 -> 99) with cycle protection & exact ayah attribution.
  useEffect(() => {
    if (!selected || !tafsirs || loadedDataKey !== currentDataKey) return
    const pending = tafsirs
      .map((entry) => ({ entry, targetAyah: parseTafsirBakRedirect(entry.text) }))
      .filter((item): item is { entry: TafsirEntry; targetAyah: number } => item.targetAyah !== null)
    if (pending.length === 0) return
    let active = true
    Promise.all(
      pending.map(async ({ entry, targetAyah }) => {
        try {
          const result = await resolveTafsirBakChain(selected.ayah, targetAyah, async (ayahNo) => {
            const rows = await window.api.getTafsirsForAyah(selected.surah, ayahNo, [entry.source_id])
            return rows.find((r) => r.source_id === entry.source_id) ?? null
          })
          if (result.status === 'resolved' && result.targetEntry) {
            const finalAyah = result.chain[result.chain.length - 1]
            const chainNote =
              result.chain.length > 2
                ? ` (${result.chain.join(' → ')})`
                : ''
            return {
              sourceId: entry.source_id,
              text: `[Bu âyetin tefsiri aynı sûrenin ${finalAyah}. âyetiyle birlikte yapılmıştır${chainNote} — ${selected.surah}:${finalAyah} metni otomatik getirildi]\n\n${result.targetEntry.text}`
            }
          }
          if (result.status === 'cycle') {
            return {
              sourceId: entry.source_id,
              text: `[Kaynak yönlendirme döngüsü tespit edildi (${result.chain.join(' → ')}) — bu âyette bağımsız tefsir metni bulunmuyor]\n\n${entry.text}`
            }
          }
          if (result.status === 'max_depth') {
            return {
              sourceId: entry.source_id,
              text: `[Yönlendirme zinciri 6 adım sınırını aştı (${result.chain.join(' → ')}) — hedef metin otomatik açılamadı]\n\n${entry.text}`
            }
          }
          return null
        } catch {
          return null
        }
      })
    ).then((updates) => {
      if (!active) return
      const byId = new Map(updates.filter((u): u is { sourceId: string; text: string } => u !== null).map((u) => [u.sourceId, u.text]))
      if (byId.size === 0) return
      setTafsirs((current) =>
        current?.map((item) => {
          const replacement = byId.get(item.source_id)
          return replacement ? { ...item, text: replacement } : item
        }) ?? null
      )
    })
    return () => { active = false }
  }, [selected?.surah, selected?.ayah, loadedDataKey, currentDataKey, tafsirs])

  function summarizeSelected(): void {
    if (!selected || !onSummarize) return
    onSummarize(buildStructuredSummaryPrompt(selected, ayahText, filteredVisible, visibleMeals))
  }

  useEffect(() => {
    if (readerEntry && readerEntry.source_id !== readerSourceId) setReaderSourceId(readerEntry.source_id)
  }, [readerEntry, readerSourceId])

  useEffect(() => {
    setReaderPage(0)
  }, [readerSourceId, selected?.surah, selected?.ayah])

  if (!selected) {
    return (
      <div>
        <Header selected={selected} />
        <p className="text-sm text-stone-500">Karşılaştırmak için sol taraftan bir ayet seçin.</p>
      </div>
    )
  }

  if (tafsirs === null || !sourcesReady) {
    return (
      <div>
        <Header selected={selected} />
        {loadError ? <p role="alert" className="text-sm text-red-700">Kaynak yuklenemedi: {loadError}</p> : <p role="status" className="text-sm text-stone-500">Kaynaklar yukleniyor...</p>}
      </div>
    )
  }

  return (
    <div className="tafsir-study">
      <Header selected={selected} />
      {loadError ? <p role="alert" className="mb-4 rounded-sm border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">Kaynak yuklenemedi: {loadError}</p> : null}
      {/* Unified Serene Control Panel */}
      <div className="tafsir-controls relative z-30 mb-5 rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/60 p-3.5 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Single Source Selector Button */}
          <div className="flex flex-wrap items-center gap-2">
            <SourcePickerToggle
              label={
                selectedMealIds.size > 0
                  ? `Kaynakları Seç · ${selectedTafsirIds.size} tefsir, ${selectedMealIds.size} meal`
                  : 'Kaynakları Seç'
              }
              count={selectedTafsirIds.size}
              open={sourceDrawerOpen}
              onToggle={() => setSourceDrawerOpen((v) => !v)}
            />
          </div>

          {/* Reading Mode Toggle */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setReadingMode((mode) => (mode === 'reader' ? 'compare' : 'reader'))}
              className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-700 shadow-2xs transition cursor-pointer"
            >
              {readingMode === 'reader' ? 'Karşılaştırma görünümü' : 'Bolum bolum oku'}
            </button>
          </div>
        </div>

        {/* Real Per-Ayah Source Coverage Counter (Selected vs Matched clearly separated) */}
        {ayahCounts && ayahCounts.total > 0 && (() => {
          const matchedSelected = visible.length
          const unmatchedSelected = Math.max(0, selectedTafsirIds.size - matchedSelected)
          return (
            <div
              aria-label="Âyet kaynak kapsamı"
              className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs text-stone-600"
            >
              <span className="font-semibold text-stone-800">
                Bu âyette {ayahCounts.total} tefsir mevcut
              </span>
              <span className="text-stone-400" aria-hidden="true">·</span>
              <span>
                {ayahCounts.trCount} Türkçe / {ayahCounts.arCount} Arapça
              </span>
              <span className="text-stone-400" aria-hidden="true">·</span>
              <span className="font-semibold text-rubric-700">
                {selectedTafsirIds.size} seçili
                {selectedTafsirIds.size > 0 && ` (${matchedSelected} eşleşti`}
                {unmatchedSelected > 0 && ` · ${unmatchedSelected} kaynakta kayıt yok`}
                {selectedTafsirIds.size > 0 && ')'}
              </span>
              {allTafsirSources.length > ayahCounts.total && (
                <span className="text-stone-400">
                  (katalog: {allTafsirSources.length})
                </span>
              )}
            </div>
          )
        })()}

        {/* Unified Source & Profile Picker Panel */}
        {sourceDrawerOpen ? (
          <div className="space-y-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-white/95 dark:bg-stone-900/90 p-3">
            {/* Quick Profiles Row */}
            <div className="flex flex-wrap items-center gap-1.5 pb-2.5 border-b border-stone-200/80 dark:border-stone-800">
              <button
                type="button"
                onClick={applyRecommendedSources}
                className="rounded-full border border-gold-600/50 bg-mushaf-100 dark:bg-stone-800 px-2.5 py-1 text-[11px] font-semibold text-stone-900 dark:text-stone-100 hover:bg-gold-600/20 transition cursor-pointer"
              >
                Favori 4&apos;lü
              </button>
              <button
                type="button"
                onClick={() => savePreset('sunni_classic')}
                className="rounded-full border border-emerald-600/45 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-500/20 transition cursor-pointer"
              >
                Sadece Klasik Ehl-i Sünnet
              </button>
              <button
                type="button"
                onClick={() => savePreset('turkish')}
                className="rounded-full border border-stone-200 dark:border-stone-700 px-2.5 py-1 text-[11px] font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
              >
                Türkçe profil
              </button>
              <button
                type="button"
                onClick={() => savePreset('arabic')}
                className="rounded-full border border-stone-200 dark:border-stone-700 px-2.5 py-1 text-[11px] font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
              >
                Arapça profil
              </button>
              <button
                type="button"
                onClick={() => savePreset('all')}
                className="rounded-full border border-stone-200 dark:border-stone-700 px-2.5 py-1 text-[11px] font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
              >
                Tüm tefsirler
              </button>
              <button
                type="button"
                onClick={clearTafsirSelection}
                disabled={selectedTafsirIds.size === 0}
                className="rounded-full border border-stone-200 dark:border-stone-700 px-2.5 py-1 text-[11px] font-medium text-stone-600 dark:text-stone-400 hover:bg-stone-100 disabled:pointer-events-none disabled:opacity-35 transition cursor-pointer"
              >
                Seçimi Temizle
              </button>

              <details className="relative ml-auto">
                <summary className="cursor-pointer list-none rounded-full border border-stone-200 dark:border-stone-700 px-2.5 py-1 text-[11px] font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 transition">
                  Ekoller &amp; Favori Set ▾
                </summary>
                <div
                  className="absolute right-0 z-50 mt-1.5 flex w-60 max-w-[calc(100vw-3rem)] flex-col gap-1.5 rounded-xl border border-stone-300 p-2.5 shadow-2xl"
                  style={{ backgroundColor: 'var(--popover-bg)' }}
                >
                  {SCHOOL_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applySchoolPreset(preset.patterns)}
                      className="rounded-md border border-emerald-600/30 bg-emerald-50/70 px-2.5 py-1.5 text-left text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100 transition cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                  <div className="my-0.5 border-t border-stone-200 dark:border-stone-700" />
                  <button
                    type="button"
                    onClick={saveFavoriteSet}
                    disabled={selectedTafsirIds.size === 0}
                    className="rounded-md border border-stone-200 dark:border-stone-700 px-2.5 py-1.5 text-left text-xs font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 disabled:opacity-30 transition cursor-pointer"
                  >
                    Favori setimi kaydet
                  </button>
                  <button
                    type="button"
                    onClick={loadFavoriteSet}
                    className="rounded-md border border-rubric-600/40 bg-rubric-50 px-2.5 py-1.5 text-left text-xs font-semibold text-rubric-700 hover:bg-rubric-100 transition cursor-pointer"
                  >
                    Favori setimi yükle
                  </button>
                </div>
              </details>
            </div>

            {/* Source Kind Tabs: Tefsirler | Mealler */}
            <div role="tablist" aria-label="Kaynak türü" className="flex items-center gap-1.5">
              <button
                type="button"
                role="tab"
                aria-selected={sourceDrawerTab === 'tefsir'}
                onClick={() => setSourceDrawerTab('tefsir')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  sourceDrawerTab === 'tefsir'
                    ? 'bg-rubric-50 text-rubric-700 border border-rubric-600/40'
                    : 'text-stone-600 hover:bg-stone-100 border border-transparent'
                }`}
              >
                Tefsirler ({selectedTafsirIds.size}/{allTafsirSources.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sourceDrawerTab === 'meal'}
                onClick={() => setSourceDrawerTab('meal')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  sourceDrawerTab === 'meal'
                    ? 'bg-rubric-50 text-rubric-700 border border-rubric-600/40'
                    : 'text-stone-600 hover:bg-stone-100 border border-transparent'
                }`}
              >
                Mealler ({selectedMealIds.size}/{allMealSources.length})
              </button>
            </div>

            <div className="pt-0.5">
              {sourceDrawerTab === 'tefsir' ? (
                <SourcePicker items={tafsirPickerItems} selected={selectedTafsirIds} onToggle={toggleTafsirSource} />
              ) : (
                <SourcePicker items={mealPickerItems} selected={selectedMealIds} onToggle={toggleMealSource} />
              )}
            </div>
          </div>
        ) : null}

        {/* Collapsible Advanced Filters & View Options */}
        <details className="pt-2 border-t border-stone-200/60 dark:border-stone-800">
          <summary className="cursor-pointer list-none inline-flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-3 py-1 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 shadow-2xs transition">
            <span>Filtreler ▾</span>
            {(diffMode || layout === 'columns' || languageFilter !== 'all' || schoolFilter !== 'all' || query.trim() !== '') ? (
              <span className="rounded-full bg-rubric-600 px-1.5 py-0.2 text-[10px] font-bold text-white">Aktif</span>
            ) : null}
          </summary>
          <div className="mt-2.5 space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setReadingMode('compare')
                  setDiffMode((v) => !v)
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold shadow-2xs transition ${
                  diffMode
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 hover:bg-stone-100'
                }`}
                title="Benzer rivayet ve tekrar paragrafları katlayıp sadece yeni bilgileri öne çıkarır"
              >
                {diffMode ? 'Tekrarsız Fark: Açık' : 'Tekrarsız Fark Modu'}
              </button>
              <button
                type="button"
                onClick={() => setLayout((value) => (value === 'stack' ? 'columns' : 'stack'))}
                className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-700 shadow-2xs transition"
              >
                {layout === 'stack' ? 'İki sütun' : 'Alt alta'}
              </button>
              {layout === 'columns' ? (
                <label className="flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1.5 text-xs font-medium text-stone-700 dark:text-stone-300 shadow-2xs">
                  <input
                    type="checkbox"
                    checked={syncColumns}
                    onChange={(e) => setSyncColumns(e.target.checked)}
                    className="accent-rubric-600"
                  />
                  Bölümleri birlikte çevir
                </label>
              ) : null}
              <label className="flex items-center gap-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1.5 text-xs font-medium text-stone-700 dark:text-stone-300 shadow-2xs">
                <input
                  type="checkbox"
                  checked={hideEditionMarks}
                  onChange={toggleEditionMarks}
                  className="accent-rubric-600"
                />
                Edisyon işaretlerini gizle
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex-1 min-w-48">
                <input
                  aria-label="Tefsirlerde filtrele"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Seçili tefsir metinlerinde ara…"
                  className="w-full rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-3 py-1.5 text-xs text-stone-800 dark:text-stone-200 placeholder-stone-400 shadow-2xs focus:outline-none focus:ring-1 focus:ring-stone-400"
                />
              </div>
              <select
                aria-label="Tefsir dili filtresi"
                value={languageFilter}
                onChange={(e) => setLanguageFilter(e.target.value as 'all' | 'ar' | 'tr')}
                className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1.5 text-xs font-medium text-stone-700 dark:text-stone-300 shadow-2xs"
              >
                <option value="all">Tüm diller</option>
                <option value="ar">Arapça</option>
                <option value="tr">Türkçe</option>
              </select>
              {schools.length > 0 ? (
                <select
                  aria-label="Tefsir ekolü filtresi"
                  value={schoolFilter}
                  onChange={(e) => setSchoolFilter(e.target.value)}
                  className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1.5 text-xs font-medium text-stone-700 dark:text-stone-300 shadow-2xs"
                >
                  <option value="all">Tüm ekoller</option>
                  {schools.map((school) => <option key={school} value={school}>{school}</option>)}
                </select>
              ) : null}
            </div>
          </div>
        </details>
      </div>
      <MealComparison meals={visibleMeals} />
      {onSummarize && filteredVisible.length > 0 ? (
        <button
          type="button"
          onClick={() => void summarizeSelected()}
          disabled={summarizing}
          className="mb-5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs uppercase tracking-wide text-rubric-700 hover:bg-stone-100 shadow-2xs transition font-semibold"
        >
          {summarizing ? 'Kaynaklar hazırlanıyor…' : 'Yapay Zekâ ile Özetle'}
        </button>
      ) : null}
      {loadingAllSources ? <p role="status" className="mb-3 text-xs text-stone-500">Karşılaştırma için seçili kaynaklar yükleniyor…</p> : null}
      {filteredVisible.length === 0 ? (
        <p className="text-sm text-stone-500">
          {selectedTafsirIds.size === 0
            ? 'Henüz tefsir seçmedin — yukarıdan "Kaynakları Seç" ile istediğin kaynakları işaretle.'
            : 'Bu ayet için seçtiğin tefsirlerde içerik bulunamadı.'}
        </p>
      ) : (
        // Single column: this pane is already half the window width, so a
        // viewport-width breakpoint here would cram two narrow, hard-to-read
        // columns into it instead of reacting to the pane's own width.
        readingMode === 'reader' && readerEntry ? (
          <article
            ref={readerCardRef}
            className="reader-paper reader-paper--tafsir rounded-2xl border border-stone-200 shadow-2xs overflow-visible"
          >
            {/* Compact Top Toolbar: Source Picker + AI Translate + Page Indicator */}
            <div className="tafsir-reader__toolbar flex flex-wrap items-center justify-between gap-2.5 border-b border-stone-200 bg-stone-50 px-4 py-2.5 rounded-t-2xl">
              <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
                <select
                  aria-label="Okunacak tefsiri seç"
                  value={readerEntry.source_id}
                  onChange={(e) => setReaderSourceId(e.target.value)}
                  className="min-w-48 max-w-full rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-900 shadow-2xs"
                >
                  {filteredVisible.map((entry) => (
                    <option key={entry.source_id} value={entry.source_id}>
                      {entry.title}{entry.author ? ` — ${entry.author}` : ''}
                    </option>
                  ))}
                </select>
                {readerEntry.origin_url ? (
                  <a className="text-xs text-rubric-700 underline shrink-0" href={readerEntry.origin_url}>
                    Dijital kaynak
                  </a>
                ) : null}
                {readerEntry.language === 'tr' ? null : (
                  <button
                    type="button"
                    onClick={() => translateToTurkish(readerEntry)}
                    disabled={translatingId !== null}
                    className="rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-rubric-700 hover:bg-stone-100 shadow-2xs transition disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    {translatingId === readerEntry.source_id
                      ? 'Çevriliyor…'
                      : cloudConfigured
                        ? 'EVREN ile Türkçeye Çevir'
                        : 'Türkçeye Çevir (yapay zekâ)'}
                  </button>
                )}
              </div>

              <span className="rounded-full border border-rubric-200 bg-rubric-50 px-2.5 py-0.5 text-[11px] font-bold text-rubric-700 shrink-0">
                Sayfa {safeReaderPage + 1} / {readerPages.length}
              </span>
            </div>

            {/* Book Page Body — Sized to fit one screen comfortably without vertical scrolling */}
            <div className="tafsir-reader__body min-h-[18rem] sm:min-h-[22rem] px-4 py-4 sm:px-8 sm:py-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold tracking-wider text-rubric-700 uppercase">
                  {readerEntry.language === 'tr' ? (
                    <span className="mr-1.5 rounded-sm bg-rubric-700 px-1 py-0.5 text-[10px] text-mushaf-100 normal-case">
                      TR
                    </span>
                  ) : null}
                  {readerEntry.language === 'tr' ? 'Türkçe tefsir' : 'Arapça tefsir'} · {readerEntry.title}
                </p>
                <div className="flex items-center gap-1.5">
                  <input
                    aria-label="Bu tefsirde ara"
                    value={readerFind}
                    onChange={(event) => setReaderFind(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') findReaderPage(readerFind)
                    }}
                    placeholder="Bu tefsirde bul…"
                    className="w-36 sm:w-48 rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs text-stone-900 placeholder:text-stone-400 focus:border-rubric-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => findReaderPage(readerFind)}
                    className="rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-rubric-700 hover:bg-stone-100 transition cursor-pointer"
                  >
                    Bul
                  </button>
                </div>
              </div>
              {findStatus ? (
                <p role="status" className="mb-3 text-xs text-stone-600">
                  {findStatus}
                </p>
              ) : null}
              <div className="mb-3">
                <ScholarlyGuidanceBadge sourceId={readerEntry.source_id} showInlineNotice={true} />
              </div>
              {translations[readerEntry.source_id] !== undefined ? (
                <div className="mb-4 rounded-xl border border-gold-200 bg-stone-50 px-3.5 py-2.5">
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-rubric-700">
                      Taslak Çeviri (Yapay Zekâ) · Türkçe karşılık
                    </p>
                    <span className="rounded bg-gold-100 px-2 py-0.5 text-[10px] font-bold text-gold-700">
                      TASLAK METİN — KAYNAK DEĞİLDİR
                    </span>
                  </div>
                  <p className="whitespace-pre-line text-sm leading-6 text-stone-800">
                    {translations[readerEntry.source_id] || '…'}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-red-700">
                    Yapay zekâ taslak çevirisi, kaynak değil — doğrulamadan güvenmeyin.
                  </p>
                </div>
              ) : null}
              {translateErrors[readerEntry.source_id] ? (
                <p className="mb-3 text-xs text-red-700">Hata: {translateErrors[readerEntry.source_id]}</p>
              ) : null}
              {loadingReaderSource === readerEntry.source_id && !readerEntry.text ? (
                <p role="status" className="text-sm text-stone-500">
                  Seçilen tefsir yükleniyor…
                </p>
              ) : readerEntry.language === 'tr' ? (
                <p className="whitespace-pre-line font-serif text-[1rem] leading-[1.95] text-stone-900">
                  {highlightReaderMatch(readerPages[safeReaderPage] ?? '', readerFind)}
                </p>
              ) : (
                <p
                  dir="rtl"
                  lang="ar"
                  className="whitespace-pre-line text-right font-arabic leading-[2.2] text-stone-900"
                  style={{ fontSize: 'var(--arabic-prose)' }}
                >
                  {highlightReaderMatch(readerPages[safeReaderPage] ?? '', readerFind)}
                </p>
              )}
            </div>

            {/* Always-Visible Sticky Page-Turn Bar (Zero scrolling needed to turn page!) */}
            <div
              className="sticky bottom-0 z-20 border-t border-stone-200 px-4 py-3 shadow-sm"
              style={{ backgroundColor: 'var(--popover-bg)' }}
            >
              {readerPages.length > 1 && (
                <div className="mb-2.5 h-1 w-full overflow-hidden rounded-full bg-stone-200">
                  <div
                    className="h-full rounded-full bg-rubric-600 transition-all duration-200"
                    style={{ width: `${Math.round(((safeReaderPage + 1) / readerPages.length) * 100)}%` }}
                  />
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Önceki tefsir sayfası"
                  disabled={safeReaderPage === 0}
                  onClick={() => turnReaderPage(safeReaderPage - 1)}
                  className="min-h-[40px] rounded-xl border border-stone-300 bg-stone-50 px-4 py-2 text-xs sm:text-sm font-bold text-stone-800 hover:bg-stone-100 shadow-2xs transition disabled:pointer-events-none disabled:opacity-30 cursor-pointer"
                >
                  ◀ Önceki Sayfa
                </button>

                <div className="flex items-center gap-2 text-xs text-stone-600">
                  <label className="flex items-center gap-1.5 font-semibold text-stone-800">
                    Sayfa
                    <select
                      aria-label="Tefsir sayfası seç"
                      value={safeReaderPage}
                      onChange={(e) => turnReaderPage(Number(e.target.value))}
                      className="rounded-lg border border-stone-300 bg-stone-50 px-2 py-1 text-xs font-bold text-stone-900 shadow-2xs"
                    >
                      {readerPages.map((_, index) => (
                        <option key={index} value={index}>
                          {index + 1}
                        </option>
                      ))}
                    </select>
                    / {readerPages.length}
                  </label>
                  {readerPages.length > 1 && (
                    <span className="hidden sm:inline text-[11px] text-stone-400" title="Klavye ok tuşlarıyla da sayfa çevirebilirsin">
                      (← / →)
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  aria-label="Sonraki tefsir sayfası"
                  disabled={safeReaderPage >= readerPages.length - 1}
                  onClick={() => turnReaderPage(safeReaderPage + 1)}
                  className={`min-h-[40px] rounded-xl px-4 py-2 text-xs sm:text-sm font-bold shadow-2xs transition disabled:pointer-events-none disabled:opacity-30 cursor-pointer ${
                    safeReaderPage < readerPages.length - 1
                      ? 'bg-rubric-700 text-white hover:bg-rubric-800'
                      : 'border border-stone-300 bg-stone-50 text-stone-500'
                  }`}
                >
                  Sonraki Sayfa ▶
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 px-4 py-2.5 text-xs text-stone-500">
              <button
                type="button"
                onClick={() => void copyCitation(readerEntry)}
                className="hover:text-rubric-700 cursor-pointer"
              >
                {copiedSourceId === readerEntry.source_id ? 'Künye Kopyalandı ✓' : 'Kaynağı kopyala'}
              </button>
              {hideEditionMarks && hasEditionArtifacts(readerEntry.text) ? (
                <span className="text-[11px] text-stone-400">Edisyon işaretleri gizlendi</span>
              ) : null}
            </div>
            <TafsirSourceDetails entry={readerEntry} />
            <div className="px-4 pb-3">
              <NotesBookmark targetType="tafsir" targetId={`${readerEntry.source_id}:${selected.surah}:${selected.ayah}`} />
            </div>
          </article>
        ) : (
        <div className={`tafsir-comparison ${layout === 'columns' ? 'grid gap-5 lg:grid-cols-2' : 'flex flex-col gap-8'}`}>
          {filteredVisible.map((t) => (
            <article key={t.source_id} className="border-t-2 border-stone-300 pt-3">
              {(() => {
                const pages = comparePages.get(t.source_id) ?? ['']
                const page = Math.min(comparisonPages[t.source_id] ?? 0, pages.length - 1)
                return <div className="mb-3 flex items-center justify-end gap-2 text-xs text-stone-600">
                  <button type="button" disabled={page === 0} onClick={() => setColumnPage(t.source_id, page - 1)} className="rounded border border-stone-300 px-2 py-1 disabled:opacity-40">← Önceki</button>
                  <span>Bölüm {page + 1} / {pages.length}</span>
                  <button type="button" disabled={page >= pages.length - 1} onClick={() => setColumnPage(t.source_id, page + 1)} className="rounded border border-stone-300 px-2 py-1 disabled:opacity-40">Sonraki →</button>
                </div>
              })()}
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h3 className="min-w-0 text-xs font-semibold tracking-wider text-rubric-700 uppercase">
                  {t.language === 'tr' ? (
                    <span className="mr-1.5 rounded-sm bg-rubric-700 px-1 py-0.5 text-[10px] text-mushaf-100 normal-case">
                      TR
                    </span>
                  ) : null}
                  {t.title}
                  {t.author ? <span className="font-normal text-stone-500 normal-case"> — {t.author}</span> : null}
                </h3>
                <button type="button" onClick={() => void copyCitation(t)} className="shrink-0 text-xs text-stone-500 hover:text-rubric-700">
                  {copiedSourceId === t.source_id ? 'Künye Kopyalandı ✓' : 'Kaynağı kopyala'}
                </button>
                {t.origin_url ? <a className="shrink-0 text-xs text-rubric-700 underline" href={t.origin_url}>Dijital kaynak</a> : null}
                {t.language === 'tr' ? null : (
                  <button
                    type="button"
                    onClick={() => translateToTurkish(t)}
                    disabled={translatingId !== null}
                    className="shrink-0 text-xs normal-case text-rubric-700 hover:underline disabled:opacity-40"
                  >
                    {translatingId === t.source_id
                      ? 'Çevriliyor…'
                      : cloudConfigured
                        ? 'EVREN ile Türkçeye Çevir'
                        : 'Türkçeye Çevir (yapay zekâ)'}
                  </button>
                )}
              </div>
              <div className="mb-3">
                <ScholarlyGuidanceBadge sourceId={t.source_id} showInlineNotice={true} />
              </div>
              <div className={translations[t.source_id] !== undefined ? 'grid gap-5 lg:grid-cols-2' : ''}>
                {translations[t.source_id] !== undefined ? (
                  <div className="mb-3 rounded-sm border border-amber-500/60 bg-amber-50/80 dark:bg-stone-900 px-3.5 py-2.5">
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-rubric-700">
                        Taslak Çeviri (Yapay Zekâ) · Türkçe karşılık
                      </p>
                      <span className="rounded bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                        TASLAK METİN
                      </span>
                    </div>
                    <p className="whitespace-pre-line text-sm text-stone-800 dark:text-stone-200">{translations[t.source_id] || '…'}</p>
                    <p className="mt-1.5 text-[11px] font-medium text-red-700 dark:text-red-400">
                      Yapay zekâ taslak çevirisi, kaynak değil — yanlış olabilir, doğrulamadan güvenmeyin.
                    </p>
                  </div>
                ) : null}
                {translateErrors[t.source_id] ? (
                  <p className="mb-3 text-xs text-red-700">Hata: {translateErrors[t.source_id]}</p>
                ) : null}
                {diffMode && noveltyMap?.has(t.source_id) ? (() => {
                  const paras = noveltyMap.get(t.source_id) ?? []
                  const repeated = paras.filter((p) => p.repeatedFrom !== null)
                  const novel = paras.filter((p) => p.repeatedFrom === null)
                  return (
                    <div className="space-y-3">
                      {repeated.length > 0 && (
                        <details className="rounded-lg border border-amber-300/60 bg-amber-50/60 px-3 py-2 text-xs text-stone-600">
                          <summary className="cursor-pointer font-semibold text-amber-900">
                            {repeated.length} benzer/tekrar paragraf gizlendi (önceki tefsirlerde geçti) — görmek için tıkla
                          </summary>
                          <div className="mt-2 space-y-2 border-t border-amber-200/60 pt-2">
                            {repeated.map((p, idx) => (
                              <div key={idx} className="space-y-0.5">
                                <span className="inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-900">
                                  Benzer kaynak: {p.repeatedFrom} (%{Math.round(p.overlapRatio * 100)})
                                </span>
                                <p
                                  dir={t.language === 'tr' ? 'ltr' : 'rtl'}
                                  className={
                                    t.language === 'tr'
                                      ? 'whitespace-pre-line text-xs leading-6 text-stone-600'
                                      : 'whitespace-pre-line text-right font-arabic text-base leading-loose text-stone-600'
                                  }
                                >
                                  {p.text}
                                </p>
                              </div>
                            ))}
                          </div>
                        </details>
                      )}
                      {novel.length === 0 ? (
                        <p className="text-xs italic text-stone-500">
                          Bu tefsirdeki tüm paragraflar önceki kaynaklarla örtüşüyor.
                        </p>
                      ) : (
                        novel.map((p, idx) => (
                          <p
                            key={idx}
                            dir={t.language === 'tr' ? 'ltr' : 'rtl'}
                            className={
                              t.language === 'tr'
                                ? 'max-w-4xl whitespace-pre-line text-sm leading-6 text-stone-800'
                                : 'max-w-4xl whitespace-pre-line text-right font-arabic leading-[1.95] text-stone-800'
                            }
                            style={t.language === 'tr' ? undefined : { fontSize: 'var(--arabic-inline)' }}
                          >
                            {p.text}
                          </p>
                        ))
                      )}
                    </div>
                  )
                })() : t.language === 'tr' ? (
                  <p className="max-w-4xl whitespace-pre-line text-sm leading-6 text-stone-800">{(comparePages.get(t.source_id) ?? [''])[Math.min(comparisonPages[t.source_id] ?? 0, (comparePages.get(t.source_id) ?? ['']).length - 1)]}</p>
                ) : (
                  <p
                    dir="rtl"
                    className="max-w-4xl whitespace-pre-line text-right font-arabic leading-[1.95] text-stone-800"
                    style={{ fontSize: 'var(--arabic-inline)' }}
                  >
                    {(comparePages.get(t.source_id) ?? [''])[Math.min(comparisonPages[t.source_id] ?? 0, (comparePages.get(t.source_id) ?? ['']).length - 1)]}
                  </p>
                )}
              </div>
              <TafsirSourceDetails entry={t} />
              <NotesBookmark targetType="tafsir" targetId={`${t.source_id}:${selected.surah}:${selected.ayah}`} />
            </article>
          ))}
        </div>
        )
      )}
    </div>
  )
}
