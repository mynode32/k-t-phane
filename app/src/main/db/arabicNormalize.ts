const DIACRITICS = /[ؐ-ًؚ-ٰٟۖ-ۜ۟-۪ۨ-ۭ]/g
const DIRECTIONAL_MARKS = /[‎‏؜]/g
const TATWEEL = /ـ/g
const ALIF_VARIANTS = /[إأآٱ]/g

export function normalizeArabic(text: string): string {
  return text
    .replace(DIACRITICS, '')
    .replace(DIRECTIONAL_MARKS, '')
    .replace(TATWEEL, '')
    .replace(ALIF_VARIANTS, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim()
}

// FTS5's MATCH query has its own syntax where ". " ( ) : * ^ - etc. are
// operators, not literal text -- a bare user-typed query containing one
// (e.g. "53. ayet", or any punctuation at all) throws a SqliteError instead
// of just finding nothing. Every search box in the app feeds free-typed
// text straight into a MATCH query, so this must run on the *query* string
// right before it's used, after normalizeArabic (which only handles
// diacritics/letter-shape, not FTS5 syntax characters).
export function toFtsMatchQuery(normalized: string): string {
  const safe = normalized
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return safe ? `${safe}*` : ''
}
