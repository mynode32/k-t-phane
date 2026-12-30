import { contextBridge, ipcRenderer } from 'electron'
import type {
  ArabicPhraseTranslation,
  AsbabAlNuzulEntry,
  Ayah,
  AyahHadithCrossLink,
  AyahTafsirCounts,
  MealEntry,
  MealSourceOption,
  QuranTopic,
  QuranTopicAyahMatch,
  Book,
  BookmarkWithLabel,
  BookSection,
  ChatMessageRecord,
  ClassicalLexiconMatch,
  DictionaryMatch,
  GlobalSearchResults,
  Hadith,
  HadithPage,
  HadithBook,
  HadithNarrator,
  HadithSection,
  HadithTopic,
  HadithTakhrij,
  HatimJuz,
  Highlight,
  MufredatEntry,
  NawawiHadith,
  PageAyah,
  QuranNavigation,
  RiyadusSalihinHadith,
  Note,
  NoteWithLabel,
  PersonalBook,
  RecentlyRead,
  RootOccurrence,
  RootSemanticDetails,
  SahabeLibraryDossier,
  SiraEvent,
  Surah,
  SurahBookMention,
  SurahHadithBundle,
  SurahLexiconBundle,
  SurahTafsirPageOptions,
  SurahTafsirPageResult,
  TafsirEntry,
  TafsirSearchResult,
  TafsirSourceOption,
  Topic,
  TopicMatch,
  WirdText,
  WordInfo
} from '../main/db/queries'
import type { LibraryContext } from '../main/db/library-search'
import type { DesktopUpdateStatus } from '../main/updater'
import type { LibraryPackId, LibraryPackProgress } from '../main/libraryDownloader'
import type { FullArabicCommentary } from '../main/db/fullArabicCommentary'
import type { HadeethEncRecord } from '../main/db/hadeethEnc'
import type { ChatMessage, OllamaModel } from '../main/ollama'
import type { SectionConfig } from '../main/sections'

const api = {
  listSurahs: (): Promise<Surah[]> => ipcRenderer.invoke('quran:list-surahs'),
  listQuranNavigation: (): Promise<QuranNavigation> => ipcRenderer.invoke('quran:list-navigation'),
  getAyahs: (surah: number): Promise<Ayah[]> => ipcRenderer.invoke('quran:get-ayahs', surah),
  getAyahsByPage: (page: number): Promise<PageAyah[]> => ipcRenderer.invoke('quran:get-page', page),
  getMealsForAyah: (surah: number, ayah: number): Promise<MealEntry[]> =>
    ipcRenderer.invoke('quran:get-meals-for-ayah', surah, ayah),
  getAsbabAlNuzul: (surah: number, ayah: number): Promise<AsbabAlNuzulEntry[]> =>
    ipcRenderer.invoke('quran:get-asbab', surah, ayah),
  listAllAsbabAlNuzul: (surah?: number): Promise<AsbabAlNuzulEntry[]> =>
    ipcRenderer.invoke('quran:list-all-asbab', surah),
  listQuranTopics: (): Promise<QuranTopic[]> => ipcRenderer.invoke('quran:list-topics'),
  getAyahsForQuranTopic: (topicId: string): Promise<QuranTopicAyahMatch[]> =>
    ipcRenderer.invoke('quran:get-topic-ayahs', topicId),
  getTafsirsForAyah: (surah: number, ayah: number, sourceIds?: string[]): Promise<TafsirEntry[]> =>
    ipcRenderer.invoke('tefsir:get-for-ayah', surah, ayah, sourceIds),
  getAyahTafsirCounts: (surah: number, ayah: number, allowedSourceIds?: string[]): Promise<AyahTafsirCounts> =>
    ipcRenderer.invoke('tefsir:get-ayah-counts', surah, ayah, allowedSourceIds),
  getTafsirsForSurah: (surah: number, sourceId: string): Promise<TafsirEntry[]> =>
    ipcRenderer.invoke('tefsir:get-for-surah', surah, sourceId),
  getTafsirsForSurahPage: (
    surah: number,
    sourceId: string,
    options?: SurahTafsirPageOptions
  ): Promise<SurahTafsirPageResult> =>
    ipcRenderer.invoke('tefsir:get-for-surah-page', surah, sourceId, options),
  getTafsirHeadingsForAyah: (surah: number, ayah: number, sourceIds: string[]): Promise<TafsirEntry[]> =>
    ipcRenderer.invoke('tefsir:get-headings-for-ayah', surah, ayah, sourceIds),
  listTafsirSources: (): Promise<TafsirSourceOption[]> => ipcRenderer.invoke('tefsir:list-sources'),
  listMealSources: (): Promise<MealSourceOption[]> => ipcRenderer.invoke('meal:list-sources'),
  searchAyahs: (query: string): Promise<Ayah[]> => ipcRenderer.invoke('quran:search', query),
  searchTafsirs: (query: string): Promise<TafsirSearchResult[]> => ipcRenderer.invoke('tefsir:search', query),
  getReadingProgress: (): Promise<{ surah: number; ayah: number } | null> =>
    ipcRenderer.invoke('progress:get'),
  setReadingProgress: (surah: number, ayah: number): Promise<void> =>
    ipcRenderer.invoke('progress:set', surah, ayah),
  isLibraryEmpty: (): Promise<boolean> => ipcRenderer.invoke('library:is-empty'),
  getAppVersion: (): Promise<string> => ipcRenderer.invoke('app:version'),
  backupUserDb: (): Promise<string | null> => ipcRenderer.invoke('settings:backup-user-db'),
  listSections: (): Promise<SectionConfig[]> => ipcRenderer.invoke('library:list-sections'),
  getDataDir: (): Promise<string> => ipcRenderer.invoke('library:get-data-dir'),
  setDataDir: (dir: string): Promise<string> => ipcRenderer.invoke('library:set-data-dir', dir),
  pickDataDir: (): Promise<string | null> => ipcRenderer.invoke('library:pick-data-dir'),
  listHadithBooks: (): Promise<HadithBook[]> => ipcRenderer.invoke('hadis:list-books'),
  getHadithSections: (bookId: string): Promise<HadithSection[]> =>
    ipcRenderer.invoke('hadis:get-sections', bookId),
  getHadiths: (bookId: string, sectionNumber: number): Promise<Hadith[]> =>
    ipcRenderer.invoke('hadis:get-hadiths', bookId, sectionNumber),
  getHadithsPage: (bookId: string, sectionNumber: number, page: number): Promise<HadithPage> =>
    ipcRenderer.invoke('hadis:get-hadiths-page', bookId, sectionNumber, page),
  getHadithByNumber: (bookId: string, hadithNumber: number): Promise<Hadith | null> =>
    ipcRenderer.invoke('hadis:get-by-number', bookId, hadithNumber),
  searchHadiths: (query: string, bookId?: string): Promise<Hadith[]> =>
    ipcRenderer.invoke('hadis:search', query, bookId),
  searchHadithsPage: (query: string, bookId: string | undefined, page: number): Promise<HadithPage> =>
    ipcRenderer.invoke('hadis:search-page', query, bookId, page),
  getFullArabicCommentary: (bookId: string, hadithNumber: number): Promise<FullArabicCommentary | null> =>
    ipcRenderer.invoke('hadis:get-full-arabic-commentary', bookId, hadithNumber),
  getHadeethEncRecords: (bookId: string, hadithNumber: number): Promise<HadeethEncRecord[]> =>
    ipcRenderer.invoke('hadis:get-hadeethenc-records', bookId, hadithNumber),
  listHadithTopics: (): Promise<HadithTopic[]> => ipcRenderer.invoke('hadis:list-topics'),
  getHadithsForTopic: (topicId: string): Promise<Hadith[]> => ipcRenderer.invoke('hadis:get-for-topic', topicId),
  getHadithCrossReferences: (bookId: string, hadithNumber: number): Promise<HadithTakhrij | null> =>
    ipcRenderer.invoke('hadis:get-cross-references', bookId, hadithNumber),
  listNawawiForty: (): Promise<NawawiHadith[]> => ipcRenderer.invoke('hadis:list-nawawi-forty'),
  getNawawiHadith: (hadithNo: number): Promise<NawawiHadith | null> =>
    ipcRenderer.invoke('hadis:get-nawawi-hadith', hadithNo),
  getDailyHadith: (dateSeed?: string): Promise<Hadith | null> => ipcRenderer.invoke('hadis:get-daily', dateSeed),
  getHadithMemorization: (bookId: string, hadithNumber: number): Promise<string | null> =>
    ipcRenderer.invoke('hadis:get-memorization', bookId, hadithNumber),
  setHadithMemorization: (bookId: string, hadithNumber: number, status: string | null): Promise<void> =>
    ipcRenderer.invoke('hadis:set-memorization', bookId, hadithNumber, status),
  listMemorizedHadiths: (): Promise<{ book_id: string; hadith_number: number; status: string; updated_at: string; text_tr: string | null; book_title: string }[]> =>
    ipcRenderer.invoke('hadis:list-memorized'),
  listHadithNarrators: (): Promise<HadithNarrator[]> => ipcRenderer.invoke('hadis:list-narrators'),
  getHadithNarrator: (id: string): Promise<HadithNarrator | null> => ipcRenderer.invoke('hadis:get-narrator', id),
  getHadithsForAyah: (surah: number, ayah: number): Promise<AyahHadithCrossLink[]> =>
    ipcRenderer.invoke('hadis:get-for-ayah', surah, ayah),
  getAyahsForHadith: (bookId: string, hadithNumber: number): Promise<AyahHadithCrossLink[]> =>
    ipcRenderer.invoke('hadis:get-ayahs-for-hadith', bookId, hadithNumber),
  listAllAyahHadithLinks: (): Promise<AyahHadithCrossLink[]> =>
    ipcRenderer.invoke('hadis:list-all-cross-links'),
  listRiyadusSalihin: (chapterNo?: number): Promise<RiyadusSalihinHadith[]> =>
    ipcRenderer.invoke('hadis:list-riyad', chapterNo),
  getSurahHadiths: (surah: number): Promise<SurahHadithBundle> =>
    ipcRenderer.invoke('sure:get-hadiths', surah),
  getSurahLexiconAndGrammar: (surah: number): Promise<SurahLexiconBundle> =>
    ipcRenderer.invoke('sure:get-lexicon', surah),
  getSurahBookMentions: (surah: number): Promise<SurahBookMention[]> =>
    ipcRenderer.invoke('sure:get-books', surah),
  getSahabeLibraryDossier: (termsTr: string[], termsAr: string[]): Promise<SahabeLibraryDossier> =>
    ipcRenderer.invoke('sahabe:get-library-dossier', termsTr, termsAr),
  getWordInfo: (surah: number, ayah: number, wordPosition: number): Promise<WordInfo> =>
    ipcRenderer.invoke('lugat:get-word-info', surah, ayah, wordPosition),
  searchByRoot: (root: string): Promise<RootOccurrence[]> => ipcRenderer.invoke('lugat:search-by-root', root),
  getRootSemanticDetails: (root: string): Promise<RootSemanticDetails> =>
    ipcRenderer.invoke('lugat:get-root-semantic-details', root),
  searchDictionary: (query: string): Promise<DictionaryMatch[]> =>
    ipcRenderer.invoke('lugat:search-dictionary', query),
  translateArabicText: (text: string, contextText?: string): Promise<ArabicPhraseTranslation> =>
    ipcRenderer.invoke('lugat:translate-arabic', text, contextText),
  listMufredatEntries: (): Promise<MufredatEntry[]> => ipcRenderer.invoke('lugat:list-mufredat'),
  searchMufredat: (query: string): Promise<MufredatEntry[]> => ipcRenderer.invoke('lugat:search-mufredat', query),
  searchClassicalLexicon: (query: string, limit?: number): Promise<ClassicalLexiconMatch[]> =>
    ipcRenderer.invoke('lugat:search-classical', query, limit),
  listWirdTexts: (): Promise<WirdText[]> => ipcRenderer.invoke('zikir:list-wirds'),
  listWirdsByCollection: (collection: string): Promise<WirdText[]> =>
    ipcRenderer.invoke('zikir:list-by-collection', collection),
  getWirdForDay: (dayOfWeek: number): Promise<WirdText[]> => ipcRenderer.invoke('zikir:get-for-day', dayOfWeek),
  getWirdLog: (date: string): Promise<Record<string, boolean>> => ipcRenderer.invoke('zikir:get-log', date),
  getWirdLogMonth: (yearMonth: string): Promise<Record<string, number>> =>
    ipcRenderer.invoke('zikir:get-log-month', yearMonth),
  setWirdDone: (date: string, wirdId: string, done: boolean): Promise<void> =>
    ipcRenderer.invoke('zikir:set-done', date, wirdId, done),
  getWirdCounters: (date: string): Promise<Record<string, number>> =>
    ipcRenderer.invoke('zikir:get-counters', date),
  setWirdCounter: (date: string, wirdId: string, count: number): Promise<void> =>
    ipcRenderer.invoke('zikir:set-counter', date, wirdId, count),
  listBooks: (): Promise<Book[]> => ipcRenderer.invoke('kitaplar:list-books'),
  listBooksWithMeta: (): Promise<Book[]> => ipcRenderer.invoke('kitaplar:list-books-with-meta'),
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
  getEvrenTermsText: (baseUrl: string, apiKey: string): Promise<{ version: number; text: string }> =>
    ipcRenderer.invoke('ai:evren-terms-text', baseUrl, apiKey),
  acceptEvrenTerms: (baseUrl: string, apiKey: string, version: number): Promise<{ ok: boolean; message?: string }> =>
    ipcRenderer.invoke('ai:evren-terms-accept', baseUrl, apiKey, version),
  aiChatStream: (
    model: string,
    messages: ChatMessage[],
    provider: 'ollama' | 'cloud' = 'ollama',
    cloudConfig?: { baseUrl: string; apiKey: string }
  ): Promise<string> => ipcRenderer.invoke('ai:chat-stream', model, messages, provider, cloudConfig),
  abortAiChat: (): Promise<void> => ipcRenderer.invoke('ai:chat-abort'),
  onAiChatChunk: (callback: (delta: string) => void): (() => void) => {
    const handler = (_e: Electron.IpcRendererEvent, delta: string): void => callback(delta)
    ipcRenderer.on('ai:chat-chunk', handler)
    return () => ipcRenderer.removeListener('ai:chat-chunk', handler)
  },
  onAiChatThinking: (callback: (delta: string) => void): (() => void) => {
    const handler = (_e: Electron.IpcRendererEvent, delta: string): void => callback(delta)
    ipcRenderer.on('ai:chat-thinking', handler)
    return () => ipcRenderer.removeListener('ai:chat-thinking', handler)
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
  searchPersonalBooks: (query: string): Promise<PersonalBook[]> => ipcRenderer.invoke('personal:search', query),
  pickBackupDir: (): Promise<string | null> => ipcRenderer.invoke('settings:pick-backup-dir'),
  runAutoBackup: (targetDir?: string): Promise<string> => ipcRenderer.invoke('settings:run-auto-backup', targetDir),
  getCachedAyahs: (reciterId: string, surah: number): Promise<number[]> =>
    ipcRenderer.invoke('audio:get-cached-ayahs', reciterId, surah),
  getLocalAudioUrl: (reciterId: string, surah: number, ayah: number): Promise<string | null> =>
    ipcRenderer.invoke('audio:get-local-audio-url', reciterId, surah, ayah),
  downloadSurahAudio: (
    reciterId: string,
    surah: number,
    totalAyahs: number
  ): Promise<{ surah: number; downloaded: number; total: number }> =>
    ipcRenderer.invoke('audio:download-surah', reciterId, surah, totalAyahs),
  onAudioDownloadProgress: (
    callback: (data: { reciterId: string; surah: number; current: number; total: number; downloaded: number }) => void
  ): (() => void) => {
    const handler = (
      _e: Electron.IpcRendererEvent,
      data: { reciterId: string; surah: number; current: number; total: number; downloaded: number }
    ): void => callback(data)
    ipcRenderer.on('audio:download-progress', handler)
    return () => ipcRenderer.removeListener('audio:download-progress', handler)
  },
  globalSearch: (query: string, limit?: number): Promise<GlobalSearchResults> =>
    ipcRenderer.invoke('search:global', query, limit),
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
  listHighlights: (targetType?: string, targetId?: string): Promise<Highlight[]> =>
    ipcRenderer.invoke('highlights:list', targetType, targetId),
  addHighlight: (
    targetType: string,
    targetId: string,
    color: string,
    textSnippet?: string
  ): Promise<Highlight> => ipcRenderer.invoke('highlights:add', targetType, targetId, color, textSnippet),
  removeHighlight: (id: number): Promise<void> => ipcRenderer.invoke('highlights:remove', id),
  getHatimTracker: (): Promise<HatimJuz[]> => ipcRenderer.invoke('hatim:get'),
  setHatimJuz: (juzNumber: number, isCompleted: boolean): Promise<void> =>
    ipcRenderer.invoke('hatim:set-juz', juzNumber, isCompleted),
  listRecentlyRead: (): Promise<RecentlyRead[]> => ipcRenderer.invoke('progress:list-recent'),
  getSetting: (key: string): Promise<string | null> => ipcRenderer.invoke('settings:get', key),
  setSetting: (key: string, value: string): Promise<void> => ipcRenderer.invoke('settings:set', key, value),
  checkDesktopUpdate: (): Promise<DesktopUpdateStatus> => ipcRenderer.invoke('updater:check'),
  downloadDesktopUpdate: (): Promise<DesktopUpdateStatus> => ipcRenderer.invoke('updater:download'),
  installDesktopUpdate: (): Promise<void> => ipcRenderer.invoke('updater:install'),
  onDesktopUpdateStatus: (callback: (status: DesktopUpdateStatus) => void): (() => void) => {
    const handler = (_e: Electron.IpcRendererEvent, status: DesktopUpdateStatus): void => callback(status)
    ipcRenderer.on('updater:status', handler)
    return () => ipcRenderer.removeListener('updater:status', handler)
  },
  checkLibraryPackUpdates: (): Promise<LibraryPackId[]> => ipcRenderer.invoke('library:check-updates'),
  downloadLibraryPack: (pack: LibraryPackId): Promise<{ ok: boolean; pack: LibraryPackId }> =>
    ipcRenderer.invoke('library:download-pack', pack),
  onLibraryDownloadProgress: (callback: (p: LibraryPackProgress) => void): (() => void) => {
    const handler = (_e: Electron.IpcRendererEvent, p: LibraryPackProgress): void => callback(p)
    ipcRenderer.on('library:download-progress', handler)
    return () => ipcRenderer.removeListener('library:download-progress', handler)
  }
}

contextBridge.exposeInMainWorld('api', api)

export type KutuphanemApi = typeof api
