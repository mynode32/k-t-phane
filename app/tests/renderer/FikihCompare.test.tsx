// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FikihCompare } from '../../src/renderer/src/components/FikihCompare'

beforeEach(() => {
  vi.stubGlobal('api', {
    listTopics: vi.fn().mockResolvedValue([
      { id: 'taharet', title: 'Taharet / Abdest' },
      { id: 'namaz', title: 'Namaz' }
    ]),
    getTopicComparison: vi.fn((topicId: string) =>
      Promise.resolve(
        topicId === 'taharet'
          ? [
              {
                book_id: 'kuduri',
                book_title: "Muhtasaru'l-Kudûrî",
                mezhep: 'Hanefî',
                sections: [{ id: 1, book_id: 'kuduri', parent_id: null, sort: 0, title: 'كتاب الطهارة', text: 'hanefi taharet metni' }]
              },
              {
                book_id: 'khalil',
                book_title: 'Muhtasaru Halîl',
                mezhep: 'Mâlikî',
                sections: [{ id: 5, book_id: 'khalil', parent_id: null, sort: 0, title: 'باب الطهارة', text: 'maliki taharet metni' }]
              }
            ]
          : []
      )
    )
  })
})

describe('FikihCompare', () => {
  it('opens the first topic and shows each madhhab\'s matching bab side by side', async () => {
    render(<FikihCompare />)
    expect(await screen.findByText('hanefi taharet metni')).toBeInTheDocument()
    expect(screen.getByText('maliki taharet metni')).toBeInTheDocument()
    expect(screen.getByText('Hanefî', { exact: false })).toBeInTheDocument()
  })

  it('switches to another topic and reloads the comparison', async () => {
    render(<FikihCompare />)
    await screen.findByText('hanefi taharet metni')

    fireEvent.change(screen.getByRole('combobox', { name: 'Konu seç' }), { target: { value: 'namaz' } })

    expect(await screen.findByText('Bu konu için seçili kaynaklarda bölüm bulunamadı.')).toBeInTheDocument()
  })

  it('builds an AI summarize prompt from the current topic comparison', async () => {
    const onSummarize = vi.fn()
    render(<FikihCompare onSummarize={onSummarize} />)
    await screen.findByText('hanefi taharet metni')

    fireEvent.click(screen.getByRole('button', { name: 'Yapay Zekâ ile Özetle' }))

    const prompt = onSummarize.mock.calls[0][0] as string
    expect(prompt).toContain('Taharet / Abdest')
    expect(prompt).toContain('hanefi taharet metni')
    expect(prompt).toContain('maliki taharet metni')
  })

  it('does not show the summarize button when no callback is given', async () => {
    render(<FikihCompare />)
    await screen.findByText('hanefi taharet metni')
    expect(screen.queryByRole('button', { name: 'Yapay Zekâ ile Özetle' })).not.toBeInTheDocument()
  })
})
