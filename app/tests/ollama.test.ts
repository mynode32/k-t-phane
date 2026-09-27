import { afterEach, describe, expect, it, vi } from 'vitest'
import { listOllamaModels, ollamaChatStream, translateArabicWord } from '../src/main/ollama'

afterEach(() => {
  vi.unstubAllGlobals()
})

// Ollama's streaming /api/chat body is newline-delimited JSON; this builds a
// fake ReadableStream reader that hands it out in the given chunk sizes,
// mirroring how a real network stream can split (or not split) on line
// boundaries.
function fakeStreamBody(rawChunks: string[]): { getReader: () => { read: () => Promise<{ done: boolean; value?: Uint8Array }> } } {
  const encoder = new TextEncoder()
  let i = 0
  return {
    getReader: () => ({
      read: async () => {
        if (i >= rawChunks.length) return { done: true }
        return { done: false, value: encoder.encode(rawChunks[i++]) }
      }
    })
  }
}

describe('ollama', () => {
  it('lists installed models with their capabilities', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            models: [
              { name: 'qwen3:14b', capabilities: ['completion', 'tools'] },
              { name: 'bge-m3:latest', capabilities: ['embedding'] }
            ]
          })
      })
    )

    const models = await listOllamaModels()
    expect(models).toEqual([
      { name: 'qwen3:14b', capabilities: ['completion', 'tools'] },
      { name: 'bge-m3:latest', capabilities: ['embedding'] }
    ])
  })

  it('streams a chat reply chunk by chunk and returns the full text', async () => {
    const lines = [
      JSON.stringify({ message: { role: 'assistant', content: 'Mer' }, done: false }),
      JSON.stringify({ message: { role: 'assistant', content: 'haba!' }, done: false }),
      JSON.stringify({ message: { role: 'assistant', content: '' }, done: true })
    ]
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      body: fakeStreamBody([lines[0] + '\n', lines[1] + '\n', lines[2] + '\n'])
    })
    vi.stubGlobal('fetch', fetchMock)

    const chunks: string[] = []
    const full = await ollamaChatStream('qwen3:14b', [{ role: 'user', content: 'Selam' }], (delta) =>
      chunks.push(delta)
    )

    expect(chunks).toEqual(['Mer', 'haba!'])
    expect(full).toBe('Merhaba!')
    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body).toEqual({
      model: 'qwen3:14b',
      messages: [{ role: 'user', content: 'Selam' }],
      stream: true,
      think: false
    })
  })

  it('handles a line split across two network chunks', async () => {
    const line = JSON.stringify({ message: { content: 'tam kelime' }, done: false })
    const splitPoint = 10
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      body: fakeStreamBody([line.slice(0, splitPoint), line.slice(splitPoint) + '\n'])
    })
    vi.stubGlobal('fetch', fetchMock)

    const chunks: string[] = []
    const full = await ollamaChatStream('qwen3:14b', [{ role: 'user', content: 'x' }], (delta) =>
      chunks.push(delta)
    )

    expect(chunks).toEqual(['tam kelime'])
    expect(full).toBe('tam kelime')
  })

  it('throws a clear error when Ollama returns an error status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }))
    await expect(ollamaChatStream('qwen3:14b', [{ role: 'user', content: 'x' }], () => {})).rejects.toThrow()
  })

  it('translates a single Qur\'an word to Turkish, given the ayah as context', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ message: { content: 'Rahman (esirgeyen)' } })
    })
    vi.stubGlobal('fetch', fetchMock)

    const meaning = await translateArabicWord('qwen3:14b', 'الرحمن', 'بسم الله الرحمن الرحيم')

    expect(meaning).toBe('Rahman (esirgeyen)')
    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body.stream).toBe(false)
    expect(body.think).toBe(false)
    expect(body.messages[1].content).toContain('الرحمن')
    expect(body.messages[1].content).toContain('بسم الله الرحمن الرحيم')
  })

  it('throws a clear error when the translation request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }))
    await expect(translateArabicWord('qwen3:14b', 'x', 'y')).rejects.toThrow()
  })
})
