import { useEffect, useState } from 'react'
import type { RecentlyRead } from '../../../main/db/queries'
import { NavIcon } from './Sidebar'
import { StudyStatsDashboard } from './StudyStatsDashboard'
import { ShareCardModal, type ShareCardData } from './ShareCardModal'

interface HomeProps {
  onSelect: (id: string) => void
  onOpenBook: (bookId: string, sectionId?: number) => void
  onOpenAyah: (surah: number, ayah: number) => void
  onOpenHadith: (bookId: string, hadithNumber: number) => void
  onSearch: (query: string) => void
  onReplayLaunchAnimation?: () => void
}

const QUICK_SHELVES = [
  { label: 'Sûreni Bul', id: 'sure_calis', icon: 'compass' },
  { label: "Kur'an-ı Kerim", id: 'quran', icon: 'book-open' },
  { label: 'Tefsir (38)', id: 'tefsir', icon: 'layers' },
  { label: 'Hadis (74.5K)', id: 'hadis', icon: 'book' },
  { label: 'Hanefî Fıkhı', id: 'hanefi_fikih', icon: 'scale' },
  { label: 'Mecelle 100 Kâide', id: 'mecelle', icon: 'scroll' },
  { label: 'Lügat & Istılah', id: 'lugat', icon: 'search' },
  { label: 'Çalışma Masası', id: 'favoriler', icon: 'bookmark' }
]

const DAILY_WISDOM_POOL = [
  {
    ayah: {
      ref: 'Tâhâ · 20:114',
      surah: 20,
      ayahNo: 114,
      ar: 'وَقُل رَّبِّ زِدْنِي عِلْمًا',
      tr: 'De ki: Rabbim! İlmimi artır.'
    },
    hadith: {
      ref: 'Sahîh-i Buhârî · No. 71',
      bookId: 'bukhari',
      hadithNo: 71,
      ar: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ',
      tr: 'Kim ilim tahsil etmek için bir yola girerse, Allah ona cennete giden yolu kolaylaştırır.'
    },
    kaide: {
      ref: 'Mecelle · Madde 20',
      sectionId: 1,
      ar: 'الضَّرَرُ يُزَالُ',
      tr: 'Zarar izâle olunur (giderilir).',
      note: 'İslâm hukukunun temel kaidelerindendir; zarar vermek yasak, doğan zarar ise giderilir.'
    }
  },
  {
    ayah: {
      ref: 'Zümer · 39:9',
      surah: 39,
      ayahNo: 9,
      ar: 'قُلْ هَلْ يَسْتَوِي الَّذِينَ يَعْلَمُونَ وَالَّذِينَ لَا يَعْلَمُونَ ۗ إِنَّمَا يَتَذَكَّرُ أُولُو الْأَلْبَابِ',
      tr: 'De ki: Hiç bilenlerle bilmeyenler bir olur mu? Doğrusu ancak akıl ve basiret sahipleri öğüt alır.'
    },
    hadith: {
      ref: 'Sahîh-i Buhârî · No. 1',
      bookId: 'bukhari',
      hadithNo: 1,
      ar: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
      tr: 'Ameller ancak niyetlere göredir ve herkese ancak niyet ettiği şey vardır.'
    },
    kaide: {
      ref: 'Mecelle · Madde 2',
      sectionId: 1,
      ar: 'الأُمُورُ بِمَقَاصِدِهَا',
      tr: 'Bir işten maksat ne ise hüküm ona göredir.',
      note: 'İbadet ve muamelâtta fiillerin hükmü mükellefin niyet ve maksadına göre şekillenir.'
    }
  },
  {
    ayah: {
      ref: 'Bakara · 2:286',
      surah: 2,
      ayahNo: 286,
      ar: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
      tr: 'Allah hiçbir kimseye gücünün yettiğinden başkasını yüklemez.'
    },
    hadith: {
      ref: 'Sahîh-i Buhârî · No. 69',
      bookId: 'bukhari',
      hadithNo: 69,
      ar: 'يَسِّرُوا وَلَا تُعَسِّرُوا، وَبَشِّرُوا وَلَا تُنَفِّرُوا',
      tr: 'Kolaylaştırınız, zorlaştırmayınız; müjdeleyiniz, nefret ettirmeyiniz.'
    },
    kaide: {
      ref: 'Mecelle · Madde 17',
      sectionId: 1,
      ar: 'المَشَقَّةُ تَجْلِبُ التَّيْسِيرَ',
      tr: 'Meşakkat teysîri celbeder (Zorluk kolaylığı getirir).',
      note: 'Sefer, hastalık ve zaruret gibi darlık hâllerinde şerî kolaylıklar devreye girer.'
    }
  },
  {
    ayah: {
      ref: 'Asr · 103:1–3',
      surah: 103,
      ayahNo: 1,
      ar: 'وَالْعَصْرِ ۝ إِنَّ الْإِنسَانَ لَفِي خُسْرٍ ۝ إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ',
      tr: 'Asra yemin olsun ki insan muhakkak ziyandadır; ancak iman edenler, salih amel işleyenler, birbirlerine hakkı ve sabrı tavsiye edenler müstesna.'
    },
    hadith: {
      ref: 'Sahîh-i Müslim · No. 55',
      bookId: 'muslim',
      hadithNo: 55,
      ar: 'الدِّينُ النَّصِيحَةُ',
      tr: 'Din samimiyettir.'
    },
    kaide: {
      ref: 'Mecelle · Madde 4',
      sectionId: 1,
      ar: 'اليَقِينُ لَا يَزُولُ بِالشَّكِّ',
      tr: 'Şek ile yakîn zâil olmaz (Kesin bilgi şüpheyle ortadan kalkmaz).',
      note: 'Abdestli olduğunu kesin bilen kimse sonradan şüpheye düşse abdestli sayılır.'
    }
  }
]

function formatRecentPosition(item: RecentlyRead): string {
  if (item.book_id === 'quran') {
    try {
      const { surah, ayah } = JSON.parse(item.position) as { surah: number; ayah: number }
      if (surah > 0 && ayah > 0) return `Sûre ${surah} · Âyet ${ayah}`
    } catch {
      return "Kur'an-ı Kerim"
    }
  }
  const num = Number(item.position)
  if (Number.isFinite(num) && num > 0) return `Bölüm ${num}`
  return 'Son okunan yer'
}

export function Home({ onSelect, onOpenBook, onOpenAyah, onOpenHadith, onSearch }: HomeProps): React.JSX.Element {
  const [recent, setRecent] = useState<RecentlyRead[]>([])
  const [query, setQuery] = useState('')
  const [wisdomTab, setWisdomTab] = useState<'ayah' | 'hadith' | 'kaide'>('ayah')
  const [wisdomIndex, setWisdomIndex] = useState<number>(() => {
    const dayOfYear = Math.floor(Date.now() / 86_400_000)
    return dayOfYear % DAILY_WISDOM_POOL.length
  })
  const [shareCard, setShareCard] = useState<ShareCardData | null>(null)

  useEffect(() => {
    let alive = true
    Promise.resolve(window.api.listRecentlyRead?.() ?? [])
      .then((history) => {
        if (alive) {
          setRecent(history)
        }
      })
      .catch(() => {
        // Opsiyonel okuma geçmişi yüklenemese de diğer bölümler çalışmaya devam eder.
      })
    return () => {
      alive = false
    }
  }, [])

  function openRecent(item: RecentlyRead): void {
    if (item.book_id === 'quran') {
      try {
        const { surah, ayah } = JSON.parse(item.position) as { surah: number; ayah: number }
        if (surah > 0 && ayah > 0) onOpenAyah(surah, ayah)
        else onSelect('quran')
      } catch {
        onSelect('quran')
      }
    } else {
      const sectionId = Number(item.position)
      onOpenBook(item.book_id, Number.isFinite(sectionId) && sectionId > 0 ? sectionId : undefined)
    }
  }

  const currentWisdom = DAILY_WISDOM_POOL[wisdomIndex % DAILY_WISDOM_POOL.length]

  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 pb-16 sm:px-8 space-y-6">
      {/* 1. Hero Search Bar inside Double-Bezel */}
      <form
        className="bezel-outer max-w-3xl mx-auto"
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
            placeholder="Âyet, 38 tefsir, 74.566 hadis, Hanefî fıkhı veya lügatte ara…"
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

      {/* 2. Asymmetrical Bento Grid (8 cols Hero Wisdom + 4 cols Stacked Recent/Quick) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 8 cols: Featured Daily Wisdom Double-Bezel */}
        <section className="lg:col-span-8 bezel-outer" aria-label="Günün İlim Köşesi">
          <div className="bezel-inner p-4 sm:p-8 h-full flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="grid w-full grid-cols-3 sm:w-auto sm:inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 p-1 text-[11px] sm:text-xs">
                  {(
                    [
                      { id: 'ayah', label: 'Günün Âyeti' },
                      { id: 'hadith', label: 'Günün Hadisi' },
                      { id: 'kaide', label: 'Fıkıh Kâidesi' }
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setWisdomTab(tab.id)}
                      className={`whitespace-nowrap rounded-full px-2 sm:px-3 py-1 text-center font-medium transition cursor-pointer ${
                        wisdomTab === tab.id
                          ? 'bg-rubric-50 text-rubric-700 font-semibold'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <span className="obsidian-pill">
                  {wisdomTab === 'ayah'
                    ? currentWisdom.ayah.ref
                    : wisdomTab === 'hadith'
                      ? currentWisdom.hadith.ref
                      : currentWisdom.kaide.ref}
                </span>
              </div>

              {wisdomTab === 'ayah' && (
                <div className="mt-7">
                  <p dir="rtl" lang="ar" className="font-arabic text-3xl sm:text-4xl leading-[2.15] text-right text-stone-900">
                    {currentWisdom.ayah.ar}
                  </p>
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-stone-600 max-w-xl">
                    “{currentWisdom.ayah.tr}”
                  </p>
                </div>
              )}

              {wisdomTab === 'hadith' && (
                <div className="mt-7">
                  <p dir="rtl" lang="ar" className="font-arabic text-2xl sm:text-3xl leading-[2.15] text-right text-stone-900">
                    {currentWisdom.hadith.ar}
                  </p>
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-stone-600 max-w-xl">
                    “{currentWisdom.hadith.tr}”
                  </p>
                </div>
              )}

              {wisdomTab === 'kaide' && (
                <div className="mt-7">
                  <p dir="rtl" lang="ar" className="font-arabic text-3xl sm:text-4xl leading-[2.15] text-right text-stone-900">
                    {currentWisdom.kaide.ar}
                  </p>
                  <p className="mt-4 text-sm sm:text-base font-medium leading-relaxed text-stone-800 max-w-xl">
                    “{currentWisdom.kaide.tr}”
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-500 max-w-xl">
                    {currentWisdom.kaide.note}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-8 pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setWisdomIndex((i) => (i + 1) % DAILY_WISDOM_POOL.length)}
                  className="text-xs font-medium text-stone-500 hover:text-stone-900 transition cursor-pointer"
                >
                  Başka hikmet göster →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (wisdomTab === 'ayah') {
                      setShareCard({
                        kind: 'ayah',
                        badge: "Kur'an-ı Kerim",
                        reference: currentWisdom.ayah.ref,
                        arabic: currentWisdom.ayah.ar,
                        turkish: currentWisdom.ayah.tr,
                        filenameSlug: `ayet-${currentWisdom.ayah.surah}-${currentWisdom.ayah.ayahNo}`
                      })
                    } else if (wisdomTab === 'hadith') {
                      setShareCard({
                        kind: 'hadith',
                        badge: 'Hadîs-i Şerîf',
                        reference: currentWisdom.hadith.ref,
                        arabic: currentWisdom.hadith.ar,
                        turkish: currentWisdom.hadith.tr,
                        filenameSlug: `hadis-${currentWisdom.hadith.bookId}-${currentWisdom.hadith.hadithNo}`
                      })
                    } else {
                      setShareCard({
                        kind: 'hadith',
                        badge: 'Fıkıh Kâidesi',
                        reference: currentWisdom.kaide.ref,
                        arabic: currentWisdom.kaide.ar,
                        turkish: currentWisdom.kaide.tr,
                        filenameSlug: `mecelle-kaide`
                      })
                    }
                  }}
                  className="rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-stone-700 hover:border-rubric-600/50 hover:text-rubric-800 transition cursor-pointer"
                >
                  Kart Paylaş
                </button>
              </div>

              {wisdomTab === 'ayah' ? (
                <button
                  type="button"
                  onClick={() => onOpenAyah(currentWisdom.ayah.surah, currentWisdom.ayah.ayahNo)}
                  className="island-cta"
                >
                  <span>Âyeti ve Tefsiri Oku</span>
                  <span className="island-cta__orb" aria-hidden="true">↗</span>
                </button>
              ) : wisdomTab === 'hadith' ? (
                <button
                  type="button"
                  onClick={() => onOpenHadith(currentWisdom.hadith.bookId, currentWisdom.hadith.hadithNo)}
                  className="island-cta"
                >
                  <span>Hadise Git</span>
                  <span className="island-cta__orb" aria-hidden="true">↗</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelect('mecelle')}
                  className="island-cta"
                >
                  <span>Mecelle 100 Kâideye Git</span>
                  <span className="island-cta__orb" aria-hidden="true">↗</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Right 4 cols: Stacked Continue Reading + Quick Launch */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          {/* Continue Reading Card */}
          <section className="bezel-outer flex-1" aria-label="Son okunanlar">
            <div className="bezel-inner p-5 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="obsidian-pill obsidian-pill--emerald">Kaldığın Yer</span>
                  {recent.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onSelect('favoriler')}
                      className="text-[11px] font-medium text-stone-500 hover:text-stone-900 cursor-pointer"
                    >
                      Notlar →
                    </button>
                  )}
                </div>

                {recent.length > 0 ? (
                  <div className="mt-3.5 space-y-2">
                    {recent.slice(0, 3).map((item) => (
                      <button
                        key={item.book_id}
                        type="button"
                        onClick={() => openRecent(item)}
                        className="group flex w-full items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-left transition hover:border-rubric-600/40 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-serif text-sm font-medium text-stone-900">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-stone-500">{formatRecentPosition(item)}</div>
                        </div>
                        <span className="h-7 w-7 shrink-0 rounded-full border border-stone-200 flex items-center justify-center text-xs text-rubric-700 group-hover:translate-x-0.5 transition">
                          ↗
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="mt-4">
                    <p className="text-xs leading-relaxed text-stone-500">
                      Kur’an, tefsir, hadis veya Hanefî fıkhı okumaya başladığında son kaldığın yerler burada görünür.
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelect('quran')}
                      className="mt-4 island-cta"
                    >
                      <span>Kur’an-ı Kerim’i Aç</span>
                      <span className="island-cta__orb" aria-hidden="true">↗</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Quick Sections Card */}
          <section className="bezel-outer" aria-label="Bölümler">
            <div className="bezel-inner p-4">
              <div className="grid grid-cols-2 gap-1.5">
                {QUICK_SHELVES.map((shelf) => (
                  <button
                    key={shelf.id}
                    type="button"
                    onClick={() => onSelect(shelf.id)}
                    className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-left text-xs font-medium text-stone-800 hover:border-rubric-600/40 hover:text-rubric-700 transition cursor-pointer"
                  >
                    <span className="h-3.5 w-3.5 text-rubric-600 shrink-0">
                      <NavIcon icon={shelf.icon} />
                    </span>
                    <span className="truncate">{shelf.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* 2.5 Daily Study Stats & Streak Dashboard */}
      <StudyStatsDashboard
        onOpenSurahStudy={() => onSelect('sure_calis')}
        onOpenQuran={() => onSelect('quran')}
      />

      {shareCard && <ShareCardModal data={shareCard} onClose={() => setShareCard(null)} />}
    </div>
  )
}
