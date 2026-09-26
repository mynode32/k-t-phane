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
