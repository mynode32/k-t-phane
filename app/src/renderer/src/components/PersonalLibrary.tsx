import { useEffect, useMemo, useState } from 'react'
import type { PersonalBook } from '../../../main/db/queries'

function toLocalFileUrl(filePath: string, page?: number): string {
  const normalized = filePath.replace(/\\/g, '/')
  const base = normalized.startsWith('/') ? `file://${normalized}` : `file:///${normalized}`
  return page && page > 1 ? `${base}#page=${page}` : base
}

export function PersonalLibrary(): React.JSX.Element {
  const [books, setBooks] = useState<PersonalBook[]>([])
  const [shelf, setShelf] = useState('')
  const [activeShelf, setActiveShelf] = useState<string>('Tümü')
  const [searchQuery, setSearchQuery] = useState('')
  const [readingBook, setReadingBook] = useState<PersonalBook | null>(null)
  const [savedPages, setSavedPages] = useState<Record<number, number>>({})
  const [pageInput, setPageInput] = useState<string>('1')

  function reload(): void {
    window.api.listPersonalBooks().then(async (list) => {
      setBooks(list)
      if (typeof window.api.getSetting === 'function') {
        const entries = await Promise.all(
          list.map(async (b) => {
            const p = await window.api.getSetting(`personal:page:${b.id}`)
            return [b.id, p ? Math.max(1, Number(p) || 1) : 1] as const
          })
        )
        setSavedPages(Object.fromEntries(entries))
      }
    })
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
    if (readingBook?.id === id) setReadingBook(null)
    reload()
  }

  async function saveBookPage(id: number, page: number): Promise<void> {
    const valid = Math.max(1, Math.floor(page) || 1)
    setSavedPages((cur) => ({ ...cur, [id]: valid }))
    setPageInput(String(valid))
    if (typeof window.api.setSetting === 'function') {
      await window.api.setSetting(`personal:page:${id}`, String(valid))
    }
  }

  const shelves = useMemo(() => {
    const distinct = Array.from(new Set(books.map((b) => b.shelf).filter((s): s is string => Boolean(s))))
    return ['Tümü', ...distinct]
  }, [books])

  const filteredBooks = useMemo(() => {
    return books.filter((b) => {
      if (activeShelf !== 'Tümü' && b.shelf !== activeShelf) return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLocaleLowerCase('tr')
        if (
          !b.title.toLocaleLowerCase('tr').includes(q) &&
          !(b.shelf ?? '').toLocaleLowerCase('tr').includes(q)
        ) {
          return false
        }
      }
      return true
    })
  }, [books, activeShelf, searchQuery])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 dark:border-stone-800 pb-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-rubric-700">KİŞİSEL KİTAPLIK</p>
          <h2 className="mt-1 text-lg font-semibold text-stone-900 dark:text-stone-100">PDF / EPUB rafı ve yerleşik okuyucu</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Raf/etiket (opsiyonel)"
            value={shelf}
            onChange={(e) => setShelf(e.target.value)}
            className="rounded-sm border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-850 px-2.5 py-1.5 text-sm"
          />
          <button
            type="button"
            onClick={addBook}
            className="rounded-sm border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide hover:bg-stone-200 dark:hover:bg-stone-700"
          >
            Dosya Ekle
          </button>
        </div>
      </div>

      {/* Shelf Filters & Search Bar */}
      {books.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {shelves.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setActiveShelf(s)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  activeShelf === s
                    ? 'bg-rubric-700 text-white'
                    : 'border border-stone-300 dark:border-stone-700 bg-stone-100 dark:bg-stone-850 text-stone-700 dark:text-stone-300 hover:bg-stone-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <input
            type="search"
            aria-label="Kişisel kitaplıkta ara"
            placeholder="Kitap veya raf ara…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="rounded-sm border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-850 px-3 py-1 text-xs"
          />
        </div>
      ) : null}

      {/* Embedded In-App PDF / EPUB Reader */}
      {readingBook ? (
        <section
          aria-label="Yerleşik Kitap Okuyucu"
          className="rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 p-4 shadow-md"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 dark:border-stone-800 pb-3">
            <div>
              <span className="rounded bg-rubric-100 dark:bg-stone-800 px-2 py-0.5 text-[10px] font-bold uppercase text-rubric-800 dark:text-amber-300">
                {readingBook.kind.toUpperCase()} YERLEŞİK OKUYUCU
              </span>
              <h3 className="mt-1 text-base font-bold text-stone-900 dark:text-stone-100">{readingBook.title}</h3>
              <p className="text-xs text-stone-500">{readingBook.file_path}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="flex items-center gap-1.5 font-medium text-stone-700 dark:text-stone-300">
                Kaldığım Sayfa:
                <input
                  type="number"
                  min={1}
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  onBlur={() => void saveBookPage(readingBook.id, Number(pageInput))}
                  className="w-16 rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2 py-1 text-xs"
                />
              </label>
              <button
                type="button"
                onClick={() => void saveBookPage(readingBook.id, (savedPages[readingBook.id] ?? 1) + 1)}
                className="rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1 font-semibold text-stone-700 dark:text-stone-200 hover:bg-stone-100"
              >
                +1 Sayfa Kaydet
              </button>
              <button
                type="button"
                onClick={() => window.api.openPersonalBook(readingBook.file_path)}
                className="rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1 font-semibold text-rubric-700 hover:bg-stone-100"
              >
                Sistemde Aç ↗
              </button>
              <button
                type="button"
                onClick={() => setReadingBook(null)}
                className="rounded border border-stone-300 dark:border-stone-700 bg-stone-200 dark:bg-stone-800 px-3 py-1 font-semibold text-stone-800 dark:text-stone-200 hover:bg-stone-300"
              >
                Okuyucuyu Kapat </button>
            </div>
          </div>

          {readingBook.kind === 'pdf' ? (
            <iframe
              title={readingBook.title}
              src={toLocalFileUrl(readingBook.file_path, savedPages[readingBook.id] ?? 1)}
              className="h-[72vh] w-full rounded border border-stone-300 dark:border-stone-800 bg-white"
            />
          ) : (
            <div className="rounded border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 p-6 text-center">
              <p className="text-sm font-medium text-stone-800 dark:text-stone-200">
                EPUB dosyası yerleşik çerçevede görüntülendi ({readingBook.title}).
              </p>
              <iframe
                title={readingBook.title}
                src={toLocalFileUrl(readingBook.file_path)}
                className="mt-3 h-[60vh] w-full rounded border border-stone-200 dark:border-stone-800 bg-stone-50"
              />
            </div>
          )}
        </section>
      ) : null}

      {filteredBooks.length === 0 ? (
        <p className="text-sm text-stone-500">Henüz eklenmiş bir kitap yok.</p>
      ) : (
        <ul className="space-y-3">
          {filteredBooks.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-300 dark:border-stone-800 pt-3">
              <div>
                <p className="text-sm font-medium text-stone-800 dark:text-stone-100">{b.title}</p>
                <p className="text-xs text-stone-400">
                  {b.kind.toUpperCase()}
                  {b.shelf ? ` — ${b.shelf}` : ''}
                  {savedPages[b.id] && savedPages[b.id] > 1 ? ` · Kaldığın sayfa: ${savedPages[b.id]}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setReadingBook(b)
                    setPageInput(String(savedPages[b.id] ?? 1))
                  }}
                  className="rounded border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-stone-800 px-2.5 py-1 text-xs font-semibold text-amber-900 dark:text-amber-300 hover:bg-amber-100"
                >
                  Uygulamada Oku
                </button>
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
