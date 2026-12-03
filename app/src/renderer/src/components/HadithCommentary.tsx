import { useState } from 'react'
import type { FullArabicCommentary } from '../../../main/db/fullArabicCommentary'
import type { HadeethEncRecord } from '../../../main/db/hadeethEnc'

interface HadithCommentaryProps {
  bookId: string
  hadithNumber: number
}

export function HadithCommentary({ bookId, hadithNumber }: HadithCommentaryProps): React.JSX.Element {
  const [commentaries, setCommentaries] = useState<HadeethEncRecord[] | null>(null)
  const [fullArabic, setFullArabic] = useState<FullArabicCommentary | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState(false)

  function loadCommentaries(): void {
    if (loaded || loading) return
    setLoading(true)
    setLoadError(false)
    void Promise.all([
      window.api.getFullArabicCommentary(bookId, hadithNumber),
      window.api.getHadeethEncRecords(bookId, hadithNumber)
    ])
      .then(([full, brief]) => {
        setFullArabic(full)
        setCommentaries(brief)
        setLoaded(true)
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false))
  }

  return (
    <details onToggle={(event) => { if (event.currentTarget.open) loadCommentaries() }} className="reader-commentary mt-7 overflow-hidden rounded-xl border border-gold-600/40 bg-white shadow-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition hover:bg-amber-50/60 sm:px-6">
        <span>
          <span className="block text-[11px] font-semibold uppercase tracking-[.16em] text-rubric-700">İsteğe bağlı okuma</span>
          <span className="mt-1 block text-lg font-semibold text-stone-900">Şerh ve açıklamalar</span>
          <span className="mt-1 block text-xs text-stone-500">Kaynaklı metinleri uygulama içinde oku</span>
        </span>
        <span aria-hidden="true" className="reader-commentary__chevron flex size-9 shrink-0 items-center justify-center rounded-full border border-gold-600/40 text-rubric-700">⌄</span>
      </summary>
      <div className="border-t border-gold-600/20 px-5 py-5 sm:px-6">
        {loading ? <p className="rounded-lg bg-stone-50 px-4 py-3 text-sm text-stone-600">Şerh arşivi açılıyor…</p> : null}
        {loadError ? <p className="rounded-lg bg-stone-50 px-4 py-3 text-sm text-stone-600">Arşiv okunamadı. Paneli kapatıp yeniden açabilirsin.</p> : null}
        {loaded && !fullArabic && commentaries?.length === 0 ? (
          <p className="rounded-lg border border-stone-200 bg-stone-50 px-4 py-4 text-sm leading-7 text-stone-600">
            Bu hadis için birebir eşleşmiş bir şerh kaydı arşivde bulunamadı.
          </p>
        ) : null}
        {fullArabic ? (
          <article className="mb-5 rounded-lg border border-gold-600/30 bg-amber-50/40 p-4 sm:p-6">
            <div className="border-b border-gold-600/20 pb-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-rubric-700">Arapça tafsîl · Tam kaynak kaydı</p>
              <h3 className="mt-1 text-base font-semibold text-stone-900">Hadis üzerine ayrıntılı açıklama</h3>
            </div>
            <p dir="rtl" lang="ar" className="reader-commentary__long mx-auto mt-5 max-w-3xl whitespace-pre-line font-arabic text-lg leading-[2.2] text-stone-800">
              {fullArabic.text_ar}
            </p>
            <p className="mt-5 border-t border-gold-600/20 pt-3 text-[11px] leading-5 text-stone-500">
              Kaynak: Open-Hadith-Data, hadise ait Arapça tafsîl kaydı {fullArabic.source_hadith_number}. Hadis metniyle birebir eşleştirildi; kaynak baskısının numarası farklı olabilir. Veritabanı ODbL 1.0, içerik DBCL 1.0.
            </p>
            <p className="mt-2 text-xs leading-5 text-stone-600">Bu Arapça kaydın doğrulanmış Türkçe tam tercümesi arşivde bulunmuyor.</p>
          </article>
        ) : null}
        {commentaries?.map((item) => (
          <article key={item.id} className="mb-4 rounded-lg border border-gold-600/30 bg-amber-50/40 p-4 last:mb-0 sm:p-6">
            <div className="border-b border-gold-600/20 pb-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-rubric-700">HadeethEnc · Kısa açıklama {item.id}</p>
              {item.title_tr ? <h3 className="mt-2 text-base font-semibold leading-7 text-stone-900">{item.title_tr}</h3> : null}
            </div>
            <section className="reader-commentary__text mt-5 rounded-lg border border-stone-200 bg-white/70 px-4 py-5 sm:px-6">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-rubric-700">Türkçe kısa açıklama</h4>
              <p className="mt-3 whitespace-pre-line text-[15px] leading-8 text-stone-800">{item.explanation_tr || 'Türkçe açıklama bu kayıtta yok.'}</p>
            </section>
            <section dir="rtl" lang="ar" className="reader-commentary__text mt-4 rounded-lg border border-stone-200 bg-white/70 px-4 py-5 text-right sm:px-6">
              <h4 className="text-[11px] font-semibold tracking-wider text-rubric-700">الشرح الموجز</h4>
              <p className="mt-3 whitespace-pre-line font-arabic text-lg leading-[2.2] text-stone-800">{item.explanation_ar || 'لا يتوفر شرح عربي لهذا السجل.'}</p>
            </section>
            {(item.references_ar || item.references_tr) ? (
              <details className="mt-4 text-xs leading-6 text-stone-600">
                <summary className="cursor-pointer font-medium text-rubric-700">Bu açıklamanın kaynak bilgisi</summary>
                {item.references_tr ? <p className="mt-2 whitespace-pre-line">{item.references_tr}</p> : null}
                {item.references_ar ? <p dir="rtl" lang="ar" className="mt-2 whitespace-pre-line font-arabic text-right">{item.references_ar}</p> : null}
              </details>
            ) : null}
            <p className="mt-4 border-t border-gold-600/20 pt-3 text-[11px] leading-5 text-stone-500">
              Kaynak: HadeethEnc.com · Kayıt {item.id} · Arapça sürüm 1.7.0 · Türkçe sürüm 1.71.0
            </p>
          </article>
        ))}
      </div>
    </details>
  )
}
