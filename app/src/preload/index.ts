import { contextBridge, ipcRenderer } from 'electron'
import type { Ayah, Surah, TafsirEntry } from '../main/db/queries'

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
  getDataDir: (): Promise<string> => ipcRenderer.invoke('library:get-data-dir')
}

contextBridge.exposeInMainWorld('api', api)

export type KutuphanemApi = typeof api
