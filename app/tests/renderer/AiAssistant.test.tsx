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
  it('does not show the Evren option when cloud settings are incomplete', async () => {
    vi.stubGlobal('api', {
      listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
      ...streamingChatMock(''),
      listChatHistory: vi.fn().mockResolvedValue([]),
      getSetting: vi.fn().mockResolvedValue(''),
      setSetting: vi.fn(),
      addChatMessage: vi.fn(),
      clearChatHistory: vi.fn(),
      getAyahs: vi.fn(),
      getTafsirsForAyah: vi.fn()
    })
    render(<AiAssistant selected={null} />)
    const select = (await screen.findByRole('combobox')) as HTMLSelectElement
    expect(Array.from(select.options).some((option) => option.textContent?.includes('Evren'))).toBe(false)
  })

  it('shows and warns about a configured Evren cloud model', async () => {
    const settings = new Map([
      ['ai:cloud-base-url', 'https://example.test/v1/chat/completions'],
      ['ai:cloud-api-key', 'key-from-settings'],
      ['ai:cloud-model', 'auto']
    ])
    vi.stubGlobal('api', {
      listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
      ...streamingChatMock(''),
      listChatHistory: vi.fn().mockResolvedValue([]),
      getSetting: vi.fn((key: string) => Promise.resolve(settings.get(key) ?? null)),
      setSetting: vi.fn(),
      addChatMessage: vi.fn(),
      clearChatHistory: vi.fn(),
      getAyahs: vi.fn(),
      getTafsirsForAyah: vi.fn()
    })
    render(<AiAssistant selected={null} />)
    const select = (await screen.findByRole('combobox')) as HTMLSelectElement
    expect(await screen.findByText('Evren (bulut): auto')).toBeInTheDocument()
    fireEvent.change(select, { target: { value: '__evren_cloud__' } })
    expect(await screen.findByText(/Bu model bulutta çalışır/)).toBeInTheDocument()
  })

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

  it('grounds a selected ayah in the sources the user picked on the Tefsir screen', async () => {
    const { aiChatStream, onAiChatChunk } = streamingChatMock('Bağlamlı cevap')
    const getTafsirsForAyah = vi
      .fn()
      .mockResolvedValue([{ source_id: 'kurtubi', title: 'Kurtubî', author: null, text: 'Kurtubî tefsiri', mezhep: null }])
    vi.stubGlobal('api', {
      listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
      aiChatStream,
      onAiChatChunk,
      listChatHistory: vi.fn().mockResolvedValue([]),
      getSetting: vi.fn((key: string) =>
        Promise.resolve(key === 'tefsir:selected-sources' ? JSON.stringify(['kurtubi', 'razi']) : null)
      ),
      setSetting: vi.fn(),
      addChatMessage: vi.fn(),
      clearChatHistory: vi.fn(),
      getAyahs: vi.fn().mockResolvedValue([{ surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ', text_simple: 'بسم الله' }]),
      getTafsirsForAyah
    })
    render(<AiAssistant selected={{ surah: 1, ayah: 1 }} />)
    await screen.findByRole('combobox', { name: 'Model seç' })

    fireEvent.click(screen.getByRole('checkbox', { name: /seçili ayeti bağlam olarak kullan/i }))
    fireEvent.change(screen.getByPlaceholderText('Bir şey sorun…'), { target: { value: 'Bu ayet ne anlatıyor?' } })
    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }))

    await screen.findByText('Bağlamlı cevap')
    expect(getTafsirsForAyah).toHaveBeenCalledWith(1, 1, ['kurtubi', 'razi'])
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

  describe('"Kütüphanede tüm kaynaklarda ara" (library-wide RAG)', () => {
    it('searches the library and grounds the AI reply in what it found, showing clickable sources', async () => {
      const { aiChatStream, onAiChatChunk } = streamingChatMock('Kudûrî\'de şöyle geçiyor: ...')
      const searchLibraryContext = vi.fn().mockResolvedValue({
        contextText: 'Kudûrî — كتاب الصلاة: Hanefî namaz metni',
        sources: [{ label: "Muhtasaru'l-Kudûrî — كتاب الصلاة", targetType: 'book_section', targetId: 'kuduri:1' }]
      })
      vi.stubGlobal('api', {
        listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
        aiChatStream,
        onAiChatChunk,
        listChatHistory: vi.fn().mockResolvedValue([]),
        addChatMessage: vi.fn(),
        clearChatHistory: vi.fn(),
        getAyahs: vi.fn(),
        getTafsirsForAyah: vi.fn(),
        searchLibraryContext
      })
      const onGoToBookSection = vi.fn()
      render(<AiAssistant selected={null} onGoToBookSection={onGoToBookSection} />)
      await screen.findByRole('combobox', { name: 'Model seç' })

      fireEvent.click(screen.getByRole('checkbox', { name: 'Kütüphanede tüm kaynaklarda ara' }))
      fireEvent.change(screen.getByPlaceholderText('Bir şey sorun…'), { target: { value: 'Namaz konusunu anlat' } })
      fireEvent.click(screen.getByRole('button', { name: 'Gönder' }))

      expect(await screen.findByText("Kudûrî'de şöyle geçiyor: ...", { exact: false })).toBeInTheDocument()
      expect(searchLibraryContext).toHaveBeenCalledWith('Namaz konusunu anlat')
      const systemMessages = (aiChatStream.mock.calls[0][1] as { role: string; content: string }[]).filter(
        (m) => m.role === 'system'
      )
      expect(systemMessages.some((m) => m.content.includes('Hanefî namaz metni'))).toBe(true)

      fireEvent.click(screen.getByRole('button', { name: /Muhtasaru'l-Kudûrî/ }))
      expect(onGoToBookSection).toHaveBeenCalledWith('kuduri', 1)
    })

    it('tells the user directly when nothing in the library matches, without calling the AI', async () => {
      const aiChatStream = vi.fn()
      vi.stubGlobal('api', {
        listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
        aiChatStream,
        onAiChatChunk: vi.fn(),
        listChatHistory: vi.fn().mockResolvedValue([]),
        addChatMessage: vi.fn(),
        clearChatHistory: vi.fn(),
        getAyahs: vi.fn(),
        getTafsirsForAyah: vi.fn(),
        searchLibraryContext: vi.fn().mockResolvedValue(null)
      })
      render(<AiAssistant selected={null} />)
      await screen.findByRole('combobox', { name: 'Model seç' })

      fireEvent.click(screen.getByRole('checkbox', { name: 'Kütüphanede tüm kaynaklarda ara' }))
      fireEvent.change(screen.getByPlaceholderText('Bir şey sorun…'), { target: { value: 'yarın hava nasıl' } })
      fireEvent.click(screen.getByRole('button', { name: 'Gönder' }))

      expect(await screen.findByText('Kütüphanede bu soruyla ilgili bir kaynak bulamadım.')).toBeInTheDocument()
      expect(aiChatStream).not.toHaveBeenCalled()
    })
  })

  it('lets the user stop a streaming reply', async () => {
    vi.stubGlobal('api', {
      listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
      // A reply that never resolves, so the stream stays "in progress".
      aiChatStream: vi.fn().mockImplementation(() => new Promise<string>(() => {})),
      onAiChatChunk: vi.fn(() => vi.fn()),
      listChatHistory: vi.fn().mockResolvedValue([]),
      addChatMessage: vi.fn(),
      clearChatHistory: vi.fn(),
      getAyahs: vi.fn(),
      getTafsirsForAyah: vi.fn()
    })
    render(<AiAssistant selected={null} />)
    await screen.findByRole('combobox', { name: 'Model seç' })

    fireEvent.change(screen.getByPlaceholderText('Bir şey sorun…'), { target: { value: 'uzun bir soru' } })
    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }))

    fireEvent.click(await screen.findByRole('button', { name: 'Durdur' }))

    expect(await screen.findByRole('button', { name: 'Gönder' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Durdur' })).not.toBeInTheDocument()
  })
})
