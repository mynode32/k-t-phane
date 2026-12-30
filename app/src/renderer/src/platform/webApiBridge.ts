import type { KutuphanemApi } from '../../../preload'
import type {
  BookmarkWithLabel,
  ChatMessageRecord,
  HatimJuz,
  Highlight,
  Note,
  NoteWithLabel,
  PersonalBook,
  RecentlyRead
} from '../../../main/db/queries'
import { registerMobileLibraryClient } from './libraryClient'
import pkg from '../../../../package.json'

const API_URL_KEY = 'kutuphanem:api-url'
const API_TOKEN_KEY = 'kutuphanem:api-token'
const USER_STORE_PREFIX = 'kutuphanem:user:v1:'

const CACHEABLE_METHODS = new Set([
  'listSurahs',
  'listQuranNavigation',
  'listTafsirSources',
  'listMealSources',
  'listQuranTopics',
  'listHadithBooks',
  'listHadithTopics',
  'listHadithNarrators',
  'listNawawiForty',
  'listMufredatEntries',
  'listWirdTexts',
  'listBooks',
  'listBooksWithMeta',
  'listTopics',
  'listSiraEvents',
  'listSections'
])

const rpcCache = new Map<string, unknown>()

export function getApiBaseUrl(): string {
  try {
    const saved = localStorage.getItem(API_URL_KEY)?.trim()
    if (saved) return saved.replace(/\/+$/, '')
  } catch {
    // ignore
  }
  const envUrl = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_URL?.trim()
  if (envUrl) return envUrl.replace(/\/+$/, '')
  if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
    const port = window.location.port
    if (port === '3847' || port === '3891' || port === '8765' || port === '8787') {
      return window.location.origin
    }
  }
  return ''
}

export function setApiBaseUrl(url: string): void {
  const clean = url.trim().replace(/\/+$/, '')
  try {
    if (clean) localStorage.setItem(API_URL_KEY, clean)
    else localStorage.removeItem(API_URL_KEY)
  } catch {
    // ignore
  }
  rpcCache.clear()
}

export function getApiToken(): string {
  try {
    return localStorage.getItem(API_TOKEN_KEY)?.trim() || ''
  } catch {
    return ''
  }
}

export function setApiToken(token: string): void {
  const clean = token.trim()
  try {
    if (clean) localStorage.setItem(API_TOKEN_KEY, clean)
    else localStorage.removeItem(API_TOKEN_KEY)
  } catch {
    // ignore
  }
}

export async function checkApiHealth(
  overrideUrl?: string
): Promise<{ ok: boolean; version?: string; surahs?: number; books?: number; hadithBooks?: number; error?: string }> {
  const base = (overrideUrl !== undefined ? overrideUrl : getApiBaseUrl()).trim().replace(/\/+$/, '')
  if (!base) return { ok: false, error: 'Sunucu adresi tanımlı değil.' }
  try {
    const headers: Record<string, string> = {}
    const token = getApiToken()
    if (token) headers.Authorization = `Bearer ${token}`
    const res = await fetch(`${base}/api/health`, { headers })
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` }
    const data = (await res.json()) as {
      ok: boolean
      version?: string
      surahs?: number
      books?: number
      hadithBooks?: number
    }
    return data
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  }
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(USER_STORE_PREFIX + key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(USER_STORE_PREFIX + key, JSON.stringify(value))
  } catch {
    // ignore quota errors
  }
}

export function exportLocalUserData(): string {
  const dump: Record<string, unknown> = {}
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith(USER_STORE_PREFIX)) {
        dump[k.slice(USER_STORE_PREFIX.length)] = JSON.parse(localStorage.getItem(k) || 'null')
      }
    }
  } catch {
    // ignore
  }
  return JSON.stringify({ exportedAt: new Date().toISOString(), app: 'kutuphanem-web', data: dump }, null, 2)
}

export function importLocalUserData(jsonText: string): number {
  const parsed = JSON.parse(jsonText) as { data?: Record<string, unknown> }
  if (!parsed || typeof parsed.data !== 'object' || !parsed.data) {
    throw new Error('Geçersiz yedek dosyası formatı.')
  }
  let count = 0
  for (const [k, v] of Object.entries(parsed.data)) {
    writeLocal(k, v)
    count++
  }
  return count
}

async function callRpc<T>(method: string, args: unknown[] = []): Promise<T> {
  const cacheKey = `${method}:${JSON.stringify(args)}`
  if (CACHEABLE_METHODS.has(method) && rpcCache.has(cacheKey)) {
    return rpcCache.get(cacheKey) as T
  }

  const base = getApiBaseUrl()
  if (!base) {
    throw new Error(
      'Kütüphane sunucusu bağlı değil. Çevrimdışı kullanım için Masaüstü (.exe) veya Android (.apk) uygulamasını kurabilir, ya da Ayarlar bölümünden sunucu adresini girebilirsiniz.'
    )
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  const token = getApiToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${base}/api/rpc/${method}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ args })
  })

  if (!res.ok) {
    const errText = await res.text().catch(() => `HTTP ${res.status}`)
    throw new Error(`API hatası (${method}): ${errText}`)
  }

  const data = (await res.json()) as { result: T }
  if (CACHEABLE_METHODS.has(method)) {
    rpcCache.set(cacheKey, data.result)
  }
  return data.result
}

export function createWebApiBase(): KutuphanemApi {
  const chunkListeners = new Set<(delta: string) => void>()
  const thinkingListeners = new Set<(delta: string) => void>()
  let activeAiAbort: AbortController | null = null

  const touchRecent = (bookId: string, title: string, position: string): void => {
    const list = readLocal<RecentlyRead[]>('recent', [])
    const filtered = list.filter((r) => r.book_id !== bookId)
    filtered.unshift({ book_id: bookId, title, position, updated_at: new Date().toISOString() })
    writeLocal('recent', filtered.slice(0, 20))
  }

  const api: KutuphanemApi = {
    // --- Remote Library RPCs (3.67 GB SQLite API) ---
    listSurahs: () => callRpc('listSurahs'),
    listQuranNavigation: () => callRpc('listQuranNavigation'),
    getAyahs: (surah) => callRpc('getAyahs', [surah]),
    getAyahsByPage: (page) => callRpc('getAyahsByPage', [page]),
    getMealsForAyah: (surah, ayah) => callRpc('getMealsForAyah', [surah, ayah]),
    getAsbabAlNuzul: (surah, ayah) => callRpc('getAsbabAlNuzul', [surah, ayah]),
    listAllAsbabAlNuzul: (surah) => callRpc('listAllAsbabAlNuzul', surah !== undefined ? [surah] : []),
    listQuranTopics: () => callRpc('listQuranTopics'),
    getAyahsForQuranTopic: (topicId) => callRpc('getAyahsForQuranTopic', [topicId]),
    getTafsirsForAyah: (surah, ayah, sourceIds) => callRpc('getTafsirsForAyah', [surah, ayah, sourceIds]),
    getAyahTafsirCounts: (surah, ayah, allowedSourceIds) =>
      callRpc('getAyahTafsirCounts', [surah, ayah, allowedSourceIds]),
    getTafsirsForSurah: (surah, sourceId) => callRpc('getTafsirsForSurah', [surah, sourceId]),
    getTafsirsForSurahPage: (surah, sourceId, options) =>
      callRpc('getTafsirsForSurahPage', [surah, sourceId, options]),
    getTafsirHeadingsForAyah: (surah, ayah, sourceIds) =>
      callRpc('getTafsirHeadingsForAyah', [surah, ayah, sourceIds]),
    listTafsirSources: () => callRpc('listTafsirSources'),
    listMealSources: () => callRpc('listMealSources'),
    searchAyahs: (query) => callRpc('searchAyahs', [query]),
    searchTafsirs: (query) => callRpc('searchTafsirs', [query]),

    listHadithBooks: () => callRpc('listHadithBooks'),
    getHadithSections: (bookId) => callRpc('getHadithSections', [bookId]),
    getHadiths: (bookId, sectionNumber) => callRpc('getHadiths', [bookId, sectionNumber]),
    getHadithsPage: (bookId, sectionNumber, page) => callRpc('getHadithsPage', [bookId, sectionNumber, page]),
    getHadithByNumber: (bookId, hadithNumber) => callRpc('getHadithByNumber', [bookId, hadithNumber]),
    searchHadiths: (query, bookId) => callRpc('searchHadiths', [query, bookId]),
    searchHadithsPage: (query, bookId, page) => callRpc('searchHadithsPage', [query, bookId, page]),
    getFullArabicCommentary: (bookId, hadithNumber) =>
      callRpc<Awaited<ReturnType<KutuphanemApi['getFullArabicCommentary']>>>('getFullArabicCommentary', [
        bookId,
        hadithNumber
      ]).catch(() => null),
    getHadeethEncRecords: (bookId, hadithNumber) =>
      callRpc<Awaited<ReturnType<KutuphanemApi['getHadeethEncRecords']>>>('getHadeethEncRecords', [
        bookId,
        hadithNumber
      ]).catch(() => []),
    listHadithTopics: () => callRpc('listHadithTopics'),
    getHadithsForTopic: (topicId) => callRpc('getHadithsForTopic', [topicId]),
    getHadithCrossReferences: (bookId, hadithNumber) => callRpc('getHadithCrossReferences', [bookId, hadithNumber]),
    listNawawiForty: () => callRpc('listNawawiForty'),
    getNawawiHadith: (hadithNo) => callRpc('getNawawiHadith', [hadithNo]),
    getDailyHadith: (dateSeed) => callRpc('getDailyHadith', dateSeed ? [dateSeed] : []),
    listHadithNarrators: () => callRpc('listHadithNarrators'),
    getHadithNarrator: (id) => callRpc('getHadithNarrator', [id]),
    getHadithsForAyah: (surah, ayah) => callRpc('getHadithsForAyah', [surah, ayah]),
    getAyahsForHadith: (bookId, hadithNumber) => callRpc('getAyahsForHadith', [bookId, hadithNumber]),
    listAllAyahHadithLinks: () => callRpc('listAllAyahHadithLinks'),
    listRiyadusSalihin: (chapterNo) => callRpc('listRiyadusSalihin', chapterNo !== undefined ? [chapterNo] : []),

    getWordInfo: (surah, ayah, wordPosition) => callRpc('getWordInfo', [surah, ayah, wordPosition]),
    searchByRoot: (root) => callRpc('searchByRoot', [root]),
    getRootSemanticDetails: (root) => callRpc('getRootSemanticDetails', [root]),
    searchDictionary: (query) => callRpc('searchDictionary', [query]),
    translateArabicText: (text, contextText) => callRpc('translateArabicText', [text, contextText]),
    listMufredatEntries: () => callRpc('listMufredatEntries'),
    searchMufredat: (query) => callRpc('searchMufredat', [query]),
    searchClassicalLexicon: (query, limit) => callRpc('searchClassicalLexicon', [query, limit]),

    listWirdTexts: () => callRpc('listWirdTexts'),
    listWirdsByCollection: (collection) => callRpc('listWirdsByCollection', [collection]),
    getWirdForDay: (dayOfWeek) => callRpc('getWirdForDay', [dayOfWeek]),

    listBooks: () => callRpc('listBooks'),
    listBooksWithMeta: () => callRpc('listBooksWithMeta'),
    getBookSections: (bookId) => callRpc('getBookSections', [bookId]),
    listTopics: () => callRpc('listTopics'),
    getTopicComparison: (topicId) => callRpc('getTopicComparison', [topicId]),
    listSiraEvents: () => callRpc('listSiraEvents'),
    getSiraEventSections: (eventId) => callRpc('getSiraEventSections', [eventId]),

    getSurahHadiths: (surah) => callRpc('getSurahHadiths', [surah]),
    getSurahLexiconAndGrammar: (surah) => callRpc('getSurahLexiconAndGrammar', [surah]),
    getSurahBookMentions: (surah) => callRpc('getSurahBookMentions', [surah]),
    getSahabeLibraryDossier: (termsTr, termsAr) =>
      callRpc<Awaited<ReturnType<KutuphanemApi['getSahabeLibraryDossier']>>>(
        'getSahabeLibraryDossier',
        [termsTr, termsAr]
      ).catch(() => ({
        hadiths: [],
        hadithTotal: 0,
        bookSections: [],
        bookTotal: 0,
        tafsirs: [],
        tafsirTotal: 0,
        asbab: []
      })),

    globalSearch: (query, limit) => callRpc('globalSearch', [query, limit]),
    searchLibraryContext: (question) =>
      callRpc<Awaited<ReturnType<KutuphanemApi['searchLibraryContext']>>>('searchLibraryContext', [question]).catch(
        () => null
      ),
    listAiModels: () =>
      callRpc<Awaited<ReturnType<KutuphanemApi['listAiModels']>>>('listAiModels').catch(() => []),

    isLibraryEmpty: async () => {
      if (!getApiBaseUrl()) return false
      try {
        return await callRpc<boolean>('isLibraryEmpty')
      } catch {
        return false
      }
    },
    getAppVersion: async () => `${pkg.version}-pwa`,
    listSections: async () => {
      try {
        return await callRpc('listSections')
      } catch {
        return []
      }
    },
    getDataDir: async () => getApiBaseUrl() || 'Mobil / Web (Yerel Depolama)',
    setDataDir: async (dir) => {
      setApiBaseUrl(dir)
      return dir
    },
    pickDataDir: async () => null,

    // --- Local Phone User Data (100% Offline in localStorage) ---
    getReadingProgress: async () => readLocal<{ surah: number; ayah: number } | null>('quran_progress', null),
    setReadingProgress: async (surah, ayah) => {
      writeLocal('quran_progress', { surah, ayah })
      touchRecent('quran', "Kur'an-ı Kerim", `${surah}:${ayah}`)
    },

    getBookProgress: async (bookId) => {
      const map = readLocal<Record<string, number>>('book_progress', {})
      return map[bookId] ?? null
    },
    setBookProgress: async (bookId, sectionId) => {
      const map = readLocal<Record<string, number>>('book_progress', {})
      map[bookId] = sectionId
      writeLocal('book_progress', map)
      touchRecent(bookId, bookId, String(sectionId))
    },

    listRecentlyRead: async () => readLocal<RecentlyRead[]>('recent', []),

    getWirdLog: async (date) => {
      const all = readLocal<Record<string, Record<string, boolean>>>('wird_log', {})
      return all[date] ?? {}
    },
    getWirdLogMonth: async (yearMonth) => {
      const all = readLocal<Record<string, Record<string, boolean>>>('wird_log', {})
      const out: Record<string, number> = {}
      for (const [date, map] of Object.entries(all)) {
        if (date.startsWith(yearMonth)) {
          const count = Object.values(map).filter(Boolean).length
          if (count > 0) out[date] = count
        }
      }
      return out
    },
    setWirdDone: async (date, wirdId, done) => {
      const all = readLocal<Record<string, Record<string, boolean>>>('wird_log', {})
      const day = all[date] ?? {}
      day[wirdId] = done
      all[date] = day
      writeLocal('wird_log', all)
    },
    getWirdCounters: async (date) => {
      const all = readLocal<Record<string, Record<string, number>>>('wird_counters', {})
      return all[date] ?? {}
    },
    setWirdCounter: async (date, wirdId, count) => {
      const all = readLocal<Record<string, Record<string, number>>>('wird_counters', {})
      const day = all[date] ?? {}
      day[wirdId] = count
      all[date] = day
      writeLocal('wird_counters', all)
    },

    getHadithMemorization: async (bookId, hadithNumber) => {
      const map = readLocal<Record<string, { status: string; updated_at: string }>>('hadith_mem', {})
      return map[`${bookId}:${hadithNumber}`]?.status ?? null
    },
    setHadithMemorization: async (bookId, hadithNumber, status) => {
      const map = readLocal<Record<string, { status: string; updated_at: string }>>('hadith_mem', {})
      const key = `${bookId}:${hadithNumber}`
      if (!status) delete map[key]
      else map[key] = { status, updated_at: new Date().toISOString() }
      writeLocal('hadith_mem', map)
    },
    listMemorizedHadiths: async () => {
      const map = readLocal<Record<string, { status: string; updated_at: string }>>('hadith_mem', {})
      return Object.entries(map).map(([k, v]) => {
        const [book_id, num] = k.split(':')
        return {
          book_id,
          hadith_number: Number(num),
          status: v.status,
          updated_at: v.updated_at,
          text_tr: null,
          book_title: book_id
        }
      })
    },

    listNotes: async (targetType, targetId) => {
      const all = readLocal<Note[]>('notes', [])
      return all.filter((n) => n.target_type === targetType && n.target_id === targetId)
    },
    addNote: async (targetType, targetId, text) => {
      const all = readLocal<Note[]>('notes', [])
      const note: Note = {
        id: Date.now(),
        target_type: targetType,
        target_id: targetId,
        text,
        created_at: new Date().toISOString()
      }
      all.unshift(note)
      writeLocal('notes', all)
      return note
    },
    deleteNote: async (id) => {
      const all = readLocal<Note[]>('notes', [])
      writeLocal(
        'notes',
        all.filter((n) => n.id !== id)
      )
    },
    listAllNotes: async () => {
      const all = readLocal<Note[]>('notes', [])
      return all.map<NoteWithLabel>((n) => ({
        ...n,
        label: `${n.target_type} · ${n.target_id}`,
        preview: n.text.slice(0, 120)
      }))
    },

    isBookmarked: async (targetType, targetId) => {
      const all = readLocal<BookmarkWithLabel[]>('bookmarks', [])
      return all.some((b) => b.target_type === targetType && b.target_id === targetId)
    },
    addBookmark: async (targetType, targetId) => {
      const all = readLocal<BookmarkWithLabel[]>('bookmarks', [])
      if (all.some((b) => b.target_type === targetType && b.target_id === targetId)) return
      all.unshift({
        id: Date.now(),
        target_type: targetType,
        target_id: targetId,
        label: `${targetType} · ${targetId}`,
        preview: '',
        created_at: new Date().toISOString()
      })
      writeLocal('bookmarks', all)
    },
    removeBookmark: async (targetType, targetId) => {
      const all = readLocal<BookmarkWithLabel[]>('bookmarks', [])
      writeLocal(
        'bookmarks',
        all.filter((b) => !(b.target_type === targetType && b.target_id === targetId))
      )
    },
    listBookmarks: async () => readLocal<BookmarkWithLabel[]>('bookmarks', []),

    listHighlights: async (targetType, targetId) => {
      const all = readLocal<Highlight[]>('highlights', [])
      return all.filter(
        (h) => (!targetType || h.target_type === targetType) && (!targetId || h.target_id === targetId)
      )
    },
    addHighlight: async (targetType, targetId, color, textSnippet) => {
      const all = readLocal<Highlight[]>('highlights', [])
      const item: Highlight = {
        id: Date.now(),
        target_type: targetType,
        target_id: targetId,
        color,
        text_snippet: textSnippet ?? null,
        created_at: new Date().toISOString()
      }
      all.unshift(item)
      writeLocal('highlights', all)
      return item
    },
    removeHighlight: async (id) => {
      const all = readLocal<Highlight[]>('highlights', [])
      writeLocal(
        'highlights',
        all.filter((h) => h.id !== id)
      )
    },

    getHatimTracker: async () => {
      const saved = readLocal<Record<number, { is_completed: boolean; completed_at: string | null }>>('hatim', {})
      const out: HatimJuz[] = []
      for (let juz = 1; juz <= 30; juz++) {
        out.push({
          juz_number: juz,
          is_completed: Boolean(saved[juz]?.is_completed),
          completed_at: saved[juz]?.completed_at ?? null
        })
      }
      return out
    },
    setHatimJuz: async (juzNumber, isCompleted) => {
      const saved = readLocal<Record<number, { is_completed: boolean; completed_at: string | null }>>('hatim', {})
      saved[juzNumber] = { is_completed: isCompleted, completed_at: isCompleted ? new Date().toISOString() : null }
      writeLocal('hatim', saved)
    },

    listChatHistory: async () => readLocal<ChatMessageRecord[]>('ai_history', []),
    addChatMessage: async (role, content) => {
      const all = readLocal<ChatMessageRecord[]>('ai_history', [])
      all.push({ id: Date.now(), role, content, created_at: new Date().toISOString() })
      writeLocal('ai_history', all.slice(-100))
    },
    clearChatHistory: async () => {
      writeLocal('ai_history', [])
    },

    getSetting: async (key) => {
      const map = readLocal<Record<string, string>>('settings', {})
      return map[key] ?? null
    },
    setSetting: async (key, value) => {
      const map = readLocal<Record<string, string>>('settings', {})
      map[key] = value
      writeLocal('settings', map)
    },

    // --- AI Streaming via Direct Cloud (Evren) or Backend SSE ---
    getEvrenTermsText: async (baseUrl: string, apiKey: string) => {
      const cleaned = (baseUrl || 'https://evren-llmapi.ssyz.org.tr/v1/chat/completions').trim().replace(/\/+$/, '')
      const v1 = cleaned.endsWith('/v1/chat/completions')
        ? cleaned.slice(0, -'/chat/completions'.length)
        : cleaned.endsWith('/chat/completions')
          ? cleaned.slice(0, -'/chat/completions'.length)
          : cleaned.endsWith('/v1')
            ? cleaned
            : `${cleaned}/v1`
      const key = apiKey.trim().replace(/^["'`]+|["'`]+$/g, '').replace(/^bearer\s+/i, '').replace(/\s+/g, '')
      const url = `${v1}/terms/text`
      const headers = { Accept: 'application/json', 'X-API-Key': key, Authorization: `Bearer ${key}` }

      const parsePayload = (rawOrObj: unknown): { version: number; text: string } => {
        if (rawOrObj && typeof rawOrObj === 'object') {
          const parsed = rawOrObj as { version?: number; content?: string; text?: string; terms?: string; message?: string }
          return {
            version: typeof parsed.version === 'number' && parsed.version >= 1 ? Math.trunc(parsed.version) : 1,
            text: String(parsed.content ?? parsed.text ?? parsed.terms ?? parsed.message ?? JSON.stringify(rawOrObj))
          }
        }
        const raw = String(rawOrObj ?? '')
        try {
          const parsed = JSON.parse(raw) as { version?: number; content?: string; text?: string; terms?: string; message?: string }
          return {
            version: typeof parsed.version === 'number' && parsed.version >= 1 ? Math.trunc(parsed.version) : 1,
            text: String(parsed.content ?? parsed.text ?? parsed.terms ?? parsed.message ?? raw)
          }
        } catch {
          return { version: 1, text: raw }
        }
      }

      const cap = typeof window !== 'undefined' ? (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor : undefined
      if (cap?.isNativePlatform?.()) {
        const { CapacitorHttp } = await import('@capacitor/core')
        const nativeRes = await CapacitorHttp.get({ url, headers })
        if (nativeRes.status < 200 || nativeRes.status >= 300) {
          const detail = typeof nativeRes.data === 'string' ? nativeRes.data.slice(0, 200) : JSON.stringify(nativeRes.data ?? '').slice(0, 200)
          throw new Error(`Kullanım şartları alınamadı (HTTP ${nativeRes.status}): ${detail}`)
        }
        return parsePayload(nativeRes.data)
      }

      const res = await fetch(url, { method: 'GET', headers })
      const raw = await res.text()
      if (!res.ok) throw new Error(`Kullanım şartları alınamadı (HTTP ${res.status}): ${raw.slice(0, 200)}`)
      return parsePayload(raw)
    },
    acceptEvrenTerms: async (baseUrl: string, apiKey: string, version = 1) => {
      const cleaned = (baseUrl || 'https://evren-llmapi.ssyz.org.tr/v1/chat/completions').trim().replace(/\/+$/, '')
      const v1 = cleaned.endsWith('/v1/chat/completions')
        ? cleaned.slice(0, -'/chat/completions'.length)
        : cleaned.endsWith('/chat/completions')
          ? cleaned.slice(0, -'/chat/completions'.length)
          : cleaned.endsWith('/v1')
            ? cleaned
            : `${cleaned}/v1`
      const key = apiKey.trim().replace(/^["'`]+|["'`]+$/g, '').replace(/^bearer\s+/i, '').replace(/\s+/g, '')
      const safeVersion = Math.max(1, Math.trunc(Number(version) || 1))
      const url = `${v1}/terms/accept`
      const headers = { 'Content-Type': 'application/json', 'X-API-Key': key, Authorization: `Bearer ${key}` }

      const cap = typeof window !== 'undefined' ? (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor : undefined
      if (cap?.isNativePlatform?.()) {
        const { CapacitorHttp } = await import('@capacitor/core')
        const nativeRes = await CapacitorHttp.post({
          url,
          headers,
          data: { version: safeVersion }
        })
        const detail = typeof nativeRes.data === 'string' ? nativeRes.data.slice(0, 200) : JSON.stringify(nativeRes.data ?? '').slice(0, 200)
        if (nativeRes.status < 200 || nativeRes.status >= 300) {
          throw new Error(`Kullanım şartları onaylanamadı (HTTP ${nativeRes.status}): ${detail}`)
        }
        return { ok: true, message: detail }
      }

      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({ version: safeVersion })
      })
      const raw = await res.text()
      if (!res.ok) throw new Error(`Kullanım şartları onaylanamadı (HTTP ${res.status}): ${raw.slice(0, 200)}`)
      return { ok: true, message: raw.slice(0, 200) }
    },
    aiChatStream: async (model, messages, provider = 'ollama', cloudConfig) => {
      activeAiAbort?.abort()
      const ac = new AbortController()
      activeAiAbort = ac

      const emitCloudContent = (parsed: {
        choices?: Array<{
          delta?: { content?: string; reasoning?: string; reasoning_content?: string }
          message?: { content?: string; reasoning?: string; reasoning_content?: string }
        }>
      }): string => {
        const choice = parsed.choices?.[0]
        const reasoning =
          choice?.delta?.reasoning ??
          choice?.delta?.reasoning_content ??
          choice?.message?.reasoning ??
          choice?.message?.reasoning_content ??
          ''
        const delta = choice?.delta?.content ?? choice?.message?.content ?? ''
        if (reasoning) thinkingListeners.forEach((cb) => cb(reasoning))
        if (delta) chunkListeners.forEach((cb) => cb(delta))
        return delta
      }

      // 1. Direct Cloud (Evren) call — works on Android APK & Web with ONLY an API key (no Kütüphane API server needed!)
      if (provider === 'cloud' && cloudConfig?.apiKey?.trim()) {
        let endpoint = (cloudConfig.baseUrl?.trim() || 'https://evren-llmapi.ssyz.org.tr/v1/chat/completions').replace(/\/+$/, '')
        if (endpoint.endsWith('/v1')) endpoint = `${endpoint}/chat/completions`
        const apiKey = cloudConfig.apiKey
          .trim()
          .replace(/^["'`]+|["'`]+$/g, '')
          .replace(/^bearer\s+/i, '')
          .replace(/\s+/g, '')
        const resolvedModel = model?.trim() || 'auto'

        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-API-Key': apiKey,
              Authorization: `Bearer ${apiKey}`
            },
            body: JSON.stringify({ model: resolvedModel, messages, stream: true }),
            signal: ac.signal
          })

          if (!res.ok) {
            let detail = ''
            try {
              detail = (await res.text()).trim().slice(0, 260)
            } catch {
              // ignore
            }
            if (res.status === 403 && /terms|kullan[ıi]m\s*[şs]art/i.test(detail)) {
              const m = detail.match(/"version"\s*:\s*(\d+)|\(v(\d+)\)|\bv(\d+)\b/i)
              const ver = Number(m?.[1] ?? m?.[2] ?? m?.[3] ?? 1) || 1
              throw new Error(`EVREN_TERMS_REQUIRED:v${ver}: Evren API kullanım şartlarının güncel sürümünü (v${ver}) onaylamanız gerekiyor.`)
            }
            throw new Error(`Evren API hatası (HTTP ${res.status})${detail ? `: ${detail}` : ''}`)
          }

          const contentType = res.headers.get('content-type') ?? ''
          if (contentType.includes('application/json')) {
            const data = (await res.json()) as Parameters<typeof emitCloudContent>[0]
            return emitCloudContent(data)
          }

          if (!res.body) {
            throw new Error('Evren akış yanıtı alınamadı.')
          }

          const reader = res.body.getReader()
          const decoder = new TextDecoder()
          let buffer = ''
          let fullText = ''
          let doneFlag = false

          const handleLine = (line: string): void => {
            const trimmed = line.trim()
            if (!trimmed || trimmed.startsWith(':') || !trimmed.startsWith('data:')) return
            const payload = trimmed.slice(5).trim()
            if (payload === '[DONE]') {
              doneFlag = true
              return
            }
            try {
              const parsed = JSON.parse(payload) as Parameters<typeof emitCloudContent>[0]
              fullText += emitCloudContent(parsed)
            } catch {
              // ignore partial/malformed SSE chunk
            }
          }

          while (!doneFlag) {
            const { done, value } = await reader.read()
            if (done) break
            buffer += decoder.decode(value, { stream: true })
            const lines = buffer.split(/\r?\n/)
            buffer = lines.pop() ?? ''
            for (const line of lines) handleLine(line)
          }
          buffer += decoder.decode()
          if (!doneFlag && buffer.trim()) {
            for (const line of buffer.split(/\r?\n/)) handleLine(line)
          }
          return fullText
        } catch (directErr) {
          if (ac.signal.aborted) throw directErr

          // Native Android fallback via CapacitorHttp (bypasses WebView CORS completely!)
          const cap = typeof window !== 'undefined' ? (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor : undefined
          if (cap?.isNativePlatform?.()) {
            const { CapacitorHttp } = await import('@capacitor/core')
            const nativeRes = await CapacitorHttp.post({
              url: endpoint,
              headers: {
                'Content-Type': 'application/json',
                'X-API-Key': apiKey,
                Authorization: `Bearer ${apiKey}`
              },
              data: { model: resolvedModel, messages, stream: false }
            })
            if (nativeRes.status < 200 || nativeRes.status >= 300) {
              const detail = typeof nativeRes.data === 'string' ? nativeRes.data.slice(0, 260) : JSON.stringify(nativeRes.data ?? '').slice(0, 260)
              if (nativeRes.status === 403 && /terms|kullan[ıi]m\s*[şs]art/i.test(detail)) {
                const m = detail.match(/"version"\s*:\s*(\d+)|\(v(\d+)\)|\bv(\d+)\b/i)
                const ver = Number(m?.[1] ?? m?.[2] ?? m?.[3] ?? 1) || 1
                throw new Error(`EVREN_TERMS_REQUIRED:v${ver}: Evren API kullanım şartlarının güncel sürümünü (v${ver}) onaylamanız gerekiyor.`)
              }
              throw new Error(`Evren API hatası (HTTP ${nativeRes.status})${detail ? `: ${detail}` : ''}`)
            }
            const parsed = (typeof nativeRes.data === 'string' ? JSON.parse(nativeRes.data) : nativeRes.data) as Parameters<typeof emitCloudContent>[0]
            return emitCloudContent(parsed)
          }

          // If on Web (non-native) and a backend API proxy is configured, fall back to it; otherwise surface the direct error
          if (!getApiBaseUrl()) {
            throw directErr
          }
        }
      }

      const base = getApiBaseUrl()
      if (!base) {
        throw new Error('Yapay zekâ için Ayarlar bölümünden Evren API anahtarını girin (veya yerel Ollama için Kütüphane API adresini bağlayın).')
      }

      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      const token = getApiToken()
      if (token) headers.Authorization = `Bearer ${token}`

      const res = await fetch(`${base}/api/ai/stream`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ model, messages, provider, cloudConfig }),
        signal: ac.signal
      })

      if (!res.ok || !res.body) {
        throw new Error(`Yapay zekâ akışı başlatılamadı (HTTP ${res.status})`)
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''
        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed.startsWith('data:')) continue
          try {
            const evt = JSON.parse(trimmed.slice(5).trim()) as { type: string; data: string }
            if (evt.type === 'chunk') {
              fullText += evt.data
              chunkListeners.forEach((cb) => cb(evt.data))
            } else if (evt.type === 'thinking') {
              thinkingListeners.forEach((cb) => cb(evt.data))
            } else if (evt.type === 'error') {
              throw new Error(evt.data)
            }
          } catch (parseErr) {
            if (parseErr instanceof Error && parseErr.message !== 'Unexpected end of JSON input') {
              throw parseErr
            }
          }
        }
      }
      return fullText
    },
    abortAiChat: async () => {
      activeAiAbort?.abort()
      activeAiAbort = null
    },
    onAiChatChunk: (cb) => {
      chunkListeners.add(cb)
      return () => chunkListeners.delete(cb)
    },
    onAiChatThinking: (cb) => {
      thinkingListeners.add(cb)
      return () => thinkingListeners.delete(cb)
    },

    // --- Backup & Desktop-Only Fallbacks ---
    backupUserDb: async () => {
      const json = exportLocalUserData()
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `kutuphanem-yedek-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      return a.download
    },
    pickBackupDir: async () => null,
    runAutoBackup: async () => {
      const json = exportLocalUserData()
      return `Yerel JSON yedek hazır (${json.length} bayt)`
    },

    listPersonalBooks: async () => readLocal<PersonalBook[]>('personal_books', []),
    removePersonalBook: async (id) => {
      const all = readLocal<PersonalBook[]>('personal_books', [])
      writeLocal(
        'personal_books',
        all.filter((b) => b.id !== id)
      )
    },
    openPersonalBook: async () => undefined,
    pickAndAddPersonalBook: async () => null,
    searchPersonalBooks: async () => [],

    getCachedAyahs: async () => [],
    getLocalAudioUrl: async () => null,
    downloadSurahAudio: async (_reciterId, surah, total) => ({ surah, downloaded: 0, total }),
    onAudioDownloadProgress: () => () => undefined,
    checkDesktopUpdate: async () => ({ state: 'idle' as const }),
    downloadDesktopUpdate: async () => ({ state: 'idle' as const }),
    installDesktopUpdate: async () => undefined,
    onDesktopUpdateStatus: () => () => undefined,
    checkLibraryPackUpdates: async () => [],
    downloadLibraryPack: async (pack) => ({ ok: false, pack }),
    onLibraryDownloadProgress: () => () => undefined
  }

  return api
}

/**
 * Installs the Web/PWA bridge on `window.api` whenever the app is NOT running inside Electron.
 * Safe to call unconditionally at startup — it is a no-op inside Electron.
 */
export function installWebApiBridgeIfNeeded(): boolean {
  if (typeof window === 'undefined') return false
  if (typeof window.api === 'object' && window.api !== null) {
    return false
  }
  const webApi = createWebApiBase()
  ;(window as unknown as { api: KutuphanemApi }).api = webApi
  registerMobileLibraryClient(webApi)
  return true
}
