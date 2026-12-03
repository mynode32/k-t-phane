import { useEffect, useState } from 'react'
import type { MealEntry, TafsirEntry, TafsirSourceOption } from '../../../main/db/queries'
import { stripEditionArtifacts } from '../editionText'
import { NotesBookmark } from './NotesBookmark'
import { WordInfoPanel, type ActiveWord } from './WordInfoPanel'

interface QuranStudyPanelProps {
  surah: number
  ayah: number
  surahName?: string
  ayahText?: string
  ayahTranslation?: string | null
  activeWord: ActiveWord | null
  onSearchRoot?: (root: string) => void
  onOpenFullTafsir?: (surah: number, ayah: number) => void
  onClose: () => void
}

const QUICK_TAFSIR_PRIORITY = [
  'tr-tefsir-elmalili-sade',
  'tr-tefsir-taberi',
  'tr-tefsir-ibn-kesir',
  'tr-tefsir-celaleyn',
  'tr-tefsir-kurtubi',
  'ar-tafsir-al-tabari',
  'ar-tafsir-ibn-kathir'
]

export function QuranStudyPanel({
  surah,
  ayah,
  surahName,
  ayahText,
  ayahTranslation,
  activeWord,
  onSearchRoot,
  onOpenFullTafsir,
  onClose
}: QuranStudyPanelProps): React.JSX.Element {
  const [tab, setTab] = useState<'tefsir' | 'meal' | 'kelime'>('tefsir')
  const [sources, setSources] = useState<TafsirSourceOption[]>([])
  const [activeSourceId, setActiveSourceId] = useState<string>('')
  const [tafsirEntry, setTafsirEntry] = useState<TafsirEntry | null>(null)
  const [loadingTafsir, setLoadingTafsir] = useState(false)
  const [meals, setMeals] = useState<MealEntry[]>([])
  const [loadingMeals, setLoadingMeals] = useState(false)

  // Switch automatically to Kelime tab when user clicks a word while panel is open
  useEffect(() => {
    if (activeWord && activeWord.surah === surah && activeWord.ayah === ayah) {
      setTab('kelime')
    }
  }, [activeWord, surah, ayah])

  // Load quick tafsir sources once
  useEffect(() => {
    if (typeof window.api?.listTafsirSources !== 'function') return
    let alive = true
    Promise.all([
      window.api.listTafsirSources(),
      typeof window.api.getSetting === 'function'
        ? window.api.getSetting('tefsir:selected-sources').catch(() => null)
        : Promise.resolve(null)
    ])
      .then(([all, savedRaw]) => {
        if (!alive) return
        let preferredIds: string[] = []
        if (savedRaw) {
          try {
            const parsed = JSON.parse(savedRaw)
            if (Array.isArray(parsed) && parsed.length > 0) preferredIds = parsed
          } catch {
            // ignore
          }
        }
        const byId = new Map(all.map((s) => [s.id, s]))
        const picked: TafsirSourceOption[] = []
        for (const id of [...preferredIds, ...QUICK_TAFSIR_PRIORITY]) {
          const s = byId.get(id)
          if (s && !picked.some((p) => p.id === s.id)) {
            picked.push(s)
          }
          if (picked.length >= 6) break
        }
        const finalList = picked.length > 0 ? picked : all.slice(0, 6)
        setSources(finalList)
        if (finalList.length > 0) setActiveSourceId(finalList[0].id)
      })
      .catch(() => {
        if (alive) setSources([])
      })
    return () => {
      alive = false
    }
  }, [])

  // Load active tafsir for current ayah
  useEffect(() => {
    if (tab !== 'tefsir' || !activeSourceId || typeof window.api?.getTafsirsForAyah !== 'function') return
    let alive = true
    setLoadingTafsir(true)
    window.api
      .getTafsirsForAyah(surah, ayah, [activeSourceId])
      .then((list) => {
        if (!alive) return
        setTafsirEntry(list[0] ?? null)
      })
      .catch(() => {
        if (alive) setTafsirEntry(null)
      })
      .finally(() => {
        if (alive) setLoadingTafsir(false)
      })
    return () => {
      alive = false
    }
  }, [tab, surah, ayah, activeSourceId])

  // Load 4 Turkish meals for current ayah
  useEffect(() => {
    if (tab !== 'meal' || typeof window.api?.getMealsForAyah !== 'function') return
    let alive = true
    setLoadingMeals(true)
    window.api
      .getMealsForAyah(surah, ayah)
      .then((list) => {
        if (alive) setMeals(list)
      })
      .catch(() => {
        if (alive) setMeals([])
      })
      .finally(() => {
        if (alive) setLoadingMeals(false)
      })
    return () => {
      alive = false
    }
  }, [tab, surah, ayah])

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/75 p-2.5 pt-14 pb-20 backdrop-blur-xs lg:static lg:inset-auto lg:z-auto lg:block lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
      <aside
        aria-label="Kur'an Çalışma Paneli"
        className="bezel-outer flex flex-1 min-h-0 flex-col lg:sticky lg:top-4 lg:max-h-[calc(100vh-110px)]"
      >
        <div
          className="bezel-inner flex flex-1 min-h-0 flex-col overflow-hidden p-4"
          style={{ background: 'var(--popover-bg)' }}
        >
        {/* Panel Header */}
        <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-3">
          <div className="min-w-0">
            <span className="obsidian-pill obsidian-pill--emerald">Çalışma Paneli</span>
            <h3 className="mt-1 font-serif text-sm font-semibold text-stone-900 truncate">
              {surahName ?? `Sûre ${surah}`} · Âyet {ayah}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-2.5 py-1 text-xs font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
            aria-label="Çalışma panelini kapat"
          >
            Kapat
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="mt-3 grid grid-cols-3 gap-1 rounded-full border border-stone-200 bg-stone-50 p-1 text-xs">
          {(
            [
              { id: 'tefsir', label: 'Tefsir' },
              { id: 'meal', label: 'Mealler' },
              { id: 'kelime', label: 'Kelime & Not' }
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full py-1.5 font-medium transition cursor-pointer ${
                tab === t.id
                  ? 'bg-rubric-50 text-rubric-700 font-semibold'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Scrollable Body */}
        <div className="mt-3.5 flex-1 overflow-y-auto pr-1 space-y-3">
          {tab === 'tefsir' && (
            <>
              {sources.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {sources.map((src) => {
                    const baseLabel = src.author || src.title
                    const hasDupLabel = sources.filter((other) => (other.author || other.title) === baseLabel).length > 1
                    const chipLabel = hasDupLabel
                      ? `${baseLabel} (${src.language === 'ar' ? 'AR' : 'TR'})`
                      : baseLabel
                    return (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => setActiveSourceId(src.id)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                          activeSourceId === src.id
                            ? 'border-rubric-600 bg-rubric-50 text-rubric-700 font-semibold'
                            : 'border-stone-200 text-stone-500 hover:text-stone-900'
                        }`}
                      >
                        {chipLabel}
                      </button>
                    )
                  })}
                </div>
              )}

              {loadingTafsir ? (
                <p className="py-6 text-center text-xs text-stone-500">Tefsir yükleniyor…</p>
              ) : tafsirEntry ? (
                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-serif text-sm font-semibold text-stone-900">{tafsirEntry.title}</h4>
                    <span className="text-[10px] uppercase tracking-wider text-stone-400">
                      {tafsirEntry.language === 'ar' ? 'Arapça' : 'Türkçe'}
                    </span>
                  </div>
                  <p
                    dir={tafsirEntry.language === 'ar' ? 'rtl' : 'ltr'}
                    lang={tafsirEntry.language === 'ar' ? 'ar' : 'tr'}
                    className={
                      tafsirEntry.language === 'ar'
                        ? 'font-arabic text-right leading-[2.2] text-stone-900 whitespace-pre-line'
                        : 'text-xs sm:text-[13px] leading-7 text-stone-700 whitespace-pre-line'
                    }
                    style={tafsirEntry.language === 'ar' ? { fontSize: 'var(--arabic-inline)' } : undefined}
                  >
                    {stripEditionArtifacts(tafsirEntry.text).slice(0, 3200)}
                    {tafsirEntry.text.length > 3200 ? '…' : ''}
                  </p>
                </div>
              ) : (
                <p className="py-6 text-center text-xs text-stone-500">
                  Bu âyet için seçili tefsirde kayıt bulunamadı. Başka bir kaynak seçebilirsin.
                </p>
              )}

              {onOpenFullTafsir && (
                <div className="pt-3 border-t border-stone-200">
                  <button
                    type="button"
                    onClick={() => onOpenFullTafsir(surah, ayah)}
                    className="island-cta w-full justify-between"
                  >
                    <span>38 Tefsirle Tam Ekran Karşılaştır</span>
                    <span className="island-cta__orb" aria-hidden="true">↗</span>
                  </button>
                </div>
              )}
            </>
          )}

          {tab === 'meal' && (
            <div className="space-y-3">
              {loadingMeals ? (
                <p className="py-6 text-center text-xs text-stone-500">Mealler yükleniyor…</p>
              ) : meals.length > 0 ? (
                meals.map((m) => (
                  <div key={m.source_id} className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
                    <div className="text-[11px] font-semibold text-rubric-700">{m.title}</div>
                    <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-stone-800">{m.text}</p>
                  </div>
                ))
              ) : (
                <p className="py-6 text-center text-xs text-stone-500">Bu âyet için meal kaydı bulunamadı.</p>
              )}
            </div>
          )}

          {tab === 'kelime' && (
            <div className="space-y-4">
              {activeWord && activeWord.surah === surah && activeWord.ayah === ayah ? (
                <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
                  <WordInfoPanel word={activeWord} onSearchRoot={onSearchRoot} />
                </div>
              ) : (
                <p className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-xs text-stone-500">
                  Soldaki Arapça âyette herhangi bir kelimeye tıkla; kökü, sarf bilgisi ve Türkçe anlamı burada görünsün.
                </p>
              )}

              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-2">
                  Âyet Notları &amp; Yer İmi
                </p>
                <NotesBookmark
                  targetType="ayah"
                  targetId={`${surah}:${ayah}`}
                  snippet={{
                    arabicText: ayahText,
                    turkishText: ayahTranslation ?? undefined,
                    sourceTitle: `${surahName ?? 'Sûre'} ${surah}:${ayah}`
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
      </aside>
    </div>
  )
}
