// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { WordDictionary } from '../../src/renderer/src/components/WordDictionary'

beforeEach(() => {
  vi.stubGlobal('api', {
    searchDictionary: vi.fn().mockResolvedValue([
      { headword_ar: 'بِسْمِ', meaning_tr: 'adıyla', source: "Kur'an (Açık Kuran)" },
      { headword_ar: 'شَيْخ', meaning_tr: 'yaşlı adam; dinî önder', source: 'Vikisözlük (tr.wiktionary.org)' }
    ])
  })
})

describe('WordDictionary', () => {
  it('searches by typed word and lists every source match with attribution', async () => {
    render(<WordDictionary />)
    fireEvent.change(screen.getByPlaceholderText('Bilmediğiniz bir Arapça kelime yazın…'), {
      target: { value: 'بسم' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    expect(window.api.searchDictionary).toHaveBeenCalledWith('بسم')
    expect(await screen.findByText('adıyla')).toBeInTheDocument()
    expect(screen.getByText('yaşlı adam; dinî önder')).toBeInTheDocument()
    expect(screen.getByText("Kaynak: Kur'an (Açık Kuran)")).toBeInTheDocument()
    expect(screen.getByText('Kaynak: Vikisözlük (tr.wiktionary.org)')).toBeInTheDocument()
  })

  it('shows a no-results message when nothing matches', async () => {
    vi.stubGlobal('api', { searchDictionary: vi.fn().mockResolvedValue([]) })
    render(<WordDictionary />)
    fireEvent.change(screen.getByPlaceholderText('Bilmediğiniz bir Arapça kelime yazın…'), {
      target: { value: 'yoktur' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    expect(await screen.findByText('Bu kelime için bir kayıt bulunamadı.')).toBeInTheDocument()
  })

  it('toggles the on-screen Arabic keyboard and types into the search box with it', () => {
    render(<WordDictionary />)
    expect(screen.queryByText('ش')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Arapça Klavye' }))
    const input = screen.getByPlaceholderText('Bilmediğiniz bir Arapça kelime yazın…') as HTMLInputElement

    fireEvent.click(screen.getByRole('button', { name: 'ش' }))
    fireEvent.click(screen.getByRole('button', { name: 'ي' }))
    fireEvent.click(screen.getByRole('button', { name: 'خ' }))
    expect(input.value).toBe('شيخ')

    fireEvent.click(screen.getByRole('button', { name: '⌫ Sil' }))
    expect(input.value).toBe('شي')

    fireEvent.click(screen.getByRole('button', { name: 'Temizle' }))
    expect(input.value).toBe('')
  })

  it('renders primary meanings, expandable secondary meanings, morphology badge, and example sentence', async () => {
    vi.stubGlobal('api', {
      searchDictionary: vi.fn().mockResolvedValue([
        {
          headword_ar: 'كَتَبَ',
          meaning_tr: 'yazmak · telif etmek',
          source: 'Kapsamlı Arapça–Türkçe Sözlük (Tevakku)',
          meanings_secondary: 'vasiyetle bırakmak · takdir etmek · kaleme almak · kağıda dökmek · dikte etmek · kompoze etmek · kayda geçirmek · hükmetmek · farz kılmak',
          morphology_note: 'كَتْبٌ, كِتَابٌ ﹹ',
          example_ar: 'كَتَبَ الطَّالِبُ الدَّرْسَ.',
          example_tr: 'Öğrenci dersi yazdı.'
        }
      ])
    })

    render(<WordDictionary />)
    fireEvent.change(screen.getByPlaceholderText('Bilmediğiniz bir Arapça kelime yazın…'), {
      target: { value: 'كتب' }
    })
    fireEvent.click(screen.getByRole('button', { name: 'Ara' }))

    expect(await screen.findByText('yazmak · telif etmek')).toBeInTheDocument()
    expect(screen.getByText('كَتْبٌ, كِتَابٌ ﹹ')).toBeInTheDocument()
    expect(screen.getByText('كَتَبَ الطَّالِبُ الدَّرْسَ.')).toBeInTheDocument()
    expect(screen.getByText('Öğrenci dersi yazdı.')).toBeInTheDocument()

    const expandBtn = screen.getByRole('button', { name: /Farklı Manalar/i })
    fireEvent.click(expandBtn)
    expect(screen.getByText(/farz kılmak/)).toBeInTheDocument()
  })
})
