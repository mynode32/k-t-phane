// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TafsirCompare } from '../../src/renderer/src/components/TafsirCompare'

// Mirrors the real IPC round-trip: registers the onAiChatChunk callback,
// then delivers `reply` through it once aiChatStream is invoked.
function streamingChatMock(reply: string): { aiChatStream: ReturnType<typeof vi.fn>; onAiChatChunk: ReturnType<typeof vi.fn> } {
  let chunkCallback: ((delta: string) => void) | null = null
  const onAiChatChunk = vi.fn((cb: (delta: string) => void) => {
    chunkCallback = cb
    return vi.fn()
  })
  const aiChatStream = vi.fn().mockImplementation(async () => {
    chunkCallback?.(reply)
    return reply
  })
  return { aiChatStream, onAiChatChunk }
}

// A settings store good enough for these tests: getSetting/setSetting round-trip
// through an in-memory map, exactly like the real user.db-backed IPC does.
function settingsStore(initial: Record<string, string> = {}): {
  getSetting: ReturnType<typeof vi.fn>
  setSetting: ReturnType<typeof vi.fn>
} {
  const store = { ...initial }
  return {
    getSetting: vi.fn((key: string) => Promise.resolve(store[key] ?? null)),
    setSetting: vi.fn((key: string, value: string) => {
      store[key] = value
      return Promise.resolve()
    })
  }
}

function stubApi(overrides: Record<string, unknown>): void {
  vi.stubGlobal('api', {
    listTafsirSources: vi.fn().mockResolvedValue([]),
    listMealSources: vi.fn().mockResolvedValue([]),
    getTafsirsForAyah: vi.fn().mockResolvedValue([]),
    getTafsirHeadingsForAyah: vi.fn().mockResolvedValue([]),
    getMealsForAyah: vi.fn().mockResolvedValue([]),
    ...settingsStore(),
    ...overrides
  })
}

describe('TafsirCompare', () => {
  it('prompts to pick an ayah when nothing is selected', () => {
    stubApi({})
    render(<TafsirCompare selected={null} />)
    expect(screen.getByText('Karşılaştırmak için sol taraftan bir ayet seçin.')).toBeInTheDocument()
  })

  it('shows nothing and prompts to pick sources when no tafsir is selected yet', async () => {
    stubApi({
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî tefsiri metni', mezhep: 'Ehl-i Sünnet', language: 'ar' }
      ])
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    await waitFor(() =>
      expect(screen.getByText(/Henüz tefsir seçmedin/)).toBeInTheDocument()
    )
    expect(screen.queryByText('Taberî tefsiri metni')).not.toBeInTheDocument()
  })

  it('renders a tafsir once the reader picks it from the picker', async () => {
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', language: 'ar', mezhep: 'Ehl-i Sünnet' },
        { id: 'ibnkathir', title: "Tefsîru'l-Kur'âni'l-Azîm", author: 'İbn Kesîr', language: 'ar', mezhep: 'Ehl-i Sünnet' }
      ]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî tefsiri metni', mezhep: 'Ehl-i Sünnet', language: 'ar' },
        { source_id: 'ibnkathir', title: "Tefsîru'l-Kur'âni'l-Azîm", author: 'İbn Kesîr', text: 'İbn Kesîr tefsiri metni', mezhep: 'Ehl-i Sünnet', language: 'ar' }
      ])
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)

    fireEvent.click(await screen.findByRole('button', { name: /Kaynakları Seç/ }))
    fireEvent.click(await screen.findByText("Câmiu'l-Beyân"))

    const text = await screen.findByText('Taberî tefsiri metni')
    expect(text).toBeInTheDocument()
    expect(screen.queryByText('İbn Kesîr tefsiri metni')).not.toBeInTheDocument()
    // Regression guard: this pane is full-width on the dedicated Tefsir
    // screen now, so tafsir text must not be squeezed into a narrow
    // max-w-prose column with the rest of the width left blank.
    expect(text.className).not.toContain('max-w-prose')
  })

  it('reads one tafsir at a time in scroll-free book pages and changes page by button and keyboard', async () => {
    const firstPage = 'ilk sayfa cümlesi. '
    const secondPage = 'ikinci sayfa metni'
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tabari', title: 'Taberî', author: 'Taberî', language: 'ar', mezhep: null }
      ]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: 'Taberî', author: 'Taberî', text: `${firstPage.repeat(32)}\n\n${secondPage}`, mezhep: null, language: 'ar' }
      ]),
      ...settingsStore({ 'tefsir:selected-sources': JSON.stringify(['tabari']) })
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)

    expect(await screen.findByText(new RegExp(firstPage.trim()))).toBeInTheDocument()
    await waitFor(() => expect(screen.getByLabelText('Okunacak tefsiri seç')).toHaveValue('tabari'))
    const nextBtn = await screen.findByRole('button', { name: 'Sonraki tefsir sayfası' }, { timeout: 8000 })
    fireEvent.click(nextBtn)
    await waitFor(() => expect(screen.getByText(/Sayfa 2 \/ 2/)).toBeInTheDocument(), { timeout: 8000 })
    expect(await screen.findByText(secondPage, {}, { timeout: 8000 })).toBeInTheDocument()

    // Keyboard ArrowLeft returns smoothly to Page 1
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    await waitFor(() => expect(screen.getByText(/Sayfa 1 \/ 2/)).toBeInTheDocument())
  })

  it('persists the tafsir selection across ayahs via settings', async () => {
    const store = settingsStore()
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', language: 'ar', mezhep: 'Ehl-i Sünnet' }
      ]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî metni', mezhep: 'Ehl-i Sünnet', language: 'ar' }
      ]),
      ...store
    })
    const { rerender } = render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    fireEvent.click(await screen.findByRole('button', { name: /Kaynakları Seç/ }))
    fireEvent.click(await screen.findByText("Câmiu'l-Beyân"))
    await screen.findByText('Taberî metni')

    expect(store.setSetting).toHaveBeenCalledWith('tefsir:selected-sources', JSON.stringify(['tabari']))

    rerender(<TafsirCompare selected={{ surah: 1, ayah: 2 }} />)
    expect(await screen.findByText('Taberî metni')).toBeInTheDocument()
  })

  it('loads a previously saved tafsir selection on mount', async () => {
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', language: 'ar', mezhep: 'Ehl-i Sünnet' }
      ]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî metni', mezhep: 'Ehl-i Sünnet', language: 'ar' }
      ]),
      ...settingsStore({ 'tefsir:selected-sources': JSON.stringify(['tabari']) })
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    expect(await screen.findByText('Taberî metni')).toBeInTheDocument()
  })

  it('clears the tafsir selection via the reset button', async () => {
    const store = settingsStore({ 'tefsir:selected-sources': JSON.stringify(['tabari']) })
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', language: 'ar', mezhep: 'Ehl-i Sünnet' }
      ]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî metni', mezhep: 'Ehl-i Sünnet', language: 'ar' }
      ]),
      ...store
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    await screen.findByText('Taberî metni')

    fireEvent.click(await screen.findByRole('button', { name: /Kaynakları Seç/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Seçimi Temizle' }))

    expect(await screen.findByText(/Henüz tefsir seçmedin/)).toBeInTheDocument()
    expect(store.setSetting).toHaveBeenCalledWith('tefsir:selected-sources', JSON.stringify([]))
  })

  it('disables the reset button when nothing is selected', async () => {
    stubApi({})
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    fireEvent.click(await screen.findByRole('button', { name: /Kaynakları Seç/ }))
    expect(await screen.findByRole('button', { name: 'Seçimi Temizle' })).toBeDisabled()
  })

  it('shows imported meals only once the reader picks one from the meal picker', async () => {
    stubApi({
      listMealSources: vi.fn().mockResolvedValue([
        { id: 'elmalili-hamdi-yazir', title: 'Hak Dini Kur’an Dili - Meal', translator: 'Elmalılı Hamdi Yazır' },
        { id: 'diyanet', title: 'Kur’an-ı Kerim Meali', translator: 'Diyanet İşleri Başkanlığı' }
      ]),
      getMealsForAyah: vi.fn().mockResolvedValue([
        {
          source_id: 'elmalili-hamdi-yazir', title: 'Hak Dini Kur’an Dili - Meal', translator: 'Elmalılı Hamdi Yazır',
          origin_url: 'https://example.test/elmalili', license_note: 'Public domain (kaynak: Tanzil).',
          text: 'Elmalılı meal metni'
        },
        {
          source_id: 'diyanet', title: 'Kur’an-ı Kerim Meali', translator: 'Diyanet İşleri Başkanlığı',
          origin_url: 'https://example.test/diyanet', license_note: 'Kaynak deposunun lisansı doğrulanmalıdır.',
          text: 'Diyanet meal metni'
        }
      ])
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)

    fireEvent.click(await screen.findByRole('button', { name: /Kaynakları Seç/ }))
    fireEvent.click(screen.getByRole('tab', { name: /Mealler/ }))
    fireEvent.click(await screen.findByText('Elmalılı Hamdi Yazır'))

    expect(await screen.findByText('Elmalılı meal metni')).toBeInTheDocument()
    expect(screen.queryByText('Diyanet meal metni')).not.toBeInTheDocument()
    // the license note must be visible, not just linked away -- it's the
    // whole point of tracking it (see queries.ts's MealEntry doc)
    expect(screen.getByText(/Public domain/)).toBeInTheDocument()
  })

  it('builds an AI summarize prompt from the picked tafsirs only', async () => {
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', language: 'ar', mezhep: 'Ehl-i Sünnet' },
        { id: 'zamakhshari', title: 'el-Keşşâf', author: 'Zemahşerî', language: 'ar', mezhep: "Mu'tezile" }
      ]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî metni', mezhep: 'Ehl-i Sünnet', language: 'ar' },
        { source_id: 'zamakhshari', title: 'el-Keşşâf', author: 'Zemahşerî', text: 'Zemahşerî metni', mezhep: "Mu'tezile", language: 'ar' }
      ]),
      ...settingsStore({ 'tefsir:selected-sources': JSON.stringify(['tabari']) })
    })
    const onSummarize = vi.fn()
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} onSummarize={onSummarize} />)
    await screen.findByText('Taberî metni')

    fireEvent.click(screen.getByRole('button', { name: 'Yapay Zekâ ile Özetle' }))

    const prompt = onSummarize.mock.calls[0][0] as string
    expect(prompt).toContain('1:1')
    expect(prompt).toContain('Taberî metni')
    expect(prompt).not.toContain('Zemahşerî metni')
  })

  it('streams a Turkish AI translation of one tafsir, with a not-a-source disclaimer', async () => {
    const { aiChatStream, onAiChatChunk } = streamingChatMock('Taberî metninin Türkçe çevirisi.')
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', language: 'ar', mezhep: null }
      ]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî metni', mezhep: null, language: 'ar' }
      ]),
      listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
      aiChatStream,
      onAiChatChunk,
      ...settingsStore({ 'tefsir:selected-sources': JSON.stringify(['tabari']) })
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    await screen.findByText('Taberî metni')

    fireEvent.click(screen.getByRole('button', { name: 'Türkçeye Çevir (yapay zekâ)' }))

    expect(await screen.findByText('Taberî metninin Türkçe çevirisi.')).toBeInTheDocument()
    expect(screen.getByText(/doğrulamadan güvenmeyin/)).toBeInTheDocument()
    const sentMessages = aiChatStream.mock.calls[0][1] as { role: string; content: string }[]
    expect(sentMessages.find((m) => m.role === 'user')?.content).toBe('Taberî metni')
  })

  it('uses the configured Evren model for an explicit tafsir translation', async () => {
    const { aiChatStream, onAiChatChunk } = streamingChatMock('Evren çevirisi')
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([{ id: 'tabari', title: 'Taberî', author: 'Taberî', language: 'ar', mezhep: null }]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([{ source_id: 'tabari', title: 'Taberî', author: 'Taberî', text: 'Arapça metin', mezhep: null, language: 'ar' }]),
      listAiModels: vi.fn().mockRejectedValue(new Error('Ollama kapalı')),
      aiChatStream,
      onAiChatChunk,
      ...settingsStore({
        'tefsir:selected-sources': JSON.stringify(['tabari']),
        'ai:cloud-base-url': 'https://example.test/v1/chat/completions',
        'ai:cloud-api-key': 'key-from-settings',
        'ai:cloud-model': 'auto'
      })
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    await screen.findByText('Arapça metin')
    fireEvent.click(screen.getByRole('button', { name: /EVREN ile/ }))
    await screen.findByText('Evren çevirisi')
    expect(aiChatStream).toHaveBeenCalledWith(
      'auto',
      expect.any(Array),
      'cloud',
      { baseUrl: 'https://example.test/v1/chat/completions', apiKey: 'key-from-settings' }
    )
  })

  it('shows a graceful error when translation fails (e.g. Ollama not running)', async () => {
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', language: 'ar', mezhep: null }
      ]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî metni', mezhep: null, language: 'ar' }
      ]),
      listAiModels: vi.fn().mockRejectedValue(new Error('fetch failed')),
      aiChatStream: vi.fn(),
      onAiChatChunk: vi.fn(),
      ...settingsStore({ 'tefsir:selected-sources': JSON.stringify(['tabari']) })
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    await screen.findByText('Taberî metni')

    fireEvent.click(screen.getByRole('button', { name: 'Türkçeye Çevir (yapay zekâ)' }))

    expect(await screen.findByText(/Hata:/)).toBeInTheDocument()
  })

  it('disables the active reader translation button while a translation is in flight', async () => {
    let resolveStream: (() => void) | null = null
    const aiChatStream = vi.fn().mockImplementation(
      () =>
        new Promise<string>((resolve) => {
          resolveStream = () => resolve('çeviri')
        })
    )
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', language: 'ar', mezhep: null },
        { id: 'ibnkathir', title: "Tefsîru'l-Kur'âni'l-Azîm", author: 'İbn Kesîr', language: 'ar', mezhep: null }
      ]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî metni', mezhep: null, language: 'ar' },
        { source_id: 'ibnkathir', title: "Tefsîru'l-Kur'âni'l-Azîm", author: 'İbn Kesîr', text: 'İbn Kesîr metni', mezhep: null, language: 'ar' }
      ]),
      listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
      aiChatStream,
      onAiChatChunk: vi.fn().mockReturnValue(vi.fn()),
      ...settingsStore({ 'tefsir:selected-sources': JSON.stringify(['tabari', 'ibnkathir']) })
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    await screen.findByText('Taberî metni')

    fireEvent.click(screen.getByRole('button', { name: 'Türkçeye Çevir (yapay zekâ)' }))

    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Çevriliyor…' })).toHaveLength(1))
    expect(screen.getByRole('button', { name: 'Çevriliyor…' })).toBeDisabled()

    resolveStream?.()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Türkçeye Çevir (yapay zekâ)' })).toBeEnabled())
  })

  it('clears any translation when the selected ayah changes', async () => {
    const { aiChatStream, onAiChatChunk } = streamingChatMock('çeviri metni')
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', language: 'ar', mezhep: null }
      ]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: "Câmiu'l-Beyân", author: 'Taberî', text: 'Taberî metni', mezhep: null, language: 'ar' }
      ]),
      listAiModels: vi.fn().mockResolvedValue([{ name: 'qwen3:14b', capabilities: ['completion'] }]),
      aiChatStream,
      onAiChatChunk,
      ...settingsStore({ 'tefsir:selected-sources': JSON.stringify(['tabari']) })
    })
    const { rerender } = render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    await screen.findByText('Taberî metni')
    fireEvent.click(screen.getByRole('button', { name: 'Türkçeye Çevir (yapay zekâ)' }))
    await screen.findByText('çeviri metni')

    rerender(<TafsirCompare selected={{ surah: 1, ayah: 2 }} />)

    await waitFor(() => expect(screen.queryByText('çeviri metni')).not.toBeInTheDocument())
  })

  it('renders a Turkish tafsir with a TR badge, LTR text, and no AI-translate button', async () => {
    stubApi({
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tr-tefsir-celaleyn', title: 'Celâleyn Tefsiri', author: 'Mahallî ve Suyûtî', language: 'tr', mezhep: 'Ehl-i Sünnet' }
      ]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        {
          source_id: 'tr-tefsir-celaleyn',
          title: 'Celâleyn Tefsiri',
          author: 'Mahallî ve Suyûtî',
          text: 'Rahmân ve Rahîm olan Allah’ın ismiyle.',
          mezhep: 'Ehl-i Sünnet',
          language: 'tr'
        }
      ]),
      ...settingsStore({ 'tefsir:selected-sources': JSON.stringify(['tr-tefsir-celaleyn']) })
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)
    const text = await screen.findByText('Rahmân ve Rahîm olan Allah’ın ismiyle.')
    expect(text).toBeInTheDocument()
    expect(text).not.toHaveAttribute('dir', 'rtl')
    expect(text.className).not.toContain('max-w-prose')
    expect(screen.getByText('TR')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Türkçeye Çevir (yapay zekâ)' })).not.toBeInTheDocument()
  })

  it('hides edition markers in the reader by default, and can show them again', async () => {
    stubApi({
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        {
          source_id: 'tabari',
          title: "Câmiu'l-Beyân",
          author: 'Taberî',
          text: 'Birinci bölüm [[segment]] # PageV01P002 metnin devamı',
          mezhep: null,
          language: 'tr'
        }
      ]),
      ...settingsStore({ 'tefsir:selected-sources': JSON.stringify(['tabari']) })
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)

    const toggle = await screen.findByRole('checkbox', { name: 'Edisyon işaretlerini gizle' })
    expect(toggle).toBeChecked()
    expect(await screen.findByText('Birinci bölüm metnin devamı')).toBeInTheDocument()
    expect(screen.queryByText(/PageV01P002/)).toBeNull()

    fireEvent.click(toggle)
    expect(await screen.findByText(/PageV01P002/)).toBeInTheDocument()
  })

  it('moves every comparison column together when "Bölümleri birlikte çevir" is on', async () => {
    const longText = ['a'.repeat(1000), 'b'.repeat(1000), 'c'.repeat(1000)].join('\n\n')
    stubApi({
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'tabari', title: 'Taberî', author: 'Taberî', text: longText, mezhep: null, language: 'tr' },
        { source_id: 'kurtubi', title: 'Kurtubî', author: 'Kurtubî', text: longText, mezhep: null, language: 'tr' }
      ]),
      ...settingsStore({ 'tefsir:selected-sources': JSON.stringify(['tabari', 'kurtubi']) })
    })
    render(<TafsirCompare selected={{ surah: 1, ayah: 1 }} />)

    fireEvent.click(await screen.findByRole('button', { name: 'Karşılaştırma görünümü' }))
    fireEvent.click(screen.getByRole('button', { name: 'İki sütun' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Bölümleri birlikte çevir' }))

    expect(screen.getAllByText('Bölüm 1 / 2')).toHaveLength(2)
    fireEvent.click(screen.getAllByRole('button', { name: 'Sonraki →' })[0])
    expect(screen.getAllByText('Bölüm 2 / 2')).toHaveLength(2)
  })
})
