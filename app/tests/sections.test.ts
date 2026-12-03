import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({ app: { isPackaged: false } }))

import { parseSections } from '../src/main/sections'

describe('parseSections', () => {
  it('parses valid sections in order with all fields', () => {
    const sections = parseSections(
      [
        '- id: quran',
        '  title: "Kur\'an-ı Kerim"',
        '  icon: book-open',
        '  screen: ayet_karsilastirma',
        '- id: lugat',
        '  title: "Lügat"',
        '  icon: search',
        '  screen: sozluk'
      ].join('\n')
    )
    expect(sections).toEqual([
      { id: 'quran', title: "Kur'an-ı Kerim", icon: 'book-open', screen: 'ayet_karsilastirma' },
      { id: 'lugat', title: 'Lügat', icon: 'search', screen: 'sozluk' }
    ])
  })

  it('defaults a missing icon but drops entries without id/title or with an unknown screen', () => {
    const sections = parseSections(
      [
        '- id: zikir',
        '  title: "Zikir"',
        '  screen: genel_okuyucu',
        '- id: kirik',
        '  title: "Ekranı yok"',
        '  screen: olmayan_ekran',
        '- title: "İd yok"',
        '  screen: genel_okuyucu'
      ].join('\n')
    )
    expect(sections).toEqual([{ id: 'zikir', title: 'Zikir', icon: 'book', screen: 'genel_okuyucu' }])
  })

  it('returns an empty list for invalid yaml or a non-array document', () => {
    expect(parseSections('id: quran\ntitle: x')).toEqual([])
    expect(parseSections(': : not yaml :')).toEqual([])
  })
})
