import { useEffect, useState } from 'react'

export type Theme =
  | 'light'
  | 'pure_light'
  | 'sepia'
  | 'dark'
  | 'galaxy'
  | 'sunset'
  | 'amber_night'

export type DesignStyle = 'obsidian'

export interface ThemeMeta {
  id: Theme
  label: string
  baseMode: 'light' | 'sepia' | 'dark'
  previewBg: string
  previewText: string
  accentPrimary: string
  accentSecondary: string
  borderColor: string
}

export const THEME_CATALOG: ThemeMeta[] = [
  {
    id: 'light',
    label: 'Yumuşak Aydınlık',
    baseMode: 'light',
    previewBg: '#f3f2ee',
    previewText: '#1e211f',
    accentPrimary: '#9f3b4d',
    accentSecondary: '#0f6b4a',
    borderColor: '#e2dfd7'
  },
  {
    id: 'pure_light',
    label: 'Tam Aydınlık',
    baseMode: 'light',
    previewBg: '#ffffff',
    previewText: '#111315',
    accentPrimary: '#9d4a6e',
    accentSecondary: '#0e7459',
    borderColor: '#e5e7eb'
  },
  {
    id: 'sepia',
    label: 'Saman Kağıdı',
    baseMode: 'sepia',
    previewBg: '#fbf1d9',
    previewText: '#2c2214',
    accentPrimary: '#a6503a',
    accentSecondary: '#1a6849',
    borderColor: '#e7d7b3'
  },
  {
    id: 'dark',
    label: 'Karanlık Tema',
    baseMode: 'dark',
    previewBg: '#0c120f',
    previewText: '#f2f0ea',
    accentPrimary: '#34d399',
    accentSecondary: '#e2bc6b',
    borderColor: '#1f2b24'
  },
  {
    id: 'galaxy',
    label: 'Galaksi Teması',
    baseMode: 'dark',
    previewBg: '#16182c',
    previewText: '#eef0ff',
    accentPrimary: '#e879b9',
    accentSecondary: '#a78bfa',
    borderColor: '#2c3054'
  },
  {
    id: 'sunset',
    label: 'Gün Batımı',
    baseMode: 'dark',
    previewBg: '#121319',
    previewText: '#f4eef1',
    accentPrimary: '#f47280',
    accentSecondary: '#fb923c',
    borderColor: '#2c242c'
  },
  {
    id: 'amber_night',
    label: 'Amber Gece',
    baseMode: 'dark',
    previewBg: '#161310',
    previewText: '#f5eadb',
    accentPrimary: '#f59e0b',
    accentSecondary: '#e07a5f',
    borderColor: '#30271d'
  }
]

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

const VALID_THEMES = new Set<string>(THEME_CATALOG.map((t) => t.id))

function normalizeTheme(value: string | null): Theme | null {
  if (!value) return null
  if (VALID_THEMES.has(value)) return value as Theme
  if (value === 'sage') return 'light'
  if (value === 'parchment') return 'sepia'
  return null
}

export function getThemeBaseMode(theme: Theme): 'light' | 'sepia' | 'dark' {
  return THEME_CATALOG.find((t) => t.id === theme)?.baseMode ?? 'dark'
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
    document.documentElement.dataset.theme = getThemeBaseMode(theme)
    document.documentElement.dataset.palette = theme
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
