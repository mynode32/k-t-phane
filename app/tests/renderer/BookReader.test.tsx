// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BookReader, paginateText, parseBilingualSection } from '../../src/renderer/src/components/BookReader'

const SECTIONS = [
  { id: 1, book_id: 'sira', parent_id: null, sort: 0, title: 'حديث الفيل', text: 'fil vakasi metni' },
  { id: 2, book_id: 'sira', parent_id: null, sort: 1, title: 'غزوة أحد', text: 'uhud metni' }
]

const PARA1 = Array.from({ length: 150 }, (_, i) => `p1w${i}`).join(' ')
const PARA2 = Array.from({ length: 150 }, (_, i) => `p2w${i}`).join(' ')
const LONG_SECTION = {
  id: 3,
  book_id: 'sira',
  parent_id: null,
  sort: 2,
  title: 'طويل',
  text: `${PARA1}\n\n${PARA2}`
}

beforeEach(() => {
  vi.stubGlobal('api', {
    listBooks: vi.fn().mockResolvedValue([{ id: 'sira', title: 'Sîret', author: 'İbn İshâk' }]),
    getBookSections: vi.fn().mockResolvedValue(SECTIONS),
    getBookProgress: vi.fn().mockResolvedValue(null),
    setBookProgress: vi.fn().mockResolvedValue(undefined),
    listSiraEvents: vi.fn().mockResolvedValue([{ id: 'uhud', name: 'Uhud Gazvesi', year_hijri: 3, place: 'Uhud' }]),
    getSiraEventSections: vi.fn().mockResolvedValue([SECTIONS[1]]),
    isBookmarked: vi.fn().mockResolvedValue(false),
    listNotes: vi.fn().mockResolvedValue([])
  })
})

describe('BookReader', () => {
  it('opens the first section when a book has no saved progress', async () => {
    render(<BookReader />)
    expect(await screen.findByRole('heading', { name: 'حديث الفيل' })).toBeInTheDocument()
    expect(screen.getByText('fil vakasi metni')).toBeInTheDocument()
  })

  it('selects a section from the table of contents and persists reading progress', async () => {
    render(<BookReader />)
    fireEvent.click(await screen.findByText('غزوة أحد'))

    expect(await screen.findByText('uhud metni')).toBeInTheDocument()
    expect(window.api.setBookProgress).toHaveBeenCalledWith('sira', 2)
  })

  it('jumps to the section narrating a siyer event from the event index', async () => {
    render(<BookReader />)
    fireEvent.click(await screen.findByText(/Uhud Gazvesi/))

    expect(await screen.findByText('uhud metni')).toBeInTheDocument()
  })

  it('jumps to an externally-requested book section (e.g. from Genel Arama)', async () => {
    render(<BookReader goTo={{ bookId: 'sira', sectionId: 2 }} />)

    expect(await screen.findByText('uhud metni')).toBeInTheDocument()
    expect(window.api.setBookProgress).toHaveBeenCalledWith('sira', 2)
  })

  it('shows no page controls for a short section that fits on one page', async () => {
    render(<BookReader />)
    fireEvent.click(await screen.findByText('غزوة أحد'))
    await screen.findByText('uhud metni')

    expect(screen.queryByRole('button', { name: /Sonraki sayfa/ })).not.toBeInTheDocument()
  })

  it('paginates a long section and turns pages with the next/previous buttons', async () => {
    vi.stubGlobal('api', {
      listBooks: vi.fn().mockResolvedValue([{ id: 'sira', title: 'Sîret', author: 'İbn İshâk' }]),
      getBookSections: vi.fn().mockResolvedValue([...SECTIONS, LONG_SECTION]),
      getBookProgress: vi.fn().mockResolvedValue(null),
      setBookProgress: vi.fn().mockResolvedValue(undefined),
      listSiraEvents: vi.fn().mockResolvedValue([]),
      isBookmarked: vi.fn().mockResolvedValue(false),
      listNotes: vi.fn().mockResolvedValue([])
    })
    render(<BookReader />)
    fireEvent.click(await screen.findByText('طويل'))

    expect(await screen.findByText(/p1w0/)).toBeInTheDocument()
    expect(screen.queryByText(/p2w0/)).not.toBeInTheDocument()
    expect(screen.getByText('Sayfa 1 / 2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Önceki sayfa/ })).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: /Sonraki sayfa/ }))

    expect(await screen.findByText(/p2w0/)).toBeInTheDocument()
    expect(screen.queryByText(/p1w0/)).not.toBeInTheDocument()
    expect(screen.getByText('Sayfa 2 / 2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Sonraki sayfa/ })).toBeDisabled()
  })

  it('resets to page 1 when switching to a different section', async () => {
    vi.stubGlobal('api', {
      listBooks: vi.fn().mockResolvedValue([{ id: 'sira', title: 'Sîret', author: 'İbn İshâk' }]),
      getBookSections: vi.fn().mockResolvedValue([...SECTIONS, LONG_SECTION]),
      getBookProgress: vi.fn().mockResolvedValue(null),
      setBookProgress: vi.fn().mockResolvedValue(undefined),
      listSiraEvents: vi.fn().mockResolvedValue([]),
      isBookmarked: vi.fn().mockResolvedValue(false),
      listNotes: vi.fn().mockResolvedValue([])
    })
    render(<BookReader />)
    fireEvent.click(await screen.findByText('طويل'))
    fireEvent.click(await screen.findByRole('button', { name: /Sonraki sayfa/ }))
    await screen.findByText(/p2w0/)

    fireEvent.click(screen.getByText('حديث الفيل'))
    await screen.findByText('fil vakasi metni')
    fireEvent.click(screen.getByText('طويل'))

    expect(await screen.findByText(/p1w0/)).toBeInTheDocument()
    expect(screen.getByText('Sayfa 1 / 2')).toBeInTheDocument()
  })

  it('filters books and categories when scoped to usul', async () => {
    vi.stubGlobal('api', {
      ...window.api,
      listBooks: vi.fn().mockResolvedValue([
        { id: 'sira', title: 'Sîret', author: 'İbn İshâk', category: 'Siyer' },
        { id: 'kavaid-kulliyye-mecelle', title: 'Mecelle 99 Kaide', author: 'Ahmed Cevdet Paşa', category: 'Fıkıh Usûlü' }
      ]),
      getBookSections: vi.fn().mockResolvedValue([
        { id: 10, book_id: 'kavaid-kulliyye-mecelle', parent_id: null, sort: 1, title: 'Madde 1', text: 'Mecelle metni' }
      ]),
      getBookProgress: vi.fn().mockResolvedValue(null)
    })
    render(<BookReader scope="usul" />)

    expect(await screen.findByText('Mecelle (99 Kaide)')).toBeInTheDocument()
    expect(screen.getByText('Usûlü\'ş-Şâşî')).toBeInTheDocument()
    expect(await screen.findByText('Mecelle metni')).toBeInTheDocument()
  })

  it('opens the interactive siyer timeline modal and filters by period without crashing', async () => {
    render(<BookReader scope="siyer" />)
    const openTimelineBtn = await screen.findByRole('button', { name: /Çizelge & Harita/i })
    fireEvent.click(openTimelineBtn)

    expect(await screen.findByText(/İnteraktif Siyer-i Nebî Zaman Çizelgesi/i)).toBeInTheDocument()
    const medineTab = screen.getByRole('button', { name: /Medine — Kuruluş & Gazveler/i })
    fireEvent.click(medineTab)
    expect(screen.getByText(/#1 3\. Hicrî Yıl/i)).toBeInTheDocument()
  })

  it('includes classical fiqh books when scoped to klasikler', async () => {
    vi.stubGlobal('api', {
      ...window.api,
      listBooks: vi.fn().mockResolvedValue([
        { id: 'al-hidaya-marghinani', title: 'el-Hidâye', author: 'Merğînânî', category: 'Fıkıh', mezhep: 'Hanefî' },
        { id: 'bidayat-al-hidaya', title: 'Bidâyetü\'l-Hidâye', author: 'İmam Gazzâlî', category: 'Ahlâk' }
      ]),
      getBookSections: vi.fn().mockResolvedValue(SECTIONS),
      getBookProgress: vi.fn().mockResolvedValue(null)
    })
    render(<BookReader scope="klasikler" />)

    expect(await screen.findByRole('button', { name: 'Fıkıh' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Fıkıh' }))
    expect(await screen.findByRole('button', { name: 'Hanefî Fıkhı' })).toBeInTheDocument()
  })

  it('translates an Arabic word or paragraph on click and shows Turkish meaning + word breakdown', async () => {
    vi.stubGlobal('api', {
      ...window.api,
      listBooks: vi.fn().mockResolvedValue([{ id: 'usul-al-shashi', title: 'Usûlü’ş-Şâşî', author: 'Şâşî', category: 'Fıkıh Usûlü' }]),
      getBookSections: vi.fn().mockResolvedValue([
        {
          id: 1,
          book_id: 'usul-al-shashi',
          parent_id: null,
          sort: 0,
          title: 'Bâbu’l-Hâs ve’l-Âm',
          text: '【Tam Türkçe Metin】\nFıkıh usulünün temeli dört delildir.\n\n【Arapça Orijinal Metin】\nأصول الفقه أربعة كتاب الله وسنة رسوله'
        }
      ]),
      getBookProgress: vi.fn().mockResolvedValue(null),
      searchDictionary: vi.fn().mockResolvedValue([
        { headword_ar: 'فقه', meaning_tr: 'Fıkıh; derin anlayış', source: 'Fıkıh Usûlü Istılahları' }
      ]),
      searchMufredat: vi.fn().mockResolvedValue([]),
      translateArabicText: vi.fn().mockResolvedValue({
        original_ar: 'أصول الفقه أربعة كتاب الله وسنة رسوله',
        translation_tr: 'Fıkhın asılları dörttür: Allah’ın Kitabı ve Resûlünün Sünneti.',
        word_by_word: [
          { word_ar: 'أصول', meaning_tr: 'Usûl; kökler, şerî deliller', source: 'Fıkıh Usûlü Istılahları' },
          { word_ar: 'الفقه', meaning_tr: 'Fıkıh; şerî hükümler ilmi', source: 'Fıkıh Usûlü Istılahları' }
        ],
        mufredat_notes: [],
        source: 'Tam Cümle Tercümesi + Kelime Çözümlemesi'
      })
    })

    render(<BookReader scope="usul" />)
    expect(await screen.findByText(/Fıkıh usulünün temeli dört delildir/)).toBeInTheDocument()

    const analyzeBtn = await screen.findByRole('button', { name: /Bu Cümleyi \/ Paragrafı Çözümle/i })
    fireEvent.click(analyzeBtn)

    expect(await screen.findByText(/Fıkhın asılları dörttür: Allah’ın Kitabı ve Resûlünün Sünneti/)).toBeInTheDocument()
    expect(screen.getByText(/Usûl; kökler, şerî deliller/)).toBeInTheDocument()
  })
})

describe('parseBilingualSection', () => {
  it('separates 【Tam Türkçe Metin】 and 【Arapça Orijinal Metin】 cleanly without leaking Turkish into Arabic', () => {
    const raw = `【Tam Türkçe Metin】\nBirinci Türkçe paragraf.\n\n【Arapça Orijinal Metin】\nبسم الله الرحمن الرحيم\n\nİkinci Türkçe paragraf.`
    const parsed = parseBilingualSection(raw)
    expect(parsed.isBilingual).toBe(true)
    expect(parsed.arabicParagraphs).toEqual(['بسم الله الرحمن الرحيم'])
    expect(parsed.turkishParagraphs).toEqual(['Birinci Türkçe paragraf.', 'İkinci Türkçe paragraf.'])
  })
})

describe('paginateText', () => {
  it('returns a single empty page for empty text', () => {
    expect(paginateText('')).toEqual([''])
  })

  it('keeps short text on a single page', () => {
    expect(paginateText('birkaç kelimelik kısa metin')).toEqual(['birkaç kelimelik kısa metin'])
  })

  it('splits at a paragraph boundary once the word budget is exceeded', () => {
    const para1 = Array.from({ length: 3 }, (_, i) => `a${i}`).join(' ')
    const para2 = Array.from({ length: 3 }, (_, i) => `b${i}`).join(' ')
    expect(paginateText(`${para1}\n\n${para2}`, 4)).toEqual([para1, para2])
  })

  it('splits a single paragraph longer than one page into word-sized chunks', () => {
    const words = Array.from({ length: 10 }, (_, i) => `w${i}`)
    expect(paginateText(words.join(' '), 4)).toEqual([
      words.slice(0, 4).join(' '),
      words.slice(4, 8).join(' '),
      words.slice(8, 10).join(' ')
    ])
  })
})
