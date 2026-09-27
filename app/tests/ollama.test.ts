import { afterEach, describe, expect, it, vi } from 'vitest'
import { listOllamaModels, ollamaChat } from '../src/main/ollama'

afterEach(() => {
  vi.unstubAllGlobals()
})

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

  it('sends a chat request and returns the assistant reply', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ message: { role: 'assistant', content: 'Merhaba!' } })
    })
    vi.stubGlobal('fetch', fetchMock)

    const reply = await ollamaChat('qwen3:14b', [{ role: 'user', content: 'Selam' }])

    expect(reply).toBe('Merhaba!')
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/chat'),
      expect.objectContaining({ method: 'POST' })
    )
    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body).toEqual({
      model: 'qwen3:14b',
      messages: [{ role: 'user', content: 'Selam' }],
      stream: false
    })
  })

  it('throws a clear error when Ollama returns an error status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }))
    await expect(ollamaChat('qwen3:14b', [{ role: 'user', content: 'x' }])).rejects.toThrow()
  })
})
