// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../src/renderer/src/App'

beforeEach(() => {
  vi.stubGlobal('api', {
    listSurahs: vi.fn().mockResolvedValue([]),
    getAyahs: vi.fn().mockResolvedValue([]),
    getReadingProgress: vi.fn().mockResolvedValue(null),
    setReadingProgress: vi.fn().mockResolvedValue(undefined)
  })
})

describe('App', () => {
  it('shows the app title', () => {
    render(<App />)
    expect(screen.getByText('Kütüphanem')).toBeInTheDocument()
  })
})
