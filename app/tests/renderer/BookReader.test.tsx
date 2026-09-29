// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BookReader, paginateText } from '../../src/renderer/src/components/BookReader'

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
  it('loads the first book and restores no progress by showing the table of contents prompt', async () => {
    render(<BookReader />)
    expect(await screen.findByText('حديث الفيل')).toBeInTheDocument()
    expect(screen.getByText('Soldan bir bölüm seçin.')).toBeInTheDocument()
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
