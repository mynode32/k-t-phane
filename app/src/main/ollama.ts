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

// Streams the reply so long answers (qwen3's "thinking" mode can take
// 30-60s end to end) show progress instead of a silent multi-second wait.
// Ollama's streaming /api/chat sends newline-delimited JSON objects, each
// carrying one incremental content delta, terminated by one with done: true.
export async function ollamaChatStream(
  model: string,
  messages: ChatMessage[],
  onChunk: (delta: string) => void
): Promise<string> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // think: false -- measured against a real local Ollama (qwen3:14b): its
    // "thinking" phase produces no streamed message.content at all, so the
    // user sees zero progress (not even the placeholder growing) for the
    // entire phase, indistinguishable from a hang. It also didn't produce
    // better answers in the word-translate case this was first found in.
    // Ignored by models that don't support it.
    body: JSON.stringify({ model, messages, stream: true, think: false })
  })
  if (!res.ok) throw new Error(`Ollama sohbet isteği başarısız (HTTP ${res.status})`)
  if (!res.body) throw new Error('Ollama akış yanıtı alınamadı')

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let full = ''
  let buffer = ''

  function consumeLine(line: string): void {
    if (!line.trim()) return
    const parsed = JSON.parse(line) as { message?: { content?: string } }
    const delta = parsed.message?.content ?? ''
    if (delta) {
      full += delta
      onChunk(delta)
    }
  }

  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) consumeLine(line)
  }
  consumeLine(buffer)

  return full
}

// A quick, non-streaming lookup for the "bu kelimenin Türkçe anlamı ne?"
// button in the Qur'an word panel -- a full chat turn would be overkill for
// a one-off, few-word answer, so this calls Ollama directly instead of
// going through ollamaChatStream's chunked UI plumbing.
export async function translateArabicWord(model: string, word: string, ayahText: string): Promise<string> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'system',
          content:
            'Sen bir Arapça-Türkçe Kur\'an sözlüğüsün. Sadece verilen kelimenin bu ayet içindeki Türkçe ' +
            'karşılığını, en fazla birkaç kelimeyle ver. Açıklama, dipnot, gramer bilgisi veya alternatif ' +
            'anlam ekleme; sadece anlamı yaz. Cevabın SADECE Türkçe olsun; İngilizce, Çince veya başka bir ' +
            'dilden tek bir kelime veya karakter bile kullanma.'
        },
        { role: 'user', content: `Ayet: "${ayahText}"\n\nBu ayetteki "${word}" kelimesinin Türkçe anlamı nedir?` }
      ],
      stream: false,
      // A one-word lookup doesn't need qwen3's extended "thinking" mode --
      // measured against a real local Ollama, it added ~70s of latency for
      // no accuracy gain (both modes gave a wrong answer in that test; see
      // ROADMAP's honesty note on this feature). Ignored by models that
      // don't support it.
      think: false
    })
  })
  if (!res.ok) throw new Error(`Ollama çeviri isteği başarısız (HTTP ${res.status})`)
  const data = (await res.json()) as { message?: { content?: string } }
  return (data.message?.content ?? '').trim()
}
