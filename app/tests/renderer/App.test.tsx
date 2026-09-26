// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '../../src/renderer/src/App'

describe('App', () => {
  it('shows the app title', () => {
    render(<App />)
    expect(screen.getByText('Kütüphanem')).toBeInTheDocument()
  })
})
