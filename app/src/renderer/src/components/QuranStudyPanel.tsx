import { useEffect, useState } from 'react'
import type {
  AsbabAlNuzulEntry,
  AyahHadithCrossLink,
  MealEntry,
  TafsirEntry,
  TafsirSourceOption
} from '../../../main/db/queries'
import { stripEditionArtifacts } from '../editionText'
import { parseTafsirBakRedirect } from './TafsirCompare'
import { NotesBookmark } from './NotesBookmark'
import { WordInfoPanel, type ActiveWord } from './WordInfoPanel'
import { AyahDossierModal } from './AyahDossierModal'
import { ShareCardModal } from './ShareCardModal'
import { stripLeadingBasmala } from '../utils/ayahWords'
import { OPEN_CORE_ONLY_SETTING_KEY, isOpenCoreTafsirId } from '../utils/sourceLicenses'

interface QuranStudyPanelProps {
  surah: number
  ayah: number
  surahName?: string
  ayahText?: string
  ayahTranslation?: string | null
  activeWord: ActiveWord | null
  hasAsbab?: boolean
  hasHadith?: boolean
  copied?: boolean
  onCopyAyah?: () => void
  onSearchRoot?: (root: string) => void
  onOpenFullTafsir?: (surah: number, ayah: number) => void
  onGoToHadith?: (bookId: string, hadithNumber: number) => void
  onOpenAsbab?: () => void
  onOpenMatrix?: () => void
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
  hasAsbab = false,
  hasHadith = false,
  copied = false,
  onCopyAyah,
  onSearchRoot,
  onOpenFullTafsir,
  onGoToHadith,
  onOpenAsbab,
  onOpenMatrix,
  onClose
}: QuranStudyPanelProps): React.JSX.Element {
  const [tab, setTab] = useState<'tefsir' | 'meal' | 'hadis' | 'nuzul' | 'kelime'>('tefsir')
  const [sources, setSources] = useState<TafsirSourceOption[]>([])
  const [activeSourceId, setActiveSourceId] = useState<string>('')
  const [tafsirEntry, setTafsirEntry] = useState<TafsirEntry | null>(null)
  const [loadingTafsir, setLoadingTafsir] = useState(false)
  const [meals, setMeals] = useState<MealEntry[]>([])
  const [loadingMeals, setLoadingMeals] = useState(false)
  const [hadithLinks, setHadithLinks] = useState<AyahHadithCrossLink[]>([])
  const [loadingHadith, setLoadingHadith] = useState(false)
  const [asbabList, setAsbabList] = useState<AsbabAlNuzulEntry[]>([])
  const [loadingAsbab, setLoadingAsbab] = useState(false)
  const [dossierOpen, setDossierOpen] = useState(false)
  const [shareCardOpen, setShareCardOpen] = useState(false)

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
        : Promise.resolve(null),
      typeof window.api.getSetting === 'function'
        ? window.api.getSetting(OPEN_CORE_ONLY_SETTING_KEY).catch(() => null)
        : Promise.resolve(null)
    ])
      .then(([rawAll, savedRaw, openCoreRaw]) => {
        if (!alive) return
        const all = openCoreRaw === 'true' ? rawAll.filter((s) => isOpenCoreTafsirId(s.id)) : rawAll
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
      .then(async (list) => {
        if (!alive) return
        const entry = list[0] ?? null
        if (entry) {
          const targetAyah = parseTafsirBakRedirect(entry.text)
          if (targetAyah !== null && targetAyah !== ayah) {
            try {
              const resolved = await window.api.getTafsirsForAyah(surah, targetAyah, [activeSourceId])
              const target = resolved.find((r) => r.source_id === activeSourceId && r.text && !parseTafsirBakRedirect(r.text))
              if (alive && target) {
                setTafsirEntry({
                  ...entry,
                  text: `[Bu âyetin tefsiri aynı sûrenin ${targetAyah}. âyetiyle birlikte yapılmıştır — ${surah}:${targetAyah} tefsiri otomatik getirildi]\n\n${target.text}`
                })
                return
              }
            } catch {
              // fallback to original entry
            }
          }
        }
        if (alive) setTafsirEntry(entry)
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

  // Load related hadiths for current ayah
  useEffect(() => {
    if (tab !== 'hadis' || typeof window.api?.getHadithsForAyah !== 'function') return
    let alive = true
    setLoadingHadith(true)
    window.api
      .getHadithsForAyah(surah, ayah)
      .then((list) => {
        if (alive) setHadithLinks(list)
      })
      .catch(() => {
        if (alive) setHadithLinks([])
      })
      .finally(() => {
        if (alive) setLoadingHadith(false)
      })
    return () => {
      alive = false
    }
  }, [tab, surah, ayah])

  // Load Asbab al-Nuzul for current ayah
  useEffect(() => {
    if (tab !== 'nuzul' || typeof window.api?.getAsbabAlNuzul !== 'function') return
    let alive = true
    setLoadingAsbab(true)
    window.api
      .getAsbabAlNuzul(surah, ayah)
      .then((list) => {
        if (alive) setAsbabList(list)
      })
      .catch(() => {
        if (alive) setAsbabList([])
      })
      .finally(() => {
        if (alive) setLoadingAsbab(false)
      })
    return () => {
      alive = false
    }
  }, [tab, surah, ayah])

  // Close on Escape key (only if child modal is not open)
  useEffect(() => {
    if (dossierOpen || shareCardOpen) return
    function onKey(e: KeyboardEvent): void {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, dossierOpen, shareCardOpen])

  return (
    <div
      className="fixed inset-0 z-[65] flex flex-col bg-black/65 p-2.5 pt-16 pb-20 backdrop-blur-xs lg:top-20 lg:bottom-4 lg:left-auto lg:right-4 lg:w-[440px] lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation()
        onClose()
      }}
    >
      <aside
        aria-label="Kur'an Çalışma Paneli"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="bezel-outer flex flex-1 min-h-0 flex-col shadow-2xl"
      >
        <div
          className="bezel-inner flex flex-1 min-h-0 flex-col overflow-hidden p-4"
          style={{ background: 'var(--popover-bg)' }}
        >
        {/* Panel Header */}
        <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-3">
          <div className="min-w-0">
            <span className="obsidian-pill obsidian-pill--emerald">Derinleş</span>
            <h3 className="mt-1 font-serif text-sm font-semibold text-stone-900 truncate">
              {surahName ?? `Sûre ${surah}`} · Âyet {ayah}
            </h3>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setDossierOpen(true)}
              className="rounded-full border border-rubric-600/40 bg-rubric-50 px-2.5 py-1 text-xs font-semibold text-rubric-800 hover:bg-rubric-100 cursor-pointer"
              title="Mealler, tefsirler, hadisler, iniş sebebi ve kelime tahlilini tek raporda aç"
            >
              Âyet Dosyası
            </button>
            <button
              type="button"
              onClick={() => setShareCardOpen(true)}
              className="rounded-full border border-emerald-600/40 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
              title="Bu âyetten PNG görsel paylaşım kartı oluştur"
            >
              Kart
            </button>
            {onCopyAyah && (
              <button
                type="button"
                onClick={onCopyAyah}
                className="rounded-full border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
                title="Âyet metnini kopyala"
              >
                {copied ? 'Kopyalandı' : 'Kopyala'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-2.5 py-1 text-xs font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
              aria-label="Çalışma panelini kapat"
            >
              Kapat
            </button>
          </div>
        </div>

        {/* Mode Tabs */}
        <div role="tablist" aria-label="Âyet derinleşme sekmeleri" className="mt-3 flex items-center gap-1 overflow-x-auto rounded-2xl border border-stone-200 bg-stone-50 p-1 text-xs no-scrollbar">
          {(
            [
              { id: 'tefsir', label: 'Tefsir', dot: false },
              { id: 'meal', label: 'Meal', dot: false },
              { id: 'hadis', label: 'Hadis', dot: hasHadith },
              { id: 'nuzul', label: 'İniş Sebebi', dot: hasAsbab },
              { id: 'kelime', label: 'Kelime & Not', dot: false }
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 font-medium transition cursor-pointer ${
                tab === t.id
                  ? 'bg-rubric-50 text-rubric-700 font-semibold'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <span>{t.label}</span>
              {t.dot && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />}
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

          {tab === 'hadis' && (
            <div className="space-y-3">
              {loadingHadith ? (
                <p className="py-6 text-center text-xs text-stone-500">İlgili hadisler yükleniyor…</p>
              ) : hadithLinks.length > 0 ? (
                <>
                  {hadithLinks.map((l) => (
                    <div key={l.id} className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 text-xs space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-emerald-900">
                          {l.book_title} · Hadis {l.hadith_number}
                        </span>
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-800">
                          {l.relationship_type === 'tefsir'
                            ? 'Tefsir'
                            : l.relationship_type === 'hukum'
                              ? 'Ahkâm'
                              : l.relationship_type === 'fazilet'
                                ? 'Fazilet'
                                : 'Nüzul'}
                        </span>
                      </div>
                      {l.hadith_text_tr && <p className="text-stone-800 leading-relaxed">{l.hadith_text_tr}</p>}
                      {l.note_tr && (
                        <p className="text-[11px] text-stone-600 italic">
                          <strong>İrtibat:</strong> {l.note_tr}
                        </p>
                      )}
                      {onGoToHadith && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => onGoToHadith(l.book_id, l.hadith_number)}
                            className="rounded-lg bg-emerald-700 hover:bg-emerald-800 px-2.5 py-1 text-[11px] font-semibold text-white transition cursor-pointer"
                          >
                            Hadise Git →
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                  {onOpenMatrix && (
                    <div className="pt-2 border-t border-stone-200">
                      <button
                        type="button"
                        onClick={onOpenMatrix}
                        className="w-full rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-900 transition cursor-pointer"
                      >
                        Tüm Bağlantıları Matriste İncele →
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-3 py-6 text-center">
                  <p className="text-xs text-stone-500">Bu âyet için doğrudan eşleştirilmiş hadis kaydı bulunamadı.</p>
                  {onOpenMatrix && (
                    <button
                      type="button"
                      onClick={onOpenMatrix}
                      className="rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
                    >
                      Âyet–Hadis Matrisini Aç →
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === 'nuzul' && (
            <div className="space-y-3">
              {loadingAsbab ? (
                <p className="py-6 text-center text-xs text-stone-500">İniş sebebi yükleniyor…</p>
              ) : asbabList.length > 0 ? (
                <>
                  {asbabList.map((entry, idx) => (
                    <div key={entry.id ?? idx} className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 space-y-2.5">
                      <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 border border-amber-300/60">
                        Kaynak: {entry.source}
                      </span>
                      {entry.text_ar && (
                        <div
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-lg text-right leading-[2.1] text-stone-900 p-2.5 rounded-lg bg-white/80 border border-stone-200/70"
                        >
                          {entry.text_ar}
                        </div>
                      )}
                      <p className="text-xs sm:text-[13px] leading-relaxed text-stone-800">{entry.text_tr}</p>
                    </div>
                  ))}
                  {onOpenAsbab && (
                    <div className="pt-2 border-t border-stone-200">
                      <button
                        type="button"
                        onClick={onOpenAsbab}
                        className="w-full rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-900 transition cursor-pointer"
                      >
                        Esbâb-ı Nüzûl Ansiklopedisinde Aç →
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-3 py-6 text-center">
                  <p className="text-xs text-stone-500">Bu âyet için kayıtlı iniş sebebi (Esbâb-ı Nüzûl) bulunamadı.</p>
                  {onOpenAsbab && (
                    <button
                      type="button"
                      onClick={onOpenAsbab}
                      className="rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 cursor-pointer"
                    >
                      Esbâb-ı Nüzûl Ansiklopedisini Aç →
                    </button>
                  )}
                </div>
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
      {dossierOpen && (
        <AyahDossierModal
          surah={surah}
          ayah={ayah}
          surahName={surahName}
          ayahText={ayahText}
          ayahTranslation={ayahTranslation}
          onGoToHadith={onGoToHadith}
          onSearchRoot={onSearchRoot}
          onClose={() => setDossierOpen(false)}
        />
      )}
      {shareCardOpen && (
        <ShareCardModal
          data={{
            kind: 'ayah',
            badge: "Kur'an-ı Kerim",
            reference: `${surahName ?? `Sûre ${surah}`} Sûresi, ${surah}:${ayah}`,
            arabic: ayahText ? stripLeadingBasmala(ayahText, surah, ayah) : null,
            turkish: ayahTranslation?.trim() || meals[0]?.text?.trim() || `${surahName ?? `Sûre ${surah}`} ${surah}:${ayah}`,
            filenameSlug: `ayet-${surah}-${ayah}`
          }}
          onClose={() => setShareCardOpen(false)}
        />
      )}
    </div>
  )
}
