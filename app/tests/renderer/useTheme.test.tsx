// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useTheme } from '../../src/renderer/src/useTheme'

beforeEach(() => {
  delete document.documentElement.dataset.theme
})

describe('useTheme', () => {
  it('defaults to light and sets data-theme on the document element', async () => {
    vi.stubGlobal('api', { getSetting: vi.fn().mockResolvedValue(null), setSetting: vi.fn() })
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('light')
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('light'))
  })

  it('restores a persisted theme on mount', async () => {
    vi.stubGlobal('api', { getSetting: vi.fn().mockResolvedValue('dark'), setSetting: vi.fn() })
    const { result } = renderHook(() => useTheme())
    await waitFor(() => expect(result.current.theme).toBe('dark'))
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('ignores a corrupted/unknown persisted value and keeps the light default', async () => {
    vi.stubGlobal('api', { getSetting: vi.fn().mockResolvedValue('neon'), setSetting: vi.fn() })
    const { result } = renderHook(() => useTheme())
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('light'))
    expect(result.current.theme).toBe('light')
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
})
