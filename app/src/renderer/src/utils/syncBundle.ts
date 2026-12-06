// Faz 3 — PC ↔ Telefon Sıfır-Sunucu Senkronizasyon Motoru (.kutuphanem + Wi-Fi QR)
// Notlar, yer imleri, hatim cüzleri, okuma ilerlemesi, günlük seri/hedef,
// Sûreni Bul kampları ve SRS kelime kartlarını tek taşınabilir pakette toplar
// ve cihazlar arasında veri kaybetmeden akıllı birleştirir (union/max merge).

import { SURAH_CAMPS_SETTING_KEY, parseSurahCamps } from './surahStudyEngine'
import { SRS_SETTING_KEY, parseSrsDeck } from './srsEngine'
import {
  DAILY_GOAL_KEY,
  STUDY_STATS_KEY,
  STUDY_UPDATED_EVENT,
  parseDailyGoal,
  parseStudyStats,
  type StudyStatsStore
} from './studyStats'

export const SYNC_BUNDLE_FORMAT = 'kutuphanem-sync-v2' as const

export type SurahCampsStore = ReturnType<typeof parseSurahCamps>
export type SrsDeckList = ReturnType<typeof parseSrsDeck>

export interface SyncBookmarkItem {
  target_type: string
  target_id: string
}

export interface SyncNoteItem {
  target_type: string
  target_id: string
  text: string
}

export interface KutuphanemSyncBundle {
  format: typeof SYNC_BUNDLE_FORMAT
  exportedAt: string
  bookmarks: SyncBookmarkItem[]
  notes: SyncNoteItem[]
  hatimCompletedJuzs: number[]
  readingProgress: { surah: number; ayah: number } | null
  dailyGoal: number
  camps: SurahCampsStore
  srs: SrsDeckList
  stats: StudyStatsStore
}

export interface SyncMergeSummary {
  bookmarksAdded: number
  notesAdded: number
  hatimJuzsMerged: number
  campsMerged: number
  srsCardsMerged: number
  statsDaysMerged: number
}

export async function collectSyncBundle(): Promise<KutuphanemSyncBundle> {
  const api = typeof window !== 'undefined' ? window.api : undefined
  const getSetting = typeof api?.getSetting === 'function' ? api.getSetting : null

  const [bookmarksRaw, notesRaw, hatimRaw, progressRaw, campsRaw, srsRaw, statsRaw, goalRaw] =
    await Promise.all([
      typeof api?.listBookmarks === 'function' ? api.listBookmarks().catch(() => []) : Promise.resolve([]),
      typeof api?.listAllNotes === 'function' ? api.listAllNotes().catch(() => []) : Promise.resolve([]),
      typeof api?.getHatimTracker === 'function' ? api.getHatimTracker().catch(() => []) : Promise.resolve([]),
      typeof api?.getReadingProgress === 'function' ? api.getReadingProgress().catch(() => null) : Promise.resolve(null),
      getSetting ? getSetting(SURAH_CAMPS_SETTING_KEY).catch(() => null) : Promise.resolve(null),
      getSetting ? getSetting(SRS_SETTING_KEY).catch(() => null) : Promise.resolve(null),
      getSetting ? getSetting(STUDY_STATS_KEY).catch(() => null) : Promise.resolve(null),
      getSetting ? getSetting(DAILY_GOAL_KEY).catch(() => null) : Promise.resolve(null)
    ])

  const bookmarks: SyncBookmarkItem[] = (bookmarksRaw ?? [])
    .filter((b) => Boolean(b && b.target_type && b.target_id))
    .map((b) => ({ target_type: String(b.target_type), target_id: String(b.target_id) }))

  const notes: SyncNoteItem[] = (notesRaw ?? [])
    .filter((n) => Boolean(n && n.target_type && n.target_id && n.text))
    .map((n) => ({ target_type: String(n.target_type), target_id: String(n.target_id), text: String(n.text) }))

  const hatimCompletedJuzs = (hatimRaw ?? [])
    .filter((j) => j.is_completed)
    .map((j) => j.juz_number)
    .sort((a, b) => a - b)

  return {
    format: SYNC_BUNDLE_FORMAT,
    exportedAt: new Date().toISOString(),
    bookmarks,
    notes,
    hatimCompletedJuzs,
    readingProgress: progressRaw ? { surah: progressRaw.surah, ayah: progressRaw.ayah } : null,
    dailyGoal: parseDailyGoal(goalRaw),
    camps: parseSurahCamps(campsRaw),
    srs: parseSrsDeck(srsRaw),
    stats: parseStudyStats(statsRaw)
  }
}

export function parseSyncBundle(rawText: string): KutuphanemSyncBundle {
  const parsed = JSON.parse(rawText) as Record<string, unknown>
  const root =
    parsed && typeof parsed === 'object' && 'data' in parsed && parsed.data && typeof parsed.data === 'object'
      ? (parsed.data as Record<string, unknown>)
      : parsed

  if (!root || typeof root !== 'object') {
    throw new Error('Geçersiz senkronizasyon dosyası.')
  }

  const bookmarks = Array.isArray(root.bookmarks)
    ? (root.bookmarks as SyncBookmarkItem[]).filter(
        (b) => b && typeof b.target_type === 'string' && typeof b.target_id === 'string'
      )
    : []

  const notes = Array.isArray(root.notes)
    ? (root.notes as Array<Partial<SyncNoteItem> & { body?: string }>)
        .filter((n) => n && typeof n.target_type === 'string' && typeof n.target_id === 'string' && (typeof n.text === 'string' || typeof n.body === 'string'))
        .map((n) => ({
          target_type: String(n.target_type),
          target_id: String(n.target_id),
          text: String(n.text ?? n.body ?? '')
        }))
    : []

  const hatimCompletedJuzs = Array.isArray(root.hatimCompletedJuzs)
    ? (root.hatimCompletedJuzs as unknown[])
        .map((n) => Number(n))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 30)
    : []

  const rp = root.readingProgress as { surah?: unknown; ayah?: unknown } | null | undefined
  const readingProgress =
    rp && Number.isInteger(Number(rp.surah)) && Number.isInteger(Number(rp.ayah))
      ? { surah: Number(rp.surah), ayah: Number(rp.ayah) }
      : null

  return {
    format: SYNC_BUNDLE_FORMAT,
    exportedAt: typeof root.exportedAt === 'string' ? root.exportedAt : new Date().toISOString(),
    bookmarks,
    notes,
    hatimCompletedJuzs,
    readingProgress,
    dailyGoal: parseDailyGoal(root.dailyGoal != null ? String(root.dailyGoal) : null),
    camps:
      root.camps && typeof root.camps === 'object'
        ? parseSurahCamps(JSON.stringify(root.camps))
        : { activeSurah: null, camps: {} },
    srs: Array.isArray(root.srs) ? parseSrsDeck(JSON.stringify(root.srs)) : [],
    stats:
      root.stats && typeof root.stats === 'object'
        ? parseStudyStats(JSON.stringify(root.stats))
        : { days: {} }
  }
}

export async function mergeSyncBundle(remote: KutuphanemSyncBundle): Promise<SyncMergeSummary> {
  const api = typeof window !== 'undefined' ? window.api : undefined
  const summary: SyncMergeSummary = {
    bookmarksAdded: 0,
    notesAdded: 0,
    hatimJuzsMerged: 0,
    campsMerged: 0,
    srsCardsMerged: 0,
    statsDaysMerged: 0
  }

  // 1. Yer imleri (union)
  if (remote.bookmarks.length > 0 && typeof api?.listBookmarks === 'function' && typeof api?.addBookmark === 'function') {
    const existing = await api.listBookmarks().catch(() => [])
    const existingSet = new Set(existing.map((b) => `${b.target_type}:${b.target_id}`))
    for (const b of remote.bookmarks) {
      const key = `${b.target_type}:${b.target_id}`
      if (!existingSet.has(key)) {
        await api.addBookmark(b.target_type, b.target_id).catch(() => undefined)
        existingSet.add(key)
        summary.bookmarksAdded++
      }
    }
  }

  // 2. Notlar (hedef + metin tekilleştirme)
  if (remote.notes.length > 0 && typeof api?.listAllNotes === 'function' && typeof api?.addNote === 'function') {
    const existing = await api.listAllNotes().catch(() => [])
    const existingKeys = new Set(existing.map((n) => `${n.target_type}:${n.target_id}:${n.text.trim()}`))
    for (const n of remote.notes) {
      const text = n.text.trim()
      if (!text) continue
      const key = `${n.target_type}:${n.target_id}:${text}`
      if (!existingKeys.has(key)) {
        await api.addNote(n.target_type, n.target_id, text).catch(() => undefined)
        existingKeys.add(key)
        summary.notesAdded++
      }
    }
  }

  // 3. Hatim cüzleri (tamamlanan cüzlerin birleşimi)
  if (remote.hatimCompletedJuzs.length > 0 && typeof api?.getHatimTracker === 'function' && typeof api?.setHatimJuz === 'function') {
    const localHatim = await api.getHatimTracker().catch(() => [])
    const localDone = new Set(localHatim.filter((j) => j.is_completed).map((j) => j.juz_number))
    for (const juz of remote.hatimCompletedJuzs) {
      if (!localDone.has(juz)) {
        await api.setHatimJuz(juz, true).catch(() => undefined)
        localDone.add(juz)
        summary.hatimJuzsMerged++
      }
    }
  }

  // 4. Okuma ilerlemesi (yerelde kayıt yoksa güncelle)
  if (remote.readingProgress && typeof api?.getReadingProgress === 'function' && typeof api?.setReadingProgress === 'function') {
    const localProg = await api.getReadingProgress().catch(() => null)
    if (!localProg) {
      await api.setReadingProgress(remote.readingProgress.surah, remote.readingProgress.ayah).catch(() => undefined)
    }
  }

  const getSetting = typeof api?.getSetting === 'function' ? api.getSetting : null
  const setSetting = typeof api?.setSetting === 'function' ? api.setSetting : null

  // 5. Kamplar
  if (remote.camps && Object.keys(remote.camps.camps).length > 0 && setSetting) {
    const localCampsRaw = getSetting ? await getSetting(SURAH_CAMPS_SETTING_KEY).catch(() => null) : null
    const loc = parseSurahCamps(localCampsRaw)
    const mergedCamps = { ...loc.camps }
    for (const [k, rc] of Object.entries(remote.camps.camps)) {
      const lc = mergedCamps[k]
      if (!lc) {
        mergedCamps[k] = rc
        summary.campsMerged++
      } else {
        mergedCamps[k] = {
          ...lc,
          completedAyahs: Array.from(new Set([...lc.completedAyahs, ...rc.completedAyahs])),
          completedHadiths: Array.from(new Set([...lc.completedHadiths, ...rc.completedHadiths])),
          completedWords: Array.from(new Set([...lc.completedWords, ...rc.completedWords])),
          completedWindows: Array.from(new Set([...lc.completedWindows, ...rc.completedWindows])),
          notes: lc.notes.length >= rc.notes.length ? lc.notes : rc.notes
        }
        summary.campsMerged++
      }
    }
    await setSetting(
      SURAH_CAMPS_SETTING_KEY,
      JSON.stringify({ activeSurah: loc.activeSurah ?? remote.camps.activeSurah, camps: mergedCamps })
    ).catch(() => undefined)
  }

  // 6. SRS Kartları
  if (remote.srs.length > 0 && setSetting) {
    const localSrsRaw = getSetting ? await getSetting(SRS_SETTING_KEY).catch(() => null) : null
    const locSrs = parseSrsDeck(localSrsRaw)
    const byId = new Map(locSrs.map((c) => [c.id, c]))
    for (const rc of remote.srs) {
      const ex = byId.get(rc.id)
      if (!ex || rc.reviews > ex.reviews) {
        byId.set(rc.id, rc)
        summary.srsCardsMerged++
      }
    }
    await setSetting(SRS_SETTING_KEY, JSON.stringify(Array.from(byId.values()))).catch(() => undefined)
  }

  // 7. Günlük İlim Serisi & Hedefi
  if (remote.stats && Object.keys(remote.stats.days).length > 0 && setSetting) {
    const localStatsRaw = getSetting ? await getSetting(STUDY_STATS_KEY).catch(() => null) : null
    const locStats = parseStudyStats(localStatsRaw)
    const mergedDays = { ...locStats.days }
    for (const [d, rd] of Object.entries(remote.stats.days)) {
      const ld = mergedDays[d]
      mergedDays[d] = ld
        ? {
            date: d,
            ayahs: Math.max(ld.ayahs, rd.ayahs),
            hadiths: Math.max(ld.hadiths, rd.hadiths),
            words: Math.max(ld.words, rd.words),
            tafsirs: Math.max(ld.tafsirs, rd.tafsirs)
          }
        : rd
      summary.statsDaysMerged++
    }
    await setSetting(STUDY_STATS_KEY, JSON.stringify({ days: mergedDays })).catch(() => undefined)
    try {
      localStorage.setItem(STUDY_STATS_KEY, JSON.stringify({ days: mergedDays }))
    } catch {
      // ignore
    }
  }

  if (remote.dailyGoal && setSetting) {
    await setSetting(DAILY_GOAL_KEY, String(remote.dailyGoal)).catch(() => undefined)
    try {
      localStorage.setItem(DAILY_GOAL_KEY, String(remote.dailyGoal))
    } catch {
      // ignore
    }
  }

  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent(STUDY_UPDATED_EVENT))
  }

  return summary
}

export const WIFI_SYNC_URL_STORAGE_KEY = 'kutuphanem:wifi-sync-url'
export const DEFAULT_WIFI_SYNC_URL = 'http://192.168.1.100:8765'

export function getWifiSyncUrl(): string {
  try {
    const saved = localStorage.getItem(WIFI_SYNC_URL_STORAGE_KEY)?.trim()
    if (saved && /^https?:\/\//i.test(saved)) return saved.replace(/\/+$/, '')
  } catch {
    // ignore storage errors
  }
  return DEFAULT_WIFI_SYNC_URL
}

export function setWifiSyncUrl(url: string): void {
  const clean = url.trim().replace(/\/+$/, '')
  try {
    if (clean) localStorage.setItem(WIFI_SYNC_URL_STORAGE_KEY, clean)
    else localStorage.removeItem(WIFI_SYNC_URL_STORAGE_KEY)
  } catch {
    // ignore storage errors
  }
}

export function buildWifiSyncQrUrl(serverBaseUrl: string): string {
  const clean = serverBaseUrl.trim().replace(/\/+$/, '')
  return `${clean}/?section=ayarlar&sync=${encodeURIComponent(clean)}`
}
