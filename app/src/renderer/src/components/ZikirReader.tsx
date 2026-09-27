import { useEffect, useState } from 'react'
import type { WirdText } from '../../../main/db/queries'

function todayIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function todayDayOfWeek(): number {
  const jsDay = new Date().getDay() // 0=Sunday..6=Saturday
  return jsDay === 0 ? 7 : jsDay // 1=Monday..7=Sunday
}

const WEEKDAY_LABELS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
const MONTH_LABELS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
]

function yearMonthKey(year: number, month: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}`
}

function WirdCalendar({ refreshSignal }: { refreshSignal: number }): React.JSX.Element {
  const [cursor, setCursor] = useState(() => new Date())
  const [monthLog, setMonthLog] = useState<Record<string, number>>({})
  const today = todayIso()

  const year = cursor.getFullYear()
  const month = cursor.getMonth()

  useEffect(() => {
    window.api.getWirdLogMonth(yearMonthKey(year, month)).then(setMonthLog)
  }, [year, month, refreshSignal])

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstJsDay = new Date(year, month, 1).getDay() // 0=Sunday..6=Saturday
  const leadingBlanks = firstJsDay === 0 ? 6 : firstJsDay - 1 // Monday-first offset

  const cells: (number | null)[] = [...Array(leadingBlanks).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]

  return (
    <div className="mb-8 rounded-sm border border-stone-300 p-4">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCursor(new Date(year, month - 1, 1))}
          aria-label="Önceki ay"
          className="text-xs uppercase text-stone-500 hover:text-rubric-700"
        >
          ◂
        </button>
        <p className="text-xs tracking-wider text-stone-500">
          {MONTH_LABELS[month]} {year}
        </p>
        <button
          type="button"
          onClick={() => setCursor(new Date(year, month + 1, 1))}
          aria-label="Sonraki ay"
          className="text-xs uppercase text-stone-500 hover:text-rubric-700"
        >
          ▸
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="pb-1 text-stone-400">
            {label}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`blank-${i}`} />
          const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          const count = monthLog[iso] ?? 0
          return (
            <div
              key={iso}
              title={count > 0 ? `${count} vird okundu` : undefined}
              className={`rounded-sm py-1 ${
                iso === today ? 'border border-rubric-600' : ''
              } ${count > 0 ? 'bg-mushaf-200 font-semibold text-stone-900' : 'text-stone-500'}`}
            >
              {day}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function ZikirReader(): React.JSX.Element {
  const [wirds, setWirds] = useState<WirdText[]>([])
  const [log, setLog] = useState<Record<string, boolean>>({})
  const [tesbih, setTesbih] = useState(0)
  const [calendarRefresh, setCalendarRefresh] = useState(0)
  const today = todayIso()

  useEffect(() => {
    const dayOfWeek = todayDayOfWeek()
    window.api.getWirdForDay(dayOfWeek).then(setWirds)
    window.api.getWirdLog(today).then(setLog)
    // today/todayIso() intentionally read once per mount, not re-derived per render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function toggleDone(wirdId: string): void {
    const next = !log[wirdId]
    setLog((prev) => ({ ...prev, [wirdId]: next }))
    window.api.setWirdDone(today, wirdId, next)
    setCalendarRefresh((n) => n + 1)
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between border-b border-stone-300 pb-4">
        <div>
          <p className="text-xs tracking-wider text-stone-400">ZİKİR VE EVRÂD</p>
          <h2 className="mt-1 text-lg text-stone-900">Bugünün virdi</h2>
        </div>
        <div className="flex items-center gap-3 rounded-sm border border-stone-300 px-3 py-1.5">
          <span className="text-xs tracking-wide text-stone-500">TESBİH</span>
          <span className="w-8 text-center text-lg font-bold text-rubric-700">{tesbih}</span>
          <button
            type="button"
            onClick={() => setTesbih((n) => n + 1)}
            className="rounded-sm border border-stone-300 px-2 py-0.5 text-xs uppercase hover:bg-stone-200"
          >
            Say
          </button>
          <button
            type="button"
            onClick={() => setTesbih(0)}
            className="text-xs uppercase text-stone-400 hover:text-stone-700"
          >
            Sıfırla
          </button>
        </div>
      </div>

      <WirdCalendar refreshSignal={calendarRefresh} />

      {wirds.length === 0 ? (
        <p className="text-sm text-stone-500">Bugün için kayıtlı bir vird yok.</p>
      ) : (
        <div className="space-y-8">
          {wirds.map((w) => (
            <article key={w.id}>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-stone-800">{w.title}</h3>
                <label className="flex items-center gap-1.5 text-xs text-stone-500">
                  <input
                    type="checkbox"
                    checked={Boolean(log[w.id])}
                    onChange={() => toggleDone(w.id)}
                    aria-label="Okudum"
                    className="accent-rubric-600"
                  />
                  Okudum
                </label>
              </div>
              <p
                dir="rtl"
                className="max-w-prose whitespace-pre-line text-right font-arabic text-stone-800"
                style={{ fontSize: 'calc(1.4rem * var(--arabic-scale, 1.2))', lineHeight: 2 }}
              >
                {w.text_ar}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
