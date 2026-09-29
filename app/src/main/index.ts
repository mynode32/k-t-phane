import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron'
import { basename, join } from 'node:path'
import { is } from '@electron-toolkit/utils'
import { closeDatabases, getDataDir, openDatabases } from './db/connection'
import { listOllamaModels, ollamaChatStream, type ChatMessage } from './ollama'
import { cloudChatStream } from './cloudLlm'
import { buildLibraryContext } from './db/library-search'
import {
  addBookmark,
  addChatMessage,
  addNote,
  addPersonalBook,
  clearChatHistory,
  deleteNote,
  getAyahs,
  getMealsForAyah,
  getBookProgress,
  getBookSections,
  getHadithByNumber,
  getHadiths,
  getHadithSections,
  getReadingProgress,
  getSetting,
  getSiraEventSections,
  getTafsirsForAyah,
  getTopicComparison,
  globalSearch,
  getWirdForDay,
  getWirdLog,
  getWirdLogMonth,
  getWordInfo,
  isBookmarked,
  isLibraryEmpty,
  listAllNotes,
  listChatHistory,
  listBooks,
  listBookmarks,
  listHadithBooks,
  listNotes,
  listPersonalBooks,
  listMealSources,
  listRecentlyRead,
  listSiraEvents,
  listSurahs,
  listTafsirSources,
  listTopics,
  listWirdTexts,
  removeBookmark,
  removePersonalBook,
  searchAyahs,
  searchByRoot,
  searchDictionary,
  searchTafsirs,
  setBookProgress,
  setReadingProgress,
  setSetting,
  setWirdDone
} from './db/queries'

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'Kütüphanem',
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      sandbox: false
    }
  })

  win.on('ready-to-show', () => win.show())
  win.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }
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

  ipcMain.handle('quran:list-surahs', () => listSurahs(dbs))
  ipcMain.handle('quran:get-ayahs', (_e, surah: number) => getAyahs(dbs, surah))
  ipcMain.handle('quran:get-meals-for-ayah', (_e, surah: number, ayah: number) => getMealsForAyah(dbs, surah, ayah))
  ipcMain.handle('tefsir:get-for-ayah', (_e, surah: number, ayah: number) => getTafsirsForAyah(dbs, surah, ayah))
  ipcMain.handle('tefsir:list-sources', () => listTafsirSources(dbs))
  ipcMain.handle('meal:list-sources', () => listMealSources(dbs))
  ipcMain.handle('quran:search', (_e, query: string) => searchAyahs(dbs, query))
  ipcMain.handle('tefsir:search', (_e, query: string) => searchTafsirs(dbs, query))
  ipcMain.handle('progress:get', () => getReadingProgress(dbs))
  ipcMain.handle('progress:set', (_e, surah: number, ayah: number) => setReadingProgress(dbs, surah, ayah))
  ipcMain.handle('library:is-empty', () => isLibraryEmpty(dbs))
  ipcMain.handle('library:get-data-dir', () => getDataDir())
  ipcMain.handle('hadis:list-books', () => listHadithBooks(dbs))
  ipcMain.handle('hadis:get-sections', (_e, bookId: string) => getHadithSections(dbs, bookId))
  ipcMain.handle('hadis:get-hadiths', (_e, bookId: string, sectionNumber: number) =>
    getHadiths(dbs, bookId, sectionNumber)
  )
  ipcMain.handle('hadis:get-by-number', (_e, bookId: string, hadithNumber: number) =>
    getHadithByNumber(dbs, bookId, hadithNumber)
  )
  ipcMain.handle('lugat:get-word-info', (_e, surah: number, ayah: number, wordPosition: number) =>
    getWordInfo(dbs, surah, ayah, wordPosition)
  )
  ipcMain.handle('lugat:search-by-root', (_e, root: string) => searchByRoot(dbs, root))
  ipcMain.handle('lugat:search-dictionary', (_e, query: string) => searchDictionary(dbs, query))
  ipcMain.handle('zikir:list-wirds', () => listWirdTexts(dbs))
  ipcMain.handle('zikir:get-for-day', (_e, dayOfWeek: number) => getWirdForDay(dbs, dayOfWeek))
  ipcMain.handle('zikir:get-log', (_e, date: string) => getWirdLog(dbs, date))
  ipcMain.handle('zikir:get-log-month', (_e, yearMonth: string) => getWirdLogMonth(dbs, yearMonth))
  ipcMain.handle('zikir:set-done', (_e, date: string, wirdId: string, done: boolean) =>
    setWirdDone(dbs, date, wirdId, done)
  )
  ipcMain.handle('kitaplar:list-books', () => listBooks(dbs))
  ipcMain.handle('kitaplar:get-sections', (_e, bookId: string) => getBookSections(dbs, bookId))
  ipcMain.handle('kitaplar:get-progress', (_e, bookId: string) => getBookProgress(dbs, bookId))
  ipcMain.handle('kitaplar:set-progress', (_e, bookId: string, sectionId: number) =>
    setBookProgress(dbs, bookId, sectionId)
  )
  ipcMain.handle('kitaplar:list-topics', () => listTopics(dbs))
  ipcMain.handle('kitaplar:get-topic-comparison', (_e, topicId: string) => getTopicComparison(dbs, topicId))
  ipcMain.handle('kitaplar:list-sira-events', () => listSiraEvents(dbs))
  ipcMain.handle('kitaplar:get-sira-event-sections', (_e, eventId: string) => getSiraEventSections(dbs, eventId))
  ipcMain.handle('search:global', (_e, query: string) => globalSearch(dbs, query))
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
  ipcMain.handle('progress:list-recent', () => listRecentlyRead(dbs))
  ipcMain.handle('settings:get', (_e, key: string) => getSetting(dbs, key))
  ipcMain.handle('settings:set', (_e, key: string, value: string) => setSetting(dbs, key, value))
  ipcMain.handle('ai:list-models', () => listOllamaModels())
  ipcMain.handle(
    'ai:chat-stream',
    (
      e,
      model: string,
      messages: ChatMessage[],
      provider: 'ollama' | 'cloud' = 'ollama',
      cloudConfig?: { baseUrl: string; apiKey: string }
    ) => {
      if (provider === 'cloud') {
        if (!cloudConfig?.baseUrl || !cloudConfig.apiKey) throw new Error('Evren bulut ayarları eksik')
        return cloudChatStream(cloudConfig.baseUrl, cloudConfig.apiKey, model, messages, (delta) =>
          e.sender.send('ai:chat-chunk', delta)
        )
      }
      return ollamaChatStream(model, messages, (delta) => e.sender.send('ai:chat-chunk', delta))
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

  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  closeDatabases()
  if (process.platform !== 'darwin') app.quit()
})
