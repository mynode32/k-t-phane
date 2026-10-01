import { useEffect, useMemo, useState } from 'react'
import type { MealEntry, MealSourceOption, TafsirEntry, TafsirSourceOption } from '../../../main/db/queries'
import { SourcePicker, type PickerItem } from './SourcePicker'
import { NotesBookmark } from './NotesBookmark'

interface TafsirCompareProps {
  selected: { surah: number; ayah: number } | null
  ayahText?: string
  onSummarize?: (prompt: string) => void
}

const TAFSIR_SELECTION_KEY = 'tefsir:selected-sources'
const MEAL_SELECTION_KEY = 'meal:selected-sources'
const READER_PAGE_SIZE = 2200

/**
 * Imported tafsirs do not carry the page numbers of a particular printed
 * edition.  Keep paragraphs intact where possible and make stable, readable
 * in-app pages instead of putting a whole commentary in one long column.
 */
function splitIntoReaderPages(text: string): string[] {
  const paragraphs = text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean)
  const pages: string[] = []
  let page = ''

  for (const paragraph of paragraphs.length > 0 ? paragraphs : [text]) {
    if (page && page.length + paragraph.length + 2 > READER_PAGE_SIZE) {
      pages.push(page)
      page = paragraph
    } else {
      page = page ? `${page}\n\n${paragraph}` : paragraph
    }
  }
  if (page) pages.push(page)
  return pages.length > 0 ? pages : ['']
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

function buildSummaryPrompt(selected: { surah: number; ayah: number }, tafsirs: TafsirEntry[]): string {
  const parts = tafsirs.map((t) => `${t.title}${t.author ? ` (${t.author})` : ''}: ${t.text}`)
  return (
    `${selected.surah}:${selected.ayah} ayeti için aşağıdaki tefsirleri karşılaştır. ` +
    'Ortak görüşü ve tefsirlerin ayrıldığı noktaları özetle:\n\n' +
    parts.join('\n\n')
  )
}

function buildStructuredSummaryPrompt(selected: { surah: number; ayah: number }, ayahText: string | undefined, tafsirs: TafsirEntry[], meals: MealEntry[]): string {
  const ayahSection = `AYETİN ARAPÇASI: ${ayahText ?? '(Arapça metin gönderilmedi; uydurma)'}\n\n`
  const sources = tafsirs.map((t, index) => `KAYNAK ${index + 1}: ${t.title}${t.author ? ` (${t.author})` : ''} [${t.language}]\n${t.text}`)
  const mealText = meals.map((m) => `MEAL: ${m.title} — ${m.translator}\n${m.text}`)
  return `${selected.surah}:${selected.ayah} ayeti için yalnızca aşağıdaki kaynaklara dayanarak kaynaklı bir tefsir çalışma notu hazırla.\n` +
    'Şu başlıkları sırayla kullan: Ayetin anlam çerçevesi; Her kaynağın açıklaması; Ortak görüşler; Ayrışan noktalar; Önemli Arapça ibareler ve Türkçe karşılıkları; Belirsizlikler. ' +
    'Her iddiayı [KAYNAK 1] gibi etiketle. Kaynakta olmayan bilgiyi kesinmiş gibi yazma ve Arapça metin uydurma.\n\n' +
    ayahSection + mealText.concat(sources).join('\n\n')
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

export function TafsirCompare({ selected, ayahText, onSummarize }: TafsirCompareProps): React.JSX.Element {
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
  const [query, setQuery] = useState('')
  const [languageFilter, setLanguageFilter] = useState<'all' | 'ar' | 'tr'>('all')
  const [schoolFilter, setSchoolFilter] = useState('all')
  const [layout, setLayout] = useState<'stack' | 'columns'>('stack')
  const [readingMode, setReadingMode] = useState<'reader' | 'compare'>('reader')
  const [readerSourceId, setReaderSourceId] = useState<string>('')
  const [readerPage, setReaderPage] = useState(0)
  const [cloudConfig, setCloudConfig] = useState<{ baseUrl: string; apiKey: string; model: string } | null>(null)
  const cloudConfigured = Boolean(
    cloudConfig?.baseUrl.trim() && cloudConfig.apiKey.trim() && cloudConfig.model.trim()
  )

  // Loaded once: the full catalog of sources to choose from, and the
  // reader's own saved choice -- independent of which ayah is selected, so
  // the picker's options and the reader's picks are ready before any ayah
  // is even chosen, and the same picks persist across every ayah visited.
  useEffect(() => {
    window.api.listTafsirSources().then(setAllTafsirSources)
    window.api.listMealSources().then(setAllMealSources)
    window.api.getSetting(TAFSIR_SELECTION_KEY).then((raw) => setSelectedTafsirIds(parseIdSet(raw)))
    window.api.getSetting(MEAL_SELECTION_KEY).then((raw) => setSelectedMealIds(parseIdSet(raw)))
    Promise.all([
      window.api.getSetting('ai:cloud-base-url'),
      window.api.getSetting('ai:cloud-api-key'),
      window.api.getSetting('ai:cloud-model')
    ]).then(([baseUrl, apiKey, model]) => setCloudConfig({ baseUrl: baseUrl ?? '', apiKey: apiKey ?? '', model: model ?? '' }))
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

  function clearTafsirSelection(): void {
    setSelectedTafsirIds(new Set())
    window.api.setSetting(TAFSIR_SELECTION_KEY, JSON.stringify([]))
  }

  function applyRecommendedSources(): void {
    const tafsirIds = allTafsirSources.slice(0, 4).map((source) => source.id)
    const mealIds = allMealSources.slice(0, 4).map((source) => source.id)
    setSelectedTafsirIds(new Set(tafsirIds))
    setSelectedMealIds(new Set(mealIds))
    window.api.setSetting(TAFSIR_SELECTION_KEY, JSON.stringify(tafsirIds))
    window.api.setSetting(MEAL_SELECTION_KEY, JSON.stringify(mealIds))
  }

  function savePreset(name: 'arabic' | 'turkish' | 'all'): void {
    const ids = allTafsirSources
      .filter((source) => name === 'all' || source.language === (name === 'arabic' ? 'ar' : 'tr'))
      .map((source) => source.id)
    setSelectedTafsirIds(new Set(ids))
    window.api.setSetting(TAFSIR_SELECTION_KEY, JSON.stringify(ids))
  }

  async function copyCitation(t: TafsirEntry): Promise<void> {
    const citation = `${t.title}${t.author ? ` — ${t.author}` : ''}, sûre ${selected?.surah}, âyet ${selected?.ayah}`
    await navigator.clipboard?.writeText(citation)
  }

  useEffect(() => {
    setTranslations({})
    setTranslateErrors({})
    setTranslatingId(null)
    setReaderPage(0)
    if (!selected) {
      setTafsirs(null)
      setMeals([])
      return
    }
    window.api.getTafsirsForAyah(selected.surah, selected.ayah).then((entries) => {
      setTafsirs(entries)
      // A saved source may legitimately have no commentary for this ayah
      // (for example a source grouped by ayah ranges). If every saved choice
      // is absent, fall back to the first available sources so the screen does
      // not look broken or empty.
      setSelectedTafsirIds((current) => {
        if (current.size === 0 || entries.length === 0) return current
        const available = new Set(entries.map((entry) => entry.source_id))
        if (Array.from(current).some((id) => available.has(id))) return current
        const fallback = entries.slice(0, 4).map((entry) => entry.source_id)
        window.api.setSetting(TAFSIR_SELECTION_KEY, JSON.stringify(fallback))
        return new Set(fallback)
      })
    })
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
  const effectiveVisible = visible.length > 0 || selectedTafsirIds.size === 0 ? visible : (tafsirs ?? []).slice(0, 4)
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
  const readerPages = readerEntry ? splitIntoReaderPages(readerEntry.text) : []
  const safeReaderPage = Math.min(readerPage, Math.max(readerPages.length - 1, 0))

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
      <div className="mb-5 flex flex-wrap items-start gap-3">
        <button type="button" onClick={() => savePreset('arabic')} className="rounded-sm border border-stone-300 px-3 py-1.5 text-xs text-rubric-700 hover:bg-stone-200">Arapça profil</button>
        <button type="button" onClick={() => savePreset('turkish')} className="rounded-sm border border-stone-300 px-3 py-1.5 text-xs text-rubric-700 hover:bg-stone-200">Türkçe profil</button>
        <button type="button" onClick={() => savePreset('all')} className="rounded-sm border border-stone-300 px-3 py-1.5 text-xs text-rubric-700 hover:bg-stone-200">Tüm tefsirler</button>
        <button
          type="button"
          onClick={clearTafsirSelection}
          disabled={selectedTafsirIds.size === 0}
          className="rounded-sm border border-stone-300 px-3 py-1.5 text-xs text-rubric-700 hover:bg-stone-200 disabled:pointer-events-none disabled:opacity-30"
        >
          Seçimi Temizle
        </button>
        <button
          type="button"
          onClick={applyRecommendedSources}
          className="rounded-sm border border-gold-600/60 bg-mushaf-100 px-3 py-1.5 text-xs text-rubric-700 hover:bg-gold-600/20"
        >
          Önerilen kaynakları yükle
        </button>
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
        <div className="flex min-w-56 flex-1 items-center gap-2">
          <input
            aria-label="Tefsirlerde filtrele"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Seçili tefsirlerde ara…"
            className="w-full rounded-sm border border-stone-300 bg-stone-50 px-3 py-1.5 text-sm"
          />
          <select aria-label="Tefsir dili filtresi" value={languageFilter} onChange={(e) => setLanguageFilter(e.target.value as 'all' | 'ar' | 'tr')} className="rounded-sm border border-stone-300 bg-stone-50 px-2 py-1.5 text-xs">
            <option value="all">Tüm diller</option>
            <option value="ar">Arapça</option>
            <option value="tr">Türkçe</option>
          </select>
          {schools.length > 0 ? (
            <select aria-label="Tefsir ekolü filtresi" value={schoolFilter} onChange={(e) => setSchoolFilter(e.target.value)} className="rounded-sm border border-stone-300 bg-stone-50 px-2 py-1.5 text-xs">
              <option value="all">Tüm ekoller</option>
              {schools.map((school) => <option key={school} value={school}>{school}</option>)}
            </select>
          ) : null}
          <button
            type="button"
            onClick={() => setLayout((value) => (value === 'stack' ? 'columns' : 'stack'))}
            className="shrink-0 rounded-sm border border-stone-300 px-3 py-1.5 text-xs text-rubric-700 hover:bg-stone-200"
          >
            {layout === 'stack' ? 'İki sütun' : 'Alt alta'}
          </button>
          <button
            type="button"
            onClick={() => setReadingMode((mode) => (mode === 'reader' ? 'compare' : 'reader'))}
            className="shrink-0 rounded-sm border border-stone-300 px-3 py-1.5 text-xs text-rubric-700 hover:bg-stone-200"
          >
            {readingMode === 'reader' ? 'Karşılaştırma görünümü' : 'Sayfalı okuma'}
          </button>
        </div>
      </div>
      <MealComparison meals={visibleMeals} />
      {onSummarize && filteredVisible.length > 0 ? (
        <button
          type="button"
          onClick={() => onSummarize(buildStructuredSummaryPrompt(selected, ayahText, filteredVisible, visibleMeals))}
          className="mb-5 rounded-sm border border-stone-300 px-3 py-1.5 text-xs uppercase tracking-wide text-rubric-700 hover:bg-stone-200"
        >
          Yapay Zekâ ile Özetle
        </button>
      ) : null}
      {filteredVisible.length === 0 ? (
        <p className="text-sm text-stone-500">
          {selectedTafsirIds.size === 0
            ? 'Henüz tefsir seçmedin — yukarıdan "Tefsir Seç" ile istediğin kaynakları işaretle.'
            : 'Bu ayet için seçtiğin tefsirlerde içerik bulunamadı.'}
        </p>
      ) : (
        // Single column: this pane is already half the window width, so a
        // viewport-width breakpoint here would cram two narrow, hard-to-read
        // columns into it instead of reacting to the pane's own width.
        readingMode === 'reader' && readerEntry ? (
          <article className="border-y-2 border-stone-300 bg-stone-50/50">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-300 px-4 py-3">
              <select
                aria-label="Okunacak tefsiri seç"
                value={readerEntry.source_id}
                onChange={(e) => setReaderSourceId(e.target.value)}
                className="min-w-52 rounded-sm border border-stone-300 bg-stone-50 px-2 py-1.5 text-sm text-stone-800"
              >
                {filteredVisible.map((entry) => (
                  <option key={entry.source_id} value={entry.source_id}>
                    {entry.title}{entry.author ? ` — ${entry.author}` : ''}
                  </option>
                ))}
              </select>
              {readerEntry.language === 'tr' ? null : (
                <button
                  type="button"
                  onClick={() => translateToTurkish(readerEntry)}
                  disabled={translatingId !== null}
                  className="rounded-sm border border-stone-300 px-3 py-1.5 text-xs text-rubric-700 hover:bg-stone-200 disabled:opacity-40"
                >
                  {translatingId === readerEntry.source_id
                    ? 'Çevriliyor…'
                    : cloudConfigured
                      ? 'EVREN ile Türkçeye Çevir'
                      : 'Türkçeye Çevir (yapay zekâ)'}
                </button>
              )}
              <div className="flex items-center gap-2 text-xs text-stone-600">
                <button
                  type="button"
                  aria-label="Önceki tefsir sayfası"
                  disabled={safeReaderPage === 0}
                  onClick={() => setReaderPage((page) => Math.max(0, page - 1))}
                  className="rounded-sm border border-stone-300 px-3 py-1.5 text-rubric-700 hover:bg-stone-200 disabled:pointer-events-none disabled:opacity-30"
                >
                  ◀ Önceki
                </button>
                <label className="flex items-center gap-1">
                  Sayfa
                  <select
                    aria-label="Tefsir sayfası seç"
                    value={safeReaderPage}
                    onChange={(e) => setReaderPage(Number(e.target.value))}
                    className="rounded-sm border border-stone-300 bg-stone-50 px-1.5 py-1"
                  >
                    {readerPages.map((_, index) => <option key={index} value={index}>{index + 1}</option>)}
                  </select>
                  / {readerPages.length}
                </label>
                <button
                  type="button"
                  aria-label="Sonraki tefsir sayfası"
                  disabled={safeReaderPage >= readerPages.length - 1}
                  onClick={() => setReaderPage((page) => Math.min(readerPages.length - 1, page + 1))}
                  className="rounded-sm border border-stone-300 px-3 py-1.5 text-rubric-700 hover:bg-stone-200 disabled:pointer-events-none disabled:opacity-30"
                >
                  Sonraki ▶
                </button>
              </div>
            </div>
            <div className="min-h-[26rem] px-5 py-6 sm:px-8">
              <p className="mb-5 text-xs font-semibold tracking-wider text-rubric-700 uppercase">
                {readerEntry.language === 'tr' ? <span className="mr-1.5 rounded-sm bg-rubric-700 px-1 py-0.5 text-[10px] text-mushaf-100 normal-case">TR</span> : null}
                {readerEntry.language === 'tr' ? 'Türkçe tefsir' : 'Arapça tefsir'} · {readerEntry.title}
              </p>
              {translations[readerEntry.source_id] !== undefined ? (
                <div className="mb-5 rounded-sm border border-gold-600/40 bg-mushaf-100 px-3 py-2">
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-rubric-700">Türkçe karşılık</p>
                  <p className="whitespace-pre-line text-sm leading-6 text-stone-800">{translations[readerEntry.source_id] || '…'}</p>
                  <p className="mt-1 text-[11px] text-red-700">Yapay zekâ çevirisi, kaynak değil — doğrulamadan güvenmeyin.</p>
                </div>
              ) : null}
              {translateErrors[readerEntry.source_id] ? <p className="mb-3 text-xs text-red-700">Hata: {translateErrors[readerEntry.source_id]}</p> : null}
              {readerEntry.language === 'tr' ? (
                <p className="whitespace-pre-line text-[1rem] leading-8 text-stone-800">{readerPages[safeReaderPage]}</p>
              ) : (
                <p
                  dir="rtl"
                  className="whitespace-pre-line text-right font-arabic leading-[2.15] text-stone-800"
                  style={{ fontSize: 'calc(1.35rem * var(--arabic-scale, 1.2))' }}
                >
                  {readerPages[safeReaderPage]}
                </p>
              )}
            </div>
            <div className="flex justify-between border-t border-stone-300 px-4 py-3 text-xs text-stone-500">
              <button type="button" onClick={() => void copyCitation(readerEntry)} className="hover:text-rubric-700">Kaynağı kopyala</button>
              <span>Sayfa {safeReaderPage + 1} / {readerPages.length}</span>
            </div>
            <div className="px-4 pb-3">
              <NotesBookmark targetType="tafsir" targetId={`${readerEntry.source_id}:${selected.surah}:${selected.ayah}`} />
            </div>
          </article>
        ) : (
        <div className={layout === 'columns' ? 'grid gap-5 lg:grid-cols-2' : 'flex flex-col gap-8'}>
          {filteredVisible.map((t) => (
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
                <button type="button" onClick={() => void copyCitation(t)} className="shrink-0 text-xs text-stone-500 hover:text-rubric-700">Kaynağı kopyala</button>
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
                  <p className="max-w-4xl whitespace-pre-line text-sm leading-6 text-stone-800">{t.text}</p>
                ) : (
                  <p
                    dir="rtl"
                    className="max-w-4xl whitespace-pre-line text-right font-arabic leading-[1.95] text-stone-800"
                    style={{ fontSize: 'calc(1.2rem * var(--arabic-scale, 1.2))' }}
                  >
                    {t.text}
                  </p>
                )}
              </div>
              <NotesBookmark targetType="tafsir" targetId={`${t.source_id}:${selected.surah}:${selected.ayah}`} />
            </article>
          ))}
        </div>
        )
      )}
    </div>
  )
}
