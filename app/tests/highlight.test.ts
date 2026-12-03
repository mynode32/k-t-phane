import { describe, expect, it } from 'vitest'
import { hasMatch, highlightSegments } from '../src/renderer/src/highlight'

describe('highlightSegments', () => {
  it('marks an undotted query inside a fully vocalised Arabic word', () => {
    const segments = highlightSegments('بِسْمِ اللَّهِ', 'بسم')
    expect(segments.filter((s) => s.match).map((s) => s.text)).toEqual(['بِسْمِ'])
  })

  it('keeps every original character, in order, across the segments', () => {
    const text = 'إِنَّ الْحَمْدَ لِلَّهِ'
    const segments = highlightSegments(text, 'الحمد')
    expect(segments.map((s) => s.text).join('')).toBe(text)
    expect(segments.some((s) => s.match)).toBe(true)
  })

  it('folds Turkish letters so s/s, i/i and u/u all match', () => {
    expect(hasMatch('şükür etmek', 'sukur')).toBe(true)
    expect(hasMatch('İlim öğrenmek', 'ilim')).toBe(true)
  })

  it('returns a single unmatched segment when there is no match or no query', () => {
    expect(highlightSegments('kelime', '')).toEqual([{ text: 'kelime', match: false }])
    expect(highlightSegments('kelime', 'zz')).toEqual([{ text: 'kelime', match: false }])
  })

  it('merges overlapping matches into one segment', () => {
    const segments = highlightSegments('merhaba dünya', 'merhaba haba')
    expect(segments.filter((s) => s.match)).toHaveLength(1)
  })
})
