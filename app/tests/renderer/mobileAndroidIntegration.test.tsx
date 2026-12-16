// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import App from '../../src/renderer/src/App'
import { createWebApiBase } from '../../src/renderer/src/platform/webApiBridge'
import { clearMobileLibraryClient, registerMobileLibraryClient } from '../../src/renderer/src/platform/libraryClient'

describe('Mobile Android full interaction smoke test', () => {
  const originalApi = (window as unknown as { api?: unknown }).api

  beforeEach(() => {
    localStorage.clear()
    clearMobileLibraryClient()

    const base = createWebApiBase()
    const mockedMobileApi = {
      ...base,
      isLibraryEmpty: vi.fn(async () => false),
      getDataDir: vi.fn(async () => '/data/user/0/com.kutuphanem.app/files/library'),
      listSections: vi.fn(async () => []),
      listSurahs: vi.fn(async () => [
        { number: 1, name_ar: 'الفاتحة', name_tr: 'Fâtiha', ayah_count: 7, revelation_place: 'Meccan' }
      ]),
      listQuranNavigation: vi.fn(async () => ({
        pages: [{ number: 1, surah: 1, ayah: 1 }],
        juzs: [{ number: 1, surah: 1, ayah: 1 }],
        hizbs: [{ number: 1, surah: 1, ayah: 1 }]
      })),
      getAyahs: vi.fn(async () => [
        {
          surah: 1,
          ayah: 1,
          text_uthmani: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
          text_simple: 'بسم الله الرحمن الرحيم',
          juz: 1,
          hizb_quarter: 1,
          page: 1,
          ruku: 1,
          sajda_type: null,
          translation_tr: 'Rahmân ve Rahîm olan Allah’ın adıyla.'
        }
      ]),
      getMealsForAyah: vi.fn(async () => [
        { source_id: 'diyanet', title: 'Diyanet', translator: 'DİB', origin_url: '', license_note: '', text: 'Rahmân...' }
      ]),
      getAsbabAlNuzul: vi.fn(async () => []),
      listAllAsbabAlNuzul: vi.fn(async () => []),
      listQuranTopics: vi.fn(async () => []),
      listTafsirSources: vi.fn(async () => [
        { id: 'elmalili', title: 'Elmalılı', author: 'Elmalılı', language: 'tr' }
      ]),
      getTafsirsForAyah: vi.fn(async () => [
        {
          source_id: 'elmalili',
          title: 'Elmalılı',
          author: 'Elmalılı',
          text: 'Tefsir metni',
          mezhep: null,
          language: 'tr',
          origin_url: null,
          license: null,
          ayah_from: 1,
          ayah_to: 1
        }
      ]),
      getTafsirHeadingsForAyah: vi.fn(async () => []),
      listMealSources: vi.fn(async () => [{ id: 'diyanet', title: 'Diyanet', translator: 'DİB' }]),
      listHadithBooks: vi.fn(async () => [
        { id: 'bukhari', title: 'Sahîh-i Buhârî', author: 'İmam Buhârî', death_year_hijri: 256, total_hadiths: 7563 }
      ]),
      getHadithSections: vi.fn(async () => [
        { book_id: 'bukhari', section_number: 1, name: 'Revelation', name_tr: 'Vahyin Başlangıcı', hadith_first: 1, hadith_last: 7 }
      ]),
      getHadithsPage: vi.fn(async () => ({ items: [], total: 0, page: 1, pageSize: 25 })),
      getHadiths: vi.fn(async () => []),
      listHadithTopics: vi.fn(async () => []),
      listNawawiForty: vi.fn(async () => []),
      listHadithNarrators: vi.fn(async () => []),
      getDailyHadith: vi.fn(async () => null),
      listAllAyahHadithLinks: vi.fn(async () => []),
      listRiyadusSalihin: vi.fn(async () => []),
      listBooks: vi.fn(async () => [
        { id: 'al-quduri', source_id: 'al-quduri', title: 'Muhtasarü’l-Kudûrî', author: 'İmam Kudûrî' }
      ]),
      listBooksWithMeta: vi.fn(async () => [
        { id: 'al-quduri', source_id: 'al-quduri', title: 'Muhtasarü’l-Kudûrî', author: 'İmam Kudûrî', language: 'ar' }
      ]),
      getBookSections: vi.fn(async () => [
        { id: 1, book_id: 'al-quduri', parent_id: null, sort: 0, title: 'Kitâbü’t-Tahâre', text: 'Metin' }
      ]),
      listSiraEvents: vi.fn(async () => []),
      listTopics: vi.fn(async () => []),
      listWirdTexts: vi.fn(async () => []),
      listWirdsByCollection: vi.fn(async () => []),
      getWirdForDay: vi.fn(async () => []),
      listMufredatEntries: vi.fn(async () => []),
      searchDictionary: vi.fn(async () => []),
      searchClassicalLexicon: vi.fn(async () => []),
      globalSearch: vi.fn(async () => ({
        ayahs: [],
        tafsirs: [],
        hadiths: [],
        bookSections: [],
        personalBooks: [],
        totals: { ayahs: 0, tafsirs: 0, hadiths: 0, bookSections: 0, personalBooks: 0 }
      }))
    }

    ;(window as unknown as { api: unknown }).api = mockedMobileApi
    registerMobileLibraryClient(mockedMobileApi)
  })

  afterEach(() => {
    ;(window as unknown as { api?: unknown }).api = originalApi
    clearMobileLibraryClient()
  })

  it('opens Home and navigates through EVERY mobile tab and menu section without crashing', async () => {
    render(<App />)

    // Home should render clean main doors
    expect(await screen.findByText(/Çevrimdışı İslâm İlimleri Kütüphanesi/i)).toBeInTheDocument()

    // Mobile bottom nav: Kur'an + sub-tabs (Tefsir, Sûreni Bul)
    fireEvent.click(screen.getByRole('button', { name: "Mobil Kur'an" }))
    await waitFor(() => expect(screen.getAllByText(/Fâtiha/i).length).toBeGreaterThan(0))

    const quranSubNav = screen.getByRole('navigation', { name: "Kur'an alt menüsü" })
    fireEvent.click(within(quranSubNav).getByRole('button', { name: 'Tefsir' }))
    await waitFor(() =>
      expect(within(screen.getByRole('navigation', { name: "Kur'an alt menüsü" })).getByRole('button', { name: 'Tefsir' })).toHaveAttribute(
        'aria-current',
        'page'
      )
    )

    fireEvent.click(within(screen.getByRole('navigation', { name: "Kur'an alt menüsü" })).getByRole('button', { name: 'Sûreni Bul' }))
    await waitFor(() =>
      expect(
        within(screen.getByRole('navigation', { name: "Kur'an alt menüsü" })).getByRole('button', { name: 'Sûreni Bul' })
      ).toHaveAttribute('aria-current', 'page')
    )

    // Mobile bottom nav: İlimler (Hadis) + sub-tabs (Hanefî Fıkhı, Mecelle, Lügat & Kök)
    fireEvent.click(screen.getByRole('button', { name: 'Mobil İlimler' }))
    await waitFor(() => expect(screen.getAllByText(/Sahîh-i Buhârî/i).length).toBeGreaterThan(0))

    for (const subLabel of ['Hanefî Fıkhı', 'Mecelle', 'Lügat & Kök']) {
      const ilimlerSubNav = screen.getByRole('navigation', { name: 'İlimler alt menüsü' })
      fireEvent.click(within(ilimlerSubNav).getByRole('button', { name: subLabel }))
      await waitFor(() => {
        expect(screen.getByRole('navigation', { name: 'Mobil alt gezinme' })).toBeInTheDocument()
      })
    }

    // Mobile bottom nav: Çalışma & Ayarlar
    fireEvent.click(screen.getByRole('button', { name: 'Mobil Çalışma' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Mobil Çalışma' })).toHaveAttribute('aria-current', 'page'))

    fireEvent.click(screen.getByRole('button', { name: 'Mobil Ayarlar' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Mobil Ayarlar' })).toHaveAttribute('aria-current', 'page'))

    // Global Search CTA
    fireEvent.click(screen.getByTitle('Genel Arama (Ctrl+K)'))
    await waitFor(() => expect(screen.getByRole('navigation', { name: 'Mobil alt gezinme' })).toBeInTheDocument())

    // Test Aa Appearance Popover & AI Drawer
    fireEvent.click(screen.getByTitle('Tema ve yazı boyutu'))
    expect(await screen.findByRole('dialog', { name: 'Görünüm ve yazı boyutu' })).toBeInTheDocument()

    fireEvent.click(screen.getByTitle('Yapay Zekâ Asistanı (Ctrl+J)'))
    expect(await screen.findByRole('button', { name: 'Asistan panelini kapat' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Asistan panelini kapat' }))
  })
})
