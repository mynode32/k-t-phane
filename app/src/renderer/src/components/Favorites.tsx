import { useEffect, useState } from 'react'
import type { BookmarkWithLabel, NoteWithLabel, RecentlyRead } from '../../../main/db/queries'

interface FavoritesProps {
  onGoToAyah: (surah: number, ayah: number) => void
  onGoToHadith: (bookId: string, hadithNumber: number) => void
  onGoToBookSection: (bookId: string, sectionId: number) => void
}

function goToTarget(
  props: FavoritesProps,
  targetType: string,
  targetId: string
): void {
  if (targetType === 'ayah') {
    const [surah, ayah] = targetId.split(':').map(Number)
    props.onGoToAyah(surah, ayah)
  } else if (targetType === 'hadith') {
    const [bookId, hadithNumber] = targetId.split(':')
    props.onGoToHadith(bookId, Number(hadithNumber))
  } else if (targetType === 'book_section') {
    const [bookId, sectionId] = targetId.split(':')
    props.onGoToBookSection(bookId, Number(sectionId))
  }
}

export function Favorites(props: FavoritesProps): React.JSX.Element {
  const [bookmarks, setBookmarks] = useState<BookmarkWithLabel[]>([])
  const [notes, setNotes] = useState<NoteWithLabel[]>([])
  const [recent, setRecent] = useState<RecentlyRead[]>([])

  function reload(): void {
    window.api.listBookmarks().then(setBookmarks)
    window.api.listAllNotes().then(setNotes)
    window.api.listRecentlyRead().then(setRecent)
  }

  useEffect(reload, [])

  function goToRecent(r: RecentlyRead): void {
    if (r.book_id === 'quran') {
      const { surah, ayah } = JSON.parse(r.position) as { surah: number; ayah: number }
      props.onGoToAyah(surah, ayah)
    } else {
      props.onGoToBookSection(r.book_id, Number(r.position))
    }
  }

  return (
    <div className="space-y-8">
      <section>
        <h3 className="mb-2 text-xs font-semibold tracking-wider text-rubric-700 uppercase">
          Yer İmleri ({bookmarks.length})
        </h3>
        {bookmarks.length === 0 ? (
          <p className="text-sm text-stone-500">Henüz yer imi eklemediniz. Bir ayet, hadis veya kitap bölümünde
            &quot;☆ Yer imi&quot; düğmesine tıklayarak ekleyebilirsiniz.</p>
        ) : (
          <ul className="space-y-2">
            {bookmarks.map((b) => (
              <li
                key={`${b.target_type}-${b.target_id}`}
                className="flex items-start justify-between gap-3 border-t border-stone-300 pt-2"
              >
                <div>
                  <p className="mb-1 text-xs text-stone-400">{b.label}</p>
                  <p dir="rtl" className="max-w-prose text-right font-arabic text-stone-800">
                    {b.preview}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goToTarget(props, b.target_type, b.target_id)}
                  className="shrink-0 text-xs uppercase text-rubric-700 hover:underline"
                >
                  Git
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold tracking-wider text-rubric-700 uppercase">
          Notlarım ({notes.length})
        </h3>
        {notes.length === 0 ? (
          <p className="text-sm text-stone-500">Henüz not eklemediniz.</p>
        ) : (
          <ul className="space-y-2">
            {notes.map((n) => (
              <li key={n.id} className="flex items-start justify-between gap-3 border-t border-stone-300 pt-2">
                <div>
                  <p className="mb-1 text-xs text-stone-400">{n.label}</p>
                  <p className="mb-1 text-sm text-stone-700">{n.text}</p>
                  <p dir="rtl" className="max-w-prose text-right font-arabic text-stone-500">
                    {n.preview}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goToTarget(props, n.target_type, n.target_id)}
                  className="shrink-0 text-xs uppercase text-rubric-700 hover:underline"
                >
                  Git
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="mb-2 text-xs font-semibold tracking-wider text-rubric-700 uppercase">
          Son Okunanlar ({recent.length})
        </h3>
        {recent.length === 0 ? (
          <p className="text-sm text-stone-500">Henüz okuma geçmişiniz yok.</p>
        ) : (
          <ul className="space-y-2">
            {recent.map((r) => (
              <li key={r.book_id} className="flex items-center justify-between gap-3 border-t border-stone-300 pt-2">
                <p className="text-sm text-stone-700">{r.title}</p>
                <button
                  type="button"
                  onClick={() => goToRecent(r)}
                  className="shrink-0 text-xs uppercase text-rubric-700 hover:underline"
                >
                  Devam et
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
