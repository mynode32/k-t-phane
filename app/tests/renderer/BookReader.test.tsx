// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BookReader } from '../../src/renderer/src/components/BookReader'

const SECTIONS = [
  { id: 1, book_id: 'sira', parent_id: null, sort: 0, title: 'حديث الفيل', text: 'fil vakasi metni' },
  { id: 2, book_id: 'sira', parent_id: null, sort: 1, title: 'غزوة أحد', text: 'uhud metni' }
]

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
})
