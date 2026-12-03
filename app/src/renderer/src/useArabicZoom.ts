import { useEffect, useState } from 'react'

const STORAGE_KEY = 'kutuphanem-arabic-zoom'
const READING_STORAGE_KEY = 'kutuphanem-reading-zoom'
const MIN = 0.8
const MAX = 1.8
const STEP = 0.1
export const DEFAULT_ZOOM = 1.2
export const DEFAULT_READING_ZOOM = 1.0

function clamp(value: number, min = MIN, max = MAX): number {
  return Math.min(max, Math.max(min, Math.round(value * 10) / 10))
}

function readInitial(key: string, def: number): number {
  try {
    const raw = window.localStorage.getItem(key)
    const parsed = raw ? Number(raw) : def
    return Number.isFinite(parsed) ? clamp(parsed) : def
  } catch {
    return def
  }
}

export function useArabicZoom(): {
  zoom: number
  zoomIn: () => void
  zoomOut: () => void
  reset: () => void
  readingZoom: number
  readingZoomIn: () => void
  readingZoomOut: () => void
  resetReadingZoom: () => void
} {
  const [zoom, setZoom] = useState(() => readInitial(STORAGE_KEY, DEFAULT_ZOOM))
  const [readingZoom, setReadingZoom] = useState(() => readInitial(READING_STORAGE_KEY, DEFAULT_READING_ZOOM))

  useEffect(() => {
    document.documentElement.style.setProperty('--arabic-scale', String(zoom))
    try {
      window.localStorage.setItem(STORAGE_KEY, String(zoom))
    } catch {
      // localStorage unavailable (e.g. private mode) — zoom still works for this session
    }
  }, [zoom])

  useEffect(() => {
    document.documentElement.style.setProperty('--reading-scale', String(readingZoom))
    try {
      window.localStorage.setItem(READING_STORAGE_KEY, String(readingZoom))
    } catch {
      // fallback
    }
  }, [readingZoom])

  return {
    zoom,
    zoomIn: () => setZoom((z) => clamp(z + STEP)),
    zoomOut: () => setZoom((z) => clamp(z - STEP)),
    reset: () => setZoom(DEFAULT_ZOOM),
    readingZoom,
    readingZoomIn: () => setReadingZoom((z) => clamp(z + STEP)),
    readingZoomOut: () => setReadingZoom((z) => clamp(z - STEP)),
    resetReadingZoom: () => setReadingZoom(DEFAULT_READING_ZOOM)
  }
}
