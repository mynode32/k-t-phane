import { useCallback, useEffect, useState } from 'react'
import {
  computeStudySummary,
  DAILY_GOAL_KEY,
  DAILY_GOAL_OPTIONS,
  DEFAULT_DAILY_GOAL,
  parseDailyGoal,
  parseStudyStats,
  saveDailyGoal,
  STUDY_STATS_KEY,
  STUDY_UPDATED_EVENT
} from '../utils/studyStats'
import { getDueSrsCards, parseSrsDeck, SRS_SETTING_KEY } from '../utils/srsEngine'

interface StudyStatsDashboardProps {
  onOpenSurahStudy: () => void
  onOpenQuran?: () => void
}

export function StudyStatsDashboard({ onOpenSurahStudy, onOpenQuran }: StudyStatsDashboardProps): React.JSX.Element {
  const [dailyGoal, setDailyGoal] = useState<number>(DEFAULT_DAILY_GOAL)
  const [summary, setSummary] = useState(() => computeStudySummary({ days: {} }, new Date(), DEFAULT_DAILY_GOAL))
  const [dueSrsCount, setDueSrsCount] = useState(0)

  const refreshStats = useCallback(() => {
    const getSetting = typeof window.api?.getSetting === 'function' ? window.api.getSetting : null
    const readLocal = (key: string): string | null => {
      try {
        return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null
      } catch {
        return null
      }
    }

    return Promise.all([
      getSetting ? getSetting(STUDY_STATS_KEY).catch(() => null) : Promise.resolve(null),
      getSetting ? getSetting(DAILY_GOAL_KEY).catch(() => null) : Promise.resolve(null),
      getSetting ? getSetting(SRS_SETTING_KEY).catch(() => null) : Promise.resolve(null)
    ]).then(([rawStats, rawGoal, rawSrs]) => {
      const parsedGoal = parseDailyGoal(rawGoal ?? readLocal(DAILY_GOAL_KEY))
      setDailyGoal(parsedGoal)
      setSummary(computeStudySummary(parseStudyStats(rawStats ?? readLocal(STUDY_STATS_KEY)), new Date(), parsedGoal))
      setDueSrsCount(getDueSrsCards(parseSrsDeck(rawSrs)).length)
    })
  }, [])

  useEffect(() => {
    let alive = true
    void refreshStats()
    const onUpdated = (): void => {
      if (alive) void refreshStats()
    }
    window.addEventListener(STUDY_UPDATED_EVENT, onUpdated)
    return () => {
      alive = false
      window.removeEventListener(STUDY_UPDATED_EVENT, onUpdated)
    }
  }, [refreshStats])

  async function handleSelectGoal(goal: number): Promise<void> {
    setDailyGoal(goal)
    await saveDailyGoal(goal)
    await refreshStats()
  }

  const maxScore = Math.max(1, ...summary.last14Days.map((d) => d.score))

  return (
    <section aria-label="Günlük İlim Virdi ve Seri Panosu" className="bezel-outer">
      <div className="bezel-inner p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="obsidian-pill obsidian-pill--emerald">Günlük Hedef &amp; Okuma Serisi</span>
            <h2 className="mt-1 font-serif text-base font-semibold text-stone-900">
              {summary.streakDays > 0
                ? `${summary.streakDays} Günlük Kesintisiz İlim Serisi`
                : 'Bugün İlk Okuma Serini Başlat'}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {dueSrsCount > 0 && (
              <button
                type="button"
                onClick={onOpenSurahStudy}
                className="rounded-full border border-amber-400 bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950 cursor-pointer"
              >
                {dueSrsCount} SRS Kelime Tekrarı Bekliyor →
              </button>
            )}
            {onOpenQuran && (
              <button
                type="button"
                onClick={onOpenQuran}
                className="rounded-full border border-emerald-600/40 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
              >
                Kur&apos;an Oku →
              </button>
            )}
            <button
              type="button"
              onClick={onOpenSurahStudy}
              className="rounded-full border border-rubric-600/40 bg-rubric-50 px-3 py-1 text-xs font-semibold text-rubric-700 hover:bg-rubric-100 cursor-pointer"
            >
              Sûreni Bul →
            </button>
          </div>
        </div>

        {/* Daily Reading Goal Progress Bar */}
        <div className="rounded-xl border border-stone-200 bg-stone-50/90 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-stone-800">
                Bugünkü Hedef: <strong className="text-rubric-700">{summary.todayAyahs}</strong> / {dailyGoal} âyet
              </span>
              {summary.goalCompletedToday ? (
                <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                  ✓ Günlük hedef tamamlandı
                </span>
              ) : (
                <span className="text-[11px] text-stone-500">
                  (%{summary.goalProgressPct})
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-[11px]" role="group" aria-label="Günlük âyet hedefi seç">
              <span className="text-stone-500 mr-1">Hedef:</span>
              {DAILY_GOAL_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => void handleSelectGoal(opt)}
                  aria-pressed={dailyGoal === opt}
                  className={`rounded-md px-2 py-0.5 font-semibold transition cursor-pointer ${
                    dailyGoal === opt
                      ? 'bg-rubric-700 text-white shadow-2xs'
                      : 'border border-stone-300 bg-white text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200" role="progressbar" aria-valuenow={summary.goalProgressPct} aria-valuemin={0} aria-valuemax={100}>
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                summary.goalCompletedToday ? 'bg-emerald-600' : 'bg-rubric-600'
              }`}
              style={{ width: `${summary.goalProgressPct}%` }}
            />
          </div>
        </div>

        {/* 4 Metric Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Çalışılan Âyet</span>
            <p className="mt-0.5 text-lg font-extrabold text-rubric-700">{summary.totalAyahs}</p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Sahîh Hadis</span>
            <p className="mt-0.5 text-lg font-extrabold text-stone-900">{summary.totalHadiths}</p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Zor Kelime</span>
            <p className="mt-0.5 text-lg font-extrabold text-gold-600">{summary.totalWords}</p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Tefsir Penceresi</span>
            <p className="mt-0.5 text-lg font-extrabold text-stone-900">{summary.totalTafsirs}</p>
          </div>
        </div>

        {/* 14-Day Activity Bar Chart */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[10px]">
            <p className="font-semibold uppercase tracking-wider text-stone-500">Son 14 Günlük Okuma Takvimi</p>
            <div className="flex items-center gap-3 text-stone-500">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-xs bg-emerald-600 inline-block" /> Hedef tamam
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-xs bg-rubric-600 inline-block" /> Okuma var
              </span>
            </div>
          </div>
          <div className="grid grid-cols-14 gap-1 items-end h-14">
            {summary.last14Days.map((day) => {
              const pct = day.score > 0 ? Math.max(18, Math.round((day.score / maxScore) * 100)) : 8
              return (
                <div
                  key={day.date}
                  className="flex flex-col items-center gap-1 h-full justify-end"
                  title={`${day.label}: ${day.ayahs} âyet · toplam ${day.score} çalışma${day.metGoal ? ' (Hedef tamam)' : ''}`}
                >
                  <div
                    className={`w-full rounded-t-sm transition-all ${
                      day.metGoal ? 'bg-emerald-600' : day.score > 0 ? 'bg-rubric-600' : 'bg-stone-200'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
              )
            })}
          </div>
          <div className="flex items-center justify-between text-[10px] text-stone-400">
            <span>{summary.last14Days[0]?.label}</span>
            <span>{summary.last14Days[6]?.label}</span>
            <span>Bugün ({summary.last14Days[13]?.label})</span>
          </div>
        </div>
      </div>
    </section>
  )
}
