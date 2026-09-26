import { describe, expect, it } from 'vitest'
import { normalizeArabic } from '../src/main/db/arabicNormalize'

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

  it('does not mutate the original string', () => {
    const original = 'بِسْمِ اللَّهِ'
    normalizeArabic(original)
    expect(original).toBe('بِسْمِ اللَّهِ')
  })
})
