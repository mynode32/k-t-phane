// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HadithReader } from '../../src/renderer/src/components/HadithReader'

beforeEach(() => {
  vi.stubGlobal('api', {
    listHadithBooks: vi.fn().mockResolvedValue([
      { id: 'bukhari', title: 'Sahîh-i Buhârî', author: 'İmam Buhârî', death_year_hijri: 256, total_hadiths: 2 },
      { id: 'muslim', title: 'Sahîh-i Müslim', author: 'İmam Müslim', death_year_hijri: 261, total_hadiths: 1 }
    ]),
    getHadithSections: vi.fn().mockResolvedValue([{ section_number: 1, name: 'Revelation', hadith_first: 1, hadith_last: 2 }]),
    getHadiths: vi
      .fn()
      .mockResolvedValue([{ book_id: 'bukhari', hadith_number: 1, section_number: 1, text_ar: 'حديث الأول' }]),
    getHadithByNumber: vi.fn(),
    isBookmarked: vi.fn().mockResolvedValue(false),
    listNotes: vi.fn().mockResolvedValue([])
  })
})

describe('HadithReader', () => {
  it('loads the first book, its first section, and lists its hadiths', async () => {
    render(<HadithReader />)
    expect(await screen.findByText('Sahîh-i Buhârî', { exact: false })).toBeInTheDocument()
    expect(await screen.findByText('حديث الأول')).toBeInTheDocument()
  })

  it('shows the Turkish translation under the Arabic text when the hadith has one', async () => {
    vi.stubGlobal('api', {
      listHadithBooks: vi.fn().mockResolvedValue([
        { id: 'bukhari', title: 'Sahîh-i Buhârî', author: 'İmam Buhârî', death_year_hijri: 256, total_hadiths: 1 }
      ]),
      getHadithSections: vi.fn().mockResolvedValue([{ section_number: 1, name: 'Revelation', hadith_first: 1, hadith_last: 1 }]),
      getHadiths: vi
        .fn()
        .mockResolvedValue([
          {
            book_id: 'bukhari', hadith_number: 1, section_number: 1, text_ar: 'حديث الأول',
            text_tr: 'İlk hadisin Türkçesi', translation_source: 'Kontrollü Türkçe kaynak', translation_kind: 'source'
          }
        ]),
      getHadithByNumber: vi.fn(),
      isBookmarked: vi.fn().mockResolvedValue(false),
      listNotes: vi.fn().mockResolvedValue([])
    })
    render(<HadithReader />)

    expect(await screen.findByText('حديث الأول')).toBeInTheDocument()
    expect(screen.getByText('İlk hadisin Türkçesi')).toBeInTheDocument()
    expect(screen.getByText('Kaynak: Kontrollü Türkçe kaynak')).toBeInTheDocument()
  })

  it('jumps directly to a hadith by number', async () => {
    const getHadithByNumber = vi.fn().mockResolvedValue({
      book_id: 'bukhari',
      hadith_number: 7,
      section_number: 1,
      text_ar: 'yedinci hadis metni'
    })
    vi.stubGlobal('api', {
      listHadithBooks: vi.fn().mockResolvedValue([
        { id: 'bukhari', title: 'Sahîh-i Buhârî', author: 'İmam Buhârî', death_year_hijri: 256, total_hadiths: 2 }
      ]),
      getHadithSections: vi.fn().mockResolvedValue([]),
      getHadiths: vi.fn().mockResolvedValue([]),
      getHadithByNumber,
      isBookmarked: vi.fn().mockResolvedValue(false),
      listNotes: vi.fn().mockResolvedValue([])
    })
    render(<HadithReader />)

    fireEvent.change(await screen.findByPlaceholderText('Hadis no'), { target: { value: '7' } })
    fireEvent.click(screen.getByRole('button', { name: 'Git' }))

    expect(await screen.findByText('yedinci hadis metni')).toBeInTheDocument()
    expect(getHadithByNumber).toHaveBeenCalledWith('bukhari', 7)
  })

  it('jumps to an externally-requested hadith (e.g. from Genel Arama)', async () => {
    const getHadithByNumber = vi.fn().mockResolvedValue({
      book_id: 'muslim',
      hadith_number: 3,
      section_number: 1,
      text_ar: 'uçüncü hadis metni'
    })
    vi.stubGlobal('api', {
      listHadithBooks: vi.fn().mockResolvedValue([
        { id: 'bukhari', title: 'Sahîh-i Buhârî', author: 'İmam Buhârî', death_year_hijri: 256, total_hadiths: 2 },
        { id: 'muslim', title: 'Sahîh-i Müslim', author: 'İmam Müslim', death_year_hijri: 261, total_hadiths: 1 }
      ]),
      getHadithSections: vi.fn().mockResolvedValue([]),
      getHadiths: vi.fn().mockResolvedValue([]),
      getHadithByNumber,
      isBookmarked: vi.fn().mockResolvedValue(false),
      listNotes: vi.fn().mockResolvedValue([])
    })

    render(<HadithReader goTo={{ bookId: 'muslim', hadithNumber: 3 }} />)

    expect(await screen.findByText('uçüncü hadis metni')).toBeInTheDocument()
    expect(getHadithByNumber).toHaveBeenCalledWith('muslim', 3)
  })
})
