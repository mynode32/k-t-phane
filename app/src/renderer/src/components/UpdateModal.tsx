import type React from 'react'
import { useEffect } from 'react'

export type UpdateModalStage = 'available' | 'downloading' | 'ready' | 'error'
export type UpdateChannel = 'android-apk' | 'android-ota' | 'desktop'

export interface UpdateModalState {
  channel: UpdateChannel
  stage: UpdateModalStage
  version?: string
  percent?: number | null
  receivedMb?: number
  totalMb?: number
  message?: string
  actionLabel?: string
}

interface UpdateModalProps {
  open: boolean
  state: UpdateModalState | null
  onDownload: () => void
  onApply: () => void
  onDismiss: () => void
}

export function UpdateModal({
  open,
  state,
  onDownload,
  onApply,
  onDismiss
}: UpdateModalProps): React.JSX.Element | null {
  useEffect(() => {
    if (!open || !state) return
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && state.stage !== 'downloading') {
        e.stopPropagation()
        onDismiss()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, state, onDismiss])

  if (!open || !state) return null

  const isDownloading = state.stage === 'downloading'
  const isReady = state.stage === 'ready'
  const isError = state.stage === 'error'
  const pct = typeof state.percent === 'number' ? Math.max(0, Math.min(100, Math.round(state.percent))) : null
  const versionLabel = state.version ? (state.version.startsWith('v') ? state.version : `v${state.version}`) : null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation()
        if (!isDownloading) onDismiss()
      }}
    >
      <div
        className="bezel-outer w-full max-w-md shadow-2xl"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="bezel-inner relative overflow-hidden p-6 text-center"
          style={{ backgroundColor: 'var(--popover-bg)' }}
        >
          {/* Üst Kapat Butonu (indirme sırasında gizlenir) */}
          {!isDownloading && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Güncelleme penceresini kapat"
              className="absolute right-3.5 top-3.5 rounded-full border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-900 transition cursor-pointer"
            >
              ✕
            </button>
          )}

          {/* Üst İkon / Logo Alanı */}
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center relative">
            {isDownloading && (
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-2xl border-2 border-emerald-500/30 border-t-emerald-500 animate-spin"
              />
            )}
            {isReady ? (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600/15 ring-2 ring-emerald-500/40 text-emerald-600 shadow-inner">
                <svg className="h-9 w-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
            ) : isError ? (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/15 ring-2 ring-amber-500/40 text-amber-600">
                <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 9v4" />
                  <path d="M12 17h.01" />
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                </svg>
              </div>
            ) : (
              <img
                src="./icons/icon-192.png"
                alt="Kütüphanem"
                className="h-14 w-14 rounded-2xl object-cover ring-2 ring-amber-400/50 shadow-md"
              />
            )}
          </div>

          {/* Sürüm Rozeti */}
          {versionLabel && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-700 dark:text-emerald-300">
              <span>Kütüphanem</span>
              <span>·</span>
              <span>{versionLabel}</span>
            </span>
          )}

          {/* Başlık */}
          <h2 id="update-modal-title" className="mt-2.5 font-serif text-xl font-bold text-stone-900">
            {state.stage === 'available'
              ? 'Yeni Güncelleme Hazır'
              : state.stage === 'downloading'
                ? 'Güncelleme Yükleniyor…'
                : state.stage === 'ready'
                  ? 'Kullanıma Hazır!'
                  : 'Güncelleme Tamamlanamadı'}
          </h2>

          {/* Açıklama */}
          <p className="mt-2 text-xs leading-relaxed text-stone-600">
            {state.message ||
              (state.stage === 'available'
                ? 'Yeni özellikler, içerik güncellemeleri ve iyileştirmeler hazır. Tek dokunuşla indirip yükleyebilirsiniz.'
                : state.stage === 'downloading'
                  ? 'Güncelleme paketi indiriliyor ve hazırlanıyor. Lütfen uygulamayı kapatmayın.'
                  : state.stage === 'ready'
                    ? 'Güncelleme başarıyla yüklendi. Yeni sürümü hemen kullanmaya başlayabilirsiniz.'
                    : 'Bağlantı kesilmiş olabilir. İnternet bağlantınızı kontrol edip tekrar deneyebilirsiniz.')}
          </p>

          {/* Canlı İlerleme Çubuğu (downloading aşaması) */}
          {isDownloading && (
            <div className="mt-5 space-y-2 text-left">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-200/80 dark:bg-stone-700/60">
                {pct !== null && pct > 0 ? (
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-amber-400 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                ) : (
                  <div className="h-full w-2/5 animate-pulse rounded-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-amber-400" />
                )}
              </div>
              <div className="flex items-center justify-between text-[11px] font-medium text-stone-500">
                <span>
                  {state.totalMb && state.totalMb > 0
                    ? `${state.receivedMb ?? 0} / ${state.totalMb} MB`
                    : state.receivedMb && state.receivedMb > 0
                      ? `${state.receivedMb} MB indirildi`
                      : 'Paket hazırlanıyor…'}
                </span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                  {pct !== null ? `%${pct}` : 'Yükleniyor'}
                </span>
              </div>
            </div>
          )}

          {/* Aksiyon Butonları */}
          <div className="mt-6 flex flex-col gap-2">
            {state.stage === 'available' && (
              <>
                <button
                  type="button"
                  onClick={onDownload}
                  className="w-full rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white shadow-md hover:bg-emerald-800 active:scale-[0.99] transition cursor-pointer"
                >
                  {state.actionLabel || 'İndir ve Yükle'}
                </button>
                <button
                  type="button"
                  onClick={onDismiss}
                  className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-xs font-semibold text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition cursor-pointer"
                >
                  Daha Sonra
                </button>
              </>
            )}

            {isReady && (
              <>
                <button
                  type="button"
                  onClick={onApply}
                  className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-md hover:bg-emerald-700 active:scale-[0.99] transition cursor-pointer"
                >
                  {state.actionLabel || 'Kullanmaya Başla'}
                </button>
                <button
                  type="button"
                  onClick={onDismiss}
                  className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-xs font-semibold text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition cursor-pointer"
                >
                  Sonra Başlat
                </button>
              </>
            )}

            {isError && (
              <>
                <button
                  type="button"
                  onClick={onDownload}
                  className="w-full rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-700 transition cursor-pointer"
                >
                  Tekrar Dene
                </button>
                <button
                  type="button"
                  onClick={onDismiss}
                  className="w-full rounded-xl border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 transition cursor-pointer"
                >
                  Kapat
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
