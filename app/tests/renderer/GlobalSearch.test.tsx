// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { GlobalSearch } from '../../src/renderer/src/components/GlobalSearch'

beforeEach(() => {
  vi.stubGlobal('api', {
    globalSearch: vi.fn().mockResolvedValue({
      ayahs: [{ surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ' }],
      tafsirs: [{ source_id: 'ibnkathir', source_title: 'İbn Kesîr', surah: 1, ayah: 1, text: 'Besmele tefsiri' }],
      hadiths: [{ book_id: 'bukhari', hadith_number: 1, section_number: 1, text_ar: 'حديث الأول' }],
      bookSections: [{ id: 3, book_id: 'sira', parent_id: null, sort: 0, title: 'حديث الفيل', text: 'fil vakasi metni' }],
      totals: { ayahs: 1, tafsirs: 1, hadiths: 1, bookSections: 1 }
    })
  })
})

function renderSearch(overrides: Partial<Parameters<typeof GlobalSearch>[0]> = {}): ReturnType<typeof render> {
  return render(
    <GlobalSearch
      onGoToAyah={vi.fn()}
      onGoToHadith={vi.fn()}
      onGoToBookSection={vi.fn()}
      {...overrides}
    />
  )
}

describe('GlobalSearch', () => {
  it('searches across the whole library and groups results by kind', async () => {
    renderSearch()
    fireEvent.change(screen.getByPlaceholderText('Kütüphanede ara…'), { target: { value: 'بسم' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    expect(
      await screen.findByText((_text, element) => element?.tagName === 'P' && element.textContent === 'بِسْمِ اللَّهِ')
    ).toBeInTheDocument()
    expect(screen.getByText('Besmele tefsiri')).toBeInTheDocument()
    expect(screen.getByText('حديث الأول')).toBeInTheDocument()
    expect(screen.getByText('fil vakasi metni')).toBeInTheDocument()
  })

  it("navigates to a Qur'an result via the provided callback", async () => {
    const onGoToAyah = vi.fn()
    renderSearch({ onGoToAyah })
    fireEvent.change(screen.getByPlaceholderText('Kütüphanede ara…'), { target: { value: 'بسم' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    fireEvent.click(await screen.findByRole('button', { name: /1:1/ }))
    expect(onGoToAyah).toHaveBeenCalledWith(1, 1)
  })

  it('navigates to a hadith result via the provided callback', async () => {
    const onGoToHadith = vi.fn()
    renderSearch({ onGoToHadith })
    fireEvent.change(screen.getByPlaceholderText('Kütüphanede ara…'), { target: { value: 'بسم' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    await screen.findByText('حديث الأول')
    const gitButtons = screen.getAllByRole('button', { name: 'Git' })
    fireEvent.click(gitButtons[1])
    expect(onGoToHadith).toHaveBeenCalledWith('bukhari', 1)
  })

  it('navigates to a book section result via the provided callback', async () => {
    const onGoToBookSection = vi.fn()
    renderSearch({ onGoToBookSection })
    fireEvent.change(screen.getByPlaceholderText('Kütüphanede ara…'), { target: { value: 'بسم' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    await screen.findByText('fil vakasi metni')
    const gitButtons = screen.getAllByRole('button', { name: 'Git' })
    fireEvent.click(gitButtons[gitButtons.length - 1])
    expect(onGoToBookSection).toHaveBeenCalledWith('sira', 3)
  })

  it('shows a no-results message when nothing matches', async () => {
    vi.stubGlobal('api', {
      globalSearch: vi.fn().mockResolvedValue({ ayahs: [], tafsirs: [], hadiths: [], bookSections: [] })
    })
    renderSearch()
    fireEvent.change(screen.getByPlaceholderText('Kütüphanede ara…'), { target: { value: 'yoktur' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    expect(await screen.findByText('Sonuç bulunamadı.')).toBeInTheDocument()
  })

  it('highlights the matched term inside a result', async () => {
    renderSearch()
    fireEvent.change(screen.getByPlaceholderText('Kütüphanede ara…'), { target: { value: 'بسم' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    await screen.findByText('fil vakasi metni')
    const mark = document.querySelector('mark')
    expect(mark).not.toBeNull()
    expect(mark?.textContent).toBe('بِسْمِ')
  })

  it('shows the real match total and loads more results when asked', async () => {
    const globalSearch = vi.fn().mockResolvedValue({
      ayahs: [{ surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ' }],
      tafsirs: [],
      hadiths: [],
      bookSections: [],
      totals: { ayahs: 120, tafsirs: 0, hadiths: 0, bookSections: 0 }
    })
    vi.stubGlobal('api', { globalSearch })
    renderSearch()
    fireEvent.change(screen.getByPlaceholderText('Kütüphanede ara…'), { target: { value: 'بسم' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    expect(await screen.findByText(/Kur'an \(120\)/)).toBeInTheDocument()
    expect(globalSearch).toHaveBeenLastCalledWith('بسم', 25)

    fireEvent.click(screen.getByRole('button', { name: /Daha fazla göster/ }))
    await waitFor(() => expect(globalSearch).toHaveBeenLastCalledWith('بسم', 50))
  })
})
