import type React from 'react'
import { useEffect, useMemo, useState } from 'react'
import {
  fetchAdminUserList,
  getSupabaseConfig,
  saveSupabaseConfig,
  type KutuphanemUserProfile
} from '../utils/userRegistry'

interface AdminUsersModalProps {
  open: boolean
  onClose: () => void
}

const ADMIN_PIN = 'kutuphanem2026'

const SUPABASE_SQL = `create table if not exists public.kutuphanem_users (
  user_id text primary key,
  first_name text not null,
  last_name text not null,
  full_name text not null,
  platform text not null,
  app_version text not null,
  registered_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  visit_count integer not null default 1
);
alter table public.kutuphanem_users enable row level security;
create policy "allow_anon_rw" on public.kutuphanem_users for all to anon using (true) with check (true);`

function formatDateTr(iso: string): string {
  try {
    return new Date(iso).toLocaleString('tr-TR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return iso
  }
}

export function AdminUsersModal({ open, onClose }: AdminUsersModalProps): React.JSX.Element | null {
  const [unlocked, setUnlocked] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState<string | null>(null)
  const [users, setUsers] = useState<KutuphanemUserProfile[]>([])
  const [source, setSource] = useState<'supabase' | 'local'>('local')
  const [loadError, setLoadError] = useState<string | undefined>()
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')

  const existingCfg = getSupabaseConfig()
  const [sbUrl, setSbUrl] = useState(existingCfg?.url ?? '')
  const [sbKey, setSbKey] = useState(existingCfg?.anonKey ?? '')
  const [cfgSaved, setCfgSaved] = useState(false)
  const [sqlCopied, setSqlCopied] = useState(false)

  async function loadUsers(): Promise<void> {
    setLoading(true)
    const res = await fetchAdminUserList()
    setUsers(res.users)
    setSource(res.source)
    setLoadError(res.error)
    setLoading(false)
  }

  useEffect(() => {
    if (!open || !unlocked) return
    void loadUsers()
  }, [open, unlocked])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.platform.toLowerCase().includes(q) ||
        u.version.toLowerCase().includes(q)
    )
  }, [users, search])

  const todayCount = useMemo(() => {
    const todayPrefix = new Date().toISOString().slice(0, 10)
    return users.filter((u) => u.lastSeenAt.slice(0, 10) === todayPrefix).length
  }, [users])

  if (!open) return null

  function handleUnlock(e: React.FormEvent): void {
    e.preventDefault()
    if (pinInput.trim() === ADMIN_PIN) {
      setUnlocked(true)
      setPinError(null)
    } else {
      setPinError('Yönetici şifresi hatalı.')
    }
  }

  function downloadCsv(): void {
    const header = 'Ad Soyad,Cihaz,Sürüm,Giriş Sayısı,İlk Giriş,Son Giriş\n'
    const rows = users
      .map((u) =>
        [
          `"${u.fullName.replace(/"/g, '""')}"`,
          `"${u.platform}"`,
          `"${u.version}"`,
          u.visitCount,
          `"${u.registeredAt}"`,
          `"${u.lastSeenAt}"`
        ].join(',')
      )
      .join('\n')
    const blob = new Blob(['\ufeff' + header + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kutuphanem-kullanicilar-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Yönetici Kullanıcı Paneli"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-3 sm:p-5 backdrop-blur-sm"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation()
        onClose()
      }}
    >
      <div
        className="bezel-outer w-full max-w-3xl max-h-[88vh] flex flex-col shadow-2xl"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="bezel-inner flex flex-1 min-h-0 flex-col overflow-hidden p-5 sm:p-6"
          style={{ backgroundColor: 'var(--popover-bg)' }}
        >
          <div className="flex items-center justify-between gap-3 border-b border-stone-200 pb-3">
            <div>
              <span className="obsidian-pill obsidian-pill--emerald">Yönetici Paneli</span>
              <h2 className="mt-1 font-serif text-lg sm:text-xl font-bold text-stone-900">
                Kullanıcı Giriş Kayıtları
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-stone-200 px-3 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
            >
              Kapat ✕
            </button>
          </div>

          {!unlocked ? (
            <form onSubmit={handleUnlock} className="my-8 mx-auto w-full max-w-sm space-y-4">
              <p className="text-xs text-stone-600 text-center">
                Sadece uygulama sahibine özel kullanıcı listesini görmek için yönetici şifresini girin.
              </p>
              <input
                type="password"
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value)
                  setPinError(null)
                }}
                placeholder="Yönetici şifresi"
                className="w-full rounded-xl border border-stone-300 bg-white dark:bg-stone-900 px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 outline-none focus:border-emerald-600"
              />
              {pinError && <p className="text-xs font-semibold text-red-600">{pinError}</p>}
              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 cursor-pointer"
              >
                Paneli Aç
              </button>
            </form>
          ) : (
            <div className="mt-4 flex-1 min-h-0 overflow-y-auto space-y-4 pr-1">
              {/* Summary Strip */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-center">
                  <p className="text-[11px] font-semibold text-stone-500">Toplam Kişi</p>
                  <p className="mt-0.5 text-xl font-bold text-emerald-700">{users.length}</p>
                </div>
                <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-center">
                  <p className="text-[11px] font-semibold text-stone-500">Bugün Aktif</p>
                  <p className="mt-0.5 text-xl font-bold text-amber-600">{todayCount}</p>
                </div>
                <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-center">
                  <p className="text-[11px] font-semibold text-stone-500">Veri Kaynağı</p>
                  <p className="mt-1 text-xs font-bold text-stone-800">
                    {source === 'supabase' ? 'Bulut (Tüm Cihazlar)' : 'Bu Cihaz + E-posta'}
                  </p>
                </div>
              </div>

              {loadError && (
                <p className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  {loadError}
                </p>
              )}

              {/* Search & Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Ad soyad veya cihaz ara…"
                  className="min-w-0 flex-1 rounded-xl border border-stone-200 bg-white dark:bg-stone-900 px-3 py-1.5 text-xs text-stone-800 dark:text-stone-100"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void loadUsers()}
                    disabled={loading}
                    className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                  >
                    {loading ? 'Yenileniyor…' : 'Yenile'}
                  </button>
                  <button
                    type="button"
                    onClick={downloadCsv}
                    disabled={users.length === 0}
                    className="rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-40 cursor-pointer"
                  >
                    CSV İndir
                  </button>
                </div>
              </div>

              {/* User Table */}
              <div className="overflow-x-auto rounded-xl border border-stone-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-100 text-[11px] font-bold text-stone-600">
                    <tr>
                      <th className="px-3 py-2">Ad Soyad</th>
                      <th className="px-3 py-2">Cihaz</th>
                      <th className="px-3 py-2">Sürüm</th>
                      <th className="px-3 py-2">Giriş</th>
                      <th className="px-3 py-2">Son Görülme</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-3 py-6 text-center text-stone-500">
                          Henüz kayıtlı kullanıcı bulunmuyor.
                        </td>
                      </tr>
                    ) : (
                      filtered.map((u) => (
                        <tr key={u.userId} className="hover:bg-stone-50">
                          <td className="px-3 py-2 font-semibold text-stone-900">{u.fullName}</td>
                          <td className="px-3 py-2 text-stone-600">{u.platform}</td>
                          <td className="px-3 py-2 font-mono text-stone-500">v{u.version}</td>
                          <td className="px-3 py-2 font-semibold text-emerald-700">{u.visitCount}x</td>
                          <td className="px-3 py-2 text-stone-500">{formatDateTr(u.lastSeenAt)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Cloud Sync Setup (Supabase) */}
              <details className="rounded-xl border border-stone-200 bg-stone-50/80 p-3.5 text-xs">
                <summary className="cursor-pointer font-semibold text-stone-800">
                  Canlı Bulut Tablosu (Supabase) Bağlantısı — Tüm Cihazları Burada Gör
                </summary>
                <div className="mt-3 space-y-2.5 text-stone-600">
                  <p>
                    Şu anda her yeni kullanıcı kaydı otomatik olarak <strong>e-posta kutuna</strong> gelir. Tüm cihazlardaki kullanıcıları canlı olarak bu tabloda da görmek için ücretsiz Supabase proje URL ve Anon Key bilgini girebilirsin:
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    <input
                      type="url"
                      value={sbUrl}
                      onChange={(e) => setSbUrl(e.target.value)}
                      placeholder="https://xxxx.supabase.co"
                      className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={sbKey}
                      onChange={(e) => setSbKey(e.target.value)}
                      placeholder="Supabase anon public key"
                      className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        saveSupabaseConfig(sbUrl, sbKey)
                        setCfgSaved(true)
                        setTimeout(() => setCfgSaved(false), 2000)
                        void loadUsers()
                      }}
                      className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                    >
                      {cfgSaved ? 'Kaydedildi ✓' : 'Kaydet ve Bağlan'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(SUPABASE_SQL)
                        setSqlCopied(true)
                        setTimeout(() => setSqlCopied(false), 2000)
                      }}
                      className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                    >
                      {sqlCopied ? 'Tablo SQL Kopyalandı ✓' : 'Supabase Tablo SQL Kopyala'}
                    </button>
                  </div>
                </div>
              </details>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
