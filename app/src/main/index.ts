import { app, BrowserWindow, dialog, ipcMain, safeStorage, shell } from 'electron'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { is } from '@electron-toolkit/utils'
import { closeDatabases, getDataDir, openDatabases, setDataDir } from './db/connection'
import { closeFullArabicCommentary, getFullArabicCommentary } from './db/fullArabicCommentary'
import { closeHadeethEnc, getHadeethEncRecords } from './db/hadeethEnc'
import { listOllamaModels, ollamaChatStream, type ChatMessage } from './ollama'
import { acceptEvrenTerms, cloudChatStream, fetchEvrenTermsText } from './cloudLlm'
import { buildLibraryContext } from './db/library-search'
import { readSectionsConfig } from './sections'
import { setupDesktopAutoUpdater } from './updater'
import {
  checkLibraryPackUpdates,
  downloadLibraryPackFromGitHub,
  type LibraryPackId
} from './libraryDownloader'
import {
  addBookmark,
  addChatMessage,
  addHighlight,
  addNote,
  addPersonalBook,
  clearChatHistory,
  deleteNote,
  getAsbabAlNuzul,
  getAyahs,
  getAyahsByPage,
  getAyahsForHadith,
  getAyahsForQuranTopic,
  getHatimTracker,
  getMealsForAyah,
  getBookProgress,
  getBookSections,
  getDailyHadith,
  getHadithByNumber,
  getHadithCrossReferences,
  getHadithMemorization,
  getHadithNarrator,
  getHadiths,
  getHadithsForAyah,
  getHadithsForTopic,
  getHadithsPage,
  getHadithSections,
  getNawawiHadith,
  getReadingProgress,
  getSetting,
  getSiraEventSections,
  getAyahTafsirCounts,
  getTafsirsForAyah,
  getTafsirsForSurah,
  getTafsirsForSurahPage,
  getTafsirHeadingsForAyah,
  getTopicComparison,
  globalSearch,
  getWirdCounters,
  getWirdForDay,
  getWirdLog,
  getWirdLogMonth,
  getWordInfo,
  getRootSemanticDetails,
  getSurahBookMentions,
  getSurahHadiths,
  getSahabeLibraryDossier,
  getSurahLexiconAndGrammar,
  isBookmarked,
  isLibraryEmpty,
  listAllAsbabAlNuzul,
  listAllAyahHadithLinks,
  listAllNotes,
  listChatHistory,
  listBooks,
  listBooksWithMeta,
  listBookmarks,
  listHadithBooks,
  listHadithNarrators,
  listHadithTopics,
  listMemorizedHadiths,
  listNawawiForty,
  listRiyadusSalihin,
  listNotes,
  listPersonalBooks,
  listHighlights,
  listMealSources,
  listMufredatEntries,
  listRecentlyRead,
  listSiraEvents,
  listSurahs,
  listQuranNavigation,
  listQuranTopics,
  listTafsirSources,
  listTopics,
  listWirdTexts,
  listWirdsByCollection,
  removeBookmark,
  removeHighlight,
  removePersonalBook,
  searchAyahs,
  searchByRoot,
  searchClassicalLexicon,
  searchDictionary,
  searchHadiths,
  searchHadithsPage,
  searchMufredat,
  searchPersonalBooks,
  searchTafsirs,
  setBookProgress,
  setHadithMemorization,
  setHatimJuz,
  setReadingProgress,
  setSetting,
  setWirdCounter,
  setWirdDone,
  translateArabicText
} from './db/queries'

function createWindow(): BrowserWindow {
  const iconCandidates = [
    join(process.resourcesPath, 'icon.ico'),
    join(process.resourcesPath, 'icon.png'),
    join(__dirname, '../../resources/icon.ico'),
    join(__dirname, '../../resources/icon.png')
  ]
  const appIconPath = iconCandidates.find((p) => existsSync(p))

  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'Kütüphanem',
    ...(appIconPath ? { icon: appIconPath } : {}),
    show: false,
    backgroundColor: '#050706',
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      sandbox: false
    }
  })

  win.once('ready-to-show', () => win.show())
  setTimeout(() => {
    if (!win.isDestroyed() && !win.isVisible()) {
      win.show()
    }
  }, 250)

  win.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }
  return win
}

app.whenReady().then(() => {
  let dbs: ReturnType<typeof openDatabases>
  try {
    dbs = openDatabases()
  } catch (error) {
    dialog.showErrorBox(
      'Kütüphanem başlatılamadı',
      `Veritabanları açılırken bir hata oluştu:\n\n${error instanceof Error ? error.message : String(error)}`
    )
    app.quit()
    return
  }

  // Silent automatic daily backup of user.db (retains last 7 daily copies in <dataDir>/backups/)
  try {
    const dataDir = getDataDir()
    const userDbPath = join(dataDir, 'user.db')
    if (existsSync(userDbPath)) {
      const backupDir = join(dataDir, 'backups')
      mkdirSync(backupDir, { recursive: true })
      const today = new Date().toISOString().slice(0, 10)
      const dailyTarget = join(backupDir, `user-${today}.db`)
      if (!existsSync(dailyTarget)) {
        try {
          dbs.user.pragma('wal_checkpoint(TRUNCATE)')
        } catch {
          // ignore checkpoint failure
        }
        copyFileSync(userDbPath, dailyTarget)
        const backups = readdirSync(backupDir)
          .filter((f) => /^user-\d{4}-\d{2}-\d{2}\.db$/.test(f))
          .sort()
        while (backups.length > 7) {
          const oldest = backups.shift()
          if (oldest) {
            try {
              unlinkSync(join(backupDir, oldest))
            } catch {
              // ignore cleanup errors
            }
          }
        }
      }
    }
  } catch {
    // never block app startup on automatic backup
  }

  ipcMain.handle('quran:list-surahs', () => listSurahs(dbs))
  ipcMain.handle('quran:list-navigation', () => listQuranNavigation(dbs))
  ipcMain.handle('quran:get-ayahs', (_e, surah: number) => getAyahs(dbs, surah))
  ipcMain.handle('quran:get-page', (_e, page: number) => getAyahsByPage(dbs, page))
  ipcMain.handle('quran:get-meals-for-ayah', (_e, surah: number, ayah: number) => getMealsForAyah(dbs, surah, ayah))
  ipcMain.handle('quran:get-asbab', (_e, surah: number, ayah: number) => getAsbabAlNuzul(dbs, surah, ayah))
  ipcMain.handle('quran:list-all-asbab', (_e, surah?: number) => listAllAsbabAlNuzul(dbs, surah))
  ipcMain.handle('quran:list-topics', () => listQuranTopics(dbs))
  ipcMain.handle('quran:get-topic-ayahs', (_e, topicId: string) => getAyahsForQuranTopic(dbs, topicId))
  ipcMain.handle('tefsir:get-for-ayah', (_e, surah: number, ayah: number, sourceIds?: string[]) =>
    getTafsirsForAyah(dbs, surah, ayah, sourceIds)
  )
  ipcMain.handle('tefsir:get-ayah-counts', (_e, surah: number, ayah: number, allowedSourceIds?: string[]) =>
    getAyahTafsirCounts(dbs, surah, ayah, allowedSourceIds)
  )
  ipcMain.handle('tefsir:get-for-surah', (_e, surah: number, sourceId: string) =>
    getTafsirsForSurah(dbs, surah, sourceId)
  )
  ipcMain.handle(
    'tefsir:get-for-surah-page',
    (_e, surah: number, sourceId: string, options?: { limit?: number; offset?: number; search?: string }) =>
      getTafsirsForSurahPage(dbs, surah, sourceId, options)
  )
  ipcMain.handle('tefsir:get-headings-for-ayah', (_e, surah: number, ayah: number, sourceIds: string[]) =>
    getTafsirHeadingsForAyah(dbs, surah, ayah, sourceIds)
  )
  ipcMain.handle('tefsir:list-sources', () => listTafsirSources(dbs))
  ipcMain.handle('meal:list-sources', () => listMealSources(dbs))
  ipcMain.handle('quran:search', (_e, query: string) => searchAyahs(dbs, query))
  ipcMain.handle('tefsir:search', (_e, query: string) => searchTafsirs(dbs, query))
  ipcMain.handle('progress:get', () => getReadingProgress(dbs))
  ipcMain.handle('progress:set', (_e, surah: number, ayah: number) => setReadingProgress(dbs, surah, ayah))
  ipcMain.handle('app:version', () => app.getVersion())
  ipcMain.handle('settings:backup-user-db', async () => {
    const result = await dialog.showSaveDialog({
      title: 'user.db yedeğini kaydet',
      defaultPath: `kutuphanem-user-${new Date().toISOString().slice(0, 10)}.db`,
      filters: [{ name: 'SQLite veritabanı', extensions: ['db'] }]
    })
    if (result.canceled || !result.filePath) return null
    // WAL'i diske boşalt ki kopya eksiksiz olsun (notlar, ilerleme, etiketler).
    try {
      dbs.user.pragma('wal_checkpoint(TRUNCATE)')
    } catch {
      // checkpoint başarısız olsa da kopyayı dene
    }
    copyFileSync(join(getDataDir(), 'user.db'), result.filePath)
    return result.filePath
  })
  ipcMain.handle('library:is-empty', () => isLibraryEmpty(dbs))
  ipcMain.handle('library:list-sections', () => readSectionsConfig())
  ipcMain.handle('library:get-data-dir', () => getDataDir())
  ipcMain.handle('library:set-data-dir', (_e, dir: string) => {
    setDataDir(dir)
    closeDatabases()
    dbs = openDatabases()
    return getDataDir()
  })
  ipcMain.handle('library:pick-data-dir', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory'],
      title: 'Kütüphane Veri Klasörünü (data) Seçin'
    })
    if (result.canceled || result.filePaths.length === 0) return null
    const picked = result.filePaths[0]
    let resolved = picked
    if (existsSync(join(picked, 'library', 'quran.db'))) {
      resolved = picked
    } else if (existsSync(join(picked, 'data', 'library', 'quran.db'))) {
      resolved = join(picked, 'data')
    }
    setDataDir(resolved)
    closeDatabases()
    dbs = openDatabases()
    return resolved
  })
  ipcMain.handle('hadis:list-books', () => listHadithBooks(dbs))
  ipcMain.handle('hadis:get-sections', (_e, bookId: string) => getHadithSections(dbs, bookId))
  ipcMain.handle('hadis:get-hadiths', (_e, bookId: string, sectionNumber: number) =>
    getHadiths(dbs, bookId, sectionNumber)
  )
  ipcMain.handle('hadis:get-hadiths-page', (_e, bookId: string, sectionNumber: number, page: number) =>
    getHadithsPage(dbs, bookId, sectionNumber, page)
  )
  ipcMain.handle('hadis:get-by-number', (_e, bookId: string, hadithNumber: number) =>
    getHadithByNumber(dbs, bookId, hadithNumber)
  )
  ipcMain.handle('hadis:search', (_e, query: string, bookId?: string) => searchHadiths(dbs, query, bookId))
  ipcMain.handle('hadis:search-page', (_e, query: string, bookId: string | undefined, page: number) =>
    searchHadithsPage(dbs, query, bookId, page)
  )
  ipcMain.handle('hadis:get-full-arabic-commentary', (_e, bookId: string, hadithNumber: number) =>
    getFullArabicCommentary(bookId, hadithNumber)
  )
  ipcMain.handle('hadis:get-hadeethenc-records', (_e, bookId: string, hadithNumber: number) =>
    getHadeethEncRecords(bookId, hadithNumber)
  )
  ipcMain.handle('hadis:list-topics', () => listHadithTopics(dbs))
  ipcMain.handle('hadis:get-for-topic', (_e, topicId: string) => getHadithsForTopic(dbs, topicId))
  ipcMain.handle('hadis:get-cross-references', (_e, bookId: string, hadithNumber: number) =>
    getHadithCrossReferences(dbs, bookId, hadithNumber)
  )
  ipcMain.handle('hadis:list-nawawi-forty', () => listNawawiForty(dbs))
  ipcMain.handle('hadis:get-nawawi-hadith', (_e, hadithNo: number) => getNawawiHadith(dbs, hadithNo))
  ipcMain.handle('hadis:get-daily', (_e, dateSeed?: string) => getDailyHadith(dbs, dateSeed))
  ipcMain.handle('hadis:get-memorization', (_e, bookId: string, hadithNumber: number) =>
    getHadithMemorization(dbs, bookId, hadithNumber)
  )
  ipcMain.handle('hadis:set-memorization', (_e, bookId: string, hadithNumber: number, status: string | null) =>
    setHadithMemorization(dbs, bookId, hadithNumber, status)
  )
  ipcMain.handle('hadis:list-memorized', () => listMemorizedHadiths(dbs))
  ipcMain.handle('hadis:list-narrators', () => listHadithNarrators(dbs))
  ipcMain.handle('hadis:get-narrator', (_e, id: string) => getHadithNarrator(dbs, id))
  ipcMain.handle('hadis:get-for-ayah', (_e, surah: number, ayah: number) => getHadithsForAyah(dbs, surah, ayah))
  ipcMain.handle('hadis:get-ayahs-for-hadith', (_e, bookId: string, hadithNumber: number) =>
    getAyahsForHadith(dbs, bookId, hadithNumber)
  )
  ipcMain.handle('hadis:list-all-cross-links', () => listAllAyahHadithLinks(dbs))
  ipcMain.handle('hadis:list-riyad', (_e, chapterNo?: number) => listRiyadusSalihin(dbs, chapterNo))
  ipcMain.handle('sure:get-hadiths', (_e, surah: number) => getSurahHadiths(dbs, surah))
  ipcMain.handle('sure:get-lexicon', (_e, surah: number) => getSurahLexiconAndGrammar(dbs, surah))
  ipcMain.handle('sure:get-books', (_e, surah: number) => getSurahBookMentions(dbs, surah))
  ipcMain.handle('sahabe:get-library-dossier', (_e, termsTr: string[], termsAr: string[]) =>
    getSahabeLibraryDossier(dbs, termsTr, termsAr)
  )
  ipcMain.handle('lugat:get-word-info', (_e, surah: number, ayah: number, wordPosition: number) =>
    getWordInfo(dbs, surah, ayah, wordPosition)
  )
  ipcMain.handle('lugat:search-by-root', (_e, root: string) => searchByRoot(dbs, root))
  ipcMain.handle('lugat:get-root-semantic-details', (_e, root: string) => getRootSemanticDetails(dbs, root))
  ipcMain.handle('lugat:search-dictionary', (_e, query: string) => searchDictionary(dbs, query))
  ipcMain.handle('lugat:translate-arabic', (_e, text: string, contextText?: string) =>
    translateArabicText(dbs, text, contextText)
  )
  ipcMain.handle('lugat:list-mufredat', () => listMufredatEntries(dbs))
  ipcMain.handle('lugat:search-mufredat', (_e, query: string) => searchMufredat(dbs, query))
  ipcMain.handle('lugat:search-classical', (_e, query: string, limit?: number) =>
    searchClassicalLexicon(dbs, query, limit)
  )
  ipcMain.handle('zikir:list-wirds', () => listWirdTexts(dbs))
  ipcMain.handle('zikir:list-by-collection', (_e, collection: string) => listWirdsByCollection(dbs, collection))
  ipcMain.handle('zikir:get-for-day', (_e, dayOfWeek: number) => getWirdForDay(dbs, dayOfWeek))
  ipcMain.handle('zikir:get-log', (_e, date: string) => getWirdLog(dbs, date))
  ipcMain.handle('zikir:get-log-month', (_e, yearMonth: string) => getWirdLogMonth(dbs, yearMonth))
  ipcMain.handle('zikir:set-done', (_e, date: string, wirdId: string, done: boolean) =>
    setWirdDone(dbs, date, wirdId, done)
  )
  ipcMain.handle('zikir:get-counters', (_e, date: string) => getWirdCounters(dbs, date))
  ipcMain.handle('zikir:set-counter', (_e, date: string, wirdId: string, count: number) =>
    setWirdCounter(dbs, date, wirdId, count)
  )
  ipcMain.handle('kitaplar:list-books', () => listBooks(dbs))
  ipcMain.handle('kitaplar:list-books-with-meta', () => listBooksWithMeta(dbs))
  ipcMain.handle('kitaplar:get-sections', (_e, bookId: string) => getBookSections(dbs, bookId))
  ipcMain.handle('kitaplar:get-progress', (_e, bookId: string) => getBookProgress(dbs, bookId))
  ipcMain.handle('kitaplar:set-progress', (_e, bookId: string, sectionId: number) =>
    setBookProgress(dbs, bookId, sectionId)
  )
  ipcMain.handle('kitaplar:list-topics', () => listTopics(dbs))
  ipcMain.handle('kitaplar:get-topic-comparison', (_e, topicId: string) => getTopicComparison(dbs, topicId))
  ipcMain.handle('kitaplar:list-sira-events', () => listSiraEvents(dbs))
  ipcMain.handle('kitaplar:get-sira-event-sections', (_e, eventId: string) => getSiraEventSections(dbs, eventId))
  ipcMain.handle('search:global', (_e, query: string, limit?: number) => globalSearch(dbs, query, limit))
  ipcMain.handle('notes:list', (_e, targetType: string, targetId: string) => listNotes(dbs, targetType, targetId))
  ipcMain.handle('notes:add', (_e, targetType: string, targetId: string, text: string) =>
    addNote(dbs, targetType, targetId, text)
  )
  ipcMain.handle('notes:delete', (_e, id: number) => deleteNote(dbs, id))
  ipcMain.handle('notes:list-all', () => listAllNotes(dbs))
  ipcMain.handle('bookmarks:is', (_e, targetType: string, targetId: string) => isBookmarked(dbs, targetType, targetId))
  ipcMain.handle('bookmarks:add', (_e, targetType: string, targetId: string) => addBookmark(dbs, targetType, targetId))
  ipcMain.handle('bookmarks:remove', (_e, targetType: string, targetId: string) =>
    removeBookmark(dbs, targetType, targetId)
  )
  ipcMain.handle('bookmarks:list', () => listBookmarks(dbs))
  ipcMain.handle('highlights:list', (_e, targetType?: string, targetId?: string) =>
    listHighlights(dbs, targetType, targetId)
  )
  ipcMain.handle('highlights:add', (_e, targetType: string, targetId: string, color: string, textSnippet?: string) =>
    addHighlight(dbs, targetType, targetId, color, textSnippet)
  )
  ipcMain.handle('highlights:remove', (_e, id: number) => removeHighlight(dbs, id))
  ipcMain.handle('hatim:get', () => getHatimTracker(dbs))
  ipcMain.handle('hatim:set-juz', (_e, juzNumber: number, isCompleted: boolean) =>
    setHatimJuz(dbs, juzNumber, isCompleted)
  )
  ipcMain.handle('progress:list-recent', () => listRecentlyRead(dbs))
  ipcMain.handle('settings:get', (_e, key: string) => {
    const raw = getSetting(dbs, key)
    if (key === 'ai:cloud-api-key' && raw && raw.startsWith('enc:')) {
      try {
        if (safeStorage.isEncryptionAvailable()) {
          return safeStorage.decryptString(Buffer.from(raw.slice(4), 'base64'))
        }
      } catch {
        return ''
      }
    }
    return raw
  })
  ipcMain.handle('settings:set', (_e, key: string, value: string) => {
    let toStore = value
    if (key === 'ai:cloud-api-key' && value.trim().length > 0) {
      try {
        if (safeStorage.isEncryptionAvailable()) {
          toStore = `enc:${safeStorage.encryptString(value).toString('base64')}`
        }
      } catch {
        // Fallback to plaintext if OS keychain is unavailable
      }
    }
    setSetting(dbs, key, toStore)
  })
  let activeAiAbortController: AbortController | null = null
  ipcMain.handle('ai:list-models', () => listOllamaModels())
  ipcMain.handle('ai:evren-terms-text', (_e, baseUrl: string, apiKey: string) =>
    fetchEvrenTermsText(baseUrl, apiKey)
  )
  ipcMain.handle('ai:evren-terms-accept', (_e, baseUrl: string, apiKey: string, version: number) =>
    acceptEvrenTerms(baseUrl, apiKey, version)
  )
  ipcMain.handle('ai:chat-abort', () => {
    activeAiAbortController?.abort()
    activeAiAbortController = null
  })
  ipcMain.handle(
    'ai:chat-stream',
    (
      e,
      model: string,
      messages: ChatMessage[],
      provider: 'ollama' | 'cloud' = 'ollama',
      cloudConfig?: { baseUrl: string; apiKey: string }
    ) => {
      activeAiAbortController?.abort()
      const controller = new AbortController()
      activeAiAbortController = controller
      if (provider === 'cloud') {
        if (!cloudConfig?.baseUrl || !cloudConfig.apiKey) throw new Error('Evren bulut ayarları eksik')
        return cloudChatStream(
          cloudConfig.baseUrl,
          cloudConfig.apiKey,
          model,
          messages,
          (delta) => e.sender.send('ai:chat-chunk', delta),
          controller.signal,
          (thinking) => e.sender.send('ai:chat-thinking', thinking)
        )
      }
      return ollamaChatStream(
        model,
        messages,
        (delta) => e.sender.send('ai:chat-chunk', delta),
        controller.signal
      )
    }
  )
  ipcMain.handle('ai:history-list', () => listChatHistory(dbs))
  ipcMain.handle('ai:history-add', (_e, role: 'user' | 'assistant', content: string) =>
    addChatMessage(dbs, role, content)
  )
  ipcMain.handle('ai:history-clear', () => clearChatHistory(dbs))
  ipcMain.handle('library:search-context', (_e, question: string) => buildLibraryContext(dbs, question))
  ipcMain.handle('personal:list-books', () => listPersonalBooks(dbs))
  ipcMain.handle('personal:remove-book', (_e, id: number) => removePersonalBook(dbs, id))
  ipcMain.handle('personal:open-book', (_e, filePath: string) => shell.openPath(filePath))
  ipcMain.handle('personal:pick-and-add', async (_e, shelf: string | null) => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [{ name: 'PDF / EPUB', extensions: ['pdf', 'epub'] }]
    })
    if (result.canceled || result.filePaths.length === 0) return null
    const filePath = result.filePaths[0]
    const kind = filePath.toLowerCase().endsWith('.epub') ? 'epub' : 'pdf'
    const title = basename(filePath).replace(/\.(pdf|epub)$/i, '')
    const id = addPersonalBook(dbs, title, filePath, kind, shelf)
    return { id, title, file_path: filePath, kind, shelf, added_at: new Date().toISOString() }
  })
  ipcMain.handle('personal:search', (_e, query: string) => searchPersonalBooks(dbs, query))

  ipcMain.handle('settings:pick-backup-dir', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory', 'createDirectory'],
      title: 'Otomatik Yedekleme / Senkronizasyon Klasörünü Seçin (Google Drive, OneDrive, Harici Disk vb.)'
    })
    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })

  ipcMain.handle('settings:run-auto-backup', async (_e, targetDir?: string) => {
    const backupDir = targetDir || getSetting(dbs, 'backup:auto_dir')
    if (!backupDir || !existsSync(backupDir)) {
      throw new Error('Yedekleme klasörü bulunamadı veya ayarlanmadı.')
    }
    try {
      dbs.user.pragma('wal_checkpoint(TRUNCATE)')
    } catch {
      // checkpoint fallback
    }
    const dateStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
    const destPath = join(backupDir, `kutuphanem-user-backup-${dateStr}.db`)
    copyFileSync(join(getDataDir(), 'user.db'), destPath)
    setSetting(dbs, 'backup:last_auto_backup', new Date().toISOString())
    return destPath
  })

  function getAudioCacheDir(): string {
    const p = join(app.getPath('userData'), 'audio_cache')
    if (!existsSync(p)) mkdirSync(p, { recursive: true })
    return p
  }

  ipcMain.handle('audio:get-cached-ayahs', (_e, reciterId: string, surah: number) => {
    const dir = join(getAudioCacheDir(), reciterId, String(surah))
    if (!existsSync(dir)) return []
    try {
      const files = readdirSync(dir)
      return files
        .map((f) => {
          const m = f.match(/^(\d+)\.mp3$/)
          return m ? parseInt(m[1], 10) : null
        })
        .filter((n): n is number => n !== null)
    } catch {
      return []
    }
  })

  ipcMain.handle('audio:get-local-audio-url', (_e, reciterId: string, surah: number, ayah: number) => {
    const filePath = join(getAudioCacheDir(), reciterId, String(surah), `${ayah}.mp3`)
    if (!existsSync(filePath)) return null
    try {
      const buf = readFileSync(filePath)
      return `data:audio/mp3;base64,${buf.toString('base64')}`
    } catch {
      return null
    }
  })

  ipcMain.handle(
    'audio:download-surah',
    async (event, reciterId: string, surah: number, totalAyahs: number) => {
      const dir = join(getAudioCacheDir(), reciterId, String(surah))
      if (!existsSync(dir)) mkdirSync(dir, { recursive: true })

      const sStr = String(surah).padStart(3, '0')
      let downloadedCount = 0
      for (let a = 1; a <= totalAyahs; a++) {
        const filePath = join(dir, `${a}.mp3`)
        if (existsSync(filePath)) {
          downloadedCount++
          continue
        }
        const aStr = String(a).padStart(3, '0')
        const candidates =
          reciterId === 'Alafasy_128kbps'
            ? [
                `https://verses.quran.com/Alafasy/mp3/${sStr}${aStr}.mp3`,
                `https://everyayah.com/data/Alafasy_128kbps/${sStr}${aStr}.mp3`
              ]
            : reciterId === 'Abdul_Basit_Murattal_192kbps'
            ? [
                `https://verses.quran.com/AbdulBaset/Murattal/mp3/${sStr}${aStr}.mp3`,
                `https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/${sStr}${aStr}.mp3`
              ]
            : reciterId === 'Minshawy_Murattal_128kbps'
            ? [
                `https://verses.quran.com/Minshawi/Murattal/mp3/${sStr}${aStr}.mp3`,
                `https://everyayah.com/data/Minshawy_Murattal_128kbps/${sStr}${aStr}.mp3`
              ]
            : [`https://everyayah.com/data/${reciterId}/${sStr}${aStr}.mp3`]

        let success = false
        for (const url of candidates) {
          try {
            const resp = await fetch(url)
            if (resp.ok) {
              const arrayBuf = await resp.arrayBuffer()
              writeFileSync(filePath, Buffer.from(arrayBuf))
              success = true
              break
            }
          } catch {
            // try next candidate
          }
        }
        if (success) {
          downloadedCount++
        }
        event.sender.send('audio:download-progress', {
          reciterId,
          surah,
          current: a,
          total: totalAyahs,
          downloaded: downloadedCount
        })
      }
      return { surah, downloaded: downloadedCount, total: totalAyahs }
    }
  )

  ipcMain.handle('library:check-updates', () => checkLibraryPackUpdates())

  ipcMain.handle('library:download-pack', async (event, pack: LibraryPackId) => {
    return downloadLibraryPackFromGitHub(pack, (p) => {
      event.sender.send('library:download-progress', p)
    })
  })

  const mainWin = createWindow()
  setupDesktopAutoUpdater(
    () => mainWin,
    () => {
      closeDatabases()
      closeFullArabicCommentary()
      closeHadeethEnc()
    }
  )
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  closeDatabases()
  closeFullArabicCommentary()
  closeHadeethEnc()
  if (process.platform !== 'darwin') app.quit()
})
