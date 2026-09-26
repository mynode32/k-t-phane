import { contextBridge, ipcRenderer } from 'electron'
import type { Ayah, Hadith, HadithBook, HadithSection, Surah, TafsirEntry } from '../main/db/queries'

const api = {
  listSurahs: (): Promise<Surah[]> => ipcRenderer.invoke('quran:list-surahs'),
  getAyahs: (surah: number): Promise<Ayah[]> => ipcRenderer.invoke('quran:get-ayahs', surah),
  getTafsirsForAyah: (surah: number, ayah: number): Promise<TafsirEntry[]> =>
    ipcRenderer.invoke('tefsir:get-for-ayah', surah, ayah),
  searchAyahs: (query: string): Promise<Ayah[]> => ipcRenderer.invoke('quran:search', query),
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
    ipcRenderer.invoke('hadis:get-by-number', bookId, hadithNumber)
}

contextBridge.exposeInMainWorld('api', api)

export type KutuphanemApi = typeof api
