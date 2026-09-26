import { useEffect, useState } from 'react'

const STORAGE_KEY = 'kutuphanem-arabic-zoom'
const MIN = 0.8
const MAX = 1.8
const STEP = 0.1
export const DEFAULT_ZOOM = 1.2

function clamp(value: number): number {
  return Math.min(MAX, Math.max(MIN, Math.round(value * 10) / 10))
}

function readInitial(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? Number(raw) : DEFAULT_ZOOM
    return Number.isFinite(parsed) ? clamp(parsed) : DEFAULT_ZOOM
  } catch {
    return DEFAULT_ZOOM
  }
}

export function useArabicZoom(): { zoom: number; zoomIn: () => void; zoomOut: () => void; reset: () => void } {
  const [zoom, setZoom] = useState(readInitial)

  useEffect(() => {
    document.documentElement.style.setProperty('--arabic-scale', String(zoom))
    try {
      window.localStorage.setItem(STORAGE_KEY, String(zoom))
    } catch {
      // localStorage unavailable (e.g. private mode) — zoom still works for this session
    }
  }, [zoom])

  return {
    zoom,
    zoomIn: () => setZoom((z) => clamp(z + STEP)),
    zoomOut: () => setZoom((z) => clamp(z - STEP)),
    reset: () => setZoom(DEFAULT_ZOOM)
  }
}
