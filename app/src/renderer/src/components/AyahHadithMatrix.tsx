import { useEffect, useState } from 'react'
import type { AyahHadithCrossLink, Surah } from '../../../main/db/queries'

interface AyahHadithMatrixProps {
  surahs?: Surah[]
  onGoToAyah?: (surah: number, ayah: number) => void
  onGoToHadith?: (bookId: string, hadithNumber: number) => void
}

const RELATIONSHIP_LABELS: Record<string, { label: string; badgeClass: string }> = {
  tefsir: { label: 'Tefsir & İzah', badgeClass: 'bg-blue-100 text-blue-900 border-blue-300' },
  hukum: { label: 'Ahkâm Hükmü', badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  fazilet: { label: 'Fazilet & Müjde', badgeClass: 'bg-amber-100 text-amber-900 border-amber-300' },
  sebeb: { label: 'Nüzul Sebebi', badgeClass: 'bg-purple-100 text-purple-900 border-purple-300' }
}

export function AyahHadithMatrix({
  surahs = [],
  onGoToAyah,
  onGoToHadith
}: AyahHadithMatrixProps): React.JSX.Element {
  const [links, setLinks] = useState<AyahHadithCrossLink[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [relFilter, setRelFilter] = useState<string>('all')
  const [bookFilter, setBookFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')

  useEffect(() => {
    setLoading(true)
    if (window.api.listAllAyahHadithLinks) {
      window.api
        .listAllAyahHadithLinks()
        .then((data) => {
          setLinks(data || [])
          setLoading(false)
        })
        .catch(() => {
          setLinks([])
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [])

  function getSurahName(num: number): string {
    const s = surahs.find((item) => item.number === num)
    return s ? `${s.number}. ${s.name_tr}` : `${num}. Sûre`
  }

  const filtered = links.filter((link) => {
    if (relFilter !== 'all' && link.relationship_type !== relFilter) return false
    if (bookFilter !== 'all' && link.book_id !== bookFilter) return false
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const matchText = (link.hadith_text_tr && link.hadith_text_tr.toLowerCase().includes(q)) ||
        (link.note_tr && link.note_tr.toLowerCase().includes(q)) ||
        (link.book_title && link.book_title.toLowerCase().includes(q)) ||
        `${link.surah}:${link.ayah}`.includes(q)
      if (!matchText) return false
    }
    return true
  })

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-lg border border-emerald-300/80 bg-linear-to-r from-emerald-50 via-teal-50 to-stone-50 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-emerald-950 flex items-center gap-2">
              <span>Âyet ↔ Hadis Çapraz Referans Matrisi (Çift Yönlü İrtibat)</span>
            </h2>
            <p className="mt-1 text-xs text-emerald-800 leading-relaxed">
              Kur&apos;ân-ı Kerîm âyetleri ile onları tefsir eden, ahkâmını vazeden, faziletini bildiren veya nüzul sebebini
              nakleden sahih hadis-i şerifler arasındaki çift yönlü ilmi irtibat matrisi.
            </p>
          </div>
          <span className="rounded-full bg-emerald-200/80 border border-emerald-300 px-3 py-1 text-xs font-semibold text-emerald-900">
            {filtered.length} Referans
          </span>
        </div>

        {/* Filter Controls */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {/* Relationship filter */}
          <label className="flex items-center gap-1.5 text-xs font-medium text-emerald-950">
            <span>İlişki Türü:</span>
            <select
              value={relFilter}
              onChange={(e) => setRelFilter(e.target.value)}
              className="rounded border border-emerald-300 bg-white px-2.5 py-1 text-xs text-stone-800 shadow-2xs"
            >
              <option value="all">Tüm İlişkiler</option>
              <option value="tefsir">Tefsir &amp; İzah</option>
              <option value="hukum">Ahkâm Hükmü</option>
              <option value="fazilet">Fazilet &amp; Müjde</option>
              <option value="sebeb">Nüzul Sebebi</option>
            </select>
          </label>

          {/* Book filter */}
          <label className="flex items-center gap-1.5 text-xs font-medium text-emerald-950">
            <span>Hadis Kaynağı:</span>
            <select
              value={bookFilter}
              onChange={(e) => setBookFilter(e.target.value)}
              className="rounded border border-emerald-300 bg-white px-2.5 py-1 text-xs text-stone-800 shadow-2xs"
            >
              <option value="all">Tüm Kitaplar</option>
              <option value="bukhari">Sahîh-i Buhârî</option>
              <option value="muslim">Sahîh-i Müslim</option>
              <option value="tirmidhi">Sünen-i Tirmizî</option>
              <option value="abudawud">Sünen-i Ebî Dâvûd</option>
              <option value="nasai">Sünen-i Nesâî</option>
              <option value="ibnmajah">Sünen-i İbn Mâce</option>
            </select>
          </label>

          {/* Search box */}
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Konu, irtibat notu veya âyet ara (örn: Namaz, Oruç, 2:255, Âyetü'l-Kürsî...)"
              className="w-full rounded border border-emerald-300 bg-white px-3 py-1 text-xs text-stone-800 placeholder-stone-400 shadow-2xs"
            />
          </div>

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="rounded bg-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-900 hover:bg-emerald-300"
            >
              Temizle
            </button>
          )}
        </div>
      </div>

      {/* Loading & Empty states */}
      {loading ? (
        <div className="p-8 text-center text-sm text-stone-500">Çapraz bağlantılar yükleniyor…</div>
      ) : filtered.length === 0 ? (
        <div className="rounded border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          Arama kriterine uygun âyet-hadis bağlantısı bulunamadı.
        </div>
      ) : (
        /* Cross Reference Comparative Cards */
        <div className="space-y-4">
          {filtered.map((link) => {
            const relMeta = (link.relationship_type && RELATIONSHIP_LABELS[link.relationship_type]) || {
              label: link.relationship_type || 'Tefsir',
              badgeClass: 'bg-stone-100 text-stone-800 border-stone-300'
            }

            return (
              <div
                key={link.id}
                className="rounded-lg border border-emerald-200 bg-white p-5 shadow-xs transition hover:border-emerald-400 hover:shadow-md"
              >
                {/* Top relationship badge */}
                <div className="flex items-center justify-between border-b border-stone-100 pb-2 mb-3">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${relMeta.badgeClass}`}
                  >
                    {relMeta.label}
                  </span>

                  <div className="flex items-center gap-2">
                    {onGoToAyah && (
                      <button
                        type="button"
                        onClick={() => onGoToAyah(link.surah, link.ayah)}
                        className="inline-flex items-center gap-1 rounded bg-stone-100 hover:bg-stone-200 px-2.5 py-1 text-xs font-medium text-stone-700 transition"
                      >
                        <span>Âyeti Oku ({link.surah}:{link.ayah})</span>
                      </button>
                    )}
                    {onGoToHadith && (
                      <button
                        type="button"
                        onClick={() => onGoToHadith(link.book_id, link.hadith_number)}
                        className="inline-flex items-center gap-1 rounded bg-emerald-700 hover:bg-emerald-800 px-2.5 py-1 text-xs font-medium text-white shadow-2xs transition"
                      >
                        <span>Hadise Git</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {/* Left Side: Âyet */}
                  <div className="rounded-md border border-stone-200 bg-mushaf-50/60 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-xs text-stone-900">
                        {getSurahName(link.surah)} — {link.ayah}. Âyet
                      </span>
                      <span className="text-[11px] text-stone-500">Kur&apos;ân-ı Kerîm</span>
                    </div>

                    {link.ayah_text_uthmani ? (
                      <p
                        dir="rtl"
                        lang="ar"
                        className="my-2 font-arabic text-base text-right leading-relaxed font-bold text-stone-900"
                      >
                        {link.ayah_text_uthmani}
                      </p>
                    ) : null}
                  </div>

                  {/* Right Side: Hadith */}
                  <div className="rounded-md border border-emerald-200/80 bg-emerald-50/40 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-xs text-emerald-950">
                        {link.book_title || link.book_id} — Hadis No. {link.hadith_number}
                      </span>
                      <span className="text-[11px] text-emerald-700 font-medium">Sahih Rivayet</span>
                    </div>

                    {link.hadith_text_tr ? (
                      <p className="my-2 text-xs leading-relaxed text-stone-800 italic">
                        &ldquo;{link.hadith_text_tr}&rdquo;
                      </p>
                    ) : null}

                    {link.note_tr ? (
                      <div className="mt-2.5 rounded bg-white p-2.5 border border-emerald-200/80 text-[11px] text-stone-700">
                        <strong className="text-emerald-900">İlim &amp; İrtibat Notu: </strong>
                        <span>{link.note_tr}</span>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
