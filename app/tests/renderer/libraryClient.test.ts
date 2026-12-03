import { afterEach, describe, expect, it } from 'vitest'
import {
  CONTENT_PACKAGES,
  clearMobileLibraryClient,
  detectPlatform,
  getLibraryClient,
  registerMobileLibraryClient
} from '../../src/renderer/src/platform/libraryClient'

describe('libraryClient platform adapter', () => {
  afterEach(() => {
    clearMobileLibraryClient()
  })

  it('defines all 8 modular content packages with valid sizes', () => {
    expect(CONTENT_PACKAGES.length).toBe(8)
    expect(CONTENT_PACKAGES.find((p) => p.id === 'core-quran')?.required).toBe(true)
    for (const pkg of CONTENT_PACKAGES) {
      expect(pkg.estimatedSizeMb).toBeGreaterThan(0)
    }
  })

  it('switches to mobile platform when a mobile client bridge is registered', () => {
    const fakeMobile = { getAppVersion: async () => '0.1.13-mobile' }
    registerMobileLibraryClient(fakeMobile)
    expect(detectPlatform()).toBe('mobile')
    expect(getLibraryClient()).toBe(fakeMobile)
  })
})
