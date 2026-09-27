// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NotesBookmark } from '../../src/renderer/src/components/NotesBookmark'

beforeEach(() => {
  vi.stubGlobal('api', {
    isBookmarked: vi.fn().mockResolvedValue(false),
    addBookmark: vi.fn().mockResolvedValue(undefined),
    removeBookmark: vi.fn().mockResolvedValue(undefined),
    listNotes: vi.fn().mockResolvedValue([]),
    addNote: vi.fn(),
    deleteNote: vi.fn().mockResolvedValue(undefined)
  })
})

describe('NotesBookmark', () => {
  it('shows the current bookmark state and toggles it', async () => {
    render(<NotesBookmark targetType="ayah" targetId="1:1" />)

    expect(await screen.findByText('☆ Yer imi')).toBeInTheDocument()
    fireEvent.click(screen.getByText('☆ Yer imi'))

    expect(window.api.addBookmark).toHaveBeenCalledWith('ayah', '1:1')
    expect(await screen.findByText('★ Yer imi')).toBeInTheDocument()
  })

  it('removes an existing bookmark', async () => {
    vi.stubGlobal('api', {
      isBookmarked: vi.fn().mockResolvedValue(true),
      addBookmark: vi.fn(),
      removeBookmark: vi.fn().mockResolvedValue(undefined),
      listNotes: vi.fn().mockResolvedValue([]),
      addNote: vi.fn(),
      deleteNote: vi.fn()
    })
    render(<NotesBookmark targetType="ayah" targetId="1:1" />)

    fireEvent.click(await screen.findByText('★ Yer imi'))
    expect(window.api.removeBookmark).toHaveBeenCalledWith('ayah', '1:1')
    expect(await screen.findByText('☆ Yer imi')).toBeInTheDocument()
  })

  it('adds a note and shows it in the expanded list', async () => {
    const addNote = vi.fn().mockResolvedValue({
      id: 1,
      target_type: 'ayah',
      target_id: '1:1',
      text: 'Test notu',
      created_at: '2026-01-01T00:00:00.000Z'
    })
    vi.stubGlobal('api', {
      isBookmarked: vi.fn().mockResolvedValue(false),
      addBookmark: vi.fn(),
      removeBookmark: vi.fn(),
      listNotes: vi.fn().mockResolvedValue([]),
      addNote,
      deleteNote: vi.fn()
    })
    render(<NotesBookmark targetType="ayah" targetId="1:1" />)

    fireEvent.click(await screen.findByText('Not ekle'))
    fireEvent.change(screen.getByPlaceholderText('Not ekle…'), { target: { value: 'Test notu' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ekle' }))

    expect(addNote).toHaveBeenCalledWith('ayah', '1:1', 'Test notu')
    expect(await screen.findByText('Test notu')).toBeInTheDocument()
  })

  it('deletes an existing note', async () => {
    vi.stubGlobal('api', {
      isBookmarked: vi.fn().mockResolvedValue(false),
      addBookmark: vi.fn(),
      removeBookmark: vi.fn(),
      listNotes: vi.fn().mockResolvedValue([
        { id: 5, target_type: 'ayah', target_id: '1:1', text: 'Silinecek not', created_at: '2026-01-01T00:00:00.000Z' }
      ]),
      addNote: vi.fn(),
      deleteNote: vi.fn().mockResolvedValue(undefined)
    })
    render(<NotesBookmark targetType="ayah" targetId="1:1" />)

    fireEvent.click(await screen.findByText('Notlar (1)'))
    expect(await screen.findByText('Silinecek not')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Sil' }))
    expect(window.api.deleteNote).toHaveBeenCalledWith(5)
  })
})
