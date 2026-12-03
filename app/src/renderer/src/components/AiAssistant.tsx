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

const PRESET_TRAINING_RULES: string[] = [
  'Sadece sorduğum soruya cevap ver, sormadığım yan konulara girme',
  'Aşırı ayrıntı verme; net, anlaşılır ve akıcı Türkçe kullan',
  'Sûre veya âyet sorulduğunda kelimeler arasına nokta koymadan tam ve sahih Türkçe mealini ver',
  'Fıkıh sorularında öncelikle Hanefî mezhebinin müftâ-bih görüşünü esas al',
  'Cevapları sade maddeler halinde yaz, uzun giriş ve kapanış cümleleri kurma',
  'Âyet ve hadislerde önce Arapça metni ve tam Türkçe mealini göster, sonra kısaca açıkla'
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
  const [cloudSettingsOpen, setCloudSettingsOpen] = useState(false)
  const [cloudSettingsSaved, setCloudSettingsSaved] = useState(false)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  // Trainable / Personalized AI State
  const [responseMode, setResponseMode] = useState<AiResponseMode>('concise')
  const [strictFocus, setStrictFocus] = useState<boolean>(true)
  const [trainedRules, setTrainedRules] = useState<string[]>(DEFAULT_TRAINED_RULES)
  const [customPersona, setCustomPersona] = useState<string>('')
  const [trainingPanelOpen, setTrainingPanelOpen] = useState<boolean>(false)
  const [newRuleInput, setNewRuleInput] = useState<string>('')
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

  function changeResponseMode(nextMode: AiResponseMode): void {
    setResponseMode(nextMode)
    if (typeof window.api.setSetting === 'function') {
      void window.api.setSetting(SETTING_RESPONSE_MODE, nextMode)
    }
  }

  function toggleStrictFocus(): void {
    setStrictFocus((prev) => {
      const next = !prev
      if (typeof window.api.setSetting === 'function') {
        void window.api.setSetting(SETTING_STRICT_FOCUS, String(next))
      }
      showTrainedNotification(
        next
          ? 'Odak Kilidi Açıldı: Sadece sorduğunuz soruya cevap verilecek.'
          : 'Odak Kilidi Kapatıldı: Geniş açıklamalı cevaplara izin verildi.'
      )
      return next
    })
  }

  function persistTrainedRules(nextRules: string[]): void {
    setTrainedRules(nextRules)
    if (typeof window.api.setSetting === 'function') {
      void window.api.setSetting(SETTING_TRAINED_RULES, JSON.stringify(nextRules))
    }
  }

  function togglePresetRule(rule: string): void {
    if (trainedRules.includes(rule)) {
      const next = trainedRules.filter((r) => r !== rule)
      persistTrainedRules(next)
      showTrainedNotification('Kural eğitim listesinden çıkarıldı.')
    } else {
      const next = [...trainedRules, rule]
      persistTrainedRules(next)
      showTrainedNotification('Yeni eğitim kuralı hafızaya kaydedildi!')
    }
  }

  function addCustomRule(): void {
    const trimmed = newRuleInput.trim()
    if (!trimmed) return
    if (!trainedRules.includes(trimmed)) {
      const next = [...trainedRules, trimmed]
      persistTrainedRules(next)
    }
    setNewRuleInput('')
    showTrainedNotification('Kuralınız yapay zekâya öğretildi ve kalıcı olarak kaydedildi!')
  }

  function saveCustomPersonaText(): void {
    if (typeof window.api.setSetting === 'function') {
      void window.api.setSetting(SETTING_CUSTOM_PERSONA, customPersona.trim())
    }
    showTrainedNotification('Özel üslup ve eğitim talimatınız kaydedildi!')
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

    // Always pull latest cloud settings from storage if user just saved them in Settings
    let effectiveCloud = cloudSettings
    let effectiveModel = model
    if (typeof window.api.getSetting === 'function' && (!effectiveCloud.apiKey.trim() || !effectiveModel)) {
      const [u, k, m] = await Promise.all([
        window.api.getSetting('ai:cloud-base-url'),
        window.api.getSetting('ai:cloud-api-key'),
        window.api.getSetting('ai:cloud-model')
      ])
      if (k && k.trim()) {
        effectiveCloud = {
          baseUrl: u?.trim() || DEFAULT_EVREN_BASE_URL,
          apiKey: k.trim(),
          model: m?.trim() || DEFAULT_EVREN_MODEL
        }
        setCloudSettings(effectiveCloud)
        effectiveModel = CLOUD_MODEL_VALUE
        setModel(CLOUD_MODEL_VALUE)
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
        const friendlyFallback = directMealMarkdown
          ? `${directMealMarkdown}\n\n> *Not: Yapay zekâ modeli yanıt verirken bir sorun oluştu (${errorText}). Sûrenin kütüphanedeki tam Türkçe meali yukarıda sunulmuştur.*`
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

  function handleQuickRetrainAndRegenerate(
    instructionRule: string,
    modeOverride: AiResponseMode,
    regenerateInstruction: string
  ): void {
    if (!trainedRules.includes(instructionRule)) {
      persistTrainedRules([...trainedRules, instructionRule])
    }
    changeResponseMode(modeOverride)
    showTrainedNotification(`Öğrenildi: "${instructionRule}"`)
    // Find last user question
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')
    if (lastUserMsg && !loading) {
      void sendPromptText(lastUserMsg.content, modeOverride, regenerateInstruction)
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Top Header Bar */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 dark:border-stone-700 pb-2.5 shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <div>
            <p className="text-[10px] font-bold tracking-wider text-stone-400 uppercase">YAPAY ZEKÂ ASİSTANI</p>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <select
                aria-label="Model seç"
                value={model ?? ''}
                onChange={(e) => setModel(e.target.value)}
                className="min-w-[170px] rounded-md border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-2.5 py-1 text-xs font-medium"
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
                className="text-xs text-stone-500 underline hover:text-stone-800 dark:hover:text-stone-200"
                onClick={() => setCloudSettingsOpen((open) => !open)}
              >
                Bulut Modeli Ayarları
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-300 cursor-pointer">
            <input
              type="checkbox"
              checked={useContext}
              disabled={!selected}
              onChange={(e) => setUseContext(e.target.checked)}
              className="accent-rubric-600"
            />
            Seçili ayeti bağlam olarak kullan{selected ? ` (${selected.surah}:${selected.ayah})` : ''} ·{' '}
            {contextTafsirIds.length} tefsir
          </label>
          <label className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-300 cursor-pointer">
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
            className="rounded-md border border-stone-300 dark:border-stone-700 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-stone-600 dark:text-stone-300 hover:text-rubric-700 disabled:opacity-40"
          >
            Yeni Sohbet
          </button>
        </div>
      </div>

      {/* Response Style & Personal Training Bar ("Bana Uysun / Eğitilebilir Asistan") */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/80 dark:border-stone-700 bg-amber-50/70 dark:bg-stone-900/90 px-3 py-2 text-xs shrink-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-[11px] text-amber-950 dark:text-amber-300 mr-1">Cevap Tarzı:</span>
          {[
            { id: 'concise' as const, label: 'Kısa & Net (Sadece Sorulan)', desc: 'Aşırı ayrıntı vermez, doğrudan sorulanı cevaplar' },
            { id: 'meal_only' as const, label: 'Doğrudan Meal / Tercüme', desc: 'Sûre ve âyetlerde beklemeden tam Türkçe meali verir' },
            { id: 'balanced' as const, label: 'Dengeli Açıklama', desc: 'Orta uzunlukta, delilli ve anlaşılır izah' },
            { id: 'detailed' as const, label: 'Detaylı Şerh', desc: 'Tablolu ve çok başlıklı derinlemesine tahlil' }
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => changeResponseMode(m.id)}
              title={m.desc}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                responseMode === m.id
                  ? 'bg-emerald-800 text-amber-100 shadow-2xs'
                  : 'bg-white/90 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-300 dark:border-stone-700 hover:bg-amber-100/70'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={toggleStrictFocus}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition cursor-pointer ${
              strictFocus
                ? 'border-emerald-600 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-950 dark:text-emerald-200'
                : 'border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-400'
            }`}
            title="Açık olduğunda yapay zekâ sorduğunuz sorunun dışına çıkmaz ve aşırı ayrıntı vermez"
          >
            {strictFocus ? 'Aşırı Ayrıntı Kapalı (Sadece Sorulan)' : 'Serbest Ayrıntı Açık'}
          </button>

          <button
            type="button"
            onClick={() => setTrainingPanelOpen((prev) => !prev)}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition cursor-pointer ${
              trainingPanelOpen
                ? 'border-amber-600 bg-amber-500 text-stone-950'
                : 'border-amber-400 dark:border-amber-700 bg-amber-100/90 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 hover:bg-amber-200'
            }`}
          >
            Yapay Zekâyı Eğit ({trainedRules.length} Kural)
          </button>
        </div>
      </div>

      {trainingSavedToast && (
        <div className="mb-2 rounded-lg border border-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 px-3 py-1.5 text-xs font-semibold text-emerald-900 dark:text-emerald-200 shrink-0">
          {trainingSavedToast}
        </div>
      )}

      {/* Trainable AI Panel ("Yapay Zekâyı Eğit / Bana Uygun Hale Getir") */}
      {trainingPanelOpen && (
        <div className="mb-3 rounded-xl border-2 border-amber-400/90 dark:border-amber-700 bg-amber-50/95 dark:bg-stone-900 p-3.5 text-xs shadow-md shrink-0 space-y-3">
          <div className="flex items-start justify-between gap-2 border-b border-amber-200 dark:border-stone-700 pb-2">
            <div>
              <h4 className="font-bold text-sm text-stone-900 dark:text-amber-200">
                Yapay Zekâ Eğitim ve Kişiselleştirme Merkezi
              </h4>
              <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-0.5">
                Burada seçtiğiniz ve eklediğiniz kurallar kalıcı olarak kaydedilir; yapay zekâ her cevabında sizin üslubunuza ve kurallarınıza uyar.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTrainingPanelOpen(false)}
              className="rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2 py-0.5 text-xs font-bold text-stone-600 dark:text-stone-300"
            >
              Kapat
            </button>
          </div>

          {/* Preset Rules */}
          <div>
            <p className="font-bold text-[11px] text-stone-700 dark:text-stone-300 mb-1.5">
              Tek Tıkla Hazır Eğitim Kuralları (Aktif etmek için tıklayın):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_TRAINING_RULES.map((rule) => {
                const active = trainedRules.includes(rule)
                return (
                  <button
                    key={rule}
                    type="button"
                    onClick={() => togglePresetRule(rule)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium border text-left transition cursor-pointer ${
                      active
                        ? 'border-emerald-600 bg-emerald-700 text-white font-semibold shadow-2xs'
                        : 'border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-100'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {rule}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Add Custom Rule */}
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <p className="font-bold text-[11px] text-stone-700 dark:text-stone-300 mb-1">
                Kendi Eğitim Kuralınızı Ekleyin:
              </p>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newRuleInput}
                  onChange={(e) => setNewRuleInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addCustomRule()
                    }
                  }}
                  placeholder="Örn: Cevapları 3 cümleden uzun tutma..."
                  className="flex-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={addCustomRule}
                  className="rounded-lg bg-emerald-800 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-amber-100 cursor-pointer shrink-0"
                >
                  + Öğret
                </button>
              </div>
            </div>

            <div>
              <p className="font-bold text-[11px] text-stone-700 dark:text-stone-300 mb-1">
                Kalıcı Özel Talimat / Kişisel Üslup Notu:
              </p>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={customPersona}
                  onChange={(e) => setCustomPersona(e.target.value)}
                  placeholder="Örn: Bana medrese hocası gibi sade ve net hitap et..."
                  className="flex-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={saveCustomPersonaText}
                  className="rounded-lg border border-amber-500 bg-amber-200 hover:bg-amber-300 px-3 py-1.5 text-xs font-bold text-stone-900 cursor-pointer shrink-0"
                >
                  Kaydet
                </button>
              </div>
            </div>
          </div>

          {/* Active Custom Rules List */}
          {trainedRules.length > 0 && (
            <div className="border-t border-amber-200 dark:border-stone-700 pt-2">
              <p className="text-[11px] font-bold text-stone-600 dark:text-stone-400 mb-1">
                Şu An Aktif Olan Eğitim Kurallarınız ({trainedRules.length}):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {trainedRules.map((r, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-md border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-[11px] text-emerald-950 dark:text-emerald-200"
                  >
                    <span>{r}</span>
                    <button
                      type="button"
                      onClick={() => persistTrainedRules(trainedRules.filter((_, i) => i !== idx))}
                      className="text-red-600 hover:text-red-800 font-bold ml-1 cursor-pointer"
                      title="Bu kuralı sil"
                      aria-label="Bu kuralı sil"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {cloudSettingsOpen ? (
        <div className="mb-3 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 p-3 text-xs shrink-0">
          <p className="font-medium text-stone-700 dark:text-stone-200">Bulut Modeli Ayarları</p>
          <p className="mt-1 text-stone-500">Evren için tam chat-completions adresini girin; otomatik yol eklenmez.</p>
          <div className="mt-2 grid gap-2 md:grid-cols-3">
            <label className="flex flex-col gap-1">
              Base URL
              <input
                aria-label="Evren Base URL"
                value={cloudSettings.baseUrl}
                onChange={(e) => setCloudSettings((s) => ({ ...s, baseUrl: e.target.value }))}
                className="rounded-sm border border-stone-300 bg-white px-2 py-1"
                placeholder="https://.../v1/chat/completions"
              />
            </label>
            <label className="flex flex-col gap-1">
              API anahtarı
              <input
                aria-label="Evren API anahtarı"
                type="password"
                value={cloudSettings.apiKey}
                onChange={(e) => setCloudSettings((s) => ({ ...s, apiKey: e.target.value }))}
                className="rounded-sm border border-stone-300 bg-white px-2 py-1"
              />
            </label>
            <label className="flex flex-col gap-1">
              Model adı
              <input
                aria-label="Evren model adı"
                value={cloudSettings.model}
                onChange={(e) => setCloudSettings((s) => ({ ...s, model: e.target.value }))}
                className="rounded-sm border border-stone-300 bg-white px-2 py-1"
                placeholder="model-id"
              />
            </label>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <button type="button" onClick={saveCloudSettings} className="rounded-sm border border-stone-300 px-3 py-1 hover:bg-stone-200">
              Kaydet
            </button>
            {cloudSettingsSaved ? <span className="text-green-700">Kaydedildi</span> : null}
          </div>
        </div>
      ) : null}

      {usingCloud ? (
        <p className="mb-2 rounded-sm border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs text-amber-900 shrink-0">
          Bu model bulutta çalışır — sorularınız ve varsa eklenen ayet/tefsir metni Evren sunucusuna gönderilir.
        </p>
      ) : null}

      <p className="mb-2 text-xs text-stone-400 shrink-0">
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
              <p className="inline-block max-w-prose rounded-xl bg-rubric-50 dark:bg-stone-800 border border-rubric-200/60 dark:border-stone-700 px-3.5 py-2 text-sm font-medium text-stone-800 dark:text-stone-100">
                {m.content}
              </p>
            ) : (
              <div className="inline-block w-full max-w-4xl rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 p-4 text-sm text-stone-800 dark:text-stone-100 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-2 mb-3">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-rubric-800 dark:text-amber-300">
                    <span>✦</span>
                    <span>
                      {responseMode === 'meal_only'
                        ? 'Sahih Sûre / Âyet Meali'
                        : responseMode === 'concise'
                          ? 'Kısa & Net Cevap'
                          : 'İlmî Tahlil ve İzah'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {i === messages.length - 1 && !loading && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickRetrainAndRegenerate(
                              'Aşırı ayrıntı verme; çok kısa ve öz cevap ver',
                              'concise',
                              'Bu soruyu aşırı ayrıntıya girmeden, sadece sorulan kısmı en fazla 3-4 cümleyle çok kısa ve öz olarak cevapla.'
                            )
                          }
                          className="rounded border border-amber-300 dark:border-stone-700 bg-amber-50 dark:bg-stone-800 px-2 py-0.5 text-[10px] font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100 transition cursor-pointer"
                          title="Bu cevabı kısalt ve yapay zekâya kısa cevap vermeyi öğret"
                        >
                          Daha Kısa Yaz (Öğret)
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickRetrainAndRegenerate(
                              'Sadece sorduğum soruya cevap ver, sormadığım yan konulara girme',
                              'concise',
                              'Yan konulara girmeden sadece ve sadece sorduğum sorunun doğrudan cevabını ver.'
                            )
                          }
                          className="rounded border border-emerald-300 dark:border-stone-700 bg-emerald-50 dark:bg-stone-800 px-2 py-0.5 text-[10px] font-semibold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100 transition cursor-pointer"
                          title="Konu dışına çıkmadan sadece sorulanı cevaplat"
                        >
                          Sadece Sorulanı Cevapla
                        </button>
                        {m.directMealMarkdown && m.content !== m.directMealMarkdown && (
                          <button
                            type="button"
                            onClick={() => {
                              setMessages((prev) => {
                                const next = [...prev]
                                next[i] = { ...next[i], content: m.directMealMarkdown! }
                                return next
                              })
                            }}
                            className="rounded border border-sky-300 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-900 hover:bg-sky-100 transition cursor-pointer"
                          >
                            Sadece Tam Mealini Göster
                          </button>
                        )}
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => void copyMessage(m.content, i)}
                      className="rounded border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-2.5 py-0.5 text-[11px] text-stone-600 dark:text-stone-300 hover:bg-stone-100 transition shadow-2xs"
                      title="Cevabı panoya kopyala"
                    >
                      {copiedIndex === i ? '✓ Kopyalandı' : 'Kopyala'}
                    </button>
                  </div>
                </div>
                {m.thinking ? (
                  <details
                    open={loading && !m.content}
                    className="mb-3 rounded-lg border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/60 dark:bg-stone-800/80 p-2.5 text-xs"
                  >
                    <summary className="cursor-pointer font-medium text-amber-900 dark:text-amber-200 select-none flex items-center gap-1.5">
                      <span>
                        {loading && !m.content
                          ? 'Yapay zekâ tahlil ediyor ve düşünüyor...'
                          : 'Tahlil Notları ve Düşünce Süreci'}
                      </span>
                      {loading && !m.content ? (
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500 animate-ping ml-1" />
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
                    <span>Yapay zekâ yanıt hazırlıyor...</span>
                  </div>
                ) : null}
                {m.content ? <MarkdownMessage content={m.content} /> : null}
              </div>
            )}
            {m.sources && m.sources.length > 0 ? (
              <div className="mt-2 max-w-4xl rounded-lg border border-amber-200 dark:border-stone-700 bg-amber-50/70 dark:bg-stone-900/80 p-2.5 text-left text-xs shadow-2xs">
                <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-amber-900 dark:text-amber-300">
                  <span>Doğrulanmış Delil ve Kaynaklar ({m.sources.length}):</span>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px]">
                  {m.sources.map((s, si) => (
                    <button
                      key={si}
                      type="button"
                      onClick={() => goToSource(s)}
                      className="inline-flex items-center gap-1 rounded border border-amber-300 dark:border-stone-700 bg-white dark:bg-stone-800 px-2 py-1 font-medium text-rubric-700 dark:text-amber-300 shadow-2xs hover:bg-amber-100 hover:underline"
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
            className="rounded-full border border-amber-400 bg-amber-100 hover:bg-amber-200 px-3.5 py-1 text-xs font-bold text-amber-950 shadow-md transition cursor-pointer"
          >
            ⬇ Kaldığın Yere / Son Mesaja İn
          </button>
        </div>
      )}

      {/* Quick Action Prompt Chips */}
      <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-stone-200 dark:border-stone-800 pt-2.5 shrink-0">
        <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider mr-1">Hızlı İstek:</span>
        {[
          { label: 'Sadece Mealini Ver', suffix: 'Yorum katmadan doğrudan âyet âyet tam Türkçe mealini ver.' },
          { label: 'Kısa & Öz Cevapla', suffix: 'Aşırı ayrıntıya girmeden sadece sorduğum şeyi kısaca cevapla.' },
          { label: 'Tabloyla Özetle', suffix: 'Bunu şematik bir tablo ve kısa maddeler halinde özetle.' },
          { label: 'Hanefî Hükmü Nedir?', suffix: 'Bu meselenin Hanefî mezhebindeki müftâ-bih hükmünü ve delilini kısaca açıkla.' },
          { label: 'Nüzul Sebebi', suffix: 'Bu sûrenin/âyetin nüzul sebebini ve tarihsel bağlamını kısaca açıkla.' }
        ].map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() => {
              setInput((prev) => (prev.trim() ? `${prev.trim()} ${chip.suffix}` : chip.suffix))
            }}
            className="rounded-full border border-amber-300 dark:border-stone-700 bg-amber-50/80 dark:bg-stone-800 hover:bg-amber-100 px-2.5 py-1 text-[11px] font-medium text-amber-900 dark:text-amber-200 transition-colors shadow-2xs cursor-pointer"
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Input Area */}
      <div className="mt-2 flex items-end gap-2 shrink-0">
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
          className="flex-1 resize-y rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 px-3 py-2 text-sm"
        />
        {loading ? (
          <button
            type="button"
            onClick={stopGeneration}
            className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-xs font-bold uppercase tracking-wide text-red-800 hover:bg-red-100 cursor-pointer"
          >
            Durdur
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void send()}
            disabled={!model}
            className="rounded-lg border border-rubric-600 bg-rubric-700 text-white hover:bg-rubric-800 px-4 py-2 text-xs font-bold uppercase tracking-wide disabled:opacity-65 cursor-pointer"
          >
            Gönder
          </button>
        )}
      </div>
      <p className="mt-1 text-[10px] text-stone-400 shrink-0">Enter: gönder · Shift+Enter: yeni satır</p>
    </div>
  )
}
