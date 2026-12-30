// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import {
  SCHOLARLY_GUIDANCE_BY_ID,
  getScholarlyGuidance,
  isClassicalSunniSource
} from '../../src/renderer/src/data/scholarlyGuidance'
import { ScholarlyGuidanceBadge } from '../../src/renderer/src/components/ScholarlyGuidanceBadge'
import { TafsirScreen } from '../../src/renderer/src/components/TafsirScreen'

describe('İlmî rehberlik ve ekol sınıflandırması (scholarlyGuidance)', () => {
  it('Ehl-i Sünnet dışı ve çağdaş/dikkat gerektiren tüm kaynaklarda ayrıldığı noktaları ve okuma tavsiyesini barındırır', () => {
    const requiredIds = [
      'tafsir-al-qummi',
      'al-kashshaf-al-zamakhshari',
      'tr-tefsir-kessaf',
      'ar-tafsir-shawkani',
      'kuran-yolu',
      'tr-tefsir-tefhim',
      'tr-tefsir-fizilal',
      'ar-tafsir-as-saadi',
      'ar-tafsir-muyassar',
      'tr-tefsir-besair',
      'ar-tafsir-ibn-ashur'
    ]
    for (const id of requiredIds) {
      const note = getScholarlyGuidance(id)
      expect(note, `${id} rehberlik kaydı bulunmalı`).not.toBeNull()
      expect(note!.school.length).toBeGreaterThan(4)
      expect(note!.divergences.length).toBeGreaterThan(0)
      expect(note!.readingAdvice.length).toBeGreaterThan(15)
    }

    expect(isClassicalSunniSource('tr-tefsir-taberi')).toBe(true)
    expect(isClassicalSunniSource('tr-tefsir-elmalili-sade')).toBe(true)
    expect(isClassicalSunniSource('tr-tefsir-ruhul-beyan')).toBe(true)
    expect(isClassicalSunniSource('tafsir-al-qummi')).toBe(false)
    expect(isClassicalSunniSource('tr-tefsir-kessaf')).toBe(false)
    expect(isClassicalSunniSource('kuran-yolu')).toBe(false)
    expect(isClassicalSunniSource('tr-tefsir-tefhim')).toBe(false)
    expect(Object.keys(SCHOLARLY_GUIDANCE_BY_ID).length).toBeGreaterThanOrEqual(14)
  })

  it('Kummî ve Kur’an Yolu için neden dikkat edilmesi gerektiğini açılır kartta açıklar', () => {
    const { rerender } = render(<ScholarlyGuidanceBadge sourceId="tafsir-al-qummi" showInlineNotice={true} />)
    expect(screen.getByText(/Ehl-i Sünnet Dışı · Şîa/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Neden Ehl-i Sünnet Dışı/ }))
    expect(screen.getByText(/Ehl-i Sünnet’ten Ayrıldığı Temel Noktalar:/)).toBeInTheDocument()
    expect(screen.getByText(/İmâmet inancı/)).toBeInTheDocument()
    expect(screen.getByText(/Sahâbe yaklaşımı/)).toBeInTheDocument()

    rerender(<ScholarlyGuidanceBadge sourceId="kuran-yolu" showClassicNotes={false} />)
    fireEvent.click(screen.getByRole('button', { name: /Dikkatle Okunmalı · Çağdaş Heyet/ }))
    expect(screen.getAllByText(/Hayreddin Karaman/).length).toBeGreaterThan(0)
    expect(screen.getByText(/Elmalılı Muhammed Hamdi Yazır/)).toBeInTheDocument()
  })

  it('Sûre Boyu modunda "Sadece Klasik Ehl-i Sünnet" filtresi Ehl-i Sünnet dışı kaynakları gizleyip klasik kaynağa geçer', async () => {
    localStorage.setItem('kutuphanem:surah-tafsir-source-v1', 'tafsir-al-qummi')
    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([
        { number: 1, name_ar: 'الفاتحة', name_tr: 'Fatiha', ayah_count: 1, revelation_place: 'Mekki' }
      ]),
      getAyahs: vi.fn().mockResolvedValue([
        { surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ', text_simple: 'بسم الله', translation_tr: 'Rahman ve Rahim' }
      ]),
      listTafsirSources: vi.fn().mockResolvedValue([
        { id: 'tafsir-al-qummi', title: "Tefsîru'l-Kummî", author: 'Kummî', language: 'ar', mezhep: 'Şîa' },
        { id: 'tr-tefsir-taberi', title: 'Taberî Tefsiri', author: 'Taberî', language: 'tr', mezhep: 'Ehl-i Sünnet' }
      ]),
      listMealSources: vi.fn().mockResolvedValue([]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([]),
      getTafsirsForSurahPage: vi.fn().mockImplementation((_s: number, sourceId: string) =>
        Promise.resolve({
          entries: [
            {
              source_id: sourceId,
              title: sourceId === 'tafsir-al-qummi' ? "Tefsîru'l-Kummî" : 'Taberî Tefsiri',
              author: null,
              language: sourceId === 'tafsir-al-qummi' ? 'ar' : 'tr',
              mezhep: null,
              origin_url: null,
              license: null,
              ayah_from: 1,
              ayah_to: 1,
              text: sourceId === 'tafsir-al-qummi' ? 'Kummî metni' : 'Taberî klasik Ehl-i Sünnet metni'
            }
          ],
          totalCount: 1,
          hasMore: false,
          ayahRanges: [{ ayah_from: 1, ayah_to: 1 }]
        })
      ),
      getMealsForAyah: vi.fn().mockResolvedValue([]),
      getSetting: vi.fn().mockResolvedValue(null),
      setSetting: vi.fn().mockResolvedValue(undefined)
    })

    render(<TafsirScreen selected={{ surah: 1, ayah: 1 }} onAyahChange={() => {}} />)
    fireEvent.click(screen.getByRole('tab', { name: 'Sûre Boyu (Tek Tefsir)' }))

    expect(await screen.findByText(/Ehl-i Sünnet Dışı · Şîa/)).toBeInTheDocument()

    // Toggle "Sadece Klasik Ehl-i Sünnet" -> switches automatically to Taberî
    fireEvent.click(screen.getByRole('button', { name: /Sadece Klasik Ehl-i Sünnet/ }))
    expect(await screen.findByText('Taberî klasik Ehl-i Sünnet metni')).toBeInTheDocument()
    localStorage.removeItem('kutuphanem:surah-tafsir-source-v1')
  })
})
