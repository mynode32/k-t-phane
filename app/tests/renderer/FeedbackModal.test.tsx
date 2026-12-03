// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FeedbackModal, WEB3FORMS_ACCESS_KEY } from '../../src/renderer/src/components/FeedbackModal'

describe('FeedbackModal', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('validates short messages and submits structured feedback to Web3Forms', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true })
    })
    vi.stubGlobal('fetch', fetchMock)

    render(<FeedbackModal open={true} onClose={vi.fn()} activeSection="tefsir" theme="dark" />)

    fireEvent.click(screen.getByRole('button', { name: 'Hata Bildir' }))
    fireEvent.change(screen.getByLabelText(/Adınız \/ Rumuz/), { target: { value: 'Yusuf' } })
    fireEvent.change(screen.getByLabelText('Mesajınız'), { target: { value: 'Tefsir ekranında arama çok hızlı çalışıyor!' } })
    fireEvent.click(screen.getByRole('button', { name: 'Geri Bildirimi Gönder' }))

    await waitFor(() => {
      expect(screen.getByText(/Geri bildiriminiz geliştiriciye iletildi/)).toBeInTheDocument()
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://api.web3forms.com/submit')
    const body = JSON.parse(init.body as string)
    expect(body.access_key).toBe(WEB3FORMS_ACCESS_KEY)
    expect(body.Kategori).toBe('Hata Bildir')
    expect(body.Gönderen).toBe('Yusuf')
    expect(body.Aktif_Ekran).toBe('tefsir')
    expect(body.Tema).toBe('dark')
  })
})
