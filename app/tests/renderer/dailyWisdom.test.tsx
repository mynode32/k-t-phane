// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import {
  DAILY_AYAH_REFS,
  DAILY_HADITH_REFS,
  getDailyAyahRef,
  getDailyHadithRef,
  getDailyMecelleArticle,
  getLocalDayNumber
} from '../../src/renderer/src/data/dailyWisdom'
import { Home } from '../../src/renderer/src/components/Home'

describe('dailyWisdom 366-day & 100-Mecelle rotation engine', () => {
  it('provides 366 unique verified daily ayahs across the year', () => {
    expect(DAILY_AYAH_REFS.length).toBe(366)
    const keys = new Set(DAILY_AYAH_REFS.map(([s, a]) => `${s}:${a}`))
    expect(keys.size).toBe(366)
    for (const [surah, ayah] of DAILY_AYAH_REFS) {
      expect(surah).toBeGreaterThanOrEqual(1)
      expect(surah).toBeLessThanOrEqual(114)
      expect(ayah).toBeGreaterThanOrEqual(1)
    }
  })

  it('provides 366 unique verified daily hadiths across the year', () => {
    expect(DAILY_HADITH_REFS.length).toBe(366)
    const keys = new Set(DAILY_HADITH_REFS.map(([b, n]) => `${b}:${n}`))
    expect(keys.size).toBe(366)
    for (const [bookId, num] of DAILY_HADITH_REFS) {
      expect(['bukhari', 'muslim', 'tirmidhi', 'abudawud', 'ibnmajah', 'malik']).toContain(bookId)
      expect(num).toBeGreaterThanOrEqual(1)
    }
  })

  it('rotates through all 100 Mecelle articles without repeating over 100 consecutive days', () => {
    const startDay = getLocalDayNumber(new Date(2026, 0, 1))
    const seen = new Set<number>()
    for (let d = 0; d < 100; d++) {
      const article = getDailyMecelleArticle(startDay + d)
      seen.add(article.no)
    }
    expect(seen.size).toBe(100)
  })

  it('gives distinct ayah, hadith, and mecelle entries on consecutive calendar days', () => {
    const day1 = getLocalDayNumber(new Date(2026, 5, 10))
    const day2 = getLocalDayNumber(new Date(2026, 5, 11))
    expect(day2).toBe(day1 + 1)

    expect(getDailyAyahRef(day1).ref).not.toBe(getDailyAyahRef(day2).ref)
    expect(getDailyHadithRef(day1).ref).not.toBe(getDailyHadithRef(day2).ref)
    expect(getDailyMecelleArticle(day1).no).not.toBe(getDailyMecelleArticle(day2).no)
  })
})

describe('Home daily wisdom card live integration', () => {
  beforeEach(() => {
    const mockGetAyahs = vi.fn(async (surah: number) =>
      Array.from({ length: 286 }, (_, idx) => ({
        surah,
        ayah: idx + 1,
        text_uthmani: `آية تجريبية ${surah}:${idx + 1}`,
        text_simple: `اية ${surah}:${idx + 1}`,
        translation_tr: `Canlı veritabanı meali ${surah}:${idx + 1}`
      }))
    )
    const mockGetHadithByNumber = vi.fn(async (bookId: string, hadithNumber: number) => ({
      book_id: bookId,
      book_title: bookId === 'bukhari' ? 'Sahîh-i Buhârî' : 'Sahîh-i Müslim',
      hadith_number: hadithNumber,
      section_number: 1,
      section_name: 'İman',
      text_ar: `حديث شريف ${bookId}:${hadithNumber}`,
      text_tr: `Canlı hadis metni ${bookId}:${hadithNumber}`,
      translation_source: null,
      translation_kind: null,
      reference_book: null,
      reference_hadith: null,
      grades: []
    }))
    ;(window as unknown as { api: Record<string, unknown> }).api = {
      listRecentlyRead: vi.fn(async () => []),
      getSetting: vi.fn(async () => null),
      setSetting: vi.fn(async () => undefined),
      getAyahs: mockGetAyahs,
      getHadithByNumber: mockGetHadithByNumber
    }
  })

  it('renders clean emblem-led Home with direct doors for Quran, Tafsir, Surah, Hadith, and Fiqh', () => {
    const onSelect = vi.fn()
    const onSearch = vi.fn()

    render(<Home onSelect={onSelect} onSearch={onSearch} />)

    expect(screen.getByRole('heading', { name: 'Kütüphanem' })).toBeTruthy()
    expect(screen.queryByText(/Günün Âyeti/i)).toBeNull()
    expect(screen.queryByText(/Kaldığın Yer/i)).toBeNull()

    fireEvent.click(screen.getByRole('heading', { name: 'Tefsir' }).closest('button')!)
    expect(onSelect).toHaveBeenCalledWith('tefsir')

    fireEvent.click(screen.getByRole('heading', { name: 'Hadis' }).closest('button')!)
    expect(onSelect).toHaveBeenCalledWith('hadis')

    fireEvent.click(screen.getByRole('heading', { name: 'Sûreni Bul' }).closest('button')!)
    expect(onSelect).toHaveBeenCalledWith('sure_calis')

    fireEvent.click(screen.getByRole('heading', { name: 'Hanefî Fıkhı' }).closest('button')!)
    expect(onSelect).toHaveBeenCalledWith('hanefi_fikih')
  })
})
