// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TafsirCompare } from '../../src/renderer/src/components/TafsirCompare'

describe('TafsirCompare', () => {
  it('prompts to pick an ayah when nothing is selected', () => {
    render(<TafsirCompare selected={null} />)
    expect(screen.getByText('Karşılaştırmak için sol taraftan bir ayet seçin.')).toBeInTheDocument()
  })

  it('renders each tafsir side by side once an ayah is selected', async () => {
    vi.stubGlobal('api', {
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî tefsiri metni' },
        { source_id: 'ibnkathir', title: 'Tefsîru\'l-Kur\'âni\'l-Azîm', author: 'İbn Kesîr', text: 'İbn Kesîr tefsiri metni' }
      ])
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    const first = await screen.findByText('Taberî tefsiri metni')
    expect(first).toBeInTheDocument()
    expect(screen.getByText('İbn Kesîr tefsiri metni')).toBeInTheDocument()
    // Tafsir entries carry \n paragraph breaks; without preserving whitespace
    // they collapse into a single unreadable block of text.
    expect(first).toHaveClass('whitespace-pre-line')
  })

  it('shows a not-found message when no source has this ayah', async () => {
    vi.stubGlobal('api', { getTafsirsForAyah: vi.fn().mockResolvedValue([]) })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    await waitFor(() =>
      expect(screen.getByText('Bu ayet için seçili kaynaklarda tefsir bulunamadı.')).toBeInTheDocument()
    )
  })
})
