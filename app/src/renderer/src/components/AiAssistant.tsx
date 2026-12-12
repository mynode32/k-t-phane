import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { OllamaModel } from '../../../main/ollama'
import type { LibrarySource } from '../../../main/db/library-search'
import { MarkdownMessage } from './MarkdownMessage'

interface AiAssistantProps {
  selected: { surah: number; ayah: number } | null
  initialPrompt?: string | null
  preferCloudForPrompt?: boolean
  onGoToAyah?: (surah: number, ayah: number) => void
  onGoToHadith?: (bookId: string, hadithNumber: number) => void
  onGoToBookSection?: (bookId: string, sectionId: number) => void
  isDrawer?: boolean
  onClose?: () => void
}

interface ChatEntry {
  role: 'user' | 'assistant'
  content: string
  sources?: LibrarySource[]
  directMealMarkdown?: string
  thinking?: string
}

interface CloudSettings {
  baseUrl: string
  apiKey: string
  model: string
}

export type AiResponseMode = 'concise' | 'meal_only' | 'balanced' | 'detailed'

const DEFAULT_EVREN_BASE_URL = 'https://evren-llmapi.ssyz.org.tr/v1/chat/completions'
const DEFAULT_EVREN_MODEL = 'auto'
const EMPTY_CLOUD_SETTINGS: CloudSettings = {
  baseUrl: DEFAULT_EVREN_BASE_URL,
  apiKey: '',
  model: DEFAULT_EVREN_MODEL
}
const CLOUD_MODEL_VALUE = '__evren_cloud__'
const AI_CONTEXT_TAFSIR_IDS = ['ar-tafsir-al-tabari', 'ar-tafsir-ibn-kathir', 'tr-tefsir-elmalili-orijinal']
const AI_CONTEXT_EXCERPT_CHARS = 1800
const TAFSIR_SELECTION_KEY = 'tefsir:selected-sources'

const SETTING_RESPONSE_MODE = 'ai:response-mode'
const SETTING_STRICT_FOCUS = 'ai:strict-focus'
const SETTING_TRAINED_RULES = 'ai:trained-rules'
const SETTING_CUSTOM_PERSONA = 'ai:custom-persona'

const DEFAULT_TRAINED_RULES: string[] = [
  'Sadece sorduğum soruya cevap ver, sormadığım yan konulara girme',
  'Aşırı ayrıntı verme; net, anlaşılır ve akıcı Türkçe kullan',
  'Sûre veya âyet sorulduğunda kelimeler arasına nokta koymadan tam ve sahih Türkçe mealini ver'
]

// Module-level scroll memory so switching tabs and coming back resumes at the exact spot
let savedChatScrollTop: number | null = null
let savedChatStickToBottom = true

/**
 * Bağlam için hangi tefsirlerin okunacağı: önce kullanıcının Tefsir ekranında
 * seçtiği kaynaklar, seçim yoksa (veya ayar bozuksa) varsayılan üçlü.
 */
async function resolveContextTafsirIds(): Promise<string[]> {
  try {
    if (typeof window.api.getSetting !== 'function') return AI_CONTEXT_TAFSIR_IDS
    const raw = await window.api.getSetting(TAFSIR_SELECTION_KEY)
    if (!raw) return AI_CONTEXT_TAFSIR_IDS
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) return parsed.map(String)
  } catch {
    // Bozuk/eksik ayar: varsayılana düş.
  }
  return AI_CONTEXT_TAFSIR_IDS
}

const NOT_FOUND_MESSAGE = 'Kütüphanede bu soruyla ilgili bir kaynak bulamadım.'

function buildDynamicSystemPrompt(
  mode: AiResponseMode,
  strictFocus: boolean,
  trainedRules: string[],
  customPersona: string
): string {
  const baseParts: string[] = [
    'Sen Kütüphanem İslâmî İlimler Asistanısın. Daima düzgün, akıcı ve sahih bir Türkçe ile cevap ver.',
    'Meallerde veya tercümelerde kelimelerin arasına asla nokta koyma; tam, bütünsel ve anlaşılır Türkçe cümleler kur.',
    'Fetva makamı olmadığını unutma; kütüphanedeki sahih kaynak metinlere, Kur’ân meallerine, müfessir ve fakihlerin muteber usulüne dayan.'
  ]

  if (strictFocus) {
    baseParts.push(
      'KESİN TALİMAT (ODAK KİLİDİ AÇIK): Sadece ve sadece kullanıcının sorduğu soruya cevap ver! ' +
        'Kullanıcının sormadığı yan konulara, ekstra başlıklara, uzun mukaddimelere veya gereksiz ayrıntılara KESİNLİKLE girme.'
    )
  }

  if (mode === 'concise') {
    baseParts.push(
      'CEVAP TARZI (KISA & NET): Cevabın doğrudan sadede gelsin. Aşırı ayrıntı verme. ' +
        'Eğer bir sûre veya âyet sorulduysa önce doğrudan sahih Türkçe mealini ver, ardından sadece sorulan hususu kısaca ve net biçimde açıkla.'
    )
  } else if (mode === 'meal_only') {
    baseParts.push(
      'CEVAP TARZI (SADECE MEAL & TERCÜME): Kullanıcı bir sûre, âyet veya Arapça ibare sorduğunda uzun tefsir/şerh yapma; ' +
        'doğrudan âyet âyet tam Türkçe mealini (Diyanet / Elmalılı) temiz ve okunaklı biçimde sun.'
    )
  } else if (mode === 'balanced') {
    baseParts.push(
      'CEVAP TARZI (DENGELİ İZAH): Sorulan konuyu ne çok kısa ne de boğucu derecede uzun olmadan, ' +
        'temel delilleri ve özlü açıklamasıyla dengeli bir şekilde anlat.'
    )
  } else if (mode === 'detailed') {
    baseParts.push(
      'CEVAP TARZI (DETAYLI İLMÎ ŞERH): Sorulan ayet, hadis veya fıkhî meseleyi şu başlıklarla kapsamlı olarak incele:\n' +
        '1. KİMLİK, MEAL VE BAĞLAM\n' +
        '2. ŞEMATİK ÖZET & KARŞILAŞTIRMA TABLOSU\n' +
        '3. LAFIZ VE BELÂĞAT İNCELİKLERİ\n' +
        '4. FIKHÎ / AMELÎ HÜKÜMLER VE HİKMETLER'
    )
  }

  if (trainedRules.length > 0) {
    baseParts.push(
      'KULLANICININ SANA ÖĞRETTİĞİ KİŞİSEL EĞİTİM KURALLARI (BU KURALLARA HARFİYEN UY):\n' +
        trainedRules.map((r, idx) => `${idx + 1}. ${r}`).join('\n')
    )
  }

  if (customPersona.trim()) {
    baseParts.push(`KULLANICININ ÖZEL TALİMATI:\n${customPersona.trim()}`)
  }

  return baseParts.join('\n\n')
}

function asciiTurkishFold(text: string): string {
  return text
    .toLocaleLowerCase('tr')
    .replace(/[âÂ]/g, 'a')
    .replace(/[îÎ]/g, 'i')
    .replace(/[ûÛ]/g, 'u')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
}

function looksLikeSurahOrMealQuery(text: string): boolean {
  const folded = asciiTurkishFold(text)

  if (
    /\b(sure|suresi|suresini|suresinin|meal|meali|mealini|ayet|ayeti|ayetini|ayetel kursi|amenerrasulu)\b/.test(
      folded
    )
  ) {
    return true
  }
  const commonSurahs = [
    'fatiha',
    'bakara',
    'imran',
    'nisa',
    'maide',
    'enam',
    'araf',
    'enfal',
    'tevbe',
    'yunus',
    'yusuf',
    'kehf',
    'meryem',
    'taha',
    'nur',
    'furkan',
    'yasin',
    'zumer',
    'fetih',
    'hucurat',
    'rahman',
    'vakia',
    'hasr',
    'cuma',
    'mulk',
    'nebe',
    'naziat',
    'abese',
    'tekvir',
    'infitar',
    'mutaffifin',
    'insikak',
    'buruc',
    'tarik',
    'gasiye',
    'fecr',
    'beled',
    'sems',
    'leyl',
    'duha',
    'insirah',
    'alak',
    'kadir',
    'beyyine',
    'zilzal',
    'adiyat',
    'karia',
    'tekasur',
    'asr',
    'humeze',
    'kureys',
    'maun',
    'kevser',
    'kafirun',
    'nasr',
    'tebbet',
    'mesed',
    'ihlas',
    'felak'
  ]
  return commonSurahs.some((s) => new RegExp(`\\b${s}`).test(folded))
}

function isDirectMealRequest(text: string, mode: AiResponseMode): boolean {
  if (mode === 'meal_only') return true
  const folded = asciiTurkishFold(text)
  if (/\b(meal|meali|mealini|tercume|tercumesi|turkcesi)\b/.test(folded)) return true
  const words = folded.split(/[^a-z0-9]+/).filter(Boolean)
  // Short queries naming a surah or ayah directly (e.g. "Buruc Suresi", "Buruc", "Fatiha", "Asr")
  if (words.length <= 4 && !/\b(nedir|nicin|neden|nasil|hukmu|hikmeti|tahlil|analiz)\b/.test(folded)) {
    return true
  }
  return false
}

async function buildContextMessage(
  selected: { surah: number; ayah: number },
  tafsirIds: string[]
): Promise<string | null> {
  const [ayahs, tafsirs, meals] = await Promise.all([
    window.api.getAyahs(selected.surah),
    window.api.getTafsirsForAyah(selected.surah, selected.ayah, tafsirIds),
    typeof window.api.getMealsForAyah === 'function'
      ? window.api.getMealsForAyah(selected.surah, selected.ayah).catch(() => [])
      : Promise.resolve([])
  ])
  const ayah = ayahs.find((a) => a.ayah === selected.ayah)
  if (!ayah) return null
  const parts = [`Seçili ayet (${selected.surah}:${selected.ayah}): ${ayah.text_uthmani}`]
  if (ayah.translation_tr) {
    parts.push(`Diyanet Türkçe Meali (${selected.surah}:${selected.ayah}): ${ayah.translation_tr}`)
  }
  for (const m of meals.slice(0, 3)) {
    parts.push(`${m.title} (${m.translator}): ${m.text}`)
  }
  for (const t of tafsirs) {
    const excerpt =
      t.text.length > AI_CONTEXT_EXCERPT_CHARS ? `${t.text.slice(0, AI_CONTEXT_EXCERPT_CHARS)} […]` : t.text
    parts.push(`${t.title} tefsiri: ${excerpt}`)
  }
  return parts.join('\n\n')
}

export function AiAssistant({
  selected,
  initialPrompt,
  preferCloudForPrompt = false,
  onGoToAyah,
  onGoToHadith,
  onGoToBookSection
}: AiAssistantProps): React.JSX.Element {
  const [models, setModels] = useState<OllamaModel[]>([])
  const [model, setModel] = useState<string | null>(null)
  const [useContext, setUseContext] = useState(false)
  const [contextTafsirIds, setContextTafsirIds] = useState<string[]>(AI_CONTEXT_TAFSIR_IDS)
  const [useLibrarySearch, setUseLibrarySearch] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatEntry[]>([])
  const [historyLoaded, setHistoryLoaded] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  const [cloudSettings, setCloudSettings] = useState<CloudSettings>(EMPTY_CLOUD_SETTINGS)
  const [evrenTermsPrompt, setEvrenTermsPrompt] = useState<{
    version: number
    text: string
    loading: boolean
    accepting: boolean
    error: string | null
    retryPrompt: string
  } | null>(null)
  const [cloudSettingsOpen, setCloudSettingsOpen] = useState(false)
  const [cloudSettingsSaved, setCloudSettingsSaved] = useState(false)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  // Trainable / Personalized AI State
  const [responseMode, setResponseMode] = useState<AiResponseMode>('concise')
  const [strictFocus, setStrictFocus] = useState<boolean>(true)
  const [trainedRules, setTrainedRules] = useState<string[]>(DEFAULT_TRAINED_RULES)
  const [customPersona, setCustomPersona] = useState<string>('')
  const [trainingPanelOpen, setTrainingPanelOpen] = useState<boolean>(false)
  const [trainingSavedToast, setTrainingSavedToast] = useState<string | null>(null)

  // Scroll persistence & resume state
  const messagesContainerRef = useRef<HTMLDivElement | null>(null)
  const isAtBottomRef = useRef<boolean>(savedChatStickToBottom)
  const [showJumpToBottom, setShowJumpToBottom] = useState<boolean>(false)
  const initialScrollRestoredRef = useRef<boolean>(false)

  const stopRequestedRef = useRef(false)
  const unsubscribeRef = useRef<(() => void) | null>(null)
  const unsubscribeThinkingRef = useRef<(() => void) | null>(null)

  function showTrainedNotification(msg: string): void {
    setTrainingSavedToast(msg)
    setTimeout(() => setTrainingSavedToast(null), 2600)
  }

  async function copyMessage(content: string, index: number): Promise<void> {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
    } catch {
      // ignore
    }
  }

  const cloudConfigured =
    cloudSettings.baseUrl.trim().length > 0 &&
    cloudSettings.apiKey.trim().length > 0 &&
    cloudSettings.model.trim().length > 0
  const usingCloud = model === CLOUD_MODEL_VALUE

  useEffect(() => {
    window.api
      .listAiModels()
      .then((m) => {
        const chatModels = m.filter((x) => x.capabilities.includes('completion'))
        setModels(chatModels)
        if (chatModels.length > 0) {
          // Never overwrite Evren Cloud if it was already selected!
          setModel((cur) => cur ?? chatModels[0].name)
        }
      })
      .catch(() => setUnavailable(true))

    if (typeof window.api.getSetting === 'function') {
      Promise.all([
        window.api.getSetting('ai:cloud-base-url'),
        window.api.getSetting('ai:cloud-api-key'),
        window.api.getSetting('ai:cloud-model'),
        window.api.getSetting(SETTING_RESPONSE_MODE),
        window.api.getSetting(SETTING_STRICT_FOCUS),
        window.api.getSetting(SETTING_TRAINED_RULES),
        window.api.getSetting(SETTING_CUSTOM_PERSONA)
      ]).then(([baseUrl, apiKey, cloudModel, savedMode, savedStrict, savedRules, savedPersona]) => {
        const next = {
          baseUrl: baseUrl?.trim() || DEFAULT_EVREN_BASE_URL,
          apiKey: (apiKey ?? '').trim(),
          model: cloudModel?.trim() || DEFAULT_EVREN_MODEL
        }
        setCloudSettings(next)
        // Evren cloud is our primary, fast AI model! Whenever an API key is configured, default to Evren!
        if (next.apiKey.length > 0) {
          setModel(CLOUD_MODEL_VALUE)
          setUnavailable(false)
        }
        if (
          savedMode === 'concise' ||
          savedMode === 'meal_only' ||
          savedMode === 'balanced' ||
          savedMode === 'detailed'
        ) {
          setResponseMode(savedMode)
        }
        if (savedStrict === 'true' || savedStrict === 'false') {
          setStrictFocus(savedStrict === 'true')
        }
        if (savedRules) {
          try {
            const parsed = JSON.parse(savedRules)
            if (Array.isArray(parsed)) setTrainedRules(parsed.map(String))
          } catch {
            // keep default rules
          }
        }
        if (savedPersona) {
          setCustomPersona(savedPersona)
        }
      })
    }

    window.api
      .listChatHistory()
      .then((history) => {
        setMessages(history.map((h) => ({ role: h.role, content: h.content })))
        setHistoryLoaded(true)
      })
      .catch(() => {
        setHistoryLoaded(true)
      })
  }, [])

  // Restore scroll position (or jump to bottom on latest message) as soon as history loads
  useLayoutEffect(() => {
    if (!historyLoaded || initialScrollRestoredRef.current) return
    const el = messagesContainerRef.current
    if (!el) return
    initialScrollRestoredRef.current = true

    const restore = (): void => {
      if (!messagesContainerRef.current) return
      const container = messagesContainerRef.current
      if (!savedChatStickToBottom && savedChatScrollTop !== null && savedChatScrollTop > 0) {
        container.scrollTop = savedChatScrollTop
        const distFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight
        setShowJumpToBottom(distFromBottom > 120)
      } else {
        container.scrollTop = container.scrollHeight
        savedChatStickToBottom = true
        isAtBottomRef.current = true
        setShowJumpToBottom(false)
      }
    }

    restore()
    const rafId = requestAnimationFrame(restore)
    const t1 = setTimeout(restore, 60)
    const t2 = setTimeout(restore, 180)
    return () => {
      cancelAnimationFrame(rafId)
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [historyLoaded, messages.length])

  // Keep scrolling smoothly to bottom when new messages or streaming chunks arrive if user is at bottom
  useEffect(() => {
    const el = messagesContainerRef.current
    if (!el || !initialScrollRestoredRef.current) return
    if (isAtBottomRef.current) {
      el.scrollTop = el.scrollHeight
      savedChatScrollTop = el.scrollTop
    }
  }, [messages, loading])

  function handleMessagesScroll(): void {
    const el = messagesContainerRef.current
    if (!el) return
    savedChatScrollTop = el.scrollTop
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    const atBottom = distFromBottom <= 80
    isAtBottomRef.current = atBottom
    savedChatStickToBottom = atBottom
    setShowJumpToBottom(!atBottom && el.scrollHeight > el.clientHeight + 120)
  }

  function scrollToBottom(): void {
    const el = messagesContainerRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
    savedChatScrollTop = el.scrollTop
    isAtBottomRef.current = true
    savedChatStickToBottom = true
    setShowJumpToBottom(false)
  }

  useEffect(() => {
    void resolveContextTafsirIds().then(setContextTafsirIds)
  }, [])

  useEffect(() => {
    if (initialPrompt) setInput(initialPrompt)
  }, [initialPrompt])

  useEffect(() => {
    if (preferCloudForPrompt && cloudConfigured) setModel(CLOUD_MODEL_VALUE)
  }, [preferCloudForPrompt, cloudConfigured])

  function saveCustomPersonaText(): void {
    if (typeof window.api.setSetting === 'function') {
      void window.api.setSetting(SETTING_CUSTOM_PERSONA, customPersona.trim())
    }
    showTrainedNotification('Eğitim talimatınız kaydedildi!')
  }

  function clearCustomPersonaText(): void {
    setCustomPersona('')
    if (typeof window.api.setSetting === 'function') {
      void window.api.setSetting(SETTING_CUSTOM_PERSONA, '')
    }
    showTrainedNotification('Özel talimat temizlendi.')
  }

  function newChat(): void {
    window.api.clearChatHistory().then(() => {
      setMessages([])
      savedChatScrollTop = 0
      savedChatStickToBottom = true
    })
  }

  async function saveCloudSettings(): Promise<void> {
    if (typeof window.api.setSetting !== 'function') return
    await Promise.all([
      window.api.setSetting('ai:cloud-base-url', cloudSettings.baseUrl.trim()),
      window.api.setSetting('ai:cloud-api-key', cloudSettings.apiKey),
      window.api.setSetting('ai:cloud-model', cloudSettings.model.trim())
    ])
    setCloudSettingsSaved(true)
    setUnavailable(false)
    if (cloudConfigured) setModel(CLOUD_MODEL_VALUE)
  }

  if (unavailable && !cloudConfigured) {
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

  function stopGeneration(): void {
    stopRequestedRef.current = true
    unsubscribeRef.current?.()
    unsubscribeRef.current = null
    unsubscribeThinkingRef.current?.()
    unsubscribeThinkingRef.current = null
    if (typeof window.api.abortAiChat === 'function') {
      void window.api.abortAiChat().catch(() => {})
    }
    setLoading(false)
  }

  async function sendPromptText(
    rawText: string,
    overrideMode?: AiResponseMode,
    extraInstruction?: string
  ): Promise<void> {
    const text = rawText.trim()
    if (!text) return

    // Always pull latest cloud settings from storage so updating the API key in Settings takes effect immediately
    let effectiveCloud = cloudSettings
    let effectiveModel = model
    if (typeof window.api.getSetting === 'function') {
      const [u, k, m] = await Promise.all([
        window.api.getSetting('ai:cloud-base-url'),
        window.api.getSetting('ai:cloud-api-key'),
        window.api.getSetting('ai:cloud-model')
      ])
      if (k && k.trim()) {
        const latestCloud = {
          baseUrl: u?.trim() || DEFAULT_EVREN_BASE_URL,
          apiKey: k.trim(),
          model: m?.trim() || DEFAULT_EVREN_MODEL
        }
        if (
          latestCloud.apiKey !== effectiveCloud.apiKey ||
          latestCloud.baseUrl !== effectiveCloud.baseUrl ||
          latestCloud.model !== effectiveCloud.model
        ) {
          effectiveCloud = latestCloud
          setCloudSettings(latestCloud)
        }
        if (!effectiveModel || effectiveModel === CLOUD_MODEL_VALUE) {
          effectiveModel = CLOUD_MODEL_VALUE
          setModel(CLOUD_MODEL_VALUE)
        }
      }
    }

    if (!effectiveModel) {
      setError('Evren API anahtarı veya yerel Ollama modeli yapılandırılmamış. Ayarlar bölümünden Evren API anahtarınızı girip kaydedin.')
      return
    }
    const effectiveUsingCloud = effectiveModel === CLOUD_MODEL_VALUE
    setInput('')
    setError(null)
    stopRequestedRef.current = false
    isAtBottomRef.current = true
    savedChatStickToBottom = true

    const activeMode = overrideMode ?? responseMode
    const nextMessages: ChatEntry[] = [...messages, { role: 'user', content: text }]
    setMessages(nextMessages)
    window.api.addChatMessage('user', text)
    setLoading(true)

    let placeholderAdded = false
    let librarySources: LibrarySource[] | undefined
    let libraryContext: string | null = null
    let directMealMarkdown: string | undefined

    try {
      const shouldAutoLookupSurah =
        !useLibrarySearch &&
        typeof window.api.searchLibraryContext === 'function' &&
        looksLikeSurahOrMealQuery(text)

      if (useLibrarySearch) {
        const found = await window.api.searchLibraryContext(text)
        if (!found) {
          setMessages((prev) => [...prev, { role: 'assistant', content: NOT_FOUND_MESSAGE }])
          window.api.addChatMessage('assistant', NOT_FOUND_MESSAGE)
          return
        }
        libraryContext = found.contextText
        librarySources = found.sources
        directMealMarkdown = found.directMealMarkdown
      } else if (shouldAutoLookupSurah) {
        try {
          const found = await window.api.searchLibraryContext(text)
          if (found) {
            libraryContext = found.contextText
            librarySources = found.sources
            directMealMarkdown = found.directMealMarkdown
          }
        } catch {
          // ignore auto-lookup error
        }
      }

      // If the user query is about a Surah/Ayah and we already have the exact verified meal from quran.db,
      // deliver it immediately so the user NEVER has to wait or risk an Ollama stall!
      if (directMealMarkdown && isDirectMealRequest(text, activeMode)) {
        const mealMd = directMealMarkdown
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: mealMd,
            sources: librarySources,
            directMealMarkdown: mealMd
          }
        ])
        window.api.addChatMessage('assistant', mealMd)
        return
      }

      // A placeholder assistant entry that streamed chunks are appended into live.
      placeholderAdded = true
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: '', directMealMarkdown }
      ])

      let streamWatchdog: ReturnType<typeof setTimeout> | null = null

      const clearWatchdog = (): void => {
        if (streamWatchdog) {
          clearTimeout(streamWatchdog)
          streamWatchdog = null
        }
      }

      const scheduleWatchdog = (ms: number): void => {
        clearWatchdog()
        streamWatchdog = setTimeout(() => {
          if (stopRequestedRef.current) return
          stopRequestedRef.current = true
          if (typeof window.api.abortAiChat === 'function') {
            void window.api.abortAiChat().catch(() => {})
          }
          setLoading(false)

          const fallbackReply = directMealMarkdown
            ? `${directMealMarkdown}\n\n> *Not: Yapay zekâ modeli yanıt vermede geciktiği için sûrenin kütüphanedeki tam Türkçe meali doğrudan sunulmuştur.*`
            : libraryContext
              ? `> **Cevap verilemedi:** Yapay zekâ modeli yanıt vermede gecikti veya takıldı.\n\nKütüphanede bulunan ilgili kaynak kayıtları:\n\n${libraryContext}`
              : '> **Cevap verilemedi:** Yapay zekâ modeli zamanında yanıt vermede gecikti veya takıldı.\n\nLütfen sorunuzu daha kısa ve net sorunuz veya kütüphanedeki ilgili bölümlerden (Kur’an, Hadis, Fıkıh, Lügat) doğrudan araştırma yapınız.'

          setMessages((prev) => {
            const next = [...prev]
            const last = next[next.length - 1]
            if (last && last.role === 'assistant') {
              next[next.length - 1] = {
                ...last,
                content: fallbackReply,
                sources: librarySources
              }
            }
            return next
          })
          window.api.addChatMessage('assistant', fallbackReply)
        }, ms)
      }

      // Initial watchdog: 40 seconds waiting for connection and first token (thinking or content).
      scheduleWatchdog(40000)

      const unsubscribe = window.api.onAiChatChunk((delta) => {
        if (stopRequestedRef.current) return
        // Ongoing streaming: keep watchdog alive with 25s between chunks
        scheduleWatchdog(25000)
        setMessages((prev) => {
          const next = [...prev]
          const last = next[next.length - 1]
          next[next.length - 1] = { ...last, content: last.content + delta }
          return next
        })
      })
      unsubscribeRef.current = unsubscribe

      const unsubscribeThinking =
        typeof window.api.onAiChatThinking === 'function'
          ? window.api.onAiChatThinking((delta) => {
              if (stopRequestedRef.current) return
              // Model is actively reasoning! Reset watchdog so it doesn't abort.
              scheduleWatchdog(25000)
              setMessages((prev) => {
                const next = [...prev]
                const last = next[next.length - 1]
                if (last && last.role === 'assistant') {
                  next[next.length - 1] = { ...last, thinking: (last.thinking ?? '') + delta }
                }
                return next
              })
            })
          : () => {}
      unsubscribeThinkingRef.current = unsubscribeThinking

      try {
        const ayahContext = useContext && selected ? await buildContextMessage(selected, contextTafsirIds) : null
        const dynamicPrompt = buildDynamicSystemPrompt(activeMode, strictFocus, trainedRules, customPersona)
        const apiMessages = [
          {
            role: 'system' as const,
            content: extraInstruction ? `${dynamicPrompt}\n\nEK TALİMAT: ${extraInstruction}` : dynamicPrompt
          },
          ...(libraryContext
            ? [
                {
                  role: 'system' as const,
                  content:
                    `Kütüphanede bu soruyla ilgili bulunan gerçek kaynak metinleri ve Türkçe mealler:\n\n${libraryContext}\n\n` +
                    'Sadece bu kaynaklara ve meallere dayanarak cevap ver; sûre/âyet meali sorulduysa yukarıdaki Türkçe meali eksiksiz kullan.'
                }
              ]
            : []),
          ...(ayahContext ? [{ role: 'system' as const, content: ayahContext }] : []),
          ...nextMessages.slice(-8).map((m) => ({ role: m.role, content: m.content }))
        ]
        const reply = effectiveUsingCloud
          ? await window.api.aiChatStream(
              effectiveCloud.model || DEFAULT_EVREN_MODEL,
              apiMessages,
              'cloud',
              {
                baseUrl: effectiveCloud.baseUrl || DEFAULT_EVREN_BASE_URL,
                apiKey: effectiveCloud.apiKey
              }
            )
          : await window.api.aiChatStream(effectiveModel, apiMessages)
        clearWatchdog()
        if (stopRequestedRef.current) {
          if (directMealMarkdown) {
            const mealMd = directMealMarkdown
            setMessages((prev) => {
              const next = [...prev]
              const last = next[next.length - 1]
              if (last && last.role === 'assistant' && !last.content.trim()) {
                next[next.length - 1] = { ...last, content: mealMd, sources: librarySources }
              }
              return next
            })
          }
          return
        }
        const finalReply =
          !reply.trim() && directMealMarkdown ? directMealMarkdown : reply
        window.api.addChatMessage('assistant', finalReply)
        setMessages((prev) => {
          const next = [...prev]
          next[next.length - 1] = {
            ...next[next.length - 1],
            content: finalReply,
            ...(librarySources ? { sources: librarySources } : {})
          }
          return next
        })
      } finally {
        clearWatchdog()
        unsubscribe()
        unsubscribeThinking()
        unsubscribeRef.current = null
        unsubscribeThinkingRef.current = null
        setLoading(false)
      }
    } catch (e) {
      if (!stopRequestedRef.current) {
        const errorText = e instanceof Error ? e.message : String(e)
        const isTermsRequired = /EVREN_TERMS_REQUIRED|kullan[ıi]m\s*[şs]art|\/v1\/terms/i.test(errorText)

        if (isTermsRequired && effectiveUsingCloud) {
          const verMatch = errorText.match(/"version"\s*:\s*(\d+)|v(\d+)/i)
          const ver = Number(verMatch?.[1] ?? verMatch?.[2] ?? 1) || 1
          const base = effectiveCloud.baseUrl || DEFAULT_EVREN_BASE_URL
          const key = effectiveCloud.apiKey
          setEvrenTermsPrompt({
            version: ver,
            text: '',
            loading: true,
            accepting: false,
            error: null,
            retryPrompt: text
          })
          if (typeof window.api?.getEvrenTermsText === 'function') {
            window.api
              .getEvrenTermsText(base, key)
              .then((res) => {
                setEvrenTermsPrompt((cur) =>
                  cur ? { ...cur, version: res.version || ver, text: res.text, loading: false } : null
                )
              })
              .catch((err) => {
                setEvrenTermsPrompt((cur) =>
                  cur
                    ? {
                        ...cur,
                        loading: false,
                        text: `Evren API kullanım şartları (v${ver}) onaylanması gerekiyor. (${err instanceof Error ? err.message : String(err)})`
                      }
                    : null
                )
              })
          } else {
            setEvrenTermsPrompt((cur) =>
              cur ? { ...cur, loading: false, text: `Evren API kullanım şartları (v${ver}) onaylanması gerekiyor.` } : null
            )
          }
        }

        const friendlyFallback = directMealMarkdown
          ? `${directMealMarkdown}\n\n> *Not: Yapay zekâ modeli yanıt verirken bir sorun oluştu (${errorText}). Sûrenin kütüphanedeki tam Türkçe meali yukarıda sunulmuştur.*`
          : isTermsRequired
            ? `> **Evren API kullanım şartları onayı gerekiyor:** Aşağıdaki kutudan kullanım şartlarını okuyup **“Okudum, Kullanım Şartlarını Onayla”** butonuna tıkladığınızda sorunuz otomatik olarak tekrar gönderilecektir.`
            : effectiveUsingCloud
              ? `> **Evren API yanıt veremedi:** ${errorText}\n\nLütfen Ayarlar → Yapay Zekâ bölümünden Evren API anahtarınızı (evren_llm_...) kontrol edip **Kaydet**'e basın.`
              : `> **Cevap verilemedi:** Yapay zekâ servisine bağlanılamadı veya model yanıt vermede takıldı.\n\n*Ayrıntı: ${errorText}*\n\nLütfen yerel modelin (Ollama) çalıştığından emin olunuz veya kütüphanedeki kaynaklardan doğrudan araştırma yapınız.`

        if (placeholderAdded) {
          setMessages((prev) => {
            const next = [...prev]
            const last = next[next.length - 1]
            if (last && last.role === 'assistant') {
              next[next.length - 1] = { ...last, content: friendlyFallback }
            }
            return next
          })
          window.api.addChatMessage('assistant', friendlyFallback)
        } else {
          setError(errorText)
        }
      }
    } finally {
      setLoading(false)
    }
  }

  async function send(): Promise<void> {
    await sendPromptText(input)
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Minimal Top Bar */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 dark:border-stone-800 pb-2.5 shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Model seç"
            value={model ?? ''}
            onChange={(e) => setModel(e.target.value)}
            className="min-w-[165px] rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-2.5 py-1.5 text-xs font-medium"
          >
            {models.length === 0 && !cloudConfigured ? (
              <option value="">Model yok (Bulut API ekleyin)</option>
            ) : null}
            {models.map((m) => (
              <option key={m.name} value={m.name}>
                {m.name}
              </option>
            ))}
            {cloudConfigured ? <option value={CLOUD_MODEL_VALUE}>Evren (bulut): {cloudSettings.model}</option> : null}
          </select>

          <button
            type="button"
            onClick={() => {
              setCloudSettingsOpen(false)
              setTrainingPanelOpen((prev) => !prev)
            }}
            aria-expanded={trainingPanelOpen}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              trainingPanelOpen
                ? 'border-rubric-600 bg-rubric-50 text-rubric-800'
                : 'border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 hover:bg-stone-50'
            }`}
          >
            <span>Asistanı Eğit</span>
            {customPersona.trim() ? (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            ) : null}
          </button>

          <button
            type="button"
            className="text-xs text-stone-500 hover:text-stone-900 dark:hover:text-stone-200 px-1.5 py-1 cursor-pointer"
            onClick={() => {
              setTrainingPanelOpen(false)
              setCloudSettingsOpen((open) => !open)
            }}
          >
            Bulut Ayarları
          </button>
        </div>

        <button
          type="button"
          onClick={newChat}
          disabled={messages.length === 0}
          className="rounded-lg border border-stone-300 dark:border-stone-700 px-2.5 py-1.5 text-xs font-semibold text-stone-600 dark:text-stone-300 hover:text-rubric-700 disabled:opacity-40 cursor-pointer"
        >
          Yeni Sohbet
        </button>
      </div>

      {/* Quiet 1-line Context Toggles */}
      <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 dark:text-stone-300 shrink-0">
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={useContext}
            disabled={!selected}
            onChange={(e) => setUseContext(e.target.checked)}
            className="accent-rubric-600"
          />
          <span>
            Seçili ayeti bağlam olarak kullan{selected ? ` (${selected.surah}:${selected.ayah} · ${contextTafsirIds.length} tefsir)` : ''}
          </span>
        </label>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={useLibrarySearch}
            onChange={(e) => setUseLibrarySearch(e.target.checked)}
            className="accent-rubric-600"
          />
          <span>Kütüphanede tüm kaynaklarda ara</span>
        </label>
      </div>

      {trainingSavedToast && (
        <div className="mb-2 rounded-lg border border-emerald-400/70 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 text-xs font-medium text-emerald-900 dark:text-emerald-200 shrink-0">
          {trainingSavedToast}
        </div>
      )}

      {/* Simple Free-Form AI Training Box */}
      {trainingPanelOpen && (
        <div className="mb-3 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 p-3.5 text-xs shadow-sm shrink-0 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="font-semibold text-stone-900 dark:text-stone-100">Asistanı Kendi İstediğin Gibi Eğit</h4>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Buraya yazdığın talimat kalıcı olarak saklanır ve asistan her cevabında buna uyar.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTrainingPanelOpen(false)}
              className="rounded-md px-2 py-1 text-xs text-stone-500 hover:bg-stone-200/70 dark:hover:bg-stone-800 cursor-pointer"
            >
              Kapat
            </button>
          </div>
          <textarea
            rows={4}
            aria-label="Asistan eğitim talimatı"
            value={customPersona}
            onChange={(e) => setCustomPersona(e.target.value)}
            placeholder="Örn: Kısa ve net cevap ver, gereksiz uzatma. Fıkıh sorularında Hanefî mezhebini esas al ve her zaman kaynak belirt…"
            className="w-full resize-y rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-3 py-2 text-xs leading-relaxed text-stone-800 dark:text-stone-100"
          />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={clearCustomPersonaText}
              disabled={!customPersona.trim()}
              className="rounded-lg border border-stone-300 dark:border-stone-700 px-3 py-1.5 text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
            >
              Temizle
            </button>
            <button
              type="button"
              onClick={() => {
                saveCustomPersonaText()
                setTrainingPanelOpen(false)
              }}
              className="rounded-lg bg-rubric-700 hover:bg-rubric-800 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              Kaydet
            </button>
          </div>
        </div>
      )}

      {cloudSettingsOpen ? (
        <div className="mb-3 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 p-3 text-xs shrink-0">
          <p className="font-semibold text-stone-700 dark:text-stone-200">Evren API Anahtarı</p>
          <p className="mt-0.5 text-[11px] text-stone-500">
            Sadece <code>evren_llm_...</code> anahtarınızı yapıştırın; adres ve model otomatik ayarlanır.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              aria-label="Evren API anahtarı"
              type="password"
              value={cloudSettings.apiKey}
              onChange={(e) =>
                setCloudSettings({
                  baseUrl: DEFAULT_EVREN_BASE_URL,
                  apiKey: e.target.value,
                  model: DEFAULT_EVREN_MODEL
                })
              }
              placeholder="evren_llm_..."
              className="flex-1 min-w-[200px] rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={saveCloudSettings}
              className="rounded-lg bg-rubric-700 hover:bg-rubric-800 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              Kaydet
            </button>
            {cloudSettingsSaved ? <span className="text-emerald-700 font-medium">Kaydedildi</span> : null}
          </div>
        </div>
      ) : null}

      {usingCloud ? (
        <p className="mb-1.5 rounded-lg border border-amber-300/70 bg-amber-50/70 px-3 py-1 text-[11px] text-amber-900 shrink-0">
          Bu model bulutta çalışır — sorularınız ve varsa eklenen ayet/tefsir metni Evren sunucusuna gönderilir.
        </p>
      ) : null}

      <p className="mb-2 text-[11px] text-stone-400 shrink-0">
        Yapay zekâ hata yapabilir, kaynağı kontrol edin. Fetva yerine geçmez.
      </p>

      {/* Scrollable Chat Messages Area — Remembers Exact Scroll Position */}
      <div
        ref={messagesContainerRef}
        onScroll={handleMessagesScroll}
        className="relative flex-1 min-h-0 space-y-4 overflow-y-auto pr-2 scroll-smooth"
      >
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'text-right' : 'text-left'}>
            {m.role === 'user' ? (
              <p className="inline-block max-w-prose rounded-2xl bg-rubric-50 dark:bg-stone-800 border border-rubric-200/60 dark:border-stone-700 px-3.5 py-2 text-sm font-medium text-stone-800 dark:text-stone-100">
                {m.content}
              </p>
            ) : (
              <div className="inline-block w-full max-w-4xl rounded-2xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 p-4 text-sm text-stone-800 dark:text-stone-100 shadow-2xs">
                <div className="flex items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-2 mb-3">
                  <div className="flex items-center gap-1.5 font-semibold text-xs text-rubric-800 dark:text-amber-300">
                    <span>✦</span>
                    <span>Kütüphanem Asistanı</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyMessage(m.content, i)}
                    className="rounded-md border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-2.5 py-0.5 text-[11px] text-stone-600 dark:text-stone-300 hover:bg-stone-100 transition cursor-pointer"
                    title="Cevabı panoya kopyala"
                  >
                    {copiedIndex === i ? '✓ Kopyalandı' : 'Kopyala'}
                  </button>
                </div>
                {m.thinking ? (
                  <details
                    open={loading && !m.content}
                    className="mb-3 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/80 p-2.5 text-xs"
                  >
                    <summary className="cursor-pointer font-medium text-stone-600 dark:text-stone-300 select-none flex items-center gap-1.5">
                      <span>{loading && !m.content ? 'Düşünüyor…' : 'Düşünce süreci'}</span>
                      {loading && !m.content ? (
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping ml-1" />
                      ) : null}
                    </summary>
                    <div className="mt-2 max-h-48 overflow-y-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-stone-700 dark:text-stone-300">
                      {m.thinking}
                    </div>
                  </details>
                ) : null}
                {loading && !m.content && !m.thinking ? (
                  <div className="flex items-center gap-2 py-2 text-xs text-stone-500 dark:text-stone-400">
                    <span className="inline-block h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
                    <span>Yanıt hazırlanıyor…</span>
                  </div>
                ) : null}
                {m.content ? <MarkdownMessage content={m.content} /> : null}
              </div>
            )}
            {m.sources && m.sources.length > 0 ? (
              <div className="mt-2 max-w-4xl rounded-xl border border-amber-200/80 dark:border-stone-700 bg-amber-50/60 dark:bg-stone-900/80 p-2.5 text-left text-xs">
                <div className="mb-1.5 font-semibold text-amber-900 dark:text-amber-300">
                  Kaynaklar ({m.sources.length})
                </div>
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {m.sources.map((s, si) => (
                    <button
                      key={si}
                      type="button"
                      onClick={() => goToSource(s)}
                      className="inline-flex items-center gap-1 rounded-md border border-amber-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2 py-1 font-medium text-rubric-700 dark:text-amber-300 hover:bg-amber-100 hover:underline cursor-pointer"
                    >
                      {s.label} →
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ))}
        {error ? <p className="text-sm text-red-700">Hata: {error}</p> : null}
      </div>

      {/* Floating Jump to Latest Message Button when scrolled up */}
      {showJumpToBottom && (
        <div className="flex justify-end py-1 shrink-0">
          <button
            type="button"
            onClick={scrollToBottom}
            className="rounded-full border border-stone-300 bg-white hover:bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700 shadow-sm transition cursor-pointer"
          >
            ↓ Son mesaja in
          </button>
        </div>
      )}

      {/* Evren API Terms Acceptance Card (shown when Evren returns HTTP 403 terms required) */}
      {evrenTermsPrompt && (
        <div className="my-2 rounded-xl border border-amber-300 bg-amber-50/90 dark:border-amber-700/70 dark:bg-stone-900 p-3.5 space-y-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-950 dark:text-amber-300">
              Evren API Kullanım Şartları (v{evrenTermsPrompt.version})
            </span>
            <button
              type="button"
              onClick={() => setEvrenTermsPrompt(null)}
              className="text-xs text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
            >
              Kapat
            </button>
          </div>
          <div className="max-h-36 overflow-y-auto whitespace-pre-wrap rounded-lg border border-amber-200 dark:border-stone-700 bg-white dark:bg-stone-950 p-2.5 text-xs leading-relaxed text-stone-800 dark:text-stone-200">
            {evrenTermsPrompt.loading ? 'Kullanım şartları Evren API’den getiriliyor…' : evrenTermsPrompt.text}
          </div>
          {evrenTermsPrompt.error ? (
            <p className="text-xs text-red-700 dark:text-red-400">{evrenTermsPrompt.error}</p>
          ) : null}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={evrenTermsPrompt.loading || evrenTermsPrompt.accepting}
              onClick={async () => {
                if (typeof window.api?.acceptEvrenTerms !== 'function') return
                setEvrenTermsPrompt((cur) => (cur ? { ...cur, accepting: true, error: null } : null))
                try {
                  let base = cloudSettings.baseUrl || DEFAULT_EVREN_BASE_URL
                  let key = cloudSettings.apiKey
                  if (!key?.trim() && typeof window.api?.getSetting === 'function') {
                    const [u, k] = await Promise.all([
                      window.api.getSetting('ai:cloud-base-url'),
                      window.api.getSetting('ai:cloud-api-key')
                    ])
                    if (u?.trim()) base = u.trim()
                    if (k?.trim()) key = k.trim()
                  }
                  await window.api.acceptEvrenTerms(base, key, evrenTermsPrompt.version)
                  const retryText = evrenTermsPrompt.retryPrompt
                  setEvrenTermsPrompt(null)
                  if (retryText.trim()) {
                    void sendPromptText(retryText)
                  }
                } catch (err) {
                  setEvrenTermsPrompt((cur) =>
                    cur
                      ? {
                          ...cur,
                          accepting: false,
                          error: err instanceof Error ? err.message : String(err)
                        }
                      : null
                  )
                }
              }}
              className="rounded-lg bg-rubric-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rubric-800 disabled:opacity-50 cursor-pointer"
            >
              {evrenTermsPrompt.accepting
                ? 'Onaylanıyor…'
                : `Okudum, Kullanım Şartlarını Onayla (v${evrenTermsPrompt.version}) ve Tekrar Gönder`}
            </button>
          </div>
        </div>
      )}

      {/* Clean Input Area */}
      <div className="mt-2.5 flex items-end gap-2 border-t border-stone-200 dark:border-stone-800 pt-2.5 shrink-0">
        <textarea
          rows={2}
          placeholder="Bir şey sorun…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              void send()
            }
          }}
          className="flex-1 resize-y rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3.5 py-2 text-sm"
        />
        {loading ? (
          <button
            type="button"
            onClick={stopGeneration}
            className="rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-red-800 hover:bg-red-100 cursor-pointer"
          >
            Durdur
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void send()}
            disabled={!model}
            className="rounded-xl border border-rubric-600 bg-rubric-700 text-white hover:bg-rubric-800 px-4 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
          >
            Gönder
          </button>
        )}
      </div>
    </div>
  )
}
