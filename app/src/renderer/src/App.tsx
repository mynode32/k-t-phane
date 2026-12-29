import { useEffect, useRef, useState } from 'react'
import { NavIcon } from './components/Sidebar'
import { QuranReader } from './components/QuranReader'
import { TafsirScreen } from './components/TafsirScreen'
import type { TafsirGoTo } from './components/TafsirCompare'
import { HadithReader, type HadithGoTo } from './components/HadithReader'
import { ZikirReader } from './components/ZikirReader'
import { BookReader, type BookGoTo } from './components/BookReader'
import { HanefiFikih } from './components/HanefiFikih'
import { AiAssistant } from './components/AiAssistant'
import { PersonalLibrary } from './components/PersonalLibrary'
import { GlobalSearch } from './components/GlobalSearch'
import { RootSearch } from './components/RootSearch'
import { WordDictionary } from './components/WordDictionary'
import { Favorites } from './components/Favorites'
import { EmptyLibraryNotice } from './components/EmptyLibraryNotice'
import { Home } from './components/Home'
import { SurahStudyCenter } from './components/SurahStudyCenter'
import { MecelleBooklet } from './components/MecelleBooklet'
import { Settings } from './components/Settings'
import { FeedbackModal } from './components/FeedbackModal'
import { SahabeReader } from './components/SahabeReader'
import { WhatsNewModal } from './components/WhatsNewModal'
import { UpdateModal, type UpdateModalState } from './components/UpdateModal'
import { UserGateModal } from './components/UserGateModal'
import { SelectionToolbar } from './components/SelectionToolbar'
import { markWhatsNewSeen, shouldShowWhatsNew } from './data/releaseNotes'
import {
  getStoredUserProfile,
  recordUserSessionHeartbeat,
  type KutuphanemUserProfile
} from './utils/userRegistry'
import pkg from '../../../package.json'
import { useArabicZoom } from './useArabicZoom'
import { THEME_CATALOG, useTheme } from './useTheme'
import { detectPlatform } from './platform/libraryClient'
import {
  applyPendingNativeOtaReload,
  checkAndApplyNativeOtaUpdate,
  checkNativeApkUpdate,
  downloadAndInstallNativeApk,
  isAndroidNativeApp,
  type NativeApkUpdateInfo
} from './platform/capacitorSqliteBridge'
import { setWifiSyncUrl } from './utils/syncBundle'
import { getApiBaseUrl } from './platform/webApiBridge'
import type { ArabicPhraseTranslation } from '../../main/db/queries'
import {
  computeSunnetReminderSchedules,
  getSunnetTodayKey,
  loadSunnetReminderSettings
} from './data/sunnetZikirCatalog'
import { scheduleNativeSunnetReminders } from './platform/capacitorSqliteBridge'

type TopNavId = 'home' | 'quran_group' | 'ilimler_group' | 'favoriler' | 'ayarlar'

interface SubTabItem {
  id: string
  label: string
  icon: string
}

const QURAN_SUBTABS: SubTabItem[] = [
  { id: 'quran', label: "Kur'an-ı Kerim", icon: 'book-open' },
  { id: 'tefsir', label: 'Tefsir', icon: 'layers' },
  { id: 'sure_calis', label: 'Sûreni Bul', icon: 'compass' }
]

const ILIMLER_SUBTABS: SubTabItem[] = [
  { id: 'hadis', label: 'Hadis', icon: 'book' },
  { id: 'sahabe', label: 'Sahabe', icon: 'users' },
  { id: 'hanefi_fikih', label: 'Hanefî Fıkhı', icon: 'scale' },
  { id: 'mecelle', label: 'Mecelle', icon: 'scroll' },
  { id: 'lugat', label: 'Lügat & Kök', icon: 'search' },
  { id: 'zikir', label: 'Sünnet & Zikir', icon: 'heart' }
]

const QURAN_GROUP_IDS = new Set(QURAN_SUBTABS.map((t) => t.id))
const ILIMLER_GROUP_IDS = new Set([...ILIMLER_SUBTABS.map((t) => t.id), 'siyer', 'usul', 'klasikler', 'zikir'])

const TOP_NAV_ITEMS: { id: TopNavId; label: string; icon: string; defaultSection: string }[] = [
  { id: 'home', label: 'Bugün', icon: 'home', defaultSection: 'home' },
  { id: 'quran_group', label: "Kur'an", icon: 'book-open', defaultSection: 'quran' },
  { id: 'ilimler_group', label: 'İlimler', icon: 'library', defaultSection: 'hadis' },
  { id: 'favoriler', label: 'Çalışma', icon: 'bookmark', defaultSection: 'favoriler' },
  { id: 'ayarlar', label: 'Ayarlar', icon: 'settings', defaultSection: 'ayarlar' }
]

function getTopNavForSection(sectionId: string): TopNavId | null {
  if (sectionId === 'home') return 'home'
  if (QURAN_GROUP_IDS.has(sectionId)) return 'quran_group'
  if (ILIMLER_GROUP_IDS.has(sectionId)) return 'ilimler_group'
  if (sectionId === 'favoriler' || sectionId === 'kisisel') return 'favoriler'
  if (sectionId === 'ayarlar') return 'ayarlar'
  return null
}

export default function App(): React.JSX.Element {
  const [activeId, setActiveId] = useState('home')
  const [selected, setSelected] = useState<{ surah: number; ayah: number } | null>(null)
  const [hadithGoTo, setHadithGoTo] = useState<HadithGoTo | null>(null)
  const [tafsirGoTo, setTafsirGoTo] = useState<TafsirGoTo | null>(null)
  const [bookGoTo, setBookGoTo] = useState<BookGoTo | null>(null)
  const [mecelleArticleNo, setMecelleArticleNo] = useState<number | null>(null)
  const [rootQuery, setRootQuery] = useState<string | null>(null)
  const [aiPrompt, setAiPrompt] = useState<string | null>(null)
  const [preferCloudForAi, setPreferCloudForAi] = useState(true)
  const [libraryEmpty, setLibraryEmpty] = useState<boolean | null>(() => (isAndroidNativeApp() ? false : null))
  const [dataDir, setDataDir] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [drawerPrompt, setDrawerPrompt] = useState<string | null>(null)
  const [focusMode, setFocusMode] = useState(false)
  const [appearanceOpen, setAppearanceOpen] = useState(false)
  const [nativeApkUpdate, setNativeApkUpdate] = useState<NativeApkUpdateInfo | null>(null)
  const [updateModalState, setUpdateModalState] = useState<UpdateModalState | null>(null)
  const [updateModalOpen, setUpdateModalOpen] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [whatsNewOpen, setWhatsNewOpen] = useState(false)
  const isTestEnv =
    (typeof import.meta !== 'undefined' &&
      (import.meta as unknown as { env?: { MODE?: string } }).env?.MODE === 'test') ||
    (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent))
  const [userProfile, setUserProfile] = useState<KutuphanemUserProfile | null>(() =>
    isTestEnv ? ({ userId: 'test', firstName: 'Test', lastName: 'User', fullName: 'Test User', platform: 'Web', version: pkg.version, registeredAt: '', lastSeenAt: '', visitCount: 1 }) : getStoredUserProfile()
  )
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<{
    prompt: () => Promise<void>
  } | null>(null)
  const [globalArabicPopup, setGlobalArabicPopup] = useState<{
    textAr: string
    loading: boolean
    result: ArabicPhraseTranslation | null
  } | null>(null)

  const isWebOrMobile = detectPlatform() !== 'electron'
  const missingApiUrl = isWebOrMobile && !isAndroidNativeApp() && !getApiBaseUrl()

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (userProfile && !isTestEnv) {
      void recordUserSessionHeartbeat(pkg.version)
    }

    // Sync Sunnet Zikir reminders (native Android AlarmManager + Desktop/Web minute watcher)
    let reminderInterval: ReturnType<typeof setInterval> | null = null
    if (!isTestEnv) {
      const initialSchedules = computeSunnetReminderSchedules(loadSunnetReminderSettings())
      if (isAndroidNativeApp()) {
        void scheduleNativeSunnetReminders(initialSchedules)
      } else if (typeof window !== 'undefined' && 'Notification' in window) {
        const firedKeys = new Set<string>()
        reminderInterval = setInterval(() => {
          if (Notification.permission !== 'granted') return
          const now = new Date()
          const dayKey = getSunnetTodayKey(now)
          const schedules = computeSunnetReminderSchedules(loadSunnetReminderSettings())
          for (const item of schedules) {
            if (now.getHours() === item.hour && now.getMinutes() === item.minute) {
              const fireId = `${dayKey}:${item.id}`
              if (!firedKeys.has(fireId)) {
                firedKeys.add(fireId)
                try {
                  new Notification(item.title, { body: item.body })
                } catch {
                  // ignore notification failure
                }
              }
            }
          }
        }, 45_000)
      }
    }
    const params = new URLSearchParams(window.location.search)
    const sec = params.get('section')
    if (sec) setActiveId(sec)
    const syncParam = params.get('sync')
    if (syncParam && /^https?:\/\//i.test(syncParam.trim())) {
      setWifiSyncUrl(syncParam.trim())
      setActiveId('ayarlar')
    }

    const onBeforeInstall = (e: Event): void => {
      e.preventDefault()
      setDeferredInstallPrompt(e as unknown as { prompt: () => Promise<void> })
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)

    // Android APK: ONLY run fast ~3 MB OTA update (never nag to re-download 200 MB APK)
    let otaTimer: ReturnType<typeof setTimeout> | null = null
    if (isAndroidNativeApp()) {
      otaTimer = setTimeout(() => {
        checkAndApplyNativeOtaUpdate(undefined, false, false)
          .then((res) => {
            if (res?.updated) {
              setUpdateModalState({
                channel: 'android-ota',
                stage: 'ready',
                version: res.version || pkg.version,
                percent: 100,
                message: 'Yeni güncelleme indirildi ve kullanıma hazır!',
                actionLabel: 'Kullanmaya Başla'
              })
              setUpdateModalOpen(true)
            }
          })
          .catch(() => {
            // Offline or update server unreachable — stay silently on local bundle
          })
      }, 2500)
    }

    let unsubDesktopUpdate: (() => void) | undefined
    if (typeof window.api?.onDesktopUpdateStatus === 'function') {
      unsubDesktopUpdate = window.api.onDesktopUpdateStatus((status) => {
        if (status.state === 'available' && status.version) {
          setUpdateModalState({
            channel: 'desktop',
            stage: 'available',
            version: status.version,
            message: 'Yeni Kütüphanem masaüstü sürümü hazır. İndirip hemen kurabilirsiniz.',
            actionLabel: 'İndir ve Yükle'
          })
          setUpdateModalOpen(true)
        } else if (status.state === 'downloading') {
          setUpdateModalState((prev) => ({
            channel: 'desktop',
            stage: 'downloading',
            version: status.version ?? prev?.version,
            percent: status.percent ?? prev?.percent ?? 0,
            message: status.message || 'Güncelleme indiriliyor…'
          }))
          setUpdateModalOpen(true)
        } else if (status.state === 'downloaded' && status.version) {
          setUpdateModalState({
            channel: 'desktop',
            stage: 'ready',
            version: status.version,
            percent: 100,
            message: 'Güncelleme başarıyla yüklendi. Yeni sürümü hemen kullanmaya başlayabilirsiniz.',
            actionLabel: 'Kullanmaya Başla'
          })
          setUpdateModalOpen(true)
        } else if (status.state === 'error') {
          setUpdateModalState((prev) =>
            prev?.channel === 'desktop'
              ? {
                  ...prev,
                  stage: 'error',
                  message: status.message || 'Güncelleme indirilemedi.'
                }
              : prev
          )
        }
      })
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      if (otaTimer) clearTimeout(otaTimer)
      if (reminderInterval) clearInterval(reminderInterval)
      unsubDesktopUpdate?.()
    }
  }, [])

  // Android / Mobile Back Gesture: push single marker when leaving Home so Back returns cleanly
  const prevSectionRef = useRef<string>('home')
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (prevSectionRef.current === 'home' && activeId !== 'home') {
      window.history.pushState({ kutuphanemSection: activeId }, '')
    }
    prevSectionRef.current = activeId
  }, [activeId])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const onPopState = (): void => {
      if (aiDrawerOpen) {
        setAiDrawerOpen(false)
      } else if (globalArabicPopup) {
        setGlobalArabicPopup(null)
      } else if (appearanceOpen) {
        setAppearanceOpen(false)
      } else if (activeId !== 'home') {
        setActiveId('home')
      }
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [activeId, aiDrawerOpen, globalArabicPopup, appearanceOpen])

  const { zoom, zoomIn, zoomOut, reset, readingZoom, readingZoomIn, readingZoomOut, resetReadingZoom } = useArabicZoom()
  const { theme, setTheme } = useTheme()
  const appearanceRef = useRef<HTMLDivElement | null>(null)
  const sectionScrollMapRef = useRef<Record<string, number>>({})
  const lastQuranTabRef = useRef<string>('quran')
  const lastIlimlerTabRef = useRef<string>('hadis')

  useEffect(() => {
    window.api
      .getSetting('reading_distraction_free')
      .then((val) => {
        if (val === 'true') setFocusMode(true)
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!appearanceOpen) return
    function onPointerDown(e: Event): void {
      const target = e.target as Node
      if (appearanceRef.current && !appearanceRef.current.contains(target)) {
        setAppearanceOpen(false)
      }
    }
    window.addEventListener('pointerdown', onPointerDown)
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [appearanceOpen])

  function toggleFocusMode(): void {
    setFocusMode((prev) => {
      const next = !prev
      window.api.setSetting('reading_distraction_free', String(next))
      return next
    })
  }

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent): void {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setAppearanceOpen(false)
        setActiveId('arama')
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault()
        setAiDrawerOpen((prev) => !prev)
      } else if (e.key === 'F9' || ((e.ctrlKey || e.metaKey) && e.altKey && e.key.toLowerCase() === 'r')) {
        e.preventDefault()
        toggleFocusMode()
      } else if (e.key === 'Escape') {
        if (appearanceOpen) setAppearanceOpen(false)
        else if (globalArabicPopup) setGlobalArabicPopup(null)
        else if (aiDrawerOpen) setAiDrawerOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [appearanceOpen, globalArabicPopup, aiDrawerOpen])

  useEffect(() => {
    window.api
      .isLibraryEmpty()
      .then(setLibraryEmpty)
      .catch(() => setLibraryEmpty(false))
    window.api
      .getDataDir()
      .then(setDataDir)
      .catch(() => undefined)
  }, [])

  // Sürüm güncellendiğinde hem PC hem telefonda 1 kez "Neler Değişti?" penceresini göster
  useEffect(() => {
    if (libraryEmpty !== false) return
    if (!shouldShowWhatsNew(pkg.version)) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | null = null

    const checkAndOpen = async (): Promise<void> => {
      try {
        const dbSeen =
          typeof window.api?.getSetting === 'function'
            ? await window.api.getSetting('last_seen_version')
            : null
        if (dbSeen === pkg.version) {
          markWhatsNewSeen(pkg.version)
          return
        }
      } catch {
        // ignore
      }
      if (cancelled) return
      timer = setTimeout(() => {
        if (!cancelled) setWhatsNewOpen(true)
      }, 650)
    }

    void checkAndOpen()
    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [libraryEmpty])

  function closeWhatsNew(): void {
    markWhatsNewSeen(pkg.version)
    setWhatsNewOpen(false)
  }

  function closeAllOverlays(): void {
    setGlobalArabicPopup(null)
    setAppearanceOpen(false)
    setAiDrawerOpen(false)
    setFeedbackOpen(false)
    setWhatsNewOpen(false)
  }

  function selectSection(id: string): void {
    if (id !== 'tefsir') setTafsirGoTo(null)
    if (QURAN_GROUP_IDS.has(id)) lastQuranTabRef.current = id
    if (ILIMLER_SUBTABS.some((t) => t.id === id)) lastIlimlerTabRef.current = id
    closeAllOverlays()
    setActiveId(id)
  }

  function selectTopNav(navId: TopNavId): void {
    if (navId === 'quran_group') {
      const target = QURAN_GROUP_IDS.has(activeId) ? 'quran' : lastQuranTabRef.current
      selectSection(target)
      return
    }
    if (navId === 'ilimler_group') {
      const target = ILIMLER_GROUP_IDS.has(activeId) ? 'hadis' : lastIlimlerTabRef.current
      selectSection(target)
      return
    }
    const item = TOP_NAV_ITEMS.find((t) => t.id === navId)
    selectSection(item?.defaultSection ?? 'home')
  }

  function bindSectionScroll(id: string): {
    ref: (el: HTMLElement | null) => void
    onScroll: (e: React.UIEvent<HTMLElement>) => void
  } {
    return {
      ref: (el) => {
        if (el && sectionScrollMapRef.current[id] !== undefined) {
          el.scrollTop = sectionScrollMapRef.current[id]
        }
      },
      onScroll: (e) => {
        sectionScrollMapRef.current[id] = e.currentTarget.scrollTop
      }
    }
  }

  function handleGlobalArabicMouseUp(): void {
    if (
      activeId === 'siyer' ||
      activeId === 'usul' ||
      activeId === 'klasikler' ||
      activeId === 'hadis' ||
      activeId === 'hanefi_fikih'
    )
      return
    if (typeof window === 'undefined' || !window.getSelection) return
    const sel = window.getSelection()?.toString().trim() ?? ''
    if (sel.length < 2 || !/[\u0600-\u06FF]/.test(sel)) return
    if (typeof window.api.translateArabicText !== 'function') return

    setGlobalArabicPopup({ textAr: sel, loading: true, result: null })
    window.api
      .translateArabicText(sel)
      .then((res) => {
        setGlobalArabicPopup({ textAr: sel, loading: false, result: res })
      })
      .catch(() => {
        setGlobalArabicPopup((cur) => (cur ? { ...cur, loading: false } : null))
      })
  }

  async function handleUpdateDownload(): Promise<void> {
    if (!updateModalState) return
    if (updateModalState.channel === 'desktop') {
      setUpdateModalState({
        ...updateModalState,
        stage: 'downloading',
        percent: 0,
        message: 'Güncelleme paketi indiriliyor…'
      })
      try {
        await window.api.downloadDesktopUpdate?.()
      } catch (err) {
        setUpdateModalState({
          ...updateModalState,
          stage: 'error',
          message: err instanceof Error ? err.message : 'Güncelleme indirilemedi.'
        })
      }
      return
    }
    if (updateModalState.channel === 'android-apk' && nativeApkUpdate) {
      setUpdateModalState({
        ...updateModalState,
        stage: 'downloading',
        percent: 0,
        receivedMb: 0,
        totalMb: 0,
        message: 'Güncelleme paketi indiriliyor…'
      })
      try {
        const res = await downloadAndInstallNativeApk(
          nativeApkUpdate.apkUrl,
          nativeApkUpdate.canInAppInstall,
          (p) => {
            setUpdateModalState((prev) =>
              prev
                ? {
                    ...prev,
                    stage: 'downloading',
                    percent: p.percent,
                    receivedMb: p.receivedMb,
                    totalMb: p.totalMb,
                    message:
                      p.totalMb > 0
                        ? `İndiriliyor: %${p.percent} (${p.receivedMb} / ${p.totalMb} MB)…`
                        : `İndiriliyor: ${p.receivedMb} MB…`
                  }
                : prev
            )
          }
        )
        setUpdateModalState({
          channel: 'android-apk',
          stage: 'ready',
          version: nativeApkUpdate.latestVersion,
          percent: 100,
          message:
            res.message ||
            'Güncelleme paketi indirildi ve kullanıma hazır! Açılan sistem ekranında "Güncelle"ye dokunarak tamamlayın.',
          actionLabel: 'Kurulumu Başlat'
        })
      } catch (err) {
        setUpdateModalState({
          channel: 'android-apk',
          stage: 'error',
          version: nativeApkUpdate.latestVersion,
          message: err instanceof Error ? err.message : 'Güncelleme başlatılamadı.'
        })
      }
    }
  }

  function handleUpdateApply(): void {
    if (!updateModalState) return
    if (updateModalState.channel === 'android-ota') {
      void applyPendingNativeOtaReload()
    } else if (updateModalState.channel === 'desktop') {
      void window.api.installDesktopUpdate?.()
    } else if (updateModalState.channel === 'android-apk') {
      void handleUpdateDownload()
    }
  }

  function handleUpdateDismiss(): void {
    if (updateModalState?.stage === 'downloading') return
    if (updateModalState?.channel === 'android-apk' && nativeApkUpdate) {
      localStorage.setItem('kutuphanem:dismissed-apk-code', String(nativeApkUpdate.latestVersionCode))
    }
    setUpdateModalOpen(false)
  }

  function goToAyah(surah: number, ayah: number): void {
    setTafsirGoTo(null)
    setSelected({ surah, ayah })
    closeAllOverlays()
    setActiveId('quran')
  }

  function setAyah(surah: number, ayah: number): void {
    setTafsirGoTo(null)
    setSelected({ surah, ayah })
  }

  function goToTafsir(surah: number, ayah: number, sourceId: string, term: string): void {
    setSelected({ surah, ayah })
    setTafsirGoTo({ surah, ayah, sourceId, term, token: Date.now() })
    closeAllOverlays()
    setActiveId('tefsir')
  }

  function goToHadith(bookId: string, hadithNumber: number): void {
    setHadithGoTo({ bookId, hadithNumber })
    closeAllOverlays()
    setActiveId('hadis')
  }

  function isHanefiBookId(bookId: string): boolean {
    return (
      bookId.includes('quduri') ||
      bookId.includes('nur-al-idah') ||
      bookId.includes('multaqa') ||
      bookId.includes('ikhtiyar') ||
      bookId.includes('shaybani') ||
      (bookId.includes('hidaya') && !bookId.includes('bidayat')) ||
      bookId.includes('mabsut') ||
      bookId.includes('binaya') ||
      bookId.includes('badai') ||
      bookId.includes('radd-al-muhtar')
    )
  }

  function resolveBookSection(bookId: string): string {
    if (
      bookId.includes('usul') ||
      bookId.includes('mecelle') ||
      bookId.includes('shashi') ||
      bookId.includes('mustasfa') ||
      bookId.includes('manar') ||
      bookId.includes('mebadi') ||
      bookId.includes('kavaid')
    ) {
      return 'usul'
    }
    if (isHanefiBookId(bookId)) return 'hanefi_fikih'
    if (bookId.includes('sirat') || bookId.includes('sira') || bookId.includes('semail') || bookId.includes('fusul')) {
      return 'siyer'
    }
    return 'klasikler'
  }

  function goToBookSection(bookId: string, sectionId: number): void {
    setBookGoTo({ bookId, sectionId })
    closeAllOverlays()
    setActiveId(resolveBookSection(bookId))
  }

  function openBook(bookId: string, sectionId?: number): void {
    setBookGoTo({ bookId, sectionId })
    closeAllOverlays()
    setActiveId(resolveBookSection(bookId))
  }

  function searchFromHome(query: string): void {
    setSearchQuery(query)
    closeAllOverlays()
    setActiveId('arama')
  }

  function summarizeWithAi(prompt: string): void {
    if (activeId === 'asistan') {
      setAiPrompt(prompt)
      setPreferCloudForAi(true)
    } else {
      setDrawerPrompt(prompt)
      setAiDrawerOpen(true)
    }
  }

  const activeTopNav = getTopNavForSection(activeId)
  const activeSubTabs =
    activeTopNav === 'quran_group'
      ? QURAN_SUBTABS
      : activeTopNav === 'ilimler_group'
        ? ILIMLER_SUBTABS
        : null

  return (
    <div className="obsidian-shell" data-section={activeId} onMouseUp={handleGlobalArabicMouseUp}>
      <div className="obsidian-ambient" aria-hidden="true" />

      {/* Floating Glass Island Navbar — 5 core destinations */}
      {!focusMode ? (
        <header className="island-wrap">
          <nav className="island-nav" aria-label="Ana gezinme">
            <button
              type="button"
              className="island-brand"
              onClick={() => selectSection('home')}
              aria-current={activeId === 'home' ? 'page' : undefined}
              title="Kütüphanem — Bugün"
            >
              <img
                src="./icons/icon-192.png"
                alt=""
                aria-hidden="true"
                className="h-7 w-7 rounded-lg object-cover ring-1 ring-amber-400/35 shadow-sm shrink-0"
              />
              <strong>Kütüphanem</strong>
            </button>

            <span className="island-sep hidden md:block" aria-hidden="true" />

            <div className="hidden md:flex items-center gap-1">
              {TOP_NAV_ITEMS.map((item) => {
                const isActive = activeTopNav === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTopNav(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`island-link ${isActive ? 'island-link--active' : ''}`}
                  >
                    <NavIcon icon={item.icon} />
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </div>

            <span className="island-sep hidden md:block" aria-hidden="true" />

            {/* Aa Appearance + Focus Mode + Feedback Popover */}
            <div className="relative" ref={appearanceRef}>
              <button
                type="button"
                onClick={() => setAppearanceOpen((o) => !o)}
                aria-expanded={appearanceOpen}
                aria-haspopup="dialog"
                className={`island-link ${appearanceOpen ? 'island-link--active' : ''}`}
                title="Tema ve yazı boyutu"
              >
                <span className="font-serif text-[13px] font-semibold leading-none">Aa</span>
              </button>

              {appearanceOpen && (
                <>
                  <div
                    aria-hidden="true"
                    className="fixed inset-0 z-[55] bg-black/25 backdrop-blur-[1px] md:bg-transparent md:backdrop-blur-none"
                    onPointerDown={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setAppearanceOpen(false)
                    }}
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setAppearanceOpen(false)
                    }}
                  />
                  <div
                    className="obsidian-popover w-80 p-4 max-h-[82vh] overflow-y-auto"
                    role="dialog"
                    aria-label="Görünüm ve yazı boyutu"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                  >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-stone-900">Tema</p>
                      <p className="text-[11px] text-stone-500">Okuma görünümünüz için bir tema seçiniz.</p>
                    </div>
                  </div>
                  <div className="mt-2.5 overflow-hidden rounded-2xl border border-stone-200 divide-y divide-black/10">
                    {THEME_CATALOG.map((t) => {
                      const active = theme === t.id
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setTheme(t.id)}
                          aria-pressed={active}
                          style={{
                            backgroundColor: t.previewBg,
                            color: t.previewText
                          }}
                          className="relative flex w-full flex-col items-center justify-center px-3 py-2.5 text-center transition hover:brightness-95 cursor-pointer"
                        >
                          <span className="font-serif text-sm font-semibold leading-tight">{t.label}</span>
                          <span className="mt-0.5 text-[11px] italic opacity-90">
                            Bu{' '}
                            <strong style={{ color: t.accentPrimary, fontWeight: 600 }}>örnek</strong>{' '}
                            bir{' '}
                            <strong style={{ color: t.accentSecondary, fontWeight: 600 }}>metindir.</strong>
                          </span>
                          {active && (
                            <span
                              aria-label="Seçili tema"
                              style={{ color: t.accentPrimary }}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold"
                            >
                              ✓
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-stone-200 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-stone-700">Arapça Boyut</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={zoomOut}
                          aria-label="Arapça yazıyı küçült"
                          className="h-7 w-7 rounded-lg border border-stone-200 hover:bg-stone-100 text-sm cursor-pointer"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={reset}
                          aria-label="Arapça yazı boyutunu sıfırla"
                          className="min-w-[44px] text-center text-xs tabular-nums text-stone-600 cursor-pointer"
                        >
                          {Math.round(zoom * 100)}%
                        </button>
                        <button
                          type="button"
                          onClick={zoomIn}
                          aria-label="Arapça yazıyı büyüt"
                          className="h-7 w-7 rounded-lg border border-stone-200 hover:bg-stone-100 text-sm cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-stone-700">Metin Boyutu</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={readingZoomOut}
                          aria-label="Türkçe metin boyutunu küçült"
                          className="h-7 w-7 rounded-lg border border-stone-200 hover:bg-stone-100 text-sm cursor-pointer"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={resetReadingZoom}
                          aria-label="Türkçe metin boyutunu sıfırla"
                          className="min-w-[44px] text-center text-xs tabular-nums text-stone-600 cursor-pointer"
                        >
                          {Math.round(readingZoom * 100)}%
                        </button>
                        <button
                          type="button"
                          onClick={readingZoomIn}
                          aria-label="Türkçe metin boyutunu büyüt"
                          className="h-7 w-7 rounded-lg border border-stone-200 hover:bg-stone-100 text-sm cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3.5 pt-3 border-t border-stone-200 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAppearanceOpen(false)
                        toggleFocusMode()
                      }}
                      className="flex items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
                      title="Odak okuma modu (F9)"
                    >
                      <NavIcon icon="panel" />
                      <span>Odak Modu</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAppearanceOpen(false)
                        setFeedbackOpen(true)
                      }}
                      className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
                    >
                      Geri Bildirim
                    </button>
                  </div>
                </div>
                </>
              )}
            </div>

            {/* AI Drawer Toggle */}
            <button
              type="button"
              onClick={() => {
                setAppearanceOpen(false)
                setGlobalArabicPopup(null)
                setDrawerPrompt(null)
                setAiDrawerOpen((prev) => !prev)
              }}
              aria-pressed={aiDrawerOpen}
              className={`island-link ${aiDrawerOpen ? 'island-link--active' : ''}`}
              title="Yapay Zekâ Asistanı (Ctrl+J)"
            >
              <NavIcon icon="sparkles" />
              <span className="hidden lg:inline">Asistan</span>
            </button>

            {/* Button-in-Button Search CTA */}
            <button
              type="button"
              onClick={() => selectSection('arama')}
              className="island-cta"
              title="Genel Arama (Ctrl+K)"
            >
              <span>Ara</span>
              <span className="island-cta__orb" aria-hidden="true">↗</span>
            </button>
          </nav>
        </header>
      ) : (
        <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] right-4 z-40">
          <button
            type="button"
            onClick={toggleFocusMode}
            aria-pressed={true}
            className="island-nav px-3.5 py-1.5 text-xs font-semibold text-rubric-700 cursor-pointer"
            title="Odak modundan çık (F9)"
          >
            Odak Açık · Menüyü Göster
          </button>
        </div>
      )}

      {/* Minimized Update Reminder Pill (shown only if user dismissed UpdateModal with "Daha Sonra") */}
      {updateModalState && !updateModalOpen && (
        <div className="mx-3 mt-1 mb-1 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/45 bg-emerald-950/95 px-3.5 py-2 text-xs text-white shadow-md">
          <span className="font-medium text-emerald-100">
            {updateModalState.stage === 'ready'
              ? `Güncelleme kullanıma hazır${updateModalState.version ? ` (v${updateModalState.version.replace(/^v/, '')})` : ''}`
              : `Yeni güncelleme hazır${updateModalState.version ? ` (v${updateModalState.version.replace(/^v/, '')})` : ''}`}
          </span>
          <button
            type="button"
            onClick={() => setUpdateModalOpen(true)}
            className="whitespace-nowrap rounded-full bg-amber-400 px-3 py-1 font-bold text-emerald-950 hover:bg-amber-300 transition cursor-pointer"
          >
            {updateModalState.stage === 'ready' ? 'Kullanmaya Başla' : 'İndir'}
          </button>
        </div>
      )}

      {/* Mobile / Web API Connection Hint Banner */}
      {missingApiUrl && activeId !== 'ayarlar' && (
        <div className="mx-3 mt-1 mb-1 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/50 bg-amber-950/95 px-4 py-2 text-xs text-amber-100 shadow-md">
          <span>
            Mobil / Web modundasın: 3,67 GB kütüphaneye bağlanmak için Kütüphane API sunucu adresini gir.
          </span>
          <button
            type="button"
            onClick={() => selectSection('ayarlar')}
            className="rounded-full bg-amber-400 px-3 py-1 font-bold text-amber-950 hover:bg-amber-300 cursor-pointer"
          >
            Sunucuyu Bağla →
          </button>
        </div>
      )}

      {/* PWA Install Prompt Banner */}
      {deferredInstallPrompt && !focusMode && (
        <div className="mx-3 mt-1 mb-1 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rubric-600/40 bg-rubric-50/90 px-3.5 py-2 text-xs text-rubric-900 shadow-sm">
          <span className="font-medium">Kütüphanem&apos;i ana ekranına uygulama olarak ekleyebilirsin.</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={async () => {
                await deferredInstallPrompt.prompt()
                setDeferredInstallPrompt(null)
              }}
              className="whitespace-nowrap rounded-full bg-rubric-700 px-3 py-1 font-semibold text-white cursor-pointer"
            >
              Ana Ekrana Kur
            </button>
            <button
              type="button"
              onClick={() => setDeferredInstallPrompt(null)}
              className="rounded-full px-2 py-1 text-rubric-700/70 hover:text-rubric-900 cursor-pointer"
            >
              Kapat
            </button>
          </div>
        </div>
      )}

      {/* Contextual Sub-Navigation Bar (Kur'an: Kur'an / Tefsir / Sûreni Bul · İlimler: Hadis / Sahabe / Fıkıh / Mecelle / Lügat) */}
      {!focusMode && activeSubTabs && libraryEmpty === false && (
        <div className="mx-auto w-full max-w-4xl px-3 pt-1.5 pb-0.5">
          <nav
            aria-label={activeTopNav === 'quran_group' ? "Kur'an alt menüsü" : 'İlimler alt menüsü'}
            className={`${
              activeSubTabs.length === 3
                ? 'grid grid-cols-3'
                : 'flex flex-wrap justify-center'
            } sm:flex sm:flex-nowrap sm:items-center sm:justify-start gap-1 rounded-2xl border border-stone-200/80 bg-stone-100/70 p-1 backdrop-blur-md`}
          >
            {activeSubTabs.map((tab) => {
              const isCurrent = activeId === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectSection(tab.id)}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`flex items-center justify-center sm:justify-start sm:shrink-0 gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    isCurrent
                      ? 'bg-white text-rubric-700 font-semibold shadow-xs ring-1 ring-stone-200/80'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
                  }`}
                >
                  <NavIcon icon={tab.icon} />
                  <span className="truncate">{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </div>
      )}

      {/* Main Content Stage */}
      <div className="obsidian-stage">
        {libraryEmpty === null ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-400" />
            <p className="font-serif text-base font-medium text-stone-800">Kütüphanem hazırlanıyor…</p>
            <p className="text-xs text-stone-500">Çevrimdışı veritabanları açılıyor</p>
          </div>
        ) : libraryEmpty ? (
          <EmptyLibraryNotice dataDir={dataDir} />
        ) : (
          <main className="relative flex flex-1 overflow-hidden">
            {activeId === 'home' ? (
              <section key="home" {...bindSectionScroll('home')} className="w-full overflow-auto">
                <Home
                  onSelect={selectSection}
                  onOpenBook={openBook}
                  onOpenAyah={goToAyah}
                  onOpenHadith={goToHadith}
                  onOpenMecelle={(articleNo) => {
                    setMecelleArticleNo(articleNo)
                    setActiveId('mecelle')
                  }}
                  onSearch={searchFromHome}
                  onOpenFeedback={() => setFeedbackOpen(true)}
                />
              </section>
            ) : activeId === 'sure_calis' ? (
              <section key="sure_calis" {...bindSectionScroll('sure_calis')} className="w-full overflow-auto px-5 py-6 sm:px-8">
                <SurahStudyCenter
                  onOpenQuranAyah={goToAyah}
                  onOpenHadith={goToHadith}
                  onOpenBook={openBook}
                  onOpenFullTafsir={(s, a) => goToTafsir(s, a, 'tr-tefsir-taberi', '')}
                  onSummarize={summarizeWithAi}
                />
              </section>
            ) : activeId === 'hadis' ? (
              <section key="hadis" {...bindSectionScroll('hadis')} className="w-full overflow-auto px-5 py-6 sm:px-8">
                <HadithReader goTo={hadithGoTo} onGoToAyah={goToAyah} onSummarize={summarizeWithAi} />
              </section>
            ) : activeId === 'sahabe' ? (
              <section key="sahabe" {...bindSectionScroll('sahabe')} className="w-full overflow-auto px-5 py-6 sm:px-8">
                <SahabeReader
                  onSummarize={summarizeWithAi}
                  onSearchLibrary={searchFromHome}
                />
              </section>
            ) : activeId === 'zikir' ? (
              <section key="zikir" {...bindSectionScroll('zikir')} className="w-full overflow-auto px-5 py-6 sm:px-8">
                <ZikirReader defaultMode="sunnet" />
              </section>
            ) : activeId === 'siyer' ? (
              <section key="siyer" className="w-full h-full flex flex-col overflow-hidden px-5 py-5 sm:px-7">
                <div className="flex-1 min-h-0 overflow-hidden">
                  <BookReader scope="siyer" goTo={bookGoTo} onSummarize={summarizeWithAi} />
                </div>
              </section>
            ) : activeId === 'usul' ? (
              <section key="usul" className="w-full h-full flex flex-col overflow-hidden px-5 py-5 sm:px-7">
                <div className="flex-1 min-h-0 overflow-hidden">
                  <BookReader scope="usul" goTo={bookGoTo} onSummarize={summarizeWithAi} />
                </div>
              </section>
            ) : activeId === 'klasikler' ? (
              <section key="klasikler" className="w-full h-full flex flex-col overflow-hidden px-5 py-5 sm:px-7">
                <div className="flex-1 min-h-0 overflow-hidden">
                  <BookReader scope="klasikler" goTo={bookGoTo} onSummarize={summarizeWithAi} />
                </div>
              </section>
            ) : activeId === 'hanefi_fikih' ? (
              <section key="hanefi_fikih" {...bindSectionScroll('hanefi_fikih')} className="w-full overflow-auto px-5 py-6 sm:px-8">
                <HanefiFikih
                  onSummarize={summarizeWithAi}
                  onOpenBook={openBook}
                  onOpenAyah={goToAyah}
                  onOpenHadith={() => selectSection('hadis')}
                  initialBookGoTo={bookGoTo}
                />
              </section>
            ) : activeId === 'mecelle' ? (
              <section key="mecelle" {...bindSectionScroll('mecelle')} className="w-full overflow-auto px-5 py-6 sm:px-8">
                <MecelleBooklet initialArticleNo={mecelleArticleNo} onSummarize={summarizeWithAi} />
              </section>
            ) : activeId === 'lugat' ? (
              <section key="lugat" {...bindSectionScroll('lugat')} className="w-full overflow-auto px-5 py-6 sm:px-8">
                <WordDictionary />
                <RootSearch initialRoot={rootQuery} onGoToAyah={goToAyah} />
              </section>
            ) : activeId === 'favoriler' ? (
              <section key="favoriler" {...bindSectionScroll('favoriler')} className="w-full overflow-auto px-5 py-6 sm:px-8">
                <Favorites onGoToAyah={goToAyah} onGoToHadith={goToHadith} onGoToBookSection={goToBookSection} />
              </section>
            ) : activeId === 'asistan' ? (
              <section key="asistan" className="w-full h-full flex flex-col overflow-y-auto md:overflow-hidden px-5 py-5 sm:px-7">
                <AiAssistant
                  selected={selected}
                  initialPrompt={aiPrompt}
                  preferCloudForPrompt={preferCloudForAi}
                  onGoToAyah={goToAyah}
                  onGoToHadith={goToHadith}
                  onGoToBookSection={goToBookSection}
                />
              </section>
            ) : activeId === 'kisisel' ? (
              <section key="kisisel" {...bindSectionScroll('kisisel')} className="w-full overflow-auto px-5 py-6 sm:px-8">
                <PersonalLibrary />
              </section>
            ) : activeId === 'ayarlar' ? (
              <section key="ayarlar" {...bindSectionScroll('ayarlar')} className="w-full overflow-auto px-5 py-6 sm:px-8">
                <Settings
                  theme={theme}
                  onThemeChange={setTheme}
                  zoom={zoom}
                  onZoomIn={zoomIn}
                  onZoomOut={zoomOut}
                  onZoomReset={reset}
                  readingZoom={readingZoom}
                  onReadingZoomIn={readingZoomIn}
                  onReadingZoomOut={readingZoomOut}
                  onReadingZoomReset={resetReadingZoom}
                  onOpenFeedback={() => setFeedbackOpen(true)}
                  onOpenWhatsNew={() => setWhatsNewOpen(true)}
                />
              </section>
            ) : activeId === 'arama' ? (
              <section key="arama" {...bindSectionScroll('arama')} className="w-full overflow-auto px-5 py-6 sm:px-8">
                <GlobalSearch
                  initialQuery={searchQuery}
                  onGoToAyah={goToAyah}
                  onGoToTafsir={goToTafsir}
                  onGoToHadith={goToHadith}
                  onGoToBookSection={goToBookSection}
                />
              </section>
            ) : activeId === 'tefsir' ? (
              <section key="tefsir" {...bindSectionScroll('tefsir')} className="w-full overflow-auto px-5 py-6 sm:px-8">
                <TafsirScreen
                  selected={selected}
                  goTo={tafsirGoTo}
                  onAyahChange={setAyah}
                  onSummarize={summarizeWithAi}
                  onSearchRoot={(root) => {
                    setRootQuery(root)
                    setActiveId('lugat')
                  }}
                />
              </section>
            ) : (
              <section key="quran" {...bindSectionScroll('quran')} className="w-full overflow-auto px-5 py-6 sm:px-8">
                <QuranReader
                  selected={selected}
                  onAyahSelect={goToAyah}
                  onGoToHadith={goToHadith}
                  onGoToTafsir={(surah, ayah) => goToTafsir(surah, ayah, 'tabari', '')}
                  onSearchRoot={(root) => {
                    setRootQuery(root)
                    setActiveId('lugat')
                  }}
                />
              </section>
            )}
          </main>
        )}
      </div>

      {/* Floating Arabic Selection Translator (Outside obsidian-stage so z-50 clears navbars) */}
      {globalArabicPopup && (
        <div
          onMouseUp={(e) => e.stopPropagation()}
          className="fixed bottom-20 left-2 right-2 md:bottom-5 md:left-auto md:right-5 z-50 md:w-full md:max-w-lg bezel-outer"
        >
          <div className="bezel-inner p-4" style={{ backgroundColor: 'var(--popover-bg)' }}>
              <div className="flex items-start justify-between gap-3 border-b border-stone-200 pb-2.5 mb-3">
                <div className="min-w-0">
                  <span className="obsidian-pill obsidian-pill--emerald">Arapça İfade Çözümlemesi</span>
                  <p dir="rtl" lang="ar" className="mt-1.5 font-arabic text-xl text-stone-900 line-clamp-2">
                    {globalArabicPopup.textAr}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setGlobalArabicPopup(null)}
                  className="shrink-0 rounded-full px-2.5 py-1 text-xs font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
                  aria-label="Kapat"
                >
                  Kapat
                </button>
              </div>
              {globalArabicPopup.loading ? (
                <p className="text-xs text-stone-500 py-2">Türkçe karşılığı ve kelime lügati getiriliyor…</p>
              ) : globalArabicPopup.result ? (
                <div className="space-y-2.5 text-xs">
                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                    <p className="text-stone-900 text-sm font-medium leading-relaxed">
                      {globalArabicPopup.result.translation_tr}
                    </p>
                  </div>
                  {globalArabicPopup.result.word_by_word.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                      {globalArabicPopup.result.word_by_word.map((wb, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1"
                        >
                          <strong className="font-arabic text-sm text-rubric-700">{wb.word_ar}</strong>
                          <span className="text-stone-700">{wb.meaning_tr.split(';')[0]}</span>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const prompt = `Seçilen şu Arapça ifadeyi/cümleyi Türkçeye tercüme et, kelimelerinin kök/sarf tahlilini ve ilmî izahını yap:\n\n${globalArabicPopup.textAr}`
                        setGlobalArabicPopup(null)
                        summarizeWithAi(prompt)
                      }}
                      className="island-cta"
                    >
                      <span>Asistan ile Şerh Et</span>
                      <span className="island-cta__orb" aria-hidden="true">↗</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}

      {/* Slide-Over AI Drawer (Outside obsidian-stage so z-[70] clears both top and bottom navbars) */}
      {aiDrawerOpen && (
        <div
          className="fixed inset-0 z-[70] flex flex-col bg-black/70 p-2 pt-16 pb-20 md:top-20 md:bottom-3 md:left-auto md:right-3 md:w-full md:max-w-lg md:bg-transparent md:p-0"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation()
            setAiDrawerOpen(false)
          }}
        >
          <aside
            aria-label="Yapay Zekâ Asistanı Paneli"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="bezel-outer flex flex-1 min-h-0 flex-col"
          >
            <div
              className="bezel-inner flex flex-1 min-h-0 flex-col overflow-hidden p-4"
              style={{ backgroundColor: 'var(--popover-bg)' }}
            >
              <div className="flex items-center justify-between border-b border-stone-200 pb-3 mb-3">
                <div className="flex items-center gap-2 text-stone-900">
                  <span className="h-4 w-4 text-rubric-600">
                    <NavIcon icon="sparkles" />
                  </span>
                  <h3 className="font-semibold text-sm">Yapay Zekâ Asistanı</h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAiDrawerOpen(false)
                      setAiPrompt(drawerPrompt)
                      setActiveId('asistan')
                    }}
                    className="rounded-full border border-stone-200 px-3 py-1 text-xs font-medium text-stone-700 hover:bg-stone-100 transition cursor-pointer"
                    title="Tam Sayfa Olarak Aç"
                  >
                    Tam Ekran
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiDrawerOpen(false)}
                    className="rounded-full border border-stone-200 px-3 py-1 text-xs font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
                    aria-label="Asistan panelini kapat"
                  >
                    Kapat
                  </button>
                </div>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <AiAssistant
                  selected={selected}
                  initialPrompt={drawerPrompt}
                  preferCloudForPrompt={true}
                  onGoToAyah={goToAyah}
                  onGoToHadith={goToHadith}
                  onGoToBookSection={goToBookSection}
                  isDrawer={true}
                  onClose={() => setAiDrawerOpen(false)}
                />
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Mobile Responsive Bottom Navigation (< 768px) — 5 core destinations */}
      {!focusMode && (
        <nav
          aria-label="Mobil alt gezinme"
          className="mobile-bottom-nav fixed bottom-2.5 left-2.5 right-2.5 z-40 flex items-center justify-around px-1.5 py-1.5 md:hidden"
        >
          {TOP_NAV_ITEMS.map((item) => {
            const active = activeTopNav === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-label={`Mobil ${item.label}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => selectTopNav(item.id)}
                className={`flex flex-col items-center gap-0.5 rounded-full px-2.5 py-1 text-[10px] font-medium transition cursor-pointer ${
                  active ? 'island-link--active' : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                <NavIcon icon={item.icon} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      )}
      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        activeSection={activeId}
        theme={theme}
      />
      <WhatsNewModal
        open={Boolean(userProfile) && whatsNewOpen && !updateModalOpen}
        version={pkg.version}
        onClose={closeWhatsNew}
        onNavigateSection={selectSection}
        onOpenFeedback={() => setFeedbackOpen(true)}
      />
      <UpdateModal
        open={Boolean(userProfile) && updateModalOpen}
        state={updateModalState}
        onDownload={() => void handleUpdateDownload()}
        onApply={handleUpdateApply}
        onDismiss={handleUpdateDismiss}
      />
      <UserGateModal
        open={!userProfile}
        onComplete={(profile) => setUserProfile(profile)}
      />
      <SelectionToolbar activeSection={activeId} selectedAyah={selected} />
    </div>
  )
}
