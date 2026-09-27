import { useEffect, useRef, useState } from 'react'
import type { Book, BookSection, SiraEvent } from '../../../main/db/queries'
import { NotesBookmark } from './NotesBookmark'

export interface BookGoTo {
  bookId: string
  sectionId: number
}

interface BookReaderProps {
  goTo?: BookGoTo | null
}

export function BookReader({ goTo }: BookReaderProps = {}): React.JSX.Element {
  const [books, setBooks] = useState<Book[]>([])
  const [bookId, setBookId] = useState<string | null>(null)
  const [sections, setSections] = useState<BookSection[]>([])
  const [activeId, setActiveId] = useState<number | null>(null)
  const [events, setEvents] = useState<SiraEvent[]>([])
  // A goTo/jumpToEvent that switches books sets bookId, which also re-triggers
  // the bookId-effect below; without this, that effect's own getBookProgress
  // call for the new book races the requested section and can clobber it.
  const pendingSectionRef = useRef<number | null>(null)

  useEffect(() => {
    window.api.listBooks().then((b) => {
      setBooks(b)
      if (b.length > 0) setBookId((current) => current ?? goTo?.bookId ?? b[0].id)
    })
    window.api.listSiraEvents().then(setEvents)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!bookId) return
    window.api.getBookSections(bookId).then(setSections)
    const pending = pendingSectionRef.current
    pendingSectionRef.current = null
    if (pending !== null) {
      setActiveId(pending)
      window.api.setBookProgress(bookId, pending)
    } else {
      window.api.getBookProgress(bookId).then(setActiveId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookId])

  function selectSection(id: number): void {
    setActiveId(id)
    if (bookId) window.api.setBookProgress(bookId, id)
  }

  function goToSection(targetBookId: string, sectionId: number): void {
    if (targetBookId === bookId) {
      selectSection(sectionId)
    } else {
      pendingSectionRef.current = sectionId
      setBookId(targetBookId)
    }
  }

  useEffect(() => {
    if (goTo) goToSection(goTo.bookId, goTo.sectionId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goTo])

  function jumpToEvent(eventId: string): void {
    window.api.getSiraEventSections(eventId).then((matches) => {
      if (matches.length === 0) return
      goToSection(matches[0].book_id, matches[0].id)
    })
  }

  const currentBook = books.find((b) => b.id === bookId)
  const active = sections.find((s) => s.id === activeId)

  return (
    <div className="flex h-full gap-6">
      <aside className="w-72 shrink-0 overflow-auto border-r border-stone-300 pr-4">
        <p className="text-xs tracking-wider text-stone-400">KİTAPLAR</p>
        <select
          aria-label="Kitap seç"
          value={bookId ?? ''}
          onChange={(e) => setBookId(e.target.value)}
          className="mt-1 mb-4 w-full rounded-sm border border-stone-300 bg-stone-50 px-2 py-1 text-sm"
        >
          {books.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title}
            </option>
          ))}
        </select>

        {events.length > 0 ? (
          <div className="mb-4">
            <p className="mb-1 text-xs tracking-wider text-stone-400">OLAY İNDEKSİ</p>
            <ul className="space-y-1">
              {events.map((ev) => (
                <li key={ev.id}>
                  <button
                    type="button"
                    onClick={() => jumpToEvent(ev.id)}
                    className="text-left text-sm text-rubric-700 hover:underline"
                  >
                    {ev.name}
                    {ev.year_hijri ? ` (${ev.year_hijri} h.)` : ''}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <p className="mb-1 text-xs tracking-wider text-stone-400">İÇİNDEKİLER</p>
        <ul className="space-y-1 text-sm">
          {sections.map((s) => (
            <li key={s.id} className={s.parent_id ? 'pl-4' : ''}>
              <button
                type="button"
                onClick={() => selectSection(s.id)}
                className={
                  activeId === s.id ? 'text-left font-semibold text-rubric-700' : 'text-left text-stone-700 hover:underline'
                }
              >
                {s.title || '(başlıksız)'}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className="flex-1 overflow-auto">
        {currentBook ? (
          <p className="mb-4 text-xs text-stone-400">
            {currentBook.title}
            {currentBook.author ? ` — ${currentBook.author}` : ''}
          </p>
        ) : null}
        {active ? (
          <article>
            {active.title ? <h2 className="mb-3 text-lg text-stone-900">{active.title}</h2> : null}
            <p
              dir="rtl"
              className="max-w-prose whitespace-pre-line text-right font-arabic text-lg leading-[1.9] text-stone-800"
            >
              {active.text}
            </p>
            <NotesBookmark targetType="book_section" targetId={`${active.book_id}:${active.id}`} />
          </article>
        ) : (
          <p className="text-sm text-stone-500">Soldan bir bölüm seçin.</p>
        )}
      </section>
    </div>
  )
}
