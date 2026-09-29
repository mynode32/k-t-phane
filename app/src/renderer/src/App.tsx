import { useEffect, useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { QuranReader } from './components/QuranReader'
import { TafsirScreen } from './components/TafsirScreen'
import { HadithReader, type HadithGoTo } from './components/HadithReader'
import { ZikirReader } from './components/ZikirReader'
import { BookReader, type BookGoTo } from './components/BookReader'
import { FikihCompare } from './components/FikihCompare'
import { AiAssistant } from './components/AiAssistant'
import { PersonalLibrary } from './components/PersonalLibrary'
import { GlobalSearch } from './components/GlobalSearch'
import { RootSearch } from './components/RootSearch'
import { WordDictionary } from './components/WordDictionary'
import { Favorites } from './components/Favorites'
import { EmptyLibraryNotice } from './components/EmptyLibraryNotice'
import { useArabicZoom } from './useArabicZoom'
import { useTheme, type Theme } from './useTheme'
import type { Section } from './types'

const THEMES: { id: Theme; label: string }[] = [
  { id: 'light', label: 'Açık' },
  { id: 'dark', label: 'Koyu' },
  { id: 'sepia', label: 'Sepya' }
]

const SECTIONS: Section[] = [
  { id: 'asistan', title: 'Yapay Zekâ Asistanı', icon: 'sparkles', screen: 'sohbet' },
  { id: 'quran', title: "Kur'an-ı Kerim", icon: 'book-open', screen: 'ayet_karsilastirma' },
  { id: 'tefsir', title: 'Tefsir', icon: 'layers', screen: 'ayet_karsilastirma' },
  { id: 'hadis', title: 'Hadis', icon: 'book', screen: 'genel_okuyucu' },
  { id: 'zikir', title: 'Zikir ve Evrâd', icon: 'heart', screen: 'genel_okuyucu' },
  { id: 'siyer', title: 'Siyer', icon: 'book', screen: 'genel_okuyucu' },
  { id: 'fikih', title: 'Fıkıh', icon: 'layers', screen: 'konu_karsilastirma' },
  { id: 'lugat', title: 'Lügat (Sözlük ve Kök Arama)', icon: 'search', screen: 'sozluk' },
  { id: 'favoriler', title: 'Favoriler', icon: 'heart', screen: 'genel_okuyucu' },
  { id: 'kisisel', title: 'Kişisel Kitaplık', icon: 'library', screen: 'genel_okuyucu' },
  { id: 'arama', title: 'Genel Arama', icon: 'search', screen: 'genel_okuyucu' }
]

export default function App(): React.JSX.Element {
  const [activeId, setActiveId] = useState('asistan')
  const [selected, setSelected] = useState<{ surah: number; ayah: number } | null>(null)
  const [hadithGoTo, setHadithGoTo] = useState<HadithGoTo | null>(null)
  const [bookGoTo, setBookGoTo] = useState<BookGoTo | null>(null)
  const [rootQuery, setRootQuery] = useState<string | null>(null)
  const [aiPrompt, setAiPrompt] = useState<string | null>(null)
  const [preferCloudForAi, setPreferCloudForAi] = useState(false)
  const [libraryEmpty, setLibraryEmpty] = useState<boolean | null>(null)
  const [dataDir, setDataDir] = useState('')
  const { zoom, zoomIn, zoomOut, reset } = useArabicZoom()
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    window.api.isLibraryEmpty().then(setLibraryEmpty)
    window.api.getDataDir().then(setDataDir)
  }, [])

  function goToAyah(surah: number, ayah: number): void {
    setSelected({ surah, ayah })
    setActiveId('quran')
  }

  // Same as goToAyah but keeps the current tab -- used by in-screen ayet
  // navigation (Tefsir ekranının ok tuşları/seçicileri) so it doesn't bounce
  // the reader back to the Kur'an-ı Kerim tab.
  function setAyah(surah: number, ayah: number): void {
    setSelected({ surah, ayah })
  }

  function goToHadith(bookId: string, hadithNumber: number): void {
    setHadithGoTo({ bookId, hadithNumber })
    setActiveId('hadis')
  }

  function goToBookSection(bookId: string, sectionId: number): void {
    setBookGoTo({ bookId, sectionId })
    setActiveId('siyer')
  }

  function summarizeWithAi(prompt: string): void {
    setAiPrompt(prompt)
    setPreferCloudForAi(true)
    setActiveId('asistan')
  }

  return (
    <div className="flex h-screen flex-col bg-stone-100 text-stone-900">
      <header className="flex items-baseline justify-between gap-3 border-b border-stone-300 bg-stone-50 px-5 py-3">
        <div className="flex items-baseline gap-3">
          <h1 className="text-[15px] font-semibold tracking-tight text-stone-900">Kütüphanem</h1>
          <span className="text-xs text-stone-400">kişisel ilim kütüphanesi</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 text-sm text-stone-500">
            <span className="mr-1 text-xs tracking-wide text-stone-400">TEMA</span>
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTheme(t.id)}
                aria-pressed={theme === t.id}
                className={`rounded-sm border px-2 py-0.5 text-xs uppercase tracking-wide ${
                  theme === t.id
                    ? 'border-rubric-600 bg-rubric-50 text-rubric-700'
                    : 'border-stone-300 text-stone-500 hover:bg-stone-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 text-sm text-stone-500">
            <span className="mr-1 text-xs tracking-wide text-stone-400">ARAPÇA YAZI BOYUTU</span>
            <button
              type="button"
              onClick={zoomOut}
              aria-label="Arapça yazıyı küçült"
              className="h-6 w-6 rounded-sm border border-stone-300 leading-none hover:bg-stone-200"
            >
              −
            </button>
            <button
              type="button"
              onClick={reset}
              aria-label="Yazı boyutunu sıfırla"
              className="px-1 tabular-nums hover:text-stone-800"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={zoomIn}
              aria-label="Arapça yazıyı büyüt"
              className="h-6 w-6 rounded-sm border border-stone-300 leading-none hover:bg-stone-200"
            >
              +
            </button>
          </div>
        </div>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <Sidebar sections={SECTIONS} activeId={activeId} onSelect={setActiveId} />
        {libraryEmpty === null ? null : libraryEmpty ? (
          <EmptyLibraryNotice dataDir={dataDir} />
        ) : (
          <main className="flex flex-1 overflow-hidden">
            {activeId === 'hadis' ? (
              <section className="w-full overflow-auto p-8">
                <HadithReader goTo={hadithGoTo} />
              </section>
            ) : activeId === 'zikir' ? (
              <section className="w-full overflow-auto p-8">
                <ZikirReader />
              </section>
            ) : activeId === 'siyer' ? (
              <section className="w-full overflow-auto p-8">
                <BookReader goTo={bookGoTo} />
              </section>
            ) : activeId === 'fikih' ? (
              <section className="w-full overflow-auto p-8">
                <FikihCompare onSummarize={summarizeWithAi} />
              </section>
            ) : activeId === 'lugat' ? (
              <section className="w-full overflow-auto p-8">
                <WordDictionary />
                <RootSearch initialRoot={rootQuery} onGoToAyah={goToAyah} />
              </section>
            ) : activeId === 'favoriler' ? (
              <section className="w-full overflow-auto p-8">
                <Favorites onGoToAyah={goToAyah} onGoToHadith={goToHadith} onGoToBookSection={goToBookSection} />
              </section>
            ) : activeId === 'asistan' ? (
              <section className="w-full overflow-auto p-8">
                <AiAssistant
                  selected={selected}
                  initialPrompt={aiPrompt}
                  preferCloudForPrompt={preferCloudForAi}
                  onGoToAyah={goToAyah}
                  onGoToHadith={goToHadith}
                  onGoToBookSection={goToBookSection}
                />
              </section>
            ) : activeId === 'kisisel' ? (
              <section className="w-full overflow-auto p-8">
                <PersonalLibrary />
              </section>
            ) : activeId === 'arama' ? (
              <section className="w-full overflow-auto p-8">
                <GlobalSearch onGoToAyah={goToAyah} onGoToHadith={goToHadith} onGoToBookSection={goToBookSection} />
              </section>
            ) : activeId === 'tefsir' ? (
              <section className="w-full overflow-auto p-8">
                <TafsirScreen
                  selected={selected}
                  onAyahChange={setAyah}
                  onSummarize={summarizeWithAi}
                  onSearchRoot={(root) => {
                    setRootQuery(root)
                    setActiveId('lugat')
                  }}
                />
              </section>
            ) : (
              <section className="w-full overflow-auto bg-mushaf-50 p-8">
                <QuranReader
                  selected={selected}
                  onAyahSelect={goToAyah}
                  onSearchRoot={(root) => {
                    setRootQuery(root)
                    setActiveId('lugat')
                  }}
                />
              </section>
            )}
          </main>
        )}
      </div>
    </div>
  )
}
