// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EmptyLibraryNotice } from '../../src/renderer/src/components/EmptyLibraryNotice'

describe('EmptyLibraryNotice', () => {
  it('explains which importer scripts to run', () => {
    render(<EmptyLibraryNotice />)
    expect(screen.getByText(/Kütüphane henüz içe aktarılmamış/)).toBeInTheDocument()
    expect(screen.getByText(/seed_surahs\.py/)).toBeInTheDocument()
    expect(screen.getByText(/import_quran_text\.py/)).toBeInTheDocument()
    expect(screen.getByText(/import_tafsir\.py/)).toBeInTheDocument()
  })
})
