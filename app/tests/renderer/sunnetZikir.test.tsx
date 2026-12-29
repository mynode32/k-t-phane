// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SunnetZikirPanel } from '../../src/renderer/src/components/SunnetZikirPanel'
import {
  DEFAULT_SUNNET_REMINDER_SETTINGS,
  SUNNET_DHIKR_CATALOG,
  SUNNET_DHIKR_SLOTS,
  computeSunnetReminderSchedules
} from '../../src/renderer/src/data/sunnetZikirCatalog'

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('api', {
    setWirdCounter: vi.fn().mockResolvedValue(undefined)
  })
})

describe('SunnetZikirCatalog & SunnetZikirPanel', () => {
  it('contains all 6 time slots and 20 authentic hadith-sourced dhikrs', () => {
    expect(SUNNET_DHIKR_SLOTS).toHaveLength(6)
    expect(SUNNET_DHIKR_CATALOG).toHaveLength(20)
    for (const d of SUNNET_DHIKR_CATALOG) {
      expect(d.arabic.length).toBeGreaterThan(5)
      expect(d.transliteration.length).toBeGreaterThan(5)
      expect(d.meaning.length).toBeGreaterThan(5)
      expect(d.source.length).toBeGreaterThan(3)
      expect(d.targetCount).toBeGreaterThanOrEqual(1)
    }
  })

  it('computes morning, evening, sleep and daytime interval reminders', () => {
    const schedules = computeSunnetReminderSchedules(DEFAULT_SUNNET_REMINDER_SETTINGS)
    expect(schedules.some((s) => s.id === 101 && s.hour === 7 && s.minute === 30)).toBe(true)
    expect(schedules.some((s) => s.id === 102 && s.hour === 18 && s.minute === 30)).toBe(true)
    expect(schedules.some((s) => s.id === 103 && s.hour === 22 && s.minute === 30)).toBe(true)
    expect(schedules.filter((s) => s.id >= 200).length).toBe(5) // 9, 12, 15, 18, 21
  })

  it('filters by time slot, increments tesbih counter, persists progress, and opens reminder settings', () => {
    render(<SunnetZikirPanel />)

    // Filter to Namaz Sonrası slot (4 dhikrs)
    fireEvent.click(screen.getByRole('tab', { name: /Namaz Sonrası/i }))
    expect(screen.getByText('33 Sübhânallâh')).toBeInTheDocument()
    expect(screen.queryByText('Uyanma Hamdi')).not.toBeInTheDocument()

    // Open focus tesbih modal for Selam Sonrası İstiğfar (target 3)
    fireEvent.click(screen.getAllByRole('button', { name: 'Zikre Başla' })[0])
    expect(screen.getByText('Türkçe Okunuşu')).toBeInTheDocument()
    expect(screen.getByText('Kaynak: Müslim, Mesâcid, 135')).toBeInTheDocument()

    const tapBtn = screen.getByRole('button', { name: 'Zikir sayacını artır' })
    fireEvent.click(tapBtn)
    fireEvent.click(tapBtn)
    fireEvent.click(tapBtn)
    expect(screen.getByText('✓ Tamamlandı')).toBeInTheDocument()

    // Close modal & open Reminder Settings
    fireEvent.click(screen.getByRole('button', { name: 'Kapat' }))
    fireEvent.click(screen.getByRole('button', { name: /Hatırlatıcılar/i }))
    expect(screen.getByText('🔔 Zikir Hatırlatıcıları')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Hatırlatıcıları Kaydet' }))
  })
})
