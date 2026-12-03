import { describe, expect, it } from 'vitest'
import { buildMecelleBookletMarkdown, MECELLE_100_ARTICLES, MECELLE_CATEGORIES } from '../../src/renderer/src/data/mecelle'

describe('Mecelle 100 Kâide Şerhli Kitapçığı', () => {
  it('contains all 100 individual articles numbered 1..100 without gaps or duplicates', () => {
    expect(MECELLE_100_ARTICLES.length).toBe(100)
    const nums = MECELLE_100_ARTICLES.map((a) => a.no)
    for (let i = 1; i <= 100; i++) {
      expect(nums[i - 1]).toBe(i)
    }
  })

  it('every article has Arabic, transliteration, Ottoman, Turkish, evidence, commentary, classic & modern examples, and valid related refs', () => {
    const validCategories = new Set(MECELLE_CATEGORIES.map((c) => c.id))
    for (const a of MECELLE_100_ARTICLES) {
      expect(validCategories.has(a.category)).toBe(true)
      expect(a.arabic.trim().length).toBeGreaterThan(5)
      expect(a.translit.trim().length).toBeGreaterThan(5)
      expect(a.ottoman.trim().length).toBeGreaterThan(5)
      expect(a.turkish.trim().length).toBeGreaterThan(10)
      expect(a.evidence.trim().length).toBeGreaterThan(5)
      expect(a.commentary.trim().length).toBeGreaterThan(30)
      expect(a.examples.classic.trim().length).toBeGreaterThan(15)
      expect(a.examples.modern.trim().length).toBeGreaterThan(15)
      expect(a.exception.trim().length).toBeGreaterThan(10)
      for (const rel of a.related) {
        expect(rel).toBeGreaterThanOrEqual(1)
        expect(rel).toBeLessThanOrEqual(100)
      }
    }
  })

  it('exports a complete Markdown booklet covering all 100 articles', () => {
    const md = buildMecelleBookletMarkdown()
    expect(md).toContain('## Madde 1 —')
    expect(md).toContain('## Madde 20 —')
    expect(md).toContain('الضَّرَرُ يُزَالُ')
    expect(md).toContain('## Madde 100 —')
  })
})
