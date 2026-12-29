import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  SUNNET_DHIKR_CATALOG,
  SUNNET_DHIKR_SLOTS,
  computeSunnetReminderSchedules,
  formatTimeHm,
  getSuggestedDhikrSlot,
  getSunnetTodayKey,
  loadSunnetCountsForDate,
  loadSunnetReminderSettings,
  saveSunnetCountsForDate,
  saveSunnetReminderSettings,
  type DhikrTimeSlotId,
  type SunnetDhikr,
  type SunnetReminderSettings
} from '../data/sunnetZikirCatalog'
import {
  scheduleNativeSunnetReminders,
  sendNativeTestSunnetReminder
} from '../platform/capacitorSqliteBridge'

function parseHm(value: string, fallbackH: number, fallbackM: number): { h: number; m: number } {
  const [hs, ms] = value.split(':')
  const h = Number(hs)
  const m = Number(ms)
  if (!Number.isFinite(h) || !Number.isFinite(m)) return { h: fallbackH, m: fallbackM }
  return { h: Math.max(0, Math.min(23, h)), m: Math.max(0, Math.min(59, m)) }
}

export function SunnetZikirPanel(): React.JSX.Element {
  const todayKey = useMemo(() => getSunnetTodayKey(), [])
  const suggestedSlot = useMemo(() => getSuggestedDhikrSlot(), [])
  const [selectedSlot, setSelectedSlot] = useState<'all' | DhikrTimeSlotId>('all')
  const [counts, setCounts] = useState<Record<string, number>>(() => loadSunnetCountsForDate(todayKey))
  const [activeDhikrId, setActiveDhikrId] = useState<string | null>(null)
  const [remindersOpen, setRemindersOpen] = useState(false)
  const [reminders, setReminders] = useState<SunnetReminderSettings>(() => loadSunnetReminderSettings())
  const [reminderStatus, setReminderStatus] = useState<string | null>(null)

  const activeDhikr = useMemo(
    () => SUNNET_DHIKR_CATALOG.find((d) => d.id === activeDhikrId) ?? null,
    [activeDhikrId]
  )

  const filteredDhikrs = useMemo(() => {
    if (selectedSlot === 'all') return SUNNET_DHIKR_CATALOG
    return SUNNET_DHIKR_CATALOG.filter((d) => d.slot === selectedSlot)
  }, [selectedSlot])

  const completedCount = useMemo(
    () => SUNNET_DHIKR_CATALOG.filter((d) => (counts[d.id] ?? 0) >= d.targetCount).length,
    [counts]
  )

  const totalTapsToday = useMemo(
    () => Object.values(counts).reduce((sum, n) => sum + (Number.isFinite(n) ? n : 0), 0),
    [counts]
  )

  const completionPct = Math.round((completedCount / SUNNET_DHIKR_CATALOG.length) * 100)

  function updateCount(dhikr: SunnetDhikr, nextValue: number): void {
    const safe = Math.max(0, nextValue)
    setCounts((prev) => {
      const updated = { ...prev, [dhikr.id]: safe }
      saveSunnetCountsForDate(updated, todayKey)
      return updated
    })
    if (typeof window.api?.setWirdCounter === 'function') {
      void Promise.resolve(window.api.setWirdCounter(todayKey, `sunnet:${dhikr.id}`, safe)).catch(() => undefined)
    }
    if (safe > (counts[dhikr.id] ?? 0) && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(safe === dhikr.targetCount ? [25, 40, 35] : 14)
      } catch {
        // ignore vibration unsupported
      }
    }
  }

  // Keyboard Space / Enter / Escape support in focus tesbih view
  useEffect(() => {
    if (!activeDhikr) return
    const onKey = (e: KeyboardEvent): void => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'Escape') {
        setActiveDhikrId(null)
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        updateCount(activeDhikr, (counts[activeDhikr.id] ?? 0) + 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDhikr, counts])

  // Escape closes Reminder Settings Modal
  useEffect(() => {
    if (!remindersOpen) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setRemindersOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [remindersOpen])

  async function handleSaveReminders(next: SunnetReminderSettings): Promise<void> {
    setReminders(next)
    saveSunnetReminderSettings(next)
    const schedules = computeSunnetReminderSchedules(next)
    const nativeRes = await scheduleNativeSunnetReminders(schedules)
    if (nativeRes.supported) {
      setReminderStatus(`${nativeRes.scheduled} günlük hatırlatıcı telefonunuza zamanlandı.`)
      return
    }
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        if (Notification.permission === 'default') {
          await Notification.requestPermission()
        }
      } catch {
        // ignore
      }
    }
    setReminderStatus(`${schedules.length} hatırlatıcı kaydedildi (uygulama açıkken vakit gelince uyarır).`)
  }

  async function handleTestReminder(): Promise<void> {
    const title = '🌿 Sünnet & Zikir'
    const body = 'Sübhânallâhi ve bi-hamdihî — Hatırlatıcı bildiriminiz sorunsuz çalışıyor!'
    const sentNative = await sendNativeTestSunnetReminder(title, body)
    if (sentNative) {
      setReminderStatus('Test bildirimi telefonunuza gönderildi.')
      return
    }
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        let perm = Notification.permission
        if (perm === 'default') perm = await Notification.requestPermission()
        if (perm === 'granted') {
          new Notification(title, { body })
          setReminderStatus('Masaüstü test bildirimi gönderildi.')
          return
        }
      } catch {
        // ignore
      }
    }
    setReminderStatus('Bildirim testi hazır: "Sübhânallâhi ve bi-hamdihî" (tarayıcı bildirim izni kapalı).')
  }

  function stepActiveDhikr(delta: -1 | 1): void {
    if (!activeDhikr) return
    const idx = SUNNET_DHIKR_CATALOG.findIndex((d) => d.id === activeDhikr.id)
    if (idx < 0) return
    const nextIdx = (idx + delta + SUNNET_DHIKR_CATALOG.length) % SUNNET_DHIKR_CATALOG.length
    setActiveDhikrId(SUNNET_DHIKR_CATALOG[nextIdx].id)
  }

  const suggestedSlotMeta = SUNNET_DHIKR_SLOTS.find((s) => s.id === suggestedSlot)!

  return (
    <div className="kp-screen-enter space-y-5">
      {/* Daily Progress & Quick Actions Hero */}
      <div className="home-card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-rubric-700">
              SÜNNET ZİKİR &amp; GÜNLÜK VAKİTLER
            </p>
            <h2 className="mt-0.5 font-serif text-lg sm:text-xl font-bold text-stone-900">
              Sahih Hadislerle Günlük Zikir Takibi
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Bugün <strong>{completedCount} / {SUNNET_DHIKR_CATALOG.length}</strong> zikir tamamlandı · Toplam{' '}
              <strong>{totalTapsToday.toLocaleString('tr-TR')}</strong> tesbih
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSlot(suggestedSlot)}
              className="min-h-[38px] rounded-xl border border-rubric-200 bg-rubric-50 px-3 py-1.5 text-xs font-semibold text-rubric-700 hover:bg-rubric-100 cursor-pointer"
            >
              {suggestedSlotMeta.emoji} Şu An: {suggestedSlotMeta.title}
            </button>
            <button
              type="button"
              onClick={() => {
                setReminderStatus(null)
                setRemindersOpen(true)
              }}
              className="min-h-[38px] rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-rubric-600 hover:text-rubric-700 cursor-pointer"
            >
              🔔 Hatırlatıcılar
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-200">
            <div
              className="h-full rounded-full bg-rubric-700 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-stone-500">
            <span>Günlük ilerleme: %{completionPct}</span>
            <span>Buhârî · Müslim · Ebû Dâvûd · Tirmizî</span>
          </div>
        </div>
      </div>

      {/* 6 Time-Slot Tabs — Horizontal Scrollable on Mobile/Tablet */}
      <div
        className="reader-topbar__group rounded-2xl border border-stone-200 bg-stone-100/80 p-1.5"
        role="tablist"
        aria-label="Zikir Vakitleri"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedSlot === 'all'}
          onClick={() => setSelectedSlot('all')}
          className={`reader-pill min-h-[36px] transition cursor-pointer ${
            selectedSlot === 'all'
              ? 'bg-rubric-700 text-white font-semibold shadow-2xs'
              : 'text-stone-700 hover:bg-stone-200/70'
          }`}
        >
          Tümü ({SUNNET_DHIKR_CATALOG.length})
        </button>
        {SUNNET_DHIKR_SLOTS.map((slot) => {
          const slotItems = SUNNET_DHIKR_CATALOG.filter((d) => d.slot === slot.id)
          const doneInSlot = slotItems.filter((d) => (counts[d.id] ?? 0) >= d.targetCount).length
          const isSelected = selectedSlot === slot.id
          return (
            <button
              key={slot.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedSlot(slot.id)}
              className={`reader-pill min-h-[36px] transition cursor-pointer ${
                isSelected
                  ? 'bg-rubric-700 text-white font-semibold shadow-2xs'
                  : 'text-stone-700 hover:bg-stone-200/70'
              }`}
            >
              {slot.emoji} {slot.title} ({doneInSlot}/{slotItems.length})
            </button>
          )
        })}
      </div>

      {/* Dhikr Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filteredDhikrs.map((dhikr) => {
          const slotMeta = SUNNET_DHIKR_SLOTS.find((s) => s.id === dhikr.slot)!
          const current = counts[dhikr.id] ?? 0
          const isDone = current >= dhikr.targetCount
          const pct = Math.min(100, Math.round((current / dhikr.targetCount) * 100))

          return (
            <div
              key={dhikr.id}
              className={`home-card p-4 flex flex-col justify-between gap-3 transition ${
                isDone ? 'border-emerald-500/50 bg-emerald-500/5' : 'hover:border-rubric-600/40'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-600">
                      {slotMeta.emoji} {slotMeta.title}
                    </span>
                    <h3 className="mt-1 font-serif text-base font-bold text-stone-900">
                      {dhikr.title}
                    </h3>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                      isDone
                        ? 'bg-emerald-600 text-white'
                        : 'border border-stone-200 bg-stone-50 text-stone-700'
                    }`}
                  >
                    {isDone ? `✓ ${current}/${dhikr.targetCount}` : `${current}/${dhikr.targetCount}`}
                  </span>
                </div>

                <p
                  dir="rtl"
                  lang="ar"
                  className="mushaf-arabic-text text-right text-stone-900 line-clamp-2"
                  style={{ fontSize: 'var(--arabic-page)' }}
                >
                  {dhikr.arabic}
                </p>

                <p className="text-xs italic text-stone-600 line-clamp-2">
                  {dhikr.transliteration}
                </p>
                <p className="text-xs leading-relaxed text-stone-700 line-clamp-2">
                  {dhikr.meaning}
                </p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-stone-200/70">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200/80">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      isDone ? 'bg-emerald-600' : 'bg-rubric-600'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-stone-500 truncate">{dhikr.source}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateCount(dhikr, current + 1)}
                      aria-label={`${dhikr.title} +1`}
                      className="min-h-[36px] rounded-xl border border-rubric-600/40 bg-rubric-50 px-3 py-1 text-xs font-bold text-rubric-800 hover:bg-rubric-100 cursor-pointer"
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveDhikrId(dhikr.id)}
                      className="min-h-[36px] rounded-xl bg-rubric-700 px-3.5 py-1 text-xs font-semibold text-white hover:bg-rubric-800 cursor-pointer"
                    >
                      Zikre Başla
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Full Focus Tesbih Detail Modal */}
      {activeDhikr && (() => {
        const current = counts[activeDhikr.id] ?? 0
        const isDone = current >= activeDhikr.targetCount
        const ratio = Math.min(1, current / activeDhikr.targetCount)
        const radius = 56
        const circumference = 2 * Math.PI * radius
        const dashOffset = circumference * (1 - ratio)
        const slotMeta = SUNNET_DHIKR_SLOTS.find((s) => s.id === activeDhikr.slot)!

        const focusModal = (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeDhikr.title}
            className="fixed inset-0 z-[105] flex items-center justify-center bg-black/70 p-3 sm:p-5 backdrop-blur-sm"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setActiveDhikrId(null)}
          >
            <div
              className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl border border-stone-200 bg-[var(--surface-card,#ffffff)] p-5 sm:p-6 shadow-2xl space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Top Bar */}
              <div className="flex items-start justify-between gap-3 border-b border-stone-200 pb-3">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-600">
                    {slotMeta.emoji} {slotMeta.title} · Hedef {activeDhikr.targetCount}
                  </span>
                  <h3 className="mt-1 font-serif text-lg sm:text-xl font-bold text-stone-900">
                    {activeDhikr.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveDhikrId(null)}
                  className="min-h-[38px] min-w-[38px] rounded-xl border border-stone-300 bg-stone-50 px-3 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  Kapat
                </button>
              </div>

              {/* Arabic Text */}
              <div className="rounded-2xl border border-stone-200 bg-mushaf-50/70 p-4 sm:p-5">
                <p
                  dir="rtl"
                  lang="ar"
                  className="mushaf-arabic-text text-right text-stone-950 leading-[2.35]"
                  style={{ fontSize: 'var(--arabic-display)' }}
                >
                  {activeDhikr.arabic}
                </p>
              </div>

              {/* Transliteration, Meaning & Virtue */}
              <div className="space-y-2.5 text-sm">
                <div className="rounded-xl border border-stone-200/80 bg-stone-50/80 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Türkçe Okunuşu</p>
                  <p className="mt-1 font-medium text-stone-800 leading-relaxed">{activeDhikr.transliteration}</p>
                </div>
                <div className="rounded-xl border border-stone-200/80 bg-stone-50/80 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Türkçe Manası</p>
                  <p className="mt-1 text-stone-800 leading-relaxed">{activeDhikr.meaning}</p>
                </div>
                <div className="rounded-xl border border-rubric-200 bg-rubric-50 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-rubric-700">Fazileti &amp; Kaynak</p>
                  <p className="mt-1 text-xs sm:text-sm text-stone-800 leading-relaxed">{activeDhikr.virtue}</p>
                  <p className="mt-1.5 text-[11px] font-semibold text-rubric-700">Kaynak: {activeDhikr.source}</p>
                </div>
              </div>

              {/* Big Circular Tap Counter */}
              <div className="flex flex-col items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => updateCount(activeDhikr, current + 1)}
                  aria-label="Zikir sayacını artır"
                  className="relative flex h-36 w-36 items-center justify-center rounded-full bg-rubric-50 hover:bg-rubric-100/80 active:scale-95 transition shadow-md cursor-pointer select-none"
                >
                  <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
                    <circle
                      cx="64"
                      cy="64"
                      r={radius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      className="text-stone-200"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r={radius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      className={isDone ? 'text-emerald-600 transition-all duration-200' : 'text-rubric-700 transition-all duration-200'}
                    />
                  </svg>
                  <div className="relative text-center">
                    <div className="text-3xl font-bold tabular-nums text-stone-900">{current}</div>
                    <div className="text-xs font-semibold text-stone-500">/ {activeDhikr.targetCount}</div>
                    <div className="mt-0.5 text-[10px] font-semibold text-rubric-700">
                      {isDone ? '✓ Tamamlandı' : 'Dokun (+1)'}
                    </div>
                  </div>
                </button>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={current <= 0}
                    onClick={() => updateCount(activeDhikr, current - 1)}
                    className="min-h-[38px] rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                  >
                    -1 Geri Al
                  </button>
                  <button
                    type="button"
                    onClick={() => updateCount(activeDhikr, 0)}
                    className="min-h-[38px] rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                  >
                    Sıfırla
                  </button>
                  {!isDone && (
                    <button
                      type="button"
                      onClick={() => updateCount(activeDhikr, activeDhikr.targetCount)}
                      className="min-h-[38px] rounded-xl border border-rubric-200 bg-rubric-50 px-3.5 py-1.5 text-xs font-semibold text-rubric-700 hover:bg-rubric-100 cursor-pointer"
                    >
                      ✓ Hedefi Tamamla
                    </button>
                  )}
                </div>

                {/* Prev / Next Dhikr Navigation */}
                <div className="flex w-full items-center justify-between gap-2 pt-2 border-t border-stone-200">
                  <button
                    type="button"
                    onClick={() => stepActiveDhikr(-1)}
                    className="min-h-[40px] rounded-xl border border-stone-300 bg-stone-50 px-4 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                  >
                    ◀ Önceki Zikir
                  </button>
                  <span className="text-[11px] text-stone-400 hidden sm:inline">Boşluk (Space) tuşuyla da sayabilirsiniz</span>
                  <button
                    type="button"
                    onClick={() => stepActiveDhikr(1)}
                    className="min-h-[40px] rounded-xl border border-stone-300 bg-stone-50 px-4 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                  >
                    Sonraki Zikir ▶
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
        return typeof document !== 'undefined' ? createPortal(focusModal, document.body) : focusModal
      })()}

      {/* Reminder Settings Modal */}
      {remindersOpen && (() => {
        const reminderModal = (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sünnet Zikir Hatırlatıcı Ayarları"
          className="fixed inset-0 z-[108] flex items-center justify-center bg-black/70 p-3 sm:p-5 backdrop-blur-sm"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setRemindersOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-stone-200 bg-[var(--surface-card,#ffffff)] p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-stone-900">🔔 Zikir Hatırlatıcıları</h3>
                <p className="text-xs text-stone-500">Sabah, akşam, uyku ve gün içi aralıklı zikir uyarıları</p>
              </div>
              <button
                type="button"
                onClick={() => setRemindersOpen(false)}
                className="min-h-[36px] rounded-xl border border-stone-300 bg-stone-50 px-3 text-xs font-semibold text-stone-700 cursor-pointer"
              >
                Kapat
              </button>
            </div>

            <div className="space-y-3 text-sm">
              {/* Sabah */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reminders.morningEnabled}
                    onChange={(e) => setReminders((r) => ({ ...r, morningEnabled: e.target.checked }))}
                  />
                  <span className="font-semibold text-stone-800">☀️ Sabah Zikirleri</span>
                </label>
                <input
                  type="time"
                  aria-label="Sabah hatırlatma saati"
                  value={formatTimeHm(reminders.morningHour, reminders.morningMinute)}
                  onChange={(e) => {
                    const { h, m } = parseHm(e.target.value, reminders.morningHour, reminders.morningMinute)
                    setReminders((r) => ({ ...r, morningHour: h, morningMinute: m }))
                  }}
                  className="rounded-lg border border-stone-300 bg-stone-50 px-2 py-1 text-xs font-semibold text-stone-900"
                />
              </div>

              {/* Akşam */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reminders.eveningEnabled}
                    onChange={(e) => setReminders((r) => ({ ...r, eveningEnabled: e.target.checked }))}
                  />
                  <span className="font-semibold text-stone-800">🌇 Akşam Zikirleri</span>
                </label>
                <input
                  type="time"
                  aria-label="Akşam hatırlatma saati"
                  value={formatTimeHm(reminders.eveningHour, reminders.eveningMinute)}
                  onChange={(e) => {
                    const { h, m } = parseHm(e.target.value, reminders.eveningHour, reminders.eveningMinute)
                    setReminders((r) => ({ ...r, eveningHour: h, eveningMinute: m }))
                  }}
                  className="rounded-lg border border-stone-300 bg-stone-50 px-2 py-1 text-xs font-semibold text-stone-900"
                />
              </div>

              {/* Uyku */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reminders.sleepEnabled}
                    onChange={(e) => setReminders((r) => ({ ...r, sleepEnabled: e.target.checked }))}
                  />
                  <span className="font-semibold text-stone-800">🌙 Uyumadan Önce</span>
                </label>
                <input
                  type="time"
                  aria-label="Uyku hatırlatma saati"
                  value={formatTimeHm(reminders.sleepHour, reminders.sleepMinute)}
                  onChange={(e) => {
                    const { h, m } = parseHm(e.target.value, reminders.sleepHour, reminders.sleepMinute)
                    setReminders((r) => ({ ...r, sleepHour: h, sleepMinute: m }))
                  }}
                  className="rounded-lg border border-stone-300 bg-stone-50 px-2 py-1 text-xs font-semibold text-stone-900"
                />
              </div>

              {/* Gün İçi Aralıklı */}
              <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-3 space-y-2.5">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reminders.intervalEnabled}
                    onChange={(e) => setReminders((r) => ({ ...r, intervalEnabled: e.target.checked }))}
                  />
                  <span className="font-semibold text-stone-800">🌿 Gün İçi Aralıklı Zikir</span>
                </label>
                {reminders.intervalEnabled && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600 pl-6">
                    <span>Sıklık:</span>
                    <select
                      aria-label="Gün içi hatırlatma sıklığı"
                      value={reminders.intervalHours}
                      onChange={(e) => setReminders((r) => ({ ...r, intervalHours: Number(e.target.value) }))}
                      className="rounded-lg border border-stone-300 bg-stone-50 px-2 py-1 font-semibold text-stone-900"
                    >
                      <option value={2}>Her 2 saatte bir</option>
                      <option value={3}>Her 3 saatte bir</option>
                      <option value={4}>Her 4 saatte bir</option>
                    </select>
                    <span>({reminders.intervalStartHour}:00 – {reminders.intervalEndHour}:00)</span>
                  </div>
                )}
              </div>
            </div>

            {reminderStatus && (
              <p className="rounded-xl border border-rubric-200 bg-rubric-50 px-3 py-2 text-xs font-medium text-rubric-700">
                {reminderStatus}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-200">
              <button
                type="button"
                onClick={() => void handleTestReminder()}
                className="min-h-[40px] rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                Test Bildirimi Gönder
              </button>
              <button
                type="button"
                onClick={() => void handleSaveReminders(reminders)}
                className="min-h-[40px] rounded-xl bg-rubric-700 px-5 py-2 text-xs font-semibold text-white hover:bg-rubric-800 cursor-pointer"
              >
                Hatırlatıcıları Kaydet
              </button>
            </div>
          </div>
        </div>
        )
        return typeof document !== 'undefined' ? createPortal(reminderModal, document.body) : reminderModal
      })()}
    </div>
  )
}
