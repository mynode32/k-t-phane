// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/renderer/src/App'

const SAMPLE_DATA_DIR = String.raw`C:\Users\test\AppData\Roaming\kutuphanem\data`

beforeEach(() => {
  vi.stubGlobal('api', {
    listSurahs: vi.fn().mockResolvedValue([]),
    getAyahs: vi.fn().mockResolvedValue([]),
    getReadingProgress: vi.fn().mockResolvedValue(null),
    setReadingProgress: vi.fn().mockResolvedValue(undefined),
    isLibraryEmpty: vi.fn().mockResolvedValue(false),
    getDataDir: vi.fn().mockResolvedValue('C:\\data'),
    getSetting: vi.fn().mockResolvedValue(null),
    setSetting: vi.fn().mockResolvedValue(undefined),
    listAiModels: vi.fn().mockResolvedValue([]),
    listChatHistory: vi.fn().mockResolvedValue([])
  })
})

describe('App', () => {
  afterEach(() => {
    delete document.documentElement.dataset.theme
  })

  it('defaults to the light theme and applies a persisted theme choice on launch', async () => {
    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([]),
      getAyahs: vi.fn().mockResolvedValue([]),
      getReadingProgress: vi.fn().mockResolvedValue(null),
      setReadingProgress: vi.fn().mockResolvedValue(undefined),
      isLibraryEmpty: vi.fn().mockResolvedValue(false),
      getDataDir: vi.fn().mockResolvedValue('C:\\data'),
      getSetting: vi.fn().mockResolvedValue('dark'),
      setSetting: vi.fn().mockResolvedValue(undefined),
      listAiModels: vi.fn().mockResolvedValue([]),
      listChatHistory: vi.fn().mockResolvedValue([])
    })
    render(<App />)
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('dark'))
    fireEvent.click(screen.getByRole('button', { name: 'Aa' }))
    expect(await screen.findByRole('button', { name: /Karanlık Tema/i, pressed: true })).toBeInTheDocument()
  })

  it('switches and persists the theme when a theme button is clicked', async () => {
    const setSetting = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([]),
      getAyahs: vi.fn().mockResolvedValue([]),
      getReadingProgress: vi.fn().mockResolvedValue(null),
      setReadingProgress: vi.fn().mockResolvedValue(undefined),
      isLibraryEmpty: vi.fn().mockResolvedValue(false),
      getDataDir: vi.fn().mockResolvedValue('C:\\data'),
      getSetting: vi.fn().mockResolvedValue(null),
      setSetting,
      listAiModels: vi.fn().mockResolvedValue([]),
      listChatHistory: vi.fn().mockResolvedValue([])
    })
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Aa' }))
    fireEvent.click(await screen.findByRole('button', { name: /Saman Kağıdı/i }))

    expect(setSetting).toHaveBeenCalledWith('theme', 'sepia')
    expect(document.documentElement.dataset.theme).toBe('sepia')
    expect(document.documentElement.dataset.palette).toBe('sepia')

    fireEvent.click(screen.getByRole('button', { name: /Gün Batımı/i }))
    expect(setSetting).toHaveBeenCalledWith('theme', 'sunset')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.documentElement.dataset.palette).toBe('sunset')
  })

  it('shows the app title', () => {
    render(<App />)
    expect(screen.getAllByText('Kütüphanem').length).toBeGreaterThan(0)
  })

  it('toggles focus mode and persists the choice', async () => {
    const setSetting = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([]),
      getAyahs: vi.fn().mockResolvedValue([]),
      getReadingProgress: vi.fn().mockResolvedValue(null),
      setReadingProgress: vi.fn().mockResolvedValue(undefined),
      isLibraryEmpty: vi.fn().mockResolvedValue(false),
      getDataDir: vi.fn().mockResolvedValue('C:\\data'),
      getSetting: vi.fn().mockResolvedValue(null),
      setSetting,
      listAiModels: vi.fn().mockResolvedValue([]),
      listChatHistory: vi.fn().mockResolvedValue([])
    })
    render(<App />)

    fireEvent.click(await screen.findByTitle('Tema ve yazı boyutu'))
    const toggleBtn = await screen.findByRole('button', { name: /Odak/ })
    fireEvent.click(toggleBtn)

    expect(setSetting).toHaveBeenCalledWith('reading_distraction_free', 'true')
    expect(await screen.findByRole('button', { name: /Odak Açık/ })).toBeInTheDocument()
  })

  it('shows the empty-library notice with the real data directory when the library has no data', async () => {
    vi.stubGlobal('api', {
      isLibraryEmpty: vi.fn().mockResolvedValue(true),
      getDataDir: vi.fn().mockResolvedValue(SAMPLE_DATA_DIR),
      getSetting: vi.fn().mockResolvedValue(null),
      setSetting: vi.fn().mockResolvedValue(undefined)
    })
    render(<App />)
    expect(await screen.findByText(/Kütüphane henüz içe aktarılmamış/)).toBeInTheDocument()
    expect(await screen.findByText(`KUTUPHANEM_DATA_DIR=${SAMPLE_DATA_DIR}`)).toBeInTheDocument()
  })

  it('shows the dedicated top-down Tefsir screen (not the split Kur\'an reading view) when that tab is picked', async () => {
    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([
        { number: 1, name_ar: 'الفاتحة', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' }
      ]),
      getAyahs: vi
        .fn()
        .mockResolvedValue([{ surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ', text_simple: 'بسم الله' }]),
      getReadingProgress: vi.fn().mockResolvedValue(null),
      setReadingProgress: vi.fn().mockResolvedValue(undefined),
      getWordInfo: vi.fn().mockResolvedValue({ segments: [], gloss_en: null, transliteration: null, meaning_tr: null }),
      listAiModels: vi.fn().mockResolvedValue([]),
      listTafsirSources: vi.fn().mockResolvedValue([]),
      listMealSources: vi.fn().mockResolvedValue([]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([]),
      getMealsForAyah: vi.fn().mockResolvedValue([]),
      isLibraryEmpty: vi.fn().mockResolvedValue(false),
      getDataDir: vi.fn().mockResolvedValue('C:\\data'),
      getSetting: vi.fn().mockResolvedValue(null),
      setSetting: vi.fn().mockResolvedValue(undefined),
      listChatHistory: vi.fn().mockResolvedValue([])
    })
    render(<App />)

    fireEvent.click(await screen.findByRole('button', { name: "Kur'an" }))
    fireEvent.click(await screen.findByRole('button', { name: 'Tefsir' }))

    expect(await screen.findByRole('button', { name: 'Sonraki ayet ▶' })).toBeInTheDocument()
    expect(screen.queryByPlaceholderText('Kur\'an\'da ara…')).not.toBeInTheDocument()
  })
})
