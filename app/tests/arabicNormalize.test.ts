import { describe, expect, it } from 'vitest'
import { normalizeArabic, toFtsMatchQuery } from '../src/main/db/arabicNormalize'

describe('normalizeArabic', () => {
  it('strips diacritics and tatweel', () => {
    expect(normalizeArabic('بِسْمِ اللَّهِ')).toBe('بسم الله')
  })

  it('unifies alif variants to bare alif', () => {
    expect(normalizeArabic('أحمد')).toBe(normalizeArabic('احمد'))
    expect(normalizeArabic('إحمد')).toBe(normalizeArabic('احمد'))
    expect(normalizeArabic('آحمد')).toBe(normalizeArabic('احمد'))
  })

  it('maps alif maqsura to ya and ta marbuta to ha', () => {
    expect(normalizeArabic('هُدَى')).toBe('هدي')
    expect(normalizeArabic('رَحْمَة')).toBe('رحمه')
  })

  it('unifies the wasla alif (ٱ), the most common Uthmani-script alif variant', () => {
    expect(normalizeArabic('ٱلۡحَمۡدُ')).toBe(normalizeArabic('الحمد'))
  })

  it('strips left/right direction marks that some editions embed', () => {
    expect(normalizeArabic('‏كتاب‎')).toBe('كتاب')
  })

  it('does not mutate the original string', () => {
    const original = 'بِسْمِ اللَّهِ'
    normalizeArabic(original)
    expect(original).toBe('بِسْمِ اللَّهِ')
  })

  it('normalizes real Qur\'an text (1:2, simple edition) to a clean, mark-free string', () => {
    expect(normalizeArabic('الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ')).toBe('الحمد لله رب العالمين')
  })
})

describe('toFtsMatchQuery', () => {
  it('appends a prefix-match wildcard to a plain query', () => {
    expect(toFtsMatchQuery('بسم الله')).toBe('بسم الله*')
  })

  it('strips characters that are syntactically special to FTS5 (would otherwise throw a SqliteError)', () => {
    // a real free-form question like "Zümer suresinin 53. ayeti" -- the bare
    // period after "53" used to crash searchAyahs/searchHadiths/etc. outright
    expect(toFtsMatchQuery('53. ayet')).toBe('53 ayet*')
    expect(toFtsMatchQuery('"alıntı" (parantez): tire-li')).toBe('alıntı parantez tire li*')
  })

  it('returns an empty string when nothing safe to search is left', () => {
    expect(toFtsMatchQuery('...')).toBe('')
    expect(toFtsMatchQuery('')).toBe('')
  })
})
