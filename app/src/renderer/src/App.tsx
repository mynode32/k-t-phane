import { useState } from 'react'
import { Sidebar } from './components/Sidebar'
import type { Section } from './types'

const SECTIONS: Section[] = [
  { id: 'quran', title: "Kur'an-ı Kerim", icon: 'book-open', screen: 'ayet_karsilastirma' },
  { id: 'tefsir', title: 'Tefsir', icon: 'layers', screen: 'ayet_karsilastirma' }
]

export default function App(): React.JSX.Element {
  const [activeId, setActiveId] = useState('quran')

  return (
    <div className="flex h-screen bg-stone-50 text-stone-900">
      <Sidebar sections={SECTIONS} activeId={activeId} onSelect={setActiveId} />
      <main className="flex-1 overflow-auto p-6">
        <h1 className="text-2xl font-semibold">Kütüphanem</h1>
      </main>
    </div>
  )
}
