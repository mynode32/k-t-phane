// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QuranReader } from '../../src/renderer/src/components/QuranReader'

beforeEach(() => {
  vi.stubGlobal('api', {
    listSurahs: vi.fn().mockResolvedValue([
      { number: 1, name_ar: 'الفاتحة', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' },
      { number: 2, name_ar: 'البقرة', name_tr: 'Bakara', ayah_count: 1, revelation_place: 'Medeni' }
    ]),
    getAyahs: vi.fn().mockResolvedValue([
      { surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ', text_simple: 'بسم الله' },
      { surah: 1, ayah: 2, text_uthmani: 'الرَّحْمَٰنِ', text_simple: 'الرحمن' }
    ]),
    getReadingProgress: vi.fn().mockResolvedValue(null),
    setReadingProgress: vi.fn().mockResolvedValue(undefined),
    searchAyahs: vi.fn().mockResolvedValue([]),
    listQuranNavigation: vi.fn().mockResolvedValue({ pages: [], juzs: [], hizbs: [] }),
    getWordInfo: vi.fn().mockResolvedValue({ segments: [], gloss_en: null, transliteration: null, meaning_tr: null }),
    listAllAsbabAlNuzul: vi.fn().mockResolvedValue([]),
    listAllAyahHadithLinks: vi.fn().mockResolvedValue([]),
    getHatimTracker: vi.fn().mockResolvedValue(
      Array.from({ length: 30 }, (_, i) => ({ juz_number: i + 1, is_completed: i < 2, completed_at: null }))
    ),
    setHatimJuz: vi.fn().mockResolvedValue(undefined)
  })
})

describe('QuranReader', () => {
  it('loads surah 1 by default and lists its ayahs, split into clickable words', async () => {
    render(<QuranReader selected={null} onAyahSelect={() => {}} />)
    expect(await screen.findByText('بِسْمِ')).toBeInTheDocument()
    expect(screen.getByText('اللَّهِ')).toBeInTheDocument()
    expect(screen.getByText('الرَّحْمَٰنِ')).toBeInTheDocument()
  })

  it('shows the hatim (juz) tracker and marks a juz as read from the reader', async () => {
    render(<QuranReader selected={null} onAyahSelect={() => {}} />)
    await screen.findByText('بِسْمِ')

    expect(await screen.findByText('(2/30 cüz)')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '3. cüz okunmadı' }))
    expect(window.api.setHatimJuz).toHaveBeenCalledWith(3, true)
  })

  it('calls onAyahSelect when a word in an ayah is clicked', async () => {
    const onAyahSelect = vi.fn()
    render(<QuranReader selected={null} onAyahSelect={onAyahSelect} />)
    fireEvent.click(await screen.findByText('بِسْمِ'))
    expect(onAyahSelect).toHaveBeenCalledWith(1, 1)
  })

  it('shows word morphology when a word is clicked', async () => {
    const getWordInfo = vi.fn().mockResolvedValue({
      segments: [{ segment_position: 1, text_ar: 'سْمِ', pos: 'N', root: 'سمو', lemma: 'اسْم' }],
      gloss_en: 'In (the) name',
      transliteration: 'bismi',
      meaning_tr: null
    })
    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([
        { number: 1, name_ar: 'الفاتحة', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' }
      ]),
      getAyahs: vi
        .fn()
        .mockResolvedValue([{ surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ', text_simple: 'بسم الله' }]),
      getReadingProgress: vi.fn().mockResolvedValue(null),
      setReadingProgress: vi.fn().mockResolvedValue(undefined),
      searchAyahs: vi.fn().mockResolvedValue([]),
      getWordInfo
    })
    render(<QuranReader selected={null} onAyahSelect={() => {}} />)

    fireEvent.click(await screen.findByText('بِسْمِ'))

    expect(getWordInfo).toHaveBeenCalledWith(1, 1, 1)
    expect(await screen.findByText('اسْم')).toBeInTheDocument()
    expect(screen.getByText('سمو')).toBeInTheDocument()
  })

  it('shows the real Açık Kuran dictionary meaning once the word loads', async () => {
    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([
        { number: 1, name_ar: 'الفاتحة', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' }
      ]),
      getAyahs: vi
        .fn()
        .mockResolvedValue([{ surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ', text_simple: 'بسم الله' }]),
      getReadingProgress: vi.fn().mockResolvedValue(null),
      setReadingProgress: vi.fn().mockResolvedValue(undefined),
      searchAyahs: vi.fn().mockResolvedValue([]),
      getWordInfo: vi.fn().mockResolvedValue({
        segments: [{ segment_position: 1, text_ar: 'سْمِ', pos: 'N', root: 'سمو', lemma: 'اسْم' }],
        gloss_en: null,
        transliteration: null,
        meaning_tr: 'adıyla'
      })
    })
    render(<QuranReader selected={null} onAyahSelect={() => {}} />)

    fireEvent.click(await screen.findByText('بِسْمِ'))

    expect(await screen.findByText('adıyla', { exact: false })).toBeInTheDocument()
    expect(screen.getByText(/Açık Kuran/)).toBeInTheDocument()
  })

  it('shows a fallback notice when no dictionary meaning is available for the word', async () => {
    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([
        { number: 1, name_ar: 'الفاتحة', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' }
      ]),
      getAyahs: vi
        .fn()
        .mockResolvedValue([{ surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ', text_simple: 'بسم الله' }]),
      getReadingProgress: vi.fn().mockResolvedValue(null),
      setReadingProgress: vi.fn().mockResolvedValue(undefined),
      searchAyahs: vi.fn().mockResolvedValue([]),
      getWordInfo: vi.fn().mockResolvedValue({
        segments: [{ segment_position: 1, text_ar: 'سْمِ', pos: 'N', root: 'سمو', lemma: 'اسْم' }],
        gloss_en: null,
        transliteration: null,
        meaning_tr: null
      })
    })
    render(<QuranReader selected={null} onAyahSelect={() => {}} />)

    fireEvent.click(await screen.findByText('بِسْمِ'))

    expect(await screen.findByText(/Türkçe anlam bulunamadı/)).toBeInTheDocument()
  })

  it('calls onSearchRoot when the root badge is clicked in the word panel', async () => {
    const getWordInfo = vi.fn().mockResolvedValue({
      segments: [{ segment_position: 1, text_ar: 'سْمِ', pos: 'N', root: 'سمو', lemma: 'اسْم' }],
      gloss_en: null,
      transliteration: null
    })
    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([
        { number: 1, name_ar: 'الفاتحة', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' }
      ]),
      getAyahs: vi
        .fn()
        .mockResolvedValue([{ surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ', text_simple: 'بسم الله' }]),
      getReadingProgress: vi.fn().mockResolvedValue(null),
      setReadingProgress: vi.fn().mockResolvedValue(undefined),
      searchAyahs: vi.fn().mockResolvedValue([]),
      getWordInfo
    })
    const onSearchRoot = vi.fn()
    render(<QuranReader selected={null} onAyahSelect={() => {}} onSearchRoot={onSearchRoot} />)

    fireEvent.click(await screen.findByText('بِسْمِ'))
    fireEvent.click(await screen.findByText('سمو'))

    expect(onSearchRoot).toHaveBeenCalledWith('سمو')
  })

  it('disables "previous surah" on surah 1 and "next surah" on the last surah', async () => {
    render(<QuranReader selected={null} onAyahSelect={() => {}} />)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Önceki sure' })).toBeDisabled())
    fireEvent.click(screen.getByRole('button', { name: 'Sonraki sure' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Sonraki sure' })).toBeDisabled())
  })

  it('enables "previous surah" once past the first surah', async () => {
    render(<QuranReader selected={null} onAyahSelect={() => {}} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Sonraki sure' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Önceki sure' })).not.toBeDisabled())
  })

  it('restores the saved ayah selection on launch, not just the saved surah', async () => {
    const onAyahSelect = vi.fn()
    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([
        { number: 1, name_ar: 'الفاتحة', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' }
      ]),
      getAyahs: vi.fn().mockResolvedValue([
        { surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ', text_simple: 'بسم الله' },
        { surah: 1, ayah: 2, text_uthmani: 'الرَّحْمَٰنِ', text_simple: 'الرحمن' }
      ]),
      getReadingProgress: vi.fn().mockResolvedValue({ surah: 1, ayah: 2 }),
      setReadingProgress: vi.fn().mockResolvedValue(undefined)
    })
    render(<QuranReader selected={null} onAyahSelect={onAyahSelect} />)
    await waitFor(() => expect(onAyahSelect).toHaveBeenCalledWith(1, 2))
  })

  it('searches ayahs and jumps to the picked result', async () => {
    const onAyahSelect = vi.fn()
    const searchAyahs = vi.fn().mockResolvedValue([{ surah: 2, ayah: 1, text_uthmani: 'الٓمٓ' }])
    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([
        { number: 1, name_ar: 'الفاتحة', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' },
        { number: 2, name_ar: 'البقرة', name_tr: 'Bakara', ayah_count: 1, revelation_place: 'Medeni' }
      ]),
      getAyahs: vi.fn().mockResolvedValue([]),
      getReadingProgress: vi.fn().mockResolvedValue(null),
      setReadingProgress: vi.fn().mockResolvedValue(undefined),
      searchAyahs
    })
    render(<QuranReader selected={null} onAyahSelect={onAyahSelect} />)

    fireEvent.change(await screen.findByPlaceholderText('Kur\'an\'da ara…'), { target: { value: 'الم' } })
    expect(await screen.findByText('الٓمٓ')).toBeInTheDocument()
    expect(searchAyahs).toHaveBeenCalledWith('الم')

    fireEvent.click(screen.getByText('الٓمٓ'))
    expect(onAyahSelect).toHaveBeenCalledWith(2, 1)
  })

  it('switches to Esbab-i Nuzul browser tab and loads entries', async () => {
    const listAllAsbabAlNuzul = vi.fn().mockResolvedValue([
      {
        id: 1,
        surah: 1,
        ayah_from: 1,
        ayah_to: 1,
        source: 'Vâhidî, Esbâb-ı Nüzûl',
        text_ar: 'سبب النزول',
        text_tr: 'Fâtiha iniş sebebi açıklaması'
      }
    ])
    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([
        { number: 1, name_ar: 'الفاتحة', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' }
      ]),
      getAyahs: vi.fn().mockResolvedValue([]),
      getReadingProgress: vi.fn().mockResolvedValue(null),
      setReadingProgress: vi.fn().mockResolvedValue(undefined),
      listAllAsbabAlNuzul
    })

    render(<QuranReader selected={null} onAyahSelect={() => {}} />)
    fireEvent.click(screen.getByRole('tab', { name: /Esbâb-ı Nüzûl/i }))

    expect(await screen.findByText('Fâtiha iniş sebebi açıklaması')).toBeInTheDocument()
    expect(listAllAsbabAlNuzul).toHaveBeenCalled()
  })

  it('switches to Ayah-Hadith cross matrix tab and loads links', async () => {
    const listAllAyahHadithLinks = vi.fn().mockResolvedValue([
      {
        id: 1,
        surah: 1,
        ayah: 1,
        surah_name_tr: 'Fâtiha',
        ayah_text_uthmani: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
        book_id: 'bukhari',
        book_title: 'Sahîh-i Buhârî',
        hadith_number: 1,
        relationship_type: 'tefsir',
        note_tr: 'Besmele rivayeti',
        hadith_text_ar: 'حديث',
        hadith_text_tr: 'Hadis açıklaması'
      }
    ])
    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([
        { number: 1, name_ar: 'الفاتحة', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' }
      ]),
      getAyahs: vi.fn().mockResolvedValue([]),
      getReadingProgress: vi.fn().mockResolvedValue(null),
      setReadingProgress: vi.fn().mockResolvedValue(undefined),
      listAllAyahHadithLinks
    })

    render(<QuranReader selected={null} onAyahSelect={() => {}} />)
    fireEvent.click(screen.getByRole('tab', { name: /Âyet–Hadis/i }))

    expect(await screen.findByText('Besmele rivayeti')).toBeInTheDocument()
    expect(listAllAyahHadithLinks).toHaveBeenCalled()
  })

  it('opens the unified Derinleş study panel with all 5 tabs from an ayah', async () => {
    render(<QuranReader selected={null} onAyahSelect={() => {}} />)
    await screen.findByText('بِسْمِ')

    const deepenButtons = screen.getAllByRole('button', { name: 'Derinleş' })
    fireEvent.click(deepenButtons[0])

    expect(await screen.findByRole('complementary', { name: "Kur'an Çalışma Paneli" })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Tefsir' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Meal' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Hadis' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'İniş Sebebi' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Kelime & Not' })).toBeInTheDocument()
  })
})
