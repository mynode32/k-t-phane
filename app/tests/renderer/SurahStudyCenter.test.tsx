// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { SurahStudyCenter } from '../../src/renderer/src/components/SurahStudyCenter'
import {
  computeNoveltyParagraphs,
  computeSurahLetterStats,
  computeTodayTargetRange,
  createDefaultCamp,
  formatMorphologyTr
} from '../../src/renderer/src/utils/surahStudyEngine'
import { createSrsCard, getDueSrsCards, reviewSrsCard } from '../../src/renderer/src/utils/srsEngine'
import { computeStudySummary } from '../../src/renderer/src/utils/studyStats'
import { buildSurahMarkdownReport } from '../../src/renderer/src/utils/surahExport'
import type { Ayah, TafsirEntry } from '../../src/main/db/queries'

describe('surahStudyEngine', () => {
  it('detects and folds repeated paragraphs across tafsirs while preserving unique paragraphs', () => {
    const sharedQuote =
      'Bu âyet kıyamet gününün kesinlikle vuku bulacağını ve onun gerçekleşmesini yalanlayacak hiçbir nefsin bulunmayacağını beyan etmektedir.'
    const entry1: TafsirEntry = {
      source_id: 'tr-tefsir-taberi',
      title: 'Taberî',
      author: 'Taberî',
      language: 'tr',
      mezhep: 'Rivâyet',
      text: `${sharedQuote}\n\nTaberî der ki: İbn Abbas bu hususta kıyametin dehşetini zikretmiştir.`
    }
    const entry2: TafsirEntry = {
      source_id: 'tr-tefsir-kurtubi',
      title: 'Kurtubî',
      author: 'Kurtubî',
      language: 'tr',
      mezhep: 'Fıkhî',
      text: `${sharedQuote}\n\nKurtubî ahkâm bakımından bu âyette insanların üç sınıfa ayrılacağını zikreder.`
    }

    const res = computeNoveltyParagraphs([
      { label: 'Taberî', entry: entry1 },
      { label: 'Kurtubî', entry: entry2 }
    ])

    const taberiParas = res.get('tr-tefsir-taberi') ?? []
    const kurtubiParas = res.get('tr-tefsir-kurtubi') ?? []
    expect(taberiParas.every((p) => p.repeatedFrom === null)).toBe(true)
    expect(kurtubiParas[0].repeatedFrom).toBe('Taberî')
    expect(kurtubiParas[1].repeatedFrom).toBeNull()
  })

  it('formats Arabic morphology features into Turkish sarf/nahiv labels', () => {
    const label = formatMorphologyTr('V', 'PERF|VF:1|ROOT:وقع|LEM:وَقَعَ|3FS')
    expect(label).toContain('Fiil')
    expect(label).toContain('Mâzî')
    expect(label).toContain('I. Bab')
  })

  it('computes surah letter frequencies and fasila stats', () => {
    const ayahs: Ayah[] = [
      { surah: 56, ayah: 1, text_uthmani: 'إِذَا وَقَعَتِ الْوَاقِعَةُ', text_simple: 'اذا وقعت الواقعة' },
      { surah: 56, ayah: 2, text_uthmani: 'لَيْسَ لِوَقْعَتِهَا كَاذِبَةٌ', text_simple: 'ليس لوقعتها كاذبة' }
    ]
    const stats = computeSurahLetterStats(ayahs)
    expect(stats.totalAyahs).toBe(2)
    expect(stats.totalWords).toBe(6)
    expect(stats.totalLetters).toBeGreaterThan(20)
    expect(stats.topFasila[0].letter).toBe('ه')
  })

  it('computes daily ayah target range for 30-day camp', () => {
    const camp = createDefaultCamp(56, 30)
    camp.startedAt = '2026-12-01T00:00:00.000Z'
    const day1 = computeTodayTargetRange(camp, 96, new Date('2026-12-01T10:00:00.000Z'))
    expect(day1).toEqual({ dayIndex: 1, fromAyah: 1, toAyah: 4 })
  })

  it('schedules SRS spaced repetition intervals and computes study streak & markdown report', () => {
    const now = new Date(Date.now() + 60_000)
    const card = createSrsCard({
      surah: 56,
      surahName: 'Vâkıa',
      wordAr: 'مَّوْضُونَةٍ',
      root: 'وضن',
      meaningTr: 'altın ve cevahirle işlenmiş',
      ayah: 15
    })
    expect(getDueSrsCards([card], now).length).toBe(1)
    const afterGood = reviewSrsCard(card, 'good', now)
    expect(afterGood.box).toBe(1)
    expect(getDueSrsCards([afterGood], now).length).toBe(0)

    const summary = computeStudySummary(
      {
        days: {
          '2026-12-02': { date: '2026-12-02', ayahs: 4, hadiths: 2, words: 3, tafsirs: 1 },
          '2026-12-03': { date: '2026-12-03', ayahs: 2, hadiths: 1, words: 1, tafsirs: 2 }
        }
      },
      new Date(2026, 11, 3)
    )
    expect(summary.streakDays).toBe(2)
    expect(summary.totalAyahs).toBe(6)

    const md = buildSurahMarkdownReport({
      surah: { number: 56, name_ar: 'الواقعة', name_tr: 'Vâkıa', ayah_count: 96, revelation_place: 'Mekki' },
      camp: createDefaultCamp(56, 30),
      ayahs: [{ surah: 56, ayah: 1, text_uthmani: 'إِذَا وَقَعَتِ الْوَاقِعَةُ', text_simple: 'اذا وقعت الواقعة' }],
      hadiths: null,
      lexicon: null,
      letterStats: computeSurahLetterStats([])
    })
    expect(md).toContain('56. Vâkıa Sûresi')
  })
})

describe('SurahStudyCenter UI', () => {
  beforeEach(() => {
    const settingsStore = new Map<string, string>()
    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([
        { number: 56, name_ar: 'الواقعة', name_tr: 'Vâkıa', ayah_count: 96, revelation_place: 'Mekki' }
      ]),
      getSetting: vi.fn().mockImplementation(async (k: string) => settingsStore.get(k) ?? null),
      setSetting: vi.fn().mockImplementation(async (k: string, v: string) => {
        settingsStore.set(k, v)
      }),
      getAyahs: vi.fn().mockResolvedValue([
        {
          surah: 56,
          ayah: 1,
          text_uthmani: 'إِذَا وَقَعَتِ الْوَاقِعَةُ',
          text_simple: 'اذا وقعت الواقعة',
          translation_tr: 'Kıyamet koptuğu zaman,'
        }
      ]),
      listAllAsbabAlNuzul: vi.fn().mockResolvedValue([]),
      getSurahHadiths: vi.fn().mockResolvedValue({
        surah: 56,
        authentic: [
          {
            book_id: 'bukhari',
            book_title: 'Sahîh-i Buhârî',
            hadith_number: 4870,
            section_name: 'Tefsir',
            text_ar: 'سورة الواقعة',
            text_tr: 'Vâkıa sûresi hakkında sahîh rivayet.',
            translation_source: 'Diyanet',
            tier: 'sahih',
            grade_label: 'Sahîh (Sahîhayn)',
            ayah_ref: 1,
            relationship_type: 'tefsir',
            note_tr: null,
            also_in: ['Sahîh-i Müslim #999']
          }
        ],
        weak: [],
        total_raw: 2,
        deduplicated_count: 1
      }),
      getSurahLexiconAndGrammar: vi.fn().mockResolvedValue({
        surah: 56,
        rare_words: [
          {
            word_ar: 'ٱلْوَاقِعَةُ',
            root: 'وقع',
            lemma: 'واقِعَة',
            meaning_tr: "olacak vak'a (kıyamet)",
            pos: 'N',
            features: 'ACT_PCPL|F|NOM',
            quran_freq: 2,
            surah_freq: 1,
            ayahs: [1],
            mufredat_tr: null
          }
        ],
        top_roots: [{ root: 'وقع', surah_freq: 2, quran_freq: 24, sample_words: ['وَقَعَتِ'], ayahs: [1] }],
        ayah_words: [
          {
            ayah: 1,
            position: 3,
            text_ar: 'ٱلْوَاقِعَةُ',
            meaning_tr: "olacak vak'a",
            root: 'وقع',
            lemma: 'واقِعَة',
            pos: 'N',
            features: 'ACT_PCPL|F|NOM'
          }
        ]
      }),
      getSurahBookMentions: vi.fn().mockResolvedValue([
        {
          source_kind: 'book',
          book_id: 'al-adhkar-nawawi',
          section_id: 42,
          book_title: 'el-Ezkâr',
          author: 'İmam Nevevî',
          category: 'Evrâd & Dua',
          title: 'Akşam okunacak sûreler',
          snippet: 'Vâkıa sûresinin fazileti ve okunuşu.'
        }
      ]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        {
          source_id: 'tr-tefsir-celaleyn',
          title: 'Celâleyn',
          author: 'Celâleyn',
          language: 'tr',
          mezhep: 'Muhtasar',
          text: 'Kıyamet kesin olarak koptuğu zaman demektir.'
        }
      ])
    })
  })

  it('opens a surah from picker and navigates across the 5 streamlined study tabs', async () => {
    render(<SurahStudyCenter />)

    const vakiaBtn = await screen.findByText('Vâkıa')
    fireEvent.click(vakiaBtn)

    await waitFor(() => {
      expect(screen.getByText(/56\. Vâkıa Sûresi/)).toBeTruthy()
    })

    // Removed tabs should not exist
    expect(screen.queryByRole('tab', { name: /Gramer/ })).toBeNull()
    expect(screen.queryByRole('tab', { name: /Kitaplarda/ })).toBeNull()

    // Tab 2: Sahih Hadiths (deduplicated)
    fireEvent.click(screen.getByRole('tab', { name: /Sahîh Hadisler/ }))
    expect(await screen.findByText(/Sahîh-i Müslim #999/)).toBeTruthy()

    // Tab 3: Rare words
    fireEvent.click(screen.getByRole('tab', { name: /Zor Kelimeler/ }))
    expect(await screen.findByText(/olacak vak'a/)).toBeTruthy()

    // Tab 4: Zero-redundancy Tafsir
    fireEvent.click(screen.getByRole('tab', { name: /Tekrarsız Tefsir/ }))
    expect(await screen.findByText(/Kıyamet kesin olarak koptuğu zaman/)).toBeTruthy()

    // Tab 5: Hoca Dersleri
    fireEvent.click(screen.getByRole('tab', { name: /Hoca Dersleri/ }))
    expect(await screen.findByText(/Dr\. İhsan Şenocak · Tefsir Dersleri/)).toBeTruthy()
  })
})
