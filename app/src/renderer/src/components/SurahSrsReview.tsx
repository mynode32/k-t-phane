import { useState } from 'react'
import { getDueSrsCards, reviewSrsCard, type SrsWordCard } from '../utils/srsEngine'

interface SurahSrsReviewProps {
  deck: SrsWordCard[]
  onUpdateDeck: (next: SrsWordCard[]) => void
  filterSurah?: number | null
}

export function SurahSrsReview({ deck, onUpdateDeck, filterSurah }: SurahSrsReviewProps): React.JSX.Element | null {
  const [revealed, setRevealed] = useState(false)
  const scoped = filterSurah ? deck.filter((c) => c.surah === filterSurah) : deck
  const due = getDueSrsCards(scoped)

  if (scoped.length === 0) return null

  if (due.length === 0) {
    return (
      <div className="home-card p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-rubric-700">
          ✓ Aralıklı Tekrar (SRS): Bugün tekrar edilecek kelime kalmadı ({scoped.length} kart takipte).
        </span>
      </div>
    )
  }

  const card = due[0]

  function handleAnswer(quality: 'hard' | 'good' | 'easy'): void {
    const updated = reviewSrsCard(card, quality)
    onUpdateDeck(deck.map((c) => (c.id === card.id ? updated : c)))
    setRevealed(false)
  }

  return (
    <section className="bezel-outer" aria-label="Aralıklı Tekrar Kartları">
      <div className="bezel-inner p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="obsidian-pill">Aralıklı Tekrar (SRS)</span>
            <span className="text-xs font-semibold text-stone-600">
              Bugün <strong>{due.length}</strong> kelime tekrar bekliyor
            </span>
          </div>
          <span className="text-[11px] text-stone-500">
            {card.surahName} {card.surah}:{card.ayah} · Kutu {card.box + 1}/5
          </span>
        </div>

        <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-center space-y-2">
          <p dir="rtl" lang="ar" className="font-arabic text-3xl font-bold text-stone-950">
            {card.wordAr}
          </p>
          <p className="text-xs text-stone-500">Kök: {card.root}</p>
          {revealed ? (
            <div className="pt-2 border-t border-stone-200 space-y-3">
              <p className="text-base font-bold text-rubric-700">{card.meaningTr}</p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAnswer('hard')}
                  className="rounded-lg border border-amber-400 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 cursor-pointer"
                >
                  Zor (Yarın Tekrar)
                </button>
                <button
                  type="button"
                  onClick={() => handleAnswer('good')}
                  className="rounded-lg bg-rubric-700 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  Hatırladım (Sonraki Aralık)
                </button>
                <button
                  type="button"
                  onClick={() => handleAnswer('easy')}
                  className="rounded-lg border border-emerald-500 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 cursor-pointer"
                >
                  Çok Kolay (+2 Kutu)
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="mt-2 rounded-lg bg-rubric-700 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              Türkçe Manasını Göster
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
