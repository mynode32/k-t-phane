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
    getWordInfo: vi.fn().mockResolvedValue({ segments: [], gloss_en: null, transliteration: null }),
    listAiModels: vi.fn().mockResolvedValue([]),
    translateArabicWord: vi.fn()
  })
})

describe('QuranReader', () => {
  it('loads surah 1 by default and lists its ayahs, split into clickable words', async () => {
    render(<QuranReader selected={null} onAyahSelect={() => {}} />)
    expect(await screen.findByText('بِسْمِ')).toBeInTheDocument()
    expect(screen.getByText('اللَّهِ')).toBeInTheDocument()
    expect(screen.getByText('الرَّحْمَٰنِ')).toBeInTheDocument()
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
      transliteration: 'bismi'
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
      getWordInfo,
      listAiModels: vi.fn().mockResolvedValue([]),
      translateArabicWord: vi.fn()
    })
    render(<QuranReader selected={null} onAyahSelect={() => {}} />)

    fireEvent.click(await screen.findByText('بِسْمِ'))

    expect(getWordInfo).toHaveBeenCalledWith(1, 1, 1)
    expect(await screen.findByText('اسْم')).toBeInTheDocument()
    expect(screen.getByText('سمو')).toBeInTheDocument()
  })

  it('auto-translates the clicked word to Turkish via the local AI once its morphology loads', async () => {
    const translateArabicWord = vi.fn().mockResolvedValue('esirgeyen')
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
        transliteration: null
      }),
      listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
      translateArabicWord
    })
    render(<QuranReader selected={null} onAyahSelect={() => {}} />)

    fireEvent.click(await screen.findByText('بِسْمِ'))

    expect(await screen.findByText('esirgeyen', { exact: false })).toBeInTheDocument()
    expect(translateArabicWord).toHaveBeenCalledWith('qwen3:14b', 'سْمِ', 'بِسْمِ اللَّهِ')
    // the AI-guess disclaimer must always accompany a shown translation
    expect(screen.getByText(/doğrulamadan güvenmeyin/)).toBeInTheDocument()
  })

  it('shows a graceful error when translating fails (e.g. Ollama not running)', async () => {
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
        transliteration: null
      }),
      listAiModels: vi.fn().mockRejectedValue(new Error('fetch failed')),
      translateArabicWord: vi.fn()
    })
    render(<QuranReader selected={null} onAyahSelect={() => {}} />)

    fireEvent.click(await screen.findByText('بِسْمِ'))

    expect(await screen.findByText(/Hata:/)).toBeInTheDocument()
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
      getWordInfo,
      listAiModels: vi.fn().mockResolvedValue([]),
      translateArabicWord: vi.fn()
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
})
