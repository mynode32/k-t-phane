// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { GlobalSearch } from '../../src/renderer/src/components/GlobalSearch'

beforeEach(() => {
  vi.stubGlobal('api', {
    globalSearch: vi.fn().mockResolvedValue({
      ayahs: [{ surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ' }],
      hadiths: [{ book_id: 'bukhari', hadith_number: 1, section_number: 1, text_ar: 'حديث الأول' }],
      bookSections: [{ id: 3, book_id: 'sira', parent_id: null, sort: 0, title: 'حديث الفيل', text: 'fil vakasi metni' }]
    })
  })
})

describe('GlobalSearch', () => {
  it('searches across the whole library and groups results by kind', async () => {
    render(<GlobalSearch onGoToAyah={vi.fn()} />)
    fireEvent.change(screen.getByPlaceholderText('Kütüphanede ara…'), { target: { value: 'بسم' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    expect(await screen.findByText('بِسْمِ اللَّهِ')).toBeInTheDocument()
    expect(screen.getByText('حديث الأول')).toBeInTheDocument()
    expect(screen.getByText('fil vakasi metni')).toBeInTheDocument()
  })

  it('navigates to a Qur\'an result via the provided callback', async () => {
    const onGoToAyah = vi.fn()
    render(<GlobalSearch onGoToAyah={onGoToAyah} />)
    fireEvent.change(screen.getByPlaceholderText('Kütüphanede ara…'), { target: { value: 'بسم' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    fireEvent.click(await screen.findByRole('button', { name: /1:1/ }))
    expect(onGoToAyah).toHaveBeenCalledWith(1, 1)
  })

  it('shows a no-results message when nothing matches', async () => {
    vi.stubGlobal('api', { globalSearch: vi.fn().mockResolvedValue({ ayahs: [], hadiths: [], bookSections: [] }) })
    render(<GlobalSearch onGoToAyah={vi.fn()} />)
    fireEvent.change(screen.getByPlaceholderText('Kütüphanede ara…'), { target: { value: 'yoktur' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    expect(await screen.findByText('Sonuç bulunamadı.')).toBeInTheDocument()
  })
})
