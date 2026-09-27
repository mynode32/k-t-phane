// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TafsirCompare } from '../../src/renderer/src/components/TafsirCompare'

// Mirrors the real IPC round-trip: registers the onAiChatChunk callback,
// then delivers `reply` through it once aiChatStream is invoked.
function streamingChatMock(reply: string): { aiChatStream: ReturnType<typeof vi.fn>; onAiChatChunk: ReturnType<typeof vi.fn> } {
  let chunkCallback: ((delta: string) => void) | null = null
  const onAiChatChunk = vi.fn((cb: (delta: string) => void) => {
    chunkCallback = cb
    return vi.fn()
  })
  const aiChatStream = vi.fn().mockImplementation(async () => {
    chunkCallback?.(reply)
    return reply
  })
  return { aiChatStream, onAiChatChunk }
}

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
          mezhep: 'Ehl-i Sünnet', language: 'ar'
        },
        {
          source_id: 'ibnkathir',
          title: "Tefsîru'l-Kur'âni'l-Azîm",
          author: 'İbn Kesîr',
          text: 'İbn Kesîr tefsiri metni',
          mezhep: 'Ehl-i Sünnet', language: 'ar'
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

  it('renders a Turkish tafsir with a TR badge, LTR text, and no AI-translate button', async () => {
    vi.stubGlobal('api', {
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        {
          source_id: 'tr-tefsir-celaleyn',
          title: 'Celâleyn Tefsiri',
          author: 'Celâlü’d-dîn el-Mahallî, Celâlü’d-dîn es-Suyûtî',
          text: 'Rahmân ve Rahîm olan Allah’ın ismiyle.',
          mezhep: 'Ehl-i Sünnet',
          language: 'tr'
        }
      ])
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    const text = await screen.findByText('Rahmân ve Rahîm olan Allah’ın ismiyle.')
    expect(text).toBeInTheDocument()
    expect(text).not.toHaveAttribute('dir', 'rtl')
    expect(screen.getByText('TR')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Türkçeye Çevir (yapay zekâ)' })).not.toBeInTheDocument()
  })

  it('shows imported meals and lets the reader hide one without hiding the others', async () => {
    vi.stubGlobal('api', {
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî tefsiri metni', mezhep: null , language: 'ar'}
      ]),
      getMealsForAyah: vi.fn().mockResolvedValue([
        {
          source_id: 'elmalili-hamdi-yazir', title: 'Hak Dini Kur’an Dili - Meal', translator: 'Elmalılı Hamdi Yazır',
          origin_url: 'https://example.test/elmalili', license_note: 'Public domain (kaynak: Tanzil).',
          text: 'Elmalılı meal metni'
        },
        {
          source_id: 'diyanet', title: 'Kur’an-ı Kerim Meali', translator: 'Diyanet İşleri Başkanlığı',
          origin_url: 'https://example.test/diyanet', license_note: 'Kaynak deposunun lisansı doğrulanmalıdır.',
          text: 'Diyanet meal metni'
        }
      ])
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    expect(await screen.findByText('Elmalılı meal metni')).toBeInTheDocument()
    expect(screen.getByText('Diyanet meal metni')).toBeInTheDocument()
    // the per-meal license note must be visible, not just linked away to --
    // it's the whole point of tracking it (see queries.ts's MealEntry doc)
    expect(screen.getByText(/Public domain/)).toBeInTheDocument()
    expect(screen.getByText(/lisansı doğrulanmalıdır/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Diyanet İşleri Başkanlığı' }))
    expect(screen.queryByText('Diyanet meal metni')).not.toBeInTheDocument()
    expect(screen.getByText('Elmalılı meal metni')).toBeInTheDocument()
  })

  it('filters tafsirs by mezhep using the tag checkboxes', async () => {
    vi.stubGlobal('api', {
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        {
          source_id: 'tabari',
          title: "Câmiu'l-Beyân",
          author: 'Taberî',
          text: 'Taberî tefsiri metni',
          mezhep: 'Ehl-i Sünnet', language: 'ar'
        },
        {
          source_id: 'zamakhshari',
          title: 'el-Keşşâf',
          author: 'Zemahşerî',
          text: 'Zemahşerî tefsiri metni',
          mezhep: "Mu'tezile", language: 'ar'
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
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî metni', mezhep: 'Ehl-i Sünnet' , language: 'ar'},
        { source_id: 'zamakhshari', title: 'el-Keşşâf', author: 'Zemahşerî', text: 'Zemahşerî metni', mezhep: "Mu'tezile" , language: 'ar'}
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

  it('streams a Turkish AI translation of one tafsir, with a not-a-source disclaimer', async () => {
    const { aiChatStream, onAiChatChunk } = streamingChatMock('Taberî metninin Türkçe çevirisi.')
    vi.stubGlobal('api', {
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî metni', mezhep: null , language: 'ar'}
      ]),
      listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
      aiChatStream,
      onAiChatChunk
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    await screen.findByText('Taberî metni')

    fireEvent.click(screen.getByRole('button', { name: 'Türkçeye Çevir (yapay zekâ)' }))

    expect(await screen.findByText('Taberî metninin Türkçe çevirisi.')).toBeInTheDocument()
    expect(screen.getByText(/doğrulamadan güvenmeyin/)).toBeInTheDocument()
    const sentMessages = aiChatStream.mock.calls[0][1] as { role: string; content: string }[]
    expect(sentMessages.find((m) => m.role === 'user')?.content).toBe('Taberî metni')
  })

  it('shows a graceful error when translation fails (e.g. Ollama not running)', async () => {
    vi.stubGlobal('api', {
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî metni', mezhep: null , language: 'ar'}
      ]),
      listAiModels: vi.fn().mockRejectedValue(new Error('fetch failed')),
      aiChatStream: vi.fn(),
      onAiChatChunk: vi.fn()
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    await screen.findByText('Taberî metni')

    fireEvent.click(screen.getByRole('button', { name: 'Türkçeye Çevir (yapay zekâ)' }))

    expect(await screen.findByText(/Hata:/)).toBeInTheDocument()
  })

  it('disables every translate button while one translation is in flight', async () => {
    let resolveStream: (() => void) | null = null
    const aiChatStream = vi.fn().mockImplementation(
      () =>
        new Promise<string>((resolve) => {
          resolveStream = () => resolve('çeviri')
        })
    )
    vi.stubGlobal('api', {
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî metni', mezhep: null , language: 'ar'},
        { source_id: 'ibnkathir', title: "Tefsîru'l-Kur'âni'l-Azîm", author: 'İbn Kesîr', text: 'İbn Kesîr metni', mezhep: null , language: 'ar'}
      ]),
      listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
      aiChatStream,
      onAiChatChunk: vi.fn().mockReturnValue(vi.fn())
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    await screen.findByText('Taberî metni')

    const buttons = screen.getAllByRole('button', { name: 'Türkçeye Çevir (yapay zekâ)' })
    fireEvent.click(buttons[0])

    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Çevriliyor…' })).toHaveLength(1))
    expect(screen.getByRole('button', { name: 'Türkçeye Çevir (yapay zekâ)' })).toBeDisabled()

    resolveStream?.()
    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Türkçeye Çevir (yapay zekâ)' })).toHaveLength(2))
  })

  it('clears any translation when the selected ayah changes', async () => {
    const { aiChatStream, onAiChatChunk } = streamingChatMock('çeviri metni')
    vi.stubGlobal('api', {
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî metni', mezhep: null , language: 'ar'}
      ]),
      listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
      aiChatStream,
      onAiChatChunk
    })
    const { rerender } = render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    await screen.findByText('Taberî metni')
    fireEvent.click(screen.getByRole('button', { name: 'Türkçeye Çevir (yapay zekâ)' }))
    await screen.findByText('çeviri metni')

    rerender(<TafsirCompare selected={{ surah: 1, ayah: 2 }} />)

    await waitFor(() => expect(screen.queryByText('çeviri metni')).not.toBeInTheDocument())
  })
})
