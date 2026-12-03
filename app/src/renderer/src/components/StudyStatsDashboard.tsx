import { useEffect, useState } from 'react'
import { computeStudySummary, parseStudyStats, STUDY_STATS_KEY } from '../utils/studyStats'
import { getDueSrsCards, parseSrsDeck, SRS_SETTING_KEY } from '../utils/srsEngine'

interface StudyStatsDashboardProps {
  onOpenSurahStudy: () => void
}

export function StudyStatsDashboard({ onOpenSurahStudy }: StudyStatsDashboardProps): React.JSX.Element {
  const [summary, setSummary] = useState(() => computeStudySummary({ days: {} }))
  const [dueSrsCount, setDueSrsCount] = useState(0)

  useEffect(() => {
    let alive = true
    if (typeof window.api?.getSetting !== 'function') return
    Promise.all([
      window.api.getSetting(STUDY_STATS_KEY).catch(() => null),
      window.api.getSetting(SRS_SETTING_KEY).catch(() => null)
    ]).then(([rawStats, rawSrs]) => {
      if (!alive) return
      setSummary(computeStudySummary(parseStudyStats(rawStats)))
      setDueSrsCount(getDueSrsCards(parseSrsDeck(rawSrs)).length)
    })
    return () => {
      alive = false
    }
  }, [])

  const maxScore = Math.max(1, ...summary.last14Days.map((d) => d.score))

  return (
    <section aria-label="Günlük İlim Virdi ve Seri Panosu" className="bezel-outer">
      <div className="bezel-inner p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="obsidian-pill obsidian-pill--emerald">Günlük İlim Virdi &amp; Seri</span>
            <h2 className="mt-1 font-serif text-base font-semibold text-stone-900">
              {summary.streakDays > 0
                ? `${summary.streakDays} Günlük Kesintisiz İlim Serisi`
                : 'Bugün İlk Sûre Çalışmanı Başlat'}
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
            <button
              type="button"
              onClick={onOpenSurahStudy}
              className="rounded-full border border-rubric-600/40 bg-rubric-50 px-3 py-1 text-xs font-semibold text-rubric-700 hover:bg-rubric-100 cursor-pointer"
            >
              Sûreni Bul →
            </button>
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
          <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500">Son 14 Günlük İlim Grafiği</p>
          <div className="grid grid-cols-14 gap-1 items-end h-14">
            {summary.last14Days.map((day) => {
              const pct = day.score > 0 ? Math.max(18, Math.round((day.score / maxScore) * 100)) : 8
              return (
                <div key={day.date} className="flex flex-col items-center gap-1 h-full justify-end" title={`${day.label}: ${day.score} çalışma`}>
                  <div
                    className={`w-full rounded-t-sm transition-all ${
                      day.score > 0 ? 'bg-rubric-600' : 'bg-stone-200'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
