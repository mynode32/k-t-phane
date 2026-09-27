// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PersonalLibrary } from '../../src/renderer/src/components/PersonalLibrary'

const BOOK = {
  id: 1,
  title: 'Şerh-i Mevâkıf',
  file_path: 'C:\\kitaplar\\sherh.pdf',
  kind: 'pdf' as const,
  shelf: 'Kelâm',
  added_at: '2026-09-27T00:00:00.000Z'
}

beforeEach(() => {
  vi.stubGlobal('api', {
    listPersonalBooks: vi.fn().mockResolvedValue([BOOK]),
    pickAndAddPersonalBook: vi.fn().mockResolvedValue(null),
    removePersonalBook: vi.fn().mockResolvedValue(undefined),
    openPersonalBook: vi.fn().mockResolvedValue(undefined)
  })
})

describe('PersonalLibrary', () => {
  it('lists the personal shelf books with their kind and shelf tag', async () => {
    render(<PersonalLibrary />)
    expect(await screen.findByText('Şerh-i Mevâkıf')).toBeInTheDocument()
    expect(screen.getByText('PDF — Kelâm')).toBeInTheDocument()
  })

  it('picks a file, adds it, and refreshes the list', async () => {
    const listPersonalBooks = vi.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([BOOK])
    const pickAndAddPersonalBook = vi.fn().mockResolvedValue(BOOK)
    vi.stubGlobal('api', { listPersonalBooks, pickAndAddPersonalBook, removePersonalBook: vi.fn(), openPersonalBook: vi.fn() })

    render(<PersonalLibrary />)
    expect(await screen.findByText('Henüz eklenmiş bir kitap yok.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Dosya Ekle' }))

    expect(await screen.findByText('Şerh-i Mevâkıf')).toBeInTheDocument()
    expect(pickAndAddPersonalBook).toHaveBeenCalled()
  })

  it('opens a book with the OS default viewer', async () => {
    render(<PersonalLibrary />)
    fireEvent.click(await screen.findByRole('button', { name: 'Aç' }))
    expect(window.api.openPersonalBook).toHaveBeenCalledWith('C:\\kitaplar\\sherh.pdf')
  })

  it('removes a book and refreshes the list', async () => {
    const listPersonalBooks = vi.fn().mockResolvedValueOnce([BOOK]).mockResolvedValueOnce([])
    vi.stubGlobal('api', {
      listPersonalBooks,
      pickAndAddPersonalBook: vi.fn(),
      removePersonalBook: vi.fn().mockResolvedValue(undefined),
      openPersonalBook: vi.fn()
    })

    render(<PersonalLibrary />)
    fireEvent.click(await screen.findByRole('button', { name: 'Kaldır' }))

    expect(await screen.findByText('Henüz eklenmiş bir kitap yok.')).toBeInTheDocument()
  })
})
