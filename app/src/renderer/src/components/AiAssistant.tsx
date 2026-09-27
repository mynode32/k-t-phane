import { useEffect, useState } from 'react'
import type { OllamaModel } from '../../../main/ollama'
import type { LibrarySource } from '../../../main/db/library-search'

interface AiAssistantProps {
  selected: { surah: number; ayah: number } | null
  initialPrompt?: string | null
  onGoToAyah?: (surah: number, ayah: number) => void
  onGoToHadith?: (bookId: string, hadithNumber: number) => void
  onGoToBookSection?: (bookId: string, sectionId: number) => void
}

interface ChatEntry {
  role: 'user' | 'assistant'
  content: string
  sources?: LibrarySource[]
}

const NOT_FOUND_MESSAGE = 'Kütüphanede bu soruyla ilgili bir kaynak bulamadım.'

const SYSTEM_PROMPT =
  'Sen Kütüphanem uygulamasının İslamî ilimler asistanısın. Türkçe cevap ver. ' +
  'Fetva vermezsin; sadece verilen kaynak metne dayanarak bilgi verirsin. ' +
  'Kaynakta olmayan bir şeyi biliyormuş gibi uydurma, emin değilsen bunu açıkça söyle.'

async function buildContextMessage(selected: { surah: number; ayah: number }): Promise<string | null> {
  const [ayahs, tafsirs] = await Promise.all([
    window.api.getAyahs(selected.surah),
    window.api.getTafsirsForAyah(selected.surah, selected.ayah)
  ])
  const ayah = ayahs.find((a) => a.ayah === selected.ayah)
  if (!ayah) return null
  const parts = [`Seçili ayet (${selected.surah}:${selected.ayah}): ${ayah.text_uthmani}`]
  for (const t of tafsirs) {
    parts.push(`${t.title} tefsiri: ${t.text}`)
  }
  return parts.join('\n\n')
}

export function AiAssistant({
  selected,
  initialPrompt,
  onGoToAyah,
  onGoToHadith,
  onGoToBookSection
}: AiAssistantProps): React.JSX.Element {
  const [models, setModels] = useState<OllamaModel[]>([])
  const [model, setModel] = useState<string | null>(null)
  const [useContext, setUseContext] = useState(false)
  const [useLibrarySearch, setUseLibrarySearch] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    window.api
      .listAiModels()
      .then((m) => {
        const chatModels = m.filter((x) => x.capabilities.includes('completion'))
        setModels(chatModels)
        if (chatModels.length > 0) setModel(chatModels[0].name)
      })
      .catch(() => setUnavailable(true))
    window.api.listChatHistory().then((history) => setMessages(history.map((h) => ({ role: h.role, content: h.content }))))
  }, [])

  useEffect(() => {
    if (initialPrompt) setInput(initialPrompt)
  }, [initialPrompt])

  function newChat(): void {
    window.api.clearChatHistory().then(() => setMessages([]))
  }

  if (unavailable) {
    return (
      <div>
        <p className="text-xs tracking-wider text-stone-400">YAPAY ZEKÂ ASİSTANI</p>
        <p className="mt-4 text-sm text-stone-500">
          Ollama çalışmıyor gibi görünüyor. Yapay zekâ asistanını kullanmak için önce Ollama&apos;yı
          başlatın; kütüphanenin geri kalanı normal şekilde çalışmaya devam eder.
        </p>
      </div>
    )
  }

  function goToSource(s: LibrarySource): void {
    if (s.targetType === 'ayah') {
      const [surah, ayah] = s.targetId.split(':').map(Number)
      onGoToAyah?.(surah, ayah)
    } else if (s.targetType === 'hadith') {
      const [bookId, hadithNumber] = s.targetId.split(':')
      onGoToHadith?.(bookId, Number(hadithNumber))
    } else if (s.targetType === 'book_section') {
      const [bookId, sectionId] = s.targetId.split(':')
      onGoToBookSection?.(bookId, Number(sectionId))
    }
  }

  async function send(): Promise<void> {
    const text = input.trim()
    if (!text || !model) return
    setInput('')
    setError(null)
    const nextMessages: ChatEntry[] = [...messages, { role: 'user', content: text }]
    setMessages(nextMessages)
    window.api.addChatMessage('user', text)
    setLoading(true)

    let placeholderAdded = false
    try {
      let librarySources: LibrarySource[] | undefined
      let libraryContext: string | null = null
      if (useLibrarySearch) {
        const found = await window.api.searchLibraryContext(text)
        if (!found) {
          setMessages((prev) => [...prev, { role: 'assistant', content: NOT_FOUND_MESSAGE }])
          window.api.addChatMessage('assistant', NOT_FOUND_MESSAGE)
          return
        }
        libraryContext = found.contextText
        librarySources = found.sources
      }

      // A placeholder assistant entry that streamed chunks are appended into live.
      placeholderAdded = true
      setMessages((prev) => [...prev, { role: 'assistant', content: '' }])
      const unsubscribe = window.api.onAiChatChunk((delta) => {
        setMessages((prev) => {
          const next = [...prev]
          const last = next[next.length - 1]
          next[next.length - 1] = { ...last, content: last.content + delta }
          return next
        })
      })

      try {
        const ayahContext = useContext && selected ? await buildContextMessage(selected) : null
        const apiMessages = [
          { role: 'system' as const, content: SYSTEM_PROMPT },
          ...(libraryContext
            ? [
                {
                  role: 'system' as const,
                  content:
                    `Kütüphanede bu soruyla ilgili bulunan gerçek kaynak paragrafları:\n\n${libraryContext}\n\n` +
                    'Sadece bu paragraflara dayanarak cevap ver; hangi kaynaktan aldığını belirt. ' +
                    'Bu paragraflarda olmayan bir şeyi ekleme.'
                }
              ]
            : []),
          ...(ayahContext ? [{ role: 'system' as const, content: ayahContext }] : []),
          ...nextMessages.map((m) => ({ role: m.role, content: m.content }))
        ]
        const reply = await window.api.aiChatStream(model, apiMessages)
        window.api.addChatMessage('assistant', reply)
        if (librarySources) {
          setMessages((prev) => {
            const next = [...prev]
            next[next.length - 1] = { ...next[next.length - 1], sources: librarySources }
            return next
          })
        }
      } finally {
        unsubscribe()
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      if (placeholderAdded) setMessages((prev) => prev.slice(0, -1))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-stone-300 pb-4">
        <div>
          <p className="text-xs tracking-wider text-stone-400">YAPAY ZEKÂ ASİSTANI</p>
          <select
            aria-label="Model seç"
            value={model ?? ''}
            onChange={(e) => setModel(e.target.value)}
            className="mt-1 rounded-sm border border-stone-300 bg-stone-50 px-2 py-1 text-sm"
          >
            {models.map((m) => (
              <option key={m.name} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-1.5 text-xs text-stone-500">
          <input
            type="checkbox"
            checked={useContext}
            disabled={!selected}
            onChange={(e) => setUseContext(e.target.checked)}
            className="accent-rubric-600"
          />
          Seçili ayeti bağlam olarak kullan{selected ? ` (${selected.surah}:${selected.ayah})` : ''}
        </label>
        <label className="flex items-center gap-1.5 text-xs text-stone-500">
          <input
            type="checkbox"
            checked={useLibrarySearch}
            onChange={(e) => setUseLibrarySearch(e.target.checked)}
            className="accent-rubric-600"
          />
          Kütüphanede tüm kaynaklarda ara
        </label>
        <button
          type="button"
          onClick={newChat}
          disabled={messages.length === 0}
          className="text-xs uppercase tracking-wide text-stone-400 hover:text-rubric-700 disabled:opacity-40"
        >
          Yeni Sohbet
        </button>
      </div>

      <p className="mb-3 text-xs text-stone-400">
        Yapay zekâ hata yapabilir, kaynağı kontrol edin. Fetva yerine geçmez.
      </p>

      <div className="flex-1 space-y-4 overflow-auto">
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}>
            <p
              className={
                m.role === 'user'
                  ? 'inline-block max-w-prose rounded-sm bg-rubric-50 px-3 py-2 text-sm text-stone-800'
                  : 'inline-block max-w-prose rounded-sm bg-stone-100 px-3 py-2 text-sm text-stone-800'
              }
            >
              {m.content}
            </p>
            {m.sources && m.sources.length > 0 ? (
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
                {m.sources.map((s, si) => (
                  <button
                    key={si}
                    type="button"
                    onClick={() => goToSource(s)}
                    className="text-rubric-700 hover:underline"
                  >
                    {s.label} →
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ))}
        {loading && messages[messages.length - 1]?.content === '' ? (
          <p className="text-sm text-stone-400">Düşünüyor…</p>
        ) : null}
        {error ? <p className="text-sm text-red-700">Hata: {error}</p> : null}
      </div>

      <div className="mt-4 flex gap-2 border-t border-stone-300 pt-4">
        <input
          type="text"
          placeholder="Bir şey sorun…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') send()
          }}
          className="flex-1 rounded-sm border border-stone-300 bg-stone-50 px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={send}
          disabled={loading || !model}
          className="rounded-sm border border-stone-300 px-4 py-2 text-xs uppercase tracking-wide hover:bg-stone-200 disabled:opacity-50"
        >
          Gönder
        </button>
      </div>
    </div>
  )
}
