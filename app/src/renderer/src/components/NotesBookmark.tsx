import { useEffect, useState } from 'react'
import type { Highlight, Note } from '../../../main/db/queries'
import { QuoteCardModal } from './QuoteCardModal'

const HIGHLIGHT_COLORS = [
  { label: 'Sarı', value: '#fef08a', bgClass: 'bg-yellow-200 border-yellow-400' },
  { label: 'Yeşil', value: '#bbf7d0', bgClass: 'bg-emerald-200 border-emerald-400' },
  { label: 'Mavi', value: '#bae6fd', bgClass: 'bg-sky-200 border-sky-400' },
  { label: 'Pembe', value: '#fbcfe8', bgClass: 'bg-pink-200 border-pink-400' }
]

interface NotesBookmarkProps {
  targetType: string
  targetId: string
  snippet?: {
    text?: string
    arabicText?: string
    turkishText?: string
    sourceTitle?: string
  }
}

export function NotesBookmark({ targetType, targetId, snippet }: NotesBookmarkProps): React.JSX.Element {
  const [bookmarked, setBookmarked] = useState(false)
  const [notes, setNotes] = useState<Note[]>([])
  const [highlights, setHighlights] = useState<Highlight[]>([])
  const [open, setOpen] = useState(false)
  const [showQuoteModal, setShowQuoteModal] = useState(false)
  const [draft, setDraft] = useState('')

  useEffect(() => {
    // Some lightweight renderer test harnesses do not expose the optional
    // notes IPC methods. The reader should still render without crashing.
    if (typeof window.api?.isBookmarked === 'function') {
      window.api.isBookmarked(targetType, targetId).then(setBookmarked)
    }
    if (typeof window.api?.listNotes === 'function') {
      window.api.listNotes(targetType, targetId).then(setNotes)
    }
    if (typeof window.api?.listHighlights === 'function') {
      window.api.listHighlights(targetType, targetId).then(setHighlights)
    }
  }, [targetType, targetId])

  function toggleBookmark(): void {
    if (bookmarked) {
      window.api.removeBookmark(targetType, targetId).then(() => setBookmarked(false))
    } else {
      window.api.addBookmark(targetType, targetId).then(() => setBookmarked(true))
    }
  }

  function handleAddHighlight(color: string): void {
    if (typeof window.api?.addHighlight !== 'function') return
    const selectedRangeText =
      typeof window !== 'undefined' && typeof window.getSelection === 'function'
        ? window.getSelection()?.toString().trim() ?? ''
        : ''
    const textSnippet = selectedRangeText || snippet?.text || snippet?.turkishText || snippet?.arabicText || ''
    window.api.addHighlight(targetType, targetId, color, textSnippet).then((h) => {
      setHighlights((cur) => [...cur, h])
    })
  }

  function handleRemoveHighlight(id: number): void {
    if (typeof window.api?.removeHighlight !== 'function') return
    window.api.removeHighlight(id).then(() => {
      setHighlights((cur) => cur.filter((h) => h.id !== id))
    })
  }

  async function handleClearAllHighlights(): Promise<void> {
    if (typeof window.api?.removeHighlight !== 'function' || highlights.length === 0) return
    await Promise.all(highlights.map((h) => window.api.removeHighlight(h.id)))
    setHighlights([])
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

  const activeColor = highlights.length > 0 ? highlights[highlights.length - 1].color : null

  return (
    <div dir="ltr" className="mt-1 text-left text-xs" onClick={(e) => e.stopPropagation()}>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={toggleBookmark}
          aria-label={bookmarked ? 'Yer imini kaldır' : 'Yer imine ekle'}
          className={bookmarked ? 'font-semibold text-gold-600' : 'text-stone-500 hover:text-stone-800'}
        >
          {bookmarked ? '★ Yer imi' : '☆ Yer imi'}
        </button>
        <button type="button" onClick={() => setOpen((o) => !o)} className="text-stone-500 hover:text-stone-800">
          {notes.length > 0 ? `Notlar (${notes.length})` : 'Not ekle'}
        </button>

        {/* Highlighting Color Dots */}
        <div className="flex items-center gap-1.5 border-l border-stone-200 pl-2">
          <span className="text-[11px] text-stone-500">Vurgula:</span>
          {HIGHLIGHT_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => handleAddHighlight(c.value)}
              style={{ backgroundColor: c.value }}
              className={`h-4 w-4 rounded-full border border-black/30 shadow-2xs transition-transform hover:scale-125 ${
                activeColor === c.value ? 'ring-2 ring-rubric-600' : ''
              }`}
              title={`${c.label} vurgula (seçili metni veya bu bölümü)`}
              aria-label={`${c.label} vurgula`}
            />
          ))}
          {highlights.length > 0 ? (
            <>
              <button
                type="button"
                onClick={() => handleRemoveHighlight(highlights[highlights.length - 1].id)}
                className="ml-1 rounded px-1 text-xs font-bold text-stone-500 hover:text-red-600"
                title="Son vurguyu kaldır"
                aria-label="Son vurguyu kaldır"
              >
                ×
              </button>
              {highlights.length > 1 ? (
                <button
                  type="button"
                  onClick={() => void handleClearAllHighlights()}
                  className="ml-1 text-[10px] text-stone-400 hover:text-red-700 underline"
                  title="Bu öğedeki tüm vurguları kaldır"
                >
                  Tümünü sil ({highlights.length})
                </button>
              ) : null}
            </>
          ) : null}
        </div>

        {/* Quote Card Button */}
        {snippet ? (
          <button
            type="button"
            onClick={() => setShowQuoteModal(true)}
            className="flex items-center gap-1 rounded bg-stone-100 px-1.5 py-0.5 text-[11px] text-stone-600 hover:bg-stone-200"
            title="Şık Alıntı Kartı Olarak Paylaş / Kopyala"
          >
            <span>Alıntı Kartı</span>
          </button>
        ) : null}
      </div>

      {highlights.length > 1 ? (
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {highlights.map((h) => (
            <span
              key={h.id}
              className="inline-flex items-center gap-1 rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 text-[10px] text-stone-700"
            >
              <span className="h-2.5 w-2.5 rounded-full border border-black/20" style={{ backgroundColor: h.color }} />
              <span className="max-w-44 truncate">{h.text_snippet || targetId}</span>
              <button
                type="button"
                onClick={() => handleRemoveHighlight(h.id)}
                className="px-0.5 font-bold text-stone-500 hover:text-red-600"
                title="Bu vurguyu sil"
                aria-label="Bu vurguyu sil"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      ) : null}

      <QuoteCardModal
        isOpen={showQuoteModal}
        onClose={() => setShowQuoteModal(false)}
        arabicText={snippet?.arabicText || snippet?.text}
        turkishText={snippet?.turkishText}
        sourceTitle={snippet?.sourceTitle || `${targetType}: ${targetId}`}
      />
      {open ? (
        <div className="mt-1 space-y-1">
          {notes.map((n) => (
            <div key={n.id} className="flex items-start justify-between gap-2 rounded-sm bg-stone-100 px-2 py-1">
              <p className="whitespace-pre-line text-stone-700">{n.text}</p>
              <button type="button" onClick={() => removeNote(n.id)} className="shrink-0 text-stone-400 hover:text-rubric-700">
                Sil
              </button>
            </div>
          ))}
          <div className="flex items-end gap-1">
            <textarea
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  submitNote()
                }
              }}
              placeholder="Not ekle…"
              className="flex-1 resize-y rounded-sm border border-stone-300 bg-stone-50 px-2 py-1 text-xs"
            />
            <button
              type="button"
              onClick={submitNote}
              className="rounded-sm border border-stone-300 px-2 py-1 text-xs hover:bg-stone-200"
            >
              Ekle
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
