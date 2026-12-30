// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { TafsirScreen } from '../../src/renderer/src/components/TafsirScreen'
import { resolveTafsirBakChain } from '../../src/renderer/src/components/TafsirCompare'

const SURAHS = [
  { number: 1, name_ar: 'الفاتحة', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' },
  { number: 2, name_ar: 'البقرة', name_tr: 'Bakara', ayah_count: 1, revelation_place: 'Medeni' }
]

function stubApi(overrides: Record<string, unknown> = {}): void {
  vi.stubGlobal('api', {
    listSurahs: vi.fn().mockResolvedValue(SURAHS),
    getAyahs: vi.fn().mockImplementation((surah: number) =>
      Promise.resolve(
        surah === 1
          ? [
              { surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ', text_simple: 'بسم الله' },
              { surah: 1, ayah: 2, text_uthmani: 'الرَّحْمَٰنِ', text_simple: 'الرحمن' }
            ]
          : [{ surah: 2, ayah: 1, text_uthmani: 'الٓمٓ', text_simple: 'الم' }]
      )
    ),
    getWordInfo: vi.fn().mockResolvedValue({ segments: [], gloss_en: null, transliteration: null, meaning_tr: null }),
    listAiModels: vi.fn().mockResolvedValue([]),
    listTafsirSources: vi.fn().mockResolvedValue([]),
    listMealSources: vi.fn().mockResolvedValue([]),
    getTafsirsForAyah: vi.fn().mockResolvedValue([]),
    getTafsirsForSurah: vi.fn().mockResolvedValue([]),
    getMealsForAyah: vi.fn().mockResolvedValue([]),
    getSetting: vi.fn().mockResolvedValue(null),
    setSetting: vi.fn().mockResolvedValue(undefined),
    searchDictionary: vi.fn().mockResolvedValue([]),
    ...overrides
  })
}

beforeEach(() => {
  stubApi()
})

describe('TafsirScreen', () => {
  it('defaults to 1:1 when nothing is selected yet', async () => {
    const onAyahChange = vi.fn()
    render(<TafsirScreen selected={null} onAyahChange={onAyahChange} />)
    await waitFor(() => expect(onAyahChange).toHaveBeenCalledWith(1, 1))
  })

  it('shows the ayah\'s Arabic text at the top, split into clickable words', async () => {
    render(<TafsirScreen selected={{ surah: 1, ayah: 1 }} onAyahChange={() => {}} />)
    expect(await screen.findByText('بِسْمِ')).toBeInTheDocument()
    expect(screen.getByText('اللَّهِ')).toBeInTheDocument()
  })

  it('shows word morphology (kök/sarf) when a word is clicked', async () => {
    const getWordInfo = vi.fn().mockResolvedValue({
      segments: [{ segment_position: 1, text_ar: 'سْمِ', pos: 'N', root: 'سمو', lemma: 'اسْم' }],
      gloss_en: null,
      transliteration: null
    })
    stubApi({ getWordInfo })
    render(<TafsirScreen selected={{ surah: 1, ayah: 1 }} onAyahChange={() => {}} />)

    fireEvent.click(await screen.findByText('بِسْمِ'))

    expect(getWordInfo).toHaveBeenCalledWith(1, 1, 1)
    expect(await screen.findByText('اسْم')).toBeInTheDocument()
    expect(screen.getByText('سمو')).toBeInTheDocument()
  })

  it('moves to the next ayah within the same surah', async () => {
    const onAyahChange = vi.fn()
    render(<TafsirScreen selected={{ surah: 1, ayah: 1 }} onAyahChange={onAyahChange} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Sonraki ayet ▶' }))
    expect(onAyahChange).toHaveBeenCalledWith(1, 2)
  })

  it('moves to the first ayah of the next surah at the end of a surah', async () => {
    const onAyahChange = vi.fn()
    render(<TafsirScreen selected={{ surah: 1, ayah: 2 }} onAyahChange={onAyahChange} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Sonraki ayet ▶' }))
    expect(onAyahChange).toHaveBeenCalledWith(2, 1)
  })

  it('disables "next ayah" at the very last ayah of the last surah', async () => {
    render(<TafsirScreen selected={{ surah: 2, ayah: 1 }} onAyahChange={() => {}} />)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Sonraki ayet ▶' })).toBeDisabled())
  })

  it('moves to the previous ayah, wrapping back into the previous surah', async () => {
    const onAyahChange = vi.fn()
    render(<TafsirScreen selected={{ surah: 2, ayah: 1 }} onAyahChange={onAyahChange} />)
    fireEvent.click(await screen.findByRole('button', { name: '◀ Önceki ayet' }))
    expect(onAyahChange).toHaveBeenCalledWith(1, 2)
  })

  it('disables "previous ayah" at 1:1', async () => {
    render(<TafsirScreen selected={{ surah: 1, ayah: 1 }} onAyahChange={() => {}} />)
    await waitFor(() => expect(screen.getByRole('button', { name: '◀ Önceki ayet' })).toBeDisabled())
  })

  it('toggles an in-screen dictionary search (with Arabic virtual keyboard) on and off', async () => {
    render(<TafsirScreen selected={{ surah: 1, ayah: 1 }} onAyahChange={() => {}} />)
    expect(screen.queryByPlaceholderText('Bilmediğiniz bir Arapça kelime yazın…')).not.toBeInTheDocument()

    fireEvent.click(await screen.findByRole('button', { name: 'Sözlükte Ara' }))
    expect(screen.getByPlaceholderText('Bilmediğiniz bir Arapça kelime yazın…')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Sözlüğü Gizle' }))
    expect(screen.queryByPlaceholderText('Bilmediğiniz bir Arapça kelime yazın…')).not.toBeInTheDocument()
  })

  it('renders the meal and tafsir comparison sections underneath', async () => {
    render(<TafsirScreen selected={{ surah: 1, ayah: 1 }} onAyahChange={() => {}} />)
    expect(await screen.findByRole('button', { name: /Kaynakları Seç/ })).toBeInTheDocument()
  })

  it('switches to Sûre Boyu (Tek Tefsir) mode, reads the whole surah from one tafsir, and jumps back to multi-tafsir compare', async () => {
    const getTafsirsForSurah = vi.fn().mockImplementation((_surah: number, sourceId: string) =>
      Promise.resolve(
        sourceId === 'tr-tefsir-elmalili-sade'
          ? [
              {
                source_id: 'tr-tefsir-elmalili-sade',
                title: 'Hak Dini Kur’an Dili (Sade)',
                author: 'Elmalılı Hamdi Yazır',
                language: 'tr',
                mezhep: null,
                origin_url: null,
                license: null,
                ayah_from: 1,
                ayah_to: 1,
                text: 'Birinci âyet Besmele açıklaması.'
              },
              {
                source_id: 'tr-tefsir-elmalili-sade',
                title: 'Hak Dini Kur’an Dili (Sade)',
                author: 'Elmalılı Hamdi Yazır',
                language: 'tr',
                mezhep: null,
                origin_url: null,
                license: null,
                ayah_from: 2,
                ayah_to: 2,
                text: 'İkinci âyet Rahman ve Rahîm açıklaması.'
              }
            ]
          : [
              {
                source_id: 'tr-tefsir-taberi',
                title: 'Taberî Tefsiri',
                author: 'İmam Taberî',
                language: 'tr',
                mezhep: null,
                origin_url: null,
                license: null,
                ayah_from: 1,
                ayah_to: 2,
                text: 'Taberî Fâtiha 1-2 toplu açıklaması.'
              }
            ]
      )
    )
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tr-tefsir-elmalili-sade', title: 'Hak Dini Kur’an Dili (Sade)', author: 'Elmalılı Hamdi Yazır', language: 'tr', mezhep: null },
        { id: 'tr-tefsir-taberi', title: 'Taberî Tefsiri', author: 'İmam Taberî', language: 'tr', mezhep: null }
      ]),
      getTafsirsForSurah
    })
    const onAyahChange = vi.fn()
    render(<TafsirScreen selected={{ surah: 1, ayah: 1 }} onAyahChange={onAyahChange} />)

    fireEvent.click(screen.getByRole('tab', { name: 'Sûre Boyu (Tek Tefsir)' }))

    // Default Kitap Sayfası mode shows Page 1 first and turns directly to Page 2
    expect(await screen.findByText('Birinci âyet Besmele açıklaması.')).toBeInTheDocument()
    expect(getTafsirsForSurah).toHaveBeenCalledWith(1, 'tr-tefsir-elmalili-sade')
    fireEvent.click(screen.getByRole('button', { name: 'Sonraki sûre tefsir sayfası' }))
    expect(await screen.findByText('İkinci âyet Rahman ve Rahîm açıklaması.')).toBeInTheDocument()

    // Switching to Akıcı Liste displays both ayahs continuously
    fireEvent.click(screen.getByRole('button', { name: 'Akıcı Liste' }))
    expect(screen.getByText('Birinci âyet Besmele açıklaması.')).toBeInTheDocument()
    expect(screen.getByText('İkinci âyet Rahman ve Rahîm açıklaması.')).toBeInTheDocument()

    // Switch back to Kitap Sayfası and pick another single tafsir
    fireEvent.click(screen.getByRole('button', { name: 'Kitap Sayfası' }))
    fireEvent.change(screen.getByLabelText('Sûre boyu okunacak tefsiri seç'), {
      target: { value: 'tr-tefsir-taberi' }
    })
    expect(await screen.findByText('Taberî Fâtiha 1-2 toplu açıklaması.')).toBeInTheDocument()

    // Jump back to multi-tafsir comparison for ayah 1
    fireEvent.click(screen.getByRole('button', { name: /Çoklu Karşılaştır/ }))
    expect(onAyahChange).toHaveBeenCalledWith(1, 1)
    expect(await screen.findByRole('button', { name: /Kaynakları Seç/ })).toBeInTheDocument()

    // Return-to-paragraph banner appears and restores Sûre Boyu mode on the exact tafsir
    fireEvent.click(await screen.findByRole('button', { name: /Kaldığım Paragrafa Dön/ }))
    expect(await screen.findByText('Taberî Fâtiha 1-2 toplu açıklaması.')).toBeInTheDocument()
  })

  it('shows an explicit missing-ayah notice instead of silently jumping when a partial tafsir omits an ayah', async () => {
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'ar-wahidi', title: 'el-Vecîz (Vâhidî)', author: 'Vâhidî', language: 'ar', mezhep: null }
      ]),
      getTafsirsForSurahPage: vi.fn().mockResolvedValue({
        entries: [
          {
            source_id: 'ar-wahidi',
            title: 'el-Vecîz (Vâhidî)',
            author: 'Vâhidî',
            language: 'ar',
            mezhep: null,
            origin_url: null,
            license: null,
            ayah_from: 1,
            ayah_to: 1,
            text: 'Sadece 1. ayet aciklamasi.'
          }
        ],
        totalCount: 1,
        hasMore: false,
        ayahRanges: [{ ayah_from: 1, ayah_to: 1 }]
      })
    })

    render(<TafsirScreen selected={{ surah: 1, ayah: 1 }} onAyahChange={() => {}} />)
    fireEvent.click(screen.getByRole('tab', { name: 'Sûre Boyu (Tek Tefsir)' }))
    expect(await screen.findByText('Sadece 1. ayet aciklamasi.')).toBeInTheDocument()

    // Jump to ayah 2 which is NOT covered by this partial tafsir
    fireEvent.change(screen.getByLabelText('Sûre içi âyete git'), { target: { value: '2' } })
    expect(
      await screen.findByText(/2\. âyetin bağımsız açıklaması bulunamadı/)
    ).toBeInTheDocument()
  })

  it('displays real per-ayah source coverage counts and resolves multi-hop & cyclic bak: chains safely', async () => {
    stubApi({
      getAyahTafsirCounts: vi.fn().mockResolvedValue({ total: 37, trCount: 17, arCount: 20 })
    })
    render(<TafsirScreen selected={{ surah: 1, ayah: 1 }} onAyahChange={() => {}} />)
    expect(await screen.findByText('Bu âyette 37 tefsir mevcut')).toBeInTheDocument()
    expect(screen.getByText('17 Türkçe / 20 Arapça')).toBeInTheDocument()

    // Multi-hop chain: 97 -> 98 -> 99
    const chainMap: Record<number, string> = {
      98: '98 Âyetin tefsiri için bak:99',
      99: '99 Gerçek Râzî tefsir metni burada.'
    }
    const multi = await resolveTafsirBakChain(97, 98, async (ayah) =>
      chainMap[ayah]
        ? {
            source_id: 'tr-tefsir-fahreddin-razi',
            title: 'Râzî',
            author: null,
            language: 'tr',
            mezhep: null,
            origin_url: null,
            license: null,
            ayah_from: ayah,
            ayah_to: ayah,
            text: chainMap[ayah]
          }
        : null
    )
    expect(multi.status).toBe('resolved')
    expect(multi.chain).toEqual([97, 98, 99])
    expect(multi.targetEntry?.text).toContain('Gerçek Râzî tefsir metni')

    // Self-loop cycle guard: 17 -> 17
    const cyclic = await resolveTafsirBakChain(17, 17, async () => null)
    expect(cyclic.status).toBe('cycle')
    expect(cyclic.chain).toEqual([17, 17])

    // Max-depth guard is distinct from cycle (e.g. 1 -> 2 -> 3 -> 4 with maxHops=2)
    const deepChain = await resolveTafsirBakChain(
      1,
      2,
      async (ayah) => ({
        source_id: 'tr-tefsir-fahreddin-razi',
        title: 'Râzî',
        author: null,
        language: 'tr',
        mezhep: null,
        origin_url: null,
        license: null,
        ayah_from: ayah,
        ayah_to: ayah,
        text: `${ayah} Âyetin tefsiri için bak:${ayah + 1}`
      }),
      2
    )
    expect(deepChain.status).toBe('max_depth')
    expect(deepChain.chain).toEqual([1, 2, 3])
  })

  it('uses a focused SQL offset window when jumping deep into a long surah and handles search-open jump + rapid source switch', async () => {
    const longSurahs = [
      { number: 2, name_ar: 'البقرة', name_tr: 'Bakara', ayah_count: 286, revelation_place: 'Medeni' }
    ]
    const allRanges = Array.from({ length: 286 }, (_, i) => ({ ayah_from: i + 1, ayah_to: i + 1 }))
    const makeEntry = (sourceId: string, ayah: number) => ({
      source_id: sourceId,
      title: sourceId === 'tr-tefsir-taberi' ? 'Taberî' : 'Kurtubî',
      author: null,
      language: 'tr',
      mezhep: null,
      origin_url: null,
      license: null,
      ayah_from: ayah,
      ayah_to: ayah,
      text: `${sourceId} Bakara ${ayah}. ayet tefsiri`
    })

    const getTafsirsForSurahPage = vi.fn().mockImplementation(
      (_surah: number, sourceId: string, opts?: { limit?: number; offset?: number; search?: string }) => {
        const limit = opts?.limit ?? 25
        const offset = opts?.offset ?? 0
        if (opts?.search) {
          return Promise.resolve({
            entries: [makeEntry(sourceId, 3)],
            totalCount: 1,
            hasMore: false,
            ayahRanges: allRanges
          })
        }
        const entries = Array.from({ length: Math.min(limit, 286 - offset) }, (_, i) =>
          makeEntry(sourceId, offset + i + 1)
        )
        return Promise.resolve({
          entries,
          totalCount: 286,
          hasMore: offset + entries.length < 286,
          ayahRanges: allRanges
        })
      }
    )

    stubApi({
      listSurahs: vi.fn().mockResolvedValue(longSurahs),
      getAyahs: vi.fn().mockResolvedValue([]),
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tr-tefsir-taberi', title: 'Taberî', author: null, language: 'tr', mezhep: null },
        { id: 'tr-tefsir-kurtubi', title: 'Kurtubî', author: null, language: 'tr', mezhep: null }
      ]),
      getTafsirsForSurahPage
    })

    render(<TafsirScreen selected={{ surah: 2, ayah: 1 }} onAyahChange={() => {}} />)
    fireEvent.click(screen.getByRole('tab', { name: 'Sûre Boyu (Tek Tefsir)' }))
    expect(await screen.findByText('tr-tefsir-taberi Bakara 1. ayet tefsiri')).toBeInTheDocument()

    // Jump deep to ayah 255 while a search query is active -> must fetch ONLY focused offset window (offset 252, limit 25)
    fireEvent.change(screen.getByLabelText('Sûre tefsirinde ara'), { target: { value: 'ibrahim' } })
    fireEvent.change(screen.getByLabelText('Sûre içi âyete git'), { target: { value: '255' } })

    expect(await screen.findByText('tr-tefsir-taberi Bakara 255. ayet tefsiri')).toBeInTheDocument()
    expect(getTafsirsForSurahPage).toHaveBeenCalledWith(
      2,
      'tr-tefsir-taberi',
      expect.objectContaining({ limit: 25, offset: 252, search: '' })
    )
    // In Akıcı Liste mode, the previous-window loader is rendered directly above the list
    fireEvent.click(screen.getByRole('button', { name: 'Akıcı Liste' }))
    expect(screen.getByRole('button', { name: /Önceki Bölümleri Yükle/ })).toBeInTheDocument()

    // Rapid source switch keeps pagination button unlocked
    fireEvent.change(screen.getByLabelText('Sûre boyu okunacak tefsiri seç'), {
      target: { value: 'tr-tefsir-kurtubi' }
    })
    expect(await screen.findByText('tr-tefsir-kurtubi Bakara 1. ayet tefsiri')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Devamını Yükle/ })).not.toBeDisabled()
    // Reset persisted layout preference to default book mode
    fireEvent.click(screen.getByRole('button', { name: 'Kitap Sayfası' }))
  })

  it('clearly separates selected vs matched tafsir sources when some selected sources lack a record for the ayah', async () => {
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tr-tefsir-taberi', title: 'Taberî', author: null, language: 'tr', mezhep: null },
        { id: 'ar-wahidi', title: 'Vâhidî', author: null, language: 'ar', mezhep: null }
      ]),
      getSetting: vi.fn().mockImplementation((key: string) =>
        key === 'tefsir:selected-sources'
          ? Promise.resolve(JSON.stringify(['tr-tefsir-taberi', 'ar-wahidi']))
          : Promise.resolve(null)
      ),
      getAyahTafsirCounts: vi.fn().mockResolvedValue({ total: 1, trCount: 1, arCount: 0 }),
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        {
          source_id: 'tr-tefsir-taberi',
          title: 'Taberî',
          author: null,
          language: 'tr',
          mezhep: null,
          origin_url: null,
          license: null,
          ayah_from: 1,
          ayah_to: 1,
          text: 'Taberî açıklaması'
        }
      ])
    })

    render(<TafsirScreen selected={{ surah: 1, ayah: 1 }} onAyahChange={() => {}} />)
    expect(await screen.findByText(/2 seçili \(1 eşleşti · 1 kaynakta kayıt yok\)/)).toBeInTheDocument()
  })
})
