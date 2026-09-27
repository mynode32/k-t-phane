// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ZikirReader } from '../../src/renderer/src/components/ZikirReader'

const TODAY = '2026-09-28' // a Monday -> day_of_week 1

afterEach(() => {
  vi.useRealTimers()
})

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-09-28T09:00:00'))
  vi.stubGlobal('api', {
    getWirdForDay: vi.fn().mockResolvedValue([
      { id: 'dalail-hizb-1', title: 'Delâilü\'l-Hayrât — 1. Hizb (Pazartesi)', collection: 'dalail-khayrat', day_of_week: 1, ordering: 1, text_ar: 'بِسْمِ اللَّهِ' }
    ]),
    getWirdLog: vi.fn().mockResolvedValue({}),
    setWirdDone: vi.fn().mockResolvedValue(undefined)
  })
})

describe('ZikirReader', () => {
  it("shows today's wird and its Arabic text", async () => {
    render(<ZikirReader />)
    expect(await screen.findByText('بِسْمِ اللَّهِ')).toBeInTheDocument()
    expect(window.api.getWirdForDay).toHaveBeenCalledWith(1)
  })

  it('marks a wird as read and persists it for today', async () => {
    const setWirdDone = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('api', {
      getWirdForDay: vi.fn().mockResolvedValue([
        { id: 'dalail-hizb-1', title: 'Hizb 1', collection: 'dalail-khayrat', day_of_week: 1, ordering: 1, text_ar: 'بِسْمِ اللَّهِ' }
      ]),
      getWirdLog: vi.fn().mockResolvedValue({}),
      setWirdDone
    })
    render(<ZikirReader />)

    fireEvent.click(await screen.findByRole('checkbox', { name: /okudum/i }))

    expect(setWirdDone).toHaveBeenCalledWith(TODAY, 'dalail-hizb-1', true)
  })

  it('has a tesbih counter that increments and resets', async () => {
    render(<ZikirReader />)
    await screen.findByText('بِسْمِ اللَّهِ')

    expect(screen.getByText('0')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Say' }))
    fireEvent.click(screen.getByRole('button', { name: 'Say' }))
    expect(screen.getByText('2')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Sıfırla' }))
    expect(screen.getByText('0')).toBeInTheDocument()
  })
})
