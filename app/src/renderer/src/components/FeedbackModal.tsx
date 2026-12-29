import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { detectPlatform } from '../platform/libraryClient'
import pkg from '../../../../package.json'

export const WEB3FORMS_ACCESS_KEY = '85b1b2c1-df62-4148-8945-9c6d1263a46f'
const SENDER_STORAGE_KEY = 'kutuphanem:feedback:sender'

export type FeedbackCategory = 'Hata Bildir' | 'Özellik Önerisi' | 'Tasarım / Okuma' | 'Diğer'

const CATEGORIES: { id: FeedbackCategory; label: string }[] = [
  { id: 'Hata Bildir', label: 'Hata Bildir' },
  { id: 'Özellik Önerisi', label: 'Özellik Önerisi' },
  { id: 'Tasarım / Okuma', label: 'Tasarım / Okuma' },
  { id: 'Diğer', label: 'Diğer' }
]

interface FeedbackModalProps {
  open: boolean
  onClose: () => void
  activeSection: string
  theme: string
}

export function FeedbackModal({
  open,
  onClose,
  activeSection,
  theme
}: FeedbackModalProps): React.JSX.Element | null {
  const [category, setCategory] = useState<FeedbackCategory>('Özellik Önerisi')
  const [sender, setSender] = useState(() => {
    try {
      const saved = localStorage.getItem(SENDER_STORAGE_KEY)?.trim()
      if (saved) return saved
      const rawProfile = localStorage.getItem('kutuphanem:user-profile-v1')
      if (rawProfile) {
        const parsed = JSON.parse(rawProfile) as { fullName?: string }
        if (parsed.fullName?.trim()) return parsed.fullName.trim()
      }
      return ''
    } catch {
      return ''
    }
  })
  const [message, setMessage] = useState('')
  const [appVersion, setAppVersion] = useState(pkg.version)
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    if (!open) return
    window.api
      ?.getAppVersion?.()
      .then((v) => {
        if (v) setAppVersion(v)
      })
      .catch(() => undefined)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const platform = detectPlatform()
  const platformLabel =
    platform === 'electron' ? 'Masaüstü (Windows)' : platform === 'mobile' ? 'Mobil (Android)' : 'Web'

  async function handleSubmit(e: React.FormEvent): Promise<void> {
    e.preventDefault()
    const trimmed = message.trim()
    if (trimmed.length < 5) {
      setStatus({ ok: false, text: 'Lütfen en az 5 karakterlik bir mesaj yazın.' })
      return
    }

    const cleanSender = sender.trim() || 'İsimsiz Kullanıcı'
    try {
      if (sender.trim()) localStorage.setItem(SENDER_STORAGE_KEY, sender.trim())
    } catch {
      // ignore storage errors
    }

    setSending(true)
    setStatus(null)
    try {
      const resp = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          from_name: 'Kütüphanem Uygulama',
          subject: `[Kütüphanem v${appVersion}] ${category} — ${cleanSender}`,
          Kategori: category,
          Gönderen: cleanSender,
          Mesaj: trimmed,
          Sürüm: `v${appVersion}`,
          Platform: platformLabel,
          Aktif_Ekran: activeSection,
          Tema: theme
        })
      })
      const data = (await resp.json().catch(() => ({}))) as { success?: boolean; message?: string }
      if (!resp.ok || data.success === false) {
        throw new Error(data.message || `HTTP ${resp.status}`)
      }
      setMessage('')
      setStatus({
        ok: true,
        text: 'Geri bildiriminiz geliştiriciye iletildi — katkınız için teşekkürler!'
      })
    } catch (err) {
      setStatus({
        ok: false,
        text: `Gönderilemedi (internet bağlantınızı kontrol edin): ${err instanceof Error ? err.message : String(err)}`
      })
    } finally {
      setSending(false)
    }
  }

  const modal = (
    <div
      className="fixed inset-0 z-[98] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Geri Bildirim Gönder"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="home-card w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-4 p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-stone-200 pb-3">
          <div>
            <h2 className="font-serif text-lg font-semibold text-stone-900">Geri Bildirim Gönder</h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Karşılaştığınız hataları veya eklenmesini istediğiniz özellikleri doğrudan geliştiriciye iletin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Geri bildirim penceresini kapat"
            className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <p className="mb-1.5 text-xs font-medium text-stone-700">Konu</p>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => {
                const active = category === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(c.id)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                      active
                        ? 'border-rubric-600 bg-rubric-50 text-rubric-800 font-semibold'
                        : 'border-stone-200 bg-stone-50 text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    {c.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label htmlFor="feedback-sender" className="mb-1 block text-xs font-medium text-stone-700">
              Adınız / Rumuz <span className="text-stone-400">(isteğe bağlı)</span>
            </label>
            <input
              id="feedback-sender"
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="Örn: Ahmet"
              maxLength={60}
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-rubric-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="feedback-message" className="mb-1 block text-xs font-medium text-stone-700">
              Mesajınız
            </label>
            <textarea
              id="feedback-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Örn: Koyu temada şu ekranda yazı zor okunuyor veya şu özellik eklenebilir…"
              maxLength={2000}
              className="w-full resize-y rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs leading-relaxed text-stone-900 placeholder:text-stone-400 focus:border-rubric-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50/80 px-3 py-2 text-[11px] text-stone-500">
            <span className="font-medium text-stone-600">Otomatik eklenir:</span>
            <span className="rounded bg-stone-200/70 px-1.5 py-0.5 font-mono">v{appVersion}</span>
            <span className="rounded bg-stone-200/70 px-1.5 py-0.5">{platformLabel}</span>
            <span className="rounded bg-stone-200/70 px-1.5 py-0.5">Ekran: {activeSection}</span>
          </div>

          {status && (
            <div
              className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                status.ok
                  ? 'border-emerald-500/40 bg-emerald-50 text-emerald-800'
                  : 'border-red-500/40 bg-red-50 text-red-700'
              }`}
            >
              {status.text}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              Kapat
            </button>
            <button
              type="submit"
              disabled={sending}
              className="rounded-xl bg-rubric-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rubric-800 disabled:opacity-50 cursor-pointer"
            >
              {sending ? 'Gönderiliyor…' : 'Geri Bildirimi Gönder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal
}
