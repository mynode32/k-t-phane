import { afterEach, describe, expect, it, vi } from 'vitest'
import { cloudChatStream } from '../src/main/cloudLlm'

afterEach(() => vi.unstubAllGlobals())

function fakeStreamBody(rawChunks: string[]) {
  const encoder = new TextEncoder()
  let index = 0
  return {
    getReader: () => ({
      read: async () =>
        index >= rawChunks.length
          ? { done: true as const }
          : { done: false as const, value: encoder.encode(rawChunks[index++]) }
    })
  }
}

describe('cloudLlm', () => {
  it('parses SSE chunks split across network reads and sends the OpenAI request shape', async () => {
    const first = `data: ${JSON.stringify({ choices: [{ delta: { content: 'Mer' } }] })}\n\n`
    const second = `data: ${JSON.stringify({ choices: [{ delta: { content: 'haba!' } }] })}\n\ndata: [DONE]\n\n`
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, body: fakeStreamBody([first.slice(0, 12), first.slice(12) + second]) })
    vi.stubGlobal('fetch', fetchMock)
    const chunks: string[] = []

    const full = await cloudChatStream(
      'https://example.test/v1/chat/completions',
      'secret-from-ui',
      'evren-model',
      [{ role: 'user', content: 'Selam' }],
      (delta) => chunks.push(delta)
    )

    expect(full).toBe('Merhaba!')
    expect(chunks).toEqual(['Mer', 'haba!'])
    expect(fetchMock.mock.calls[0][0]).toBe('https://example.test/v1/chat/completions')
    expect(fetchMock.mock.calls[0][1].headers).toEqual({
      'Content-Type': 'application/json',
      'X-API-Key': 'secret-from-ui',
      Authorization: 'Bearer secret-from-ui'
    })
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      model: 'evren-model',
      messages: [{ role: 'user', content: 'Selam' }],
      stream: true
    })
  })

  it('parses reasoning/thinking tokens before content tokens', async () => {
    const stream = [
      `data: ${JSON.stringify({ choices: [{ delta: { reasoning: 'Düşünüyorum... ' } }] })}\n\n`,
      `data: ${JSON.stringify({ choices: [{ delta: { reasoning_content: 'Ayetleri taradım.' } }] })}\n\n`,
      `data: ${JSON.stringify({ choices: [{ delta: { content: 'İşte ' } }] })}\n\n`,
      `data: ${JSON.stringify({ choices: [{ delta: { content: 'cevap.' } }] })}\n\n`,
      'data: [DONE]\n\n'
    ]
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, body: fakeStreamBody(stream) }))
    const chunks: string[] = []
    const thinkings: string[] = []

    const full = await cloudChatStream(
      'https://example.test/v1/chat/completions',
      'key',
      'deepseek-r1',
      [{ role: 'user', content: 'Ayet sorusu' }],
      (delta) => chunks.push(delta),
      undefined,
      (thinking) => thinkings.push(thinking)
    )

    expect(full).toBe('İşte cevap.')
    expect(chunks).toEqual(['İşte ', 'cevap.'])
    expect(thinkings).toEqual(['Düşünüyorum... ', 'Ayetleri taradım.'])
  })

  it('reports HTTP errors in Turkish', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401 }))
    await expect(cloudChatStream('https://example.test/chat', 'key', 'model', [], () => {})).rejects.toThrow('HTTP 401')
  })
})
