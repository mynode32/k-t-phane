import { useEffect, useState } from 'react'
import { AdminUsersModal } from './AdminUsersModal'
import { THEME_CATALOG, useTheme, type Theme, type DesignStyle } from '../useTheme'
import { useArabicZoom } from '../useArabicZoom'
import { CONTENT_PACKAGES, detectPlatform } from '../platform/libraryClient'
import {
  checkAndApplyNativeOtaUpdate,
  downloadNativeLibraryDb,
  getNativeLibraryStatus,
  getNativeOtaStatus,
  getOtaUpdateUrl,
  importNativeDatabaseFiles,
  isAndroidNativeApp,
  resetNativeOtaUpdate,
  setOtaUpdateUrl,
  type NativeLibraryStatus,
  type NativeOtaStatus
} from '../platform/capacitorSqliteBridge'
import QRCode from 'qrcode'
import {
  buildWifiSyncQrUrl,
  collectSyncBundle,
  getWifiSyncUrl,
  mergeSyncBundle,
  parseSyncBundle,
  setWifiSyncUrl
} from '../utils/syncBundle'
import {
  getLicenseStats,
  OPEN_CORE_ONLY_SETTING_KEY,
  SOURCE_LICENSES
} from '../utils/sourceLicenses'
import {
  checkApiHealth,
  exportLocalUserData,
  getApiBaseUrl,
  getApiToken,
  importLocalUserData,
  setApiBaseUrl,
  setApiToken
} from '../platform/webApiBridge'

const SHORTCUTS: { keys: string; desc: string }[] = [
  { keys: 'Ctrl + K', desc: 'Genel aramayı aç' },
  { keys: 'Ctrl + J', desc: 'Hızlı asistan çekmecesini aç/kapat' },
  { keys: 'F9', desc: 'Odak okuma modunu aç/kapat' },
  { keys: 'Esc', desc: 'Açık panel veya çekmeceyi kapat' },
  { keys: 'Enter / Shift + Enter', desc: 'Asistanda gönder / yeni satır' }
]

interface SettingsProps {
  theme?: Theme
  onThemeChange?: (theme: Theme) => void
  designStyle?: DesignStyle
  onDesignStyleChange?: (style: DesignStyle) => void
  zoom?: number
  onZoomIn?: () => void
  onZoomOut?: () => void
  onZoomReset?: () => void
  readingZoom?: number
  onReadingZoomIn?: () => void
  onReadingZoomOut?: () => void
  onReadingZoomReset?: () => void
  onReplayLaunchAnimation?: () => void
  onOpenFeedback?: () => void
  onOpenWhatsNew?: () => void
}

export function Settings(props: SettingsProps = {}): React.JSX.Element {
  const internalTheme = useTheme()
  const internalZoom = useArabicZoom()

  const activeTheme = props.theme ?? internalTheme.theme
  const setTheme = props.onThemeChange ?? internalTheme.setTheme
  const zoom = props.zoom ?? internalZoom.zoom
  const zoomIn = props.onZoomIn ?? internalZoom.zoomIn
  const zoomOut = props.onZoomOut ?? internalZoom.zoomOut
  const resetZoom = props.onZoomReset ?? internalZoom.reset
  const readingZoom = props.readingZoom ?? internalZoom.readingZoom
  const readingZoomIn = props.onReadingZoomIn ?? internalZoom.readingZoomIn
  const readingZoomOut = props.onReadingZoomOut ?? internalZoom.readingZoomOut
  const resetReadingZoom = props.onReadingZoomReset ?? internalZoom.resetReadingZoom

  const [dataDir, setDataDir] = useState('')
  const [version, setVersion] = useState('')
  const [adminTapCount, setAdminTapCount] = useState(0)
  const [adminOpen, setAdminOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const [cloudBaseUrl, setCloudBaseUrl] = useState('https://evren-llmapi.ssyz.org.tr/v1/chat/completions')
  const [cloudApiKey, setCloudApiKey] = useState('')
  const [cloudModel, setCloudModel] = useState('auto')
  const [showApiKey, setShowApiKey] = useState(false)
  const [aiSavedFlash, setAiSavedFlash] = useState(false)
  const [aiActionMsg, setAiActionMsg] = useState<{ kind: 'ok' | 'err' | 'info'; text: string } | null>(null)
  const [evrenTermsBox, setEvrenTermsBox] = useState<{
    version: number
    text: string
    loading: boolean
    accepting: boolean
  } | null>(null)
  const [localModels, setLocalModels] = useState<string[]>([])

  const [autoBackupDir, setAutoBackupDir] = useState<string | null>(null)
  const [lastAutoBackup, setLastAutoBackup] = useState<string | null>(null)

  const [apiUrl, setApiUrl] = useState(() => getApiBaseUrl())
  const [apiToken, setApiTokenState] = useState(() => getApiToken())
  const [apiStatus, setApiStatus] = useState<string | null>(null)
  const [testingApi, setTestingApi] = useState(false)
  const [nativeDbStatus, setNativeDbStatus] = useState<NativeLibraryStatus | null>(null)
  const [importingDb, setImportingDb] = useState(false)
  const [dbActionMsg, setDbActionMsg] = useState<{ kind: 'ok' | 'err' | 'info'; text: string } | null>(null)
  const [otaUrl, setOtaUrlState] = useState(() => getOtaUpdateUrl())
  const [wifiSyncUrl, setWifiSyncUrlState] = useState(() => getWifiSyncUrl())
  const [otaStatus, setOtaStatus] = useState<NativeOtaStatus | null>(null)
  const [otaBusy, setOtaBusy] = useState(false)
  const [otaMessage, setOtaMessage] = useState<string | null>(null)
  const [tefsirDlProgress, setTefsirDlProgress] = useState<{ receivedMb: number; totalMb: number; percent: number } | null>(null)
  const [syncBusy, setSyncBusy] = useState(false)
  const [syncMsg, setSyncMsg] = useState<string | null>(null)
  const [showSyncQr, setShowSyncQr] = useState(false)
  const [syncQrSvg, setSyncQrSvg] = useState<string | null>(null)
  const [openCoreOnly, setOpenCoreOnly] = useState(false)
  const [desktopUpdateMsg, setDesktopUpdateMsg] = useState<string | null>(null)
  const [desktopUpdateReady, setDesktopUpdateReady] = useState(false)
  const [packUpdates, setPackUpdates] = useState<('core' | 'tefsir')[]>([])
  const [desktopDlProgress, setDesktopDlProgress] = useState<{
    pack: string
    percent: number
    message: string
    receivedMb: number
    totalMb: number
  } | null>(null)

  useEffect(() => {
    const unsub1 =
      typeof window.api?.onDesktopUpdateStatus === 'function'
        ? window.api.onDesktopUpdateStatus((st) => {
            if (st.message) setDesktopUpdateMsg(st.message)
            if (st.state === 'downloaded') setDesktopUpdateReady(true)
          })
        : undefined
    const unsub2 =
      typeof window.api?.onLibraryDownloadProgress === 'function'
        ? window.api.onLibraryDownloadProgress((p) => {
            setDesktopDlProgress(p)
            if (p.phase === 'done') {
              setMessage(p.message)
              setPackUpdates((u) => u.filter((x) => x !== p.pack))
            }
          })
        : undefined
    return () => {
      unsub1?.()
      unsub2?.()
    }
  }, [])

  useEffect(() => {
    void window.api?.checkLibraryPackUpdates?.().then(setPackUpdates).catch(() => undefined)
  }, [])

  useEffect(() => {
    if (isAndroidNativeApp()) {
      getNativeLibraryStatus().then(setNativeDbStatus).catch(() => null)
      getNativeOtaStatus().then(setOtaStatus).catch(() => null)
    }
  }, [])

  useEffect(() => {
    if (typeof window.api?.getDataDir === 'function') {
      window.api.getDataDir().then(setDataDir)
    }
    if (typeof window.api?.getAppVersion === 'function') {
      window.api.getAppVersion().then(setVersion)
    }
    if (typeof window.api?.getSetting === 'function') {
      Promise.all([
        window.api.getSetting('ai:cloud-base-url'),
        window.api.getSetting('ai:cloud-api-key'),
        window.api.getSetting('ai:cloud-model'),
        window.api.getSetting('backup:auto_dir'),
        window.api.getSetting('backup:last_auto_backup'),
        window.api.getSetting(OPEN_CORE_ONLY_SETTING_KEY)
      ]).then(([url, key, model, autoDir, lastBackup, openCoreRaw]) => {
        setCloudBaseUrl(url?.trim() || 'https://evren-llmapi.ssyz.org.tr/v1/chat/completions')
        setCloudApiKey(key ?? '')
        setCloudModel(model?.trim() || 'auto')
        setAutoBackupDir(autoDir || null)
        setLastAutoBackup(lastBackup || null)
        setOpenCoreOnly(openCoreRaw === 'true')
      })
    }
    if (typeof window.api?.listAiModels === 'function') {
      window.api
        .listAiModels()
        .then((models) => setLocalModels(models.map((m) => m.name)))
        .catch(() => setLocalModels([]))
    }
  }, [])

  useEffect(() => {
    if (!showSyncQr) return
    let alive = true
    const base = (wifiSyncUrl.trim() || 'http://192.168.1.100:8765').replace(/\/+$/, '')
    QRCode.toString(buildWifiSyncQrUrl(base), { type: 'svg', margin: 1, width: 176 })
      .then((svg) => {
        if (alive) setSyncQrSvg(svg)
      })
      .catch(() => {
        if (alive) setSyncQrSvg(null)
      })
    return () => {
      alive = false
    }
  }, [showSyncQr, wifiSyncUrl])

  async function toggleOpenCoreOnly(): Promise<void> {
    const next = !openCoreOnly
    setOpenCoreOnly(next)
    if (typeof window.api?.setSetting === 'function') {
      await window.api.setSetting(OPEN_CORE_ONLY_SETTING_KEY, String(next)).catch(() => undefined)
    }
    setMessage(
      next
        ? 'Yalnızca Açık Lisanslı Çekirdek modu etkinleştirildi (mağaza / genel dağıtım önizlemesi).'
        : 'Tam kütüphane modu (Açık Çekirdek + Kişisel Çalışma Paketi) etkin.'
    )
  }

  async function changeDataDir(): Promise<void> {
    if (typeof window.api?.pickDataDir !== 'function') return
    setBusy(true)
    setMessage(null)
    try {
      const picked = await window.api.pickDataDir()
      if (picked) {
        setDataDir(picked)
        setMessage('Veri klasörü değiştirildi; kütüphane yeniden yüklendi.')
      } else {
        setMessage('Veri klasörü değiştirilmedi.')
      }
    } finally {
      setBusy(false)
    }
  }

  async function backupUserDb(): Promise<void> {
    if (typeof window.api?.backupUserDb !== 'function') return
    setBusy(true)
    setMessage(null)
    try {
      const saved = await window.api.backupUserDb()
      setMessage(saved ? `Notlar ve ilerleme yedeklendi: ${saved}` : 'Yedekleme iptal edildi.')
    } catch (error) {
      setMessage(`Yedekleme başarısız: ${error instanceof Error ? error.message : String(error)}`)
    } finally {
      setBusy(false)
    }
  }

  async function pickBackupFolder(): Promise<void> {
    if (typeof window.api?.pickBackupDir !== 'function') return
    const dir = await window.api.pickBackupDir()
    if (dir) {
      setAutoBackupDir(dir)
      await window.api.setSetting('backup:auto_dir', dir)
      setMessage(`Otomatik yedekleme klasörü ayarlandı: ${dir}`)
    }
  }

  async function runBackupNow(): Promise<void> {
    if (typeof window.api?.runAutoBackup !== 'function') return
    setBusy(true)
    setMessage(null)
    try {
      const res = await window.api.runAutoBackup(autoBackupDir || undefined)
      setLastAutoBackup(new Date().toISOString())
      setMessage(`Yedekleme başarıyla tamamlandı: ${res}`)
    } catch (error) {
      setMessage(`Yedekleme başarısız: ${error instanceof Error ? error.message : String(error)}`)
    } finally {
      setBusy(false)
    }
  }

  async function saveAiSettings(): Promise<void> {
    if (typeof window.api?.setSetting !== 'function') return
    setBusy(true)
    try {
      const cleanKey = cloudApiKey
        .trim()
        .replace(/^["'`]+|["'`]+$/g, '')
        .replace(/^bearer\s+/i, '')
        .replace(/\s+/g, '')
      setCloudApiKey(cleanKey)
      await Promise.all([
        window.api.setSetting('ai:cloud-base-url', 'https://evren-llmapi.ssyz.org.tr/v1/chat/completions'),
        window.api.setSetting('ai:cloud-api-key', cleanKey),
        window.api.setSetting('ai:cloud-model', 'auto')
      ])
      setCloudBaseUrl('https://evren-llmapi.ssyz.org.tr/v1/chat/completions')
      setCloudModel('auto')
      setMessage('Evren API anahtarı kaydedildi.')
      setAiActionMsg({
        kind: 'ok',
        text: cleanKey ? '✓ Evren API anahtarı kaydedildi.' : '✓ Evren API anahtarı temizlendi.'
      })
      setAiSavedFlash(true)
      setTimeout(() => setAiSavedFlash(false), 2600)
    } catch (err) {
      setAiActionMsg({
        kind: 'err',
        text: `Kaydetme hatası: ${err instanceof Error ? err.message : String(err)}`
      })
    } finally {
      setBusy(false)
    }
  }

  async function openEvrenTermsPrompt(versionHint = 1): Promise<void> {
    const cleanKey = cloudApiKey
      .trim()
      .replace(/^["'`]+|["'`]+$/g, '')
      .replace(/^bearer\s+/i, '')
      .replace(/\s+/g, '')
    const base = cloudBaseUrl.trim() || 'https://evren-llmapi.ssyz.org.tr/v1/chat/completions'
    setEvrenTermsBox({ version: versionHint, text: '', loading: true, accepting: false })
    try {
      if (typeof window.api?.getEvrenTermsText === 'function') {
        const res = await window.api.getEvrenTermsText(base, cleanKey)
        setEvrenTermsBox({ version: res.version || versionHint, text: res.text, loading: false, accepting: false })
      } else {
        setEvrenTermsBox({
          version: versionHint,
          text: 'Evren API kullanım şartları (v' + versionHint + ') onaylanması gerekiyor.',
          loading: false,
          accepting: false
        })
      }
    } catch (err) {
      setEvrenTermsBox({
        version: versionHint,
        text: `Şart metni yüklenemedi: ${err instanceof Error ? err.message : String(err)}`,
        loading: false,
        accepting: false
      })
    }
  }

  async function runEvrenTest(): Promise<void> {
    setBusy(true)
    setAiActionMsg({ kind: 'info', text: 'Evren API test ediliyor…' })
    setMessage('Evren API test ediliyor…')
    try {
      await saveAiSettings()
      const reply = await window.api.aiChatStream(
        cloudModel.trim() || 'auto',
        [{ role: 'user', content: 'Sadece "Bağlantı başarılı" yaz.' }],
        'cloud',
        {
          baseUrl: cloudBaseUrl.trim() || 'https://evren-llmapi.ssyz.org.tr/v1/chat/completions',
          apiKey: cloudApiKey.trim()
        }
      )
      const okText = `✓ Evren API Çalışıyor — Yanıt: "${(reply || 'Tamam').trim().slice(0, 80)}"`
      setMessage(okText)
      setAiActionMsg({ kind: 'ok', text: okText })
      setEvrenTermsBox(null)
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      if (/EVREN_TERMS_REQUIRED|kullan[ıi]m\s*[şs]art|\/v1\/terms/i.test(msg)) {
        const m = msg.match(/"version"\s*:\s*(\d+)|v(\d+)/i)
        const ver = Number(m?.[1] ?? m?.[2] ?? 1) || 1
        setAiActionMsg({
          kind: 'err',
          text: `Evren API kullanım şartlarının (v${ver}) onaylanması gerekiyor. Aşağıdan okuyup tek tıkla onaylayabilirsin.`
        })
        void openEvrenTermsPrompt(ver)
      } else {
        setMessage(`Evren API Hatası: ${msg}`)
        setAiActionMsg({ kind: 'err', text: `Evren API Hatası: ${msg}` })
      }
    } finally {
      setBusy(false)
    }
  }

  async function acceptEvrenTermsAndRetest(): Promise<void> {
    if (!evrenTermsBox || typeof window.api?.acceptEvrenTerms !== 'function') return
    setEvrenTermsBox((cur) => (cur ? { ...cur, accepting: true } : null))
    try {
      const base = cloudBaseUrl.trim() || 'https://evren-llmapi.ssyz.org.tr/v1/chat/completions'
      const cleanKey = cloudApiKey
        .trim()
        .replace(/^["'`]+|["'`]+$/g, '')
        .replace(/^bearer\s+/i, '')
        .replace(/\s+/g, '')
      await window.api.acceptEvrenTerms(base, cleanKey, evrenTermsBox.version)
      setEvrenTermsBox(null)
      setAiActionMsg({ kind: 'ok', text: `✓ Evren kullanım şartları (v${evrenTermsBox.version}) onaylandı! Bağlantı test ediliyor…` })
      await runEvrenTest()
    } catch (err) {
      setEvrenTermsBox((cur) => (cur ? { ...cur, accepting: false } : null))
      setAiActionMsg({
        kind: 'err',
        text: `Şartlar onaylanamadı: ${err instanceof Error ? err.message : String(err)}`
      })
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      <div className="border-b border-stone-200 pb-4">
        <h1 className="font-serif text-2xl font-medium tracking-tight text-stone-900">Ayarlar</h1>
        <p className="mt-1 text-sm text-stone-500">
          Okuma teması, yazı boyutları, yapay zekâ bağlantısı ve yerel veri yedekleme.
        </p>
      </div>

      {/* 1. Tema */}
      <section className="home-card p-5">
        <h2 className="text-sm font-semibold text-stone-900">Okuma Teması</h2>
        <p className="mt-1 text-xs text-stone-500">
          Okuma görünümünüz için bir tema seçiniz — 7 farklı gündüz ve gece paleti tüm ekranlara anında uygulanır.
        </p>
        <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {THEME_CATALOG.map((t) => {
            const active = activeTheme === t.id
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTheme(t.id)}
                style={{
                  backgroundColor: t.previewBg,
                  color: t.previewText,
                  borderColor: active ? t.accentPrimary : t.borderColor
                }}
                className={`relative flex flex-col items-center justify-center rounded-2xl border-2 px-3 py-3.5 text-center transition hover:brightness-95 cursor-pointer ${
                  active ? 'shadow-md' : ''
                }`}
              >
                <span className="font-serif text-sm font-semibold leading-tight">{t.label}</span>
                <span className="mt-1 text-xs italic opacity-90">
                  Bu{' '}
                  <strong style={{ color: t.accentPrimary, fontWeight: 600 }}>örnek</strong>{' '}
                  bir{' '}
                  <strong style={{ color: t.accentSecondary, fontWeight: 600 }}>metindir.</strong>
                </span>
                {active && (
                  <span
                    aria-label="Aktif tema"
                    style={{ color: t.accentPrimary }}
                    className="absolute right-2.5 top-2 text-sm font-bold"
                  >
                    ✓
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* 2. Tipografi */}
      <section className="home-card p-5">
        <h2 className="text-sm font-semibold text-stone-900">Okuma Tipografisi</h2>
        <p className="mt-1 text-xs text-stone-500">
          Arapça (Amiri) ve Türkçe metin ölçekleri tüm kütüphane genelinde eşzamanlı güncellenir.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-700">Arapça Hat</span>
              <span className="font-mono text-xs font-semibold text-rubric-700">{Math.round(zoom * 100)}%</span>
            </div>
            <p dir="rtl" className="my-3 font-arabic text-stone-900" style={{ fontSize: 'var(--arabic-page)' }}>
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={zoomOut}
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium hover:bg-stone-100 cursor-pointer"
              >
                − Küçült
              </button>
              <button
                type="button"
                onClick={resetZoom}
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs text-stone-600 hover:bg-stone-100 cursor-pointer"
              >
                Sıfırla
              </button>
              <button
                type="button"
                onClick={zoomIn}
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium hover:bg-stone-100 cursor-pointer"
              >
                + Büyüt
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-700">Türkçe Metin</span>
              <span className="font-mono text-xs font-semibold text-rubric-700">{Math.round(readingZoom * 100)}%</span>
            </div>
            <p className="my-3 text-stone-800 leading-relaxed" style={{ fontSize: `calc(0.95rem * ${readingZoom})` }}>
              İlim tahsili ve klasik eser okumaları için örnek Türkçe paragraf boyutu.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={readingZoomOut}
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium hover:bg-stone-100 cursor-pointer"
              >
                − Küçült
              </button>
              <button
                type="button"
                onClick={resetReadingZoom}
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs text-stone-600 hover:bg-stone-100 cursor-pointer"
              >
                Sıfırla
              </button>
              <button
                type="button"
                onClick={readingZoomIn}
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium hover:bg-stone-100 cursor-pointer"
              >
                + Büyüt
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Yapay Zekâ */}
      <section className="home-card p-5">
        <h2 className="text-sm font-semibold text-stone-900">Yapay Zekâ (Ollama & Bulut API)</h2>
        <p className="mt-1 text-xs text-stone-500">
          Yerel Ollama modelleri otomatik algılanır ({localModels.length > 0 ? `Algılanan: ${localModels.join(', ')}` : 'Çevrimdışı veya model yok'}).
          Sadece <strong>evren.ssyz.org.tr</strong> (LLM Çıkarımı) bölümünden aldığınız <code>evren_llm_...</code> API anahtarını girmeniz yeterlidir. Adres ve model otomatik ayarlanır.
        </p>
        <div className="mt-3.5 max-w-xl">
          <label className="block text-xs font-medium text-stone-700">
            Evren API Anahtarı
            <div className="mt-1 flex items-center gap-2">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={cloudApiKey}
                onChange={(e) => setCloudApiKey(e.target.value)}
                placeholder="evren_llm_..."
                className="flex-1 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-900"
              />
              <button
                type="button"
                onClick={() => setShowApiKey((v) => !v)}
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-xs font-medium text-stone-600 hover:bg-stone-50 cursor-pointer"
              >
                {showApiKey ? 'Gizle' : 'Göster'}
              </button>
            </div>
          </label>
        </div>
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void saveAiSettings()}
            disabled={busy}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer transition ${
              aiSavedFlash ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rubric-700 hover:bg-rubric-800'
            }`}
          >
            {aiSavedFlash ? '✓ Kaydedildi' : 'Ayarları Kaydet'}
          </button>
          <button
            type="button"
            disabled={busy || !cloudApiKey.trim()}
            onClick={() => void runEvrenTest()}
            className="rounded-lg border border-emerald-600/40 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 cursor-pointer"
          >
            Evren API’yi Test Et
          </button>
        </div>

        {aiActionMsg && (
          <p
            role="status"
            className={`mt-3 rounded-xl border px-3 py-2 text-xs font-medium ${
              aiActionMsg.kind === 'ok'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : aiActionMsg.kind === 'err'
                  ? 'border-red-300 bg-red-50 text-red-900'
                  : 'border-stone-200 bg-stone-50 text-stone-700'
            }`}
          >
            {aiActionMsg.text}
          </p>
        )}

        {evrenTermsBox && (
          <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-amber-950">
                Evren API Kullanım Şartları (v{evrenTermsBox.version})
              </p>
              <button
                type="button"
                onClick={() => setEvrenTermsBox(null)}
                className="text-xs text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                Kapat
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-lg border border-amber-200 bg-white p-3 text-xs leading-relaxed text-stone-800">
              {evrenTermsBox.loading ? 'Kullanım şartları metni Evren API’den getiriliyor…' : evrenTermsBox.text}
            </div>
            <button
              type="button"
              disabled={evrenTermsBox.loading || evrenTermsBox.accepting}
              onClick={() => void acceptEvrenTermsAndRetest()}
              className="rounded-lg bg-rubric-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rubric-800 disabled:opacity-50 cursor-pointer"
            >
              {evrenTermsBox.accepting
                ? 'Onaylanıyor…'
                : `Okudum, Kullanım Şartlarını Onayla (v${evrenTermsBox.version}) ve Test Et`}
            </button>
          </div>
        )}
      </section>

      {/* 4. Veri & Yedekleme */}
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="home-card p-5">
          <h2 className="text-sm font-semibold text-stone-900">Kütüphane Verisi</h2>
          <p className="mt-1 text-xs text-stone-500">
            Veritabanları (<code>library/*.db</code>) ve kullanıcı verisi (<code>user.db</code>) bu dizinde tutulur.
          </p>
          <p className="mt-2.5 break-all rounded-lg bg-stone-100 px-2.5 py-1.5 font-mono text-[11px] text-stone-700">
            {dataDir || '(bilinmiyor)'}
          </p>
          <button
            type="button"
            onClick={changeDataDir}
            disabled={busy}
            className="mt-3 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100 disabled:opacity-50 cursor-pointer"
          >
            Veri Klasörünü Değiştir
          </button>
        </section>

        <section className="home-card p-5">
          <h2 className="text-sm font-semibold text-stone-900">Yedekleme</h2>
          <p className="mt-1 text-xs text-stone-500">
            Notlar, yer imleri, okuma ilerlemesi ve hatim kayıtları <code>user.db</code> içinde saklanır.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={backupUserDb}
              disabled={busy}
              className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100 disabled:opacity-50 cursor-pointer"
            >
              Manuel Yedek Al
            </button>
            <button
              type="button"
              onClick={pickBackupFolder}
              disabled={busy}
              className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100 disabled:opacity-50 cursor-pointer"
            >
              Klasör Seç
            </button>
            {autoBackupDir && (
              <button
                type="button"
                onClick={runBackupNow}
                disabled={busy}
                className="rounded-lg bg-rubric-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rubric-700 disabled:opacity-50 cursor-pointer"
              >
                Şimdi Yedekle
              </button>
            )}
          </div>
          {autoBackupDir && (
            <p className="mt-2.5 break-all rounded-lg bg-stone-100 px-2.5 py-1.5 font-mono text-[11px] text-stone-600">
              {autoBackupDir}
            </p>
          )}
          {lastAutoBackup && (
            <p className="mt-1.5 text-[11px] text-rubric-700 font-medium">
              Son yedek: {new Date(lastAutoBackup).toLocaleString('tr-TR')}
            </p>
          )}
        </section>
      </div>

      {/* Desktop GitHub Auto-Updater & Cloud Library Packs */}
      {detectPlatform() === 'electron' && (
        <section className="home-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-stone-900">
                Otomatik Güncelleme &amp; Çevrimdışı Kütüphane Paketleri (GitHub)
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                Uygulama her açılışta GitHub Releases üzerinden yeni sürümleri otomatik kontrol eder. Eksik veritabanlarını tek tıkla indirebilirsin.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  setDesktopUpdateMsg('GitHub kontrol ediliyor…')
                  await window.api.checkDesktopUpdate?.()
                }}
                className="rounded-lg bg-rubric-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rubric-800 cursor-pointer"
              >
                Güncellemeyi Denetle
              </button>
              {desktopUpdateReady && (
                <button
                  type="button"
                  onClick={() => void window.api.installDesktopUpdate?.()}
                  className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer"
                >
                  Yeniden Başlat ve Güncelle
                </button>
              )}
              <button
                type="button"
                disabled={desktopDlProgress?.percent !== undefined && desktopDlProgress.percent > 0 && desktopDlProgress.percent < 100}
                onClick={() => void window.api.downloadLibraryPack?.('tefsir')}
                className="rounded-lg border border-emerald-600/40 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 cursor-pointer"
              >
                38 Tefsir Paketini İndir (~686 MB)
              </button>
            </div>
          </div>
          {desktopUpdateMsg && <p className="text-xs font-medium text-rubric-700">{desktopUpdateMsg}</p>}
          {packUpdates.map((pack) => (
            <div key={pack} className="flex flex-wrap items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
              <span>{pack === 'core' ? 'Çekirdek kütüphane' : 'Tefsir paketi'} için yeni veri sürümü var.</span>
              <button
                type="button"
                onClick={() => void window.api.downloadLibraryPack?.(pack)}
                className="rounded-md bg-amber-600 px-2.5 py-1 font-semibold text-white hover:bg-amber-700 cursor-pointer"
              >
                Güncelle
              </button>
            </div>
          ))}
          {desktopDlProgress && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-600">
                <span>{desktopDlProgress.message}</span>
                {desktopDlProgress.totalMb > 0 && (
                  <span className="font-mono text-[11px]">
                    {desktopDlProgress.receivedMb} / {desktopDlProgress.totalMb} MB (%{desktopDlProgress.percent})
                  </span>
                )}
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{ width: `${desktopDlProgress.percent}%` }}
                />
              </div>
            </div>
          )}
        </section>
      )}

      {/* Android Çevrimdışı Veritabanı Yönetimi (APK Modu) */}
      {isAndroidNativeApp() && (
        <section className="home-card p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-stone-900">Android Çevrimdışı Kütüphane Dosyaları</h2>
              <p className="mt-1 text-xs text-stone-500">
                Kur&apos;an, 5 temel Türkçe Tefsir, Hadis, Hanefî Fıkhı, Siyer, Lügat ve Zikir APK içinde hazır gelir. İstersen 38 tefsirlik tam arşivi (3,19 GB <code>tefsir.db</code>) Wi-Fi&apos;dan indirebilir veya telefondan seçip ekleyebilirsin (ekstra ~3,5 GB boş alan gerekir).
              </p>
            </div>
            {typeof nativeDbStatus?.freeSpaceMb === 'number' && (
              <span
                className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                  nativeDbStatus.freeSpaceMb < 1024
                    ? 'border-red-300 bg-red-50 text-red-700'
                    : nativeDbStatus.freeSpaceMb < 3600
                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-800'
                }`}
              >
                Boş alan:{' '}
                {nativeDbStatus.freeSpaceMb >= 1024
                  ? `${(nativeDbStatus.freeSpaceMb / 1024).toFixed(2)} GB`
                  : `${nativeDbStatus.freeSpaceMb.toFixed(0)} MB`}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-[11px] font-medium text-stone-600">
              Yerel PC Wi-Fi Adresi (3,19 GB tefsir.db indirmek için)
              <input
                type="url"
                value={wifiSyncUrl}
                onChange={(e) => setWifiSyncUrlState(e.target.value)}
                onBlur={() => setWifiSyncUrl(wifiSyncUrl)}
                placeholder="http://192.168.1.100:8765"
                className="mt-1 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-900"
              />
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={tefsirDlProgress !== null}
                onClick={async () => {
                  const target = wifiSyncUrl.trim().replace(/\/+$/, '') || 'http://192.168.1.100:8765'
                  setWifiSyncUrl(target)
                  setTefsirDlProgress({ receivedMb: 0, totalMb: 3266, percent: 0 })
                  setDbActionMsg({ kind: 'info', text: `${target}/tefsir.db adresinden indiriliyor…` })
                  try {
                    const res = await downloadNativeLibraryDb(target, 'tefsir', (info) => {
                      setTefsirDlProgress({ receivedMb: info.receivedMb, totalMb: info.totalMb, percent: info.percent })
                    })
                    const st = await getNativeLibraryStatus()
                    setNativeDbStatus(st)
                    setDbActionMsg(
                      res.downloaded
                        ? {
                            kind: 'ok',
                            text: `tefsir.db Wi-Fi üzerinden indirildi (${res.sizeMb >= 1024 ? `${(res.sizeMb / 1024).toFixed(2)} GB` : `${res.sizeMb} MB`}) — 38 tefsir çevrimdışı hazır!`
                          }
                        : { kind: 'err', text: 'İndirme tamamlanamadı.' }
                    )
                  } catch (err) {
                    setDbActionMsg({
                      kind: 'err',
                      text: err instanceof Error ? err.message : String(err)
                    })
                  } finally {
                    setTefsirDlProgress(null)
                  }
                }}
                className="rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
              >
                {tefsirDlProgress
                  ? `İndiriliyor %${tefsirDlProgress.percent} (${tefsirDlProgress.receivedMb} MB)`
                  : 'Wi-Fi’dan 3,19 GB tefsir.db İndir'}
              </button>
              <button
                type="button"
                disabled={importingDb || tefsirDlProgress !== null}
                onClick={async () => {
                  setImportingDb(true)
                  setDbActionMsg({ kind: 'info', text: 'Seçilen dosya kopyalanıyor, lütfen bekleyin…' })
                  try {
                    const imported = await importNativeDatabaseFiles()
                    const st = await getNativeLibraryStatus()
                    setNativeDbStatus(st)
                    setDbActionMsg(
                      imported.length > 0
                        ? { kind: 'ok', text: `Başarıyla içe aktarıldı: ${imported.join(', ')}` }
                        : { kind: 'info', text: 'Dosya seçimi iptal edildi.' }
                    )
                  } catch (err) {
                    const st = await getNativeLibraryStatus().catch(() => null)
                    if (st) setNativeDbStatus(st)
                    setDbActionMsg({
                      kind: 'err',
                      text: `İçe aktarma hatası: ${err instanceof Error ? err.message : String(err)}`
                    })
                  } finally {
                    setImportingDb(false)
                  }
                }}
                className="rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-50 cursor-pointer"
              >
                {importingDb ? 'Kopyalanıyor…' : 'Dosyadan İçe Aktar'}
              </button>
            </div>
          </div>

          {dbActionMsg && (
            <div
              role="status"
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                dbActionMsg.kind === 'err'
                  ? 'border-red-300 bg-red-50 text-red-800'
                  : dbActionMsg.kind === 'ok'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-stone-200 bg-stone-50 text-stone-700'
              }`}
            >
              {dbActionMsg.text}
            </div>
          )}

          {tefsirDlProgress && (
            <div className="space-y-1">
              <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
                <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${tefsirDlProgress.percent}%` }} />
              </div>
              <p className="text-[11px] text-stone-500">
                {tefsirDlProgress.receivedMb} MB / {tefsirDlProgress.totalMb || 3266} MB (%{tefsirDlProgress.percent})
              </p>
            </div>
          )}

          {nativeDbStatus && (
            <div className="grid gap-2 sm:grid-cols-2">
              {Object.entries(nativeDbStatus.files).map(([name, info]) => (
                <div
                  key={name}
                  className="flex items-center justify-between rounded-lg border border-stone-200 bg-stone-50/70 px-3 py-2 text-xs"
                >
                  <span className="font-mono font-semibold text-stone-800">{name}.db</span>
                  {info.exists ? (
                    <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      Kurulu ({info.sizeMb >= 1000 ? `${(info.sizeMb / 1024).toFixed(2)} GB` : `${info.sizeMb} MB`})
                    </span>
                  ) : (
                    <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                      İçe Aktarılabilir
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Android Otomatik Arayüz Güncellemesi (OTA — APK yeniden kurmadan 1.5 MB güncelleme) */}
      {isAndroidNativeApp() && (
        <section className="home-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-stone-900">Otomatik Güncelleme (OTA)</h2>
              <p className="mt-1 text-xs text-stone-500">
                APK&apos;yı tekrar indirip kurmadan sadece yeni arayüzü (~1,5 MB) otomatik indirir. Kitapların (571 MB) ve notların telefonda aynen kalır.
              </p>
            </div>
            <span className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-0.5 font-mono text-[10px] text-stone-600">
              {otaStatus?.isCustomBundle ? `OTA: ${otaStatus.activeBuildId.slice(0, 16)}` : 'Yerleşik APK Sürümü'}
            </span>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-stone-600">
              Güncelleme Adresi (Vercel veya PC Wi-Fi adresi)
            </label>
            <input
              type="url"
              value={otaUrl}
              onChange={(e) => setOtaUrlState(e.target.value)}
              placeholder="https://kutuphanem.vercel.app veya http://192.168.1.100:8765"
              className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-900"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={otaBusy}
              onClick={async () => {
                setOtaBusy(true)
                setOtaMessage(null)
                setOtaUpdateUrl(otaUrl)
                try {
                  const res = await checkAndApplyNativeOtaUpdate(otaUrl, true)
                  if (res?.updated) {
                    setOtaMessage(`Güncelleme indirildi (${res.buildId}) — yeni arayüz yükleniyor…`)
                  } else if (res?.alreadyLatest) {
                    setOtaMessage('Uygulama zaten en güncel sürümde.')
                  }
                } catch (err) {
                  setOtaMessage(`Güncelleme alınamadı: ${err instanceof Error ? err.message : String(err)}`)
                } finally {
                  setOtaBusy(false)
                }
              }}
              className="rounded-lg bg-rubric-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rubric-800 disabled:opacity-50 cursor-pointer"
            >
              {otaBusy ? 'Güncelleniyor…' : 'Şimdi Güncelle (OTA)'}
            </button>

            {otaStatus?.isCustomBundle && (
              <button
                type="button"
                disabled={otaBusy}
                onClick={async () => {
                  await resetNativeOtaUpdate()
                  setOtaMessage('Yerleşik APK arayüzüne dönülüyor…')
                }}
                className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                Fabrika Arayüzüne Dön
              </button>
            )}
          </div>

          {otaMessage && <p className="text-xs font-medium text-rubric-700">{otaMessage}</p>}
        </section>
      )}

      {/* PC ↔ Telefon Senkronizasyon (.kutuphanem Dosya + Wi-Fi QR Kod) */}
      <section className="home-card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-stone-900">
              PC ↔ Telefon Senkronizasyon (.kutuphanem &amp; Wi-Fi QR)
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              Notların, yer imlerin, 30 cüz hatim karnen, okuma ilerlemen, günlük serin, SRS kartların ve Sûreni Bul kampların sunucusuz ve kayıpsız olarak cihazlar arasında taşınır.
            </p>
          </div>
          <span className="rounded-full border border-emerald-500/40 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
            Sıfır Sunucu · Tam Birleştirme
          </span>
        </div>

        {/* 1. Tek Dosya (.kutuphanem) Dışa / İçe Aktar */}
        <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 space-y-2.5">
          <p className="text-xs font-semibold text-stone-800">1. Tek Dosya (.kutuphanem) ile Aktarım</p>
          <p className="text-[11px] text-stone-500">
            WhatsApp, Bluetooth, USB veya bulut diskin üzerinden PC ve telefon arasında tek dosya gönderip mevcut verilerini silmeden birleştir.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={syncBusy}
              onClick={async () => {
                setSyncBusy(true)
                setSyncMsg(null)
                try {
                  const bundle = await collectSyncBundle()
                  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = `kutuphanem-senkron-${new Date().toISOString().slice(0, 10)}.kutuphanem`
                  a.click()
                  URL.revokeObjectURL(url)
                  setSyncMsg(
                    `Senkron paketi indirildi ✓ (${bundle.notes.length} not, ${bundle.bookmarks.length} yer imi, ${bundle.hatimCompletedJuzs.length} hatim cüzü)`
                  )
                } catch (err) {
                  setSyncMsg(`Dışa aktarılamadı: ${err instanceof Error ? err.message : String(err)}`)
                } finally {
                  setSyncBusy(false)
                }
              }}
              className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
            >
              .kutuphanem Dışa Aktar
            </button>

            <label className="rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100 cursor-pointer">
              .kutuphanem İçe Aktar &amp; Birleştir
              <input
                type="file"
                accept=".kutuphanem,.json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  setSyncBusy(true)
                  setSyncMsg(null)
                  file
                    .text()
                    .then(async (txt) => {
                      const bundle = parseSyncBundle(txt)
                      const res = await mergeSyncBundle(bundle)
                      setSyncMsg(
                        `Kayıpsız birleştirildi ✓ (+${res.notesAdded} not, +${res.bookmarksAdded} yer imi, +${res.hatimJuzsMerged} hatim cüzü, ${res.statsDaysMerged} seri günü)`
                      )
                    })
                    .catch((err) => {
                      setSyncMsg(`İçe aktarılamadı: ${err instanceof Error ? err.message : String(err)}`)
                    })
                    .finally(() => {
                      setSyncBusy(false)
                      e.target.value = ''
                    })
                }}
              />
            </label>
          </div>
        </div>

        {/* 2. Aynı Wi-Fi Üzerinde QR Kod ile Eşitleme */}
        <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-stone-800">2. Aynı Wi-Fi Üzerinde QR Kod ile Eşitleme</p>
            <button
              type="button"
              onClick={() => setShowSyncQr((v) => !v)}
              aria-pressed={showSyncQr}
              className="rounded-lg border border-rubric-600/40 bg-rubric-50 px-2.5 py-1 text-[11px] font-semibold text-rubric-800 hover:bg-rubric-100 cursor-pointer"
            >
              {showSyncQr ? 'QR Kodu Gizle' : 'Wi-Fi QR Kodu Göster'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="url"
              aria-label="Wi-Fi eşitleme sunucu adresi"
              value={wifiSyncUrl}
              onChange={(e) => {
                setWifiSyncUrlState(e.target.value)
                setWifiSyncUrl(e.target.value)
              }}
              placeholder="http://192.168.1.100:8765"
              className="flex-1 min-w-[200px] rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-900"
            />
            <button
              type="button"
              disabled={syncBusy}
              onClick={async () => {
                setSyncBusy(true)
                setSyncMsg(null)
                const base = (wifiSyncUrl.trim() || 'http://192.168.1.100:8765').replace(/\/+$/, '')
                try {
                  const bundle = await collectSyncBundle()
                  const res = await fetch(`${base}/api/sync/snapshot`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ data: bundle })
                  })
                  if (!res.ok) throw new Error(`HTTP ${res.status}`)
                  setSyncMsg(
                    `Wi-Fi sunucusuna gönderildi ✓ (${bundle.notes.length} not, ${bundle.bookmarks.length} yer imi, ${bundle.hatimCompletedJuzs.length} hatim cüzü)`
                  )
                } catch (err) {
                  setSyncMsg(`Gönderilemedi: ${err instanceof Error ? err.message : String(err)}`)
                } finally {
                  setSyncBusy(false)
                }
              }}
              className="rounded-lg bg-rubric-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rubric-800 disabled:opacity-50 cursor-pointer"
            >
              {syncBusy ? 'Eşitleniyor…' : 'Wi-Fi’ye Gönder (Push)'}
            </button>

            <button
              type="button"
              disabled={syncBusy}
              onClick={async () => {
                setSyncBusy(true)
                setSyncMsg(null)
                const base = (wifiSyncUrl.trim() || 'http://192.168.1.100:8765').replace(/\/+$/, '')
                try {
                  const res = await fetch(`${base}/api/sync/snapshot?t=${Date.now()}`)
                  if (!res.ok) throw new Error(`HTTP ${res.status}`)
                  const raw = await res.text()
                  const parsed = JSON.parse(raw) as { data?: Record<string, unknown> }
                  if (!parsed.data || Object.keys(parsed.data).length === 0) {
                    setSyncMsg('Wi-Fi sunucusunda henüz kayıtlı eşitleme paketi yok.')
                    return
                  }
                  const bundle = parseSyncBundle(raw)
                  const merged = await mergeSyncBundle(bundle)
                  setSyncMsg(
                    `Diğer cihazın verileri birleştirildi ✓ (+${merged.notesAdded} not, +${merged.bookmarksAdded} yer imi, +${merged.hatimJuzsMerged} hatim cüzü)`
                  )
                } catch (err) {
                  setSyncMsg(`Alınamadı: ${err instanceof Error ? err.message : String(err)}`)
                } finally {
                  setSyncBusy(false)
                }
              }}
              className="rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-50 cursor-pointer"
            >
              Wi-Fi’den Al &amp; Birleştir (Pull)
            </button>
          </div>

          {showSyncQr && (
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-stone-200 bg-white p-3.5">
              {syncQrSvg ? (
                <div
                  aria-label="Wi-Fi eşitleme QR kodu"
                  className="h-44 w-44 shrink-0 rounded-lg border border-stone-200 bg-white p-1.5"
                  dangerouslySetInnerHTML={{ __html: syncQrSvg }}
                />
              ) : (
                <div className="flex h-44 w-44 items-center justify-center rounded-lg border border-stone-200 text-xs text-stone-400">
                  QR hazırlanıyor…
                </div>
              )}
              <div className="min-w-0 flex-1 space-y-1.5 text-xs text-stone-600">
                <p className="font-semibold text-stone-900">Telefon kamerasıyla tara ve eşitle</p>
                <p>
                  Telefonunla aynı Wi-Fi ağındayken bu QR kodu okut; adres otomatik kaydedilir, ardından <strong>Wi-Fi’den Al &amp; Birleştir</strong> düğmesine bas.
                </p>
                <code className="block break-all rounded bg-stone-100 px-2 py-1 text-[10px] text-stone-700">
                  {buildWifiSyncQrUrl((wifiSyncUrl.trim() || 'http://192.168.1.100:8765').replace(/\/+$/, ''))}
                </code>
              </div>
            </div>
          )}
        </div>

        {syncMsg && <p className="text-xs font-medium text-rubric-700">{syncMsg}</p>}
      </section>

      {/* 5. Mobil / Web Sunucu Bağlantısı (Masaüstünde katlanır, Web/Mobilde açık) */}
      <details open={detectPlatform() !== 'electron'} className="home-card p-5">
        <summary className="cursor-pointer list-none flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-stone-900">
              Mobil / Web Kütüphane Sunucu Bağlantısı {detectPlatform() === 'electron' ? '▾' : ''}
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              {detectPlatform() === 'electron'
                ? 'Masaüstünde yerel SQLite veritabanı kullanılır; yalnızca harici Web/PWA sunucusu bağlayacaksanız açın.'
                : 'Web/PWA sürümünde 3,67 GB kütüphaneye erişmek için Kütüphane API sunucu adresini buraya girin.'}
            </p>
          </div>
          <span className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-0.5 text-[11px] font-medium text-stone-600">
            {detectPlatform() === 'electron' ? 'Masaüstü (Yerel SQLite)' : 'Web / Mobil PWA'}
          </span>
        </summary>

        <div className="mt-3 space-y-3">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-stone-600">API Sunucu Adresi (HTTPS)</label>
            <input
              type="url"
              placeholder="https://ornek.trycloudflare.com"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-stone-600">Erişim Anahtarı (İsteğe Bağlı)</label>
            <input
              type="password"
              placeholder="KUTUPHANEM_API_TOKEN (varsa)"
              value={apiToken}
              onChange={(e) => setApiTokenState(e.target.value)}
              className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={testingApi}
            onClick={async () => {
              setTestingApi(true)
              setApiStatus(null)
              setApiBaseUrl(apiUrl)
              setApiToken(apiToken)
              const health = await checkApiHealth(apiUrl)
              setTestingApi(false)
              if (health.ok) {
                setApiStatus(
                  `Bağlantı başarılı (v${health.version ?? '?'}) — ${health.surahs ?? 0} Sure, ${health.books ?? 0} Kitap, ${health.hadithBooks ?? 0} Hadis Mecmuası hazır.`
                )
              } else {
                setApiStatus(`Bağlantı başarısız: ${health.error ?? 'Sunucuya ulaşılamadı.'}`)
              }
            }}
            className="rounded-lg bg-rubric-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rubric-800 disabled:opacity-50 cursor-pointer"
          >
            {testingApi ? 'Test Ediliyor…' : 'Kaydet & Bağlantıyı Test Et'}
          </button>

          <button
            type="button"
            onClick={() => {
              const json = exportLocalUserData()
              const blob = new Blob([json], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `kutuphanem-mobil-yedek-${new Date().toISOString().slice(0, 10)}.json`
              a.click()
              URL.revokeObjectURL(url)
              setMessage('Yerel notlar, hatim ve zikir yedeği JSON olarak indirildi.')
            }}
            className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100 cursor-pointer"
          >
            Mobil Yedeği İndir (JSON)
          </button>

          <label className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100 cursor-pointer">
            Yedek Yükle
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (!file) return
                file.text().then((txt) => {
                  try {
                    const count = importLocalUserData(txt)
                    setMessage(`Yedek başarıyla yüklendi (${count} veri grubu geri getirildi).`)
                  } catch (err) {
                    setMessage(`Yedek yüklenemedi: ${err instanceof Error ? err.message : String(err)}`)
                  }
                })
              }}
            />
          </label>
        </div>

        {apiStatus && <p className="text-xs font-medium text-rubric-700">{apiStatus}</p>}
        </div>
      </details>

      {/* 6. Depolama & İçerik Paketleri (Mobil Hazırlık) */}
      <section className="home-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-stone-900">Depolama & İçerik Paketleri</h2>
            <p className="mt-1 text-xs text-stone-500">
              Masaüstünde tüm paketler çevrimdışı kurulu (3,67 GB). Mobil sürüme geçişte her paket isteğe bağlı indirilebilir modül olarak yapılandırılmıştır.
            </p>
          </div>
          <span className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-0.5 text-[11px] font-medium text-stone-600">
            Platform: {detectPlatform() === 'electron' ? 'Masaüstü (Electron)' : detectPlatform() === 'mobile' ? 'Mobil' : 'Web'}
          </span>
        </div>
        <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
          {CONTENT_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className="rounded-xl border border-stone-200 bg-stone-50/70 p-3 flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-stone-900">{pkg.name}</p>
                <span className="shrink-0 rounded bg-rubric-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-rubric-800">
                  {pkg.estimatedSizeMb >= 1000
                    ? `${(pkg.estimatedSizeMb / 1024).toFixed(2)} GB`
                    : `${pkg.estimatedSizeMb.toFixed(1)} MB`}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-stone-500">{pkg.description}</p>
              <div className="mt-1 flex items-center gap-2 text-[10px]">
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-medium text-emerald-700">
                  Masaüstünde Kurulu
                </span>
                {pkg.mobileDefault ? (
                  <span className="rounded bg-stone-200/70 px-1.5 py-0.5 text-stone-600">
                    Mobil Varsayılan
                  </span>
                ) : (
                  <span className="rounded bg-stone-200/50 px-1.5 py-0.5 text-stone-500">
                    İsteğe Bağlı Ek Paket
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Telif & Kaynak Lisansları (Açık Çekirdek / Kişisel Paket Ayrımı) */}
      <section className="home-card p-5 space-y-3.5" aria-label="Telif ve Kaynak Lisansları">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-stone-900">Telif &amp; Kaynak Lisansları (Dağıtım Netliği)</h2>
            <p className="mt-1 text-xs text-stone-500">
              Geniş dağıtım ve mağaza uyumluluğu için <strong>Açık Çekirdek (Kamu Malı / CC)</strong> ile <strong>Kişisel Çalışma Paketi</strong> kaynakları şeffaf biçimde ayrıştırılmıştır.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="rounded-full border border-emerald-500/40 bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-800">
              {getLicenseStats().openCoreCount} Açık Çekirdek
            </span>
            <span className="rounded-full border border-amber-500/40 bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-900">
              {getLicenseStats().personalPackCount} Kişisel Paket
            </span>
          </div>
        </div>

        <label className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs cursor-pointer">
          <div>
            <span className="font-semibold text-stone-900">Yalnızca Açık Lisanslı Çekirdek Modu</span>
            <p className="mt-0.5 text-[11px] text-stone-500">
              Etkinleştirildiğinde yalnızca kamu malı / açık lisanslı çekirdek kaynaklar (Tanzil, Klasik Arapça Tefsirler, Kütüb-i Tis‘a, Mecelle) esas alınır.
            </p>
          </div>
          <input
            type="checkbox"
            checked={openCoreOnly}
            onChange={() => void toggleOpenCoreOnly()}
            className="h-4 w-4 shrink-0 accent-emerald-700"
          />
        </label>

        <details className="rounded-xl border border-stone-200 bg-stone-50/60 px-3.5 py-2.5">
          <summary className="cursor-pointer text-xs font-semibold text-stone-800">
            Tüm Kaynak Telif &amp; Atıf Dökümünü Göster ({SOURCE_LICENSES.length} kaynak grubu) ▾
          </summary>
          <ul className="mt-3 space-y-2 text-xs">
            {SOURCE_LICENSES.map((src) => (
              <li key={src.id} className="rounded-lg border border-stone-200 bg-white p-3 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-stone-900">{src.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      src.tier === 'open_core'
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-amber-100 text-amber-950'
                    }`}
                  >
                    {src.tier === 'open_core' ? 'Açık Çekirdek' : 'Kişisel Paket'} · {src.licenseLabel}
                  </span>
                </div>
                <p className="text-[11px] text-stone-600">
                  <strong>Atıf:</strong> {src.attribution}
                </p>
                <p className="text-[11px] text-stone-500">{src.distributionNote}</p>
              </li>
            ))}
          </ul>
        </details>
      </section>

      {/* 8. Sürüm & Kısayollar */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="home-card p-5 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-stone-900">Sürüm &amp; Geri Bildirim</h2>
            <p
              onClick={() => {
                setAdminTapCount((c) => {
                  const next = c + 1
                  if (next >= 5) {
                    setAdminOpen(true)
                    return 0
                  }
                  return next
                })
              }}
              className="mt-1.5 text-sm text-stone-600 select-none cursor-default"
            >
              Kütüphanem {version || '…'}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Gördüğünüz bir hatayı veya eklenmesini istediğiniz bir özelliği tek tıkla geliştiriciye iletebilirsiniz.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {props.onOpenWhatsNew && (
              <button
                type="button"
                onClick={props.onOpenWhatsNew}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 transition cursor-pointer"
              >
                Neler Değişti? (v{version.replace(/-android$/i, '') || '0.2.1'})
              </button>
            )}
            {props.onOpenFeedback && (
              <button
                type="button"
                onClick={props.onOpenFeedback}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rubric-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rubric-800 transition cursor-pointer"
              >
                Geri Bildirim Gönder
              </button>
            )}
          </div>
        </section>

        <section className="home-card hidden md:block p-5">
          <h2 className="text-sm font-semibold text-stone-900">Klavye Kısayolları</h2>
          <ul className="mt-2.5 space-y-2 text-xs">
            {SHORTCUTS.map((s) => (
              <li key={s.keys} className="flex items-center justify-between gap-3">
                <kbd className="rounded-md border border-stone-200 bg-stone-50 px-2 py-0.5 font-mono text-[11px] text-stone-700">
                  {s.keys}
                </kbd>
                <span className="text-stone-600">{s.desc}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {message && <p className="text-sm font-medium text-rubric-700">{message}</p>}
      <AdminUsersModal open={adminOpen} onClose={() => setAdminOpen(false)} />
    </div>
  )
}
