import { highlightSegments } from '../highlight'

interface HighlightedProps {
  text: string
  query: string
  className?: string
}

/** Arama sonucu metninde eşleşen terimleri <mark> ile işaretler. */
export function Highlighted({ text, query, className }: HighlightedProps): React.JSX.Element {
  const segments = highlightSegments(text, query)
  return (
    <span className={className}>
      {segments.map((segment, index) =>
        segment.match ? (
          <mark key={index} className="rounded-xs bg-amber-200/80 px-0.5 text-inherit">
            {segment.text}
          </mark>
        ) : (
          <span key={index}>{segment.text}</span>
        )
      )}
    </span>
  )
}
