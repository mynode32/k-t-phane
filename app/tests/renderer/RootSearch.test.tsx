// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RootSearch } from '../../src/renderer/src/components/RootSearch'

beforeEach(() => {
  vi.stubGlobal('api', {
    searchByRoot: vi.fn().mockResolvedValue([
      { surah: 1, ayah: 1, word_position: 2, text_ar: 'ٱللَّهِ' },
      { surah: 2, ayah: 255, word_position: 3, text_ar: 'ٱللَّهُ' }
    ])
  })
})

describe('RootSearch', () => {
  it('searches by root and lists every occurrence', async () => {
    render(<RootSearch onGoToAyah={vi.fn()} />)
    fireEvent.change(screen.getByPlaceholderText('Kök yazın (ör. كتب)…'), { target: { value: 'أله' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    expect(window.api.searchByRoot).toHaveBeenCalledWith('أله')
    expect(await screen.findByText('ٱللَّهِ')).toBeInTheDocument()
    expect(screen.getByText('ٱللَّهُ')).toBeInTheDocument()
  })

  it('navigates to an occurrence via the provided callback', async () => {
    const onGoToAyah = vi.fn()
    render(<RootSearch onGoToAyah={onGoToAyah} />)
    fireEvent.change(screen.getByPlaceholderText('Kök yazın (ör. كتب)…'), { target: { value: 'أله' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    fireEvent.click(await screen.findByRole('button', { name: /255/ }))
    expect(onGoToAyah).toHaveBeenCalledWith(2, 255)
  })

  it('auto-searches when given an initial root (e.g. from a Qur\'an word click)', async () => {
    render(<RootSearch onGoToAyah={vi.fn()} initialRoot="أله" />)

    expect(await screen.findByText('ٱللَّهِ')).toBeInTheDocument()
    expect(window.api.searchByRoot).toHaveBeenCalledWith('أله')
  })

  it('shows a no-results message when nothing matches', async () => {
    vi.stubGlobal('api', { searchByRoot: vi.fn().mockResolvedValue([]) })
    render(<RootSearch onGoToAyah={vi.fn()} />)
    fireEvent.change(screen.getByPlaceholderText('Kök yazın (ör. كتب)…'), { target: { value: 'yoktur' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    expect(await screen.findByText('Bu kökten Kur\'an\'da bir kelime bulunamadı.')).toBeInTheDocument()
  })
})
