import type { ChatMessage } from './ollama'

interface CloudChatResponse {
  choices?: Array<{
    delta?: { content?: string }
    message?: { content?: string }
  }>
}

function authHeaders(apiKey: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`
  }
}

function consumeSseLine(line: string, onChunk: (delta: string) => void, state: { full: string }): boolean {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith(':')) return false
  if (!trimmed.startsWith('data:')) return false
  const data = trimmed.slice('data:'.length).trim()
  if (data === '[DONE]') return true

  const parsed = JSON.parse(data) as CloudChatResponse
  const delta = parsed.choices?.[0]?.delta?.content ?? ''
  if (delta) {
    state.full += delta
    onChunk(delta)
  }
  return false
}

export async function cloudChatStream(
  baseUrl: string,
  apiKey: string,
  model: string,
  messages: ChatMessage[],
  onChunk: (delta: string) => void
): Promise<string> {
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: authHeaders(apiKey),
    body: JSON.stringify({ model, messages, stream: true })
  })
  if (!res.ok) throw new Error(`Evren sohbet isteği başarısız (HTTP ${res.status})`)
  if (!res.body) throw new Error('Evren akış yanıtı alınamadı')

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  const state = { full: '' }
  let buffer = ''
  let done = false

  const consumeBuffer = (): void => {
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      if (consumeSseLine(line, onChunk, state)) done = true
    }
  }

  while (!done) {
    const { done: streamDone, value } = await reader.read()
    if (streamDone) break
    buffer += decoder.decode(value, { stream: true })
    consumeBuffer()
  }
  buffer += decoder.decode()
  if (!done && buffer.trim()) {
    for (const line of buffer.split(/\r?\n/)) consumeSseLine(line, onChunk, state)
  }
  return state.full
}
