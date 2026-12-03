// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Settings } from '../../src/renderer/src/components/Settings'

beforeEach(() => {
  vi.stubGlobal('api', {
    getDataDir: vi.fn().mockResolvedValue('C:\\kutuphanem\\data'),
    getAppVersion: vi.fn().mockResolvedValue('0.1.12')
  })
})

describe('Settings', () => {
  it('shows the current data directory, app version and keyboard shortcuts', async () => {
    render(<Settings />)
    expect(await screen.findByText('C:\\kutuphanem\\data')).toBeInTheDocument()
    expect(await screen.findByText('Kütüphanem 0.1.12')).toBeInTheDocument()
    expect(screen.getByText('Ctrl + J')).toBeInTheDocument()
  })

  it('does not crash when the optional backup/version bridges are missing', async () => {
    vi.stubGlobal('api', {
      getDataDir: vi.fn().mockResolvedValue('C:\\data')
    })
    render(<Settings />)
    expect(await screen.findByText('C:\\data')).toBeInTheDocument()
    expect(screen.getByText('Kütüphanem …')).toBeInTheDocument()
  })
})
