import { useEffect, useMemo, useState } from 'react'
import type {
  ArabicPhraseTranslation,
  ClassicalLexiconMatch,
  DictionaryMatch,
  MufredatEntry
} from '../../../main/db/queries'
import {
  MOBILE_LUGAT_PACK_BASE_URL,
  downloadNativeLibraryDb,
  hasMobileComprehensiveDictionary,
  isAndroidNativeApp
} from '../platform/capacitorSqliteBridge'
import { ArabicKeyboard } from './ArabicKeyboard'

const QUICK_ARABIC_WORDS = ['كتب', 'علم', 'رحم', 'عهد', 'صلاة', 'استغفر', 'مسجد']

const QUICK_TERMS = ['Tevhid', 'Abdest', 'İcmâ', 'Kıyas', 'İhsan', 'Sünnet']

const SAMPLE_ARABIC_TEXTS: { label: string; text: string }[] = [
  {
    label: 'Niyet Hadisi',
    text: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى'
  },
  {
    label: 'Kudûrî · Tahâret',
    text: 'فَرْضُ الطَّهَارَةِ غَسْلُ الأَعْضَاءِ الثَّلَاثَةِ وَمَسْحُ الرَّأْسِ'
  },
  {
    label: 'Asr Sûresi',
    text: 'وَالْعَصْرِ إِنَّ الْإِنْسَانَ لَفِي خُسْرٍ إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ'
  }
]

function stripDiacriticsAr(word: string): string {
  return word.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').replace(/[،.؛:!؟()«»""﴿﴾]/g, '').trim()
}

function hasArabic(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text)
}

function formatTevakkuDisplay(text: string): string {
  return text
    .replace(/\[Cogul\]/gi, 'Çoğul:')
    .replace(/\(çin\)/gi, '(için)')
    .replace(/\s+/g, ' ')
    .trim()
}

function parseMeaningCategory(meaning: string): { category: string | null; cleanMeaning: string } {
  const match = meaning.match(/^\[(.*?)\]\s*(.*)$/)
  if (match) {
    return { category: match[1], cleanMeaning: formatTevakkuDisplay(match[2]) }
  }
  return { category: null, cleanMeaning: formatTevakkuDisplay(meaning) }
}

function splitSecondaryMeanings(secondary?: string): { full: string; preview: string; totalCount: number; hasMore: boolean } {
  if (!secondary) return { full: '', preview: '', totalCount: 0, hasMore: false }
  const cleanedFull = formatTevakkuDisplay(secondary)
  const parts = cleanedFull
    .split(' · ')
    .map((s) => s.trim())
    .filter(Boolean)
  const previewCount = 5
  return {
    full: cleanedFull,
    preview: parts.slice(0, previewCount).join(' · '),
    totalCount: parts.length,
    hasMore: parts.length > previewCount
  }
}

export function WordDictionary(): React.JSX.Element {
  const [tab, setTab] = useState<'search' | 'mufredat' | 'classical' | 'reader'>('search')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<DictionaryMatch[] | null>(null)
  const [expandedCards, setExpandedCards] = useState<Record<number, boolean>>({})
  const [classicalQuery, setClassicalQuery] = useState('')
  const [classicalSearching, setClassicalSearching] = useState(false)
  const [classicalTabResults, setClassicalTabResults] = useState<ClassicalLexiconMatch[] | null>(null)
  const [keyboardOpen, setKeyboardOpen] = useState(false)
  const [searching, setSearching] = useState(false)

  // Mobile OTA comprehensive dictionary pack check
  const [needsMobilePack, setNeedsMobilePack] = useState(false)
  const [packDownloading, setPackDownloading] = useState(false)
  const [packPercent, setPackPercent] = useState(0)
  const [packError, setPackError] = useState<string | null>(null)

  useEffect(() => {
    if (!isAndroidNativeApp()) return
    hasMobileComprehensiveDictionary()
      .then((ok) => setNeedsMobilePack(!ok))
      .catch(() => undefined)
  }, [])

  async function handleDownloadMobilePack(): Promise<void> {
    setPackDownloading(true)
    setPackError(null)
    setPackPercent(0)
    try {
      const res = await downloadNativeLibraryDb(MOBILE_LUGAT_PACK_BASE_URL, 'lugat', (info) => {
        if (info.dbName === 'lugat') setPackPercent(info.percent)
      })
      if (res.downloaded) {
        setNeedsMobilePack(false)
        if (query.trim()) search(query)
      }
    } catch (err) {
      setPackError(err instanceof Error ? err.message : 'İndirme sırasında hata oluştu.')
    } finally {
      setPackDownloading(false)
    }
  }

  // Reader (Metin Çözümleyici) state
  const [readerInput, setReaderInput] = useState(SAMPLE_ARABIC_TEXTS[0].text)
  const [selectedWord, setSelectedWord] = useState<string | null>(null)
  const [readerLoading, setReaderLoading] = useState(false)
  const [readerDict, setReaderDict] = useState<DictionaryMatch[]>([])
  const [readerClassical, setReaderClassical] = useState<ClassicalLexiconMatch[]>([])
  const [readerTranslation, setReaderTranslation] = useState<ArabicPhraseTranslation | null>(null)

  const readerTokens = useMemo(() => {
    return readerInput.split(/(\s+|[،.؛:!؟()«»""﴿﴾]+)/)
  }, [readerInput])

  function inspectReaderWord(rawWord: string): void {
    const clean = stripDiacriticsAr(rawWord)
    if (!clean) return
    setSelectedWord(rawWord)
    setReaderLoading(true)
    const pDict = window.api.searchDictionary(clean).catch(() => [])
    const pClassical =
      typeof window.api?.searchClassicalLexicon === 'function'
        ? window.api.searchClassicalLexicon(clean, 8).catch(() => [])
        : Promise.resolve([])
    const pTranslate =
      typeof window.api?.translateArabicText === 'function'
        ? window.api.translateArabicText(rawWord).catch(() => null)
        : Promise.resolve(null)

    Promise.all([pDict, pClassical, pTranslate])
      .then(([d, c, t]) => {
        setReaderDict(d)
        setReaderClassical(c)
        setReaderTranslation(t)
        setReaderLoading(false)
      })
      .catch(() => setReaderLoading(false))
  }

  // Mufredat state
  const [mufredatList, setMufredatList] = useState<MufredatEntry[]>([])
  const [mufredatQuery, setMufredatQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  useEffect(() => {
    if (tab === 'mufredat' && mufredatList.length === 0 && window.api.listMufredatEntries) {
      window.api.listMufredatEntries().then(setMufredatList)
    }
  }, [tab, mufredatList.length])

  function search(value: string): void {
    const q = value.trim()
    if (!q) {
      setResults(null)
      setExpandedCards({})
      return
    }
    setSearching(true)
    setExpandedCards({})
    window.api
      .searchDictionary(q)
      .then((res) => {
        setResults(res)
        setSearching(false)
      })
      .catch(() => {
        setSearching(false)
      })
  }

  function runClassicalSearch(value: string): void {
    const q = value.trim()
    if (!q) {
      setClassicalTabResults(null)
      return
    }
    if (typeof window.api?.searchClassicalLexicon !== 'function') {
      setClassicalTabResults([])
      return
    }
    setClassicalSearching(true)
    window.api
      .searchClassicalLexicon(q, 30)
      .then((res) => {
        setClassicalTabResults(res)
        setClassicalSearching(false)
      })
      .catch(() => {
        setClassicalTabResults([])
        setClassicalSearching(false)
      })
  }

  function handleQuickSearch(term: string): void {
    setQuery(term)
    search(term)
  }

  function toggleCardSecondary(idx: number): void {
    setExpandedCards((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

  const isRtlInput = hasArabic(query)

  return (
    <div className="kp-screen-enter mx-auto max-w-5xl pb-12">
      {/* Header & Single-row Scrollable Pill Tabs (Phone, Tablet & Desktop) */}
      <div className="reader-topbar flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wider uppercase text-rubric-600">
            TEVAKKU ARAPÇA–TÜRKÇE SÖZLÜK
          </p>
          <h2 className="mt-0.5 font-serif text-base sm:text-lg font-semibold text-stone-900">
            173.591 Kelime · Harekeli Yazılış, Ana &amp; Farklı Manalar, Çoğul ve Örnek Cümleler
          </h2>
        </div>

        <div
          className="reader-topbar__group rounded-full border border-stone-200 bg-stone-100 p-1 text-xs"
          role="tablist"
          aria-label="Sözlük Bölümleri"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'search'}
            onClick={() => setTab('search')}
            className={`reader-pill transition cursor-pointer ${
              tab === 'search' ? 'bg-rubric-600 text-white font-semibold shadow-2xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Sözlük Arama
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'reader'}
            onClick={() => setTab('reader')}
            className={`reader-pill transition cursor-pointer ${
              tab === 'reader' ? 'bg-rubric-600 text-white font-semibold shadow-2xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Metin Çözümleyici
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'mufredat'}
            onClick={() => setTab('mufredat')}
            className={`reader-pill transition cursor-pointer ${
              tab === 'mufredat' ? 'bg-rubric-600 text-white font-semibold shadow-2xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            el-Müfredât
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'classical'}
            onClick={() => setTab('classical')}
            className={`reader-pill transition cursor-pointer ${
              tab === 'classical' ? 'bg-rubric-600 text-white font-semibold shadow-2xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Klasik Arapça Sözlükler
          </button>
        </div>
      </div>

      {/* Optional 1-Tap OTA Dictionary Pack Banner for older Android installs */}
      {needsMobilePack && (
        <div className="mb-4 rounded-2xl border border-gold-200 bg-gold-100 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-stone-900">
              173.591 Kelimelik Tevakku Arapça–Türkçe Sözlük Paketi Hazır
            </p>
            <p className="mt-0.5 text-xs text-stone-600">
              {packDownloading
                ? `Sözlük veritabanı indiriliyor… %${packPercent}`
                : 'Uygulamayı silip kurmadan tam sözlük veritabanını tek dokunuşla cihazınıza kaydedin.'}
            </p>
            {packError && <p className="mt-1 text-xs text-rose-500">{packError}</p>}
          </div>
          <button
            type="button"
            disabled={packDownloading}
            onClick={() => void handleDownloadMobilePack()}
            className="min-h-[40px] shrink-0 rounded-xl bg-rubric-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rubric-700 disabled:opacity-50 cursor-pointer"
          >
            {packDownloading ? `%${packPercent}` : 'Sözlüğü İndir'}
          </button>
        </div>
      )}

      {tab === 'reader' ? (
        <div className="space-y-4">
          <div className="home-card p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2.5">
              <div>
                <h3 className="font-bold text-sm text-stone-900">Arapça Metin Okuyucu &amp; Kelime Çözümleyici</h3>
                <p className="text-xs text-stone-500">
                  Herhangi bir Arapça ibare yapıştırın; kelimelere dokundukça Tevakku Türkçe karşılıkları anında açılsın.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_ARABIC_TEXTS.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => {
                      setReaderInput(s.text)
                      setSelectedWord(null)
                    }}
                    className="min-h-[34px] rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-700 hover:border-rubric-500 hover:text-rubric-600 cursor-pointer"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              dir="rtl"
              lang="ar"
              rows={2}
              value={readerInput}
              onChange={(e) => setReaderInput(e.target.value)}
              placeholder="Çözümlemek istediğiniz Arapça metni buraya yapıştırın…"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 p-3 text-right font-arabic text-lg text-stone-900 focus:border-rubric-600 focus:outline-hidden"
            />

            <div
              dir="rtl"
              lang="ar"
              className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-right font-arabic leading-[2.35]"
              style={{ fontSize: 'var(--arabic-page)' }}
            >
              {readerTokens.map((tok, idx) => {
                const isArWord = /[\u0600-\u06FF]/.test(tok) && tok.trim().length > 0
                if (!isArWord) return <span key={idx}>{tok}</span>
                const isSelected = selectedWord === tok
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => inspectReaderWord(tok)}
                    className={`mx-0.5 inline rounded-md px-1.5 py-0.5 transition cursor-pointer ${
                      isSelected
                        ? 'bg-rubric-600 text-white shadow-xs'
                        : 'hover:bg-gold-100 text-stone-900'
                    }`}
                  >
                    {tok}
                  </button>
                )
              })}
            </div>

            {selectedWord && (
              <div className="rounded-2xl border border-rubric-200 bg-stone-50 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-rubric-50 border border-rubric-200 px-2.5 py-0.5 text-[11px] font-semibold text-rubric-700">
                      Seçili Kelime
                    </span>
                    <span className="text-xs text-stone-500">Yalın: {stripDiacriticsAr(selectedWord)}</span>
                  </div>
                  <span dir="rtl" className="font-arabic text-2xl font-bold text-stone-900">
                    {selectedWord}
                  </span>
                </div>

                {readerLoading ? (
                  <p className="text-xs text-stone-500">Sözlük taranıyor…</p>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                        Tevakku Türkçe Karşılıkları ({readerDict.length})
                      </p>
                      {readerTranslation?.translation_tr && (
                        <div className="rounded-xl border border-rubric-200 bg-rubric-50 p-2.5 text-xs text-stone-800">
                          <span className="font-semibold text-rubric-700">Bağlam Karşılığı: </span>
                          {readerTranslation.translation_tr}
                        </div>
                      )}
                      {readerDict.length === 0 ? (
                        <p className="text-xs text-stone-500">Türkçe sözlükte doğrudan kayıt bulunamadı.</p>
                      ) : (
                        readerDict.slice(0, 5).map((d, i) => {
                          const { category, cleanMeaning } = parseMeaningCategory(d.meaning_tr)
                          const sec = splitSecondaryMeanings(d.meanings_secondary)
                          return (
                            <div key={i} className="rounded-xl border border-stone-200 bg-stone-100 p-3 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {category && (
                                    <span className="inline-block rounded bg-rubric-50 border border-rubric-200 px-1.5 py-0.5 text-[10px] font-semibold text-rubric-700">
                                      {category}
                                    </span>
                                  )}
                                  {d.morphology_note && (
                                    <span dir="rtl" className="rounded border border-gold-200 bg-gold-100 px-1.5 py-0.5 font-arabic text-xs text-gold-700">
                                      {d.morphology_note}
                                    </span>
                                  )}
                                </div>
                                <span dir="rtl" className="font-arabic text-lg font-bold text-stone-950">
                                  {d.headword_ar}
                                </span>
                              </div>
                              <p className="text-xs font-semibold leading-relaxed text-stone-900">{cleanMeaning}</p>
                              {sec.preview && (
                                <p className="text-[11px] leading-relaxed text-stone-600">
                                  <span className="font-semibold text-stone-500">Diğer manalar: </span>
                                  {sec.preview}
                                </p>
                              )}
                              <p className="text-[10px] text-stone-500">Kaynak: {d.source}</p>
                            </div>
                          )
                        })
                      )}
                    </div>

                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                        Klasik Sözlükler ({readerClassical.length})
                      </p>
                      {readerClassical.length === 0 ? (
                        <p className="text-xs text-stone-500">el-Müfredât / Muhtâru&apos;s-Sıhâh kaydı bulunamadı.</p>
                      ) : (
                        readerClassical.slice(0, 3).map((c) => (
                          <div key={`${c.book_id}-${c.section_id}`} className="rounded-xl border border-stone-200 bg-stone-100 p-3">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-[10px] font-semibold text-rubric-600">{c.book_title}</span>
                              <span dir="rtl" className="font-arabic text-sm font-bold text-stone-900">{c.title}</span>
                            </div>
                            <p dir="rtl" className="font-arabic text-right text-sm leading-relaxed text-stone-700 line-clamp-4">
                              {c.snippet}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : tab === 'classical' ? (
        <div className="space-y-4">
          <div className="home-card p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-3 mb-3">
              <div>
                <h3 className="font-bold text-sm text-stone-900">
                  Klasik Arapça Sözlükler — Tam Metin FTS5 Arama
                </h3>
                <p className="text-xs text-stone-500">
                  el-Müfredât (2.372 madde · Râgıb el-İsfahânî) ve Muhtâru&apos;s-Sıhâh (4.002 madde · Zeynüddin er-Râzî)
                </p>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="search"
                  enterKeyHint="search"
                  dir={hasArabic(classicalQuery) ? 'rtl' : 'ltr'}
                  placeholder="Arapça kök/kelime ara (örn: صبر, رحم, علم, فقه)..."
                  value={classicalQuery}
                  onChange={(e) => setClassicalQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') runClassicalSearch(classicalQuery)
                  }}
                  className="min-h-[42px] flex-1 sm:w-64 rounded-xl border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs text-stone-900 placeholder:text-stone-400"
                />
                <button
                  type="button"
                  onClick={() => runClassicalSearch(classicalQuery)}
                  className="min-h-[42px] shrink-0 rounded-xl bg-rubric-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rubric-700 cursor-pointer"
                >
                  Sözlükte Ara
                </button>
              </div>
            </div>

            <div className="mb-3 flex flex-wrap gap-1.5">
              {['صبر', 'رحم', 'تقوى', 'حكمة', 'علم', 'فقه', 'إيمان', 'ذكر'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setClassicalQuery(sample)
                    runClassicalSearch(sample)
                  }}
                  className="min-h-[34px] rounded-lg border border-stone-200 bg-stone-100 px-3 py-0.5 font-arabic text-sm text-stone-800 hover:border-rubric-500 cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>

            {classicalSearching ? (
              <p className="py-4 text-xs text-stone-500">Klasik sözlükler taranıyor…</p>
            ) : classicalTabResults === null ? (
              <p className="py-3 text-xs text-stone-500">
                Arapça bir kök veya kelime yazıp arayın; el-Müfredât ve Muhtâru&apos;s-Sıhâh&apos;taki tam maddeler listelenir.
              </p>
            ) : classicalTabResults.length === 0 ? (
              <p className="py-3 text-xs text-stone-500">Klasik sözlüklerde eşleşen madde bulunamadı.</p>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-stone-500">{classicalTabResults.length} klasik sözlük maddesi bulundu</p>
                {classicalTabResults.map((item) => (
                  <div
                    key={`${item.book_id}-${item.section_id}`}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3.5"
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="rounded bg-rubric-50 border border-rubric-200 px-2 py-0.5 text-[10px] font-semibold text-rubric-700">
                        {item.book_title}
                      </span>
                      <span dir="rtl" className="font-arabic text-base font-bold text-stone-900">
                        {item.title}
                      </span>
                    </div>
                    <p
                      dir="rtl"
                      className="font-arabic text-right leading-loose text-stone-700 whitespace-pre-line"
                      style={{ fontSize: 'var(--arabic-page)' }}
                    >
                      {item.snippet}
                      {item.snippet.length >= 520 ? '…' : ''}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : tab === 'mufredat' ? (
        <div className="space-y-4">
          <div className="home-card p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-3 mb-3">
              <div>
                <h3 className="font-bold text-sm text-stone-900">
                  el-Müfredât fî Garîbi&apos;l-Kur&apos;ân (المفردات في غريب القرآن)
                </h3>
                <p className="text-xs text-stone-500">
                  Râgıb el-İsfahânî (ö. 502 H) — Kur&apos;ân-ı Kerîm&apos;in en muteber kök ve semantik kavram sözlüğü
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  placeholder="Kök veya kavram ara (Örn: أمن, Takvâ, Hikmet)..."
                  value={mufredatQuery}
                  onChange={(e) => setMufredatQuery(e.target.value)}
                  className="min-h-[40px] flex-1 sm:flex-initial rounded-xl border border-stone-300 bg-stone-50 px-3 py-1 text-xs text-stone-900 placeholder:text-stone-400"
                />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="min-h-[40px] rounded-xl border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs text-stone-800"
                >
                  <option value="all">Tüm Konular</option>
                  <option value="Akaid">Akaid &amp; Tevhid</option>
                  <option value="Ahlâk">Ahlâk &amp; Tasavvuf</option>
                  <option value="Fıkıh">Fıkıh &amp; Ahkâm</option>
                  <option value="Hikmet">Hikmet &amp; Tefekkür</option>
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {mufredatList
                .filter((entry) => {
                  if (selectedCategory !== 'all' && !entry.category.includes(selectedCategory)) return false
                  if (!mufredatQuery.trim()) return true
                  const q = mufredatQuery.toLocaleLowerCase('tr')
                  return (
                    entry.root.includes(q) ||
                    entry.word_ar.includes(q) ||
                    entry.title_tr.toLocaleLowerCase('tr').includes(q) ||
                    entry.definition_tr.toLocaleLowerCase('tr').includes(q)
                  )
                })
                .map((entry) => (
                  <div key={entry.id} className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 shadow-2xs hover:border-gold-400 transition-all">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-sm text-stone-900">{entry.title_tr}</span>
                      <span className="rounded border border-gold-200 bg-gold-100 text-gold-700 px-1.5 py-0.5 text-[10px] font-mono font-bold">
                        kök: {entry.root}
                      </span>
                    </div>

                    <p dir="rtl" className="font-arabic text-base text-stone-900 font-bold mb-2 text-right">
                      {entry.word_ar}
                    </p>

                    <p className="text-xs text-stone-700 leading-relaxed line-clamp-4 font-sans">
                      {entry.definition_tr}
                    </p>

                    {entry.quran_examples ? (
                      <div className="mt-2.5 pt-2 border-t border-stone-200 flex items-center justify-between text-[11px] text-stone-500">
                        <span>Ayetler: {entry.quran_examples}</span>
                        <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-600">
                          {entry.category}
                        </span>
                      </div>
                    ) : null}
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Main Search Bar — High Contrast across All Themes (Light, Sepia, Dark, Galaxy, Sunset) */}
          <div className="mt-3 flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                enterKeyHint="search"
                placeholder="Bilmediğiniz bir Arapça kelime yazın…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') search(query)
                }}
                dir={isRtlInput ? 'rtl' : 'ltr'}
                className={`min-h-[48px] w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-stone-900 placeholder:text-stone-400 shadow-xs focus:border-rubric-600 focus:outline-hidden ${
                  isRtlInput ? 'font-arabic text-xl text-right pl-10' : 'text-sm sm:text-base text-left pr-10'
                }`}
              />
              {query.length > 0 && (
                <button
                  type="button"
                  aria-label="Aramayı temizle"
                  onClick={() => {
                    setQuery('')
                    setResults(null)
                  }}
                  className={`absolute top-1/2 -translate-y-1/2 h-7 w-7 rounded-full text-xs text-stone-500 hover:bg-stone-200 hover:text-stone-900 flex items-center justify-center cursor-pointer ${
                    isRtlInput ? 'left-2.5' : 'right-2.5'
                  }`}
                >
                  ✕
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 sm:contents">
              <button
                type="button"
                onClick={() => search(query)}
                className="min-h-[48px] flex-1 sm:flex-initial rounded-xl border border-rubric-600 bg-rubric-600 px-6 py-2.5 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-rubric-700 cursor-pointer"
              >
                Ara
              </button>
              <button
                type="button"
                onClick={() => setKeyboardOpen((open) => !open)}
                className="min-h-[48px] flex-1 sm:flex-initial whitespace-nowrap rounded-xl border border-stone-300 bg-stone-100 px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-stone-800 transition hover:bg-stone-200 cursor-pointer"
              >
                {keyboardOpen ? 'Klavyeyi Gizle' : 'Arapça Klavye'}
              </button>
            </div>
          </div>

          {/* Clean Quick Chips */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {QUICK_ARABIC_WORDS.map((word) => (
              <button
                key={word}
                type="button"
                dir="rtl"
                onClick={() => handleQuickSearch(word)}
                className="min-h-[32px] rounded-lg border border-stone-200 bg-stone-100 px-3 py-0.5 font-arabic text-base text-stone-900 transition hover:border-rubric-500 hover:bg-rubric-50 hover:text-rubric-700 cursor-pointer"
              >
                {word}
              </button>
            ))}
            <span className="mx-1 text-stone-300 hidden sm:inline">·</span>
            {QUICK_TERMS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handleQuickSearch(term)}
                className="min-h-[32px] rounded-lg border border-stone-200 bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700 transition hover:border-rubric-500 hover:bg-rubric-50 hover:text-rubric-700 cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>

          {keyboardOpen ? (
            <div className="mt-3">
              <ArabicKeyboard
                onKeyPress={(ch) => setQuery((q) => q + ch)}
                onBackspace={() => setQuery((q) => q.slice(0, -1))}
                onClear={() => setQuery('')}
              />
            </div>
          ) : null}

          {searching ? (
            <p className="mt-5 text-sm text-stone-500">Tevakku sözlüğü taranıyor…</p>
          ) : results === null ? (
            <p className="mt-4 text-xs sm:text-sm leading-relaxed text-stone-500">
              Harekeli veya harekesiz Arapça bir kelime (örn.{' '}
              <span dir="rtl" className="font-arabic text-base text-stone-800">صلاة</span>,{' '}
              <span dir="rtl" className="font-arabic text-base text-stone-800">كتب</span>,{' '}
              <span dir="rtl" className="font-arabic text-base text-stone-800">استغفر</span>) ya da Türkçe kelime yazın; ana anlamı, diğer manaları, çoğulu ve örnek cümlesiyle anında gelsin.
            </p>
          ) : results.length === 0 ? (
            <p className="mt-4 text-sm text-stone-500">Bu kelime için bir kayıt bulunamadı.</p>
          ) : (
            <div className="mt-5 space-y-3.5">
              <p className="text-xs font-medium text-stone-500">{results.length} sonuç</p>
              <ul className="space-y-3.5">
                {results.map((r, i) => {
                  const { category, cleanMeaning } = parseMeaningCategory(r.meaning_tr)
                  const sec = splitSecondaryMeanings(r.meanings_secondary)
                  const isExpanded = Boolean(expandedCards[i])
                  return (
                    <li
                      key={i}
                      className="home-card p-4 sm:p-5 space-y-3 transition hover:border-rubric-500/40"
                    >
                      {/* Top Header: Arabic Headword + Plural/Morphology + Primary Meanings */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0 space-y-2">
                          {(category || r.morphology_note) && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {category ? (
                                <span className="inline-block rounded-md border border-rubric-200 bg-rubric-50 px-2 py-0.5 text-[11px] font-semibold text-rubric-700">
                                  {category}
                                </span>
                              ) : null}
                              {r.morphology_note ? (
                                <span
                                  dir="rtl"
                                  className="inline-block rounded-md border border-gold-200 bg-gold-100 px-2.5 py-0.5 font-arabic text-sm font-semibold text-gold-700"
                                  title="Sarf / Çoğul Bilgisi"
                                >
                                  {r.morphology_note}
                                </span>
                              ) : null}
                            </div>
                          )}

                          <p className="text-base sm:text-[17px] font-semibold leading-relaxed text-stone-900">
                            {cleanMeaning}
                          </p>
                        </div>

                        <div className="shrink-0 text-right pl-2">
                          <p
                            dir="rtl"
                            lang="ar"
                            className="font-arabic font-bold text-stone-950 leading-snug"
                            style={{ fontSize: 'calc(var(--arabic-page) * 1.3)' }}
                          >
                            {r.headword_ar}
                          </p>
                        </div>
                      </div>

                      {/* Secondary / Different Meanings — High Contrast Recessed Panel */}
                      {r.meanings_secondary ? (
                        <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                              Farklı / Yan Manalar ({sec.totalCount})
                            </span>
                            {sec.hasMore && (
                              <button
                                type="button"
                                onClick={() => toggleCardSecondary(i)}
                                className="text-xs font-semibold text-rubric-600 hover:underline cursor-pointer"
                              >
                                {isExpanded
                                  ? 'Farklı Manaları Daralt'
                                  : `Tüm Farklı Manaları Gör (+${sec.totalCount - 5})`}
                              </button>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed text-stone-700">
                            {isExpanded || !sec.hasMore ? sec.full : `${sec.preview} …`}
                          </p>
                        </div>
                      ) : null}

                      {/* Example Sentence */}
                      {(r.example_ar || r.example_tr) ? (
                        <div className="rounded-xl border border-rubric-200 bg-rubric-50 px-3.5 py-2.5 space-y-1">
                          {r.example_ar ? (
                            <p dir="rtl" lang="ar" className="font-arabic text-right text-base text-stone-900 leading-relaxed">
                              {r.example_ar}
                            </p>
                          ) : null}
                          {r.example_tr ? (
                            <p className="text-xs text-stone-700 italic">{r.example_tr}</p>
                          ) : null}
                        </div>
                      ) : null}

                      <p className="text-[11px] text-stone-500">Kaynak: {r.source}</p>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  )
}
