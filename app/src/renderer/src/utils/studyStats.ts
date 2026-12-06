// Günlük İlim Virdi & İstatistik / Kesintisiz Seri (Streak) Takibi

export interface DailyStudyDay {
  date: string // YYYY-MM-DD
  ayahs: number
  hadiths: number
  words: number
  tafsirs: number
}

export interface StudyStatsStore {
  days: Record<string, DailyStudyDay>
}

export const STUDY_STATS_KEY = 'kutuphanem:daily_stats_v1'
export const DAILY_GOAL_KEY = 'kutuphanem:daily_goal_ayahs_v1'
export const DEFAULT_DAILY_GOAL = 10
export const DAILY_GOAL_OPTIONS = [5, 10, 20, 30] as const
export const STUDY_UPDATED_EVENT = 'kutuphanem:study-updated'

export function todayKey(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseStudyStats(raw: string | null): StudyStatsStore {
  if (!raw) return { days: {} }
  try {
    const parsed = JSON.parse(raw) as Partial<StudyStatsStore>
    return { days: parsed.days && typeof parsed.days === 'object' ? parsed.days : {} }
  } catch {
    return { days: {} }
  }
}

export function parseDailyGoal(raw: string | null): number {
  if (!raw) return DEFAULT_DAILY_GOAL
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 1 || n > 500) return DEFAULT_DAILY_GOAL
  return Math.round(n)
}

function readLocalFallback(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null
  } catch {
    return null
  }
}

function writeLocalFallback(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value)
  } catch {
    // ignore storage quota errors
  }
}

function emitStudyUpdated(): void {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent(STUDY_UPDATED_EVENT))
  }
}

export async function loadDailyGoal(): Promise<number> {
  const fromApi =
    typeof window !== 'undefined' && typeof window.api?.getSetting === 'function'
      ? await window.api.getSetting(DAILY_GOAL_KEY).catch(() => null)
      : null
  return parseDailyGoal(fromApi ?? readLocalFallback(DAILY_GOAL_KEY))
}

export async function saveDailyGoal(goal: number): Promise<number> {
  const clean = parseDailyGoal(String(goal))
  writeLocalFallback(DAILY_GOAL_KEY, String(clean))
  if (typeof window !== 'undefined' && typeof window.api?.setSetting === 'function') {
    await window.api.setSetting(DAILY_GOAL_KEY, String(clean)).catch(() => undefined)
  }
  emitStudyUpdated()
  return clean
}

export async function recordStudyActivity(
  kind: 'ayahs' | 'hadiths' | 'words' | 'tafsirs',
  delta = 1
): Promise<StudyStatsStore> {
  const fromApi =
    typeof window !== 'undefined' && typeof window.api?.getSetting === 'function'
      ? await window.api.getSetting(STUDY_STATS_KEY).catch(() => null)
      : null
  const store = parseStudyStats(fromApi ?? readLocalFallback(STUDY_STATS_KEY))
  const key = todayKey()
  const cur: DailyStudyDay = store.days[key] ?? { date: key, ayahs: 0, hadiths: 0, words: 0, tafsirs: 0 }
  cur[kind] = Math.max(0, cur[kind] + delta)
  const next: StudyStatsStore = { days: { ...store.days, [key]: cur } }
  const serialized = JSON.stringify(next)
  writeLocalFallback(STUDY_STATS_KEY, serialized)
  if (typeof window !== 'undefined' && typeof window.api?.setSetting === 'function') {
    await window.api.setSetting(STUDY_STATS_KEY, serialized).catch(() => undefined)
  }
  emitStudyUpdated()
  return next
}

export function computeStudySummary(
  store: StudyStatsStore,
  now = new Date(),
  dailyGoal = DEFAULT_DAILY_GOAL
): {
  streakDays: number
  totalAyahs: number
  totalHadiths: number
  totalWords: number
  totalTafsirs: number
  todayAyahs: number
  todayScore: number
  dailyGoal: number
  goalProgressPct: number
  goalCompletedToday: boolean
  last14Days: { date: string; label: string; score: number; ayahs: number; metGoal: boolean }[]
} {
  const safeGoal = Math.max(1, Math.round(dailyGoal || DEFAULT_DAILY_GOAL))
  let totalAyahs = 0
  let totalHadiths = 0
  let totalWords = 0
  let totalTafsirs = 0

  for (const d of Object.values(store.days)) {
    totalAyahs += d.ayahs || 0
    totalHadiths += d.hadiths || 0
    totalWords += d.words || 0
    totalTafsirs += d.tafsirs || 0
  }

  const today = store.days[todayKey(now)]
  const todayAyahs = today?.ayahs || 0
  const todayScore = today ? today.ayahs + today.hadiths + today.words + today.tafsirs : 0
  const goalProgressPct = Math.min(100, Math.round((todayAyahs / safeGoal) * 100))
  const goalCompletedToday = todayAyahs >= safeGoal

  // Consecutive streak up to today (or yesterday if today not yet logged)
  let streakDays = 0
  const checkDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const hasActivity = (k: string): boolean => {
    const d = store.days[k]
    return Boolean(d && d.ayahs + d.hadiths + d.words + d.tafsirs > 0)
  }
  if (!hasActivity(todayKey(checkDate))) {
    checkDate.setDate(checkDate.getDate() - 1)
  }
  while (hasActivity(todayKey(checkDate))) {
    streakDays++
    checkDate.setDate(checkDate.getDate() - 1)
  }

  const last14Days: { date: string; label: string; score: number; ayahs: number; metGoal: boolean }[] = []
  for (let i = 13; i >= 0; i--) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const k = todayKey(dt)
    const d = store.days[k]
    const score = d ? d.ayahs + d.hadiths + d.words + d.tafsirs : 0
    const ayahs = d?.ayahs || 0
    last14Days.push({
      date: k,
      label: `${dt.getDate()}.${dt.getMonth() + 1}`,
      score,
      ayahs,
      metGoal: ayahs >= safeGoal
    })
  }

  return {
    streakDays,
    totalAyahs,
    totalHadiths,
    totalWords,
    totalTafsirs,
    todayAyahs,
    todayScore,
    dailyGoal: safeGoal,
    goalProgressPct,
    goalCompletedToday,
    last14Days
  }
}
