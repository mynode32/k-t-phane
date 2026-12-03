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
import { useArabicZoom } from './useArabicZoom'
import { useTheme, type Theme } from './useTheme'
import { detectPlatform } from './platform/libraryClient'
import {
  applyPendingNativeOtaReload,
  checkAndApplyNativeOtaUpdate,
  isAndroidNativeApp
} from './platform/capacitorSqliteBridge'
import { getApiBaseUrl } from './platform/webApiBridge'
import type { Section } from './types'
import type { ArabicPhraseTranslation } from '../../main/db/queries'

const THEMES: { id: Theme; label: string; swatch: string }[] = [
  { id: 'dark', label: 'Koyu', swatch: '#090d0b' },
  { id: 'light', label: 'Açık', swatch: '#f6f4ef' },
  { id: 'sepia', label: 'Sepya', swatch: '#efe6d5' }
]

const PRIMARY_NAV_IDS = new Set(['sure_calis', 'quran', 'tefsir', 'hadis', 'hanefi_fikih'])
const HIDDEN_SECTION_IDS = new Set(['siyer', 'usul', 'klasikler', 'zikir', 'kisisel'])

const DEFAULT_SECTIONS: Section[] = [
  { id: 'sure_calis', title: 'Sûreni Bul', icon: 'compass', screen: 'genel_okuyucu' },
  { id: 'quran', title: "Kur'an-ı Kerim", icon: 'book-open', screen: 'ayet_karsilastirma' },
  { id: 'tefsir', title: 'Tefsir', icon: 'layers', screen: 'ayet_karsilastirma' },
  { id: 'hadis', title: 'Hadis', icon: 'book', screen: 'genel_okuyucu' },
  { id: 'hanefi_fikih', title: 'Hanefî Fıkhı', icon: 'scale', screen: 'genel_okuyucu' },
  { id: 'mecelle', title: 'Mecelle 100 Kâide', icon: 'scroll', screen: 'genel_okuyucu' },
  { id: 'lugat', title: 'Lügat ve Istılahlar', icon: 'search', screen: 'sozluk' },
  { id: 'arama', title: 'Genel Arama', icon: 'search', screen: 'genel_okuyucu' },
  { id: 'favoriler', title: 'Çalışma Masası & Notlar', icon: 'bookmark', screen: 'genel_okuyucu' },
  { id: 'asistan', title: 'Yapay Zekâ Asistanı', icon: 'sparkles', screen: 'sohbet' },
  { id: 'ayarlar', title: 'Ayarlar', icon: 'settings', screen: 'genel_okuyucu' }
]

export default function App(): React.JSX.Element {
  const [activeId, setActiveId] = useState('home')
  const [selected, setSelected] = useState<{ surah: number; ayah: number } | null>(null)
  const [hadithGoTo, setHadithGoTo] = useState<HadithGoTo | null>(null)
  const [tafsirGoTo, setTafsirGoTo] = useState<TafsirGoTo | null>(null)
  const [bookGoTo, setBookGoTo] = useState<BookGoTo | null>(null)
  const [rootQuery, setRootQuery] = useState<string | null>(null)
  const [aiPrompt, setAiPrompt] = useState<string | null>(null)
  const [preferCloudForAi, setPreferCloudForAi] = useState(true)
  const [libraryEmpty, setLibraryEmpty] = useState<boolean | null>(() => (isAndroidNativeApp() ? false : null))
  const [dataDir, setDataDir] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [drawerPrompt, setDrawerPrompt] = useState<string | null>(null)
  const [focusMode, setFocusMode] = useState(false)
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)
  const [appearanceOpen, setAppearanceOpen] = useState(false)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [otaReadyBuildId, setOtaReadyBuildId] = useState<string | null>(null)
  const [desktopUpdateVersion, setDesktopUpdateVersion] = useState<string | null>(null)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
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
    const params = new URLSearchParams(window.location.search)
    const sec = params.get('section')
    if (sec) setActiveId(sec)

    const onBeforeInstall = (e: Event): void => {
      e.preventDefault()
      setDeferredInstallPrompt(e as unknown as { prompt: () => Promise<void> })
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)

    // Android APK: silently download newer OTA bundle in background (never interrupt active user screen)
    let otaTimer: ReturnType<typeof setTimeout> | null = null
    if (isAndroidNativeApp()) {
      otaTimer = setTimeout(() => {
        checkAndApplyNativeOtaUpdate(undefined, false, false)
          .then((res) => {
            if (res?.updated) {
              setOtaReadyBuildId(res.buildId)
            }
          })
          .catch(() => {
            // Offline or update server unreachable — stay silently on local bundle
          })
      }, 3500)
    }

    let unsubDesktopUpdate: (() => void) | undefined
    if (typeof window.api?.onDesktopUpdateStatus === 'function') {
      unsubDesktopUpdate = window.api.onDesktopUpdateStatus((status) => {
        if (status.state === 'downloaded' && status.version) {
          setDesktopUpdateVersion(status.version)
        }
      })
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      if (otaTimer) clearTimeout(otaTimer)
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
      if (mobileDrawerOpen) {
        setMobileDrawerOpen(false)
      } else if (aiDrawerOpen) {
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
  }, [activeId, mobileDrawerOpen, aiDrawerOpen, globalArabicPopup, appearanceOpen])

  const { zoom, zoomIn, zoomOut, reset, readingZoom, readingZoomIn, readingZoomOut, resetReadingZoom } = useArabicZoom()
  const { theme, setTheme } = useTheme()
  const [sections, setSections] = useState<Section[]>(DEFAULT_SECTIONS)
  const appearanceRef = useRef<HTMLDivElement | null>(null)
  const moreRef = useRef<HTMLDivElement | null>(null)
  const sectionScrollMapRef = useRef<Record<string, number>>({})

  useEffect(() => {
    window.api
      .getSetting('reading_distraction_free')
      .then((val) => {
        if (val === 'true') setFocusMode(true)
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!appearanceOpen && !moreMenuOpen) return
    function onPointerDown(e: Event): void {
      const target = e.target as Node
      if (appearanceRef.current && !appearanceRef.current.contains(target)) {
        setAppearanceOpen(false)
      }
      if (moreRef.current && !moreRef.current.contains(target)) {
        setMoreMenuOpen(false)
      }
    }
    window.addEventListener('pointerdown', onPointerDown)
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [appearanceOpen, moreMenuOpen])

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
        setMoreMenuOpen(false)
        setActiveId('arama')
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault()
        setAiDrawerOpen((prev) => !prev)
      } else if (e.key === 'F9' || ((e.ctrlKey || e.metaKey) && e.altKey && e.key.toLowerCase() === 'r')) {
        e.preventDefault()
        toggleFocusMode()
      } else if (e.key === 'Escape') {
        if (appearanceOpen) setAppearanceOpen(false)
        else if (moreMenuOpen) setMoreMenuOpen(false)
        else if (globalArabicPopup) setGlobalArabicPopup(null)
        else if (aiDrawerOpen) setAiDrawerOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [appearanceOpen, moreMenuOpen, globalArabicPopup, aiDrawerOpen])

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

  useEffect(() => {
    if (typeof window.api.listSections !== 'function') return
    window.api
      .listSections()
      .then((loaded) => {
        if (Array.isArray(loaded) && loaded.length > 0) {
          const filtered = loaded.filter((s) => !HIDDEN_SECTION_IDS.has(s.id))
          if (!filtered.some((s) => s.id === 'sure_calis')) {
            filtered.unshift({ id: 'sure_calis', title: 'Sûreni Bul', icon: 'compass', screen: 'genel_okuyucu' })
          }
          if (!filtered.some((s) => s.id === 'mecelle')) {
            const hfIdx = filtered.findIndex((s) => s.id === 'hanefi_fikih')
            const mecelleSec: Section = { id: 'mecelle', title: 'Mecelle 100 Kâide', icon: 'scroll', screen: 'genel_okuyucu' }
            if (hfIdx >= 0) filtered.splice(hfIdx + 1, 0, mecelleSec)
            else filtered.push(mecelleSec)
          }
          if (filtered.length > 0) setSections(filtered)
        }
      })
      .catch(() => {
        // varsayılan menüde kal
      })
  }, [])

  function selectSection(id: string): void {
    if (id !== 'tefsir') setTafsirGoTo(null)
    setGlobalArabicPopup(null)
    setMoreMenuOpen(false)
    setAppearanceOpen(false)
    setActiveId(id)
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

  function goToAyah(surah: number, ayah: number): void {
    setTafsirGoTo(null)
    setSelected({ surah, ayah })
    setActiveId('quran')
  }

  function setAyah(surah: number, ayah: number): void {
    setTafsirGoTo(null)
    setSelected({ surah, ayah })
  }

  function goToTafsir(surah: number, ayah: number, sourceId: string, term: string): void {
    setSelected({ surah, ayah })
    setTafsirGoTo({ surah, ayah, sourceId, term, token: Date.now() })
    setActiveId('tefsir')
  }

  function goToHadith(bookId: string, hadithNumber: number): void {
    setHadithGoTo({ bookId, hadithNumber })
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
    setActiveId(resolveBookSection(bookId))
  }

  function openBook(bookId: string, sectionId?: number): void {
    setBookGoTo({ bookId, sectionId })
    setActiveId(resolveBookSection(bookId))
  }

  function searchFromHome(query: string): void {
    setSearchQuery(query)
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

  const primarySections = sections.filter((s) => PRIMARY_NAV_IDS.has(s.id))
  const secondarySections = sections.filter(
    (s) => !PRIMARY_NAV_IDS.has(s.id) && s.id !== 'arama' && s.id !== 'asistan' && s.id !== 'ayarlar'
  )
  const isSecondaryActive = secondarySections.some((s) => s.id === activeId)
  const activeSecondaryTitle = secondarySections.find((s) => s.id === activeId)?.title

  return (
    <div className="obsidian-shell" data-section={activeId} onMouseUp={handleGlobalArabicMouseUp}>
      <div className="obsidian-ambient" aria-hidden="true" />

      {/* Floating Glass Island Navbar */}
      {!focusMode ? (
        <header className="island-wrap">
          <nav className="island-nav" aria-label="Ana gezinme">
            <button
              type="button"
              className="island-brand"
              onClick={() => selectSection('home')}
              aria-current={activeId === 'home' ? 'page' : undefined}
              title="Kütüphanem — Keşfet"
            >
              <span className="island-brand__dot" aria-hidden="true">
                <NavIcon icon="book-open" />
              </span>
              <strong>Kütüphanem</strong>
            </button>

            <span className="island-sep hidden sm:block" aria-hidden="true" />

            <div className="hidden md:flex items-center gap-1">
              {primarySections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => selectSection(sec.id)}
                  aria-current={activeId === sec.id ? 'page' : undefined}
                  className="island-link"
                >
                  <span>{sec.title}</span>
                </button>
              ))}
            </div>

            {/* Secondary / More Disciplines Glass Popover (desktop only; mobile uses bottom sheet) */}
            <div className="relative hidden md:block" ref={moreRef}>
              <button
                type="button"
                onClick={() => {
                  setAppearanceOpen(false)
                  setMoreMenuOpen((o) => !o)
                }}
                aria-expanded={moreMenuOpen}
                className={`island-link ${isSecondaryActive || moreMenuOpen ? 'island-link--active' : ''}`}
              >
                <span>{activeSecondaryTitle ?? 'İlimler'}</span>
                <span className="text-[10px] opacity-70" aria-hidden="true">▾</span>
              </button>

              {moreMenuOpen && (
                <div className="obsidian-popover left-0 right-auto w-60" role="menu">
                  <div className="md:hidden mb-2 pb-2 border-b border-stone-200 space-y-0.5">
                    {primarySections.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => selectSection(sec.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition cursor-pointer ${
                          activeId === sec.id
                            ? 'bg-rubric-50 text-rubric-700 font-semibold'
                            : 'text-stone-700 hover:bg-stone-100'
                        }`}
                      >
                        <span className="h-4 w-4 opacity-80"><NavIcon icon={sec.icon} /></span>
                        <span>{sec.title}</span>
                      </button>
                    ))}
                  </div>
                  <div className="space-y-0.5">
                    {secondarySections.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => selectSection(sec.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium transition cursor-pointer ${
                          activeId === sec.id
                            ? 'bg-rubric-50 text-rubric-700 font-semibold'
                            : 'text-stone-700 hover:bg-stone-100'
                        }`}
                      >
                        <span className="h-4 w-4 opacity-80">
                          <NavIcon icon={sec.id === 'favoriler' ? 'bookmark' : sec.icon} />
                        </span>
                        <span>{sec.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <span className="island-sep hidden md:block" aria-hidden="true" />

            {/* Focus mode toggle (desktop only) */}
            <button
              type="button"
              onClick={toggleFocusMode}
              aria-pressed={focusMode}
              className="island-link hidden md:inline-flex"
              title="Odak okuma modu (F9)"
            >
              <NavIcon icon="panel" />
              <span className="hidden lg:inline">Odak</span>
            </button>

            {/* Aa Appearance Popover (desktop only — mobile uses bottom Menü drawer) */}
            <div className="relative hidden md:block" ref={appearanceRef}>
              <button
                type="button"
                onClick={() => {
                  setMoreMenuOpen(false)
                  setAppearanceOpen((o) => !o)
                }}
                aria-expanded={appearanceOpen}
                aria-haspopup="dialog"
                className={`island-link ${appearanceOpen ? 'island-link--active' : ''}`}
                title="Tema ve yazı boyutu"
              >
                <span className="font-serif text-[13px] font-semibold leading-none">Aa</span>
              </button>

              {appearanceOpen && (
                <div className="obsidian-popover w-68 p-4" role="dialog" aria-label="Görünüm ve yazı boyutu">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-500">Tema</p>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {THEMES.map((t) => {
                      const active = theme === t.id
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setTheme(t.id)}
                          aria-pressed={active}
                          className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-medium transition cursor-pointer ${
                            active
                              ? 'border-rubric-600 bg-rubric-50 text-rubric-700'
                              : 'border-stone-200 hover:bg-stone-100 text-stone-700'
                          }`}
                        >
                          <span
                            className="h-4 w-4 rounded-full border border-stone-300"
                            style={{ backgroundColor: t.swatch }}
                            aria-hidden="true"
                          />
                          <span>{t.label}</span>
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
                </div>
              )}
            </div>

            {/* Dedicated Settings Button (separate from İlimler) */}
            <button
              type="button"
              onClick={() => selectSection('ayarlar')}
              aria-current={activeId === 'ayarlar' ? 'page' : undefined}
              className={`island-link hidden md:inline-flex ${activeId === 'ayarlar' ? 'island-link--active' : ''}`}
              title="Ayarlar"
            >
              <NavIcon icon="settings" />
              <span className="hidden xl:inline">Ayarlar</span>
            </button>

            {/* Feedback Button */}
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="island-link hidden md:inline-flex"
              title="Geri Bildirim Gönder"
            >
              <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <span className="hidden xl:inline">Geri Bildirim</span>
            </button>

            {/* AI Drawer Toggle */}
            <button
              type="button"
              onClick={() => {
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

      {/* OTA Update Ready Pill (Android Native) */}
      {otaReadyBuildId && (
        <div className="mx-3 mt-1 mb-1 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/50 bg-emerald-900 px-3.5 py-2 text-xs text-white shadow-md">
          <span className="font-medium">Yeni güncelleme indirildi ve hazır</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void applyPendingNativeOtaReload()}
              className="whitespace-nowrap rounded-full bg-emerald-400 px-3 py-1 font-bold text-emerald-950 cursor-pointer"
            >
              Şimdi Uygula
            </button>
            <button
              type="button"
              onClick={() => setOtaReadyBuildId(null)}
              className="rounded-full px-2 py-1 text-emerald-200 hover:text-white cursor-pointer"
            >
              Sonra
            </button>
          </div>
        </div>
      )}

      {/* Desktop Auto-Update Ready Banner (GitHub Releases) */}
      {desktopUpdateVersion && (
        <div className="mx-3 mt-1 mb-1 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/50 bg-emerald-950/90 px-4 py-2 text-xs text-emerald-100 shadow-lg">
          <span>
            Yeni Kütüphanem masaüstü sürümü indirildi (v{desktopUpdateVersion}).
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void window.api.installDesktopUpdate?.()}
              className="whitespace-nowrap rounded-full bg-emerald-400 px-3 py-1 font-bold text-emerald-950 cursor-pointer"
            >
              Yeniden Başlat ve Güncelle
            </button>
            <button
              type="button"
              onClick={() => setDesktopUpdateVersion(null)}
              className="rounded-full px-2 py-1 text-emerald-200 hover:text-white cursor-pointer"
            >
              Sonra
            </button>
          </div>
        </div>
      )}

      {/* Mobile / Web API Connection Hint Banner */}
      {missingApiUrl && activeId !== 'ayarlar' && (
        <div className="mx-3 mt-1 mb-1 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/40 bg-amber-950/40 px-4 py-2 text-xs text-amber-200 backdrop-blur-md">
          <span>
            Mobil / Web modundasın: 3,67 GB kütüphaneye bağlanmak için Kütüphane API sunucu adresini gir.
          </span>
          <button
            type="button"
            onClick={() => selectSection('ayarlar')}
            className="rounded-full bg-amber-500/20 border border-amber-400/50 px-3 py-1 font-semibold text-amber-100 hover:bg-amber-500/30 cursor-pointer"
          >
            Sunucuyu Bağla →
          </button>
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
                  onSearch={searchFromHome}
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
                <HadithReader goTo={hadithGoTo} onGoToAyah={goToAyah} />
              </section>
            ) : activeId === 'zikir' ? (
              <section key="zikir" {...bindSectionScroll('zikir')} className="w-full overflow-auto px-5 py-6 sm:px-8">
                <ZikirReader />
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
                <MecelleBooklet onSummarize={summarizeWithAi} />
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

      {/* Slide-Over AI Drawer (Outside obsidian-stage so z-50 clears both top and bottom navbars) */}
      {aiDrawerOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/70 p-2 md:inset-y-3 md:left-auto md:right-3 md:w-full md:max-w-lg md:bg-transparent md:p-0">
          <aside
            aria-label="Yapay Zekâ Asistanı Paneli"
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

      {/* Mobile Full Menu Bottom Sheet (< 768px) */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/65 backdrop-blur-xs md:hidden"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            className="bezel-outer mx-2 mb-2 max-h-[82vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="bezel-inner flex flex-col overflow-y-auto p-4 space-y-4"
              style={{ backgroundColor: 'var(--popover-bg)' }}
            >
              <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-500">KÜTÜPHANEM</p>
                  <h3 className="text-sm font-semibold text-stone-900">Tüm İlimler & Araçlar</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="rounded-full border border-stone-200 px-3 py-1 text-xs text-stone-600"
                >
                  Kapat
                </button>
              </div>

              {deferredInstallPrompt && (
                <button
                  type="button"
                  onClick={async () => {
                    await deferredInstallPrompt.prompt()
                    setDeferredInstallPrompt(null)
                  }}
                  className="w-full rounded-xl bg-rubric-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm"
                >
                  Uygulamayı Telefona İndir / Ana Ekrana Kur
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'sure_calis', label: 'Sûreni Bul', icon: 'compass' },
                  { id: 'hanefi_fikih', label: 'Hanefî Fıkhı', icon: 'scale' },
                  { id: 'mecelle', label: 'Mecelle 100 Kâide', icon: 'scroll' },
                  { id: 'lugat', label: 'Lügat & Kök', icon: 'search' },
                  { id: 'favoriler', label: 'Çalışma Masası', icon: 'bookmark' },
                  { id: 'asistan', label: 'Yapay Zekâ Asistanı', icon: 'sparkles' },
                  { id: 'arama', label: 'Genel Arama', icon: 'search' },
                  { id: 'ayarlar', label: 'Ayarlar & Sunucu', icon: 'settings' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      selectSection(item.id)
                      setMobileDrawerOpen(false)
                    }}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${
                      activeId === item.id
                        ? 'border-rubric-600 bg-rubric-50 text-rubric-700 font-semibold'
                        : 'border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <NavIcon icon={item.icon} />
                    <span>{item.label}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false)
                    setFeedbackOpen(true)
                  }}
                  className="col-span-2 flex items-center justify-center gap-2 rounded-xl border border-rubric-600/30 bg-rubric-50/60 px-3 py-2.5 text-xs font-semibold text-rubric-800 transition hover:bg-rubric-50"
                >
                  <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  <span>Geri Bildirim Gönder</span>
                </button>
              </div>

              <div className="border-t border-stone-200 pt-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTheme(t.id)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                        theme === t.id ? 'border-rubric-600 bg-rubric-50 text-rubric-700' : 'border-stone-200 text-stone-600'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={zoomOut}
                    aria-label="Mobil yazıyı küçült"
                    className="h-8 w-8 rounded-lg border border-stone-200 text-sm"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={zoomIn}
                    aria-label="Mobil yazıyı büyüt"
                    className="h-8 w-8 rounded-lg border border-stone-200 text-sm"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Responsive Bottom Navigation (< 768px) */}
      {!focusMode && (
        <nav
          aria-label="Mobil alt gezinme"
          className="mobile-bottom-nav fixed bottom-2.5 left-2.5 right-2.5 z-40 flex items-center justify-around px-1.5 py-1.5 md:hidden"
        >
          {(
            [
              { id: 'home', label: 'Keşfet', icon: 'home' },
              { id: 'quran', label: "Kur'an", icon: 'book' },
              { id: 'tefsir', label: 'Tefsir', icon: 'layers' },
              { id: 'hadis', label: 'Hadis', icon: 'scroll' }
            ] as const
          ).map((item) => {
            const active = activeId === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-label={`Mobil ${item.label}`}
                onClick={() => {
                  setMobileDrawerOpen(false)
                  selectSection(item.id)
                }}
                className={`flex flex-col items-center gap-0.5 rounded-full px-3 py-1 text-[10px] font-medium transition cursor-pointer ${
                  active ? 'island-link--active' : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                <NavIcon icon={item.icon} />
                <span>{item.label}</span>
              </button>
            )
          })}
          <button
            type="button"
            aria-label="Mobil Tüm İlimler Menüsü"
            aria-expanded={mobileDrawerOpen}
            onClick={() => setMobileDrawerOpen((v) => !v)}
            className={`flex flex-col items-center gap-0.5 rounded-full px-3 py-1 text-[10px] font-medium transition cursor-pointer ${
              mobileDrawerOpen ? 'island-link--active' : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            <NavIcon icon="panel" />
            <span>Menü</span>
          </button>
        </nav>
      )}
      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        activeSection={activeId}
        theme={theme}
      />
    </div>
  )
}
