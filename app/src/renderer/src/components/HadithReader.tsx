import { useEffect, useState } from 'react'
import type { Hadith, HadithBook, HadithSection } from '../../../main/db/queries'
import { NotesBookmark } from './NotesBookmark'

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

  useEffect(() => {
    window.api.listHadithBooks().then((b) => {
      setBooks(b)
      if (b.length > 0) setBookId((current) => current ?? goTo?.bookId ?? b[0].id)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
          {jumped.text_tr ? (
            <p className="mt-2 max-w-prose whitespace-pre-line text-sm leading-6 text-stone-700">{jumped.text_tr}</p>
          ) : null}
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
            {h.text_tr ? (
              <p className="mt-2 max-w-prose whitespace-pre-line text-sm leading-6 text-stone-700">{h.text_tr}</p>
            ) : null}
            {expanded === h.hadith_number ? (
              <NotesBookmark targetType="hadith" targetId={`${h.book_id}:${h.hadith_number}`} />
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  )
}
