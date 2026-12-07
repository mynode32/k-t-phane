import { useEffect, useMemo, useRef, useState } from 'react'
import {
  SAHABE_CATEGORIES,
  SAHABE_LIST,
  filterSahabeList,
  getSahabeById,
  getSahabeCategoryLabel,
  getTdvUrl,
  type SahabeCategory,
  type SahabeProfile
} from '../data/sahabeData'

interface ArchiveSection {
  heading: string
  paragraphs: string[]
}

interface SahabeArchiveEntry {
  deepStudyTr?: {
    sources?: string[]
    wordCount?: number
    chapters: ArchiveSection[]
  }
  encyclopediaTr?: {
    source: string
    title: string
    url: string
    wordCount: number
    sections: ArchiveSection[]
  }
  classicalAr?: {
    book: string
    author: string
    entryNo: number
    heading: string
    paragraphs: string[]
  }
}

type SahabeDetailTab = 'turkce' | 'arapca'

interface SahabeReaderProps {
  onSummarize?: (prompt: string) => void
  onSearchLibrary?: (query: string) => void
}

let archivePromise: Promise<Record<string, SahabeArchiveEntry>> | null = null

function loadSahabeArchive(): Promise<Record<string, SahabeArchiveEntry>> {
  if (!archivePromise) {
    archivePromise = (async () => {
      try {
        if (typeof window === 'undefined' || typeof fetch !== 'function') return {}
        const url = new URL('./data/sahabe_archive.json', window.location.href).toString()
        const res = await fetch(url)
        if (!res.ok) return {}
        return (await res.json()) as Record<string, SahabeArchiveEntry>
      } catch {
        return {}
      }
    })()
  }
  return archivePromise
}

function buildAiPrompt(
  sahabe: SahabeProfile,
  mode: 'analysis' | 'deep_narrative' | 'scholarly' | 'quiz' | 'translate_classical',
  classicalExcerpt?: string
): string {
  if (mode === 'translate_classical' && classicalExcerpt) {
    return `İbnü’l-Esîr’in klasik *Üsdü’l-Gâbe fî Ma‘rifeti’s-Sahâbe* eserindeki **${sahabe.name} (${sahabe.nameAr})** maddesinin aşağıdaki orijinal Arapça bölümünü bir ilim talebesi için akıcı Türkçeye çevir, geçen tarihî şahıs/olayları kısaca şerh et ve öne çıkan noktaları özetle:\n\n${classicalExcerpt}`
  }

  const verifiedContext = [
    `Sahabe: ${sahabe.name} (${sahabe.nameAr})`,
    `Lakap/Ünvan: ${sahabe.epithet}`,
    `Dönem: ${sahabe.lifespan} | Müslüman oluş: ${sahabe.conversion} | Kabile/Nesep: ${sahabe.tribe}`,
    `Özet: ${sahabe.oneLiner}`,
    `1) Nesebi, Yetişmesi ve İslam’a Girişi:\n${sahabe.sections.lifeAndIslam}`,
    `2) Resûlullah (s.a.v.) ile Yolculuğu ve İslam Tarihindeki Rolü:\n${sahabe.sections.historicalRole}`,
    `3) İlmî Mirası, Rivayetleri ve Ümmete Katkısı:\n${sahabe.sections.scholarlyLegacy}`,
    `4) Ahlâkî Şahsiyeti ve Klasik Kaynaklardan Öne Çıkanlar:\n${sahabe.sections.characterAndLegacy}`,
    `Dönüm Noktaları: ${sahabe.milestones.map((m) => `${m.period} - ${m.title}: ${m.detail}`).join(' | ')}`
  ].join('\n\n')

  if (mode === 'analysis') {
    return `Aşağıdaki klasik tabakât kaynaklarından (İbn Hacer el-İsâbe, İbnü’l-Esîr Üsdü’l-Gâbe, Zehebî Siyeru A‘lâmi’n-Nübelâ, İbn Sa‘d et-Tabakât) derlenmiş doğrulanmış bilgileri esas alarak, bir ilim talebesine yakışır derinlikte ve doyurucu kapsamda ${sahabe.name} tahlili hazırla. Kısa geçme; şu 4 başlık altında açık, akıcı ve somut örneklerle anlat:
1) Şahsiyeti ve İslam’a Girişinin Arka Planı
2) İslam Tarihindeki Kırılma Noktaları ve Hizmetleri
3) İlmî, Fıkhî ve Rivayet Mirası
4) Günümüz Müslümanına ve İlim Talebesine Mesajları
Uydurma rivayet ekleme, tarihî gerçeklere sadık kal.\n\n${verifiedContext}`
  }
  if (mode === 'deep_narrative') {
    return `Aşağıdaki doğrulanmış tarihî bilgileri esas alarak ${sahabe.name}’in hayatını ve en çarpıcı tarihî sahnelerini klasik tabakât geleneğinin vakarıyla ama akıcı, sürükleyici ve doyurucu bir üslupla (en az 5-6 zengin paragraf) anlat. Tarihî olayları, yer adlarını ve klasik rivayetleri özenle aktar; uydurma detay ekleme.\n\n${verifiedContext}`
  }
  if (mode === 'scholarly') {
    return `Bir ilim talebesi için ${sahabe.name}’in özellikle **ilmî, fıkhî, tefsir ve hadis rivayet mirasını** derinlemesine incele: Kaç hadis rivayet etmiştir, hangi temel fıkıh/itikad/ahlâk meselelerinde adı ve ictihadı öne çıkar, hangi tabiîn imamlarını yetiştirmiştir ve hangi Kur’an âyetleriyle tarihî bağı vardır? Aşağıdaki doğrulanmış bağlamı esas al.\n\n${verifiedContext}`
  }
  return `Aşağıdaki doğrulanmış bilgilere dayanarak ${sahabe.name} hakkında ilim talebesi seviyesinde 5 soruluk çoktan seçmeli (A-B-C-D) bir bilgi testi hazırla. Sorular tarihî olayları, ilmî mirası ve lakapları ölçsün; en alta kısa açıklamalı “Cevap Anahtarı” bölümünü ekle.\n\n${verifiedContext}`
}

function renderParagraphs(text: string): React.JSX.Element[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((paragraph, idx) => (
      <p key={idx} className="text-sm sm:text-[15.5px] leading-[1.88] text-stone-700">
        {paragraph}
      </p>
    ))
}

export function SahabeReader({
  onSummarize,
  onSearchLibrary
}: SahabeReaderProps): React.JSX.Element {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | SahabeCategory>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<SahabeDetailTab>('turkce')
  const [archiveMap, setArchiveMap] = useState<Record<string, SahabeArchiveEntry>>({})
  const [arVisibleCount, setArVisibleCount] = useState(25)
  const [showExtraWiki, setShowExtraWiki] = useState(false)
  const topRef = useRef<HTMLDivElement | null>(null)

  const filtered = useMemo(() => filterSahabeList(query, category), [query, category])
  const selected = useMemo(
    () => (selectedId ? getSahabeById(selectedId) ?? null : null),
    [selectedId]
  )
  const selectedArchive = selected ? archiveMap[selected.id] ?? null : null

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: SAHABE_LIST.length }
    for (const s of SAHABE_LIST) {
      counts[s.category] = (counts[s.category] ?? 0) + 1
    }
    return counts
  }, [])

  useEffect(() => {
    let cancelled = false
    loadSahabeArchive().then((data) => {
      if (!cancelled) setArchiveMap(data)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    setActiveTab('turkce')
    setArVisibleCount(25)
    setShowExtraWiki(false)
  }, [selectedId])

  function openSahabe(id: string): void {
    setSelectedId(id)
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function pickRandomSahabe(): void {
    const pool = filtered.length > 0 ? filtered : SAHABE_LIST
    const others = pool.filter((s) => s.id !== selectedId)
    const list = others.length > 0 ? others : pool
    const picked = list[Math.floor(Math.random() * list.length)]
    if (picked) openSahabe(picked.id)
  }

  // --- DETAY (SADECE 2 SEKME: TÜRKÇE İLMÎ BİYOGRAFİ & KLASİK ARAPÇA) ---
  if (selected) {
    const currentIndex = SAHABE_LIST.findIndex((s) => s.id === selected.id)
    const prevSahabe = currentIndex > 0 ? SAHABE_LIST[currentIndex - 1] : null
    const nextSahabe =
      currentIndex >= 0 && currentIndex < SAHABE_LIST.length - 1
        ? SAHABE_LIST[currentIndex + 1]
        : null
    const relatedProfiles = selected.relatedIds
      .map((rid) => getSahabeById(rid))
      .filter((p): p is SahabeProfile => Boolean(p))

    const deepChapters = selectedArchive?.deepStudyTr?.chapters ?? []
    const encTr = selectedArchive?.encyclopediaTr
    const classicalAr = selectedArchive?.classicalAr

    // Eğer 6 başlıklı derin klasik Türkçe inceleme yüklüyse ana içerik odur; aksi halde 4 çekirdek bölüm gösterilir
    const mainChapters: ArchiveSection[] =
      deepChapters.length > 0
        ? deepChapters
        : [
            {
              heading: 'Nesebi, Yetişmesi ve İslam’a Girişi',
              paragraphs: selected.sections.lifeAndIslam.split(/\n\s*\n/).filter(Boolean)
            },
            {
              heading: 'Resûlullah (s.a.v.) ile Yolculuğu ve İslam Tarihindeki Rolü',
              paragraphs: selected.sections.historicalRole.split(/\n\s*\n/).filter(Boolean)
            },
            {
              heading: 'İlmî Mirası, Rivayetleri ve Ümmete Katkısı',
              paragraphs: selected.sections.scholarlyLegacy.split(/\n\s*\n/).filter(Boolean)
            },
            {
              heading: 'Ahlâkî Şahsiyeti ve Klasik Kaynaklardan Öne Çıkanlar',
              paragraphs: selected.sections.characterAndLegacy.split(/\n\s*\n/).filter(Boolean)
            }
          ]

    const mainWordCount = mainChapters.reduce(
      (sum, ch) => sum + ch.paragraphs.reduce((s, p) => s + p.split(/\s+/).filter(Boolean).length, 0),
      0
    )
    const hasRichWikiSupplement = Boolean(encTr && encTr.wordCount >= 350 && encTr.sections.length > 0)
    const totalTrWords = mainWordCount + (hasRichWikiSupplement ? encTr?.wordCount ?? 0 : 0)

    return (
      <div ref={topRef} className="w-full max-w-[1440px] mx-auto space-y-5 pb-16">
        {/* Üst Gezinme Satırı */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition cursor-pointer"
          >
            <span aria-hidden="true">←</span>
            <span>Tüm Sahabeler ({SAHABE_LIST.length})</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Hızlı sahabe değiştir"
              value={selected.id}
              onChange={(e) => openSahabe(e.target.value)}
              className="min-h-[40px] max-w-[220px] sm:max-w-[280px] rounded-xl border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-800 cursor-pointer"
            >
              {SAHABE_LIST.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={pickRandomSahabe}
              className="min-h-[40px] rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 transition cursor-pointer"
              title="Rastgele başka bir sahabe aç"
            >
              Rastgele
            </button>
          </div>
        </div>

        {/* 1. Geniş Kimlik & Yapay Zekâ Başlık Kartı */}
        <article className="home-card p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-rubric-50 border border-rubric-600/30 px-3 py-0.5 text-xs font-semibold text-rubric-700">
                  {getSahabeCategoryLabel(selected.category)}
                </span>
                {selected.tags.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h1 className="font-serif text-2xl sm:text-4xl font-semibold tracking-tight text-stone-900">
                {selected.name}
              </h1>
              <p className="text-sm sm:text-base font-medium text-rubric-700">
                {selected.epithet}
              </p>
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic text-3xl sm:text-4xl text-rubric-700/90 shrink-0 leading-snug"
            >
              {selected.nameAr}
            </p>
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-stone-700 max-w-5xl">
            {selected.oneLiner}
          </p>

          <div className="grid gap-3 sm:grid-cols-3 pt-1">
            <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 px-4 py-3">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                Yaşam Dönemi
              </span>
              <span className="mt-1 block text-xs sm:text-sm font-medium text-stone-800">
                {selected.lifespan}
              </span>
            </div>
            <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 px-4 py-3">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                İslam’a Girişi
              </span>
              <span className="mt-1 block text-xs sm:text-sm font-medium text-stone-800">
                {selected.conversion}
              </span>
            </div>
            <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 px-4 py-3">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                Nesep / Kabile
              </span>
              <span className="mt-1 block text-xs sm:text-sm font-medium text-stone-800">
                {selected.tribe}
              </span>
            </div>
          </div>

          {/* Yapay Zekâ İlim Destek Şeridi */}
          {onSummarize && (
            <div className="flex flex-wrap items-center gap-2 border-t border-stone-200/80 pt-4">
              <span className="text-xs font-semibold text-stone-500 mr-1">
                Yapay Zekâ İlim Desteği:
              </span>
              <button
                type="button"
                onClick={() => onSummarize(buildAiPrompt(selected, 'analysis'))}
                className="min-h-[38px] rounded-lg bg-rubric-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rubric-800 transition cursor-pointer"
              >
                Kapsamlı Tahlil &amp; Özet
              </button>
              <button
                type="button"
                onClick={() => onSummarize(buildAiPrompt(selected, 'deep_narrative'))}
                className="min-h-[38px] rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 transition cursor-pointer"
              >
                Klasik Kaynaklardan Derin Anlatım
              </button>
              <button
                type="button"
                onClick={() => onSummarize(buildAiPrompt(selected, 'scholarly'))}
                className="min-h-[38px] rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 transition cursor-pointer"
              >
                İlmî &amp; Fıkhî Mirası
              </button>
              <button
                type="button"
                onClick={() => onSummarize(buildAiPrompt(selected, 'quiz'))}
                className="min-h-[38px] rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 transition cursor-pointer"
              >
                İlim Testi (5 Soru)
              </button>
            </div>
          )}
        </article>

        {/* 2. Sadece 2 Sade Sekme: Türkçe İlmî Biyografi & Klasik Arapça */}
        <div
          role="tablist"
          aria-label="Sahabe okuma sekmeleri"
          className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-stone-200 bg-stone-100/70 p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'turkce'}
            onClick={() => setActiveTab('turkce')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              activeTab === 'turkce'
                ? 'bg-white text-rubric-700 shadow-xs ring-1 ring-stone-200'
                : 'text-stone-600 hover:bg-white/60 hover:text-stone-900'
            }`}
          >
            <span>Türkçe İlmî Biyografi</span>
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                activeTab === 'turkce'
                  ? 'bg-rubric-50 text-rubric-700'
                  : 'bg-stone-200/70 text-stone-600'
              }`}
            >
              ~{totalTrWords.toLocaleString('tr-TR')} kelime
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'arapca'}
            onClick={() => setActiveTab('arapca')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              activeTab === 'arapca'
                ? 'bg-white text-rubric-700 shadow-xs ring-1 ring-stone-200'
                : 'text-stone-600 hover:bg-white/60 hover:text-stone-900'
            }`}
          >
            <span>Klasik Arapça (Üsdü’l-Gâbe)</span>
            {classicalAr && (
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                  activeTab === 'arapca'
                    ? 'bg-rubric-50 text-rubric-700'
                    : 'bg-stone-200/70 text-stone-600'
                }`}
              >
                {classicalAr.paragraphs.length} prg.
              </span>
            )}
          </button>
        </div>

        {/* 3. Geniş 2 Sütunlu Okuma Alanı */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px] items-start">
          {/* Sol Ana Okuma Sütunu */}
          <div className="space-y-5 min-w-0">
            {activeTab === 'turkce' ? (
              <>
                {selected.quote && (
                  <blockquote className="rounded-2xl border border-rubric-600/25 border-l-4 border-l-rubric-600 bg-rubric-50/40 px-6 py-5 space-y-2">
                    <p className="font-serif text-base sm:text-lg italic leading-relaxed text-stone-900">
                      “{selected.quote.text}”
                    </p>
                    <footer className="text-xs sm:text-sm text-stone-500">
                      — {selected.quote.context}
                    </footer>
                  </blockquote>
                )}

                {/* Derin Türkçe Klasik Tabakât İncelemesi (6 Kapsamlı Bölüm) */}
                <section className="home-card p-6 sm:p-8 space-y-7" aria-label="Türkçe İlmî Biyografi">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3.5">
                    <div className="space-y-0.5">
                      <span className="rounded-full bg-rubric-50 border border-rubric-600/30 px-2.5 py-0.5 text-[11px] font-semibold text-rubric-700">
                        Klasik Tabakât Sentezi · {mainChapters.length} Bölüm
                      </span>
                      <p className="text-xs text-stone-500 pt-1">
                        İbnü’l-Esîr (Üsdü’l-Gâbe), İbn Hacer (el-İsâbe), Zehebî (Siyer), İbn Sa‘d (et-Tabakât) ve Buhârî/Müslim (Fedâilü’s-Sahâbe)
                      </p>
                    </div>
                  </div>

                  {mainChapters.map((ch, idx) => (
                    <div
                      key={idx}
                      id={`sahabe-bolum-${idx + 1}`}
                      className={idx > 0 ? 'border-t border-stone-200/70 pt-6 space-y-3' : 'space-y-3'}
                    >
                      <h2 className="font-serif text-xl font-semibold text-stone-900">
                        {idx + 1}. {ch.heading}
                      </h2>
                      <div className="space-y-3.5">
                        {ch.paragraphs.map((p, pIdx) => (
                          <div key={pIdx}>{renderParagraphs(p)}</div>
                        ))}
                      </div>
                    </div>
                  ))}
                </section>

                {/* Ek Ansiklopedik Kaynak (Türkçe Açık Ansiklopedi — İsteğe Bağlı Genişletilebilir Tam Metin) */}
                {hasRichWikiSupplement && encTr && (
                  <section
                    className="home-card p-6 sm:p-8 space-y-5"
                    aria-label="Ek Ansiklopedik Kaynak"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-600">
                          Ek Ansiklopedik Kaynak · {encTr.wordCount.toLocaleString('tr-TR')} kelime ({encTr.sections.length} alt başlık)
                        </span>
                        <h2 className="mt-1.5 font-serif text-xl font-semibold text-stone-900">
                          Genişletilmiş Tarihî Ayrıntılar ({encTr.title})
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowExtraWiki((v) => !v)}
                        className="min-h-[38px] rounded-xl border border-stone-300 bg-white px-4 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 transition cursor-pointer"
                      >
                        {showExtraWiki ? 'Ek Bölümü Gizle ▴' : 'Ek Tam Metni Aç ▾'}
                      </button>
                    </div>

                    {showExtraWiki && (
                      <div className="space-y-6 border-t border-stone-200 pt-5">
                        {encTr.sections.map((sec, idx) => (
                          <div
                            key={idx}
                            className={idx > 0 ? 'border-t border-stone-200/70 pt-5 space-y-3' : 'space-y-3'}
                          >
                            <h3 className="font-serif text-lg font-semibold text-stone-900">
                              {sec.heading}
                            </h3>
                            <div className="space-y-3">
                              {sec.paragraphs.map((p, pIdx) => (
                                <p
                                  key={pIdx}
                                  className="text-sm sm:text-[15.5px] leading-[1.85] text-stone-700"
                                >
                                  {p}
                                </p>
                              ))}
                            </div>
                          </div>
                        ))}
                        {encTr.url && (
                          <p className="border-t border-stone-200 pt-3 text-xs text-stone-500">
                            Kaynak:{' '}
                            <a
                              href={encTr.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline hover:text-rubric-700"
                            >
                              {encTr.source} — {encTr.title} ↗
                            </a>
                          </p>
                        )}
                      </div>
                    )}
                  </section>
                )}
              </>
            ) : (
              /* SEKME 2: KLASİK ARAPÇA ASIL METİN (İBNÜ'L-ESÎR — ÜSDÜ'L-GÂBE) */
              <section className="home-card p-6 sm:p-8 space-y-5" aria-label="Klasik Arapça Kaynak">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-200 pb-4">
                  <div className="space-y-1">
                    <span className="rounded-full bg-rubric-50 border border-rubric-600/30 px-2.5 py-0.5 text-[11px] font-semibold text-rubric-700">
                      Birinci El Klasik Tabakât · OpenITI Kamu Malı
                    </span>
                    <h2 className="font-serif text-xl font-semibold text-stone-900">
                      {classicalAr?.book || 'Üsdü’l-Gâbe fî Ma‘rifeti’s-Sahâbe'}
                    </h2>
                    <p className="text-xs text-stone-500">
                      {classicalAr?.author} · Madde #{classicalAr?.entryNo} ·{' '}
                      {classicalAr ? `${classicalAr.paragraphs.length} paragraf` : 'Yükleniyor…'}
                    </p>
                  </div>
                  {onSummarize && classicalAr && classicalAr.paragraphs.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        onSummarize(
                          buildAiPrompt(
                            selected,
                            'translate_classical',
                            classicalAr.paragraphs.slice(0, 8).join('\n\n').slice(0, 4500)
                          )
                        )
                      }
                      className="min-h-[38px] rounded-lg bg-rubric-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rubric-800 transition cursor-pointer"
                    >
                      AI ile Türkçeye Çevir &amp; Şerh Et
                    </button>
                  )}
                </div>

                <p className="rounded-xl border border-stone-200/80 bg-stone-50/70 px-4 py-2.5 text-xs text-stone-600">
                  İpucu: Aşağıdaki Arapça metinde herhangi bir kelime veya cümleyi fareyle seçtiğinde, Kütüphanem’in anlık Arapça çözümleme penceresi otomatik açılır.
                </p>

                {classicalAr && classicalAr.paragraphs.length > 0 ? (
                  <div className="space-y-4">
                    <div
                      dir="rtl"
                      lang="ar"
                      className="rounded-2xl border border-stone-200/80 bg-mushaf-50 p-5 sm:p-7 space-y-4"
                    >
                      <h3 className="font-arabic text-2xl sm:text-3xl font-bold text-rubric-700 border-b border-stone-200 pb-3">
                        {classicalAr.heading}
                      </h3>
                      {classicalAr.paragraphs.slice(0, arVisibleCount).map((para, idx) => (
                        <p
                          key={idx}
                          className="font-arabic text-xl sm:text-2xl leading-[2.2] text-stone-900"
                        >
                          {para}
                        </p>
                      ))}
                    </div>
                    {arVisibleCount < classicalAr.paragraphs.length && (
                      <div className="flex justify-center pt-1">
                        <button
                          type="button"
                          onClick={() => setArVisibleCount((c) => c + 35)}
                          className="min-h-[42px] rounded-xl border border-stone-300 bg-white px-5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50 transition cursor-pointer"
                        >
                          Devamını Göster ({classicalAr.paragraphs.length - arVisibleCount} paragraf kaldı)
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-stone-500">Klasik Arapça metin yükleniyor…</p>
                )}
              </section>
            )}
          </div>

          {/* Sağ Yan Sütun: İçindekiler, Kronoloji, Yol Arkadaşları, Kaynaklar */}
          <aside className="space-y-5 lg:sticky lg:top-4">
            {/* Bölüm İçindekiler */}
            {activeTab === 'turkce' && (
              <section className="home-card p-5 space-y-3" aria-label="Bölüm İçindekiler">
                <h2 className="font-serif text-base font-semibold text-stone-900">
                  İçindekiler
                </h2>
                <nav className="space-y-1.5">
                  {mainChapters.map((ch, idx) => (
                    <a
                      key={idx}
                      href={`#sahabe-bolum-${idx + 1}`}
                      className="block rounded-lg border border-stone-200/70 bg-stone-50/70 px-3 py-2 text-xs font-medium text-stone-700 hover:border-rubric-600/50 hover:text-rubric-700 transition"
                    >
                      {idx + 1}. {ch.heading}
                    </a>
                  ))}
                </nav>
              </section>
            )}

            {/* Hayatındaki Dönüm Noktaları */}
            <section className="home-card p-5 space-y-4" aria-label="Hayatındaki Dönüm Noktaları">
              <h2 className="font-serif text-lg font-semibold text-stone-900">
                Hayatındaki Dönüm Noktaları
              </h2>
              <ol className="relative space-y-4 border-l-2 border-stone-200 pl-4 ml-1.5">
                {selected.milestones.map((m, idx) => (
                  <li key={idx} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-rubric-600 bg-white"
                    />
                    <span className="inline-block rounded-md bg-stone-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-rubric-700">
                      {m.period}
                    </span>
                    <h3 className="mt-1 text-sm font-semibold text-stone-900">{m.title}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-stone-600">{m.detail}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Yakın Sahabe Ağı */}
            {relatedProfiles.length > 0 && (
              <section className="home-card p-5 space-y-3" aria-label="İlgili Sahabeler">
                <h2 className="font-serif text-base font-semibold text-stone-900">
                  Yol Arkadaşları ve İlgili Sahabeler
                </h2>
                <div className="flex flex-wrap gap-2">
                  {relatedProfiles.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => openSahabe(rel.id)}
                      className="min-h-[38px] rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:border-rubric-600/50 hover:bg-rubric-50/60 hover:text-rubric-700 transition cursor-pointer"
                    >
                      {rel.name}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Kaynakça & TDV Dış Bağlantı */}
            <footer className="home-card p-5 space-y-3.5">
              <div className="space-y-1.5">
                <p className="font-serif text-base font-semibold text-stone-900">
                  Başvurulan Klasik Kaynaklar
                </p>
                <ul className="space-y-1 text-xs text-stone-600">
                  {selected.classicalSources.map((src) => (
                    <li key={src} className="flex items-center gap-1.5">
                      <span className="text-rubric-700" aria-hidden="true">
                        •
                      </span>
                      <span>{src}</span>
                    </li>
                  ))}
                  <li className="flex items-center gap-1.5">
                    <span className="text-rubric-700" aria-hidden="true">
                      •
                    </span>
                    <span>Sahîh-i Buhârî &amp; Müslim (Fedâilü’s-Sahâbe)</span>
                  </li>
                </ul>
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <a
                  href={getTdvUrl(selected.tdvSlug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50 transition"
                >
                  <span>TDV İslâm Ansiklopedisi Maddesi</span>
                  <span aria-hidden="true">↗</span>
                </a>
                {onSearchLibrary && (
                  <button
                    type="button"
                    onClick={() => onSearchLibrary(selected.hadithSearchTerms[0] ?? selected.name)}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition cursor-pointer"
                  >
                    <span>Kütüphanenin Tamamında Ara →</span>
                  </button>
                )}
              </div>
            </footer>
          </aside>
        </div>

        {/* Önceki / Sonraki Sahabe */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-stone-200/70">
          {prevSahabe ? (
            <button
              type="button"
              onClick={() => openSahabe(prevSahabe.id)}
              className="min-h-[42px] rounded-xl border border-stone-200 bg-white px-4 py-2 text-left text-xs font-semibold text-stone-700 hover:bg-stone-50 transition cursor-pointer"
            >
              ← {prevSahabe.name}
            </button>
          ) : (
            <span />
          )}
          {nextSahabe && (
            <button
              type="button"
              onClick={() => openSahabe(nextSahabe.id)}
              className="min-h-[42px] rounded-xl border border-stone-200 bg-white px-4 py-2 text-right text-xs font-semibold text-stone-700 hover:bg-stone-50 transition cursor-pointer"
            >
              {nextSahabe.name} →
            </button>
          )}
        </div>
      </div>
    )
  }

  // --- KEŞFET & GENİŞ LİSTE GÖRÜNÜMÜ ---
  return (
    <div ref={topRef} className="w-full max-w-[1440px] mx-auto space-y-5 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-stone-200 pb-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900">
            Ashâb-ı Kirâm
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-stone-500">
            İbnü’l-Esîr, İbn Hacer, Zehebî, İbn Sa‘d ve Kütüb-i Sitte menâkıb bölümlerinden ilim talebelerine özel derin Türkçe biyografiler ve orijinal Arapça Üsdü’l-Gâbe metinleri ({SAHABE_LIST.length} seçkin sahabe).
          </p>
        </div>
        <button
          type="button"
          onClick={pickRandomSahabe}
          className="min-h-[40px] rounded-xl bg-rubric-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rubric-800 transition cursor-pointer"
        >
          Rastgele Bir Sahabe Tanı
        </button>
      </div>

      {/* Arama ve Kategori Filtresi */}
      <div className="space-y-3">
        <div className="relative">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Sahabe adı, lakap veya olay ara… (örn. Ebû Bekir, Halid bin Velid, Seyfullah, Kadisiye, Mûte)"
            aria-label="Sahabe ara"
            className="w-full min-h-[46px] rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-rubric-600 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-2.5 py-1 text-xs font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
            >
              Temizle
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Sahabe kategorileri">
          {SAHABE_CATEGORIES.map((cat) => {
            const active = category === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`min-h-[38px] rounded-full px-3.5 py-1 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-rubric-700 text-white font-semibold shadow-xs'
                    : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                {cat.shortLabel}{' '}
                <span className={active ? 'opacity-80' : 'text-stone-400'}>
                  ({categoryCounts[cat.id] ?? 0})
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Geniş Ekran Kart Izgarası */}
      {filtered.length === 0 ? (
        <div className="home-card p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-stone-800">
            “{query}” için eşleşen sahabe bulunamadı.
          </p>
          <p className="text-xs text-stone-500">
            Farklı bir isim, lakap (ör. Sıddîk, Fârûk, Seyfullah) deneyebilir veya tüm listeye dönebilirsin.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setCategory('all')
            }}
            className="mt-2 rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            Filtreyi Sıfırla
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => openSahabe(s.id)}
              className="home-card group flex flex-col justify-between p-4 sm:p-5 text-left transition hover:border-rubric-600/50 cursor-pointer"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-600">
                    {SAHABE_CATEGORIES.find((c) => c.id === s.category)?.shortLabel}
                  </span>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-lg text-rubric-700/85 shrink-0"
                  >
                    {s.nameAr}
                  </span>
                </div>
                <div>
                  <h2 className="font-serif text-base sm:text-[17px] font-semibold text-stone-900 group-hover:text-rubric-700 transition">
                    {s.name}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-rubric-700/90 line-clamp-1">
                    {s.epithet}
                  </p>
                </div>
                <p className="text-xs sm:text-[13px] leading-relaxed text-stone-600 line-clamp-3">
                  {s.oneLiner}
                </p>
              </div>
              <div className="mt-3.5 flex items-center justify-between border-t border-stone-200/70 pt-2.5 text-[11px] text-stone-500">
                <span className="truncate">{s.tribe.split('(')[0].trim()}</span>
                <span className="shrink-0 font-semibold text-rubric-700 group-hover:translate-x-0.5 transition">
                  Derinlemesine Oku →
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
