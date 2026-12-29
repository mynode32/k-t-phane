import { useEffect, useState } from 'react'
import type { BookmarkWithLabel, HatimJuz, Highlight, NoteWithLabel, RecentlyRead } from '../../../main/db/queries'

interface FavoritesProps {
  onGoToAyah: (surah: number, ayah: number) => void
  onGoToHadith: (bookId: string, hadithNumber: number) => void
  onGoToBookSection: (bookId: string, sectionId: number) => void
}

type TabType = 'all' | 'ayah_notes' | 'hadith_notes' | 'book_notes' | 'highlights' | 'bookmarks' | 'hatim' | 'recent'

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
  const [highlights, setHighlights] = useState<Highlight[]>([])
  const [hatimList, setHatimList] = useState<HatimJuz[]>([])
  const [recent, setRecent] = useState<RecentlyRead[]>([])
  const [activeTab, setActiveTab] = useState<TabType>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null)

  function reload(): void {
    if (typeof window.api?.listBookmarks === 'function') {
      window.api.listBookmarks().then(setBookmarks)
    }
    if (typeof window.api?.listAllNotes === 'function') {
      window.api.listAllNotes().then(setNotes)
    }
    if (typeof window.api?.listRecentlyRead === 'function') {
      window.api.listRecentlyRead().then(setRecent)
    }
    if (typeof window.api?.listHighlights === 'function') {
      window.api.listHighlights().then(setHighlights)
    }
    if (typeof window.api?.getHatimTracker === 'function') {
      window.api.getHatimTracker().then(setHatimList)
    }
  }

  useEffect(reload, [])

  function goToRecent(r: RecentlyRead): void {
    if (r.book_id === 'quran') {
      try {
        const parsed = JSON.parse(r.position) as { surah?: number; ayah?: number }
        if (typeof parsed.surah === 'number' && typeof parsed.ayah === 'number') {
          props.onGoToAyah(parsed.surah, parsed.ayah)
          return
        }
      } catch {
        // fallback below
      }
      props.onGoToAyah(1, 1)
    } else {
      props.onGoToBookSection(r.book_id, Number(r.position) || 1)
    }
  }

  function handleToggleJuz(juzNo: number, currentState: boolean): void {
    if (typeof window.api?.setHatimJuz !== 'function') return
    window.api.setHatimJuz(juzNo, !currentState).then(() => {
      if (typeof window.api?.getHatimTracker === 'function') {
        window.api.getHatimTracker().then(setHatimList)
      }
    })
  }

  function handleDeleteHighlight(id: number): void {
    if (typeof window.api?.removeHighlight !== 'function') return
    window.api.removeHighlight(id).then(() => {
      setHighlights((cur) => cur.filter((h) => h.id !== id))
    })
  }

  function handleDeleteNote(id: number): void {
    if (typeof window.api?.deleteNote !== 'function') return
    if (!window.confirm('Bu notu silmek istediğinize emin misiniz?')) return
    window.api.deleteNote(id).then(() => {
      setNotes((cur) => cur.filter((n) => n.id !== id))
    })
  }

  function handleDeleteBookmark(targetType: string, targetId: string): void {
    if (typeof window.api?.removeBookmark !== 'function') return
    window.api.removeBookmark(targetType, targetId).then(() => {
      setBookmarks((cur) => cur.filter((b) => !(b.target_type === targetType && b.target_id === targetId)))
    })
  }

  async function copyText(text: string, label: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text)
      setCopyFeedback(`${label} panoya kopyalandı`)
      setTimeout(() => setCopyFeedback(null), 2500)
    } catch {
      // ignore
    }
  }

  function generateMarkdownReport(): string {
    const now = new Date().toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' })
    let md = `# İslami Kütüphanem — Kişisel İlim Notları & Çalışma Dosyası\n`
    md += `*Oluşturulma Tarihi:* ${now}\n\n`
    md += `Bu dosya İslami Kütüphane programında aldığınız kişisel notlar, alıntılar ve yer imlerinden derlenmiştir.\n\n---\n\n`

    const ayahNotes = notes.filter((n) => n.target_type === 'ayah')
    if (ayahNotes.length > 0) {
      md += `## 1. Kur'an-ı Kerim Âyet Notları (${ayahNotes.length})\n\n`
      ayahNotes.forEach((n, idx) => {
        md += `### ${idx + 1}. ${n.label}\n`
        if (n.preview) md += `> ${n.preview}\n\n`
        md += `**Notum:** ${n.text}\n`
        md += `*Tarih:* ${new Date(n.created_at).toLocaleDateString('tr-TR')}\n\n`
      })
      md += `---\n\n`
    }

    const hadithNotes = notes.filter((n) => n.target_type === 'hadith')
    if (hadithNotes.length > 0) {
      md += `## 2. Hadis-i Şerif Notları (${hadithNotes.length})\n\n`
      hadithNotes.forEach((n, idx) => {
        md += `### ${idx + 1}. ${n.label}\n`
        if (n.preview) md += `> ${n.preview}\n\n`
        md += `**Notum:** ${n.text}\n`
        md += `*Tarih:* ${new Date(n.created_at).toLocaleDateString('tr-TR')}\n\n`
      })
      md += `---\n\n`
    }

    const bookNotes = notes.filter((n) => n.target_type === 'book_section')
    if (bookNotes.length > 0) {
      md += `## 3. İslami İlimler & Klasik Eser Notları (${bookNotes.length})\n\n`
      bookNotes.forEach((n, idx) => {
        md += `### ${idx + 1}. ${n.label}\n`
        if (n.preview) md += `> ${n.preview}\n\n`
        md += `**Notum:** ${n.text}\n`
        md += `*Tarih:* ${new Date(n.created_at).toLocaleDateString('tr-TR')}\n\n`
      })
      md += `---\n\n`
    }

    if (highlights.length > 0) {
      md += `## 4. Fosforlu Kalemle Vurgulanan Cümleler (${highlights.length})\n\n`
      highlights.forEach((h, idx) => {
        md += `* ${idx + 1}. [${h.target_type === 'ayah' ? `Âyet ${h.target_id}` : h.target_type === 'hadith' ? `Hadis ${h.target_id}` : h.target_id}] `
        if (h.text_snippet) md += `«${h.text_snippet}» `
        md += `(${new Date(h.created_at).toLocaleDateString('tr-TR')})\n`
      })
      md += `\n---\n\n`
    }

    if (bookmarks.length > 0) {
      md += `## ⭐ 5. Yer İmleri (${bookmarks.length})\n\n`
      bookmarks.forEach((b, idx) => {
        md += `* ${idx + 1}. **${b.label}**`
        if (b.preview) md += ` — ${b.preview.replace(/\n+/g, ' ')}`
        md += `\n`
      })
    }

    return md
  }

  function downloadMarkdown(): void {
    const md = generateMarkdownReport()
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ilim_notlarim_${new Date().toISOString().slice(0, 10)}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    setCopyFeedback('Markdown dosyası (.md) indirildi')
    setTimeout(() => setCopyFeedback(null), 3000)
  }

  function copyAllNotesReport(): void {
    const md = generateMarkdownReport()
    void copyText(md, 'Tüm ilim notları raporu')
  }

  function handlePrint(): void {
    window.print()
  }

  // Filtering
  const q = searchQuery.trim().toLocaleLowerCase('tr-TR')

  const filteredNotes = notes.filter((n) => {
    if (activeTab === 'ayah_notes' && n.target_type !== 'ayah') return false
    if (activeTab === 'hadith_notes' && n.target_type !== 'hadith') return false
    if (activeTab === 'book_notes' && n.target_type !== 'book_section') return false
    if (!q) return true
    return (
      n.text.toLocaleLowerCase('tr-TR').includes(q) ||
      n.label.toLocaleLowerCase('tr-TR').includes(q) ||
      (n.preview && n.preview.toLocaleLowerCase('tr-TR').includes(q))
    )
  })

  const filteredBookmarks = bookmarks.filter((b) => {
    if (!q) return true
    return (
      b.label.toLocaleLowerCase('tr-TR').includes(q) ||
      (b.preview && b.preview.toLocaleLowerCase('tr-TR').includes(q))
    )
  })

  const filteredHighlights = highlights.filter((h) => {
    if (!q) return true
    return (
      h.target_id.toLocaleLowerCase('tr-TR').includes(q) ||
      (h.text_snippet && h.text_snippet.toLocaleLowerCase('tr-TR').includes(q))
    )
  })

  const completedJuzCount = hatimList.filter((j) => j.is_completed).length
  const hatimPercent = Math.round((completedJuzCount / 30) * 100)

  return (
    <div className="study-desk-container space-y-6 max-w-6xl mx-auto pb-12">
      {/* Toast Notification */}
      {copyFeedback && (
        <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 rounded-xl bg-emerald-800 text-white px-4 py-2.5 text-xs font-semibold shadow-xl border border-emerald-600 animate-fade-in flex items-center gap-2">
          <span>✓</span>
          <span>{copyFeedback}</span>
        </div>
      )}

      {/* Header & Dashboard Stats */}
      <header className="rounded-2xl border border-stone-300/80 bg-linear-to-br from-stone-50 via-amber-50/40 to-stone-100 p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-stone-900">
                Kişisel Çalışma Masası &amp; İlim Not Defteri
              </h1>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-stone-600 leading-relaxed max-w-2xl">
              Âyet, hadis ve klasik eser notlarınız, renkli fosforlu vurgularınız ve hatim karneniz tek merkezde.
              Çalışmalarınızı etiketleyebilir, arayabilir ve tek tıkla Markdown veya PDF olarak dışa aktarabilirsiniz.
            </p>
          </div>

          {/* Export Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={downloadMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 text-xs font-bold shadow-xs transition"
              title="Tüm notları Markdown formatında bilgisayarınıza indirin"
            >
              <span>Markdown (.md) İndir</span>
            </button>
            <button
              type="button"
              onClick={copyAllNotesReport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 px-3 py-1.5 text-xs font-semibold shadow-2xs transition"
              title="Tüm notları ve alıntıları panoya kopyalayın"
            >
              <span>Rapor Kopyala</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 px-3 py-1.5 text-xs font-semibold shadow-2xs transition"
              title="Yazdır veya PDF olarak kaydet"
            >
              <span>Yazdır / PDF</span>
            </button>
          </div>
        </div>

        {/* 4 Metric Counter Badges */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-stone-200 bg-white/90 p-3 shadow-2xs">
            <span className="text-[11px] font-bold text-rubric-700 uppercase tracking-wider block">
              İlim Notları
            </span>
            <span className="text-xl font-extrabold text-stone-900 mt-0.5 block">
              {notes.length} <span className="text-xs font-normal text-stone-500">kayıt</span>
            </span>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white/90 p-3 shadow-2xs">
            <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider block">
              Fosforlu Vurgular
            </span>
            <span className="text-xl font-extrabold text-stone-900 mt-0.5 block">
              {highlights.length} <span className="text-xs font-normal text-stone-500">cümle</span>
            </span>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white/90 p-3 shadow-2xs">
            <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider block">
              ⭐ Yer İmleri
            </span>
            <span className="text-xl font-extrabold text-stone-900 mt-0.5 block">
              {bookmarks.length} <span className="text-xs font-normal text-stone-500">konum</span>
            </span>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white/90 p-3 shadow-2xs">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">
              Hatim Karnesi
            </span>
            <span className="text-xl font-extrabold text-stone-900 mt-0.5 block">
              %{hatimPercent} <span className="text-xs font-normal text-stone-500">({completedJuzCount}/30)</span>
            </span>
          </div>
        </div>
      </header>

      {/* Search Bar & View Tabs */}
      <div className="space-y-3">
        <div className="relative">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Notlarda, alıntılarda veya yer imlerinde ara…"
            className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:border-rubric-600 focus:ring-1 focus:ring-rubric-600 shadow-2xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 text-xs text-stone-400 hover:text-stone-600"
            >
              Temizle
            </button>
          )}
        </div>

        {/* View Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-stone-300 pb-2">
          {[
            { id: 'all', label: 'Tüm Notlar & Kayıtlar', count: notes.length + highlights.length + bookmarks.length },
            { id: 'ayah_notes', label: 'Âyet Notları', count: notes.filter((n) => n.target_type === 'ayah').length },
            { id: 'hadith_notes', label: 'Hadis Notları', count: notes.filter((n) => n.target_type === 'hadith').length },
            { id: 'book_notes', label: 'Eser Notları', count: notes.filter((n) => n.target_type === 'book_section').length },
            { id: 'highlights', label: 'Vurgular', count: highlights.length },
            { id: 'bookmarks', label: '⭐ Yer İmleri', count: bookmarks.length },
            { id: 'hatim', label: 'Hatim Takibi', count: `${completedJuzCount}/30` },
            { id: 'recent', label: 'Geçmiş', count: recent.length }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-rubric-700 text-white shadow-2xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              {tab.label} <span className="opacity-75 text-[11px]">({tab.count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* TAB CONTENT: HATİM & CÜZ TAKİBİ */}
      {(activeTab === 'all' || activeTab === 'hatim') && (
        <section className="rounded-2xl border border-emerald-200 bg-linear-to-br from-emerald-50/80 to-stone-50 p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200/80 pb-3">
            <div>
              <h2 className="text-sm font-bold tracking-wide text-emerald-950 uppercase flex items-center gap-2">
                <span>Hatim &amp; Cüz Takip Karnesi</span>
              </h2>
              <p className="text-xs text-emerald-800 mt-0.5">
                30 Cüz üzerinden okuma takibiniz: <strong>{completedJuzCount} / 30 Cüz</strong> tamamlandı (%{hatimPercent})
              </p>
            </div>
            <div className="h-3.5 w-52 overflow-hidden rounded-full border border-emerald-300 bg-emerald-100 shadow-inner">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${hatimPercent}%` }}
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-6 md:grid-cols-10">
            {(hatimList.length === 30 ? hatimList : Array.from({ length: 30 }, (_, i) => ({ juz_number: i + 1, is_completed: false, completed_at: null }))).map((juz) => (
              <button
                key={juz.juz_number}
                type="button"
                onClick={() => handleToggleJuz(juz.juz_number, juz.is_completed)}
                className={`flex flex-col items-center justify-center rounded-xl border p-2 text-xs transition-all shadow-2xs ${
                  juz.is_completed
                    ? 'border-emerald-600 bg-emerald-600 font-bold text-white shadow-xs scale-102'
                    : 'border-stone-300 bg-white text-stone-700 hover:border-emerald-400 hover:bg-emerald-50'
                }`}
                title={juz.completed_at ? `Tamamlanma: ${new Date(juz.completed_at).toLocaleDateString('tr-TR')}` : `${juz.juz_number}. Cüz — Tamamlamak için tıklayın`}
              >
                <span className="text-[10px] uppercase">{juz.is_completed ? '✓' : ''} Cüz</span>
                <span className="text-sm font-bold">{juz.juz_number}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* TAB CONTENT: İLİM NOTLARI */}
      {activeTab !== 'hatim' && activeTab !== 'recent' && activeTab !== 'bookmarks' && activeTab !== 'highlights' && (
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-stone-200 pb-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-rubric-700">
              Notlarım ({filteredNotes.length})
            </h2>
            <span className="text-[11px] text-stone-400">
              {activeTab === 'all' ? 'Tüm Notlar' : activeTab === 'ayah_notes' ? 'Âyet Notları' : activeTab === 'hadith_notes' ? 'Hadis Notları' : 'Eser Notları'}
            </span>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-6 text-center text-xs text-stone-500">
              {searchQuery ? 'Aramanıza uygun not bulunamadı.' : 'Henüz not eklemediniz. Okuma ekranlarında ayet veya hadislerin altındaki not simgesiyle not ekleyebilirsiniz.'}
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-1 md:grid-cols-2">
              {filteredNotes.map((n) => {
                const isAyah = n.target_type === 'ayah'
                const isHadith = n.target_type === 'hadith'
                const tagBg = isAyah
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : isHadith
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                  : 'bg-purple-100 text-purple-900 border-purple-300'

                return (
                  <div
                    key={n.id}
                    className="flex flex-col justify-between rounded-xl border border-stone-200/90 bg-white p-4 shadow-2xs hover:border-gold-500 hover:shadow-xs transition"
                  >
                    <div>
                      {/* Top Bar with Tag and Date */}
                      <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-2 mb-2.5">
                        <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${tagBg}`}>
                          {isAyah ? 'Âyet' : isHadith ? 'Hadis' : 'Eser'} · {n.label}
                        </span>
                        <span className="text-[10px] text-stone-400">
                          {new Date(n.created_at).toLocaleDateString('tr-TR')}
                        </span>
                      </div>

                      {/* User's Note */}
                      <div className="rounded-lg bg-amber-50/50 border border-amber-200/70 p-3 text-xs sm:text-sm text-stone-800 font-medium leading-relaxed mb-3">
                        <strong className="text-[11px] uppercase tracking-wide text-amber-950 block mb-1">
                          Notum:
                        </strong>
                        <p className="whitespace-pre-line">{n.text}</p>
                      </div>

                      {/* Source Text Preview */}
                      {n.preview ? (
                        <div className="rounded-lg bg-stone-50 p-2.5 border border-stone-200 text-stone-700 text-xs">
                          <p dir="rtl" className="font-arabic text-sm text-right leading-relaxed mb-1 line-clamp-3">
                            {n.preview}
                          </p>
                        </div>
                      ) : null}
                    </div>

                    {/* Bottom Action Footer */}
                    <div className="mt-4 pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => goToTarget(props, n.target_type, n.target_id)}
                          className="rounded-md bg-rubric-50 hover:bg-rubric-100 text-rubric-800 border border-rubric-300 px-2.5 py-1 text-xs font-semibold transition"
                        >
                          Kaynağa Git →
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText(`${n.label}\n\nNotum: ${n.text}\n\nKaynak: ${n.preview}`, 'Not')}
                          className="rounded-md bg-stone-100 hover:bg-stone-200 text-stone-700 px-2.5 py-1 text-xs transition"
                          title="Notu kopyala"
                        >
                          Kopyala
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteNote(n.id)}
                        className="text-xs text-stone-400 hover:text-red-700 transition"
                        title="Bu notu sil"
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB CONTENT: VURGULANAN METİNLER (HİGHLİGHTS) */}
      {(activeTab === 'all' || activeTab === 'highlights') && (
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-stone-200 pb-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Fosforlu Kalemle Vurgulanan Cümleler ({filteredHighlights.length})
            </h2>
          </div>

          {filteredHighlights.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-center text-xs text-stone-500">
              {searchQuery ? 'Eşleşen vurgu bulunamadı.' : 'Henüz metin vurgulamadınız. Okuma sırasında fosforlu kalem simgeleriyle metinleri renklendirebilirsiniz.'}
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {filteredHighlights.map((h) => (
                <div
                  key={h.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-stone-200 bg-white p-3 shadow-2xs hover:border-gold-500 transition"
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full border border-black/20"
                      style={{ backgroundColor: h.color }}
                      title={`Renk: ${h.color}`}
                    />
                    <div>
                      <span className="text-[11px] font-bold text-stone-600 block">
                        {h.target_type === 'ayah' ? `Âyet ${h.target_id}` : h.target_type === 'hadith' ? `Hadis ${h.target_id}` : h.target_id}
                      </span>
                      {h.text_snippet ? (
                        <p className="mt-1 text-xs text-stone-800 italic leading-relaxed line-clamp-3">
                          &ldquo;{h.text_snippet}&rdquo;
                        </p>
                      ) : null}
                      <span className="mt-1 text-[10px] text-stone-400 block">
                        {new Date(h.created_at).toLocaleDateString('tr-TR')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => goToTarget(props, h.target_type, h.target_id)}
                      className="rounded bg-rubric-50 hover:bg-rubric-100 text-rubric-700 px-2 py-0.5 text-xs font-semibold"
                    >
                      Git
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteHighlight(h.id)}
                      className="p-1 text-xs text-stone-400 hover:text-red-700"
                      title="Vurguyu sil"
                    >
                      </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB CONTENT: YER İMLERİ (BOOKMARKS) */}
      {(activeTab === 'all' || activeTab === 'bookmarks') && (
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-stone-200 pb-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-800">
              ⭐ Yer İmleri ({filteredBookmarks.length})
            </h2>
          </div>

          {filteredBookmarks.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-center text-xs text-stone-500">
              {searchQuery ? 'Eşleşen yer imi bulunamadı.' : 'Henüz yer imi eklemediniz. Bir âyet, hadis veya kitap bölümünde "Yer imi" düğmesine basarak işaretleyebilirsiniz.'}
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {filteredBookmarks.map((b) => (
                <div
                  key={`${b.target_type}-${b.target_id}`}
                  className="flex items-start justify-between gap-3 rounded-xl border border-stone-200 bg-white p-3.5 shadow-2xs hover:border-gold-500 transition"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs">⭐</span>
                      <h4 className="text-xs font-bold text-stone-800 truncate">{b.label}</h4>
                    </div>
                    {b.preview ? (
                      <p dir="rtl" className="mt-1.5 font-arabic text-sm text-right text-stone-700 line-clamp-2 leading-relaxed">
                        {b.preview}
                      </p>
                    ) : null}
                    <span className="mt-1 text-[10px] text-stone-400 block">
                      {new Date(b.created_at).toLocaleDateString('tr-TR')}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 ml-2">
                    <button
                      type="button"
                      onClick={() => goToTarget(props, b.target_type, b.target_id)}
                      className="rounded bg-rubric-50 hover:bg-rubric-100 text-rubric-700 px-2 py-0.5 text-xs font-semibold"
                    >
                      Git
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBookmark(b.target_type, b.target_id)}
                      className="p-1 text-xs text-stone-400 hover:text-red-700"
                      title="Yer imini kaldır"
                    >
                      </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB CONTENT: SON OKUNANLAR (RECENT) */}
      {(activeTab === 'all' || activeTab === 'recent') && (
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-stone-200 pb-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-600">
              Son Okunanlar ({recent.length})
            </h2>
          </div>

          {recent.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-center text-xs text-stone-500">
              Henüz okuma geçmişiniz yok.
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
              {recent.map((r) => (
                <div
                  key={r.book_id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white p-3 shadow-2xs hover:border-gold-500 transition"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-stone-800 truncate">{r.title}</p>
                    <span className="text-[10px] text-stone-400">{r.book_id}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => goToRecent(r)}
                    className="shrink-0 rounded bg-stone-100 hover:bg-stone-200 text-rubric-700 px-2.5 py-1 text-xs font-semibold"
                  >
                    Devam et
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
