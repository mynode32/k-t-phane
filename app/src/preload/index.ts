import { contextBridge, ipcRenderer } from 'electron'
import type {
  Ayah,
  MealEntry,
  MealSourceOption,
  Book,
  BookmarkWithLabel,
  BookSection,
  ChatMessageRecord,
  DictionaryMatch,
  GlobalSearchResults,
  Hadith,
  HadithBook,
  HadithSection,
  Note,
  NoteWithLabel,
  PersonalBook,
  RecentlyRead,
  RootOccurrence,
  SiraEvent,
  Surah,
  TafsirEntry,
  TafsirSearchResult,
  TafsirSourceOption,
  Topic,
  TopicMatch,
  WirdText,
  WordInfo
} from '../main/db/queries'
import type { LibraryContext } from '../main/db/library-search'
import type { ChatMessage, OllamaModel } from '../main/ollama'

const api = {
  listSurahs: (): Promise<Surah[]> => ipcRenderer.invoke('quran:list-surahs'),
  getAyahs: (surah: number): Promise<Ayah[]> => ipcRenderer.invoke('quran:get-ayahs', surah),
  getMealsForAyah: (surah: number, ayah: number): Promise<MealEntry[]> =>
    ipcRenderer.invoke('quran:get-meals-for-ayah', surah, ayah),
  getTafsirsForAyah: (surah: number, ayah: number): Promise<TafsirEntry[]> =>
    ipcRenderer.invoke('tefsir:get-for-ayah', surah, ayah),
  listTafsirSources: (): Promise<TafsirSourceOption[]> => ipcRenderer.invoke('tefsir:list-sources'),
  listMealSources: (): Promise<MealSourceOption[]> => ipcRenderer.invoke('meal:list-sources'),
  searchAyahs: (query: string): Promise<Ayah[]> => ipcRenderer.invoke('quran:search', query),
  searchTafsirs: (query: string): Promise<TafsirSearchResult[]> => ipcRenderer.invoke('tefsir:search', query),
  getReadingProgress: (): Promise<{ surah: number; ayah: number } | null> =>
    ipcRenderer.invoke('progress:get'),
  setReadingProgress: (surah: number, ayah: number): Promise<void> =>
    ipcRenderer.invoke('progress:set', surah, ayah),
  isLibraryEmpty: (): Promise<boolean> => ipcRenderer.invoke('library:is-empty'),
  getDataDir: (): Promise<string> => ipcRenderer.invoke('library:get-data-dir'),
  listHadithBooks: (): Promise<HadithBook[]> => ipcRenderer.invoke('hadis:list-books'),
  getHadithSections: (bookId: string): Promise<HadithSection[]> =>
    ipcRenderer.invoke('hadis:get-sections', bookId),
  getHadiths: (bookId: string, sectionNumber: number): Promise<Hadith[]> =>
    ipcRenderer.invoke('hadis:get-hadiths', bookId, sectionNumber),
  getHadithByNumber: (bookId: string, hadithNumber: number): Promise<Hadith | null> =>
    ipcRenderer.invoke('hadis:get-by-number', bookId, hadithNumber),
  getWordInfo: (surah: number, ayah: number, wordPosition: number): Promise<WordInfo> =>
    ipcRenderer.invoke('lugat:get-word-info', surah, ayah, wordPosition),
  searchByRoot: (root: string): Promise<RootOccurrence[]> => ipcRenderer.invoke('lugat:search-by-root', root),
  searchDictionary: (query: string): Promise<DictionaryMatch[]> =>
    ipcRenderer.invoke('lugat:search-dictionary', query),
  listWirdTexts: (): Promise<WirdText[]> => ipcRenderer.invoke('zikir:list-wirds'),
  getWirdForDay: (dayOfWeek: number): Promise<WirdText[]> => ipcRenderer.invoke('zikir:get-for-day', dayOfWeek),
  getWirdLog: (date: string): Promise<Record<string, boolean>> => ipcRenderer.invoke('zikir:get-log', date),
  getWirdLogMonth: (yearMonth: string): Promise<Record<string, number>> =>
    ipcRenderer.invoke('zikir:get-log-month', yearMonth),
  setWirdDone: (date: string, wirdId: string, done: boolean): Promise<void> =>
    ipcRenderer.invoke('zikir:set-done', date, wirdId, done),
  listBooks: (): Promise<Book[]> => ipcRenderer.invoke('kitaplar:list-books'),
  getBookSections: (bookId: string): Promise<BookSection[]> => ipcRenderer.invoke('kitaplar:get-sections', bookId),
  getBookProgress: (bookId: string): Promise<number | null> => ipcRenderer.invoke('kitaplar:get-progress', bookId),
  setBookProgress: (bookId: string, sectionId: number): Promise<void> =>
    ipcRenderer.invoke('kitaplar:set-progress', bookId, sectionId),
  listTopics: (): Promise<Topic[]> => ipcRenderer.invoke('kitaplar:list-topics'),
  getTopicComparison: (topicId: string): Promise<TopicMatch[]> =>
    ipcRenderer.invoke('kitaplar:get-topic-comparison', topicId),
  listSiraEvents: (): Promise<SiraEvent[]> => ipcRenderer.invoke('kitaplar:list-sira-events'),
  getSiraEventSections: (eventId: string): Promise<BookSection[]> =>
    ipcRenderer.invoke('kitaplar:get-sira-event-sections', eventId),
  listAiModels: (): Promise<OllamaModel[]> => ipcRenderer.invoke('ai:list-models'),
  aiChatStream: (
    model: string,
    messages: ChatMessage[],
    provider: 'ollama' | 'cloud' = 'ollama',
    cloudConfig?: { baseUrl: string; apiKey: string }
  ): Promise<string> => ipcRenderer.invoke('ai:chat-stream', model, messages, provider, cloudConfig),
  onAiChatChunk: (callback: (delta: string) => void): (() => void) => {
    const handler = (_e: Electron.IpcRendererEvent, delta: string): void => callback(delta)
    ipcRenderer.on('ai:chat-chunk', handler)
    return () => ipcRenderer.removeListener('ai:chat-chunk', handler)
  },
  listChatHistory: (): Promise<ChatMessageRecord[]> => ipcRenderer.invoke('ai:history-list'),
  addChatMessage: (role: 'user' | 'assistant', content: string): Promise<void> =>
    ipcRenderer.invoke('ai:history-add', role, content),
  clearChatHistory: (): Promise<void> => ipcRenderer.invoke('ai:history-clear'),
  searchLibraryContext: (question: string): Promise<LibraryContext | null> =>
    ipcRenderer.invoke('library:search-context', question),
  listPersonalBooks: (): Promise<PersonalBook[]> => ipcRenderer.invoke('personal:list-books'),
  removePersonalBook: (id: number): Promise<void> => ipcRenderer.invoke('personal:remove-book', id),
  openPersonalBook: (filePath: string): Promise<void> => ipcRenderer.invoke('personal:open-book', filePath),
  pickAndAddPersonalBook: (shelf: string | null): Promise<PersonalBook | null> =>
    ipcRenderer.invoke('personal:pick-and-add', shelf),
  globalSearch: (query: string): Promise<GlobalSearchResults> => ipcRenderer.invoke('search:global', query),
  listNotes: (targetType: string, targetId: string): Promise<Note[]> =>
    ipcRenderer.invoke('notes:list', targetType, targetId),
  addNote: (targetType: string, targetId: string, text: string): Promise<Note> =>
    ipcRenderer.invoke('notes:add', targetType, targetId, text),
  deleteNote: (id: number): Promise<void> => ipcRenderer.invoke('notes:delete', id),
  listAllNotes: (): Promise<NoteWithLabel[]> => ipcRenderer.invoke('notes:list-all'),
  isBookmarked: (targetType: string, targetId: string): Promise<boolean> =>
    ipcRenderer.invoke('bookmarks:is', targetType, targetId),
  addBookmark: (targetType: string, targetId: string): Promise<void> =>
    ipcRenderer.invoke('bookmarks:add', targetType, targetId),
  removeBookmark: (targetType: string, targetId: string): Promise<void> =>
    ipcRenderer.invoke('bookmarks:remove', targetType, targetId),
  listBookmarks: (): Promise<BookmarkWithLabel[]> => ipcRenderer.invoke('bookmarks:list'),
  listRecentlyRead: (): Promise<RecentlyRead[]> => ipcRenderer.invoke('progress:list-recent'),
  getSetting: (key: string): Promise<string | null> => ipcRenderer.invoke('settings:get', key),
  setSetting: (key: string, value: string): Promise<void> => ipcRenderer.invoke('settings:set', key, value)
}

contextBridge.exposeInMainWorld('api', api)

export type KutuphanemApi = typeof api
