import { useState } from 'react'
import type { DictionaryMatch } from '../../../main/db/queries'
import { ArabicKeyboard } from './ArabicKeyboard'

export function WordDictionary(): React.JSX.Element {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<DictionaryMatch[] | null>(null)
  const [keyboardOpen, setKeyboardOpen] = useState(false)

  function search(value: string): void {
    const q = value.trim()
    if (!q) {
      setResults(null)
      return
    }
    window.api.searchDictionary(q).then(setResults)
  }

  return (
    <div className="mb-8 border-b border-stone-300 pb-6">
      <p className="text-xs tracking-wider text-stone-400">SÖZLÜK (ARAPÇA → TÜRKÇE)</p>
      <div className="mt-2 flex gap-2">
        <input
          type="text"
          placeholder="Bilmediğiniz bir Arapça kelime yazın…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') search(query)
          }}
          dir="rtl"
          className="flex-1 rounded-sm border border-stone-300 bg-stone-50 px-3 py-2 text-right font-arabic text-lg"
        />
        <button
          type="button"
          onClick={() => search(query)}
          className="rounded-sm border border-stone-300 px-4 py-2 text-xs uppercase tracking-wide hover:bg-stone-200"
        >
          Ara
        </button>
        <button
          type="button"
          onClick={() => setKeyboardOpen((open) => !open)}
          className="rounded-sm border border-stone-300 px-3 py-2 text-xs uppercase tracking-wide hover:bg-stone-200"
        >
          {keyboardOpen ? 'Klavyeyi Gizle' : 'Arapça Klavye'}
        </button>
      </div>

      {keyboardOpen ? (
        <ArabicKeyboard
          onKeyPress={(ch) => setQuery((q) => q + ch)}
          onBackspace={() => setQuery((q) => q.slice(0, -1))}
          onClear={() => setQuery('')}
        />
      ) : null}

      {results === null ? (
        <p className="mt-3 text-sm text-stone-500">
          Bir kelime yazıp arayın; Kur'an'daki ve genel sözlükteki (Vikisözlük) gerçek Türkçe anlamı gösterilir.
        </p>
      ) : results.length === 0 ? (
        <p className="mt-3 text-sm text-stone-500">Bu kelime için bir kayıt bulunamadı.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {results.map((r, i) => (
            <li key={i} className="border-t border-stone-300 pt-2">
              <p dir="rtl" className="font-arabic text-xl text-stone-800">
                {r.headword_ar}
              </p>
              <p className="text-sm text-stone-700">{r.meaning_tr}</p>
              <p className="mt-0.5 text-[11px] text-stone-400">Kaynak: {r.source}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
