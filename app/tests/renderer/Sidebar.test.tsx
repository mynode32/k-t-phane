// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Sidebar } from '../../src/renderer/src/components/Sidebar'
import type { Section } from '../../src/renderer/src/types'

const sections: Section[] = [
  { id: 'quran', title: "Kur'an-ı Kerim", icon: 'book-open', screen: 'ayet_karsilastirma' },
  { id: 'tefsir', title: 'Tefsir', icon: 'layers', screen: 'ayet_karsilastirma' }
]

describe('Sidebar', () => {
  it('renders every section title and highlights the active one', () => {
    render(<Sidebar sections={sections} activeId="quran" onSelect={() => {}} />)
    expect(screen.getByRole('button', { name: "Kur'an-ı Kerim" })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'Tefsir' })).not.toHaveAttribute('aria-current')
  })

  it('calls onSelect with the clicked section id', () => {
    const onSelect = vi.fn()
    render(<Sidebar sections={sections} activeId="quran" onSelect={onSelect} />)
    fireEvent.click(screen.getByText('Tefsir'))
    expect(onSelect).toHaveBeenCalledWith('tefsir')
  })
})
