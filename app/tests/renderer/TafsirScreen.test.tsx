// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { TafsirScreen } from '../../src/renderer/src/components/TafsirScreen'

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

    fireEvent.click(await screen.findByRole('button', { name: 'Sözlükte Ara (Arapça Klavye)' }))
    expect(screen.getByPlaceholderText('Bilmediğiniz bir Arapça kelime yazın…')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Sözlüğü Gizle' }))
    expect(screen.queryByPlaceholderText('Bilmediğiniz bir Arapça kelime yazın…')).not.toBeInTheDocument()
  })

  it('renders the meal and tafsir comparison sections underneath', async () => {
    render(<TafsirScreen selected={{ surah: 1, ayah: 1 }} onAyahChange={() => {}} />)
    expect(await screen.findByRole('button', { name: /Meal Seç/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Tefsir Seç/ })).toBeInTheDocument()
  })
})
