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

export async function recordStudyActivity(
  kind: 'ayahs' | 'hadiths' | 'words' | 'tafsirs',
  delta = 1
): Promise<StudyStatsStore> {
  const raw =
    typeof window !== 'undefined' && typeof window.api?.getSetting === 'function'
      ? await window.api.getSetting(STUDY_STATS_KEY).catch(() => null)
      : null
  const store = parseStudyStats(raw)
  const key = todayKey()
  const cur: DailyStudyDay = store.days[key] ?? { date: key, ayahs: 0, hadiths: 0, words: 0, tafsirs: 0 }
  cur[kind] = Math.max(0, cur[kind] + delta)
  const next: StudyStatsStore = { days: { ...store.days, [key]: cur } }
  if (typeof window !== 'undefined' && typeof window.api?.setSetting === 'function') {
    await window.api.setSetting(STUDY_STATS_KEY, JSON.stringify(next)).catch(() => undefined)
  }
  return next
}

export function computeStudySummary(store: StudyStatsStore, now = new Date()): {
  streakDays: number
  totalAyahs: number
  totalHadiths: number
  totalWords: number
  totalTafsirs: number
  last14Days: { date: string; label: string; score: number }[]
} {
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

  const last14Days: { date: string; label: string; score: number }[] = []
  for (let i = 13; i >= 0; i--) {
    const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const k = todayKey(dt)
    const d = store.days[k]
    const score = d ? d.ayahs + d.hadiths + d.words + d.tafsirs : 0
    last14Days.push({
      date: k,
      label: `${dt.getDate()}.${dt.getMonth() + 1}`,
      score
    })
  }

  return { streakDays, totalAyahs, totalHadiths, totalWords, totalTafsirs, last14Days }
}
