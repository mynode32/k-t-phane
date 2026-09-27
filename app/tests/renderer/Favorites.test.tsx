// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Favorites } from '../../src/renderer/src/components/Favorites'

beforeEach(() => {
  vi.stubGlobal('api', {
    listBookmarks: vi.fn().mockResolvedValue([
      { id: 1, target_type: 'ayah', target_id: '1:1', label: '1:1', preview: 'بِسْمِ اللَّهِ', created_at: 'x' },
      {
        id: 2,
        target_type: 'hadith',
        target_id: 'bukhari:1',
        label: 'Sahîh-i Buhârî — No. 1',
        preview: 'حديث الأول',
        created_at: 'x'
      },
      {
        id: 3,
        target_type: 'book_section',
        target_id: 'sira:1',
        label: 'Sîret — حديث الفيل',
        preview: 'fil vakasi metni',
        created_at: 'x'
      }
    ]),
    listAllNotes: vi.fn().mockResolvedValue([
      {
        id: 10,
        target_type: 'ayah',
        target_id: '1:2',
        text: 'test notu',
        created_at: 'x',
        label: '1:2',
        preview: 'الرحمن الرحيم'
      }
    ]),
    listRecentlyRead: vi.fn().mockResolvedValue([
      { book_id: 'quran', title: "Kur'an-ı Kerim", position: JSON.stringify({ surah: 2, ayah: 5 }), updated_at: 'x' },
      { book_id: 'sira', title: 'Sîret', position: '2', updated_at: 'y' }
    ])
  })
})

function renderFavorites(overrides: Partial<Parameters<typeof Favorites>[0]> = {}): ReturnType<typeof render> {
  return render(
    <Favorites onGoToAyah={vi.fn()} onGoToHadith={vi.fn()} onGoToBookSection={vi.fn()} {...overrides} />
  )
}

describe('Favorites', () => {
  it('lists bookmarks, notes, and recently-read items', async () => {
    renderFavorites()
    expect(await screen.findByText('بِسْمِ اللَّهِ')).toBeInTheDocument()
    expect(screen.getByText('test notu')).toBeInTheDocument()
    expect(screen.getByText("Kur'an-ı Kerim")).toBeInTheDocument()
    expect(screen.getByText('Sîret')).toBeInTheDocument()
  })

  it('navigates to an ayah bookmark', async () => {
    const onGoToAyah = vi.fn()
    renderFavorites({ onGoToAyah })
    await screen.findByText('بِسْمِ اللَّهِ')
    fireEvent.click(screen.getAllByRole('button', { name: 'Git' })[0])
    expect(onGoToAyah).toHaveBeenCalledWith(1, 1)
  })

  it('navigates to a hadith bookmark', async () => {
    const onGoToHadith = vi.fn()
    renderFavorites({ onGoToHadith })
    await screen.findByText('حديث الأول')
    fireEvent.click(screen.getAllByRole('button', { name: 'Git' })[1])
    expect(onGoToHadith).toHaveBeenCalledWith('bukhari', 1)
  })

  it('navigates to a book section bookmark', async () => {
    const onGoToBookSection = vi.fn()
    renderFavorites({ onGoToBookSection })
    await screen.findByText('fil vakasi metni')
    fireEvent.click(screen.getAllByRole('button', { name: 'Git' })[2])
    expect(onGoToBookSection).toHaveBeenCalledWith('sira', 1)
  })

  it('resumes reading from a recently-read Qur\'an position', async () => {
    const onGoToAyah = vi.fn()
    renderFavorites({ onGoToAyah })
    fireEvent.click(await screen.findAllByRole('button', { name: 'Devam et' }).then((btns) => btns[0]))
    expect(onGoToAyah).toHaveBeenCalledWith(2, 5)
  })

  it('resumes reading from a recently-read book position', async () => {
    const onGoToBookSection = vi.fn()
    renderFavorites({ onGoToBookSection })
    const buttons = await screen.findAllByRole('button', { name: 'Devam et' })
    fireEvent.click(buttons[1])
    expect(onGoToBookSection).toHaveBeenCalledWith('sira', 2)
  })
})
