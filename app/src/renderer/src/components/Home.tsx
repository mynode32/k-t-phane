import { useState } from 'react'
import { NavIcon } from './Sidebar'

interface HomeProps {
  onSelect: (id: string) => void
  onOpenBook?: (bookId: string, sectionId?: number) => void
  onOpenAyah?: (surah: number, ayah: number) => void
  onOpenHadith?: (bookId: string, hadithNumber: number) => void
  onOpenMecelle?: (articleNo: number) => void
  onSearch: (query: string) => void
  onOpenFeedback?: () => void
  onReplayLaunchAnimation?: () => void
}

interface MainDoor {
  id: string
  label: string
  subtitle: string
  badge: string
  icon: string
  accent: string
}

const MAIN_DOORS: MainDoor[] = [
  {
    id: 'quran',
    label: "Kur'an-ı Kerim",
    subtitle: 'Mushaf, çoklu meal ve kelime tahlili',
    badge: '114 Sûre',
    icon: 'book-open',
    accent: 'from-emerald-600/15 to-emerald-500/5 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
  },
  {
    id: 'tefsir',
    label: 'Tefsir',
    subtitle: 'Klasik ve çağdaş tefsirleri yan yana oku',
    badge: '38 Tefsir',
    icon: 'layers',
    accent: 'from-amber-500/15 to-amber-400/5 border-amber-500/30 text-amber-800 dark:text-amber-300'
  },
  {
    id: 'sure_calis',
    label: 'Sûreni Bul',
    subtitle: 'Dr. İhsan Şenocak dersleri, hadis ve tefsir',
    badge: '107 Sûre',
    icon: 'compass',
    accent: 'from-teal-600/15 to-teal-500/5 border-teal-500/30 text-teal-700 dark:text-teal-300'
  },
  {
    id: 'hadis',
    label: 'Hadis',
    subtitle: 'Kütüb-i Sitte, konu fihristi ve şerhler',
    badge: '74.5K Hadis',
    icon: 'book',
    accent: 'from-sky-600/15 to-sky-500/5 border-sky-500/30 text-sky-700 dark:text-sky-300'
  },
  {
    id: 'hanefi_fikih',
    label: 'Hanefî Fıkhı',
    subtitle: "Kudûrî'den Reddü'l-Muhtâr'a fıkıh metinleri",
    badge: 'Fıkıh',
    icon: 'scale',
    accent: 'from-violet-600/15 to-violet-500/5 border-violet-500/30 text-violet-700 dark:text-violet-300'
  },
  {
    id: 'sahabe',
    label: 'Sahabe',
    subtitle: 'Meşhur sahâbîlerin kaynaklı biyografileri',
    badge: '100 Sahâbî',
    icon: 'users',
    accent: 'from-rose-600/15 to-rose-500/5 border-rose-500/30 text-rose-700 dark:text-rose-300'
  },
  {
    id: 'mecelle',
    label: 'Mecelle',
    subtitle: '100 küllî fıkıh kâidesi ve örnek şerhleri',
    badge: '100 Kâide',
    icon: 'scroll',
    accent: 'from-orange-600/15 to-orange-500/5 border-orange-500/30 text-orange-700 dark:text-orange-300'
  },
  {
    id: 'lugat',
    label: 'Lügat & Kök',
    subtitle: '173 bin kelimelik Arapça–Türkçe sözlük ve ıstılahlar',
    badge: '173K Kelime',
    icon: 'search',
    accent: 'from-stone-600/15 to-stone-500/5 border-stone-400/35 text-stone-700 dark:text-stone-300'
  },
  {
    id: 'zikir',
    label: 'Sünnet & Zikir',
    subtitle: 'Sabah-akşam sünnet zikirler, tesbih ve hatırlatıcı',
    badge: '20 Zikir',
    icon: 'heart',
    accent: 'from-emerald-500/15 to-teal-500/5 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
  }
]

export function Home({ onSelect, onSearch, onOpenFeedback }: HomeProps): React.JSX.Element {
  const [query, setQuery] = useState('')

  return (
    <div className="kp-screen-enter mx-auto max-w-5xl px-4 pt-6 pb-16 sm:px-8 space-y-7">
      {/* 1. Amblem & Başlık */}
      <header className="flex flex-col items-center text-center pt-1">
        <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-950 p-1.5 shadow-xl ring-2 ring-amber-400/50">
          <img
            src="./icons/icon-192.png"
            alt="Kütüphanem"
            className="h-full w-full rounded-2xl object-cover"
          />
        </div>
        <h1 className="mt-3.5 font-serif text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
          Kütüphanem
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-stone-500">
          Çevrimdışı İslâm İlimleri Kütüphanesi
        </p>
      </header>

      {/* 2. Hızlı Arama Çubuğu */}
      <form
        className="bezel-outer max-w-2xl mx-auto"
        onSubmit={(event) => {
          event.preventDefault()
          if (query.trim()) onSearch(query.trim())
        }}
      >
        <div className="bezel-inner flex items-center gap-3 px-4 py-2">
          <span className="h-4 w-4 text-stone-400 shrink-0">
            <NavIcon icon="search" />
          </span>
          <input
            aria-label="Kütüphanede ara"
            placeholder="Âyet, 38 tefsir, 74.566 hadis, fıkıh veya lügatte ara…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-stone-900 placeholder:text-stone-400"
          />
          <button type="submit" className="island-cta shrink-0">
            <span>Ara</span>
            <span className="island-cta__orb" aria-hidden="true">↗</span>
          </button>
        </div>
      </form>

      {/* 3. Ana Bölümler — Tek Tıkla Doğrudan Erişim */}
      <section aria-label="Ana Bölümler">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {MAIN_DOORS.map((door) => (
            <button
              key={door.id}
              type="button"
              onClick={() => onSelect(door.id)}
              className="group home-card flex flex-col justify-between p-4 sm:p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-rubric-600/50 hover:shadow-md active:scale-[0.98] cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border bg-gradient-to-br ${door.accent} shadow-xs transition group-hover:scale-105`}
                >
                  <NavIcon icon={door.icon} />
                </span>
                <span className="rounded-full border border-stone-200 bg-stone-50 px-2 py-0.5 text-[10px] font-semibold text-stone-600">
                  {door.badge}
                </span>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between gap-1">
                  <h2 className="font-serif text-base sm:text-lg font-bold text-stone-900 group-hover:text-rubric-700 transition">
                    {door.label}
                  </h2>
                  <span
                    aria-hidden="true"
                    className="text-xs text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-rubric-700"
                  >
                    →
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-stone-500 line-clamp-2">
                  {door.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Görünür Geri Bildirim Kartı */}
      {onOpenFeedback && (
        <section aria-label="Geri Bildirim" className="pt-1">
          <button
            type="button"
            onClick={onOpenFeedback}
            className="home-card w-full flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5 text-left hover:border-rubric-600/50 hover:shadow-sm transition cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-stone-900">Geri Bildirim &amp; Öneri Gönder</p>
                <p className="text-xs text-stone-500">
                  Eksik gördüğün bir yer, hata veya özellik fikrin varsa doğrudan bize yaz.
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-rubric-700 px-3.5 py-1.5 text-xs font-semibold text-white">
              Yaz →
            </span>
          </button>
        </section>
      )}
    </div>
  )
}
