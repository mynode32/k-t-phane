import { useEffect, useMemo, useState } from 'react'
import type {
  ArabicPhraseTranslation,
  ClassicalLexiconMatch,
  DictionaryMatch,
  MufredatEntry
} from '../../../main/db/queries'
import { ArabicKeyboard } from './ArabicKeyboard'

const QUICK_TERMS = [
  'Tevhid',
  'Abdest',
  'İcmâ',
  'Kıyas',
  'Mütevatir',
  'İhsan',
  'Sünnet',
  'Vacip',
  'Farz-ı Ayn',
  'İctihad',
  'Taklid',
  'Zikir'
]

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

function parseMeaningCategory(meaning: string): { category: string | null; cleanMeaning: string } {
  const match = meaning.match(/^\[(.*?)\]\s*(.*)$/)
  if (match) {
    return { category: match[1], cleanMeaning: match[2] }
  }
  return { category: null, cleanMeaning: meaning }
}

export function WordDictionary(): React.JSX.Element {
  const [tab, setTab] = useState<'search' | 'mufredat' | 'classical' | 'reader'>('search')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<DictionaryMatch[] | null>(null)
  const [classicalResults, setClassicalResults] = useState<ClassicalLexiconMatch[]>([])
  const [classicalQuery, setClassicalQuery] = useState('')
  const [classicalSearching, setClassicalSearching] = useState(false)
  const [classicalTabResults, setClassicalTabResults] = useState<ClassicalLexiconMatch[] | null>(null)
  const [keyboardOpen, setKeyboardOpen] = useState(false)
  const [searching, setSearching] = useState(false)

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
      setClassicalResults([])
      return
    }
    setSearching(true)
    const dictPromise = window.api.searchDictionary(q)
    const classicalPromise =
      typeof window.api?.searchClassicalLexicon === 'function'
        ? window.api.searchClassicalLexicon(q, 12).catch(() => [])
        : Promise.resolve([])

    Promise.all([dictPromise, classicalPromise])
      .then(([res, classical]) => {
        setResults(res)
        setClassicalResults(classical)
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

  const isRtlInput = hasArabic(query)

  return (
    <div className="mb-8 border-b border-stone-300 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3 mb-4">
        <div>
          <p className="text-xs font-semibold tracking-wider uppercase text-stone-400">
            LÜGAT & İSLÂMÎ İLİMLER ANSİKLOPEDİSİ
          </p>
          <h2 className="text-sm font-semibold text-stone-700">Klasik Kur'an Lügatı, el-Müfredât ve İslami Istılahlar</h2>
        </div>
        <div className="grid w-full grid-cols-1 gap-1 sm:inline-flex sm:w-auto sm:items-center sm:gap-0 rounded-xl sm:rounded-lg border border-stone-300 bg-stone-100 p-1 sm:p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setTab('search')}
            className={`rounded-lg sm:rounded px-3 py-1.5 sm:py-1 text-center font-medium transition ${
              tab === 'search' ? 'bg-rubric-700 text-white font-semibold' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Terim & Kelime Arama
          </button>
          <button
            type="button"
            onClick={() => setTab('mufredat')}
            className={`rounded-lg sm:rounded px-3 py-1.5 sm:py-1 text-center font-medium transition ${
              tab === 'mufredat' ? 'bg-rubric-700 text-white font-semibold' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Râgıb el-İsfahânî — el-Müfredât
          </button>
          <button
            type="button"
            onClick={() => setTab('classical')}
            className={`rounded-lg sm:rounded px-3 py-1.5 sm:py-1 text-center font-medium transition ${
              tab === 'classical' ? 'bg-rubric-700 text-white font-semibold' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Klasik Sözlükler (el-Müfredât & Muhtâru's-Sıhâh)
          </button>
          <button
            type="button"
            onClick={() => setTab('reader')}
            className={`rounded-lg sm:rounded px-3 py-1.5 sm:py-1 text-center font-medium transition ${
              tab === 'reader' ? 'bg-rubric-700 text-white font-semibold' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Metin Çözümleyici
          </button>
        </div>
      </div>

      {tab === 'reader' ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-stone-200 bg-white/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2.5">
              <div>
                <h3 className="font-bold text-sm text-stone-900">Arapça Metin Okuyucu & Kelime Çözümleyici</h3>
                <p className="text-xs text-stone-500">
                  Herhangi bir Arapça ibare yapıştırın; kelimelere dokundukça Türkçe lügat, el-Müfredât ve Muhtâru's-Sıhâh karşılıkları anında açılsın.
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
                    className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:border-rubric-500 hover:text-rubric-700"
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
              className="w-full rounded-lg border border-stone-300 bg-stone-50 p-3 text-right font-arabic text-lg text-stone-900 focus:border-rubric-600 focus:outline-hidden"
            />

            <div
              dir="rtl"
              lang="ar"
              className="rounded-xl border border-stone-200 bg-stone-50/80 p-4 text-right font-arabic leading-[2.3]"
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
                        ? 'bg-rubric-700 text-white shadow-xs'
                        : 'hover:bg-amber-400/30 text-stone-900'
                    }`}
                  >
                    {tok}
                  </button>
                )
              })}
            </div>

            {selectedWord && (
              <div className="rounded-xl border border-rubric-600/30 bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-rubric-50 px-2.5 py-0.5 text-[11px] font-semibold text-rubric-700">
                      Seçili Kelime
                    </span>
                    <span className="text-xs text-stone-500">Yalın: {stripDiacriticsAr(selectedWord)}</span>
                  </div>
                  <span dir="rtl" className="font-arabic text-2xl font-bold text-stone-900">
                    {selectedWord}
                  </span>
                </div>

                {readerLoading ? (
                  <p className="text-xs text-stone-500">Çoklu sözlükler taranıyor…</p>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                        Türkçe Lügat & Istılah ({readerDict.length})
                      </p>
                      {readerTranslation?.translation_tr && (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-2.5 text-xs text-stone-800">
                          <span className="font-semibold text-emerald-800">Bağlam Karşılığı: </span>
                          {readerTranslation.translation_tr}
                        </div>
                      )}
                      {readerDict.length === 0 ? (
                        <p className="text-xs text-stone-500">Türkçe sözlükte doğrudan kayıt bulunamadı.</p>
                      ) : (
                        readerDict.slice(0, 4).map((d, i) => {
                          const { category, cleanMeaning } = parseMeaningCategory(d.meaning_tr)
                          return (
                            <div key={i} className="rounded-lg border border-stone-200 bg-stone-50 p-2.5">
                              {category && (
                                <span className="mb-1 inline-block rounded bg-rubric-100 px-1.5 py-0.5 text-[10px] font-semibold text-rubric-800">
                                  {category}
                                </span>
                              )}
                              <p className="text-xs leading-relaxed text-stone-800">{cleanMeaning}</p>
                              <p className="mt-1 text-[10px] text-stone-400">{d.source}</p>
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
                        <p className="text-xs text-stone-500">el-Müfredât / Muhtâru's-Sıhâh kaydı bulunamadı.</p>
                      ) : (
                        readerClassical.slice(0, 3).map((c) => (
                          <div key={`${c.book_id}-${c.section_id}`} className="rounded-lg border border-stone-200 bg-stone-50 p-2.5">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-[10px] font-semibold text-rubric-700">{c.book_title}</span>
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
          <div className="rounded-xl border border-stone-200 bg-white/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3 mb-3">
              <div>
                <h3 className="font-bold text-sm text-stone-900">
                  Klasik Arapça Sözlükler — Tam Metin FTS5 Arama
                </h3>
                <p className="text-xs text-stone-500">
                  el-Müfredât (2.372 madde · Râgıb el-İsfahânî) ve Muhtâru's-Sıhâh (4.002 madde · Zeynüddin er-Râzî)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  dir={hasArabic(classicalQuery) ? 'rtl' : 'ltr'}
                  placeholder="Arapça kök/kelime ara (örn: صبر, رحم, علم, فقه)..."
                  value={classicalQuery}
                  onChange={(e) => setClassicalQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') runClassicalSearch(classicalQuery)
                  }}
                  className="w-full sm:w-64 rounded border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-800"
                />
                <button
                  type="button"
                  onClick={() => runClassicalSearch(classicalQuery)}
                  className="rounded bg-rubric-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rubric-800"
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
                  className="rounded border border-stone-200 bg-stone-100 px-2.5 py-0.5 font-arabic text-sm text-stone-700 hover:border-rubric-500"
                >
                  {sample}
                </button>
              ))}
            </div>

            {classicalSearching ? (
              <p className="py-4 text-xs text-stone-500">Klasik sözlükler taranıyor…</p>
            ) : classicalTabResults === null ? (
              <p className="py-3 text-xs text-stone-500">
                Arapça bir kök veya kelime yazıp arayın; el-Müfredât ve Muhtâru's-Sıhâh'taki tam maddeler listelenir.
              </p>
            ) : classicalTabResults.length === 0 ? (
              <p className="py-3 text-xs text-stone-500">Klasik sözlüklerde eşleşen madde bulunamadı.</p>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-stone-400">{classicalTabResults.length} klasik sözlük maddesi bulundu</p>
                {classicalTabResults.map((item) => (
                  <div
                    key={`${item.book_id}-${item.section_id}`}
                    className="rounded-lg border border-stone-200 bg-white/80 p-3.5"
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="rounded bg-rubric-100 px-2 py-0.5 text-[10px] font-semibold text-rubric-800">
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
          <div className="rounded border border-amber-300/80 bg-amber-50/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200 pb-3 mb-3">
              <div>
                <h3 className="font-bold text-sm text-amber-950">
                  el-Müfredât fî Garîbi'l-Kur'ân (المفردات في غريب القرآن)
                </h3>
                <p className="text-xs text-stone-600">
                  Râgıb el-İsfahânî (ö. 502 H) — Kur'ân-ı Kerîm'in en muteber kök ve semantik kavram sözlüğü
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  placeholder="Kök veya kavram ara (Örn: أمن, Takvâ, Hikmet)..."
                  value={mufredatQuery}
                  onChange={(e) => setMufredatQuery(e.target.value)}
                  className="rounded border border-stone-300 bg-white px-2.5 py-1 text-xs text-stone-800"
                />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="rounded border border-stone-300 bg-white px-2 py-1 text-xs text-stone-700"
                >
                  <option value="all">Tüm Konular</option>
                  <option value="Akaid">Akaid & Tevhid</option>
                  <option value="Ahlâk">Ahlâk & Tasavvuf</option>
                  <option value="Fıkıh">Fıkıh & Ahkâm</option>
                  <option value="Hikmet">Hikmet & Tefekkür</option>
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
                  <div key={entry.id} className="rounded border border-stone-200 bg-white p-3.5 shadow-2xs hover:border-amber-400 transition-all">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-sm text-stone-900">{entry.title_tr}</span>
                      <span className="rounded bg-amber-100 text-amber-900 px-1.5 py-0.5 text-[10px] font-mono font-bold">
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
                      <div className="mt-2.5 pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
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

      <div className="mt-3 flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          placeholder="Bilmediğiniz bir Arapça kelime yazın…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') search(query)
          }}
          dir={isRtlInput ? 'rtl' : 'ltr'}
          className={`w-full sm:flex-1 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-stone-900 shadow-xs focus:border-rubric-600 focus:outline-hidden ${
            isRtlInput ? 'font-arabic text-lg text-right' : 'text-sm sm:text-base text-left'
          }`}
        />
        <div className="flex items-center gap-2 sm:contents">
          <button
            type="button"
            onClick={() => search(query)}
            className="flex-1 sm:flex-initial rounded-lg border border-rubric-600 bg-rubric-700 px-5 py-2 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-rubric-800"
          >
            Ara
          </button>
          <button
            type="button"
            onClick={() => setKeyboardOpen((open) => !open)}
            className="flex-1 sm:flex-initial whitespace-nowrap rounded-lg border border-stone-300 bg-stone-100 px-3 py-2 text-xs font-medium uppercase tracking-wide text-stone-700 transition hover:bg-stone-200"
          >
            {keyboardOpen ? 'Klavyeyi Gizle' : 'Arapça Klavye'}
          </button>
        </div>
      </div>

      {/* Quick Search Chips */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-stone-400">Örnek terimler:</span>
        {QUICK_TERMS.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => handleQuickSearch(term)}
            className="rounded bg-stone-100 px-2 py-0.5 text-xs text-stone-600 transition hover:bg-rubric-100 hover:text-rubric-800"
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
        <p className="mt-4 text-sm text-stone-500">Lügat taranıyor…</p>
      ) : results === null ? (
        <p className="mt-3 text-sm text-stone-500">
          Bir Arapça kelime veya Türkçe kavram yazıp arayın; Kur'an lugatı, Vikisözlük ve İslâmî İlimler Istılahlar
          Sözlüğü veritabanından karşılığı listelenir.
        </p>
      ) : results.length === 0 ? (
        <p className="mt-3 text-sm text-stone-500">Bu kelime için bir kayıt bulunamadı.</p>
      ) : (
        <div className="mt-4 space-y-3">
          <p className="text-xs text-stone-400">{results.length} sözlük kaydı bulundu</p>
          <ul className="space-y-3">
            {results.map((r, i) => {
              const { category, cleanMeaning } = parseMeaningCategory(r.meaning_tr)
              return (
                <li
                  key={i}
                  className="rounded border border-stone-200 bg-white/60 p-3.5 shadow-2xs transition hover:border-stone-300"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      {category ? (
                        <span className="mb-1.5 inline-block rounded bg-rubric-100 px-2 py-0.5 text-[10px] font-semibold text-rubric-800">
                          {category}
                        </span>
                      ) : null}
                      <p className="text-sm font-medium leading-relaxed text-stone-800">{cleanMeaning}</p>
                      <p className="mt-1.5 text-[11px] text-stone-400">Kaynak: {r.source}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p
                        dir="rtl"
                        className="font-arabic font-bold text-stone-900"
                        style={{ fontSize: 'var(--arabic-page)' }}
                      >
                        {r.headword_ar}
                      </p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {classicalResults.length > 0 ? (
        <div className="mt-5 space-y-2.5 border-t border-stone-200 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Klasik Arapça Sözlüklerden ({classicalResults.length}) — el-Müfredât & Muhtâru's-Sıhâh
          </p>
          <div className="space-y-2.5">
            {classicalResults.slice(0, 6).map((item) => (
              <div
                key={`${item.book_id}-${item.section_id}`}
                className="rounded border border-stone-200 bg-white/60 p-3"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-rubric-700">{item.book_title}</span>
                  <span dir="rtl" className="font-arabic text-sm font-bold text-stone-900">
                    {item.title}
                  </span>
                </div>
                <p dir="rtl" className="font-arabic text-right text-sm leading-relaxed text-stone-700 line-clamp-3">
                  {item.snippet}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      </>
      )}
    </div>
  )
}
