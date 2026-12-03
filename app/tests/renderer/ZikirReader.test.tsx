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
    getWirdLogMonth: vi.fn().mockResolvedValue({}),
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
      getWirdLogMonth: vi.fn().mockResolvedValue({}),
      setWirdDone
    })
    render(<ZikirReader />)

    fireEvent.click(await screen.findByRole('checkbox', { name: /okudum/i }))

    expect(setWirdDone).toHaveBeenCalledWith(TODAY, 'dalail-hizb-1', true)
  })

  it('has a tesbih counter that increments and resets', async () => {
    render(<ZikirReader />)
    await screen.findByText('بِسْمِ اللَّهِ')
    const tesbihCount = (): HTMLElement => document.querySelector('.text-rubric-700') as HTMLElement

    expect(tesbihCount()).toHaveTextContent('0')
    fireEvent.click(screen.getByRole('button', { name: 'Say' }))
    fireEvent.click(screen.getByRole('button', { name: 'Say' }))
    expect(tesbihCount()).toHaveTextContent('2')

    fireEvent.click(screen.getByRole('button', { name: 'Sıfırla' }))
    expect(tesbihCount()).toHaveTextContent('0')
  })

  it("shows a calendar for the current month and requests the current month's log", async () => {
    render(<ZikirReader />)
    expect(await screen.findByText('Eylül 2026')).toBeInTheDocument()
    expect(window.api.getWirdLogMonth).toHaveBeenCalledWith('2026-09')
  })

  it('highlights days that have at least one completed wird', async () => {
    vi.stubGlobal('api', {
      getWirdForDay: vi.fn().mockResolvedValue([]),
      getWirdLog: vi.fn().mockResolvedValue({}),
      getWirdLogMonth: vi.fn().mockResolvedValue({ '2026-09-27': 2 }),
      setWirdDone: vi.fn()
    })
    render(<ZikirReader />)

    const dayCell = await screen.findByText('27')
    expect(dayCell).toHaveAttribute('title', '2 vird okundu')
  })

  it('navigates to the previous and next month', async () => {
    render(<ZikirReader />)
    await screen.findByText('Eylül 2026')

    fireEvent.click(screen.getByRole('button', { name: 'Önceki ay' }))
    expect(await screen.findByText('Ağustos 2026')).toBeInTheDocument()
    expect(window.api.getWirdLogMonth).toHaveBeenCalledWith('2026-08')

    fireEvent.click(screen.getByRole('button', { name: 'Sonraki ay' }))
    fireEvent.click(screen.getByRole('button', { name: 'Sonraki ay' }))
    expect(await screen.findByText('Ekim 2026')).toBeInTheDocument()
    expect(window.api.getWirdLogMonth).toHaveBeenCalledWith('2026-10')
  })

  it('refreshes the calendar after marking a wird as read', async () => {
    const getWirdLogMonth = vi.fn().mockResolvedValue({})
    vi.stubGlobal('api', {
      getWirdForDay: vi.fn().mockResolvedValue([
        { id: 'dalail-hizb-1', title: 'Hizb 1', collection: 'dalail-khayrat', day_of_week: 1, ordering: 1, text_ar: 'بِسْمِ اللَّهِ' }
      ]),
      getWirdLog: vi.fn().mockResolvedValue({}),
      getWirdLogMonth,
      setWirdDone: vi.fn().mockResolvedValue(undefined)
    })
    render(<ZikirReader />)

    const callsBefore = getWirdLogMonth.mock.calls.length
    fireEvent.click(await screen.findByRole('checkbox', { name: /okudum/i }))
    expect(getWirdLogMonth.mock.calls.length).toBeGreaterThan(callsBefore)
  })

  it('opens a full-screen focus mode for one wird, with a counter and arrow-key navigation', async () => {
    vi.stubGlobal('api', {
      getWirdForDay: vi.fn().mockResolvedValue([
        { id: 'dalail-hizb-1', title: 'Hizb 1', collection: 'dalail-khayrat', day_of_week: 1, ordering: 1, text_ar: 'بِسْمِ اللَّهِ' },
        { id: 'dalail-hizb-2', title: 'Hizb 2', collection: 'dalail-khayrat', day_of_week: 1, ordering: 2, text_ar: 'الْحَمْدُ لِلَّهِ' }
      ]),
      getWirdLog: vi.fn().mockResolvedValue({}),
      getWirdLogMonth: vi.fn().mockResolvedValue({}),
      setWirdDone: vi.fn().mockResolvedValue(undefined),
      getWirdCounters: vi.fn().mockResolvedValue({}),
      setWirdCounter: vi.fn().mockResolvedValue(undefined)
    })
    render(<ZikirReader />)
    await screen.findByText('بِسْمِ اللَّهِ')

    fireEvent.click(screen.getAllByRole('button', { name: 'Odak Modu' })[0])
    expect(screen.getByText('Odak Modu — 1/2')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Say (0)' }))
    expect(window.api.setWirdCounter).toHaveBeenCalledWith(TODAY, 'dalail-hizb-1', 1)
    expect(screen.getByRole('button', { name: 'Say (1)' })).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(await screen.findByText('Odak Modu — 2/2')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByText('Odak Modu — 2/2')).not.toBeInTheDocument()
  })
})
