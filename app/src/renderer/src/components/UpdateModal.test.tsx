// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { UpdateModal } from './UpdateModal'

afterEach(() => cleanup())

describe('UpdateModal', () => {
  it('renders available state and triggers download / dismiss', () => {
    const onDownload = vi.fn()
    const onApply = vi.fn()
    const onDismiss = vi.fn()

    render(
      <UpdateModal
        open={true}
        state={{
          channel: 'android-apk',
          stage: 'available',
          version: '0.2.7'
        }}
        onDownload={onDownload}
        onApply={onApply}
        onDismiss={onDismiss}
      />
    )

    expect(screen.getByText('Yeni Güncelleme Hazır')).toBeTruthy()
    expect(screen.getByText('v0.2.7')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'İndir ve Yükle' }))
    expect(onDownload).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: 'Daha Sonra' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('renders live progress in downloading state and blocks backdrop dismiss', () => {
    const onDismiss = vi.fn()
    render(
      <UpdateModal
        open={true}
        state={{
          channel: 'desktop',
          stage: 'downloading',
          version: '0.2.7',
          percent: 45,
          receivedMb: 12.5,
          totalMb: 28
        }}
        onDownload={vi.fn()}
        onApply={vi.fn()}
        onDismiss={onDismiss}
      />
    )

    expect(screen.getByText('Güncelleme Yükleniyor…')).toBeTruthy()
    expect(screen.getByText('%45')).toBeTruthy()
    expect(screen.getByText('12.5 / 28 MB')).toBeTruthy()

    fireEvent.click(screen.getByRole('dialog'))
    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('renders ready state with Kullanıma Hazır and triggers onApply', () => {
    const onApply = vi.fn()
    render(
      <UpdateModal
        open={true}
        state={{
          channel: 'android-ota',
          stage: 'ready',
          version: '0.2.7',
          percent: 100
        }}
        onDownload={vi.fn()}
        onApply={onApply}
        onDismiss={vi.fn()}
      />
    )

    expect(screen.getByText('Kullanıma Hazır!')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Kullanmaya Başla' }))
    expect(onApply).toHaveBeenCalledTimes(1)
  })
})
