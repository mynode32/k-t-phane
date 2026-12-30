import { Capacitor, registerPlugin } from '@capacitor/core'
import type { KutuphanemApi } from '../../../preload'
import type {
  Ayah,
  Book,
  BookSection,
  ClassicalLexiconMatch,
  DictionaryMatch,
  Hadith,
  HadithBook,
  HadithGrade,
  HadithPage,
  HadithSection,
  MealEntry,
  MealSourceOption,
  MufredatEntry,
  PageAyah,
  QuranMarker,
  QuranNavigation,
  RootMeaningExample,
  RootMeaningGroup,
  SahabeBookMatch,
  SahabeLibraryDossier,
  SahabeTafsirMatch,
  SiraEvent,
  Surah,
  SurahAyahWordMorph,
  SurahBookMention,
  SurahHadithBundle,
  SurahHadithItem,
  SurahLexiconBundle,
  SurahRareWord,
  SurahRootStat,
  TafsirEntry,
  TafsirSourceOption,
  WirdText
} from '../../../main/db/queries'
import { normalizeArabic } from '../../../main/db/arabicNormalize'
import { registerMobileLibraryClient } from './libraryClient'
import { createWebApiBase } from './webApiBridge'
import pkg from '../../../../package.json'

export interface NativeDbFileStatus {
  exists: boolean
  sizeMb: number
}

export interface NativeLibraryStatus {
  libraryDir: string
  freeSpaceMb?: number
  files: Record<string, NativeDbFileStatus>
}

export interface NativeOtaStatus {
  activeBuildId: string
  activeBundlePath: string
  isCustomBundle: boolean
}

export interface NativeOtaUpdateResult {
  updated: boolean
  alreadyLatest: boolean
  buildId: string
  version: string
}

interface KutuphanemDbNativePlugin {
  query<T = Record<string, unknown>>(options: {
    db: 'catalog' | 'quran' | 'tefsir' | 'hadis' | 'lugat' | 'zikir' | 'kitaplar'
    sql: string
    params?: (string | number | null)[]
  }): Promise<{ rows: T[]; missingDb?: boolean }>
  getLibraryStatus(): Promise<NativeLibraryStatus>
  importDatabaseFile(): Promise<{ imported: string[] }>
  downloadLibraryDb(options: { baseUrl: string; dbName: string }): Promise<{ downloaded: boolean; dbName: string; sizeMb: number }>
  addListener(
    eventName: 'dbDownloadProgress',
    listenerFunc: (info: { dbName: string; receivedMb: number; totalMb: number; percent: number }) => void
  ): Promise<{ remove: () => Promise<void> }>
  addListener(
    eventName: 'apkDownloadProgress',
    listenerFunc: (info: { percent: number; receivedMb: number; totalMb: number }) => void
  ): Promise<{ remove: () => Promise<void> }>
  getOtaStatus(): Promise<NativeOtaStatus>
  checkAndApplyOtaUpdate(options: {
    baseUrl: string
    currentBuildId?: string
    force?: boolean
    autoReload?: boolean
  }): Promise<NativeOtaUpdateResult>
  applyPendingOtaReload(): Promise<{ applied: boolean }>
  resetOtaUpdate(): Promise<{ reset: boolean }>
  saveImageToGallery(options: { filename: string; base64Data: string }): Promise<{ saved: boolean; path: string }>
  getNativeAppInfo(): Promise<{ versionCode: number; versionName: string }>
  downloadAndInstallApk(options: { apkUrl: string }): Promise<{ launched: boolean; needsPermission?: boolean; message?: string }>
  scheduleSunnetReminders?(options: {
    reminders: { id: number; hour: number; minute: number; title: string; body: string }[]
  }): Promise<{ scheduled: number }>
  sendTestSunnetReminder?(options: { title: string; body: string }): Promise<{ sent: boolean }>
}

export interface NativeApkUpdateInfo {
  hasUpdate: boolean
  latestVersion: string
  latestVersionCode: number
  installedVersionCode: number
  apkUrl: string
  canInAppInstall: boolean
}

export async function checkNativeApkUpdate(baseUrl?: string): Promise<NativeApkUpdateInfo | null> {
  if (!isAndroidNativeApp()) return null
  const url = `${(baseUrl || getOtaUpdateUrl()).replace(/\/+$/, '')}/version.json`
  try {
    const { CapacitorHttp } = await import('@capacitor/core')
    const resp = await CapacitorHttp.get({ url })
    if (resp.status < 200 || resp.status >= 300) return null
    const manifest = (typeof resp.data === 'string' ? JSON.parse(resp.data) : resp.data) as {
      version?: string
      nativeVersionCode?: number
      requiredNativeVersionCode?: number
      apkUrl?: string
    }
    const latestVersion = manifest.version || ''
    // If requiredNativeVersionCode is explicitly 0, never nag the user to re-download the 200 MB APK (use fast 3 MB OTA instead)
    if (manifest.requiredNativeVersionCode === 0) {
      return null
    }
    const latestVersionCode = Number(manifest.requiredNativeVersionCode ?? manifest.nativeVersionCode ?? 0)
    const apkUrl =
      manifest.apkUrl ||
      (latestVersion
        ? `https://github.com/mynode32/k-t-phane/releases/download/v${latestVersion}/Kutuphanem-Android.apk`
        : '')
    if (!latestVersionCode || !apkUrl) return null

    try {
      const info = await KutuphanemDb.getNativeAppInfo()
      const installed = Number(info?.versionCode || 0)
      return {
        hasUpdate: latestVersionCode > installed,
        latestVersion,
        latestVersionCode,
        installedVersionCode: installed,
        apkUrl,
        canInAppInstall: true
      }
    } catch {
      // Older APK (<= v0.2.5) without getNativeAppInfo — surface one-tap update so user upgrades once to get in-app installer!
      return {
        hasUpdate: true,
        latestVersion,
        latestVersionCode,
        installedVersionCode: 0,
        apkUrl,
        canInAppInstall: false
      }
    }
  } catch {
    return null
  }
}

export async function downloadAndInstallNativeApk(
  apkUrl: string,
  canInAppInstall: boolean,
  onProgress?: (info: { percent: number; receivedMb: number; totalMb: number }) => void
): Promise<{ launched: boolean; needsPermission?: boolean; message?: string }> {
  if (!canInAppInstall) {
    window.open(apkUrl, '_blank', 'noopener,noreferrer')
    return {
      launched: true,
      message: 'APK indirme başlatıldı. İndirme bitince bildirime dokunup "Güncelle"ye basın.'
    }
  }
  const listener = onProgress
    ? await KutuphanemDb.addListener('apkDownloadProgress', onProgress)
    : null
  try {
    return await KutuphanemDb.downloadAndInstallApk({ apkUrl })
  } finally {
    await listener?.remove().catch(() => undefined)
  }
}

export async function saveNativeShareImage(
  filename: string,
  dataUrl: string
): Promise<{ saved: boolean; path: string }> {
  return KutuphanemDb.saveImageToGallery({ filename, base64Data: dataUrl })
}

declare const __APP_BUILD_ID__: string | undefined

export function getBuiltinBuildId(): string {
  try {
    return typeof __APP_BUILD_ID__ === 'string' ? __APP_BUILD_ID__ : ''
  } catch {
    return ''
  }
}

const KutuphanemDb = registerPlugin<KutuphanemDbNativePlugin>('KutuphanemDb')
const OTA_URL_STORAGE_KEY = 'kutuphanem:ota-url'
const DEFAULT_OTA_URL =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_OTA_URL?.trim() ||
  'https://github.com/mynode32/k-t-phane/releases/download/ota-latest'

export function getOtaUpdateUrl(): string {
  try {
    const saved = localStorage.getItem(OTA_URL_STORAGE_KEY)?.trim()
    if (saved) return saved
  } catch {
    // ignore
  }
  return DEFAULT_OTA_URL
}

export function setOtaUpdateUrl(url: string): void {
  const clean = url.trim().replace(/\/+$/, '')
  try {
    if (clean) localStorage.setItem(OTA_URL_STORAGE_KEY, clean)
    else localStorage.removeItem(OTA_URL_STORAGE_KEY)
  } catch {
    // ignore
  }
}

export async function getNativeOtaStatus(): Promise<NativeOtaStatus | null> {
  if (!isAndroidNativeApp()) return null
  return KutuphanemDb.getOtaStatus()
}

export async function checkAndApplyNativeOtaUpdate(
  baseUrl?: string,
  force = false,
  autoReload = true
): Promise<NativeOtaUpdateResult | null> {
  if (!isAndroidNativeApp()) return null
  const target = (baseUrl ?? getOtaUpdateUrl()).trim().replace(/\/+$/, '')
  if (!target) return null
  return KutuphanemDb.checkAndApplyOtaUpdate({
    baseUrl: target,
    currentBuildId: getBuiltinBuildId(),
    force,
    autoReload
  })
}

export async function applyPendingNativeOtaReload(): Promise<void> {
  if (!isAndroidNativeApp()) return
  await KutuphanemDb.applyPendingOtaReload()
}

export async function resetNativeOtaUpdate(): Promise<void> {
  if (!isAndroidNativeApp()) return
  await KutuphanemDb.resetOtaUpdate()
}

export function isAndroidNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform()
  } catch {
    return false
  }
}

export async function getNativeLibraryStatus(): Promise<NativeLibraryStatus | null> {
  if (!isAndroidNativeApp()) return null
  return KutuphanemDb.getLibraryStatus()
}

export async function importNativeDatabaseFiles(): Promise<string[]> {
  if (!isAndroidNativeApp()) return []
  const res = await KutuphanemDb.importDatabaseFile()
  return res.imported ?? []
}

export async function downloadNativeLibraryDb(
  baseUrl: string,
  dbName: string,
  onProgress?: (info: { dbName: string; receivedMb: number; totalMb: number; percent: number }) => void
): Promise<{ downloaded: boolean; sizeMb: number }> {
  if (!isAndroidNativeApp()) return { downloaded: false, sizeMb: 0 }
  const cleanUrl = baseUrl.trim().replace(/\/+$/, '')
  let handle: { remove: () => Promise<void> } | null = null
  if (onProgress) {
    handle = await KutuphanemDb.addListener('dbDownloadProgress', onProgress)
  }
  try {
    const res = await KutuphanemDb.downloadLibraryDb({ baseUrl: cleanUrl, dbName })
    return { downloaded: Boolean(res.downloaded), sizeMb: res.sizeMb ?? 0 }
  } finally {
    if (handle) await handle.remove().catch(() => undefined)
  }
}

export const MOBILE_LUGAT_PACK_BASE_URL = 'https://github.com/mynode32/k-t-phane/releases/download/ota-latest'

export async function hasMobileComprehensiveDictionary(): Promise<boolean> {
  if (!isAndroidNativeApp()) return true
  try {
    const rows = await sqlAll<{ ok: number }>(
      'lugat',
      "SELECT 1 AS ok FROM sqlite_master WHERE type='table' AND name='arabic_dictionary' LIMIT 1"
    )
    return rows.length > 0
  } catch {
    return false
  }
}

export async function scheduleNativeSunnetReminders(
  reminders: { id: number; hour: number; minute: number; title: string; body: string }[]
): Promise<{ supported: boolean; scheduled: number }> {
  if (!isAndroidNativeApp() || typeof KutuphanemDb.scheduleSunnetReminders !== 'function') {
    return { supported: false, scheduled: 0 }
  }
  try {
    const res = await KutuphanemDb.scheduleSunnetReminders({ reminders })
    return { supported: true, scheduled: res.scheduled ?? reminders.length }
  } catch {
    return { supported: false, scheduled: 0 }
  }
}

export async function sendNativeTestSunnetReminder(title: string, body: string): Promise<boolean> {
  if (!isAndroidNativeApp() || typeof KutuphanemDb.sendTestSunnetReminder !== 'function') {
    return false
  }
  try {
    const res = await KutuphanemDb.sendTestSunnetReminder({ title, body })
    return Boolean(res.sent)
  } catch {
    return false
  }
}

async function sqlAll<T = Record<string, unknown>>(
  db: 'catalog' | 'quran' | 'tefsir' | 'hadis' | 'lugat' | 'zikir' | 'kitaplar',
  sql: string,
  params: (string | number | null)[] = []
): Promise<T[]> {
  const res = await KutuphanemDb.query<T>({ db, sql, params })
  return res.rows ?? []
}

function safeFtsQuery(raw: string): string {
  const norm = normalizeArabic(raw.trim()) || raw.trim()
  return norm
    .replace(/["'*()^:]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => `"${t}"`)
    .join(' ')
}

function createAndroidNativeApi(): KutuphanemApi {
  // Reuse all local phone storage logic (notes, bookmarks, hatim, zikir counters, progress, settings)
  const base = createWebApiBase()

  return {
    ...base,
    getAppVersion: async () => `${pkg.version}-android`,
    getDataDir: async () => {
      const st = await KutuphanemDb.getLibraryStatus()
      return st.libraryDir
    },
    isLibraryEmpty: async () => {
      const rows = await sqlAll<{ c: number }>('quran', 'SELECT COUNT(*) AS c FROM surahs')
      return !rows[0] || Number(rows[0].c) === 0
    },
    listSections: async () => [],

    // --- KUR'AN-I KERİM ---
    listSurahs: () =>
      sqlAll<Surah>(
        'quran',
        'SELECT number, name_ar, name_tr, ayah_count, revelation_place FROM surahs ORDER BY number'
      ),

    listQuranNavigation: async (): Promise<QuranNavigation> => {
      const firstMarkers = (column: 'page' | 'juz' | 'hizb_quarter'): Promise<QuranMarker[]> =>
        sqlAll<QuranMarker>(
          'quran',
          `SELECT ${column} AS number, surah, ayah
           FROM ayah_metadata m
           WHERE NOT EXISTS (
             SELECT 1 FROM ayah_metadata m2
             WHERE m2.${column} = m.${column}
               AND (m2.surah < m.surah OR (m2.surah = m.surah AND m2.ayah < m.ayah))
           )
           ORDER BY number`
        )
      const [pages, juzs, hizbs] = await Promise.all([
        firstMarkers('page'),
        firstMarkers('juz'),
        firstMarkers('hizb_quarter')
      ])
      return { pages, juzs, hizbs }
    },

    getAyahs: (surah) =>
      sqlAll<Ayah>(
        'quran',
        `SELECT a.surah, a.ayah, a.text_uthmani, a.text_simple,
                m.juz, m.hizb_quarter, m.page, m.ruku, m.sajda_type,
                me.text AS translation_tr
         FROM ayahs a
         LEFT JOIN ayah_metadata m ON m.surah = a.surah AND m.ayah = a.ayah
         LEFT JOIN meal_entries me ON me.source_id = 'diyanet' AND me.surah = a.surah AND me.ayah = a.ayah
         WHERE a.surah = ? ORDER BY a.ayah`,
        [surah]
      ),

    getAyahsByPage: (page): Promise<PageAyah[]> =>
      sqlAll<PageAyah>(
        'quran',
        `SELECT a.surah, a.ayah, a.text_uthmani, a.text_simple,
                m.juz, m.hizb_quarter, m.page, m.ruku, m.sajda_type,
                me.text AS translation_tr,
                s.name_ar AS surah_name_ar, s.name_tr AS surah_name_tr, s.revelation_place
         FROM ayahs a
         JOIN ayah_metadata m ON m.surah = a.surah AND m.ayah = a.ayah
         JOIN surahs s ON s.number = a.surah
         LEFT JOIN meal_entries me ON me.source_id = 'diyanet' AND me.surah = a.surah AND me.ayah = a.ayah
         WHERE m.page = ?
         ORDER BY a.surah, a.ayah`,
        [page]
      ),

    getMealsForAyah: async (surah, ayah) => {
      try {
        return await sqlAll<MealEntry>(
          'quran',
          `SELECT m.source_id, ms.title, ms.translator, ms.origin_url, ms.license_note, m.text,
                  r.ayah_from AS combined_from, r.ayah_to AS combined_to
           FROM meal_entries m
           JOIN meal_sources ms ON ms.id = m.source_id
           LEFT JOIN meal_combined_ranges r
             ON r.source_id = m.source_id AND r.surah = m.surah AND r.ayah = m.ayah
           WHERE m.surah = ? AND m.ayah = ?
           ORDER BY ms.ordering, ms.title`,
          [surah, ayah]
        )
      } catch {
        return sqlAll<MealEntry>(
          'quran',
          `SELECT m.source_id, ms.title, ms.translator, ms.origin_url, ms.license_note, m.text
           FROM meal_entries m
           JOIN meal_sources ms ON ms.id = m.source_id
           WHERE m.surah = ? AND m.ayah = ?
           ORDER BY ms.ordering, ms.title`,
          [surah, ayah]
        )
      }
    },

    listMealSources: () =>
      sqlAll<MealSourceOption>('quran', 'SELECT id, title, translator FROM meal_sources ORDER BY ordering, title'),

    getAsbabAlNuzul: (surah, ayah) =>
      sqlAll(
        'quran',
        'SELECT id, surah, ayah_from, ayah_to, source, text_ar, text_tr FROM asbab_al_nuzul WHERE surah = ? AND ayah_from <= ? AND ayah_to >= ?',
        [surah, ayah, ayah]
      ),

    listAllAsbabAlNuzul: (surah) =>
      surah
        ? sqlAll(
            'quran',
            'SELECT id, surah, ayah_from, ayah_to, source, text_ar, text_tr FROM asbab_al_nuzul WHERE surah = ? ORDER BY ayah_from',
            [surah]
          )
        : sqlAll(
            'quran',
            'SELECT id, surah, ayah_from, ayah_to, source, text_ar, text_tr FROM asbab_al_nuzul ORDER BY surah, ayah_from LIMIT 300'
          ),

    listQuranTopics: () =>
      sqlAll(
        'quran',
        `SELECT t.id, t.title_tr, t.title_ar, t.description_tr, t.icon, t.sort, COUNT(l.surah) AS link_count
         FROM quran_topics t LEFT JOIN quran_topic_links l ON l.topic_id = t.id
         GROUP BY t.id ORDER BY t.sort, t.title_tr`
      ),

    getAyahsForQuranTopic: (topicId) =>
      sqlAll(
        'quran',
        `SELECT l.topic_id, l.surah, l.ayah_from, l.ayah_to, l.note_tr, s.name_tr AS surah_name_tr, a.text_uthmani,
                (SELECT text FROM meal_entries m WHERE m.source_id = 'diyanet' AND m.surah = l.surah AND m.ayah = l.ayah_from LIMIT 1) AS text_tr
         FROM quran_topic_links l
         JOIN surahs s ON s.number = l.surah
         JOIN ayahs a ON a.surah = l.surah AND a.ayah = l.ayah_from
         WHERE l.topic_id = ?
         ORDER BY l.surah, l.ayah_from`,
        [topicId]
      ),

    searchAyahs: async (query) => {
      const fts = safeFtsQuery(query)
      if (!fts) return []
      try {
        const rows = await sqlAll<Ayah>(
          'quran',
          `SELECT a.surah, a.ayah, a.text_uthmani, a.text_simple,
                  m.juz, m.hizb_quarter, m.page, m.ruku, m.sajda_type,
                  me.text AS translation_tr
           FROM ayahs_fts f
           JOIN ayahs a ON a.surah = f.surah AND a.ayah = f.ayah
           LEFT JOIN ayah_metadata m ON m.surah = a.surah AND m.ayah = a.ayah
           LEFT JOIN meal_entries me ON me.source_id = 'diyanet' AND me.surah = a.surah AND me.ayah = a.ayah
           WHERE ayahs_fts MATCH ? LIMIT 40`,
          [fts]
        )
        if (rows.length > 0) return rows
      } catch {
        // fallback to meal search
      }
      return sqlAll<Ayah>(
        'quran',
        `SELECT DISTINCT a.surah, a.ayah, a.text_uthmani, a.text_simple,
                meta.juz, meta.hizb_quarter, meta.page, meta.ruku, meta.sajda_type,
                m.text AS translation_tr
         FROM meal_entries m
         JOIN ayahs a ON a.surah = m.surah AND a.ayah = m.ayah
         LEFT JOIN ayah_metadata meta ON meta.surah = a.surah AND meta.ayah = a.ayah
         WHERE m.text LIKE ? LIMIT 40`,
        [`%${query.trim()}%`]
      )
    },

    // --- TEFSİR ---
    listTafsirSources: () =>
      sqlAll<TafsirSourceOption>(
        'tefsir',
        `SELECT DISTINCT t.source_id AS id,
                COALESCE(s.title, t.source_id) AS title,
                s.author,
                s.language
         FROM tafsir_entries t
         LEFT JOIN catalog.sources s ON s.id = t.source_id
         ORDER BY CASE WHEN s.language = 'tr' THEN 0 ELSE 1 END, title`
      ),

    getTafsirsForAyah: (surah, ayah, sourceIds) => {
      if (sourceIds && sourceIds.length > 0) {
        const ph = sourceIds.map(() => '?').join(', ')
        return sqlAll<TafsirEntry>(
          'tefsir',
          `SELECT t.source_id, COALESCE(s.title, t.source_id) AS title, s.author, s.language, s.origin_url, s.license, t.surah, t.ayah_from, t.ayah_to, t.text
           FROM tafsir_entries t LEFT JOIN catalog.sources s ON s.id = t.source_id
           WHERE t.surah = ? AND t.ayah_from <= ? AND t.ayah_to >= ? AND t.source_id IN (${ph})
           ORDER BY CASE WHEN s.language = 'tr' THEN 0 ELSE 1 END, title`,
          [surah, ayah, ayah, ...sourceIds]
        )
      }
      return sqlAll<TafsirEntry>(
        'tefsir',
        `SELECT t.source_id, COALESCE(s.title, t.source_id) AS title, s.author, s.language, s.origin_url, s.license, t.surah, t.ayah_from, t.ayah_to, t.text
         FROM tafsir_entries t LEFT JOIN catalog.sources s ON s.id = t.source_id
         WHERE t.surah = ? AND t.ayah_from <= ? AND t.ayah_to >= ?
         ORDER BY CASE WHEN s.language = 'tr' THEN 0 ELSE 1 END, title`,
        [surah, ayah, ayah]
      )
    },

    getTafsirHeadingsForAyah: (surah, ayah, sourceIds) => {
      if (!sourceIds.length) return Promise.resolve([])
      const ph = sourceIds.map(() => '?').join(', ')
      return sqlAll<TafsirEntry>(
        'tefsir',
        `SELECT t.source_id, COALESCE(s.title, t.source_id) AS title, s.author, s.language, s.origin_url, s.license, t.surah, t.ayah_from, t.ayah_to, substr(t.text, 1, 240) AS text
         FROM tafsir_entries t LEFT JOIN catalog.sources s ON s.id = t.source_id
         WHERE t.surah = ? AND t.ayah_from <= ? AND t.ayah_to >= ? AND t.source_id IN (${ph})`,
        [surah, ayah, ayah, ...sourceIds]
      )
    },

    getAyahTafsirCounts: async (surah, ayah, allowedSourceIds) => {
      if (allowedSourceIds && allowedSourceIds.length === 0) {
        return { total: 0, trCount: 0, arCount: 0 }
      }
      const sourceFilter = allowedSourceIds
        ? `AND t.source_id IN (${allowedSourceIds.map(() => '?').join(', ')})`
        : ''
      const rows = await sqlAll<{ total: number; tr_count: number; ar_count: number }>(
        'tefsir',
        `SELECT COUNT(DISTINCT t.source_id) AS total,
                COUNT(DISTINCT CASE WHEN s.language = 'tr' THEN t.source_id END) AS tr_count,
                COUNT(DISTINCT CASE WHEN COALESCE(s.language, 'ar') != 'tr' THEN t.source_id END) AS ar_count
         FROM tafsir_entries t LEFT JOIN catalog.sources s ON s.id = t.source_id
         WHERE t.surah = ? AND t.ayah_from <= ? AND t.ayah_to >= ? ${sourceFilter}`,
        [surah, ayah, ayah, ...(allowedSourceIds ?? [])]
      )
      const r = rows[0]
      return {
        total: Number(r?.total ?? 0),
        trCount: Number(r?.tr_count ?? 0),
        arCount: Number(r?.ar_count ?? 0)
      }
    },

    getTafsirsForSurah: (surah, sourceId) => {
      if (!sourceId || !sourceId.trim()) return Promise.resolve([])
      return sqlAll<TafsirEntry>(
        'tefsir',
        `SELECT t.source_id, COALESCE(s.title, t.source_id) AS title, s.author, COALESCE(s.language, 'ar') AS language, s.origin_url, s.license, t.surah, t.ayah_from, t.ayah_to, t.text
         FROM tafsir_entries t LEFT JOIN catalog.sources s ON s.id = t.source_id
         WHERE t.surah = ? AND t.source_id = ?
         ORDER BY t.ayah_from ASC, t.ayah_to ASC`,
        [surah, sourceId]
      )
    },

    getTafsirsForSurahPage: async (surah, sourceId, options) => {
      if (!sourceId || !sourceId.trim()) {
        return { entries: [], totalCount: 0, hasMore: false, ayahRanges: [] }
      }
      const limit = Math.max(1, Math.min(300, Number(options?.limit ?? 25)))
      const offset = Math.max(0, Number(options?.offset ?? 0))
      const search = options?.search?.trim() ?? ''

      const ayahRanges = await sqlAll<{ ayah_from: number; ayah_to: number }>(
        'tefsir',
        `SELECT t.ayah_from, t.ayah_to FROM tafsir_entries t
         WHERE t.surah = ? AND t.source_id = ?
         ORDER BY t.ayah_from ASC, t.ayah_to ASC`,
        [surah, sourceId]
      )

      if (search) {
        // Match desktop behavior identically: Turkish locale case-folding + Arabic diacritic normalization + literal %/_
        const qTr = search.toLocaleLowerCase('tr-TR')
        const qAr = normalizeArabic(search).toLocaleLowerCase('tr-TR')
        const [allEntries, surahAyahs] = await Promise.all([
          sqlAll<TafsirEntry>(
            'tefsir',
            `SELECT t.source_id, COALESCE(s.title, t.source_id) AS title, s.author, COALESCE(s.language, 'ar') AS language, s.origin_url, s.license, t.surah, t.ayah_from, t.ayah_to, t.text
             FROM tafsir_entries t LEFT JOIN catalog.sources s ON s.id = t.source_id
             WHERE t.surah = ? AND t.source_id = ?
             ORDER BY t.ayah_from ASC, t.ayah_to ASC`,
            [surah, sourceId]
          ),
          sqlAll<{ ayah: number; text_uthmani: string; translation_tr?: string | null }>(
            'quran',
            `SELECT a.ayah, a.text_uthmani, me.text AS translation_tr
             FROM ayahs a
             LEFT JOIN meal_entries me ON me.source_id = 'diyanet' AND me.surah = a.surah AND me.ayah = a.ayah
             WHERE a.surah = ?`,
            [surah]
          ).catch(() => [])
        ])
        const ayahMap = new Map(surahAyahs.map((a) => [a.ayah, a]))
        const matched = allEntries.filter((entry) => {
          if (entry.text.toLocaleLowerCase('tr-TR').includes(qTr)) return true
          if (qAr && normalizeArabic(entry.text).toLocaleLowerCase('tr-TR').includes(qAr)) return true
          for (let n = entry.ayah_from; n <= entry.ayah_to; n++) {
            const ay = ayahMap.get(n)
            if (!ay) continue
            if (ay.translation_tr?.toLocaleLowerCase('tr-TR').includes(qTr)) return true
            if (qAr && normalizeArabic(ay.text_uthmani).toLocaleLowerCase('tr-TR').includes(qAr)) return true
          }
          return false
        })
        const totalCount = matched.length
        const entries = matched.slice(offset, offset + limit)
        return { entries, totalCount, hasMore: offset + entries.length < totalCount, ayahRanges }
      }

      const totalCount = ayahRanges.length
      const entries = await sqlAll<TafsirEntry>(
        'tefsir',
        `SELECT t.source_id, COALESCE(s.title, t.source_id) AS title, s.author, COALESCE(s.language, 'ar') AS language, s.origin_url, s.license, t.surah, t.ayah_from, t.ayah_to, t.text
         FROM tafsir_entries t LEFT JOIN catalog.sources s ON s.id = t.source_id
         WHERE t.surah = ? AND t.source_id = ?
         ORDER BY t.ayah_from ASC, t.ayah_to ASC
         LIMIT ? OFFSET ?`,
        [surah, sourceId, limit, offset]
      )
      return { entries, totalCount, hasMore: offset + entries.length < totalCount, ayahRanges }
    },

    searchTafsirs: async (query) => {
      const cleaned = query.trim()
      if (!cleaned) return []
      const fts = safeFtsQuery(cleaned)
      if (fts) {
        try {
          const rows = await sqlAll<{ source_id: string; source_title: string; surah: number; ayah: number; text: string }>(
            'tefsir',
            `SELECT f.source_id, COALESCE(s.title, f.source_id) AS source_title, f.surah, f.ayah_from AS ayah, substr(t.text, 1, 360) AS text
             FROM tafsir_entries_fts f
             JOIN tafsir_entries t ON t.source_id = f.source_id AND t.surah = f.surah AND t.ayah_from = f.ayah_from
             LEFT JOIN catalog.sources s ON s.id = f.source_id
             WHERE tafsir_entries_fts MATCH ? LIMIT 30`,
            [fts]
          )
          if (rows.length > 0) return rows
        } catch {
          // Lightweight mobile tefsir.db omits FTS5 table to stay compact — fall back to LIKE
        }
      }
      return sqlAll(
        'tefsir',
        `SELECT t.source_id, COALESCE(s.title, t.source_id) AS source_title, t.surah, t.ayah_from AS ayah, substr(t.text, 1, 360) AS text
         FROM tafsir_entries t
         LEFT JOIN catalog.sources s ON s.id = t.source_id
         WHERE t.text LIKE ? LIMIT 30`,
        [`%${cleaned}%`]
      )
    },

    // --- HADİS ---
    listHadithBooks: () =>
      sqlAll<HadithBook>(
        'hadis',
        'SELECT id, title, author, death_year_hijri, total_hadiths, source_url, source_name, edition_label, license_note FROM hadith_books ORDER BY rowid'
      ),

    getHadithSections: (bookId) =>
      sqlAll<HadithSection>(
        'hadis',
        'SELECT section_number, name, name_tr, hadith_first, hadith_last FROM hadith_sections WHERE book_id = ? ORDER BY section_number',
        [bookId]
      ),

    getHadiths: async (bookId, sectionNumber) => {
      const rows = await sqlAll<Omit<Hadith, 'grades'> & { grade_str?: string | null; grader_str?: string | null }>(
        'hadis',
        `SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr,
                h.translation_source, h.translation_kind, h.reference_book, h.reference_hadith,
                b.title AS book_title,
                COALESCE(hs.name_tr, hs.name) AS section_name,
                (SELECT g.grade FROM hadith_grades g WHERE g.book_id = h.book_id AND g.hadith_number = h.hadith_number LIMIT 1) AS grade_str,
                (SELECT g.grader FROM hadith_grades g WHERE g.book_id = h.book_id AND g.hadith_number = h.hadith_number LIMIT 1) AS grader_str
         FROM hadiths h
         LEFT JOIN hadith_books b ON b.id = h.book_id
         LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number
         WHERE h.book_id = ? AND h.section_number = ?
         ORDER BY h.hadith_number`,
        [bookId, sectionNumber]
      )
      return rows.map((r) => ({
        ...r,
        grades: r.grade_str
          ? ([{ grader: r.grader_str || 'Tahkik', grade: r.grade_str, source_url: null }] as HadithGrade[])
          : []
      }))
    },

    getHadithsPage: async (bookId, sectionNumber, page): Promise<HadithPage> => {
      const pageSize = 25
      const offset = Math.max(0, (page - 1) * pageSize)
      const countRows = await sqlAll<{ c: number }>(
        'hadis',
        'SELECT COUNT(*) AS c FROM hadiths WHERE book_id = ? AND section_number = ?',
        [bookId, sectionNumber]
      )
      const total = Number(countRows[0]?.c ?? 0)
      const rows = await sqlAll<Omit<Hadith, 'grades'> & { grade_str?: string | null; grader_str?: string | null }>(
        'hadis',
        `SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr,
                h.translation_source, h.translation_kind, h.reference_book, h.reference_hadith,
                b.title AS book_title,
                COALESCE(hs.name_tr, hs.name) AS section_name,
                (SELECT g.grade FROM hadith_grades g WHERE g.book_id = h.book_id AND g.hadith_number = h.hadith_number LIMIT 1) AS grade_str,
                (SELECT g.grader FROM hadith_grades g WHERE g.book_id = h.book_id AND g.hadith_number = h.hadith_number LIMIT 1) AS grader_str
         FROM hadiths h
         LEFT JOIN hadith_books b ON b.id = h.book_id
         LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number
         WHERE h.book_id = ? AND h.section_number = ?
         ORDER BY h.hadith_number LIMIT ? OFFSET ?`,
        [bookId, sectionNumber, pageSize, offset]
      )
      const items: Hadith[] = rows.map((r) => ({
        ...r,
        grades: r.grade_str
          ? [{ grader: r.grader_str || 'Tahkik', grade: r.grade_str, source_url: null }]
          : []
      }))
      return { items, total, page, pageSize }
    },

    getHadithByNumber: async (bookId, hadithNumber) => {
      const rows = await sqlAll<Omit<Hadith, 'grades'>>(
        'hadis',
        `SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr,
                h.translation_source, h.translation_kind, h.reference_book, h.reference_hadith,
                b.title AS book_title,
                COALESCE(hs.name_tr, hs.name) AS section_name
         FROM hadiths h
         LEFT JOIN hadith_books b ON b.id = h.book_id
         LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number
         WHERE h.book_id = ? AND h.hadith_number = ? LIMIT 1`,
        [bookId, hadithNumber]
      )
      if (!rows[0]) return null
      const grades = await sqlAll<HadithGrade>(
        'hadis',
        'SELECT grader, grade, source_url FROM hadith_grades WHERE book_id = ? AND hadith_number = ?',
        [bookId, hadithNumber]
      )
      return { ...rows[0], grades }
    },

    searchHadiths: async (query, bookId) => {
      const q = query.trim()
      if (!q) return []
      const hasArabic = /[\u0600-\u06FF]/.test(q)
      const fts = safeFtsQuery(q)
      const mapWithEmptyGrades = (rows: Omit<Hadith, 'grades'>[]): Hadith[] =>
        rows.map((r) => ({ ...r, grades: [] }))

      if (fts) {
        const table = hasArabic ? 'hadiths_fts' : 'hadiths_tr_fts'
        const sql = bookId
          ? `SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr, h.translation_source, h.translation_kind, h.reference_book, h.reference_hadith, b.title AS book_title, COALESCE(hs.name_tr, hs.name) AS section_name FROM ${table} f JOIN hadiths h ON h.book_id = f.book_id AND h.hadith_number = f.hadith_number LEFT JOIN hadith_books b ON b.id = h.book_id LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number WHERE ${table} MATCH ? AND h.book_id = ? LIMIT 40`
          : `SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr, h.translation_source, h.translation_kind, h.reference_book, h.reference_hadith, b.title AS book_title, COALESCE(hs.name_tr, hs.name) AS section_name FROM ${table} f JOIN hadiths h ON h.book_id = f.book_id AND h.hadith_number = f.hadith_number LEFT JOIN hadith_books b ON b.id = h.book_id LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number WHERE ${table} MATCH ? LIMIT 40`
        try {
          const rows = await sqlAll<Omit<Hadith, 'grades'>>('hadis', sql, bookId ? [fts, bookId] : [fts])
          if (rows.length > 0) return mapWithEmptyGrades(rows)
        } catch {
          // fallback below
        }
      }
      const fallbackRows = await sqlAll<Omit<Hadith, 'grades'>>(
        'hadis',
        bookId
          ? 'SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr, h.translation_source, h.translation_kind, h.reference_book, h.reference_hadith, b.title AS book_title, COALESCE(hs.name_tr, hs.name) AS section_name FROM hadiths h LEFT JOIN hadith_books b ON b.id = h.book_id LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number WHERE h.book_id = ? AND (h.text_tr LIKE ? OR h.text_ar LIKE ?) LIMIT 40'
          : 'SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr, h.translation_source, h.translation_kind, h.reference_book, h.reference_hadith, b.title AS book_title, COALESCE(hs.name_tr, hs.name) AS section_name FROM hadiths h LEFT JOIN hadith_books b ON b.id = h.book_id LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number WHERE h.text_tr LIKE ? OR h.text_ar LIKE ? LIMIT 40',
        bookId ? [bookId, `%${q}%`, `%${q}%`] : [`%${q}%`, `%${q}%`]
      )
      return mapWithEmptyGrades(fallbackRows)
    },

    searchHadithsPage: async (query, bookId, page) => {
      const all = await createAndroidNativeApi().searchHadiths(query, bookId)
      const pageSize = 25
      const start = Math.max(0, (page - 1) * pageSize)
      return { items: all.slice(start, start + pageSize), total: all.length, page, pageSize }
    },

    listHadithTopics: () =>
      sqlAll(
        'hadis',
        `SELECT t.id, t.title_tr, t.title_ar, t.description_tr, t.icon, t.sort, COUNT(l.hadith_number) AS hadith_count
         FROM hadith_topics t LEFT JOIN hadith_topic_links l ON l.topic_id = t.id
         GROUP BY t.id ORDER BY t.sort`
      ),

    getHadithsForTopic: async (topicId) => {
      const rows = await sqlAll<Omit<Hadith, 'grades'>>(
        'hadis',
        `SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr,
                h.translation_source, h.translation_kind, h.reference_book, h.reference_hadith,
                b.title AS book_title, COALESCE(hs.name_tr, hs.name) AS section_name
         FROM hadith_topic_links l
         JOIN hadiths h ON h.book_id = l.book_id AND h.hadith_number = l.hadith_number
         LEFT JOIN hadith_books b ON b.id = h.book_id
         LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number
         WHERE l.topic_id = ? ORDER BY l.importance DESC`,
        [topicId]
      )
      return rows.map((r) => ({ ...r, grades: [] }))
    },

    listNawawiForty: () => sqlAll('hadis', 'SELECT * FROM nawawi_forty ORDER BY hadith_no'),
    getNawawiHadith: async (no) => {
      const rows = await sqlAll('hadis', 'SELECT * FROM nawawi_forty WHERE hadith_no = ? LIMIT 1', [no])
      return (rows[0] as unknown as Awaited<ReturnType<KutuphanemApi['getNawawiHadith']>>) ?? null
    },
    getDailyHadith: async () => {
      const dayIdx = Math.floor(Date.now() / 86400000) % 42
      const rows = await sqlAll<Omit<Hadith, 'grades'>>(
        'hadis',
        `SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr,
                h.translation_source, h.translation_kind, h.reference_book, h.reference_hadith,
                b.title AS book_title, COALESCE(hs.name_tr, hs.name) AS section_name
         FROM hadiths h
         LEFT JOIN hadith_books b ON b.id = h.book_id
         LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number
         WHERE h.text_tr IS NOT NULL AND length(h.text_tr) > 40 LIMIT 1 OFFSET ?`,
        [dayIdx]
      )
      return rows[0] ? { ...rows[0], grades: [] } : null
    },
    listHadithNarrators: () => sqlAll('hadis', 'SELECT * FROM hadith_narrators ORDER BY narrations_count DESC'),
    getHadithNarrator: async (id) => {
      const rows = await sqlAll('hadis', 'SELECT * FROM hadith_narrators WHERE id = ? LIMIT 1', [id])
      return (rows[0] as unknown as Awaited<ReturnType<KutuphanemApi['getHadithNarrator']>>) ?? null
    },
    getHadithsForAyah: (surah, ayah) =>
      sqlAll(
        'hadis',
        `SELECT l.id, l.surah, l.ayah, l.book_id, l.hadith_number, l.relationship_type, l.note_tr,
                b.title AS book_title, h.text_tr AS hadith_text_tr
         FROM ayah_hadith_links l
         LEFT JOIN hadith_books b ON b.id = l.book_id
         LEFT JOIN hadiths h ON h.book_id = l.book_id AND h.hadith_number = l.hadith_number
         WHERE l.surah = ? AND l.ayah = ?`,
        [surah, ayah]
      ),
    getAyahsForHadith: (bookId, hadithNumber) =>
      sqlAll(
        'hadis',
        `SELECT l.id, l.surah, l.ayah, l.book_id, l.hadith_number, l.relationship_type, l.note_tr,
                b.title AS book_title, h.text_tr AS hadith_text_tr
         FROM ayah_hadith_links l
         LEFT JOIN hadith_books b ON b.id = l.book_id
         LEFT JOIN hadiths h ON h.book_id = l.book_id AND h.hadith_number = l.hadith_number
         WHERE l.book_id = ? AND l.hadith_number = ?`,
        [bookId, hadithNumber]
      ),
    listAllAyahHadithLinks: () =>
      sqlAll(
        'hadis',
        `SELECT l.id, l.surah, l.ayah, l.book_id, l.hadith_number, l.relationship_type, l.note_tr,
                b.title AS book_title, h.text_tr AS hadith_text_tr
         FROM ayah_hadith_links l
         LEFT JOIN hadith_books b ON b.id = l.book_id
         LEFT JOIN hadiths h ON h.book_id = l.book_id AND h.hadith_number = l.hadith_number
         LIMIT 200`
      ),
    listRiyadusSalihin: (chapterNo) =>
      chapterNo
        ? sqlAll('hadis', 'SELECT * FROM riyadus_salihin WHERE chapter_no = ? ORDER BY hadith_no', [chapterNo])
        : sqlAll('hadis', 'SELECT * FROM riyadus_salihin ORDER BY chapter_no, hadith_no LIMIT 300'),
    getHadithCrossReferences: async (bookId, hadithNumber) => {
      const rows = await sqlAll<{ cluster_id: string; title_tr: string; is_muttafaq_alayh: number }>(
        'hadis',
        `SELECT cluster_id, title_tr, is_muttafaq_alayh FROM hadith_takhrij
         WHERE book_id = ? AND hadith_number = ? LIMIT 1`,
        [bookId, hadithNumber]
      )
      const takhrijRow = rows[0]
      if (!takhrijRow) return null
      const matches = await sqlAll<
        NonNullable<Awaited<ReturnType<KutuphanemApi['getHadithCrossReferences']>>>['matches'][number]
      >(
        'hadis',
        `SELECT t.book_id, t.hadith_number, b.title AS book_title, t.notes_tr, h.text_tr
         FROM hadith_takhrij t
         JOIN hadith_books b ON b.id = t.book_id
         LEFT JOIN hadiths h ON h.book_id = t.book_id AND h.hadith_number = t.hadith_number
         WHERE t.cluster_id = ?
         ORDER BY t.book_id, t.hadith_number`,
        [takhrijRow.cluster_id]
      )
      return {
        cluster_id: takhrijRow.cluster_id,
        title_tr: takhrijRow.title_tr,
        is_muttafaq_alayh: Boolean(takhrijRow.is_muttafaq_alayh),
        matches
      }
    },

    // --- LÜGAT & KLASİK SÖZLÜKLER ---
    getWordInfo: async (surah, ayah, wordPosition) => {
      const [segments, glossRows, trRows] = await Promise.all([
        sqlAll(
          'lugat',
          'SELECT segment_position, text_ar, pos, root, lemma, features FROM word_morphology WHERE surah = ? AND ayah = ? AND word_position = ? ORDER BY segment_position',
          [surah, ayah, wordPosition]
        ),
        sqlAll<{ text_ar: string; gloss_en: string; transliteration: string }>(
          'lugat',
          'SELECT text_ar, gloss_en, transliteration FROM word_glosses WHERE surah = ? AND ayah = ? AND word_position = ? LIMIT 1',
          [surah, ayah, wordPosition]
        ),
        sqlAll<{ meaning_tr: string }>(
          'lugat',
          'SELECT meaning_tr FROM word_translations_tr WHERE surah = ? AND ayah = ? AND word_position = ? LIMIT 1',
          [surah, ayah, wordPosition]
        )
      ])
      const rootSeg = segments.find((s) => Boolean((s as { root?: string }).root)) as { root?: string } | undefined
      return {
        surah,
        ayah,
        word_position: wordPosition,
        text_ar: glossRows[0]?.text_ar ?? '',
        gloss_en: glossRows[0]?.gloss_en ?? null,
        transliteration: glossRows[0]?.transliteration ?? null,
        meaning_tr: trRows[0]?.meaning_tr ?? null,
        root: rootSeg?.root ?? null,
        segments: segments as unknown as Awaited<ReturnType<KutuphanemApi['getWordInfo']>>['segments']
      }
    },

    searchByRoot: (root) =>
      sqlAll(
        'lugat',
        `SELECT DISTINCT m.surah, m.ayah, m.word_position, COALESCE(g.text_ar, m.text_ar) AS text_ar, g.gloss_en, t.meaning_tr
         FROM word_morphology m
         LEFT JOIN word_glosses g ON g.surah = m.surah AND g.ayah = m.ayah AND g.word_position = m.word_position
         LEFT JOIN word_translations_tr t ON t.surah = m.surah AND t.ayah = m.ayah AND t.word_position = m.word_position
         WHERE m.root = ? ORDER BY m.surah, m.ayah LIMIT 120`,
        [root.trim()]
      ),

    getRootSemanticDetails: async (root) => {
      const cleanRoot = root.trim()
      const occ = await sqlAll<{
        surah: number
        ayah: number
        text_ar: string
        gloss_en: string | null
        meaning_tr: string | null
      }>(
        'lugat',
        `SELECT DISTINCT m.surah, m.ayah, COALESCE(g.text_ar, m.text_ar) AS text_ar, g.gloss_en, t.meaning_tr
         FROM word_morphology m
         LEFT JOIN word_glosses g ON g.surah = m.surah AND g.ayah = m.ayah AND g.word_position = m.word_position
         LEFT JOIN word_translations_tr t ON t.surah = m.surah AND t.ayah = m.ayah AND t.word_position = m.word_position
         WHERE m.root = ? ORDER BY m.surah, m.ayah`,
        [cleanRoot]
      )
      const muf = await sqlAll<{
        word_ar: string
        title_tr: string
        definition_tr: string
        quran_examples: string | null
      }>(
        'lugat',
        'SELECT word_ar, title_tr, definition_tr, quran_examples FROM mufredat_entries WHERE root = ? LIMIT 1',
        [cleanRoot]
      )

      const map = new Map<string, { count: number; examples: RootMeaningExample[] }>()
      for (const row of occ) {
        const rawMeaning = (row.meaning_tr || row.gloss_en || 'Diğer').trim()
        const entry = map.get(rawMeaning) ?? { count: 0, examples: [] }
        entry.count++
        if (entry.examples.length < 3) {
          entry.examples.push({ surah: row.surah, ayah: row.ayah, text_ar: row.text_ar })
        }
        map.set(rawMeaning, entry)
      }
      const meanings: RootMeaningGroup[] = Array.from(map.entries())
        .map(([meaning_tr, data]) => ({ meaning_tr, count: data.count, examples: data.examples }))
        .sort((a, b) => b.count - a.count)

      return {
        root: cleanRoot,
        total_occurrences: occ.length,
        meanings,
        mufredat: muf[0] ?? null
      }
    },

    searchDictionary: async (query) => {
      const raw = query.trim()
      if (!raw) return []

      const isAr = /[\u0600-\u06FF]/.test(raw)
      const TEVAKKU_LABEL = 'Tevakku'

      const dedupVocalizedKey = (wordAr: string): string =>
        wordAr
          .trim()
          .replace(/[\u064B\u064C\u064D\u0652]/g, '')
          .replace(/\u064E(?=[اآأإى])/g, '')
          .replace(/\u064F(?=و)/g, '')
          .replace(/\u0650(?=ي)/g, '')
          .replace(/\u0640/g, '')

      const mergeList = (a?: string | null, b?: string | null): string => {
        const res: string[] = []
        const seenLow = new Set<string>()
        for (const src of [a, b]) {
          if (!src) continue
          for (const p of src.split(' · ')) {
            const c = p.trim()
            if (!c) continue
            const l = c.toLocaleLowerCase('tr-TR')
            if (!seenLow.has(l)) {
              seenLow.add(l)
              res.push(c)
            }
          }
        }
        return res.join(' · ')
      }

      const mergeRows = (rows: MobileArDictRow[]): MobileArDictRow[] => {
        const byKey = new Map<string, MobileArDictRow>()
        for (const r of rows) {
          const k = dedupVocalizedKey(r.word_ar)
          const existing = byKey.get(k)
          if (!existing) {
            byKey.set(k, { ...r })
            continue
          }
          const prim = mergeList(existing.meanings_primary, r.meanings_primary)
          const pSet = new Set(prim.split(' · ').map((s) => s.toLocaleLowerCase('tr-TR')))
          const sec = mergeList(existing.meanings_secondary, r.meanings_secondary)
            .split(' · ')
            .filter((s) => s && !pSet.has(s.toLocaleLowerCase('tr-TR')))
            .join(' · ')
          existing.meanings_primary = prim
          existing.meanings_secondary = sec || null
          if (!existing.morphology_note && r.morphology_note) existing.morphology_note = r.morphology_note
          if (!existing.example_ar && r.example_ar) {
            existing.example_ar = r.example_ar
            existing.example_tr = r.example_tr
          }
        }
        return Array.from(byKey.values())
      }

      const normTevakku = (s: string): string =>
        s
          .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
          .replace(/[‎‏؜]/g, '')
          .replace(/[إأآٱ]/g, 'ا')
          .replace(/ى/g, 'ي')
          .replace(/ؤ/g, 'و')
          .replace(/ئ/g, 'ي')
          .replace(/^[^\u0600-\u06FF]+|[^\u0600-\u06FF]+$/g, '')
          .trim()

      const expandKeys = (keys: string[]): string[] => {
        const set = new Set<string>()
        for (const k0 of keys) {
          const k = normTevakku(k0)
          if (!k) continue
          set.add(k)
          if (k.endsWith('ه') && k.length >= 2) set.add(`${k.slice(0, -1)}ة`)
          if (k.endsWith('ة') && k.length >= 2) set.add(`${k.slice(0, -1)}ه`)
        }
        return Array.from(set)
      }

      const buildStems = (baseKey: string): string[] => {
        const cands = new Set<string>([baseKey])
        const prefixes = ['وال', 'فال', 'بال', 'كال', 'ولل', 'فلل', 'لل', 'ال', 'وي', 'في', 'وت', 'فت', 'و', 'ف', 'ب', 'ل', 'ك', 'س']
        const verbPrefixes = ['ي', 'ت', 'ن', 'ا']
        const suffixes = ['هم', 'هما', 'هن', 'كم', 'نا', 'ها', 'ه', 'ني', 'ي', 'ك', 'ون', 'ين', 'ات', 'ان', 'تان', 'تين', 'وا', 'تم', 'تن', 'ت', 'ة', 'ا']
        for (const b of Array.from(cands)) {
          for (const p of prefixes) {
            if (b.startsWith(p) && b.length - p.length >= 2) cands.add(b.slice(p.length))
          }
        }
        for (const b of Array.from(cands)) {
          for (const s of suffixes) {
            if (b.endsWith(s) && b.length - s.length >= 2) cands.add(b.slice(0, -s.length))
          }
        }
        for (const b of Array.from(cands)) {
          for (const vp of verbPrefixes) {
            if (b.startsWith(vp) && b.length - vp.length >= 3) cands.add(b.slice(vp.length))
          }
        }
        cands.delete(baseKey)
        return Array.from(cands)
      }

      interface MobileArDictRow {
        word_ar: string
        meanings_primary: string
        meanings_secondary: string | null
        morphology_note: string | null
        example_ar: string | null
        example_tr: string | null
      }

      const mapRow = (r: MobileArDictRow): DictionaryMatch => {
        const m: DictionaryMatch = {
          headword_ar: r.word_ar,
          meaning_tr: r.meanings_primary,
          source: TEVAKKU_LABEL
        }
        if (r.meanings_secondary) m.meanings_secondary = r.meanings_secondary
        if (r.morphology_note) m.morphology_note = r.morphology_note
        if (r.example_ar) m.example_ar = r.example_ar
        if (r.example_tr) m.example_tr = r.example_tr
        return m
      }

      if (isAr) {
        const searchSingleArabicToken = async (tok: string): Promise<DictionaryMatch[]> => {
          const key = normTevakku(tok)
          if (!key) return []
          const out: DictionaryMatch[] = []
          const seen = new Set<string>()
          const push = (item: DictionaryMatch): void => {
            const id = `${normTevakku(item.headword_ar)}::${item.meaning_tr.trim().toLowerCase()}`
            if (!seen.has(id)) {
              seen.add(id)
              out.push(item)
            }
          }

          // 1. Comprehensive arabic_dictionary (173K entries — Tevakku only when matched)
          const directKeys = expandKeys([key])
          if (directKeys.length > 0) {
            try {
              const ph = directKeys.map(() => '?').join(', ')
              const rows = mergeRows(
                await sqlAll<MobileArDictRow>(
                  'lugat',
                  `SELECT word_ar, meanings_primary, meanings_secondary, morphology_note, example_ar, example_tr
                   FROM arabic_dictionary WHERE word_norm IN (${ph}) LIMIT 16`,
                  directKeys
                )
              )
              const cleanRawTok = tok.replace(/^[^\u0600-\u06FF]+|[^\u0600-\u06FF]+$/g, '').trim()
              const exactVoc = rows.filter((r) => r.word_ar.trim() === cleanRawTok)
              const otherVoc = rows.filter((r) => r.word_ar.trim() !== cleanRawTok)
              for (const r of [...exactVoc, ...otherVoc]) push(mapRow(r))
            } catch {
              // arabic_dictionary table may not exist on older OTA-only devices before DB pack refresh
            }
          }

          if (out.length > 0) return out.slice(0, 16)

          // 2. Plural morphology note lookup in Tevakku
          if (key.length >= 3) {
            try {
              const morphRows = mergeRows(
                await sqlAll<MobileArDictRow>(
                  'lugat',
                  `SELECT word_ar, meanings_primary, meanings_secondary, morphology_note, example_ar, example_tr
                   FROM arabic_dictionary WHERE morphology_norm LIKE ? LIMIT 8`,
                  [`%${key}%`]
                )
              )
              for (const r of morphRows) push(mapRow(r))
            } catch {
              // ignore
            }
          }
          if (out.length > 0) return out.slice(0, 12)

          // 3. Stem-stripped lookup in Tevakku (والكتاب -> كتاب, بالمسجد -> مسجد, يكتبون -> كتب)
          const stems = expandKeys(buildStems(key)).slice(0, 20)
          if (stems.length > 0) {
            try {
              const ph = stems.map(() => '?').join(', ')
              const stemRows = mergeRows(
                await sqlAll<MobileArDictRow>(
                  'lugat',
                  `SELECT word_ar, meanings_primary, meanings_secondary, morphology_note, example_ar, example_tr
                   FROM arabic_dictionary WHERE word_norm IN (${ph}) LIMIT 14`,
                  stems
                )
              )
              for (const r of stemRows) push(mapRow(r))
            } catch {
              // ignore
            }
          }
          if (out.length > 0) return out.slice(0, 14)

          // 4. Fallback to legacy dictionary_entries & Quran ONLY when Tevakku had no hit
          const charPattern = `%${key.split('').join('%')}%`
          const dictRows = await sqlAll<DictionaryMatch>(
            'lugat',
            'SELECT headword_ar, meaning_tr, source FROM dictionary_entries WHERE headword_ar = ? OR headword_ar LIKE ? LIMIT 10',
            [tok, charPattern]
          )
          for (const d of dictRows) {
            if (normTevakku(d.headword_ar) === key) push(d)
          }

          const qtrRows = await sqlAll<{ text_ar: string; meaning_tr: string }>(
            'lugat',
            'SELECT text_ar, meaning_tr FROM word_translations_tr WHERE (text_ar = ? OR text_ar LIKE ?) AND meaning_tr IS NOT NULL LIMIT 16',
            [tok, charPattern]
          )
          for (const qr of qtrRows) {
            if (normTevakku(qr.text_ar) === key) {
              push({ headword_ar: qr.text_ar, meaning_tr: qr.meaning_tr, source: "Kur'an (Açık Kuran)" })
            }
          }

          // 5. Prefix fallback
          if (out.length === 0 && key.length >= 2) {
            try {
              const prefRows = mergeRows(
                await sqlAll<MobileArDictRow>(
                  'lugat',
                  `SELECT word_ar, meanings_primary, meanings_secondary, morphology_note, example_ar, example_tr
                   FROM arabic_dictionary WHERE word_norm LIKE ? LIMIT 12`,
                  [`${key}%`]
                )
              )
              for (const r of prefRows) push(mapRow(r))
            } catch {
              // ignore
            }
            if (out.length === 0) {
              for (const d of dictRows) push(d)
              for (const qr of qtrRows.slice(0, 6)) {
                push({ headword_ar: qr.text_ar, meaning_tr: qr.meaning_tr, source: "Kur'an (Açık Kuran)" })
              }
            }
          }

          return out.slice(0, 16)
        }

        const tokens = raw
          .split(/\s+/)
          .map((w) => w.replace(/^[^\u0600-\u06FF]+|[^\u0600-\u06FF]+$/g, '').trim())
          .filter((w) => /[\u0621-\u064A\u0671]/.test(w))

        if (tokens.length <= 1) {
          return searchSingleArabicToken(raw)
        }

        const phraseMatches: DictionaryMatch[] = []
        const seenTok = new Set<string>()
        for (const t of tokens.slice(0, 20)) {
          const nk = normTevakku(t)
          if (!nk || seenTok.has(nk)) continue
          seenTok.add(nk)
          const res = await searchSingleArabicToken(t)
          if (res[0]) {
            const top = res[0]
            const item: DictionaryMatch = {
              headword_ar: top.headword_ar === t ? t : `${t} (${top.headword_ar})`,
              meaning_tr: top.meaning_tr,
              source: top.source
            }
            if (top.meanings_secondary) item.meanings_secondary = top.meanings_secondary
            if (top.morphology_note) item.morphology_note = top.morphology_note
            phraseMatches.push(item)
          }
        }
        return phraseMatches
      }

      // Turkish -> Arabic search
      const trResults: DictionaryMatch[] = []
      const trLow = raw.toLocaleLowerCase('tr-TR')
      const safeFts = raw
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((t) => `"${t}"*`)
        .join(' AND ')

      if (safeFts) {
        try {
          const ftsRows = mergeRows(
            await sqlAll<MobileArDictRow>(
              'lugat',
              `SELECT d.word_ar, d.meanings_primary, d.meanings_secondary, d.morphology_note, d.example_ar, d.example_tr
               FROM arabic_dictionary_fts f
               JOIN arabic_dictionary d ON d.id = f.rowid
               WHERE arabic_dictionary_fts MATCH ?
               ORDER BY CASE
                 WHEN lower(d.meanings_primary) = ? THEN 0
                 WHEN lower(d.meanings_primary) LIKE ? THEN 1
                 ELSE 2
               END
               LIMIT 30`,
              [safeFts, trLow, `%${trLow}%`]
            )
          )
          for (const r of ftsRows) trResults.push(mapRow(r))
        } catch {
          // ignore if table not present yet
        }
      }

      if (trResults.length > 0) return trResults

      const q = `%${raw}%`
      const legacy = await sqlAll<DictionaryMatch>(
        'lugat',
        'SELECT headword_ar, meaning_tr, source FROM dictionary_entries WHERE headword_ar LIKE ? OR meaning_tr LIKE ? LIMIT 25',
        [q, q]
      )
      return legacy.slice(0, 30)
    },

    listMufredatEntries: () => sqlAll<MufredatEntry>('lugat', 'SELECT * FROM mufredat_entries ORDER BY title_tr'),
    searchMufredat: (query) => {
      const q = `%${query.trim()}%`
      return sqlAll<MufredatEntry>(
        'lugat',
        'SELECT * FROM mufredat_entries WHERE root LIKE ? OR word_ar LIKE ? OR title_tr LIKE ? OR definition_tr LIKE ? LIMIT 30',
        [q, q, q, q]
      )
    },

    searchClassicalLexicon: async (query, limit = 24) => {
      const fts = safeFtsQuery(query)
      if (fts) {
        try {
          const rows = await sqlAll<ClassicalLexiconMatch>(
            'kitaplar',
            `SELECT bs.book_id, b.title AS book_title, bs.id AS section_id, bs.title, substr(bs.text, 1, 520) AS snippet
             FROM book_sections_fts f
             JOIN book_sections bs ON bs.id = f.section_id
             JOIN books b ON b.id = bs.book_id
             WHERE bs.book_id IN ('mufredat-ragib-isfahani', 'mukhtar-al-sihah-razi')
               AND book_sections_fts MATCH ? LIMIT ?`,
            [fts, limit]
          )
          if (rows.length > 0) return rows
        } catch {
          // fallback below
        }
      }
      const like = `%${query.trim()}%`
      return sqlAll<ClassicalLexiconMatch>(
        'kitaplar',
        `SELECT bs.book_id, b.title AS book_title, bs.id AS section_id, bs.title, substr(bs.text, 1, 520) AS snippet
         FROM book_sections bs JOIN books b ON b.id = bs.book_id
         WHERE bs.book_id IN ('mufredat-ragib-isfahani', 'mukhtar-al-sihah-razi')
           AND (bs.title LIKE ? OR bs.text LIKE ?) LIMIT ?`,
        [like, like, limit]
      )
    },

    translateArabicText: async (text) => {
      const words = text
        .trim()
        .split(/\s+/)
        .map((w) => w.replace(/[،.؛:!؟()«»""]/g, '').trim())
        .filter((w) => /[\u0600-\u06FF]/.test(w))
        .slice(0, 18)

      const breakdown: { word_ar: string; meaning_tr: string; source: string }[] = []
      const mufredatNotes: { word_ar: string; root: string; title_tr: string; definition_tr: string }[] = []
      const seenMuf = new Set<string>()

      for (const word of words) {
        const norm = normalizeArabic(word)
        const candidates = [word, norm]
        if (norm.startsWith('ال') && norm.length > 3) candidates.push(norm.slice(2))
        if (norm.startsWith('و') && norm.length > 3) candidates.push(norm.slice(1))

        let found: DictionaryMatch | null = null
        const tevakkuNorm = word
          .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
          .replace(/[إأآٱ]/g, 'ا')
          .replace(/ى/g, 'ي')
          .replace(/ؤ/g, 'و')
          .replace(/ئ/g, 'ي')
          .trim()
        const arCands = [tevakkuNorm]
        if (tevakkuNorm.startsWith('وال') && tevakkuNorm.length > 4) arCands.push(tevakkuNorm.slice(3))
        if (tevakkuNorm.startsWith('بال') && tevakkuNorm.length > 4) arCands.push(tevakkuNorm.slice(3))
        if (tevakkuNorm.startsWith('ال') && tevakkuNorm.length > 3) arCands.push(tevakkuNorm.slice(2))
        if (tevakkuNorm.startsWith('و') && tevakkuNorm.length > 3) arCands.push(tevakkuNorm.slice(1))

        try {
          const ph = arCands.map(() => '?').join(', ')
          const rich = await sqlAll<{ word_ar: string; meanings_primary: string }>(
            'lugat',
            `SELECT word_ar, meanings_primary FROM arabic_dictionary WHERE word_norm IN (${ph}) LIMIT 1`,
            arCands
          )
          if (rich[0]) {
            found = {
              headword_ar: rich[0].word_ar,
              meaning_tr: rich[0].meanings_primary,
              source: 'Kapsamlı Arapça–Türkçe Sözlük (Tevakku)'
            }
          }
        } catch {
          // ignore if arabic_dictionary not present
        }

        if (!found) {
          for (const cand of candidates) {
            if (!cand) continue
            const dict = await sqlAll<DictionaryMatch>(
              'lugat',
              'SELECT headword_ar, meaning_tr, source FROM dictionary_entries WHERE headword_ar = ? OR headword_ar LIKE ? LIMIT 1',
              [cand, `${cand}%`]
            )
            if (dict[0]) {
              found = dict[0]
              break
            }
            const qtr = await sqlAll<{ text_ar: string; meaning_tr: string }>(
              'lugat',
              'SELECT text_ar, meaning_tr FROM word_translations_tr WHERE text_ar = ? OR text_ar LIKE ? LIMIT 1',
              [cand, `%${cand}%`]
            )
            if (qtr[0]) {
              found = { headword_ar: qtr[0].text_ar, meaning_tr: qtr[0].meaning_tr, source: "Kur'an Lügati" }
              break
            }
          }
        }

        if (found) {
          breakdown.push({ word_ar: word, meaning_tr: found.meaning_tr, source: found.source })
        }

        const muf = await sqlAll<{ word_ar: string; root: string; title_tr: string; definition_tr: string }>(
          'lugat',
          'SELECT word_ar, root, title_tr, definition_tr FROM mufredat_entries WHERE word_ar LIKE ? OR root = ? LIMIT 1',
          [`%${norm}%`, norm]
        )
        if (muf[0] && !seenMuf.has(muf[0].root)) {
          seenMuf.add(muf[0].root)
          mufredatNotes.push(muf[0])
        }
      }

      const summary =
        breakdown.length > 0
          ? breakdown.map((b) => b.meaning_tr.split(/[;,]/)[0].trim()).join(' · ')
          : 'Çevrimdışı sözlükte tam eşleşme bulunamadı.'

      return {
        original_ar: text,
        translation_tr: summary,
        word_by_word: breakdown,
        mufredat_notes: mufredatNotes,
        source: breakdown[0]?.source ?? 'Yerel Android Lügat'
      }
    },

    // --- ZİKİR ---
    listWirdTexts: () => sqlAll<WirdText>('zikir', 'SELECT * FROM wird_texts ORDER BY collection, ordering'),
    listWirdsByCollection: (collection) =>
      sqlAll<WirdText>('zikir', 'SELECT * FROM wird_texts WHERE collection = ? ORDER BY ordering', [collection]),
    getWirdForDay: (dayOfWeek) =>
      sqlAll<WirdText>(
        'zikir',
        'SELECT * FROM wird_texts WHERE day_of_week = ? OR day_of_week IS NULL ORDER BY ordering',
        [dayOfWeek]
      ),

    // --- KİTAPLAR, HANEFÎ FIKHI & SİYER ---
    listBooks: () => sqlAll<Book>('kitaplar', 'SELECT id, title, author FROM books ORDER BY title'),
    listBooksWithMeta: () =>
      sqlAll<Book>(
        'kitaplar',
        `SELECT b.id, b.title, b.author,
                (SELECT tg.name FROM catalog.source_tags st
                 JOIN catalog.tags tg ON tg.id = st.tag_id
                 WHERE st.source_id = b.source_id AND tg.group_name = 'tur'
                 LIMIT 1) AS category,
                (SELECT s.language FROM catalog.sources s WHERE s.id = b.source_id LIMIT 1) AS language,
                (SELECT tg.name FROM catalog.source_tags st
                 JOIN catalog.tags tg ON tg.id = st.tag_id
                 WHERE st.source_id = b.source_id AND tg.group_name = 'mezhep'
                 LIMIT 1) AS mezhep
         FROM books b ORDER BY b.title`
      ),
    getBookSections: (bookId) =>
      sqlAll<BookSection>(
        'kitaplar',
        'SELECT id, book_id, parent_id, sort, title, text FROM book_sections WHERE book_id = ? ORDER BY sort, id',
        [bookId]
      ),
    listTopics: () => sqlAll('kitaplar', 'SELECT id, title FROM topics ORDER BY title'),
    getTopicComparison: () => Promise.resolve([]),
    listSiraEvents: () => sqlAll<SiraEvent>('kitaplar', 'SELECT id, name, year_hijri, place FROM sira_events ORDER BY rowid'),
    getSiraEventSections: (eventId) =>
      sqlAll<BookSection>(
        'kitaplar',
        `SELECT bs.id, bs.book_id, bs.parent_id, bs.sort, bs.title, bs.text
         FROM sira_links l JOIN book_sections bs ON bs.id = l.book_section_id
         WHERE l.event_id = ? ORDER BY bs.book_id, bs.sort`,
        [eventId]
      ),

    // --- SÛRENİ BUL (DERİN SÛRE ÇALIŞMA MERKEZİ · %100 ÇEVRİMDIŞI ANDROID) ---
    getSurahHadiths: async (surah: number): Promise<SurahHadithBundle> => {
      const sRows = await sqlAll<{ number: number; name_ar: string; name_tr: string }>(
        'quran',
        'SELECT number, name_ar, name_tr FROM surahs WHERE number = ?',
        [surah]
      )
      const surahRow = sRows[0]
      if (!surahRow) {
        return { surah, authentic: [], weak: [], total_raw: 0, deduplicated_count: 0 }
      }

      const normAr = normalizeArabic(
        surahRow.name_ar
          .replace(/\u0671/g, 'ا')
          .replace(/[\u06D6-\u06ED]/g, '')
      )
        .replace(/^سوره\s+/, '')
        .trim()
      const trClean = surahRow.name_tr.trim()
      const trAscii = trClean.replace(/[âÂ]/g, 'a').replace(/[îÎ]/g, 'i').replace(/[ûÛ]/g, 'u').replace(/['’`]/g, '')

      const surahArabicAliases: Record<number, string[]> = {
        1: ['فاتحه الكتاب', 'ام القران', 'ام الكتاب', 'السبع المثاني'],
        67: ['تبارك الذي بيده الملك'],
        109: ['قل يا ايها الكافرون'],
        112: ['قل هو الله احد'],
        113: ['قل اعوذ برب الفلق'],
        114: ['قل اعوذ برب الناس']
      }
      const arPhrases = new Set<string>()
      if (normAr.length >= 2) {
        arPhrases.add(`"سوره ${normAr}"`)
        if (normAr.startsWith('ال') && normAr.length >= 5) {
          arPhrases.add(`"سوره ${normAr.slice(2)}"`)
        }
      }
      for (const alias of surahArabicAliases[surah] ?? []) {
        arPhrases.add(`"${alias}"`)
      }
      const arFtsQuery = Array.from(arPhrases).join(' OR ')

      type RawH = {
        book_id: string
        book_title: string | null
        hadith_number: number
        section_name: string | null
        text_ar: string
        text_tr: string | null
        translation_source: string | null
        ayah_ref: number | null
        relationship_type: string | null
        note_tr: string | null
      }

      const [linked, arRows, trRows] = await Promise.all([
        sqlAll<RawH>(
          'hadis',
          `SELECT l.book_id, b.title AS book_title, l.hadith_number,
                  COALESCE(hs.name_tr, hs.name) AS section_name,
                  h.text_ar, h.text_tr, h.translation_source,
                  l.ayah AS ayah_ref, l.relationship_type, l.note_tr
           FROM ayah_hadith_links l
           JOIN hadiths h ON h.book_id = l.book_id AND h.hadith_number = l.hadith_number
           LEFT JOIN hadith_books b ON b.id = l.book_id
           LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number
           WHERE l.surah = ? ORDER BY l.ayah, l.book_id`,
          [surah]
        ).catch(() => []),
        arFtsQuery
          ? sqlAll<RawH>(
              'hadis',
              `SELECT h.book_id, b.title AS book_title, h.hadith_number,
                      COALESCE(hs.name_tr, hs.name) AS section_name,
                      h.text_ar, h.text_tr, h.translation_source,
                      NULL AS ayah_ref, NULL AS relationship_type, NULL AS note_tr
               FROM hadiths_fts f
               JOIN hadiths h ON h.book_id = f.book_id AND h.hadith_number = f.hadith_number
               LEFT JOIN hadith_books b ON b.id = h.book_id
               LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number
               WHERE f.text_normalized MATCH ? LIMIT 100`,
              [arFtsQuery]
            ).catch(() => [])
          : Promise.resolve([]),
        trClean.length >= 2
          ? sqlAll<RawH>(
              'hadis',
              `SELECT h.book_id, b.title AS book_title, h.hadith_number,
                      COALESCE(hs.name_tr, hs.name) AS section_name,
                      h.text_ar, h.text_tr, h.translation_source,
                      NULL AS ayah_ref, NULL AS relationship_type, NULL AS note_tr
               FROM hadiths h
               LEFT JOIN hadith_books b ON b.id = h.book_id
               LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number
               WHERE h.text_tr LIKE ? OR h.text_tr LIKE ? OR h.text_tr LIKE ? OR h.text_tr LIKE ? LIMIT 80`,
              [`%${trClean} sure%`, `%${trClean} sûre%`, `%${trAscii} sure%`, `%${trAscii} sûre%`]
            ).catch(() => [])
          : Promise.resolve([])
      ])

      const byKey = new Map<string, RawH>()
      for (const r of [...linked, ...arRows, ...trRows]) {
        const key = `${r.book_id}:${r.hadith_number}`
        const ex = byKey.get(key)
        if (!ex) byKey.set(key, r)
        else if (r.ayah_ref !== null && ex.ayah_ref === null) byKey.set(key, { ...ex, ayah_ref: r.ayah_ref, relationship_type: r.relationship_type, note_tr: r.note_tr })
      }

      const rawList = Array.from(byKey.values())
      if (rawList.length === 0) {
        return { surah, authentic: [], weak: [], total_raw: 0, deduplicated_count: 0 }
      }

      const authority: Record<string, number> = {
        bukhari: 100, muslim: 95, tirmidhi: 80, abudawud: 78, nasai: 76,
        ibnmajah: 72, malik: 70, 'musnad-ahmad': 65, 'sunan-al-darimi': 60,
        'riyad-al-salihin': 55, 'mishkat-al-masabih': 50
      }

      const makeSh = (txt: string): Set<string> => {
        const w = normalizeArabic(txt).split(/\s+/).filter((x) => x.length >= 2)
        const s = new Set<string>()
        if (w.length < 4) { if (w.length >= 2) s.add(w.join(' ')); return s }
        for (let i = 0; i <= w.length - 4; i++) s.add(w.slice(i, i + 4).join(' '))
        return s
      }

      const gradesMap = new Map<string, string[]>()
      const gradePromises = rawList.map(async (r) => {
        const gs = await sqlAll<{ grade: string }>(
          'hadis',
          'SELECT grade FROM hadith_grades WHERE book_id = ? AND hadith_number = ?',
          [r.book_id, r.hadith_number]
        ).catch(() => [])
        gradesMap.set(`${r.book_id}:${r.hadith_number}`, gs.map((g) => g.grade))
      })
      await Promise.all(gradePromises)

      const enriched = rawList.map((r) => {
        const gs = gradesMap.get(`${r.book_id}:${r.hadith_number}`) ?? []
        const joined = gs.join(' | ').toLowerCase()
        const tier: SurahHadithItem['tier'] =
          r.book_id === 'bukhari' || r.book_id === 'muslim'
            ? 'sahih'
            : /daif|weak|mawdu|munkar|batil|zayıf/.test(joined)
              ? 'daif'
              : /sahih|agreed upon/.test(joined)
                ? 'sahih'
                : /hasan|good/.test(joined)
                  ? 'hasan'
                  : 'ungraded'
        const gradeLabel =
          r.book_id === 'bukhari' || r.book_id === 'muslim'
            ? gs[0] || 'Sahîh (Sahîhayn)'
            : gs[0] || (tier === 'daif' ? 'Zayıf' : tier === 'sahih' ? 'Sahîh' : tier === 'hasan' ? 'Hasen' : 'Sıhhat kaydı yok')
        const score = (authority[r.book_id] ?? 30) + (r.ayah_ref !== null ? 25 : 0) + (r.text_tr ? 10 : 0) + (tier === 'sahih' ? 20 : tier === 'hasan' ? 10 : 0)
        return { ...r, tier, grade_label: gradeLabel, score, shingles: makeSh(r.text_ar) }
      })
      enriched.sort((a, b) => b.score - a.score)

      const kept: (SurahHadithItem & { shingles: Set<string> })[] = []
      let deduplicatedCount = 0
      for (const item of enriched) {
        let dup: (typeof kept)[number] | null = null
        for (const ex of kept) {
          if (item.shingles.size >= 4 && ex.shingles.size >= 4) {
            let ov = 0
            const sm = item.shingles.size <= ex.shingles.size ? item.shingles : ex.shingles
            const lg = sm === item.shingles ? ex.shingles : item.shingles
            for (const sh of sm) if (lg.has(sh)) ov++
            if (ov / sm.size >= 0.52) { dup = ex; break }
          }
        }
        if (dup) {
          deduplicatedCount++
          const ref = `${item.book_title || item.book_id} #${item.hadith_number}`
          if (!dup.also_in.includes(ref)) dup.also_in.push(ref)
          if (!dup.text_tr && item.text_tr) { dup.text_tr = item.text_tr; dup.translation_source = item.translation_source }
        } else {
          kept.push({
            book_id: item.book_id,
            book_title: item.book_title || item.book_id,
            hadith_number: item.hadith_number,
            section_name: item.section_name,
            text_ar: item.text_ar,
            text_tr: item.text_tr,
            translation_source: item.translation_source,
            tier: item.tier,
            grade_label: item.grade_label,
            ayah_ref: item.ayah_ref,
            relationship_type: item.relationship_type,
            note_tr: item.note_tr,
            also_in: [],
            shingles: item.shingles
          })
        }
      }
      const strip = ({ shingles: _s, ...rest }: (typeof kept)[number]): SurahHadithItem => rest
      return {
        surah,
        authentic: kept.filter((k) => k.tier === 'sahih' || k.tier === 'hasan').map(strip),
        weak: kept.filter((k) => k.tier === 'daif' || k.tier === 'ungraded').map(strip),
        total_raw: rawList.length,
        deduplicated_count: deduplicatedCount
      }
    },

    getSurahLexiconAndGrammar: async (surah: number): Promise<SurahLexiconBundle> => {
      const [morphRows, trRows, freqRows, mufRows] = await Promise.all([
        sqlAll<{
          ayah: number
          word_position: number
          segment_position: number
          text_ar: string
          pos: string | null
          root: string | null
          lemma: string | null
          features: string | null
        }>(
          'lugat',
          `SELECT ayah, word_position, segment_position, text_ar, pos, root, lemma, features
           FROM word_morphology WHERE surah = ? ORDER BY ayah, word_position, segment_position`,
          [surah]
        ),
        sqlAll<{ ayah: number; word_position: number; text_ar: string; meaning_tr: string | null }>(
          'lugat',
          'SELECT ayah, word_position, text_ar, meaning_tr FROM word_translations_tr WHERE surah = ? ORDER BY ayah, word_position',
          [surah]
        ),
        sqlAll<{ root: string; cnt: number }>(
          'lugat',
          'SELECT root, COUNT(*) AS cnt FROM word_morphology WHERE root IS NOT NULL GROUP BY root'
        ).catch(() => []),
        sqlAll<{ root: string; definition_tr: string }>('lugat', 'SELECT root, definition_tr FROM mufredat_entries').catch(() => [])
      ])

      const rootFreqs = new Map(freqRows.map((r) => [r.root, Number(r.cnt)]))
      const mufMap = new Map(mufRows.filter((m) => m.root).map((m) => [m.root.replace(/\s+/g, ''), m.definition_tr]))
      const trMap = new Map(trRows.map((r) => [`${r.ayah}:${r.word_position}`, r]))

      const wordMap = new Map<string, SurahAyahWordMorph>()
      for (const seg of morphRows) {
        const key = `${seg.ayah}:${seg.word_position}`
        const tr = trMap.get(key)
        const ex = wordMap.get(key)
        if (!ex) {
          wordMap.set(key, {
            ayah: seg.ayah,
            position: seg.word_position,
            text_ar: tr?.text_ar || seg.text_ar,
            meaning_tr: tr?.meaning_tr ?? null,
            root: seg.root,
            lemma: seg.lemma,
            pos: seg.pos,
            features: seg.features
          })
        } else if (!ex.root && seg.root) {
          ex.root = seg.root
          ex.lemma = seg.lemma
          ex.pos = seg.pos
          ex.features = seg.features
        }
      }

      const ayahWords = Array.from(wordMap.values()).sort((a, b) => a.ayah - b.ayah || a.position - b.position)
      const groups = new Map<string, { root: string; surah_freq: number; quran_freq: number; words: Set<string>; ayahs: Set<number>; first: SurahAyahWordMorph }>()
      for (const w of ayahWords) {
        if (!w.root?.trim()) continue
        const r = w.root.trim()
        let g = groups.get(r)
        if (!g) {
          g = { root: r, surah_freq: 0, quran_freq: rootFreqs.get(r) ?? 1, words: new Set(), ayahs: new Set(), first: w }
          groups.set(r, g)
        }
        g.surah_freq++
        g.words.add(w.text_ar)
        g.ayahs.add(w.ayah)
      }

      const rareWords: SurahRareWord[] = Array.from(groups.values())
        .filter((g) => g.quran_freq <= 12)
        .sort((a, b) => a.quran_freq - b.quran_freq || a.first.ayah - b.first.ayah)
        .slice(0, 60)
        .map((g) => ({
          word_ar: g.first.text_ar,
          root: g.root,
          lemma: g.first.lemma,
          meaning_tr: g.first.meaning_tr,
          pos: g.first.pos,
          features: g.first.features,
          quran_freq: g.quran_freq,
          surah_freq: g.surah_freq,
          ayahs: Array.from(g.ayahs).sort((x, y) => x - y),
          mufredat_tr: mufMap.get(g.root.replace(/\s+/g, '')) ?? null
        }))

      const topRoots: SurahRootStat[] = Array.from(groups.values())
        .sort((a, b) => b.surah_freq - a.surah_freq || a.quran_freq - b.quran_freq)
        .slice(0, 20)
        .map((g) => ({
          root: g.root,
          surah_freq: g.surah_freq,
          quran_freq: g.quran_freq,
          sample_words: Array.from(g.words).slice(0, 4),
          ayahs: Array.from(g.ayahs).sort((x, y) => x - y)
        }))

      return { surah, rare_words: rareWords, top_roots: topRoots, ayah_words: ayahWords }
    },

    getSurahBookMentions: async (surah: number): Promise<SurahBookMention[]> => {
      const sRows = await sqlAll<{ number: number; name_ar: string; name_tr: string }>(
        'quran',
        'SELECT number, name_ar, name_tr FROM surahs WHERE number = ?',
        [surah]
      )
      const surahRow = sRows[0]
      if (!surahRow) return []

      const normAr = normalizeArabic(surahRow.name_ar).replace(/^سوره\s+/, '').trim()
      const categorize = (bookId: string): string => {
        if (bookId.includes('adhkar')) return 'Evrâd & Dua'
        if (bookId.includes('mufredat') || bookId.includes('sihah') || bookId.includes('mukhtar')) return 'Lügat & Sözlük'
        if (/quduri|nur-al-idah|multaqa|ikhtiyar|hidaya|mabsut|binaya|jami-al-saghir/.test(bookId)) return 'Hanefî Fıkhı'
        if (/sira|sirat|fusul|shamail/.test(bookId)) return 'Siyer & Şemâil'
        if (/mecelle|usul|manar/.test(bookId)) return 'Fıkıh Usûlü'
        return 'Klasik Eserler'
      }

      const [bookRows, wirdRows] = await Promise.all([
        normAr.length >= 3
          ? sqlAll<{ section_id: number; book_id: string; book_title: string; author: string | null; title: string; snippet: string }>(
              'kitaplar',
              `SELECT bs.id AS section_id, bs.book_id, b.title AS book_title, b.author,
                      bs.title, substr(bs.text, 1, 360) AS snippet
               FROM book_sections_fts f
               JOIN book_sections bs ON bs.id = f.rowid
               JOIN books b ON b.id = bs.book_id
               WHERE f.text_normalized MATCH ? LIMIT 48`,
              [safeFtsQuery(normAr)]
            ).catch(() => [])
          : Promise.resolve([]),
        sqlAll<{ id: string; title: string; collection: string | null; text_ar: string; meaning_tr: string | null; virtue_tr: string | null }>(
          'zikir',
          'SELECT id, title, collection, text_ar, meaning_tr, virtue_tr FROM wird_texts WHERE title LIKE ? OR meaning_tr LIKE ? OR virtue_tr LIKE ? LIMIT 12',
          [`%${surahRow.name_tr}%`, `%${surahRow.name_tr}%`, `%${surahRow.name_tr}%`]
        ).catch(() => [])
      ])

      const out: SurahBookMention[] = bookRows.map((r) => ({
        source_kind: 'book',
        book_id: r.book_id,
        section_id: r.section_id,
        book_title: r.book_title,
        author: r.author,
        category: categorize(r.book_id),
        title: r.title || '(Başlıksız bölüm)',
        snippet: r.snippet.trim()
      }))
      for (const w of wirdRows) {
        out.push({
          source_kind: 'zikir',
          book_id: w.id,
          section_id: 0,
          book_title: w.collection === 'dalail-khayrat' ? "Delâilü'l-Hayrât" : w.collection === 'hisnul-muslim' ? "Hısnü'l-Müslim" : 'Zikir & Evrâd',
          author: null,
          category: 'Evrâd & Dua',
          title: w.title,
          snippet: (w.virtue_tr || w.meaning_tr || w.text_ar).slice(0, 320)
        })
      }
      return out
    },

    // --- GENEL ARAMA ---
    globalSearch: async (query, limit = 15) => {
      const q = query.trim()
      if (!q) {
        return {
          ayahs: [],
          tafsirs: [],
          hadiths: [],
          bookSections: [],
          personalBooks: [],
          totals: { ayahs: 0, tafsirs: 0, hadiths: 0, bookSections: 0, personalBooks: 0 }
        }
      }
      const like = `%${q}%`
      const [ayahs, rawHadiths, bookSections] = await Promise.all([
        sqlAll<Ayah>(
          'quran',
          `SELECT DISTINCT a.surah, a.ayah, a.text_uthmani, a.text_simple, m.text AS translation_tr
           FROM meal_entries m JOIN ayahs a ON a.surah = m.surah AND a.ayah = m.ayah
           WHERE m.text LIKE ? LIMIT ?`,
          [like, limit]
        ),
        sqlAll<Omit<Hadith, 'grades'>>(
          'hadis',
          `SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr,
                  b.title AS book_title, COALESCE(hs.name_tr, hs.name) AS section_name
           FROM hadiths h
           LEFT JOIN hadith_books b ON b.id = h.book_id
           LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number
           WHERE h.text_tr LIKE ? OR h.text_ar LIKE ? LIMIT ?`,
          [like, like, limit]
        ),
        sqlAll<BookSection>(
          'kitaplar',
          `SELECT bs.id, bs.book_id, bs.parent_id, bs.sort, bs.title, substr(bs.text, 1, 320) AS text
           FROM book_sections bs
           WHERE bs.title LIKE ? OR bs.text LIKE ? LIMIT ?`,
          [like, like, limit]
        )
      ])
      const hadiths: Hadith[] = rawHadiths.map((h) => ({ ...h, grades: [] }))
      return {
        ayahs,
        tafsirs: [],
        hadiths,
        bookSections,
        personalBooks: [],
        totals: {
          ayahs: ayahs.length,
          tafsirs: 0,
          hadiths: hadiths.length,
          bookSections: bookSections.length,
          personalBooks: 0
        }
      }
    },

    getSahabeLibraryDossier: async (termsTr, termsAr): Promise<SahabeLibraryDossier> => {
      const cleanTr = termsTr.map((t) => t.trim()).filter((t) => t.length >= 3).slice(0, 3)
      const cleanAr = termsAr.map((t) => t.trim()).filter((t) => t.length >= 3).slice(0, 2)
      const likeTerm = cleanTr[0] ? `%${cleanTr[0]}%` : ''
      const likeAr = cleanAr[0] ? `%${cleanAr[0]}%` : likeTerm

      const [rawHadiths, bookRows, tafsirRows, asbabRows] = await Promise.all([
        likeTerm
          ? sqlAll<Omit<Hadith, 'grades'>>(
              'hadis',
              `SELECT h.book_id, h.hadith_number, h.section_number, h.text_ar, h.text_tr,
                      b.title AS book_title, COALESCE(hs.name_tr, hs.name) AS section_name
               FROM hadiths h
               LEFT JOIN hadith_books b ON b.id = h.book_id
               LEFT JOIN hadith_sections hs ON hs.book_id = h.book_id AND hs.section_number = h.section_number
               WHERE h.text_tr LIKE ? OR h.text_ar LIKE ?
               ORDER BY CASE WHEN h.text_tr IS NOT NULL AND length(h.text_tr) > 25 THEN 0 ELSE 1 END, h.hadith_number
               LIMIT 20`,
              [likeTerm, likeAr]
            ).catch(() => [])
          : Promise.resolve([]),
        likeAr
          ? sqlAll<SahabeBookMatch>(
              'kitaplar',
              `SELECT bs.id AS section_id, bs.book_id, b.title AS book_title, b.author,
                      bs.title AS section_title, substr(bs.text, 1, 360) AS snippet
               FROM book_sections bs
               JOIN books b ON b.id = bs.book_id
               WHERE bs.title LIKE ? OR bs.text LIKE ?
               ORDER BY CASE WHEN bs.book_id IN ('sirat-ibn-hisham', 'fusul-ibn-kathir', 'sirat-ibn-ishaq') THEN 0 ELSE 1 END, bs.id
               LIMIT 16`,
              [likeAr, likeAr]
            ).catch(() => [])
          : Promise.resolve([]),
        likeTerm
          ? sqlAll<SahabeTafsirMatch>(
              'tefsir',
              `SELECT t.source_id, COALESCE(s.title, t.source_id) AS source_title,
                      t.surah, t.ayah_from AS ayah, substr(t.text, 1, 340) AS snippet
               FROM tafsir_entries t
               LEFT JOIN catalog.sources s ON s.id = t.source_id
               WHERE t.text LIKE ?
               ORDER BY t.surah, t.ayah_from
               LIMIT 12`,
              [likeTerm]
            ).catch(() => [])
          : Promise.resolve([]),
        likeTerm
          ? sqlAll<import('../../../main/db/queries').AsbabAlNuzulEntry>(
              'quran',
              `SELECT id, surah, ayah_from, ayah_to, source, text_ar, text_tr
               FROM asbab_al_nuzul
               WHERE text_tr LIKE ? OR text_ar LIKE ?
               ORDER BY surah, ayah_from
               LIMIT 10`,
              [likeTerm, likeAr]
            ).catch(() => [])
          : Promise.resolve([])
      ])

      const hadiths: Hadith[] = rawHadiths.map((h) => ({ ...h, grades: [] }))
      return {
        hadiths,
        hadithTotal: hadiths.length,
        bookSections: bookRows,
        bookTotal: bookRows.length,
        tafsirs: tafsirRows,
        tafsirTotal: tafsirRows.length,
        asbab: asbabRows
      }
    }
  }
}

export function installAndroidNativeBridgeIfNeeded(): boolean {
  if (!isAndroidNativeApp()) return false
  if (typeof window === 'undefined') return false
  const nativeApi = createAndroidNativeApi()
  ;(window as unknown as { api: KutuphanemApi }).api = nativeApi
  registerMobileLibraryClient(nativeApi)
  return true
}
