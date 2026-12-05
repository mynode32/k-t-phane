// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  exportLocalUserData,
  getApiBaseUrl,
  importLocalUserData,
  installWebApiBridgeIfNeeded,
  setApiBaseUrl
} from '../../src/renderer/src/platform/webApiBridge'
import { clearMobileLibraryClient } from '../../src/renderer/src/platform/libraryClient'

describe('webApiBridge (Mobile / Vercel PWA)', () => {
  const originalApi = (window as unknown as { api?: unknown }).api

  beforeEach(() => {
    localStorage.clear()
    delete (window as unknown as { api?: unknown }).api
    clearMobileLibraryClient()
  })

  afterEach(() => {
    ;(window as unknown as { api?: unknown }).api = originalApi
    clearMobileLibraryClient()
  })

  it('installs window.api bridge when Electron preload is absent and persists local notes/hatim/progress', async () => {
    const installed = installWebApiBridgeIfNeeded()
    expect(installed).toBe(true)
    expect(window.api).toBeDefined()

    await window.api.setReadingProgress(2, 255)
    expect(await window.api.getReadingProgress()).toEqual({ surah: 2, ayah: 255 })

    await window.api.addNote('ayah', '2:255', 'Ayetel Kürsi notum')
    const notes = await window.api.listNotes('ayah', '2:255')
    expect(notes).toHaveLength(1)
    expect(notes[0].text).toBe('Ayetel Kürsi notum')

    await window.api.setHatimJuz(1, true)
    const hatim = await window.api.getHatimTracker()
    expect(hatim).toHaveLength(30)
    expect(hatim[0].is_completed).toBe(true)

    const dump = exportLocalUserData()
    localStorage.clear()
    const restored = importLocalUserData(dump)
    expect(restored).toBeGreaterThanOrEqual(3)
    expect(await window.api.getReadingProgress()).toEqual({ surah: 2, ayah: 255 })
  })

  it('normalizes and stores API base URL', () => {
    setApiBaseUrl('https://api.kutuphanem.test///')
    expect(getApiBaseUrl()).toBe('https://api.kutuphanem.test')
    setApiBaseUrl('')
    expect(getApiBaseUrl()).toBe('')
  })

  it('calls Evren cloud API directly on mobile/web with only an API key and no Kütüphane API server', async () => {
    installWebApiBridgeIfNeeded()
    setApiBaseUrl('')
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ choices: [{ message: { content: 'Selam, çalışıyorum.' } }] })
    })
    vi.stubGlobal('fetch', fetchMock)

    const chunks: string[] = []
    const unsub = window.api.onAiChatChunk((c) => chunks.push(c))
    const reply = await window.api.aiChatStream(
      'auto',
      [{ role: 'user', content: 'Merhaba' }],
      'cloud',
      { baseUrl: 'https://evren-llmapi.ssyz.org.tr/v1', apiKey: 'test-evren-key' }
    )
    unsub()

    expect(reply).toBe('Selam, çalışıyorum.')
    expect(chunks.join('')).toBe('Selam, çalışıyorum.')
    expect(fetchMock).toHaveBeenCalledWith(
      'https://evren-llmapi.ssyz.org.tr/v1/chat/completions',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer test-evren-key' })
      })
    )
    vi.unstubAllGlobals()
  })
})
