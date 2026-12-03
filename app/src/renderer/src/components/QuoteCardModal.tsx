import { useState } from 'react'

export interface QuoteCardModalProps {
  isOpen: boolean
  onClose: () => void
  arabicText?: string
  turkishText?: string
  sourceTitle: string
}

export function QuoteCardModal({
  isOpen,
  onClose,
  arabicText,
  turkishText,
  sourceTitle
}: QuoteCardModalProps): React.JSX.Element | null {
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  function handleCopy(): void {
    const parts: string[] = []
    if (arabicText) {
      parts.push(`« ${arabicText.trim()} »`)
    }
    if (turkishText) {
      parts.push(`"${turkishText.trim()}"`)
    }
    parts.push(`— ${sourceTitle}`)
    parts.push(`\n[Kütüphanem]`)

    navigator.clipboard.writeText(parts.join('\n\n')).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Alıntı Kartı"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-xl border border-amber-300 bg-linear-to-b from-amber-50/90 via-stone-50 to-stone-100 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-1 text-stone-400 hover:bg-stone-200 hover:text-stone-700"
          aria-label="Kapat"
        >
          </button>

        {/* Ornate Card Frame */}
        <div className="rounded-lg border-2 border-double border-amber-600/40 bg-stone-50/90 p-6 text-center shadow-inner">
          <div className="mb-4">
            <span className="font-arabic text-lg text-amber-800" dir="rtl">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </span>
          </div>

          {/* Arabic Text */}
          {arabicText ? (
            <p
              dir="rtl"
              lang="ar"
              className="my-4 font-arabic text-xl leading-loose font-bold text-stone-900"
            >
              {arabicText}
            </p>
          ) : null}

          {/* Turkish Text */}
          {turkishText ? (
            <p className="my-3 font-serif text-sm leading-relaxed text-stone-800 italic">
              &ldquo;{turkishText}&rdquo;
            </p>
          ) : null}

          {/* Source Citation Badge */}
          <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100/70 px-4 py-1 text-xs font-semibold text-amber-900">
            <span>{sourceTitle}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-md bg-amber-700 px-4 py-2 text-xs font-medium text-white shadow-xs hover:bg-amber-800"
          >
            <span>{copied ? '✓ Kopyalandı!' : 'Alıntıyı Kopyala'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  )
}
