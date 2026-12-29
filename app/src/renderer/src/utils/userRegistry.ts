import { detectPlatform } from '../platform/libraryClient'
import { isAndroidNativeApp } from '../platform/capacitorSqliteBridge'
import { WEB3FORMS_ACCESS_KEY } from '../components/FeedbackModal'

export interface KutuphanemUserProfile {
  userId: string
  firstName: string
  lastName: string
  fullName: string
  platform: 'Masaüstü (Windows)' | 'Mobil (Android)' | 'Web'
  version: string
  registeredAt: string
  lastSeenAt: string
  visitCount: number
  syncedEmail?: boolean
}

export interface SupabaseConfig {
  url: string
  anonKey: string
}

export const USER_PROFILE_STORAGE_KEY = 'kutuphanem:user-profile-v1'
export const SUPABASE_CONFIG_STORAGE_KEY = 'kutuphanem:supabase-config-v1'
const SENDER_STORAGE_KEY = 'kutuphanem:feedback:sender'

function resolvePlatformLabel(): KutuphanemUserProfile['platform'] {
  const p = detectPlatform()
  if (p === 'electron') return 'Masaüstü (Windows)'
  if (p === 'mobile') return 'Mobil (Android)'
  return 'Web'
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
}

export function getStoredUserProfile(): KutuphanemUserProfile | null {
  try {
    const raw = localStorage.getItem(USER_PROFILE_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<KutuphanemUserProfile>
    if (!parsed.firstName?.trim() || !parsed.lastName?.trim()) return null
    return {
      userId: parsed.userId || generateUuid(),
      firstName: parsed.firstName.trim(),
      lastName: parsed.lastName.trim(),
      fullName: parsed.fullName?.trim() || `${parsed.firstName.trim()} ${parsed.lastName.trim()}`,
      platform: parsed.platform || resolvePlatformLabel(),
      version: parsed.version || '0.2.9',
      registeredAt: parsed.registeredAt || new Date().toISOString(),
      lastSeenAt: parsed.lastSeenAt || new Date().toISOString(),
      visitCount: Number(parsed.visitCount || 1),
      syncedEmail: Boolean(parsed.syncedEmail)
    }
  } catch {
    return null
  }
}

export function persistUserProfileLocally(profile: KutuphanemUserProfile): void {
  try {
    localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(profile))
    localStorage.setItem(SENDER_STORAGE_KEY, profile.fullName)
  } catch {
    // ignore storage errors
  }
  try {
    if (typeof window !== 'undefined' && typeof window.api?.setSetting === 'function') {
      void Promise.resolve(window.api.setSetting('user_profile_v1', JSON.stringify(profile))).catch(() => undefined)
    }
  } catch {
    // ignore
  }
}

export function saveUserProfile(
  firstName: string,
  lastName: string,
  version: string
): KutuphanemUserProfile {
  const existing = getStoredUserProfile()
  const cleanFirst = firstName.trim().replace(/\s+/g, ' ')
  const cleanLast = lastName.trim().replace(/\s+/g, ' ')
  const fullName = `${cleanFirst} ${cleanLast}`.trim()
  const now = new Date().toISOString()

  const profile: KutuphanemUserProfile = {
    userId: existing?.userId || generateUuid(),
    firstName: cleanFirst,
    lastName: cleanLast,
    fullName,
    platform: resolvePlatformLabel(),
    version,
    registeredAt: existing?.registeredAt || now,
    lastSeenAt: now,
    visitCount: existing ? existing.visitCount + 1 : 1,
    syncedEmail: existing && existing.fullName === fullName ? Boolean(existing.syncedEmail) : false
  }
  persistUserProfileLocally(profile)
  return profile
}

export const DEFAULT_SUPABASE_URL = 'https://dbecxpryaqtacxxbodwf.supabase.co'
export const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_4tYhKCCf6Kzm_6Xe59y9xw_1cJGL009'

function buildSupabaseHeaders(apiKey: string, extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: apiKey,
    ...(extra ?? {})
  }
  if (!apiKey.startsWith('sb_')) {
    headers.Authorization = `Bearer ${apiKey}`
  }
  return headers
}

export function getSupabaseConfig(): SupabaseConfig | null {
  try {
    const raw = localStorage.getItem(SUPABASE_CONFIG_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SupabaseConfig>
      if (parsed.url?.trim() && parsed.anonKey?.trim()) {
        return { url: parsed.url.trim().replace(/\/+$/, ''), anonKey: parsed.anonKey.trim() }
      }
    }
  } catch {
    // ignore
  }
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env
  const envUrl = env?.VITE_SUPABASE_URL?.trim()
  const envKey = env?.VITE_SUPABASE_ANON_KEY?.trim()
  if (envUrl && envKey) {
    return { url: envUrl.replace(/\/+$/, ''), anonKey: envKey }
  }
  return { url: DEFAULT_SUPABASE_URL, anonKey: DEFAULT_SUPABASE_PUBLISHABLE_KEY }
}

export function saveSupabaseConfig(url: string, anonKey: string): void {
  const cleanUrl = url.trim().replace(/\/+$/, '')
  const cleanKey = anonKey.trim()
  try {
    if (cleanUrl && cleanKey) {
      localStorage.setItem(SUPABASE_CONFIG_STORAGE_KEY, JSON.stringify({ url: cleanUrl, anonKey: cleanKey }))
    } else {
      localStorage.removeItem(SUPABASE_CONFIG_STORAGE_KEY)
    }
  } catch {
    // ignore
  }
}

async function postRegistrationEmail(profile: KutuphanemUserProfile): Promise<boolean> {
  const payload = {
    access_key: WEB3FORMS_ACCESS_KEY,
    subject: `Kütüphanem Yeni Kullanıcı: ${profile.fullName} (${profile.platform})`,
    from_name: `Kütüphanem Kayıt · ${profile.fullName}`,
    name: profile.fullName,
    category: 'Yeni Kullanıcı Girişi',
    platform: profile.platform,
    version: profile.version,
    user_id: profile.userId,
    registered_at: profile.registeredAt,
    message: `Ad Soyad: ${profile.fullName}\nCihaz: ${profile.platform}\nSürüm: v${profile.version}\nGiriş Sayısı: ${profile.visitCount}\nTarih: ${profile.registeredAt}\nKullanıcı ID: ${profile.userId}`
  }

  try {
    if (isAndroidNativeApp()) {
      const { CapacitorHttp } = await import('@capacitor/core')
      const res = await CapacitorHttp.post({
        url: 'https://api.web3forms.com/submit',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        data: payload
      })
      return res.status >= 200 && res.status < 300
    }
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    })
    return res.ok
  } catch {
    return false
  }
}

async function upsertSupabaseUser(profile: KutuphanemUserProfile, cfg: SupabaseConfig): Promise<boolean> {
  const row = {
    user_id: profile.userId,
    first_name: profile.firstName,
    last_name: profile.lastName,
    full_name: profile.fullName,
    platform: profile.platform,
    app_version: profile.version,
    registered_at: profile.registeredAt,
    last_seen_at: profile.lastSeenAt,
    visit_count: profile.visitCount
  }

  try {
    const res = await fetch(`${cfg.url}/rest/v1/kutuphanem_users?on_conflict=user_id`, {
      method: 'POST',
      headers: buildSupabaseHeaders(cfg.anonKey, {
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
      }),
      body: JSON.stringify(row)
    })
    return res.ok
  } catch {
    return false
  }
}

export async function syncUserRegistration(profile: KutuphanemUserProfile): Promise<void> {
  if (!profile.syncedEmail) {
    const ok = await postRegistrationEmail(profile)
    if (ok) {
      profile.syncedEmail = true
      persistUserProfileLocally(profile)
    }
  }
  const cfg = getSupabaseConfig()
  if (cfg) {
    await upsertSupabaseUser(profile, cfg)
  }
}

export async function recordUserSessionHeartbeat(version: string): Promise<void> {
  const existing = getStoredUserProfile()
  if (!existing) return
  const updated: KutuphanemUserProfile = {
    ...existing,
    version,
    platform: resolvePlatformLabel(),
    lastSeenAt: new Date().toISOString(),
    visitCount: (existing.visitCount || 0) + 1
  }
  persistUserProfileLocally(updated)
  await syncUserRegistration(updated)
}

export async function fetchAdminUserList(): Promise<{
  users: KutuphanemUserProfile[]
  source: 'supabase' | 'local'
  error?: string
}> {
  const cfg = getSupabaseConfig()
  const local = getStoredUserProfile()
  if (!cfg) {
    return { users: local ? [local] : [], source: 'local' }
  }

  try {
    const res = await fetch(`${cfg.url}/rest/v1/kutuphanem_users?select=*&order=last_seen_at.desc&limit=500`, {
      headers: buildSupabaseHeaders(cfg.anonKey)
    })
    if (!res.ok) {
      return {
        users: local ? [local] : [],
        source: 'local',
        error: `Supabase yanıt hatası (HTTP ${res.status})`
      }
    }
    const rows = (await res.json()) as Array<{
      user_id: string
      first_name: string
      last_name: string
      full_name: string
      platform: KutuphanemUserProfile['platform']
      app_version: string
      registered_at: string
      last_seen_at: string
      visit_count: number
    }>
    const mapped: KutuphanemUserProfile[] = rows.map((r) => ({
      userId: r.user_id,
      firstName: r.first_name,
      lastName: r.last_name,
      fullName: r.full_name,
      platform: r.platform,
      version: r.app_version,
      registeredAt: r.registered_at,
      lastSeenAt: r.last_seen_at,
      visitCount: Number(r.visit_count || 1),
      syncedEmail: true
    }))
    return { users: mapped, source: 'supabase' }
  } catch (err) {
    return {
      users: local ? [local] : [],
      source: 'local',
      error: err instanceof Error ? err.message : 'Bağlantı kurulamadı'
    }
  }
}
