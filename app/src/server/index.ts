import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import Database from 'better-sqlite3'
import * as yaml from 'js-yaml'
import { attachCatalog } from '../main/db/attachCatalog'
import { buildLibraryContext } from '../main/db/library-search'
import { cloudChatStream } from '../main/cloudLlm'
import { listOllamaModels, ollamaChatStream, type ChatMessage } from '../main/ollama'
import {
  getAsbabAlNuzul,
  getAyahs,
  getAyahsByPage,
  getAyahsForHadith,
  getAyahsForQuranTopic,
  getBookSections,
  getDailyHadith,
  getHadithByNumber,
  getHadithCrossReferences,
  getHadithNarrator,
  getHadiths,
  getHadithsForAyah,
  getHadithsForTopic,
  getHadithSections,
  getHadithsPage,
  getMealsForAyah,
  getNawawiHadith,
  getRootSemanticDetails,
  getSiraEventSections,
  getSurahBookMentions,
  getSurahHadiths,
  getSurahLexiconAndGrammar,
  getAyahTafsirCounts,
  getTafsirHeadingsForAyah,
  getTafsirsForAyah,
  getTafsirsForSurah,
  getTafsirsForSurahPage,
  getTopicComparison,
  getWirdForDay,
  getWordInfo,
  globalSearch,
  isLibraryEmpty,
  listAllAsbabAlNuzul,
  listAllAyahHadithLinks,
  listBooks,
  listBooksWithMeta,
  listHadithBooks,
  listHadithNarrators,
  listHadithTopics,
  listMealSources,
  listMufredatEntries,
  listNawawiForty,
  listQuranNavigation,
  listQuranTopics,
  listRiyadusSalihin,
  listSiraEvents,
  listSurahs,
  listTafsirSources,
  listTopics,
  listWirdsByCollection,
  listWirdTexts,
  searchAyahs,
  searchByRoot,
  searchClassicalLexicon,
  searchDictionary,
  searchHadiths,
  searchHadithsPage,
  searchMufredat,
  searchTafsirs,
  translateArabicText,
  type Databases
} from '../main/db/queries'

const APP_VERSION = '0.1.13'
const PORT = Number(process.env.PORT || 3847)
const HOST = process.env.HOST || '0.0.0.0'
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*'
const API_TOKEN = (process.env.KUTUPHANEM_API_TOKEN || '').trim()

function resolveDataDir(): string {
  const candidates = [
    process.env.KUTUPHANEM_DATA_DIR,
    process.env.APPDATA ? join(process.env.APPDATA, 'kutuphanem', 'data') : '',
    resolve(process.cwd(), 'data'),
    resolve(process.cwd(), '..', 'data'),
    '/data'
  ].filter((p): p is string => Boolean(p))

  for (const cand of candidates) {
    if (existsSync(join(cand, 'library', 'quran.db'))) {
      return cand
    }
  }
  return candidates[0] || resolve(process.cwd(), 'data')
}

function openServerDatabases(dataDir: string): Databases {
  const libraryDir = join(dataDir, 'library')
  mkdirSync(libraryDir, { recursive: true })

  const openReadOnly = (file: string): Database.Database => {
    const full = join(libraryDir, file)
    if (existsSync(full)) {
      const db = new Database(full, { readonly: true })
      db.pragma('temp_store = MEMORY')
      db.pragma('cache_size = -32000')
      return db
    }
    return new Database(':memory:')
  }

  const catalog = openReadOnly('catalog.db')
  const quran = openReadOnly('quran.db')
  const tefsir = openReadOnly('tefsir.db')
  const hadis = openReadOnly('hadis.db')
  const lugat = openReadOnly('lugat.db')
  const zikir = openReadOnly('zikir.db')
  const kitaplar = openReadOnly('kitaplar.db')
  const user = new Database(':memory:')
  user.exec(`
    CREATE TABLE IF NOT EXISTS personal_books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      file_path TEXT NOT NULL,
      kind TEXT NOT NULL,
      shelf TEXT,
      added_at TEXT NOT NULL
    );
  `)

  if (existsSync(join(libraryDir, 'catalog.db'))) {
    attachCatalog(tefsir, join(libraryDir, 'catalog.db'))
    attachCatalog(kitaplar, join(libraryDir, 'catalog.db'))
  }

  return { catalog, quran, tefsir, hadis, lugat, zikir, kitaplar, user }
}

function readSectionsYaml(): unknown[] {
  const candidates = [
    resolve(process.cwd(), 'sections.yaml'),
    resolve(process.cwd(), '..', 'sections.yaml')
  ]
  for (const p of candidates) {
    if (!existsSync(p)) continue
    try {
      const parsed = yaml.load(readFileSync(p, 'utf-8'))
      if (Array.isArray(parsed)) return parsed
    } catch {
      return []
    }
  }
  return []
}

function setCors(res: ServerResponse): void {
  res.setHeader('Access-Control-Allow-Origin', CORS_ORIGIN)
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
}

function sendJson(req: IncomingMessage, res: ServerResponse, status: number, payload: unknown): void {
  setCors(res)
  const raw = JSON.stringify(payload)
  const acceptEncoding = String(req.headers['accept-encoding'] || '')
  if (raw.length > 1024 && acceptEncoding.includes('gzip')) {
    const compressed = gzipSync(raw)
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Encoding': 'gzip',
      'Content-Length': compressed.length
    })
    res.end(compressed)
    return
  }
  const buf = Buffer.from(raw, 'utf-8')
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': buf.length
  })
  res.end(buf)
}

async function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolveBody, rejectBody) => {
    const chunks: Buffer[] = []
    let total = 0
    req.on('data', (chunk: Buffer) => {
      total += chunk.length
      if (total > 2 * 1024 * 1024) {
        rejectBody(new Error('Payload too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolveBody(Buffer.concat(chunks).toString('utf-8')))
    req.on('error', rejectBody)
  })
}

const dataDir = resolveDataDir()
const dbs = openServerDatabases(dataDir)

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RpcHandler = (...args: any[]) => unknown | Promise<unknown>

const rpcHandlers: Record<string, RpcHandler> = {
  getAppVersion: () => APP_VERSION,
  isLibraryEmpty: () => isLibraryEmpty(dbs),
  listSections: () => readSectionsYaml(),
  getDataDir: () => dataDir,

  // Quran & Tafsir
  listSurahs: () => listSurahs(dbs),
  listQuranNavigation: () => listQuranNavigation(dbs),
  getAyahs: (surah: number) => getAyahs(dbs, surah),
  getAyahsByPage: (page: number) => getAyahsByPage(dbs, page),
  getMealsForAyah: (surah: number, ayah: number) => getMealsForAyah(dbs, surah, ayah),
  getAsbabAlNuzul: (surah: number, ayah: number) => getAsbabAlNuzul(dbs, surah, ayah),
  listAllAsbabAlNuzul: (surah?: number) => listAllAsbabAlNuzul(dbs, surah),
  listQuranTopics: () => listQuranTopics(dbs),
  getAyahsForQuranTopic: (topicId: string) => getAyahsForQuranTopic(dbs, topicId),
  getTafsirsForAyah: (surah: number, ayah: number, sourceIds?: string[]) =>
    getTafsirsForAyah(dbs, surah, ayah, sourceIds),
  getAyahTafsirCounts: (surah: number, ayah: number, allowedSourceIds?: string[]) =>
    getAyahTafsirCounts(dbs, surah, ayah, allowedSourceIds),
  getTafsirsForSurah: (surah: number, sourceId: string) =>
    getTafsirsForSurah(dbs, surah, sourceId),
  getTafsirsForSurahPage: (
    surah: number,
    sourceId: string,
    options?: { limit?: number; offset?: number; search?: string }
  ) => getTafsirsForSurahPage(dbs, surah, sourceId, options),
  getTafsirHeadingsForAyah: (surah: number, ayah: number, sourceIds: string[]) =>
    getTafsirHeadingsForAyah(dbs, surah, ayah, sourceIds),
  listTafsirSources: () => listTafsirSources(dbs),
  listMealSources: () => listMealSources(dbs),
  searchAyahs: (query: string) => searchAyahs(dbs, query),
  searchTafsirs: (query: string) => searchTafsirs(dbs, query),

  // Hadith
  listHadithBooks: () => listHadithBooks(dbs),
  getHadithSections: (bookId: string) => getHadithSections(dbs, bookId),
  getHadiths: (bookId: string, sectionNumber: number) => getHadiths(dbs, bookId, sectionNumber),
  getHadithsPage: (bookId: string, sectionNumber: number, page: number) =>
    getHadithsPage(dbs, bookId, sectionNumber, page),
  getHadithByNumber: (bookId: string, hadithNumber: number) => getHadithByNumber(dbs, bookId, hadithNumber),
  searchHadiths: (query: string, bookId?: string) => searchHadiths(dbs, query, bookId),
  searchHadithsPage: (query: string, bookId: string | undefined, page: number) =>
    searchHadithsPage(dbs, query, bookId, page),
  listHadithTopics: () => listHadithTopics(dbs),
  getHadithsForTopic: (topicId: string) => getHadithsForTopic(dbs, topicId),
  getHadithCrossReferences: (bookId: string, hadithNumber: number) =>
    getHadithCrossReferences(dbs, bookId, hadithNumber),
  listNawawiForty: () => listNawawiForty(dbs),
  getNawawiHadith: (hadithNo: number) => getNawawiHadith(dbs, hadithNo),
  getDailyHadith: (dateSeed?: string) => getDailyHadith(dbs, dateSeed),
  listHadithNarrators: () => listHadithNarrators(dbs),
  getHadithNarrator: (id: string) => getHadithNarrator(dbs, id),
  getHadithsForAyah: (surah: number, ayah: number) => getHadithsForAyah(dbs, surah, ayah),
  getAyahsForHadith: (bookId: string, hadithNumber: number) => getAyahsForHadith(dbs, bookId, hadithNumber),
  listAllAyahHadithLinks: () => listAllAyahHadithLinks(dbs),
  listRiyadusSalihin: (chapterNo?: number) => listRiyadusSalihin(dbs, chapterNo),
  getFullArabicCommentary: () => null,
  getHadeethEncRecords: () => [],

  // Lugat & Classical Lexicons
  getWordInfo: (surah: number, ayah: number, wordPosition: number) => getWordInfo(dbs, surah, ayah, wordPosition),
  searchByRoot: (root: string) => searchByRoot(dbs, root),
  getRootSemanticDetails: (root: string) => getRootSemanticDetails(dbs, root),
  searchDictionary: (query: string) => searchDictionary(dbs, query),
  translateArabicText: (text: string, contextText?: string) => translateArabicText(dbs, text, contextText),
  listMufredatEntries: () => listMufredatEntries(dbs),
  searchMufredat: (query: string) => searchMufredat(dbs, query),
  searchClassicalLexicon: (query: string, limit?: number) => searchClassicalLexicon(dbs, query, limit),

  // Zikir
  listWirdTexts: () => listWirdTexts(dbs),
  listWirdsByCollection: (collection: string) => listWirdsByCollection(dbs, collection),
  getWirdForDay: (dayOfWeek: number) => getWirdForDay(dbs, dayOfWeek),

  // Books, Hanefi Fiqh & Siyer
  listBooks: () => listBooks(dbs),
  listBooksWithMeta: () => listBooksWithMeta(dbs),
  getBookSections: (bookId: string) => getBookSections(dbs, bookId),
  listTopics: () => listTopics(dbs),
  getTopicComparison: (topicId: string) => getTopicComparison(dbs, topicId),
  listSiraEvents: () => listSiraEvents(dbs),
  getSiraEventSections: (eventId: string) => getSiraEventSections(dbs, eventId),

  // Surah Study Center ("Sûreni Bul")
  getSurahHadiths: (surah: number) => getSurahHadiths(dbs, surah),
  getSurahLexiconAndGrammar: (surah: number) => getSurahLexiconAndGrammar(dbs, surah),
  getSurahBookMentions: (surah: number) => getSurahBookMentions(dbs, surah),

  // Search & AI Context
  globalSearch: (query: string, limit?: number) => globalSearch(dbs, query, limit),
  searchLibraryContext: (question: string) => buildLibraryContext(dbs, question),
  listAiModels: () => listOllamaModels().catch(() => [])
}

const server = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    setCors(res)
    res.writeHead(204)
    res.end()
    return
  }

  if (API_TOKEN) {
    const auth = req.headers.authorization || ''
    if (auth !== `Bearer ${API_TOKEN}`) {
      sendJson(req, res, 401, { error: 'Unauthorized' })
      return
    }
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)

  if (req.method === 'GET' && url.pathname === '/api/health') {
    const surahs = listSurahs(dbs).length
    const books = listBooks(dbs).length
    const hadithBooks = listHadithBooks(dbs).length
    sendJson(req, res, 200, {
      ok: true,
      version: APP_VERSION,
      dataDir,
      surahs,
      books,
      hadithBooks
    })
    return
  }

  if (req.method === 'POST' && url.pathname === '/api/ai/stream') {
    try {
      const raw = await readBody(req)
      const body = JSON.parse(raw || '{}') as {
        model: string
        messages: ChatMessage[]
        provider?: 'ollama' | 'cloud'
        cloudConfig?: { baseUrl: string; apiKey: string }
      }
      setCors(res)
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive'
      })
      const ac = new AbortController()
      req.on('close', () => ac.abort())
      const sendEvent = (type: string, data: string): void => {
        res.write(`data: ${JSON.stringify({ type, data })}\n\n`)
      }

      let full = ''
      if (body.provider === 'cloud' && body.cloudConfig?.baseUrl && body.cloudConfig?.apiKey) {
        full = await cloudChatStream(
          body.cloudConfig.baseUrl,
          body.cloudConfig.apiKey,
          body.model,
          body.messages,
          (delta) => sendEvent('chunk', delta),
          ac.signal,
          (thinking) => sendEvent('thinking', thinking)
        )
      } else {
        full = await ollamaChatStream(body.model, body.messages, (delta) => sendEvent('chunk', delta), ac.signal)
      }
      sendEvent('done', full)
      res.end()
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      if (!res.headersSent) {
        sendJson(req, res, 500, { error: msg })
      } else {
        res.write(`data: ${JSON.stringify({ type: 'error', data: msg })}\n\n`)
        res.end()
      }
    }
    return
  }

  const rpcMatch = url.pathname.match(/^\/api\/rpc\/([a-zA-Z0-9_]+)$/)
  if (req.method === 'POST' && rpcMatch) {
    const method = rpcMatch[1]
    const handler = rpcHandlers[method]
    if (!handler) {
      sendJson(req, res, 404, { error: `Unknown RPC method: ${method}` })
      return
    }
    try {
      const raw = await readBody(req)
      const parsed = raw ? (JSON.parse(raw) as { args?: unknown[] }) : {}
      const args = Array.isArray(parsed.args) ? parsed.args : []
      const result = await handler(...args)
      sendJson(req, res, 200, { result })
    } catch (err) {
      sendJson(req, res, 500, { error: err instanceof Error ? err.message : String(err) })
    }
    return
  }

  // Serve static dist-web SPA when accessed directly via browser
  const distWebDir = resolve(process.cwd(), 'dist-web')
  if (req.method === 'GET' && existsSync(distWebDir)) {
    const cleanRel = (url.pathname === '/' ? '/index.html' : url.pathname).replace(/\.\./g, '')
    let filePath = join(distWebDir, cleanRel)
    if (!existsSync(filePath)) {
      filePath = join(distWebDir, 'index.html')
    }
    if (existsSync(filePath)) {
      const ext = filePath.split('.').pop()?.toLowerCase() || ''
      const mimeMap: Record<string, string> = {
        html: 'text/html; charset=utf-8',
        js: 'application/javascript; charset=utf-8',
        css: 'text/css; charset=utf-8',
        json: 'application/json; charset=utf-8',
        webmanifest: 'application/manifest+json; charset=utf-8',
        png: 'image/png',
        svg: 'image/svg+xml',
        ttf: 'font/ttf',
        zip: 'application/zip'
      }
      setCors(res)
      const buf = readFileSync(filePath)
      res.writeHead(200, {
        'Content-Type': mimeMap[ext] || 'application/octet-stream',
        'Content-Length': buf.length
      })
      res.end(buf)
      return
    }
  }

  sendJson(req, res, 404, { error: 'Not found' })
})

server.listen(PORT, HOST, () => {
  console.log(`[Kütüphanem API] v${APP_VERSION} dinleniyor: http://${HOST}:${PORT}`)
  console.log(`[Kütüphanem API] Veri klasörü: ${dataDir}`)
})
