// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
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
})
