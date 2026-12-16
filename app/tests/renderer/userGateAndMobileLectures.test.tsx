// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import { UserGateModal } from '../../src/renderer/src/components/UserGateModal'
import { SurahStudyCenter } from '../../src/renderer/src/components/SurahStudyCenter'
import { USER_PROFILE_STORAGE_KEY } from '../../src/renderer/src/utils/userRegistry'

describe('UserGateModal & Mobile Hoca Dersleri', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('blocks empty/short Ad & Soyad and completes registration on valid input', () => {
    const onComplete = vi.fn()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }))

    render(<UserGateModal open={true} onComplete={onComplete} />)

    fireEvent.change(screen.getByLabelText('Adınız'), { target: { value: 'A' } })
    fireEvent.change(screen.getByLabelText('Soyadınız'), { target: { value: 'Yılmaz' } })
    fireEvent.click(screen.getByRole('button', { name: /Giriş Yap ve Başla/i }))

    expect(screen.getByRole('alert').textContent).toMatch(/en az 2 harfli adınızı/i)
    expect(onComplete).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText('Adınız'), { target: { value: 'Ahmet' } })
    fireEvent.click(screen.getByRole('button', { name: /Giriş Yap ve Başla/i }))

    expect(onComplete).toHaveBeenCalledTimes(1)
    const saved = JSON.parse(localStorage.getItem(USER_PROFILE_STORAGE_KEY) || '{}')
    expect(saved.fullName).toBe('Ahmet Yılmaz')
  })

  it('switches written Hoca Dersleri smoothly via 📖 Oku and collapses archive on mobile', async () => {
    const mockLectures = [
      {
        id: 'ihsan-senocak-surah-2-lesson-24',
        surah: 2,
        lessonNo: 24,
        ayahRange: '67-73',
        scholarId: 'ihsan-senocak',
        scholarName: 'Dr. İhsan Şenocak',
        scholarTitle: 'İFAM Kurucusu',
        videoId: 'vid24',
        videoTitle: 'Bakara Ders 24',
        channelName: 'İhsan Şenocak Resmi',
        durationMinutes: 70,
        coreThesis: 'Ders 24 ana tezi',
        keyTakeaways: ['Ders 24 çıkarımı'],
        sections: [
          {
            ayahLabel: 'Bakara 67-73',
            timestampSec: 120,
            title: 'Bakara 24 Bölümü',
            summary: 'Ders 24 özet metni.',
            highlights: []
          }
        ]
      },
      {
        id: 'ihsan-senocak-surah-2-lesson-77',
        surah: 2,
        lessonNo: 77,
        ayahRange: '215',
        scholarId: 'ihsan-senocak',
        scholarName: 'Dr. İhsan Şenocak',
        scholarTitle: 'İFAM Kurucusu',
        videoId: 'vid77',
        videoTitle: 'Bakara Ders 77 (İnfak)',
        channelName: 'İhsan Şenocak Resmi',
        durationMinutes: 83,
        coreThesis: 'Ders 77 ana tezi',
        keyTakeaways: ['Ders 77 çıkarımı'],
        sections: [
          {
            ayahLabel: 'Bakara 215',
            timestampSec: 240,
            title: 'İnfak Âyeti Tefsiri',
            summary: 'Ders 77 özet metni.',
            highlights: []
          }
        ]
      }
    ]

    const mockIndex = {
      '2': [
        { videoId: 'vid24', lessonNo: 24, title: 'Bakara Ders 24', ayahStart: 67, ayahEnd: 73, ayahRange: '67-73' },
        { videoId: 'vid77', lessonNo: 77, title: 'Bakara Ders 77', ayahStart: 215, ayahEnd: 215, ayahRange: '215' }
      ]
    }

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.includes('surah_lectures.json')) return { ok: true, json: async () => [] }
        if (url.includes('surah_lecture_index.json')) return { ok: true, json: async () => mockIndex }
        if (url.includes('surah_2.json')) return { ok: true, json: async () => mockLectures }
        return { ok: false, json: async () => ({}) }
      })
    )

    vi.stubGlobal('api', {
      listSurahs: vi.fn().mockResolvedValue([
        { number: 2, name_ar: 'البقرة', name_tr: 'Bakara', ayah_count: 286, revelation_place: 'Medeni' }
      ]),
      getSetting: vi.fn().mockResolvedValue(null),
      setSetting: vi.fn().mockResolvedValue(undefined),
      getAyahs: vi.fn().mockResolvedValue([
        { id: 1, surah: 2, ayah: 215, text_uthmani: 'يَسْأَلُونَكَ', text_simple: 'يسألونك', translation_tr: 'Sana infakı sorarlar.' }
      ]),
      getSurahHadithBundle: vi.fn().mockResolvedValue({ authentic: [], totalBeforeDedup: 0, rejectedCount: 0 }),
      getSurahLexiconBundle: vi.fn().mockResolvedValue({ rare_words: [], top_roots: [], totalWords: 0 }),
      getTafsirsForAyah: vi.fn().mockResolvedValue([])
    })

    render(<SurahStudyCenter initialSurah={2} />)

    fireEvent.click(await screen.findByRole('tab', { name: /Hoca Dersleri/i }))
    expect(await screen.findByText('Bakara Ders 24')).toBeInTheDocument()

    // Open collapsible archive list and tap Ders 77 📖 Oku
    fireEvent.click(screen.getByRole('button', { name: /Tüm Ders Listesi/i }))
    const readBtns = await screen.findAllByRole('button', { name: /📖 Oku/i })
    fireEvent.click(readBtns[0])

    await waitFor(() => {
      expect(screen.getByText('Bakara Ders 77 (İnfak)')).toBeInTheDocument()
      expect(screen.getByText('İnfak Âyeti Tefsiri')).toBeInTheDocument()
    })
  })
})
