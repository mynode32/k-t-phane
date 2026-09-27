import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron'
import { join } from 'node:path'
import { is } from '@electron-toolkit/utils'
import { closeDatabases, getDataDir, openDatabases } from './db/connection'
import { listOllamaModels, ollamaChat, type ChatMessage } from './ollama'
import {
  getAyahs,
  getBookProgress,
  getBookSections,
  getHadithByNumber,
  getHadiths,
  getHadithSections,
  getReadingProgress,
  getSiraEventSections,
  getTafsirsForAyah,
  getTopicComparison,
  getWirdForDay,
  getWirdLog,
  getWordInfo,
  isLibraryEmpty,
  listBooks,
  listHadithBooks,
  listSiraEvents,
  listSurahs,
  listTopics,
  listWirdTexts,
  searchAyahs,
  searchByRoot,
  setBookProgress,
  setReadingProgress,
  setWirdDone
} from './db/queries'

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'Kütüphanem',
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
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
  ipcMain.handle('tefsir:get-for-ayah', (_e, surah: number, ayah: number) => getTafsirsForAyah(dbs, surah, ayah))
  ipcMain.handle('quran:search', (_e, query: string) => searchAyahs(dbs, query))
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
  ipcMain.handle('zikir:list-wirds', () => listWirdTexts(dbs))
  ipcMain.handle('zikir:get-for-day', (_e, dayOfWeek: number) => getWirdForDay(dbs, dayOfWeek))
  ipcMain.handle('zikir:get-log', (_e, date: string) => getWirdLog(dbs, date))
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
  ipcMain.handle('ai:list-models', () => listOllamaModels())
  ipcMain.handle('ai:chat', (_e, model: string, messages: ChatMessage[]) => ollamaChat(model, messages))

  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  closeDatabases()
  if (process.platform !== 'darwin') app.quit()
})
