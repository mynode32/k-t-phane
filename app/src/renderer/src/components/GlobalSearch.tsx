import { useState } from 'react'
import type { GlobalSearchResults } from '../../../main/db/queries'

interface GlobalSearchProps {
  onGoToAyah: (surah: number, ayah: number) => void
  onGoToHadith: (bookId: string, hadithNumber: number) => void
  onGoToBookSection: (bookId: string, sectionId: number) => void
}

export function GlobalSearch({
  onGoToAyah,
  onGoToHadith,
  onGoToBookSection
}: GlobalSearchProps): React.JSX.Element {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GlobalSearchResults | null>(null)

  function search(): void {
    const q = query.trim()
    if (!q) {
      setResults(null)
      return
    }
    window.api.globalSearch(q).then(setResults)
  }

  const totalCount = results
    ? results.ayahs.length + results.tafsirs.length + results.hadiths.length + results.bookSections.length
    : 0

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
              if (e.key === 'Enter') search()
            }}
            className="flex-1 rounded-sm border border-stone-300 bg-stone-50 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={search}
            className="rounded-sm border border-stone-300 px-4 py-2 text-xs uppercase tracking-wide hover:bg-stone-200"
          >
            Ara
          </button>
        </div>
      </div>

      {results === null ? (
        <p className="text-sm text-stone-500">Aramak için yukarıya bir kelime yazın.</p>
      ) : totalCount === 0 ? (
        <p className="text-sm text-stone-500">Sonuç bulunamadı.</p>
      ) : (
        <div className="space-y-8">
          {results.ayahs.length > 0 ? (
            <section>
              <h3 className="mb-2 text-xs font-semibold tracking-wider text-rubric-700 uppercase">
                Kur&apos;an ({results.ayahs.length})
              </h3>
              <ul className="space-y-2">
                {results.ayahs.map((a) => (
                  <li
                    key={`${a.surah}-${a.ayah}`}
                    className="flex items-center justify-between gap-3 border-t border-stone-300 pt-2"
                  >
                    <p dir="rtl" className="max-w-prose text-right font-arabic text-stone-800">
                      {a.text_uthmani}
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
              <h3 className="mb-2 text-xs font-semibold tracking-wider text-rubric-700 uppercase">
                Tefsir ({results.tafsirs.length})
              </h3>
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
                        {t.text}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onGoToAyah(t.surah, t.ayah)}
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
              <h3 className="mb-2 text-xs font-semibold tracking-wider text-rubric-700 uppercase">
                Hadis ({results.hadiths.length})
              </h3>
              <ul className="space-y-2">
                {results.hadiths.map((h) => (
                  <li
                    key={`${h.book_id}-${h.hadith_number}`}
                    className="flex items-start justify-between gap-3 border-t border-stone-300 pt-2"
                  >
                    <div>
                      <p className="mb-1 text-xs text-stone-400">
                        {h.book_id} — No. {h.hadith_number}
                      </p>
                      <p dir="rtl" className="max-w-prose text-right font-arabic text-stone-800">
                        {h.text_ar}
                      </p>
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
              <h3 className="mb-2 text-xs font-semibold tracking-wider text-rubric-700 uppercase">
                Kitaplar ({results.bookSections.length})
              </h3>
              <ul className="space-y-2">
                {results.bookSections.map((s) => (
                  <li key={s.id} className="flex items-start justify-between gap-3 border-t border-stone-300 pt-2">
                    <div>
                      {s.title ? (
                        <p dir="rtl" className="mb-1 text-right text-sm font-semibold text-stone-600">
                          {s.title}
                        </p>
                      ) : null}
                      <p dir="rtl" className="max-w-prose text-right font-arabic text-stone-800">
                        {s.text}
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
        </div>
      )}
    </div>
  )
}
