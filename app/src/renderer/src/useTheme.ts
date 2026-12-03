import { useEffect, useState } from 'react'

export type Theme = 'dark' | 'light' | 'sepia'
export type DesignStyle = 'obsidian'

export interface DesignStyleOption {
  id: DesignStyle
  shortLabel: string
  title: string
  skillsUsed: string
  badge: string
  description: string
}

export const DESIGN_STYLE_OPTIONS: DesignStyleOption[] = []

const SETTING_KEY = 'theme'
const DEFAULT_THEME: Theme = 'dark'

function normalizeTheme(value: string | null): Theme | null {
  if (value === 'dark') return 'dark'
  if (value === 'light' || value === 'sage') return 'light'
  if (value === 'sepia' || value === 'parchment') return 'sepia'
  return null
}

export function useTheme(): {
  theme: Theme
  setTheme: (theme: Theme) => void
  designStyle: DesignStyle
  setDesignStyle: (style: DesignStyle) => void
} {
  const [theme, setThemeState] = useState<Theme>(DEFAULT_THEME)

  useEffect(() => {
    if (typeof window.api?.getSetting !== 'function') return
    window.api.getSetting(SETTING_KEY).then((value) => {
      const normalized = normalizeTheme(value)
      if (normalized) setThemeState(normalized)
    })
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.style = 'obsidian'
  }, [theme])

  function setTheme(next: Theme): void {
    const normalized = normalizeTheme(next) ?? DEFAULT_THEME
    setThemeState(normalized)
    if (typeof window.api?.setSetting === 'function') {
      window.api.setSetting(SETTING_KEY, normalized)
    }
  }

  return {
    theme,
    setTheme,
    designStyle: 'obsidian',
    setDesignStyle: () => undefined
  }
}
