import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  RELEASE_NOTES,
  getReleaseNoteForVersion,
  normalizeAppVersion,
  type ReleaseTag
} from '../data/releaseNotes'

interface WhatsNewModalProps {
  open: boolean
  version: string
  onClose: () => void
  onNavigateSection?: (sectionId: string) => void
  onOpenFeedback?: () => void
}

function tagStyle(tag: ReleaseTag): string {
  if (tag === 'Yeni') return 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700'
  if (tag === 'İyileştirme') return 'border-rubric-600/35 bg-rubric-50 text-rubric-700'
  return 'border-amber-500/40 bg-amber-500/12 text-amber-800'
}

export function WhatsNewModal({
  open,
  version,
  onClose,
  onNavigateSection,
  onOpenFeedback
}: WhatsNewModalProps): React.JSX.Element | null {
  const [showHistory, setShowHistory] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const cleanVer = normalizeAppVersion(version)
  const currentNote = getReleaseNoteForVersion(cleanVer)
  const olderNotes = RELEASE_NOTES.filter((n) => n.version !== currentNote.version)

  const modal = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="whats-new-title"
      onClick={onClose}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/60 p-3 sm:p-5 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[var(--surface-card,#ffffff)] shadow-2xl"
      >
        {/* Başlık */}
        <div className="flex items-start justify-between gap-3 border-b border-stone-200 px-5 py-4 bg-stone-50/80">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-rubric-700 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                v{currentNote.version}
              </span>
              <span className="text-xs text-stone-500">{currentNote.date}</span>
            </div>
            <h2
              id="whats-new-title"
              className="font-serif text-lg sm:text-xl font-semibold text-stone-900"
            >
              Neler Değişti?
            </h2>
            <p className="text-xs sm:text-sm text-stone-600">{currentNote.headline}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="min-h-[34px] rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
          >
            Kapat
          </button>
        </div>

        {/* İçerik */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {currentNote.highlights.map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-stone-200/90 bg-stone-50/70 p-3.5 space-y-1.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${tagStyle(item.tag)}`}
                >
                  {item.tag}
                </span>
                <h3 className="text-sm font-semibold text-stone-900">{item.title}</h3>
              </div>
              <p className="text-xs sm:text-[13px] leading-relaxed text-stone-600">{item.desc}</p>
              {item.actionSection && onNavigateSection && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const target = item.actionSection!
                      onClose()
                      onNavigateSection(target)
                    }}
                    className="rounded-lg bg-rubric-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rubric-800 transition cursor-pointer"
                  >
                    {item.actionLabel ?? 'Hemen İncele →'}
                  </button>
                </div>
              )}
            </div>
          ))}

          {/* v0.3.1'e özel dikkat çekici kırmızı geri bildirim uyarısı ve butonu */}
          {currentNote.version === '0.3.1' && (
            <div
              role="region"
              aria-label="Önemli Geri Bildirim Duyurusu"
              className="rounded-2xl border-2 border-red-500 bg-red-600/10 p-4 space-y-3 shadow-sm"
            >
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onOpenFeedback?.()
                }}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-red-600/30 hover:bg-red-700 active:scale-[0.99] transition cursor-pointer"
              >
                <span aria-hidden="true">⚠️</span>
                <span>DİKKAT · Geri Bildirim &amp; Öneri Gönder →</span>
              </button>
              <p className="text-xs sm:text-[13px] leading-relaxed text-stone-800">
                <strong className="font-bold text-stone-900">Değerli Kütüphanem kullanıcıları;</strong>{' '}
                uygulamayla alakalı herhangi bir görüntü hatası, problem ya da yeni özellik eklenmesiyle ilgili bir sorunuz, öneriniz veya tavsiyeniz varsa lütfen{' '}
                <strong className="font-semibold text-stone-900">Geri Bildirim kutusundan</strong> bizlere yazın.
                Her geri dönüşünüzü dikkatle okuyup uygulamayı sizlerle birlikte geliştiriyoruz!
              </p>
            </div>
          )}

          {olderNotes.length > 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowHistory((v) => !v)}
                className="text-xs font-semibold text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                {showHistory ? 'Önceki sürümleri gizle ▴' : `Önceki sürümleri gör (${olderNotes.length}) ▾`}
              </button>

              {showHistory && (
                <div className="mt-2.5 space-y-3 border-t border-stone-200 pt-3">
                  {olderNotes.map((entry) => (
                    <div key={entry.version} className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-stone-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-stone-700">
                          v{entry.version}
                        </span>
                        <span className="text-xs font-semibold text-stone-800">{entry.headline}</span>
                      </div>
                      <ul className="space-y-1 pl-3 text-xs text-stone-600 list-disc">
                        {entry.highlights.map((h, i) => (
                          <li key={i}>
                            <strong className="text-stone-800">{h.title}:</strong> {h.desc}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Alt Buton */}
        <div className="flex items-center justify-end gap-2 border-t border-stone-200 px-5 py-3 bg-stone-50/70">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl bg-rubric-700 px-5 py-2 text-xs font-semibold text-white hover:bg-rubric-800 transition cursor-pointer"
          >
            Harika, Başlayalım
          </button>
        </div>
      </div>
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal
}
