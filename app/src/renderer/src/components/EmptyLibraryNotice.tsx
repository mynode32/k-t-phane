import { useEffect, useState } from 'react'
import type { LibraryPackProgress } from '../../../main/libraryDownloader'

interface EmptyLibraryNoticeProps {
  dataDir: string
}

export function EmptyLibraryNotice({ dataDir }: EmptyLibraryNoticeProps): React.JSX.Element {
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [dlProgress, setDlProgress] = useState<LibraryPackProgress | null>(null)
  const [dlBusy, setDlBusy] = useState(false)

  useEffect(() => {
    if (typeof window.api?.onLibraryDownloadProgress !== 'function') return
    return window.api.onLibraryDownloadProgress((p) => {
      setDlProgress(p)
      if (p.phase === 'done' && p.pack === 'core') {
        setTimeout(() => window.location.reload(), 900)
      }
    })
  }, [])

  async function handleDownloadPack(pack: 'core' | 'tefsir'): Promise<void> {
    if (typeof window.api?.downloadLibraryPack !== 'function') return
    setDlBusy(true)
    setErrorMsg(null)
    try {
      await window.api.downloadLibraryPack(pack)
      if (pack === 'core') {
        window.location.reload()
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err))
    } finally {
      setDlBusy(false)
    }
  }

  async function handlePickDir(): Promise<void> {
    if (!window.api.pickDataDir) return
    setLoading(true)
    setErrorMsg(null)
    try {
      const selected = await window.api.pickDataDir()
      if (selected) {
        window.location.reload()
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto my-8 max-w-3xl rounded-2xl border border-rubric-200 bg-rubric-50/70 p-7 shadow-lg space-y-5">
      <div>
        <span className="obsidian-pill obsidian-pill--emerald">İlk Kurulum · Tek Tıkla Hazır</span>
        <h2 className="mt-2 font-serif text-xl font-bold text-stone-900">
          Kütüphane henüz içe aktarılmamış — Veritabanlarını İndir ve Başla
        </h2>
        <p className="mt-1 text-xs text-stone-600 leading-relaxed">
          Kurulumdan sonra veritabanları bir kez indirilir ve sonrasında tamamen çevrimdışı (internetsiz) çalışır.
        </p>
      </div>

      {/* 1-Click GitHub Library Downloader */}
      {typeof window.api?.downloadLibraryPack === 'function' && (
        <div className="rounded-xl border-2 border-emerald-600/40 bg-emerald-50/60 p-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-900">
            1. Önerilen: İnternetten Otomatik Kurulum (GitHub — Ücretsiz)
          </p>
          <p className="text-xs text-stone-700 leading-relaxed">
            Önce <strong>Çekirdek Kütüphane</strong> paketini (Kur’an, 74.566 Hadis, Hanefî Fıkhı, Mecelle 100 Kâide ve Lügat — ~190 MB) indirip hemen başlayabilir; istersen 38 Tefsir külliyatını (~820 MB) Ayarlar’dan ekleyebilirsin.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={dlBusy}
              onClick={() => void handleDownloadPack('core')}
              className="rounded-xl bg-emerald-700 hover:bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {dlBusy ? 'İndiriliyor…' : 'Çekirdek Kütüphaneyi İndir ve Başla (~190 MB)'}
            </button>
            <button
              type="button"
              disabled={dlBusy}
              onClick={() => void handleDownloadPack('tefsir')}
              className="rounded-xl border border-emerald-700/40 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 disabled:opacity-50 cursor-pointer"
            >
              38 Tefsir Paketini İndir (~820 MB)
            </button>
          </div>
          {dlProgress && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs font-medium text-stone-700">
                <span>{dlProgress.message}</span>
                {dlProgress.totalMb > 0 && (
                  <span className="font-mono text-[11px]">
                    {dlProgress.receivedMb} / {dlProgress.totalMb} MB (%{dlProgress.percent})
                  </span>
                )}
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${dlProgress.percent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      <div className="rounded-xl border border-amber-300/80 bg-amber-50/80 p-4 shadow-2xs">
        <p className="text-xs font-semibold text-amber-950 mb-2">
          2. Alternatif: Flash Disk veya Yerel Klasörden Bağla
        </p>
        <p className="text-xs text-stone-700 leading-relaxed mb-3">
          Veritabanlarınız (quran.db, tefsir.db, hadis.db, kitaplar.db vb.) bilgisayarınızda bir klasördeyse tek tıkla o klasörü gösterin:
        </p>
        <button
          type="button"
          onClick={handlePickDir}
          disabled={loading || dlBusy}
          className="inline-flex items-center gap-2 rounded-lg border border-rubric-600 bg-rubric-700 hover:bg-rubric-800 text-white font-semibold px-4 py-2 text-xs shadow-xs transition disabled:opacity-50 cursor-pointer"
        >
          <span>{loading ? 'Klasör taranıyor…' : 'Kütüphane Klasörünü Seçin (data)'}</span>
        </button>
        {errorMsg ? <p className="mt-2 text-xs text-red-600 font-medium">{errorMsg}</p> : null}
      </div>

      <details className="rounded-lg border border-stone-200 p-3 bg-stone-50 text-xs">
        <summary className="cursor-pointer font-semibold text-stone-700">
          Geliştirici &amp; Manuel Kurulum Yolu
        </summary>
        <pre className="my-2 overflow-x-auto rounded-sm bg-stone-900 p-2 text-xs text-stone-100">
          {`KUTUPHANEM_DATA_DIR=${dataDir}`}
        </pre>
        <ol className="list-decimal space-y-1 pl-5 text-stone-700">
          <li><code>python seed_surahs.py</code></li>
          <li><code>python import_quran_text.py</code></li>
          <li><code>python import_tafsir.py</code></li>
        </ol>
      </details>
    </div>
  )
}
