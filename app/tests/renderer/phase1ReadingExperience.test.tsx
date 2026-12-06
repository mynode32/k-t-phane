// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { computeStudySummary, parseDailyGoal, todayKey } from '../../src/renderer/src/utils/studyStats'
import { StudyStatsDashboard } from '../../src/renderer/src/components/StudyStatsDashboard'
import { ShareCardModal } from '../../src/renderer/src/components/ShareCardModal'
import { QuranReader } from '../../src/renderer/src/components/QuranReader'

describe('Faz 1 — Saf Okuma, Ezber Modu, Günlük Hedef & Paylaşım Kartı', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    localStorage.clear()
    Element.prototype.scrollIntoView = vi.fn()
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockResolvedValue(undefined) }
    })
  })

  it('günlük hedef ve okuma serisini doğru hesaplar', () => {
    const now = new Date(2026, 11, 6)
    const t0 = todayKey(now)
    const t1 = todayKey(new Date(2026, 11, 5))

    expect(parseDailyGoal(null)).toBe(10)
    expect(parseDailyGoal('20')).toBe(20)
    expect(parseDailyGoal('0')).toBe(10)

    const summary = computeStudySummary(
      {
        days: {
          [t0]: { date: t0, ayahs: 12, hadiths: 1, words: 0, tafsirs: 0 },
          [t1]: { date: t1, ayahs: 5, hadiths: 0, words: 0, tafsirs: 0 }
        }
      },
      now,
      10
    )

    expect(summary.streakDays).toBe(2)
    expect(summary.todayAyahs).toBe(12)
    expect(summary.goalCompletedToday).toBe(true)
    expect(summary.goalProgressPct).toBe(100)
    expect(summary.last14Days[13].metGoal).toBe(true)
    expect(summary.last14Days[12].metGoal).toBe(false)
  })

  it('StudyStatsDashboard günlük hedefi günceller ve ilerleme çubuğunu gösterir', async () => {
    let savedGoal = '10'
    const setSetting = vi.fn().mockImplementation(async (key: string, val: string) => {
      if (key.includes('daily_goal')) savedGoal = val
    })
    const getSetting = vi.fn().mockImplementation(async (key: string) => {
      if (key.includes('daily_stats')) {
        const k = todayKey()
        return JSON.stringify({ days: { [k]: { date: k, ayahs: 5, hadiths: 0, words: 0, tafsirs: 0 } } })
      }
      if (key.includes('daily_goal')) return savedGoal
      return null
    })
    ;(window as unknown as { api: unknown }).api = { getSetting, setSetting }

    render(<StudyStatsDashboard onOpenSurahStudy={vi.fn()} onOpenQuran={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText(/\/ 10 âyet/)).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: '5' }))

    await waitFor(() => {
      expect(setSetting).toHaveBeenCalledWith('kutuphanem:daily_goal_ayahs_v1', '5')
      expect(screen.getByText(/Günlük hedef tamamlandı/)).toBeInTheDocument()
    })
  })

  it('ShareCardModal temaları değiştirir, metni kopyalar ve Escape ile kapanır', async () => {
    const onClose = vi.fn()
    render(
      <ShareCardModal
        data={{
          kind: 'ayah',
          badge: "Kur'an-ı Kerim",
          reference: 'Tâhâ · 20:114',
          arabic: 'وَقُل رَّبِّ زِدْنِي عِلْمًا',
          turkish: 'De ki: Rabbim! İlmimi artır.'
        }}
        onClose={onClose}
      />
    )

    expect(screen.getByRole('dialog', { name: 'Görsel Paylaşım Kartı Oluştur' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Osmanlı Sepya/i }))
    expect(screen.getByRole('button', { name: /Osmanlı Sepya/i })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'Kare (1:1)' }))
    expect(screen.getByRole('button', { name: 'Kare (1:1)' })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: /Metni & Künyeyi Kopyala/i }))
    await waitFor(() => {
      expect(screen.getByText(/panoya kopyalandı/i)).toBeInTheDocument()
    })

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('QuranReader içinde Saf Okuma ve Ezber (Hıfz) modları sorunsuz açılıp çalışır', async () => {
    ;(window as unknown as { api: unknown }).api = {
      listSurahs: vi.fn().mockResolvedValue([
        { number: 1, name_ar: 'الفاتحة', name_tr: 'Fâtiha', revelation_place: 'Mekki', ayah_count: 2 }
      ]),
      listQuranNavigation: vi.fn().mockResolvedValue({ pages: [], juzs: [], hizbs: [] }),
      getReadingProgress: vi.fn().mockResolvedValue(null),
      setReadingProgress: vi.fn().mockResolvedValue(undefined),
      getAyahs: vi.fn().mockResolvedValue([
        {
          surah: 1,
          ayah: 1,
          text_uthmani: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
          translation_tr: 'Rahmân ve Rahîm olan Allah’ın adıyla.',
          page: 1,
          juz: 1,
          hizb_quarter: 1
        }
      ]),
      getHatimTracker: vi.fn().mockResolvedValue([]),
      getSetting: vi.fn().mockResolvedValue(null),
      setSetting: vi.fn().mockResolvedValue(undefined),
      listAllAsbabAlNuzul: vi.fn().mockResolvedValue([]),
      listAllAyahHadithLinks: vi.fn().mockResolvedValue([])
    }

    render(<QuranReader selected={{ surah: 1, ayah: 1 }} onAyahSelect={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByText(/Rahmân ve Rahîm olan Allah’ın adıyla/)).toBeInTheDocument()
    })

    // Ezber (Hıfz) Modu
    fireEvent.click(screen.getByRole('button', { name: /Ezber \(Hıfz\)/i }))
    expect(screen.getByRole('region', { name: 'Ezber (Hıfz) Çalışma Çubuğu' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '3x' })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: '5x' }))
    expect(screen.getByRole('button', { name: '5x' })).toHaveAttribute('aria-pressed', 'true')

    // Saf Okuma Modu
    fireEvent.click(screen.getByRole('button', { name: 'Saf Okuma' }))
    expect(screen.getByRole('dialog', { name: 'Saf Kitap Okuma Modu' })).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog', { name: 'Saf Kitap Okuma Modu' })).not.toBeInTheDocument()
  })
})
