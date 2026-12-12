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

export function resolveEvrenV1Base(baseUrl: string): string {
  const cleaned = (baseUrl || 'https://evren-llmapi.ssyz.org.tr/v1/chat/completions').trim().replace(/\/+$/, '')
  if (cleaned.endsWith('/v1/chat/completions')) return cleaned.slice(0, -'/chat/completions'.length)
  if (cleaned.endsWith('/chat/completions')) return cleaned.slice(0, -'/chat/completions'.length)
  if (cleaned.endsWith('/v1')) return cleaned
  return `${cleaned}/v1`
}

export function parseEvrenTermsVersion(detail: string): number {
  const m = detail.match(/"version"\s*:\s*(\d+)|\(v(\d+)\)|\bv(\d+)\b/i)
  const raw = m?.[1] ?? m?.[2] ?? m?.[3]
  const num = raw ? Number(raw) : 1
  return Number.isInteger(num) && num >= 1 ? num : 1
}

export async function fetchEvrenTermsText(
  baseUrl: string,
  apiKey: string
): Promise<{ version: number; text: string }> {
  const v1 = resolveEvrenV1Base(baseUrl)
  const key = sanitizeApiKey(apiKey)
  const res = await fetch(`${v1}/terms/text`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'X-API-Key': key,
      Authorization: `Bearer ${key}`
    }
  })
  const raw = await res.text()
  if (!res.ok) {
    throw new Error(`Kullanım şartları metni alınamadı (HTTP ${res.status}): ${raw.slice(0, 200)}`)
  }
  try {
    const parsed = JSON.parse(raw) as { version?: number; text?: string; content?: string; terms?: string; message?: string }
    const text = parsed.content ?? parsed.text ?? parsed.terms ?? parsed.message ?? raw
    const version = typeof parsed.version === 'number' && parsed.version >= 1 ? Math.trunc(parsed.version) : 1
    return { version, text: String(text) }
  } catch {
    return { version: 1, text: raw }
  }
}

export async function acceptEvrenTerms(
  baseUrl: string,
  apiKey: string,
  version = 1
): Promise<{ ok: boolean; message?: string }> {
  const v1 = resolveEvrenV1Base(baseUrl)
  const safeVersion = Math.max(1, Math.trunc(Number(version) || 1))
  const res = await fetch(`${v1}/terms/accept`, {
    method: 'POST',
    headers: authHeaders(apiKey),
    body: JSON.stringify({ version: safeVersion })
  })
  const raw = await res.text()
  if (!res.ok) {
    throw new Error(`Kullanım şartları onaylanamadı (HTTP ${res.status}): ${raw.slice(0, 200)}`)
  }
  return { ok: true, message: raw.slice(0, 200) }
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
    if (res.status === 403 && /terms|kullan[ıi]m\s*[şs]art/i.test(detail)) {
      const ver = parseEvrenTermsVersion(detail)
      throw new Error(`EVREN_TERMS_REQUIRED:v${ver}: Evren API kullanım şartlarının güncel sürümünü (v${ver}) onaylamanız gerekiyor.`)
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

