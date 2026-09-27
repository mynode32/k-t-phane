// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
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
        {
          source_id: 'tabari',
          title: "Câmiu'l-Beyân",
          author: 'Taberî',
          text: 'Taberî tefsiri metni',
          mezhep: 'Ehl-i Sünnet'
        },
        {
          source_id: 'ibnkathir',
          title: "Tefsîru'l-Kur'âni'l-Azîm",
          author: 'İbn Kesîr',
          text: 'İbn Kesîr tefsiri metni',
          mezhep: 'Ehl-i Sünnet'
        }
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

  it('filters tafsirs by mezhep using the tag checkboxes', async () => {
    vi.stubGlobal('api', {
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        {
          source_id: 'tabari',
          title: "Câmiu'l-Beyân",
          author: 'Taberî',
          text: 'Taberî tefsiri metni',
          mezhep: 'Ehl-i Sünnet'
        },
        {
          source_id: 'zamakhshari',
          title: 'el-Keşşâf',
          author: 'Zemahşerî',
          text: 'Zemahşerî tefsiri metni',
          mezhep: "Mu'tezile"
        }
      ])
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    await screen.findByText('Taberî tefsiri metni')
    expect(screen.getByText('Zemahşerî tefsiri metni')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('checkbox', { name: "Mu'tezile" }))

    expect(screen.queryByText('Zemahşerî tefsiri metni')).not.toBeInTheDocument()
    expect(screen.getByText('Taberî tefsiri metni')).toBeInTheDocument()
  })

  it('builds an AI summarize prompt from the visible tafsirs, respecting the mezhep filter', async () => {
    vi.stubGlobal('api', {
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî metni', mezhep: 'Ehl-i Sünnet' },
        { source_id: 'zamakhshari', title: 'el-Keşşâf', author: 'Zemahşerî', text: 'Zemahşerî metni', mezhep: "Mu'tezile" }
      ])
    })
    const onSummarize = vi.fn()
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} onSummarize={onSummarize} />)
    await screen.findByText('Taberî metni')

    fireEvent.click(screen.getByRole('checkbox', { name: "Mu'tezile" }))
    fireEvent.click(screen.getByRole('button', { name: 'Yapay Zekâ ile Özetle' }))

    const prompt = onSummarize.mock.calls[0][0] as string
    expect(prompt).toContain('1:1')
    expect(prompt).toContain('Taberî metni')
    expect(prompt).not.toContain('Zemahşerî metni')
  })
})
