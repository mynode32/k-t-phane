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
