// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import {
  SAHABE_LIST,
  filterSahabeList,
  getSahabeById
} from '../../src/renderer/src/data/sahabeData'
import {
  LAST_SEEN_VERSION_KEY,
  markWhatsNewSeen,
  shouldShowWhatsNew
} from '../../src/renderer/src/data/releaseNotes'
import { SahabeReader } from '../../src/renderer/src/components/SahabeReader'
import { WhatsNewModal } from '../../src/renderer/src/components/WhatsNewModal'

describe('Sahabe veri seti bütünlüğü (100 meşhur sahabe)', () => {
  it('100 benzersiz sahabe profili içerir ve tüm ilişkiler geçerlidir', () => {
    expect(SAHABE_LIST.length).toBe(100)
    const ids = new Set(SAHABE_LIST.map((s) => s.id))
    expect(ids.size).toBe(100)

    for (const s of SAHABE_LIST) {
      expect(s.name.length).toBeGreaterThan(3)
      expect(s.nameAr.length).toBeGreaterThan(2)
      expect(s.oneLiner.length).toBeGreaterThan(20)
      expect(s.sections.lifeAndIslam.length).toBeGreaterThan(200)
      expect(s.sections.historicalRole.length).toBeGreaterThan(200)
      expect(s.sections.scholarlyLegacy.length).toBeGreaterThan(150)
      expect(s.sections.characterAndLegacy.length).toBeGreaterThan(150)
      expect(s.milestones.length).toBeGreaterThanOrEqual(2)
      expect(s.classicalSources.length).toBeGreaterThanOrEqual(4)
      expect(s.tdvSlug.length).toBeGreaterThan(2)
      for (const rel of s.relatedIds) {
        expect(getSahabeById(rel), `Geçersiz relatedId: ${rel} (${s.id})`).toBeDefined()
      }
    }
  })

  it('isim, Arapça ad ve lakapla arama yapar (Seyfullah -> Hâlid b. Velîd)', () => {
    const byNickname = filterSahabeList('Seyfullah')
    expect(byNickname.map((s) => s.id)).toContain('halid-bin-velid')

    const byPlainTr = filterSahabeList('halid bin velid')
    expect(byPlainTr[0]?.id).toBe('halid-bin-velid')

    const byArabic = filterSahabeList('خالد بن الوليد')
    expect(byArabic[0]?.id).toBe('halid-bin-velid')

    const hanimlar = filterSahabeList('', 'hanim')
    expect(hanimlar.length).toBe(16)
  })
})

describe('SahabeReader bileşeni', () => {
  beforeEach(() => {
    window.api = {
      ...(window.api ?? {}),
      searchHadiths: vi.fn().mockResolvedValue([
        {
          book_id: 'bukhari',
          book_title: 'Sahîh-i Buhârî',
          hadith_number: 3757,
          section_number: 62,
          text_ar: 'خالد بن الوليد',
          text_tr: 'Hâlid b. Velîd Allah’ın kılıçlarından bir kılıçtır.',
          grades: []
        }
      ])
    } as typeof window.api
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('Hâlid b. Velîd profilini açar, sadece Türkçe ve Arapça sekmelerini gösterir ve AI tahlilini tetikler', async () => {
    const onSummarize = vi.fn()
    render(<SahabeReader onSummarize={onSummarize} />)

    fireEvent.change(screen.getByLabelText('Sahabe ara'), { target: { value: 'Halid' } })
    fireEvent.click(screen.getByText('Hâlid b. Velîd'))

    expect(screen.getByRole('heading', { name: 'Hâlid b. Velîd' })).toBeTruthy()
    expect(screen.getByRole('tab', { name: /Türkçe İlmî Biyografi/ })).toBeTruthy()
    expect(screen.getByRole('tab', { name: /Klasik Arapça/ })).toBeTruthy()
    expect(screen.queryByRole('tab', { name: /Siyer & Kitaplar/ })).toBeNull()
    expect(screen.getByText('Hayatındaki Dönüm Noktaları')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Kapsamlı Tahlil/ }))
    expect(onSummarize).toHaveBeenCalledTimes(1)
    expect(onSummarize.mock.calls[0][0]).toContain('Hâlid b. Velîd')
  })
})

describe('Güncelleme Neler Değişti (WhatsNewModal)', () => {
  beforeEach(() => {
    localStorage.removeItem(LAST_SEEN_VERSION_KEY)
  })

  it('sürüm ilk açıldığında görünür, görüldü işaretlenince gizlenir', () => {
    expect(shouldShowWhatsNew('0.2.1')).toBe(true)
    markWhatsNewSeen('0.2.1')
    expect(shouldShowWhatsNew('0.2.1')).toBe(false)
    expect(shouldShowWhatsNew('0.2.2')).toBe(true)
  })

  it('v0.2.1 yeniliklerini gösterir ve Sahabe bölümüne yönlendirir', () => {
    const onClose = vi.fn()
    const onNavigate = vi.fn()
    render(
      <WhatsNewModal
        open={true}
        version="0.2.1"
        onClose={onClose}
        onNavigateSection={onNavigate}
      />
    )
    expect(screen.getByText('Neler Değişti?')).toBeTruthy()
    expect(screen.getByText('Ashâb-ı Kirâm (Sahabe) Bölümü')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Sahabe Bölümünü Aç/ }))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onNavigate).toHaveBeenCalledWith('sahabe')
    expect(screen.queryByRole('region', { name: /Önemli Geri Bildirim Duyurusu/ })).toBeNull()
  })

  it('v0.3.1 için kısa yenilikleri ve özel kırmızı geri bildirim uyarısını gösterir', () => {
    const onClose = vi.fn()
    const onOpenFeedback = vi.fn()
    render(
      <WhatsNewModal
        open={true}
        version="0.3.1"
        onClose={onClose}
        onOpenFeedback={onOpenFeedback}
      />
    )
    expect(screen.getByText('Sünnet & Zikir Bölümü')).toBeTruthy()
    expect(screen.getByText('Kapsamlı Arapça–Türkçe Sözlük')).toBeTruthy()
    expect(screen.getByText(/Değerli Kütüphanem kullanıcıları/)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Geri Bildirim & Öneri Gönder/ }))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onOpenFeedback).toHaveBeenCalledTimes(1)
  })
})
