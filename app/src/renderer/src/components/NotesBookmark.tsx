import { useEffect, useState } from 'react'
import type { Note } from '../../../main/db/queries'

interface NotesBookmarkProps {
  targetType: string
  targetId: string
}

export function NotesBookmark({ targetType, targetId }: NotesBookmarkProps): React.JSX.Element {
  const [bookmarked, setBookmarked] = useState(false)
  const [notes, setNotes] = useState<Note[]>([])
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')

  useEffect(() => {
    // Some lightweight renderer test harnesses do not expose the optional
    // notes IPC methods. The reader should still render without crashing.
    if (typeof window.api.isBookmarked !== 'function' || typeof window.api.listNotes !== 'function') return
    window.api.isBookmarked(targetType, targetId).then(setBookmarked)
    window.api.listNotes(targetType, targetId).then(setNotes)
  }, [targetType, targetId])

  function toggleBookmark(): void {
    if (bookmarked) {
      window.api.removeBookmark(targetType, targetId).then(() => setBookmarked(false))
    } else {
      window.api.addBookmark(targetType, targetId).then(() => setBookmarked(true))
    }
  }

  function submitNote(): void {
    const text = draft.trim()
    if (!text) return
    window.api.addNote(targetType, targetId, text).then((note) => {
      setNotes((current) => [...current, note])
      setDraft('')
    })
  }

  function removeNote(id: number): void {
    window.api.deleteNote(id).then(() => setNotes((current) => current.filter((n) => n.id !== id)))
  }

  return (
    <div dir="ltr" className="mt-1 text-left text-xs" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleBookmark}
          aria-label={bookmarked ? 'Yer imini kaldır' : 'Yer imine ekle'}
          className={bookmarked ? 'text-gold-600' : 'text-stone-400 hover:text-stone-600'}
        >
          {bookmarked ? '★ Yer imi' : '☆ Yer imi'}
        </button>
        <button type="button" onClick={() => setOpen((o) => !o)} className="text-stone-400 hover:text-stone-600">
          {notes.length > 0 ? `Notlar (${notes.length})` : 'Not ekle'}
        </button>
      </div>
      {open ? (
        <div className="mt-1 space-y-1">
          {notes.map((n) => (
            <div key={n.id} className="flex items-start justify-between gap-2 rounded-sm bg-stone-100 px-2 py-1">
              <p className="text-stone-700">{n.text}</p>
              <button type="button" onClick={() => removeNote(n.id)} className="shrink-0 text-stone-400 hover:text-rubric-700">
                Sil
              </button>
            </div>
          ))}
          <div className="flex gap-1">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitNote()
              }}
              placeholder="Not ekle…"
              className="flex-1 rounded-sm border border-stone-300 bg-stone-50 px-2 py-1 text-xs"
            />
            <button
              type="button"
              onClick={submitNote}
              className="rounded-sm border border-stone-300 px-2 text-xs hover:bg-stone-200"
            >
              Ekle
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
