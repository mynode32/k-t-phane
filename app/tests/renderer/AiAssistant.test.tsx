// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AiAssistant } from '../../src/renderer/src/components/AiAssistant'

beforeEach(() => {
  vi.stubGlobal('api', {
    listAiModels: vi.fn().mockResolvedValue([
      { name: 'qwen3:14b', capabilities: ['completion', 'tools'] },
      { name: 'bge-m3:latest', capabilities: ['embedding'] }
    ]),
    aiChat: vi.fn().mockResolvedValue('Yapay zekâ cevabı'),
    getAyahs: vi.fn().mockResolvedValue([
      { surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ', text_simple: 'بسم الله' }
    ]),
    getTafsirsForAyah: vi.fn().mockResolvedValue([
      { source_id: 'ibnkathir', title: 'İbn Kesîr', author: 'İbn Kesîr', text: 'Besmele tefsiri', mezhep: null }
    ])
  })
})

describe('AiAssistant', () => {
  it('only offers models with completion capability, not embedding-only ones', async () => {
    render(<AiAssistant selected={null} />)
    const select = (await screen.findByRole('combobox', { name: 'Model seç' })) as HTMLSelectElement
    const optionLabels = Array.from(select.options).map((o) => o.value)
    expect(optionLabels).toEqual(['qwen3:14b'])
  })

  it('sends a free-form message and shows the assistant reply', async () => {
    render(<AiAssistant selected={null} />)
    await screen.findByRole('combobox', { name: 'Model seç' })

    fireEvent.change(screen.getByPlaceholderText('Bir şey sorun…'), { target: { value: 'Selam' } })
    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }))

    expect(await screen.findByText('Yapay zekâ cevabı')).toBeInTheDocument()
    expect(screen.getByText('Selam')).toBeInTheDocument()
  })

  it('includes the selected ayah and its tefsirs as grounding context when the checkbox is on', async () => {
    const aiChat = vi.fn().mockResolvedValue('Bağlamlı cevap')
    vi.stubGlobal('api', {
      listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
      aiChat,
      getAyahs: vi.fn().mockResolvedValue([{ surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ', text_simple: 'بسم الله' }]),
      getTafsirsForAyah: vi
        .fn()
        .mockResolvedValue([{ source_id: 'ibnkathir', title: 'İbn Kesîr', author: null, text: 'Besmele tefsiri', mezhep: null }])
    })
    render(<AiAssistant selected={{ surah: 1, ayah: 1 }} />)
    await screen.findByRole('combobox', { name: 'Model seç' })

    fireEvent.click(screen.getByRole('checkbox', { name: /seçili ayeti bağlam olarak kullan/i }))
    fireEvent.change(screen.getByPlaceholderText('Bir şey sorun…'), { target: { value: 'Bu ayet ne anlatıyor?' } })
    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }))

    await screen.findByText('Bağlamlı cevap')
    const sentMessages = aiChat.mock.calls[0][1] as { role: string; content: string }[]
    const systemContent = sentMessages
      .filter((m) => m.role === 'system')
      .map((m) => m.content)
      .join('\n')
    expect(systemContent).toContain('بِسْمِ اللَّهِ')
    expect(systemContent).toContain('Besmele tefsiri')
  })

  it('shows a friendly disabled state, not a crash, when Ollama isn\'t reachable', async () => {
    vi.stubGlobal('api', {
      listAiModels: vi.fn().mockRejectedValue(new Error('fetch failed')),
      aiChat: vi.fn(),
      getAyahs: vi.fn(),
      getTafsirsForAyah: vi.fn()
    })
    render(<AiAssistant selected={null} />)

    expect(await screen.findByText(/Ollama çalışmıyor/)).toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Model seç' })).not.toBeInTheDocument()
  })

  it('always shows the fixed disclaimer about AI answers and fatwas', async () => {
    render(<AiAssistant selected={null} />)
    expect(
      await screen.findByText('Yapay zekâ hata yapabilir, kaynağı kontrol edin. Fetva yerine geçmez.')
    ).toBeInTheDocument()
  })
})
