import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { isAndroidNativeApp, saveNativeShareImage } from '../platform/capacitorSqliteBridge'

export interface ShareCardData {
  kind: 'ayah' | 'hadith'
  badge: string
  reference: string
  arabic?: string | null
  turkish: string
  filenameSlug?: string
}

export type ShareCardThemeId = 'emerald' | 'sepia' | 'midnight'
export type ShareCardFormatId = 'portrait' | 'square'

interface ThemePalette {
  id: ShareCardThemeId
  label: string
  bgStart: string
  bgEnd: string
  borderOuter: string
  borderInner: string
  badgeBg: string
  badgeText: string
  arabicColor: string
  turkishColor: string
  metaColor: string
  brandColor: string
  swatch: string
}

export const SHARE_CARD_THEMES: ThemePalette[] = [
  {
    id: 'emerald',
    label: 'Obsidyen Zümrüt',
    bgStart: '#0b1915',
    bgEnd: '#060d0b',
    borderOuter: 'rgba(212, 175, 55, 0.55)',
    borderInner: 'rgba(212, 175, 55, 0.25)',
    badgeBg: 'rgba(16, 185, 129, 0.16)',
    badgeText: '#6ee7b7',
    arabicColor: '#f8f5ec',
    turkishColor: '#e7e5e0',
    metaColor: '#d4af37',
    brandColor: 'rgba(248, 245, 236, 0.72)',
    swatch: '#0b1915'
  },
  {
    id: 'sepia',
    label: 'Osmanlı Sepya',
    bgStart: '#f5ecdb',
    bgEnd: '#e8d9be',
    borderOuter: 'rgba(139, 58, 43, 0.5)',
    borderInner: 'rgba(180, 134, 58, 0.35)',
    badgeBg: 'rgba(139, 58, 43, 0.11)',
    badgeText: '#7c2d12',
    arabicColor: '#1c1917',
    turkishColor: '#292524',
    metaColor: '#8b3a2b',
    brandColor: 'rgba(41, 37, 36, 0.68)',
    swatch: '#efe2c9'
  },
  {
    id: 'midnight',
    label: 'Gece Laciverdi',
    bgStart: '#0f172a',
    bgEnd: '#090d1a',
    borderOuter: 'rgba(226, 196, 120, 0.5)',
    borderInner: 'rgba(148, 163, 184, 0.25)',
    badgeBg: 'rgba(226, 196, 120, 0.15)',
    badgeText: '#f3dc9b',
    arabicColor: '#f8fafc',
    turkishColor: '#e2e8f0',
    metaColor: '#e2c478',
    brandColor: 'rgba(226, 232, 240, 0.72)',
    swatch: '#0f172a'
  }
]

export function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return []
  const words = clean.split(' ')
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate
    } else {
      if (current) lines.push(current)
      current = word
      if (lines.length >= maxLines) break
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current)
  } else if (current && lines.length === maxLines) {
    const last = lines[maxLines - 1]
    lines[maxLines - 1] = last.length > 3 ? `${last.slice(0, -1)}…` : `${last}…`
  }
  return lines
}

export function renderShareCardCanvas(
  data: ShareCardData,
  options: { themeId: ShareCardThemeId; formatId: ShareCardFormatId; showArabic: boolean }
): HTMLCanvasElement {
  const palette = SHARE_CARD_THEMES.find((t) => t.id === options.themeId) ?? SHARE_CARD_THEMES[0]
  const width = 1080
  const height = options.formatId === 'portrait' ? 1350 : 1080
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height)
  grad.addColorStop(0, palette.bgStart)
  grad.addColorStop(1, palette.bgEnd)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, width, height)

  // Subtle decorative glow
  const radial = ctx.createRadialGradient(width * 0.5, height * 0.25, 40, width * 0.5, height * 0.35, width * 0.65)
  radial.addColorStop(0, options.themeId === 'sepia' ? 'rgba(255,255,255,0.35)' : 'rgba(212,175,55,0.08)')
  radial.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = radial
  ctx.fillRect(0, 0, width, height)

  // Double classic tezhip frame
  ctx.strokeStyle = palette.borderOuter
  ctx.lineWidth = 3
  ctx.strokeRect(48, 48, width - 96, height - 96)

  ctx.strokeStyle = palette.borderInner
  ctx.lineWidth = 1.5
  ctx.strokeRect(64, 64, width - 128, height - 128)

  // Corner ornaments
  const corners = [
    [64, 64],
    [width - 64, 64],
    [64, height - 64],
    [width - 64, height - 64]
  ]
  ctx.fillStyle = palette.metaColor
  for (const [cx, cy] of corners) {
    ctx.beginPath()
    ctx.arc(cx, cy, 6, 0, Math.PI * 2)
    ctx.fill()
  }

  // Top category pill
  const badgeText = data.badge.toUpperCase()
  ctx.font = '600 24px "Segoe UI", system-ui, sans-serif'
  const badgeMetrics = ctx.measureText(badgeText)
  const pillW = Math.min(width - 220, badgeMetrics.width + 64)
  const pillH = 54
  const pillX = (width - pillW) / 2
  const pillY = 112

  ctx.fillStyle = palette.badgeBg
  ctx.beginPath()
  ctx.roundRect(pillX, pillY, pillW, pillH, 27)
  ctx.fill()

  ctx.fillStyle = palette.badgeText
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(badgeText, width / 2, pillY + pillH / 2 + 1)

  const contentWidth = width - 200
  const hasArabic = Boolean(options.showArabic && data.arabic && data.arabic.trim())
  const arabicText = (data.arabic ?? '').trim()
  const turkishText = `“${data.turkish.trim()}”`

  // Compute dynamic sizes so long ayahs/hadiths fit comfortably
  const arabicFontSize = arabicText.length > 260 ? 38 : arabicText.length > 140 ? 46 : 56
  const turkishFontSize = data.turkish.length > 360 ? 30 : data.turkish.length > 180 ? 35 : 42

  let arabicLines: string[] = []
  if (hasArabic) {
    ctx.font = `600 ${arabicFontSize}px "Amiri", "Traditional Arabic", "Scheherazade New", serif`
    arabicLines = wrapCanvasLines(ctx, arabicText, contentWidth, options.formatId === 'portrait' ? 8 : 6)
  }

  ctx.font = `400 ${turkishFontSize}px Georgia, "Times New Roman", serif`
  const turkishLines = wrapCanvasLines(
    ctx,
    turkishText,
    contentWidth,
    hasArabic ? (options.formatId === 'portrait' ? 9 : 6) : 13
  )

  const arabicLineHeight = Math.round(arabicFontSize * 1.8)
  const turkishLineHeight = Math.round(turkishFontSize * 1.52)
  const gapBetween = hasArabic ? 54 : 0
  const totalBlockHeight =
    arabicLines.length * arabicLineHeight + gapBetween + turkishLines.length * turkishLineHeight

  const availableTop = 210
  const availableBottom = height - 210
  let y = Math.max(availableTop, availableTop + (availableBottom - availableTop - totalBlockHeight) / 2)

  // Draw Arabic text
  if (hasArabic && arabicLines.length > 0) {
    ctx.save()
    ctx.direction = 'rtl'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillStyle = palette.arabicColor
    ctx.font = `600 ${arabicFontSize}px "Amiri", "Traditional Arabic", "Scheherazade New", serif`
    for (const line of arabicLines) {
      ctx.fillText(line, width / 2, y)
      y += arabicLineHeight
    }
    ctx.restore()

    // Divider ornament
    y += 18
    ctx.strokeStyle = palette.borderOuter
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(width / 2 - 70, y)
    ctx.lineTo(width / 2 + 70, y)
    ctx.stroke()
    y += 34
  }

  // Draw Turkish translation
  ctx.save()
  ctx.direction = 'ltr'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillStyle = palette.turkishColor
  ctx.font = `400 ${turkishFontSize}px Georgia, "Times New Roman", serif`
  for (const line of turkishLines) {
    ctx.fillText(line, width / 2, y)
    y += turkishLineHeight
  }
  ctx.restore()

  // Bottom reference + Kütüphanem signature
  const footerDividerY = height - 166
  ctx.strokeStyle = palette.borderInner
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(110, footerDividerY)
  ctx.lineTo(width - 110, footerDividerY)
  ctx.stroke()

  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = palette.metaColor
  ctx.font = '600 25px "Segoe UI", system-ui, sans-serif'
  const refTrimmed = data.reference.length > 52 ? `${data.reference.slice(0, 51)}…` : data.reference
  ctx.fillText(refTrimmed, 110, height - 118)

  ctx.textAlign = 'right'
  ctx.fillStyle = palette.brandColor
  ctx.font = '600 24px Georgia, "Times New Roman", serif'
  ctx.fillText('Kütüphanem', width - 110, height - 118)

  return canvas
}

interface ShareCardModalProps {
  data: ShareCardData
  onClose: () => void
}

export function ShareCardModal({ data, onClose }: ShareCardModalProps): React.JSX.Element {
  const [themeId, setThemeId] = useState<ShareCardThemeId>('emerald')
  const [formatId, setFormatId] = useState<ShareCardFormatId>('portrait')
  const [showArabic, setShowArabic] = useState<boolean>(Boolean(data.arabic && data.arabic.trim()))
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    function onKey(e: KeyboardEvent): void {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const palette = useMemo(
    () => SHARE_CARD_THEMES.find((t) => t.id === themeId) ?? SHARE_CARD_THEMES[0],
    [themeId]
  )

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  function buildFilename(): string {
    const base = (data.filenameSlug || data.reference || 'kart')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48)
    return `kutuphanem-${base || 'kart'}.png`
  }

  async function handleDownloadPng(): Promise<void> {
    setBusy(true)
    setStatusMessage(null)
    try {
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        await document.fonts.ready.catch(() => undefined)
      }
      const canvas = renderShareCardCanvas(data, { themeId, formatId, showArabic })
      const filename = buildFilename()

      // Android Native APK: WebView ignores <a download>, so save directly to Phone Gallery via MediaStore!
      if (isAndroidNativeApp()) {
        const dataUrl = canvas.toDataURL('image/png')
        const saved = await saveNativeShareImage(filename, dataUrl)
        setStatusMessage(`✓ Galeriye kaydedildi (${saved.path})`)
        return
      }

      // Desktop Electron & Web: Blob ObjectURL + DOM-attached anchor (avoids Chromium huge data-URI download failures)
      const blob =
        typeof canvas.toBlob === 'function'
          ? await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
          : null

      const a = document.createElement('a')
      let objectUrl: string | null = null
      if (blob && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        objectUrl = URL.createObjectURL(blob)
        a.href = objectUrl
      } else {
        a.href = canvas.toDataURL('image/png')
      }
      a.download = filename
      a.rel = 'noopener'
      a.style.display = 'none'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      if (objectUrl) {
        const urlToRevoke = objectUrl
        window.setTimeout(() => URL.revokeObjectURL(urlToRevoke), 1500)
      }
      setStatusMessage('✓ PNG paylaşım kartı indirildi.')
    } catch (err) {
      setStatusMessage(`PNG kaydedilirken hata oluştu: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setBusy(false)
    }
  }

  async function handleNativeShare(): Promise<void> {
    if (!canNativeShare) return
    setBusy(true)
    setStatusMessage(null)
    try {
      const canvas = renderShareCardCanvas(data, { themeId, formatId, showArabic })
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
      if (blob && typeof File !== 'undefined') {
        const file = new File([blob], buildFilename(), { type: 'image/png' })
        if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: data.reference, text: data.turkish })
          setStatusMessage('Paylaşım açıldı.')
          return
        }
      }
      await navigator.share({
        title: data.reference,
        text: `${showArabic && data.arabic ? `${data.arabic}\n\n` : ''}“${data.turkish}”\n— ${data.reference} (Kütüphanem)`
      })
      setStatusMessage('Paylaşım açıldı.')
    } catch {
      // user cancelled or unsupported
    } finally {
      setBusy(false)
    }
  }

  async function handleCopyText(): Promise<void> {
    const body = `${showArabic && data.arabic ? `${data.arabic}\n\n` : ''}“${data.turkish.trim()}”\n\n— ${data.reference} · Kütüphanem`
    try {
      await navigator.clipboard.writeText(body)
      setStatusMessage('Metin ve künye panoya kopyalandı.')
    } catch {
      setStatusMessage('Panoya kopyalanamadı.')
    }
  }

  const modalNode = (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Görsel Paylaşım Kartı Oluştur"
      onClick={onClose}
    >
      <div
        className="bezel-outer flex max-h-[92vh] w-full max-w-3xl flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="bezel-inner flex flex-1 min-h-0 flex-col overflow-hidden"
          style={{ background: 'var(--popover-bg)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-stone-200 px-4 py-3 sm:px-5">
            <div>
              <span className="obsidian-pill obsidian-pill--emerald">Görsel Paylaşım Kartı</span>
              <h2 className="mt-1 font-serif text-base font-bold text-stone-900">{data.reference}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-3 py-1 text-xs font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
            >
              Kapat
            </button>
          </div>

          {/* Body: Preview + Controls */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Live Card Preview */}
            <div className="md:col-span-7 flex justify-center">
              <div
                className={`relative w-full max-w-[340px] rounded-2xl p-5 flex flex-col justify-between shadow-xl transition-all ${
                  formatId === 'portrait' ? 'aspect-4/5' : 'aspect-square'
                }`}
                style={{
                  background: `linear-gradient(145deg, ${palette.bgStart}, ${palette.bgEnd})`,
                  border: `1.5px solid ${palette.borderOuter}`
                }}
              >
                <div
                  className="pointer-events-none absolute inset-2.5 rounded-xl"
                  style={{ border: `1px solid ${palette.borderInner}` }}
                />

                {/* Top pill */}
                <div className="relative z-10 flex justify-center pt-1">
                  <span
                    className="rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest"
                    style={{ background: palette.badgeBg, color: palette.badgeText }}
                  >
                    {data.badge}
                  </span>
                </div>

                {/* Middle text */}
                <div className="relative z-10 my-auto py-3 text-center space-y-3 overflow-hidden">
                  {showArabic && data.arabic ? (
                    <>
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-lg sm:text-xl leading-[2.0] line-clamp-4"
                        style={{ color: palette.arabicColor }}
                      >
                        {data.arabic}
                      </p>
                      <div
                        className="mx-auto h-px w-16"
                        style={{ background: palette.borderOuter }}
                      />
                    </>
                  ) : null}
                  <p
                    className="font-serif text-xs sm:text-sm leading-relaxed line-clamp-6"
                    style={{ color: palette.turkishColor }}
                  >
                    “{data.turkish}”
                  </p>
                </div>

                {/* Footer */}
                <div
                  className="relative z-10 flex items-center justify-between gap-2 pt-2.5 text-[10px]"
                  style={{ borderTop: `1px solid ${palette.borderInner}` }}
                >
                  <span className="truncate font-semibold" style={{ color: palette.metaColor }}>
                    {data.reference}
                  </span>
                  <span className="shrink-0 font-serif font-semibold" style={{ color: palette.brandColor }}>
                    Kütüphanem
                  </span>
                </div>
              </div>
            </div>

            {/* Right Controls */}
            <div className="md:col-span-5 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Hat Teması</p>
                <div className="mt-2 grid grid-cols-1 gap-1.5">
                  {SHARE_CARD_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeId(t.id)}
                      aria-pressed={themeId === t.id}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                        themeId === t.id
                          ? 'border-rubric-600 bg-rubric-50 text-rubric-900'
                          : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-stone-300 shrink-0"
                        style={{ background: t.swatch }}
                      />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Kart Boyutu</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormatId('portrait')}
                    aria-pressed={formatId === 'portrait'}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                      formatId === 'portrait'
                        ? 'border-rubric-600 bg-rubric-50 text-rubric-900'
                        : 'border-stone-200 bg-white text-stone-600'
                    }`}
                  >
                    Dikey (4:5)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormatId('square')}
                    aria-pressed={formatId === 'square'}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                      formatId === 'square'
                        ? 'border-rubric-600 bg-rubric-50 text-rubric-900'
                        : 'border-stone-200 bg-white text-stone-600'
                    }`}
                  >
                    Kare (1:1)
                  </button>
                </div>
              </div>

              {data.arabic && data.arabic.trim() ? (
                <label className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs font-medium text-stone-800 cursor-pointer">
                  <span>Arapça metni kartta göster</span>
                  <input
                    type="checkbox"
                    checked={showArabic}
                    onChange={(e) => setShowArabic(e.target.checked)}
                    className="h-4 w-4 accent-emerald-700"
                  />
                </label>
              ) : null}

              <div className="space-y-2 pt-2 border-t border-stone-200">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDownloadPng()}
                  className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 transition cursor-pointer disabled:opacity-50"
                >
                  {busy ? 'Hazırlanıyor…' : 'PNG Kartı İndir (1080px)'}
                </button>
                {canNativeShare && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleNativeShare()}
                    className="w-full rounded-xl border border-rubric-600 bg-rubric-50 px-4 py-2 text-xs font-bold text-rubric-900 hover:bg-rubric-100 transition cursor-pointer"
                  >
                    WhatsApp / Uygulama ile Paylaş
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleCopyText()}
                  className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition cursor-pointer"
                >
                  Metni &amp; Künyeyi Kopyala
                </button>
              </div>

              {statusMessage ? (
                <p className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-900">
                  {statusMessage}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode
}
