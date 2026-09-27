import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark' | 'sepia'
const SETTING_KEY = 'theme'
const DEFAULT_THEME: Theme = 'light'

function isTheme(value: string | null): value is Theme {
  return value === 'light' || value === 'dark' || value === 'sepia'
}

export function useTheme(): { theme: Theme; setTheme: (theme: Theme) => void } {
  const [theme, setThemeState] = useState<Theme>(DEFAULT_THEME)

  useEffect(() => {
    window.api.getSetting(SETTING_KEY).then((value) => {
      if (isTheme(value)) setThemeState(value)
    })
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  function setTheme(next: Theme): void {
    setThemeState(next)
    window.api.setSetting(SETTING_KEY, next)
  }

  return { theme, setTheme }
}
