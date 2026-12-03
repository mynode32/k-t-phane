import { useEffect, useRef, useState } from 'react'
import type { GlobalSearchResults, GlobalSearchTotals } from '../../../main/db/queries'
import { Highlighted } from './Highlighted'
import { stripEditionArtifacts } from '../editionText'

interface GlobalSearchProps {
  initialQuery?: string
  onGoToAyah: (surah: number, ayah: number) => void
  onGoToTafsir?: (surah: number, ayah: number, sourceId: string, term: string) => void
  onGoToHadith: (bookId: string, hadithNumber: number) => void
  onGoToBookSection: (bookId: string, sectionId: number) => void
}

const PAGE_SIZE = 25
const DEBOUNCE_MS = 300

function totalShown(results: GlobalSearchResults): number {
  return (
    results.ayahs.length +
    results.tafsirs.length +
    results.hadiths.length +
    results.bookSections.length +
    (results.personalBooks?.length ?? 0)
  )
}

export function GlobalSearch({
  initialQuery,
  onGoToAyah,
  onGoToTafsir,
  onGoToHadith,
  onGoToBookSection
}: GlobalSearchProps): React.JSX.Element {
  const [query, setQuery] = useState('')
  const [activeQuery, setActiveQuery] = useState('')
  const [results, setResults] = useState<GlobalSearchResults | null>(null)
  const [loading, setLoading] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [limit, setLimit] = useState(PAGE_SIZE)
  const requestSeq = useRef(0)

  function runSearch(term: string, nextLimit: number = PAGE_SIZE): void {
    const q = term.trim()
    if (!q) {
      setResults(null)
      setSearchError(null)
      setActiveQuery('')
      return
    }
    const seq = ++requestSeq.current
    setActiveQuery(q)
    setLimit(nextLimit)
    setSearchError(null)
    setLoading(true)
    window.api
      .globalSearch(q, nextLimit)
      .then((r) => {
        if (seq === requestSeq.current) setResults(r)
      })
      .catch((err: unknown) => {
        if (seq === requestSeq.current) {
          setResults(null)
          setSearchError(err instanceof Error ? err.message : String(err))
        }
      })
      .finally(() => {
        if (seq === requestSeq.current) setLoading(false)
      })
  }

  useEffect(() => {
    if (!initialQuery) return
    setQuery(initialQuery)
    runSearch(initialQuery)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery])

  // Yazarken gecikmeli arama: her tuş vuruşunda veritabanını dövmez.
  useEffect(() => {
    const term = query.trim()
    if (!term || term === activeQuery) return
    const timer = setTimeout(() => runSearch(term), DEBOUNCE_MS)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, activeQuery])

  const totals: GlobalSearchTotals | null = results
    ? (results.totals ?? {
        ayahs: results.ayahs.length,
        tafsirs: results.tafsirs.length,
        hadiths: results.hadiths.length,
        bookSections: results.bookSections.length,
        personalBooks: results.personalBooks?.length ?? 0
      })
    : null

  const totalCount = totals
    ? totals.ayahs +
      totals.tafsirs +
      totals.hadiths +
      totals.bookSections +
      (totals.personalBooks ?? 0)
    : 0

  const hasMore = Boolean(
    results &&
      totals &&
      (totals.ayahs > results.ayahs.length ||
        totals.tafsirs > results.tafsirs.length ||
        totals.hadiths > results.hadiths.length ||
        totals.bookSections > results.bookSections.length ||
        (totals.personalBooks ?? 0) > (results.personalBooks?.length ?? 0))
  )

  function sectionHeading(label: string, shown: number, total: number): React.JSX.Element {
    return (
      <h3 className="mb-2 text-xs font-semibold tracking-wider text-rubric-700 uppercase">
        {label} ({total})
        {total > shown ? (
          <span className="ml-2 font-normal normal-case text-stone-400">ilk {shown} gösteriliyor</span>
        ) : null}
      </h3>
    )
  }

  return (
    <div>
      <div className="mb-6 border-b border-stone-300 pb-4">
        <p className="text-xs tracking-wider text-stone-400">GENEL ARAMA</p>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            placeholder="Kütüphanede ara…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') runSearch(query)
            }}
            className="flex-1 rounded-sm border border-stone-300 bg-stone-50 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => runSearch(query)}
            className="rounded-sm border border-stone-300 px-4 py-2 text-xs uppercase tracking-wide hover:bg-stone-200"
          >
            Ara
          </button>
        </div>
        <p className="mt-1 text-[10px] text-stone-400">
          Yazarken kendiliğinden arar; sonuçlar bulundukları esere göre gruplanır.
        </p>
      </div>

      {loading ? <p className="mb-3 text-sm text-stone-400">Aranıyor…</p> : null}
      {searchError ? (
        <p role="alert" className="mb-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
          Arama yapılamadı: {searchError}
        </p>
      ) : null}

      {results === null ? (
        <p className="text-sm text-stone-500">Aramak için yukarıya bir kelime yazın.</p>
      ) : totalCount === 0 ? (
        <p className="text-sm text-stone-500">Sonuç bulunamadı.</p>
      ) : (
        <div className="space-y-8">
          {results.ayahs.length > 0 ? (
            <section>
              {sectionHeading("Kur'an", results.ayahs.length, totals?.ayahs ?? results.ayahs.length)}
              <ul className="space-y-2">
                {results.ayahs.map((a) => (
                  <li
                    key={`${a.surah}-${a.ayah}`}
                    className="flex items-center justify-between gap-3 border-t border-stone-300 pt-2"
                  >
                    <p dir="rtl" className="max-w-prose text-right font-arabic text-stone-800">
                      <Highlighted text={a.text_uthmani} query={activeQuery} />
                    </p>
                    <button
                      type="button"
                      onClick={() => onGoToAyah(a.surah, a.ayah)}
                      className="shrink-0 text-xs uppercase text-rubric-700 hover:underline"
                    >
                      {a.surah}:{a.ayah} — Git
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {results.tafsirs.length > 0 ? (
            <section>
              {sectionHeading('Tefsir', results.tafsirs.length, totals?.tafsirs ?? results.tafsirs.length)}
              <ul className="space-y-2">
                {results.tafsirs.map((t) => (
                  <li
                    key={`${t.source_id}-${t.surah}-${t.ayah}`}
                    className="flex items-start justify-between gap-3 border-t border-stone-300 pt-2"
                  >
                    <div>
                      <p className="mb-1 text-xs text-stone-400">
                        {t.source_title} — {t.surah}:{t.ayah}
                      </p>
                      <p dir="rtl" className="max-w-prose text-right font-arabic text-stone-800">
                        <Highlighted text={stripEditionArtifacts(t.text)} query={activeQuery} />
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onGoToTafsir ? onGoToTafsir(t.surah, t.ayah, t.source_id, activeQuery) : onGoToAyah(t.surah, t.ayah)
                      }
                      className="shrink-0 text-xs uppercase text-rubric-700 hover:underline"
                    >
                      Git
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {results.hadiths.length > 0 ? (
            <section>
              {sectionHeading('Hadis', results.hadiths.length, totals?.hadiths ?? results.hadiths.length)}
              <ul className="space-y-2">
                {results.hadiths.map((h) => (
                  <li
                    key={`${h.book_id}:${h.hadith_number}`}
                    className="flex items-start justify-between gap-3 border-t border-stone-300 pt-2"
                  >
                    <div>
                      <p className="mb-1 text-xs text-stone-400">
                        {h.book_title ?? h.book_id} - No. {h.hadith_number}
                        {h.section_name ? ` | ${h.section_name}` : ''}
                      </p>
                      <p dir="rtl" className="max-w-prose text-right font-arabic text-stone-800">
                        <Highlighted text={h.text_ar} query={activeQuery} />
                      </p>
                      {h.text_tr ? (
                        <p className="mt-2 max-w-prose whitespace-pre-line text-sm leading-6 text-stone-700">
                          <Highlighted text={h.text_tr} query={activeQuery} />
                        </p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => onGoToHadith(h.book_id, h.hadith_number)}
                      className="shrink-0 text-xs uppercase text-rubric-700 hover:underline"
                    >
                      Git
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {results.bookSections.length > 0 ? (
            <section>
              {sectionHeading(
                'Kitaplar',
                results.bookSections.length,
                totals?.bookSections ?? results.bookSections.length
              )}
              <ul className="space-y-2">
                {results.bookSections.map((s) => (
                  <li key={s.id} className="flex items-start justify-between gap-3 border-t border-stone-300 pt-2">
                    <div>
                      {s.title ? (
                        <p dir="rtl" className="mb-1 text-right text-sm font-semibold text-stone-600">
                          <Highlighted text={s.title} query={activeQuery} />
                        </p>
                      ) : null}
                      <p dir="rtl" className="max-w-prose text-right font-arabic text-stone-800">
                        <Highlighted text={s.text} query={activeQuery} />
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onGoToBookSection(s.book_id, s.id)}
                      className="shrink-0 text-xs uppercase text-rubric-700 hover:underline"
                    >
                      Git
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {results.personalBooks && results.personalBooks.length > 0 ? (
            <section>
              {sectionHeading(
                'Kişisel Kitaplık (PDF & EPUB)',
                results.personalBooks.length,
                totals?.personalBooks ?? results.personalBooks.length
              )}
              <ul className="space-y-2">
                {results.personalBooks.map((b) => (
                  <li key={b.id} className="flex items-start justify-between gap-3 border-t border-stone-300 pt-2">
                    <div>
                      <p className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                        <span>{b.kind === 'pdf' ? '' : ''}</span>
                        <Highlighted text={b.title} query={activeQuery} />
                        {b.shelf ? (
                          <span className="rounded bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 text-[10px] px-1.5 py-0.5 font-semibold">
                            {b.shelf}
                          </span>
                        ) : null}
                      </p>
                      <p className="text-xs text-stone-400 truncate max-w-lg mt-0.5">{b.file_path}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.api.openPersonalBook(b.file_path)}
                      className="shrink-0 text-xs font-semibold uppercase text-rubric-700 hover:underline cursor-pointer"
                    >
                      Aç ↗
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {hasMore ? (
            <div className="border-t border-stone-300 pt-4 text-center">
              <button
                type="button"
                onClick={() => runSearch(activeQuery, limit + PAGE_SIZE)}
                disabled={loading}
                className="rounded-sm border border-stone-300 px-4 py-2 text-xs uppercase tracking-wide hover:bg-stone-200 disabled:opacity-50"
              >
                Daha fazla göster ({totalCount - totalShown(results)} sonuç daha)
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}
