import { useEffect, useState } from 'react'
import type { PersonalBook } from '../../../main/db/queries'

export function PersonalLibrary(): React.JSX.Element {
  const [books, setBooks] = useState<PersonalBook[]>([])
  const [shelf, setShelf] = useState('')

  function reload(): void {
    window.api.listPersonalBooks().then(setBooks)
  }

  useEffect(() => {
    reload()
  }, [])

  async function addBook(): Promise<void> {
    const added = await window.api.pickAndAddPersonalBook(shelf.trim() || null)
    if (added) reload()
  }

  async function removeBook(id: number): Promise<void> {
    await window.api.removePersonalBook(id)
    reload()
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-4">
        <div>
          <p className="text-xs tracking-wider text-stone-400">KİŞİSEL KİTAPLIK</p>
          <h2 className="mt-1 text-lg text-stone-900">PDF / EPUB rafı</h2>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Raf/etiket (opsiyonel)"
            value={shelf}
            onChange={(e) => setShelf(e.target.value)}
            className="rounded-sm border border-stone-300 bg-stone-50 px-2 py-1 text-sm"
          />
          <button
            type="button"
            onClick={addBook}
            className="rounded-sm border border-stone-300 px-3 py-1 text-xs uppercase tracking-wide hover:bg-stone-200"
          >
            Dosya Ekle
          </button>
        </div>
      </div>

      {books.length === 0 ? (
        <p className="text-sm text-stone-500">Henüz eklenmiş bir kitap yok.</p>
      ) : (
        <ul className="space-y-3">
          {books.map((b) => (
            <li key={b.id} className="flex items-center justify-between border-t border-stone-300 pt-3">
              <div>
                <p className="text-sm text-stone-800">{b.title}</p>
                <p className="text-xs text-stone-400">
                  {b.kind.toUpperCase()}
                  {b.shelf ? ` — ${b.shelf}` : ''}
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => window.api.openPersonalBook(b.file_path)}
                  className="text-xs uppercase text-rubric-700 hover:underline"
                >
                  Aç
                </button>
                <button
                  type="button"
                  onClick={() => removeBook(b.id)}
                  className="text-xs uppercase text-stone-400 hover:text-stone-700"
                >
                  Kaldır
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
