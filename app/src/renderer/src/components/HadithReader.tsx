import { useEffect, useState } from 'react'
import type { Hadith, HadithBook, HadithSection } from '../../../main/db/queries'
import { NotesBookmark } from './NotesBookmark'

const HADITH_TRANSLATION_PROMPT =
  'Sen Arapça-Türkçe hadis metni çevirmenisin. Verilen Arapça hadisi anlamı koruyarak akıcı Türkçeye çevir. ' +
  'Sadece Türkçe çeviriyi ver; açıklama, hüküm, kaynak veya yeni bilgi ekleme.'

export interface HadithGoTo {
  bookId: string
  hadithNumber: number
}

interface HadithReaderProps {
  goTo?: HadithGoTo | null
}

export function HadithReader({ goTo }: HadithReaderProps = {}): React.JSX.Element {
  const [books, setBooks] = useState<HadithBook[]>([])
  const [bookId, setBookId] = useState<string | null>(null)
  const [sections, setSections] = useState<HadithSection[]>([])
  const [sectionNumber, setSectionNumber] = useState<number | null>(null)
  const [hadiths, setHadiths] = useState<Hadith[]>([])
  const [jumpNumber, setJumpNumber] = useState('')
  const [jumped, setJumped] = useState<Hadith | null>(null)
  const [expanded, setExpanded] = useState<number | null>(null)
  const [aiTranslations, setAiTranslations] = useState<Record<string, string>>({})
  const [translatingId, setTranslatingId] = useState<string | null>(null)
  const [translationErrors, setTranslationErrors] = useState<Record<string, string>>({})
  const [cloudConfig, setCloudConfig] = useState<{ baseUrl: string; apiKey: string; model: string } | null>(null)
  const cloudConfigured = Boolean(cloudConfig?.baseUrl.trim() && cloudConfig.apiKey.trim() && cloudConfig.model.trim())

  useEffect(() => {
    window.api.listHadithBooks().then((b) => {
      setBooks(b)
      if (b.length > 0) setBookId((current) => current ?? goTo?.bookId ?? b[0].id)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // Allows older preloads and focused component tests to keep working.
    if (typeof window.api.getSetting !== 'function') return
    Promise.all([
      window.api.getSetting('ai:cloud-base-url'),
      window.api.getSetting('ai:cloud-api-key'),
      window.api.getSetting('ai:cloud-model')
    ]).then(([baseUrl, apiKey, model]) => setCloudConfig({ baseUrl: baseUrl ?? '', apiKey: apiKey ?? '', model: model ?? '' }))
  }, [])

  useEffect(() => {
    if (!goTo) return
    setBookId(goTo.bookId)
    setJumpNumber(String(goTo.hadithNumber))
    window.api.getHadithByNumber(goTo.bookId, goTo.hadithNumber).then(setJumped)
  }, [goTo])

  useEffect(() => {
    if (!bookId) return
    setJumped(null)
    window.api.getHadithSections(bookId).then((s) => {
      setSections(s)
      setSectionNumber(s.length > 0 ? s[0].section_number : null)
    })
  }, [bookId])

  useEffect(() => {
    if (!bookId || sectionNumber === null) {
      setHadiths([])
      return
    }
    window.api.getHadiths(bookId, sectionNumber).then(setHadiths)
  }, [bookId, sectionNumber])

  function handleJump(): void {
    const n = Number(jumpNumber)
    if (!bookId || !Number.isFinite(n) || n <= 0) return
    window.api.getHadithByNumber(bookId, n).then(setJumped)
  }

  function hadithKey(hadith: Hadith): string {
    return `${hadith.book_id}:${hadith.hadith_number}`
  }

  async function translateWithAi(hadith: Hadith): Promise<void> {
    const key = hadithKey(hadith)
    setTranslatingId(key)
    setTranslationErrors((current) => ({ ...current, [key]: '' }))
    setAiTranslations((current) => ({ ...current, [key]: '' }))
    let unsubscribe: (() => void) | null = null
    try {
      unsubscribe = window.api.onAiChatChunk((delta) => {
        setAiTranslations((current) => ({ ...current, [key]: (current[key] ?? '') + delta }))
      })
      const messages = [
        { role: 'system', content: HADITH_TRANSLATION_PROMPT },
        { role: 'user', content: hadith.text_ar }
      ]
      if (cloudConfigured) {
        await window.api.aiChatStream(cloudConfig!.model, messages, 'cloud', {
          baseUrl: cloudConfig!.baseUrl,
          apiKey: cloudConfig!.apiKey
        })
      } else {
        const models = await window.api.listAiModels()
        const model = models.find((candidate) => candidate.capabilities.includes('completion'))
        if (!model) throw new Error('Evren ayarları eksik ve kullanılabilir yerel model bulunamadı.')
        await window.api.aiChatStream(model.name, messages)
      }
    } catch (error) {
      setTranslationErrors((current) => ({ ...current, [key]: error instanceof Error ? error.message : String(error) }))
    } finally {
      unsubscribe?.()
      setTranslatingId((current) => (current === key ? null : current))
    }
  }

  function renderTranslation(hadith: Hadith): React.JSX.Element {
    const key = hadithKey(hadith)
    if (hadith.text_tr) {
      return (
        <div className="mt-4 border-l-2 border-gold-600/70 pl-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-rubric-700">Türkçe çeviri</p>
          <p className="mt-1 max-w-4xl whitespace-pre-line text-sm leading-6 text-stone-700">{hadith.text_tr}</p>
          <p className="mt-2 text-[11px] text-stone-500">Kaynak: {hadith.translation_source ?? 'Kaynak bilgisi henüz eklenmedi'}</p>
        </div>
      )
    }
    return (
      <div className="mt-4 border-l-2 border-stone-300 pl-3">
        {aiTranslations[key] !== undefined ? (
          <>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-rubric-700">Yapay zekâ çevirisi</p>
            <p className="mt-1 max-w-4xl whitespace-pre-line text-sm leading-6 text-stone-700">{aiTranslations[key] || 'Çevriliyor…'}</p>
            <p className="mt-2 text-[11px] text-red-700">Bu çeviri kaynak metin değildir; doğrulamadan kullanmayın.</p>
          </>
        ) : null}
        {translationErrors[key] ? <p className="mb-2 text-xs text-red-700">Hata: {translationErrors[key]}</p> : null}
        <button
          type="button"
          onClick={() => void translateWithAi(hadith)}
          disabled={translatingId !== null}
          className="text-xs text-rubric-700 hover:underline disabled:opacity-40"
        >
          {translatingId === key
            ? 'Türkçeye çevriliyor…'
            : cloudConfigured
              ? 'Türkçe kaynak yok — EVREN ile çevir'
              : 'Türkçe kaynak yok — yapay zekâyla çevir'}
        </button>
      </div>
    )
  }

  const currentBook = books.find((b) => b.id === bookId)

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-4">
        <div>
          <p className="text-xs tracking-wider text-stone-400">HADİS</p>
          <select
            aria-label="Hadis kitabı seç"
            value={bookId ?? ''}
            onChange={(e) => setBookId(e.target.value)}
            className="mt-1 rounded-sm border border-stone-300 bg-stone-50 px-2 py-1 text-lg"
          >
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>
          {currentBook?.author ? <p className="mt-1 text-sm text-stone-500">{currentBook.author}</p> : null}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Hadis no"
            value={jumpNumber}
            onChange={(e) => setJumpNumber(e.target.value)}
            className="w-24 rounded-sm border border-stone-300 bg-stone-50 px-2 py-1 text-sm"
          />
          <button
            type="button"
            onClick={handleJump}
            className="rounded-sm border border-stone-300 px-3 py-1 text-xs uppercase tracking-wide hover:bg-stone-200"
          >
            Git
          </button>
        </div>
      </div>

      {jumped ? (
        <div className="mb-6 border-t-2 border-rubric-600 pt-3">
          <p className="mb-2 text-xs tracking-wider text-rubric-700 uppercase">Hadis No. {jumped.hadith_number}</p>
          <p dir="rtl" className="max-w-prose text-right font-arabic text-lg leading-[1.9] text-stone-800">
            {jumped.text_ar}
          </p>
          {renderTranslation(jumped)}
          <NotesBookmark targetType="hadith" targetId={`${jumped.book_id}:${jumped.hadith_number}`} />
        </div>
      ) : null}

      <select
        aria-label="Bölüm seç"
        value={sectionNumber ?? ''}
        onChange={(e) => setSectionNumber(Number(e.target.value))}
        className="mb-4 w-full rounded-sm border border-stone-300 bg-stone-50 px-2 py-1 text-sm"
      >
        {sections.map((s) => (
          <option key={s.section_number} value={s.section_number}>
            {s.section_number}. {s.name}
          </option>
        ))}
      </select>

      <ul className="space-y-6">
        {hadiths.map((h) => (
          <li
            key={h.hadith_number}
            className="cursor-pointer border-t border-stone-300 pt-3"
            onClick={() => setExpanded((current) => (current === h.hadith_number ? null : h.hadith_number))}
          >
            <p className="mb-1 text-xs text-stone-400">Hadis No. {h.hadith_number}</p>
            <p dir="rtl" className="max-w-prose text-right font-arabic text-lg leading-[1.9] text-stone-800">
              {h.text_ar}
            </p>
            {renderTranslation(h)}
            {expanded === h.hadith_number ? (
              <NotesBookmark targetType="hadith" targetId={`${h.book_id}:${h.hadith_number}`} />
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  )
}
