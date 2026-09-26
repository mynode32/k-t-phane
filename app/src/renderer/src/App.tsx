import { useEffect, useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { QuranReader } from './components/QuranReader'
import { TafsirCompare } from './components/TafsirCompare'
import { EmptyLibraryNotice } from './components/EmptyLibraryNotice'
import type { Section } from './types'

const SECTIONS: Section[] = [
  { id: 'quran', title: "Kur'an-ı Kerim", icon: 'book-open', screen: 'ayet_karsilastirma' },
  { id: 'tefsir', title: 'Tefsir', icon: 'layers', screen: 'ayet_karsilastirma' }
]

export default function App(): React.JSX.Element {
  const [activeId, setActiveId] = useState('quran')
  const [selected, setSelected] = useState<{ surah: number; ayah: number } | null>(null)
  const [libraryEmpty, setLibraryEmpty] = useState<boolean | null>(null)
  const [dataDir, setDataDir] = useState('')

  useEffect(() => {
    window.api.isLibraryEmpty().then(setLibraryEmpty)
    window.api.getDataDir().then(setDataDir)
  }, [])

  return (
    <div className="flex h-screen flex-col bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 px-4 py-2">
        <h1 className="text-lg font-semibold">Kütüphanem</h1>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <Sidebar sections={SECTIONS} activeId={activeId} onSelect={setActiveId} />
        {libraryEmpty === null ? null : libraryEmpty ? (
          <EmptyLibraryNotice dataDir={dataDir} />
        ) : (
          <main className="flex flex-1 divide-x divide-stone-200 overflow-hidden">
            <section className="w-1/2 overflow-auto p-6">
              <QuranReader selected={selected} onAyahSelect={(surah, ayah) => setSelected({ surah, ayah })} />
            </section>
            <section className="w-1/2 overflow-auto p-6">
              <TafsirCompare selected={selected} />
            </section>
          </main>
        )}
      </div>
    </div>
  )
}
