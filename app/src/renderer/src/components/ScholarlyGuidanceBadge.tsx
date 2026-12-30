import { useEffect, useState } from 'react'
import { getScholarlyGuidance, type ScholarlyGuidanceNote } from '../data/scholarlyGuidance'

interface ScholarlyGuidanceBadgeProps {
  sourceId: string
  /** If true, shows a subtle one-line warning strip above the text for non_sunni & caution_contemporary sources */
  showInlineNotice?: boolean
  /** If true, also displays a clean badge for sunni_classic sources that have a short methodology note */
  showClassicNotes?: boolean
}

function pillClasses(tier: ScholarlyGuidanceNote['tier']): string {
  if (tier === 'non_sunni') {
    return 'border-red-500/55 bg-red-600/12 text-red-700 hover:bg-red-600/20'
  }
  if (tier === 'caution_contemporary') {
    return 'border-amber-500/55 bg-amber-500/12 text-amber-800 hover:bg-amber-500/20'
  }
  return 'border-emerald-600/35 bg-emerald-500/10 text-emerald-800 hover:bg-emerald-500/15'
}

function panelClasses(tier: ScholarlyGuidanceNote['tier']): string {
  if (tier === 'non_sunni') {
    return 'border-red-500/45 bg-red-600/8'
  }
  if (tier === 'caution_contemporary') {
    return 'border-amber-500/45 bg-amber-500/8'
  }
  return 'border-emerald-600/30 bg-emerald-500/8'
}

export function ScholarlyGuidanceBadge({
  sourceId,
  showInlineNotice = false,
  showClassicNotes = true
}: ScholarlyGuidanceBadgeProps): React.JSX.Element | null {
  const [expanded, setExpanded] = useState(false)
  const note = getScholarlyGuidance(sourceId)

  useEffect(() => {
    setExpanded(false)
  }, [sourceId])

  if (!note) return null
  if (note.tier === 'sunni_classic' && !showClassicNotes) return null

  const isWarning = note.tier === 'non_sunni' || note.tier === 'caution_contemporary'
  const icon = note.tier === 'non_sunni' ? '⚠️' : note.tier === 'caution_contemporary' ? 'ℹ️' : '✓'
  const actionText =
    note.tier === 'non_sunni'
      ? expanded
        ? 'Açıklamayı Gizle ▴'
        : 'Neden Ehl-i Sünnet Dışı? ▾'
      : note.tier === 'caution_contemporary'
        ? expanded
          ? 'Notu Gizle ▴'
          : 'Neden Dikkat Edilmeli? ▾'
        : expanded
          ? 'Usûl Notunu Gizle ▴'
          : 'Usûl Notu ▾'

  return (
    <div className={showInlineNotice ? 'space-y-2' : 'inline-block max-w-full'}>
      {showInlineNotice && isWarning ? (
        <div
          role="note"
          aria-label={`İlmî rehberlik: ${note.badgeLabel}`}
          className={`rounded-xl border px-3.5 py-2.5 text-left ${panelClasses(note.tier)}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${pillClasses(note.tier)}`}
              >
                <span aria-hidden="true">{icon}</span>
                <span>{note.badgeLabel}</span>
              </span>
              <span className="text-stone-700 font-medium">{note.summary}</span>
            </div>
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((v) => !v)}
              className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${pillClasses(note.tier)}`}
            >
              {actionText}
            </button>
          </div>

          {expanded && <GuidanceDetailsBody note={note} />}
        </div>
      ) : (
        <div className="space-y-2 text-left">
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition cursor-pointer ${pillClasses(note.tier)}`}
          >
            <span aria-hidden="true">{icon}</span>
            <span>{note.badgeLabel}</span>
            <span className="opacity-80">· {actionText}</span>
          </button>

          {expanded && (
            <div
              role="note"
              aria-label={`İlmî rehberlik detayı: ${note.badgeLabel}`}
              className={`rounded-xl border p-3.5 ${panelClasses(note.tier)}`}
            >
              <p className="text-xs font-medium text-stone-800 leading-relaxed">{note.summary}</p>
              <GuidanceDetailsBody note={note} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function GuidanceDetailsBody({ note }: { note: ScholarlyGuidanceNote }): React.JSX.Element {
  return (
    <div className="mt-3 pt-2.5 border-t border-stone-200/70 space-y-2.5 text-xs leading-relaxed text-stone-700">
      <p>
        <strong className="text-stone-900">Ekol / Mezhep:</strong> {note.school}
      </p>

      {note.commonGround.length > 0 && (
        <div>
          <p className="font-semibold text-emerald-800">
            Ehl-i Sünnet ile Ortak / Faydalı Yönleri:
          </p>
          <ul className="mt-1 list-disc space-y-1 pl-4 text-stone-700">
            {note.commonGround.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {note.divergences.length > 0 && (
        <div>
          <p className="font-semibold text-red-700">
            {note.tier === 'non_sunni'
              ? 'Ehl-i Sünnet’ten Ayrıldığı Temel Noktalar:'
              : 'Dikkat Edilmesi Gereken Hususlar:'}
          </p>
          <ul className="mt-1 list-disc space-y-1 pl-4 text-stone-800">
            {note.divergences.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="rounded-lg border border-stone-200/80 bg-stone-50/70 px-3 py-2 text-[11px] text-stone-700">
        <strong className="text-stone-900">Okuma Tavsiyesi:</strong> {note.readingAdvice}
      </p>
    </div>
  )
}
