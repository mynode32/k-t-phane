import type { ChatMessage } from './ollama'

interface CloudChatResponse {
  choices?: Array<{
    delta?: {
      content?: string
      reasoning?: string
      reasoning_content?: string
    }
    message?: {
      content?: string
      reasoning?: string
      reasoning_content?: string
    }
  }>
}

function sanitizeApiKey(raw: string): string {
  return raw
    .trim()
    .replace(/^["'`]+|["'`]+$/g, '')
    .replace(/^bearer\s+/i, '')
    .replace(/\s+/g, '')
}

function authHeaders(apiKey: string): Record<string, string> {
  const key = sanitizeApiKey(apiKey)
  return {
    'Content-Type': 'application/json',
    'X-API-Key': key,
    Authorization: `Bearer ${key}`
  }
}

function consumeSseLine(
  line: string,
  onChunk: (delta: string) => void,
  state: { full: string; reasoning: string },
  onThinking?: (delta: string) => void
): boolean {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith(':')) return false
  if (!trimmed.startsWith('data:')) return false
  const data = trimmed.slice('data:'.length).trim()
  if (data === '[DONE]') return true

  try {
    const parsed = JSON.parse(data) as CloudChatResponse
    const choice = parsed.choices?.[0]
    const delta = choice?.delta?.content ?? choice?.message?.content ?? ''
    const reasoning = choice?.delta?.reasoning ?? choice?.delta?.reasoning_content ?? choice?.message?.reasoning ?? ''

    if (reasoning) {
      state.reasoning += reasoning
      onThinking?.(reasoning)
    }
    if (delta) {
      state.full += delta
      onChunk(delta)
    }
  } catch {
    // Malformed JSON SSE chunk
  }
  return false
}

export async function cloudChatStream(
  baseUrl: string,
  apiKey: string,
  model: string,
  messages: ChatMessage[],
  onChunk: (delta: string) => void,
  signal?: AbortSignal,
  onThinking?: (delta: string) => void
): Promise<string> {
  let endpoint = baseUrl.trim().replace(/\/+$/, '')
  if (endpoint.endsWith('/v1')) {
    endpoint = `${endpoint}/chat/completions`
  }
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: authHeaders(apiKey.trim()),
    body: JSON.stringify({ model: model.trim() || 'auto', messages, stream: true }),
    ...(signal ? { signal } : {})
  })
  if (!res.ok) {
    let detail = ''
    try {
      detail = (await res.text()).trim().slice(0, 220)
    } catch {
      // ignore
    }
    if (res.status === 403 && detail.toLowerCase().includes('terms')) {
      throw new Error('Evren kullanım şartları henüz onaylanmamış. evren.ssyz.org.tr panelinden şartları onaylayıp tekrar deneyin.')
    }
    throw new Error(`Evren API hatası (HTTP ${res.status})${detail ? `: ${detail}` : ''}`)
  }
  if (!res.body) throw new Error('Evren akış yanıtı alınamadı')

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  const state = { full: '', reasoning: '' }
  let buffer = ''
  let done = false

  const consumeBuffer = (): void => {
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      if (consumeSseLine(line, onChunk, state, onThinking)) done = true
    }
  }

  try {
    while (!done) {
      if (signal?.aborted) break
      const { done: streamDone, value } = await reader.read()
      if (streamDone) break
      buffer += decoder.decode(value, { stream: true })
      consumeBuffer()
    }
    if (!signal?.aborted) {
      buffer += decoder.decode()
      if (!done && buffer.trim()) {
        for (const line of buffer.split(/\r?\n/)) consumeSseLine(line, onChunk, state, onThinking)
      }
    }
  } finally {
    if (signal?.aborted) {
      try {
        await reader.cancel()
      } catch {
        // ignore
      }
    }
  }
  return state.full
}

