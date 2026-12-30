export const BOOK_PAGE_CHARS_AR = 620
export const BOOK_PAGE_CHARS_TR = 920
export const COMPARE_PAGE_CHARS = 2200

/**
 * Splits a single oversized paragraph cleanly along sentence/clause boundaries
 * (or whitespace as fallback) so no page overflows a standard screen and no word
 * is ever split in half.
 */
function splitLongParagraph(paragraph: string, maxChars: number): string[] {
  const trimmed = paragraph.trim()
  if (trimmed.length <= maxChars) return [trimmed]

  // Split by sentence/clause endings (Turkish & Arabic punctuation) or single newlines
  const tokens = trimmed
    .split(/(?<=[.!?؟؛،])\s+|\n+/)
    .map((part) => part.trim())
    .filter(Boolean)

  const chunks: string[] = []
  let current = ''

  const pushHardSplit = (piece: string): void => {
    let rest = piece.trim()
    while (rest.length > maxChars) {
      let cut = rest.lastIndexOf(' ', maxChars)
      if (cut < Math.floor(maxChars * 0.45)) {
        cut = maxChars
      }
      chunks.push(rest.slice(0, cut).trim())
      rest = rest.slice(cut).trim()
    }
    if (rest) {
      current = rest
    }
  }

  for (const token of tokens.length > 0 ? tokens : [trimmed]) {
    if (token.length > maxChars) {
      if (current) {
        chunks.push(current)
        current = ''
      }
      pushHardSplit(token)
      continue
    }
    if (current && current.length + token.length + 1 > maxChars) {
      chunks.push(current)
      current = token
    } else {
      current = current ? `${current} ${token}` : token
    }
  }

  if (current) chunks.push(current)
  return chunks.length > 0 ? chunks : [trimmed]
}

/**
 * Paginates tafsir prose into comfortable, scroll-free book pages tuned by language.
 * Arabic script renders taller per character (font-arabic + line-height 2.15–2.3),
 * so Arabic pages target ~620 characters while Turkish targets ~920 characters.
 */
export function splitTextIntoBookPages(
  text: string,
  language: string,
  maxCharsOverride?: number
): string[] {
  const normalized = text.trim()
  if (!normalized) return ['']

  const maxChars =
    maxCharsOverride ?? (language === 'tr' ? BOOK_PAGE_CHARS_TR : BOOK_PAGE_CHARS_AR)

  const rawParagraphs = normalized
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)

  const units: Array<{ text: string; isContinuation: boolean }> = []
  for (const para of rawParagraphs.length > 0 ? rawParagraphs : [normalized]) {
    const pieces = splitLongParagraph(para, maxChars)
    pieces.forEach((piece, idx) => {
      units.push({ text: piece, isContinuation: idx > 0 })
    })
  }

  const pages: string[] = []
  let page = ''

  for (const unit of units) {
    const separator = unit.isContinuation ? ' ' : '\n\n'
    if (page && page.length + separator.length + unit.text.length > maxChars) {
      pages.push(page)
      page = unit.text
    } else {
      page = page ? `${page}${separator}${unit.text}` : unit.text
    }
  }

  if (page) pages.push(page)
  return pages.length > 0 ? pages : ['']
}
