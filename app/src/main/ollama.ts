// Faz 8's yerel yapay zekâ asistanı (spec §2.9): talks to a locally-running
// Ollama instance only. There is no cloud/network fallback -- if Ollama
// isn't running, callers surface the resulting error to the user rather
// than silently degrading, since the whole point of this feature is that
// it stays fully offline-capable.

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434'

export interface OllamaModel {
  name: string
  capabilities: string[]
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export async function listOllamaModels(): Promise<OllamaModel[]> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/tags`)
  if (!res.ok) throw new Error(`Ollama modelleri alınamadı (HTTP ${res.status})`)
  const data = (await res.json()) as { models?: { name: string; capabilities?: string[] }[] }
  return (data.models ?? []).map((m) => ({ name: m.name, capabilities: m.capabilities ?? [] }))
}

export async function ollamaChat(model: string, messages: ChatMessage[]): Promise<string> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages, stream: false })
  })
  if (!res.ok) throw new Error(`Ollama sohbet isteği başarısız (HTTP ${res.status})`)
  const data = (await res.json()) as { message?: { content?: string } }
  return data.message?.content ?? ''
}
