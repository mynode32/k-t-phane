// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useTheme } from '../../src/renderer/src/useTheme'

beforeEach(() => {
  delete document.documentElement.dataset.theme
})

describe('useTheme', () => {
  it('defaults to dark (Obsidian Glass) and sets data-theme on the document element', async () => {
    vi.stubGlobal('api', { getSetting: vi.fn().mockResolvedValue(null), setSetting: vi.fn() })
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('dark')
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('dark'))
  })

  it('restores a persisted theme on mount', async () => {
    vi.stubGlobal('api', { getSetting: vi.fn().mockResolvedValue('light'), setSetting: vi.fn() })
    const { result } = renderHook(() => useTheme())
    await waitFor(() => expect(result.current.theme).toBe('light'))
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('ignores a corrupted/unknown persisted value and keeps the dark default', async () => {
    vi.stubGlobal('api', { getSetting: vi.fn().mockResolvedValue('neon'), setSetting: vi.fn() })
    const { result } = renderHook(() => useTheme())
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('dark'))
    expect(result.current.theme).toBe('dark')
  })

  it('switches theme and persists the choice', async () => {
    const setSetting = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('api', { getSetting: vi.fn().mockResolvedValue(null), setSetting })
    const { result } = renderHook(() => useTheme())

    act(() => result.current.setTheme('sepia'))

    expect(result.current.theme).toBe('sepia')
    expect(setSetting).toHaveBeenCalledWith('theme', 'sepia')
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('sepia'))
  })

  it('normalizes legacy persisted themes (parchment -> sepia, sage -> light)', async () => {
    vi.stubGlobal('api', { getSetting: vi.fn().mockResolvedValue('parchment'), setSetting: vi.fn() })
    const { result: r1 } = renderHook(() => useTheme())
    await waitFor(() => expect(r1.current.theme).toBe('sepia'))
    expect(document.documentElement.dataset.theme).toBe('sepia')

    vi.stubGlobal('api', { getSetting: vi.fn().mockResolvedValue('sage'), setSetting: vi.fn() })
    const { result: r2 } = renderHook(() => useTheme())
    await waitFor(() => expect(r2.current.theme).toBe('light'))
    expect(document.documentElement.dataset.theme).toBe('light')
  })
})
