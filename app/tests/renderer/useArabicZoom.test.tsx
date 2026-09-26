// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useArabicZoom, DEFAULT_ZOOM } from '../../src/renderer/src/useArabicZoom'

beforeEach(() => {
  window.localStorage.clear()
  document.documentElement.style.removeProperty('--arabic-scale')
})

describe('useArabicZoom', () => {
  it('starts at the default zoom and writes it as a CSS variable', () => {
    renderHook(() => useArabicZoom())
    expect(document.documentElement.style.getPropertyValue('--arabic-scale')).toBe(String(DEFAULT_ZOOM))
  })

  it('zooms in and out, clamped to a sane range', () => {
    const { result } = renderHook(() => useArabicZoom())
    act(() => result.current.zoomIn())
    expect(result.current.zoom).toBeCloseTo(DEFAULT_ZOOM + 0.1)
    for (let i = 0; i < 20; i++) act(() => result.current.zoomIn())
    expect(result.current.zoom).toBeLessThanOrEqual(1.8)
    for (let i = 0; i < 20; i++) act(() => result.current.zoomOut())
    expect(result.current.zoom).toBeGreaterThanOrEqual(0.8)
  })
})
