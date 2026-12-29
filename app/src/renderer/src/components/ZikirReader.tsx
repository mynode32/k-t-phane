import { useEffect, useState } from 'react'
import type { BookSection, WirdText } from '../../../main/db/queries'
import { SunnetZikirPanel } from './SunnetZikirPanel'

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

const GENERAL_TESBIH_ID = '__genel_tesbih__'

function yearMonthKey(year: number, month: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}`
}

function WirdCalendar({
  refreshSignal,
  selectedDay,
  onSelectDay
}: {
  refreshSignal: number
  selectedDay: string | null
  onSelectDay: (iso: string) => void
}): React.JSX.Element {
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
    <div className="mb-6 rounded-sm border border-stone-300 p-4 bg-white/40">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCursor(new Date(year, month - 1, 1))}
          aria-label="Önceki ay"
          className="text-xs uppercase text-stone-500 hover:text-rubric-700"
        >
          ◂
        </button>
        <p className="text-xs font-semibold tracking-wider text-stone-600">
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
          <div key={label} className="pb-1 text-stone-400 font-medium">
            {label}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`blank-${i}`} />
          const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          const count = monthLog[iso] ?? 0
          const isSelected = selectedDay === iso
          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelectDay(iso)}
              aria-pressed={isSelected}
              title={count > 0 ? `${count} vird okundu` : 'Kayıt yok'}
              className={`rounded py-1 transition ${
                isSelected
                  ? 'ring-2 ring-rubric-600'
                  : iso === today
                  ? 'border border-rubric-600 font-bold'
                  : ''
              } ${count > 0 ? 'bg-mushaf-200 font-semibold text-stone-900' : 'text-stone-500 hover:bg-stone-100'}`}
            >
              {day}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function ZikirReader({
  defaultMode = 'evrad'
}: {
  defaultMode?: 'sunnet' | 'evrad'
} = {}): React.JSX.Element {
  const [mode, setMode] = useState<'sunnet' | 'evrad'>(defaultMode)
  const [collectionTab, setCollectionTab] = useState<'today' | 'hisnul-muslim' | 'quran-prophets' | 'al-adhkar' | 'all'>('today')
  const [wirds, setWirds] = useState<WirdText[]>([])
  const [adhkarSections, setAdhkarSections] = useState<BookSection[]>([])
  const [adhkarLoading, setAdhkarLoading] = useState(false)
  const [adhkarQuery, setAdhkarQuery] = useState('')
  const [adhkarVisible, setAdhkarVisible] = useState(60)
  const [expandedAdhkarId, setExpandedAdhkarId] = useState<number | null>(null)
  const [log, setLog] = useState<Record<string, boolean>>({})
  const [tesbih, setTesbih] = useState(0)
  const [cardCounters, setCardCounters] = useState<Record<string, number>>({})
  const [calendarRefresh, setCalendarRefresh] = useState(0)
  const [searchFilter, setSearchFilter] = useState('')
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [dayDetail, setDayDetail] = useState<{ done: string[]; counters: Record<string, number> } | null>(null)
  const today = todayIso()

  useEffect(() => {
    window.api.getWirdLog(today).then(setLog)
  }, [today])

  // Kalıcı zikir sayaçları (bugüne ait) — uygulama kapansa da korunur.
  useEffect(() => {
    if (typeof window.api.getWirdCounters !== 'function') return
    window.api.getWirdCounters(today).then((counters) => {
      setCardCounters(counters)
      setTesbih(counters[GENERAL_TESBIH_ID] ?? 0)
    })
  }, [today])

  // Seçilen güne ait kayıt ayrıntısı (takvimden gün seçilince).
  useEffect(() => {
    if (!selectedDay) {
      setDayDetail(null)
      return
    }
    const logPromise =
      typeof window.api.getWirdLog === 'function' ? window.api.getWirdLog(selectedDay) : Promise.resolve({})
    const countersPromise =
      typeof window.api.getWirdCounters === 'function'
        ? window.api.getWirdCounters(selectedDay)
        : Promise.resolve({})
    Promise.all([logPromise, countersPromise]).then(([dayLog, counters]) => {
      setDayDetail({ done: Object.entries(dayLog).filter(([, v]) => v).map(([k]) => k), counters })
    })
  }, [selectedDay])

  useEffect(() => {
    if (collectionTab === 'al-adhkar') {
      if (adhkarSections.length === 0 && typeof window.api?.getBookSections === 'function') {
        setAdhkarLoading(true)
        window.api
          .getBookSections('al-adhkar-nawawi')
          .then((secs) => {
            setAdhkarSections(secs)
            setAdhkarLoading(false)
          })
          .catch(() => {
            setAdhkarLoading(false)
          })
      }
      return
    }
    if (collectionTab === 'today') {
      const dayOfWeek = todayDayOfWeek()
      window.api.getWirdForDay(dayOfWeek).then(setWirds)
    } else if (collectionTab === 'hisnul-muslim') {
      if (window.api.listWirdsByCollection) {
        window.api.listWirdsByCollection('hisnul-muslim').then(setWirds)
      } else {
        window.api.listWirdTexts().then((all) => setWirds(all.filter((w) => w.collection === 'hisnul-muslim')))
      }
    } else if (collectionTab === 'quran-prophets') {
      if (window.api.listWirdsByCollection) {
        window.api.listWirdsByCollection('quran-prophets').then(setWirds)
      } else {
        window.api.listWirdTexts().then((all) => setWirds(all.filter((w) => w.collection === 'quran-prophets')))
      }
    } else {
      window.api.listWirdTexts().then(setWirds)
    }
  }, [collectionTab, adhkarSections.length])

  function toggleDone(wirdId: string): void {
    const next = !log[wirdId]
    setLog((prev) => ({ ...prev, [wirdId]: next }))
    window.api.setWirdDone(today, wirdId, next)
    setCalendarRefresh((n) => n + 1)
  }

  function persistCounter(id: string, next: number): void {
    if (typeof window.api.setWirdCounter === 'function') window.api.setWirdCounter(today, id, next)
  }

  function incrementCard(wirdId: string): void {
    setCardCounters((prev) => {
      const next = (prev[wirdId] ?? 0) + 1
      persistCounter(wirdId, next)
      return { ...prev, [wirdId]: next }
    })
  }

  function resetCard(wirdId: string): void {
    setCardCounters((prev) => ({ ...prev, [wirdId]: 0 }))
    persistCounter(wirdId, 0)
  }

  function incrementTesbih(): void {
    setTesbih((n) => {
      const next = n + 1
      persistCounter(GENERAL_TESBIH_ID, next)
      return next
    })
  }

  function resetTesbih(): void {
    setTesbih(0)
    persistCounter(GENERAL_TESBIH_ID, 0)
  }

  const titleFor = (id: string): string => wirds.find((w) => w.id === id)?.title ?? id

  const filteredWirds = wirds.filter((w) => {
    if (!searchFilter.trim()) return true
    const q = searchFilter.toLowerCase().trim()
    return (
      w.title.toLowerCase().includes(q) ||
      (w.meaning_tr && w.meaning_tr.toLowerCase().includes(q)) ||
      (w.virtue_tr && w.virtue_tr.toLowerCase().includes(q))
    )
  })

  // Tam ekran odak modu: tek bir zikri büyük yazı ve sayaçla okumak için.
  const [focusId, setFocusId] = useState<string | null>(null)
  const focusIndex = focusId ? filteredWirds.findIndex((w) => w.id === focusId) : -1
  const focusWird = focusIndex >= 0 ? filteredWirds[focusIndex] : null

  useEffect(() => {
    if (!focusId) return
    function onKey(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        setFocusId(null)
        return
      }
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
      setFocusId((current) => {
        const index = filteredWirds.findIndex((w) => w.id === current)
        if (index < 0) return current
        const next = event.key === 'ArrowRight' ? index + 1 : index - 1
        if (next < 0 || next >= filteredWirds.length) return current
        return filteredWirds[next].id
      })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focusId, filteredWirds])

  const modeSwitcher = (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
      <div className="reader-topbar__group rounded-full border border-stone-200 bg-stone-100/90 p-1 text-xs" role="tablist" aria-label="Zikir Bölümleri">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'sunnet'}
          onClick={() => setMode('sunnet')}
          className={`reader-pill transition cursor-pointer ${
            mode === 'sunnet' ? 'bg-rubric-700 text-white font-semibold shadow-2xs' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          🕌 Sünnet Zikirleri (20)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'evrad'}
          onClick={() => setMode('evrad')}
          className={`reader-pill transition cursor-pointer ${
            mode === 'evrad' ? 'bg-rubric-700 text-white font-semibold shadow-2xs' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          📿 Evrâd, Delâilü&apos;l-Hayrât &amp; Dualar
        </button>
      </div>
    </div>
  )

  if (mode === 'sunnet') {
    return (
      <div className="mx-auto max-w-5xl pb-12">
        {modeSwitcher}
        <SunnetZikirPanel />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      {modeSwitcher}
      {/* Top Header & Master Counter */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-stone-300 pb-4">
        <div>
          <p className="text-xs font-semibold tracking-wider uppercase text-stone-400">ZİKİR, DUA VE EVRÂD-I ŞERÎFE</p>
          <h1 className="mt-1 text-xl font-bold text-stone-900">
            {collectionTab === 'today'
              ? 'Günün Virdi (Delâilü’l-Hayrât)'
              : collectionTab === 'hisnul-muslim'
              ? 'Hısnü’l-Müslim (Günlük Me’sûr Zikir ve Dualar)'
              : collectionTab === 'quran-prophets'
              ? 'Kur’ân-ı Kerîm’deki Peygamber Duaları'
              : collectionTab === 'al-adhkar'
              ? 'el-Ezkâr (İmam Nevevî · Tam Metin)'
              : 'Tüm Zikirler ve Evrâd'}
          </h1>
        </div>

        <div className="flex items-center gap-3 rounded border border-stone-300 bg-stone-50 px-3.5 py-1.5 shadow-2xs">
          <span className="text-xs font-semibold tracking-wide text-stone-500 uppercase">GENEL TESBİH</span>
          <span className="min-w-10 text-center text-xl font-bold text-rubric-700">{tesbih}</span>
          <button
            type="button"
            onClick={incrementTesbih}
            className="rounded border border-stone-300 bg-white px-3 py-1 text-xs font-semibold uppercase text-stone-800 transition hover:bg-stone-200"
          >
            Say
          </button>
          <button
            type="button"
            onClick={resetTesbih}
            className="text-xs font-medium uppercase text-stone-500 transition hover:text-stone-800"
          >
            Sıfırla
          </button>
        </div>
      </div>

      {/* Collection Navigation Tabs */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2.5">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCollectionTab('today')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              collectionTab === 'today'
                ? 'border border-rubric-600 bg-rubric-700 text-white font-semibold shadow-2xs'
                : 'border border-stone-200 bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            Günün Virdi (Hizb)
          </button>
          <button
            type="button"
            onClick={() => setCollectionTab('hisnul-muslim')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              collectionTab === 'hisnul-muslim'
                ? 'border border-rubric-600 bg-rubric-700 text-white font-semibold shadow-2xs'
                : 'border border-stone-200 bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            Hısnü’l-Müslim Duaları
          </button>
          <button
            type="button"
            onClick={() => setCollectionTab('quran-prophets')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              collectionTab === 'quran-prophets'
                ? 'border border-rubric-600 bg-rubric-700 text-white font-semibold shadow-2xs'
                : 'border border-stone-200 bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            Kur’ânî Peygamber Duaları
          </button>
          <button
            type="button"
            onClick={() => setCollectionTab('al-adhkar')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              collectionTab === 'al-adhkar'
                ? 'border border-rubric-600 bg-rubric-700 text-white font-semibold shadow-2xs'
                : 'border border-stone-200 bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            el-Ezkâr (İmam Nevevî)
          </button>
          <button
            type="button"
            onClick={() => setCollectionTab('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              collectionTab === 'all'
                ? 'border border-rubric-600 bg-rubric-700 text-white font-semibold shadow-2xs'
                : 'border border-stone-200 bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            Koleksiyonun Tümü
          </button>
        </div>

        {wirds.length > 3 ? (
          <input
            type="text"
            placeholder="Dua veya zikir ara..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="rounded border border-stone-300 bg-white px-2.5 py-1 text-xs text-stone-800 shadow-2xs focus:border-rubric-600 focus:outline-hidden"
          />
        ) : null}
      </div>

      {/* Calendar for habit tracking */}
      <WirdCalendar refreshSignal={calendarRefresh} selectedDay={selectedDay} onSelectDay={setSelectedDay} />

      {/* Selected-day detail (from the calendar) */}
      {selectedDay && dayDetail ? (
        <div className="mb-6 rounded border border-stone-300 bg-stone-50/70 p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              {new Date(`${selectedDay}T00:00:00`).toLocaleDateString('tr-TR')} kaydı
            </p>
            <button
              type="button"
              onClick={() => setSelectedDay(null)}
              className="text-xs text-stone-400 hover:text-stone-700"
            >
              Kapat
            </button>
          </div>
          {dayDetail.done.length === 0 && Object.values(dayDetail.counters).every((n) => n <= 0) ? (
            <p className="text-sm text-stone-500">Bu gün için kayıt yok.</p>
          ) : (
            <div className="space-y-1.5 text-sm text-stone-700">
              <p>
                Tamamlandı işaretlenen vird: <b>{dayDetail.done.length}</b>
              </p>
              {Object.entries(dayDetail.counters)
                .filter(([, n]) => n > 0)
                .map(([id, n]) => (
                  <p key={id} className="text-xs text-stone-500">
                    {id === GENERAL_TESBIH_ID ? 'Genel tesbih' : titleFor(id)}: <b>{n}</b> kez
                  </p>
                ))}
            </div>
          )}
        </div>
      ) : null}

      {/* List of wirds & prayers OR el-Ezkâr (Imam Nawawi) */}
      {collectionTab === 'al-adhkar' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 bg-white/60 p-3.5">
            <div>
              <p className="text-xs font-semibold text-stone-800">
                el-Ezkârü’n-Neveviyye — {adhkarSections.length.toLocaleString('tr-TR')} Bölüm
              </p>
              <p className="text-[11px] text-stone-500">
                İmam Muhyiddîn en-Nevevî (ö. 676 H) — Tam Arapça klasik zikir ve dua külliyatı
              </p>
            </div>
            <input
              type="search"
              placeholder="el-Ezkâr bölümlerinde ara..."
              value={adhkarQuery}
              onChange={(e) => {
                setAdhkarQuery(e.target.value)
                setAdhkarVisible(60)
              }}
              className="w-full sm:w-60 rounded border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-800"
            />
          </div>

          {adhkarLoading ? (
            <p className="py-6 text-center text-sm text-stone-500">el-Ezkâr yükleniyor…</p>
          ) : (() => {
            const q = adhkarQuery.trim().toLowerCase()
            const filtered = q
              ? adhkarSections.filter(
                  (s) =>
                    (s.title && s.title.toLowerCase().includes(q)) ||
                    (s.text && s.text.toLowerCase().includes(q))
                )
              : adhkarSections
            const visible = filtered.slice(0, adhkarVisible)
            if (filtered.length === 0) {
              return (
                <div className="rounded border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">
                  Eşleşen el-Ezkâr bölümü bulunamadı.
                </div>
              )
            }
            return (
              <div className="space-y-3">
                <p className="text-xs text-stone-400">
                  {filtered.length.toLocaleString('tr-TR')} bölümden ilk {visible.length} tanesi gösteriliyor
                </p>
                {visible.map((sec) => {
                  const isOpen = expandedAdhkarId === sec.id
                  return (
                    <article
                      key={sec.id}
                      className="rounded-lg border border-stone-200 bg-white/60 p-4 transition hover:border-stone-300"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedAdhkarId(isOpen ? null : sec.id)}
                        className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <span className="text-[11px] font-mono text-stone-400">#{sec.sort + 1}</span>
                        <span dir="rtl" className="flex-1 text-right font-arabic text-base font-bold text-stone-900">
                          {sec.title || `Bölüm ${sec.sort + 1}`}
                        </span>
                        <span className="text-xs text-rubric-700">{isOpen ? 'Gizle' : 'Oku'}</span>
                      </button>
                      {isOpen ? (
                        <div
                          dir="rtl"
                          className="mt-3 border-t border-stone-200 pt-3 font-arabic text-right leading-loose text-stone-800 whitespace-pre-line"
                          style={{ fontSize: 'var(--arabic-page)' }}
                        >
                          {sec.text}
                        </div>
                      ) : (
                        <p
                          dir="rtl"
                          className="mt-2 font-arabic text-right text-sm leading-relaxed text-stone-600 line-clamp-2"
                        >
                          {sec.text}
                        </p>
                      )}
                    </article>
                  )
                })}
                {visible.length < filtered.length ? (
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => setAdhkarVisible((n) => n + 60)}
                      className="rounded-lg border border-stone-300 bg-stone-100 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-200 cursor-pointer"
                    >
                      Daha fazla bölüm göster (+60 · Kalan {(filtered.length - visible.length).toLocaleString('tr-TR')})
                    </button>
                  </div>
                ) : null}
              </div>
            )
          })()}
        </div>
      ) : filteredWirds.length === 0 ? (
        <div className="rounded border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">
          Bu bölümde eşleşen bir dua veya vird kaydı bulunamadı.
        </div>
      ) : (
        <div className="space-y-6">
          {filteredWirds.map((w) => {
            const cardCount = cardCounters[w.id] ?? 0
            const isDone = Boolean(log[w.id])
            return (
              <article
                key={w.id}
                className={`rounded border p-5 transition ${
                  isDone
                    ? 'border-rubric-300 bg-rubric-50/20'
                    : 'border-stone-200 bg-white/60 shadow-2xs hover:border-stone-300'
                }`}
              >
                {/* Card Header */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-rubric-700">✦</span>
                    <h3 className="text-base font-bold text-stone-900">{w.title}</h3>
                    {w.collection && (
                      <span className="shrink-0 whitespace-nowrap rounded-md bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-600">
                        {w.collection === 'dalail-khayrat'
                          ? "Delâilü'l-Hayrât"
                          : w.collection === 'hisnul-muslim'
                          ? "Hısnü'l-Müslim"
                          : w.collection === 'quran-prophets'
                          ? "Kur'ân-ı Kerîm"
                          : w.collection}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setFocusId(w.id)}
                      className="inline-flex h-8 whitespace-nowrap items-center rounded-lg border border-stone-300 bg-white px-2.5 text-[11px] font-semibold uppercase text-stone-700 transition hover:bg-stone-100"
                      title="Tam ekran odak modunda oku"
                    >
                      Odak Modu
                    </button>

                    {/* Dedicated Mini-Counter for this dhikr */}
                    <div className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-100 px-2.5">
                      <span className="text-[10px] font-semibold text-stone-500 uppercase">SAYI:</span>
                      <span className="min-w-5 text-center text-xs font-bold text-rubric-800">{cardCount}</span>
                      <button
                        type="button"
                        onClick={() => incrementCard(w.id)}
                        className="inline-flex h-5 w-5 items-center justify-center rounded border border-stone-300 bg-white text-xs font-bold text-stone-700 hover:bg-rubric-100"
                        title="Bu zikri say"
                      >
                        +
                      </button>
                      {cardCount > 0 && (
                        <button
                          type="button"
                          onClick={() => resetCard(w.id)}
                          className="px-1 text-xs font-bold text-stone-500 hover:text-red-600"
                          title="Sıfırla"
                          aria-label="Sıfırla"
                        >
                          ×
                        </button>
                      )}
                    </div>

                    {/* Completion Checkbox */}
                    <label className="inline-flex h-8 whitespace-nowrap cursor-pointer items-center gap-1.5 rounded-lg bg-stone-50 px-2.5 text-xs font-medium text-stone-700 border border-stone-200 hover:bg-stone-100">
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => toggleDone(w.id)}
                        aria-label="Okudum"
                        className="accent-rubric-700"
                      />
                      {isDone ? 'Okundu' : 'Okudum'}
                    </label>
                  </div>
                </div>

                {/* Arabic Text */}
                <p
                  dir="rtl"
                  className="my-4 whitespace-pre-line text-right font-arabic leading-[2.1] text-stone-900 selection:bg-rubric-200"
                  style={{ fontSize: 'var(--arabic-prose)' }}
                >
                  {w.text_ar}
                </p>

                {/* Turkish Meaning */}
                {w.meaning_tr && (
                  <div className="mt-3 border-t border-stone-100 pt-2.5">
                    <p className="mb-0.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                      Türkçe Anlamı
                    </p>
                    <p className="font-serif text-sm leading-relaxed text-stone-800">{w.meaning_tr}</p>
                  </div>
                )}

                {/* Virtue / Reference Callout */}
                {w.virtue_tr && (
                  <div className="mt-3 rounded border border-amber-200 bg-amber-50/50 p-2.5 text-xs text-amber-900">
                    <span className="font-semibold">Fazileti ve Kaynağı: </span>
                    <span>{w.virtue_tr}</span>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}

      {/* Tam ekran odak modu (spec §2.7): büyük Arapça yazı + sayaç */}
      {focusWird ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-mushaf-100/98 px-4 py-4 sm:px-6 sm:py-5 backdrop-blur-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-stone-300 pb-3">
            <div>
              <p className="text-[11px] tracking-wider text-stone-400 uppercase">
                Odak Modu — {focusIndex + 1}/{filteredWirds.length}
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-stone-900">{focusWird.title}</h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded border border-stone-300 bg-white px-3 py-1.5">
                <span className="text-xs uppercase text-stone-500">Sayaç</span>
                <span className="min-w-10 text-center text-2xl font-bold text-rubric-700">
                  {cardCounters[focusWird.id] ?? 0}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFocusId(null)}
                className="rounded border border-stone-300 px-3 py-1.5 text-xs uppercase text-stone-700 transition hover:bg-stone-200"
              >
                Çık (Esc)
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            <p
              dir="rtl"
              className="mx-auto max-w-4xl text-right font-arabic leading-[2] whitespace-pre-line text-stone-900"
              style={{ fontSize: 'var(--arabic-display)' }}
            >
              {focusWird.text_ar}
            </p>
            {focusWird.meaning_tr ? (
              <p className="mx-auto mt-6 max-w-3xl font-serif text-base leading-relaxed text-stone-700">
                {focusWird.meaning_tr}
              </p>
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 border-t border-stone-300 pt-4">
            <button
              type="button"
              aria-label="Önceki zikir"
              disabled={focusIndex <= 0}
              onClick={() => setFocusId(filteredWirds[focusIndex - 1].id)}
              className="rounded border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 disabled:opacity-30"
            >
              ← Önceki
            </button>
            <button
              type="button"
              onClick={() => incrementCard(focusWird.id)}
              className="rounded-lg bg-rubric-700 px-8 py-3 text-sm font-bold text-white transition hover:bg-rubric-800"
            >
              Say ({cardCounters[focusWird.id] ?? 0})
            </button>
            <button
              type="button"
              aria-label="Sonraki zikir"
              disabled={focusIndex >= filteredWirds.length - 1}
              onClick={() => setFocusId(filteredWirds[focusIndex + 1].id)}
              className="rounded border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 disabled:opacity-30"
            >
              Sonraki →
            </button>
            <label className="flex cursor-pointer items-center gap-1.5 rounded border border-stone-200 bg-white px-2.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100">
              <input
                type="checkbox"
                checked={Boolean(log[focusWird.id])}
                onChange={() => toggleDone(focusWird.id)}
                aria-label="Odak modunda okundu işaretle"
                className="accent-rubric-700"
              />
              {log[focusWird.id] ? 'Okundu' : 'Okudum'}
            </label>
            <button
              type="button"
              onClick={() => resetCard(focusWird.id)}
              className="text-xs uppercase text-stone-400 transition hover:text-stone-700"
            >
              Sıfırla
            </button>
          </div>
          <p className="mt-2 text-center text-[10px] text-stone-400">
            ← → tuşları virdler arasında gezinir, Esc ile çıkılır.
          </p>
        </div>
      ) : null}
    </div>
  )
}
