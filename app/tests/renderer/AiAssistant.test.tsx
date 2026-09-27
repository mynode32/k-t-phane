// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AiAssistant } from '../../src/renderer/src/components/AiAssistant'

// Simulates the main process streaming a reply back in one chunk: registers
// the onAiChatChunk callback, then delivers `reply` through it once
// aiChatStream is invoked, exactly like the real IPC round-trip does.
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

beforeEach(() => {
  vi.stubGlobal('api', {
    listAiModels: vi.fn().mockResolvedValue([
      { name: 'qwen3:14b', capabilities: ['completion', 'tools'] },
      { name: 'bge-m3:latest', capabilities: ['embedding'] }
    ]),
    ...streamingChatMock('Yapay zekâ cevabı'),
    listChatHistory: vi.fn().mockResolvedValue([]),
    addChatMessage: vi.fn().mockResolvedValue(undefined),
    clearChatHistory: vi.fn().mockResolvedValue(undefined),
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

  it('restores previous chat history from user.db on mount', async () => {
    vi.stubGlobal('api', {
      listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
      ...streamingChatMock(''),
      listChatHistory: vi.fn().mockResolvedValue([
        { id: 1, role: 'user', content: 'Geçmiş soru', created_at: 'x' },
        { id: 2, role: 'assistant', content: 'Geçmiş cevap', created_at: 'x' }
      ]),
      addChatMessage: vi.fn(),
      clearChatHistory: vi.fn(),
      getAyahs: vi.fn(),
      getTafsirsForAyah: vi.fn()
    })
    render(<AiAssistant selected={null} />)

    expect(await screen.findByText('Geçmiş soru')).toBeInTheDocument()
    expect(screen.getByText('Geçmiş cevap')).toBeInTheDocument()
  })

  it('sends a free-form message, streams the reply in, and persists both turns', async () => {
    render(<AiAssistant selected={null} />)
    await screen.findByRole('combobox', { name: 'Model seç' })

    fireEvent.change(screen.getByPlaceholderText('Bir şey sorun…'), { target: { value: 'Selam' } })
    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }))

    expect(await screen.findByText('Yapay zekâ cevabı')).toBeInTheDocument()
    expect(screen.getByText('Selam')).toBeInTheDocument()
    expect(window.api.addChatMessage).toHaveBeenCalledWith('user', 'Selam')
    expect(window.api.addChatMessage).toHaveBeenCalledWith('assistant', 'Yapay zekâ cevabı')
  })

  it('clears the conversation and its persisted history on "Yeni Sohbet"', async () => {
    render(<AiAssistant selected={null} />)
    await screen.findByRole('combobox', { name: 'Model seç' })

    fireEvent.change(screen.getByPlaceholderText('Bir şey sorun…'), { target: { value: 'Selam' } })
    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }))
    await screen.findByText('Yapay zekâ cevabı')

    fireEvent.click(screen.getByRole('button', { name: 'Yeni Sohbet' }))

    expect(window.api.clearChatHistory).toHaveBeenCalled()
    expect(await screen.findByPlaceholderText('Bir şey sorun…')).toBeInTheDocument()
    expect(screen.queryByText('Selam')).not.toBeInTheDocument()
  })

  it('includes the selected ayah and its tefsirs as grounding context when the checkbox is on', async () => {
    const { aiChatStream, onAiChatChunk } = streamingChatMock('Bağlamlı cevap')
    vi.stubGlobal('api', {
      listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
      aiChatStream,
      onAiChatChunk,
      listChatHistory: vi.fn().mockResolvedValue([]),
      addChatMessage: vi.fn(),
      clearChatHistory: vi.fn(),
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
    const sentMessages = aiChatStream.mock.calls[0][1] as { role: string; content: string }[]
    const systemContent = sentMessages
      .filter((m) => m.role === 'system')
      .map((m) => m.content)
      .join('\n')
    expect(systemContent).toContain('بِسْمِ اللَّهِ')
    expect(systemContent).toContain('Besmele tefsiri')
  })

  it("shows a friendly disabled state, not a crash, when Ollama isn't reachable", async () => {
    vi.stubGlobal('api', {
      listAiModels: vi.fn().mockRejectedValue(new Error('fetch failed')),
      aiChatStream: vi.fn(),
      onAiChatChunk: vi.fn(),
      listChatHistory: vi.fn().mockResolvedValue([]),
      addChatMessage: vi.fn(),
      clearChatHistory: vi.fn(),
      getAyahs: vi.fn(),
      getTafsirsForAyah: vi.fn()
    })
    render(<AiAssistant selected={null} />)

    expect(await screen.findByText(/Ollama çalışmıyor/)).toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Model seç' })).not.toBeInTheDocument()
  })

  it('pre-fills the input with an initial prompt (e.g. from a Tefsir/Fıkıh "Özetle" button)', async () => {
    render(<AiAssistant selected={null} initialPrompt="Bu tefsirleri özetle: ..." />)
    await screen.findByRole('combobox', { name: 'Model seç' })

    expect(screen.getByPlaceholderText('Bir şey sorun…')).toHaveValue('Bu tefsirleri özetle: ...')
  })

  it('always shows the fixed disclaimer about AI answers and fatwas', async () => {
    render(<AiAssistant selected={null} />)
    expect(
      await screen.findByText('Yapay zekâ hata yapabilir, kaynağı kontrol edin. Fetva yerine geçmez.')
    ).toBeInTheDocument()
  })
})
