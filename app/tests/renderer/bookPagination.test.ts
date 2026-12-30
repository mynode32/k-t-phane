import { describe, expect, it } from 'vitest'
import {
  BOOK_PAGE_CHARS_AR,
  BOOK_PAGE_CHARS_TR,
  splitTextIntoBookPages
} from '../../src/renderer/src/utils/bookPagination'

describe('splitTextIntoBookPages', () => {
  it('splits long Arabic tafsir into shorter screen-sized pages than Turkish', () => {
    const arSentence = 'يقول تعالى ذكره الذين لهم هذه الكرامة التي وصف صفتها في هذه الآيات ثلتان. '
    const arText = arSentence.repeat(25)
    const arPages = splitTextIntoBookPages(arText, 'ar')

    expect(arPages.length).toBeGreaterThanOrEqual(3)
    for (const page of arPages) {
      expect(page.length).toBeLessThanOrEqual(BOOK_PAGE_CHARS_AR)
    }

    const trSentence = 'Bu âyet-i kerîmede müminlerin vasıfları açıkça beyan edilmektedir. '
    const trText = trSentence.repeat(25)
    const trPages = splitTextIntoBookPages(trText, 'tr')

    expect(trPages.length).toBeGreaterThanOrEqual(2)
    expect(trPages.length).toBeLessThan(arPages.length)
    for (const page of trPages) {
      expect(page.length).toBeLessThanOrEqual(BOOK_PAGE_CHARS_TR)
    }
  })

  it('splits an oversized single paragraph cleanly without breaking words in half', () => {
    const singleParagraph = Array.from({ length: 120 }, (_, i) => `kelime${i}`).join(' ')
    const pages = splitTextIntoBookPages(singleParagraph, 'ar')
    expect(pages.length).toBeGreaterThan(1)
    expect(pages.join(' ')).toBe(singleParagraph)
  })

  it('preserves short multi-paragraph text on a single page', () => {
    const shortText = 'Birinci kısa paragraf.\n\nİkinci kısa paragraf.'
    expect(splitTextIntoBookPages(shortText, 'tr')).toEqual([shortText])
  })
})
