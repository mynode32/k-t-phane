// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { EmptyLibraryNotice } from '../../src/renderer/src/components/EmptyLibraryNotice'

const SAMPLE_DATA_DIR = String.raw`C:\Users\test\AppData\Roaming\kutuphanem\data`

describe('EmptyLibraryNotice', () => {
  it('explains which importer scripts to run and shows the app data directory to target', () => {
    render(<EmptyLibraryNotice dataDir={SAMPLE_DATA_DIR} />)
    expect(screen.getByText(/Kütüphane henüz içe aktarılmamış/)).toBeInTheDocument()
    expect(screen.getByText(/seed_surahs\.py/)).toBeInTheDocument()
    expect(screen.getByText(/import_quran_text\.py/)).toBeInTheDocument()
    expect(screen.getByText(/import_tafsir\.py/)).toBeInTheDocument()
    expect(screen.getByText(`KUTUPHANEM_DATA_DIR=${SAMPLE_DATA_DIR}`)).toBeInTheDocument()
  })
})
