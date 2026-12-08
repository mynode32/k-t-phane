// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HadithReader } from '../../src/renderer/src/components/HadithReader'

beforeEach(() => {
  vi.stubGlobal('api', {
    listHadithBooks: vi.fn().mockResolvedValue([
      { id: 'bukhari', title: 'Sahîh-i Buhârî', author: 'İmam Buhârî', death_year_hijri: 256, total_hadiths: 2 },
      { id: 'muslim', title: 'Sahîh-i Müslim', author: 'İmam Müslim', death_year_hijri: 261, total_hadiths: 1 }
    ]),
    getHadithSections: vi.fn().mockResolvedValue([{ section_number: 1, name: 'Revelation', hadith_first: 1, hadith_last: 2 }]),
    getHadiths: vi
      .fn()
      .mockResolvedValue([{ book_id: 'bukhari', hadith_number: 1, section_number: 1, text_ar: 'حديث الأول' }]),
    getHadithByNumber: vi.fn(),
    isBookmarked: vi.fn().mockResolvedValue(false),
    listNotes: vi.fn().mockResolvedValue([]),
    listAllAyahHadithLinks: vi.fn().mockResolvedValue([])
  })
})

describe('HadithReader', () => {
  it('loads the first book, its first section, and lists its hadiths', async () => {
    render(<HadithReader />)
    expect((await screen.findAllByText('Sahîh-i Buhârî', { exact: false })).length).toBeGreaterThan(0)
    expect(await screen.findByText('حديث')).toBeInTheDocument()
    expect(screen.getByText('الأول')).toBeInTheDocument()
  })

  it('shows the Turkish translation under the Arabic text when the hadith has one', async () => {
    vi.stubGlobal('api', {
      listHadithBooks: vi.fn().mockResolvedValue([
        { id: 'bukhari', title: 'Sahîh-i Buhârî', author: 'İmam Buhârî', death_year_hijri: 256, total_hadiths: 1 }
      ]),
      getHadithSections: vi.fn().mockResolvedValue([{ section_number: 1, name: 'Revelation', hadith_first: 1, hadith_last: 1 }]),
      getHadiths: vi
        .fn()
        .mockResolvedValue([
          {
            book_id: 'bukhari', hadith_number: 1, section_number: 1, text_ar: 'حديث الأول',
            text_tr: 'İlk hadisin Türkçesi', translation_source: 'Kontrollü Türkçe kaynak', translation_kind: 'source'
          }
        ]),
      getHadithByNumber: vi.fn(),
      isBookmarked: vi.fn().mockResolvedValue(false),
      listNotes: vi.fn().mockResolvedValue([])
    })
    render(<HadithReader />)

    expect(await screen.findByText('حديث')).toBeInTheDocument()
    expect(screen.getByText('İlk hadisin Türkçesi')).toBeInTheDocument()
    expect(screen.getByText('Kaynak: Kontrollü Türkçe kaynak')).toBeInTheDocument()
  })

  it('jumps directly to a hadith by number', async () => {
    const getHadithByNumber = vi.fn().mockResolvedValue({
      book_id: 'bukhari',
      hadith_number: 7,
      section_number: 1,
      text_ar: 'yedinci hadis metni'
    })
    vi.stubGlobal('api', {
      listHadithBooks: vi.fn().mockResolvedValue([
        { id: 'bukhari', title: 'Sahîh-i Buhârî', author: 'İmam Buhârî', death_year_hijri: 256, total_hadiths: 2 }
      ]),
      getHadithSections: vi.fn().mockResolvedValue([]),
      getHadiths: vi.fn().mockResolvedValue([]),
      getHadithByNumber,
      isBookmarked: vi.fn().mockResolvedValue(false),
      listNotes: vi.fn().mockResolvedValue([])
    })
    render(<HadithReader />)

    fireEvent.change(await screen.findByPlaceholderText('Hadis no'), { target: { value: '7' } })
    fireEvent.click(screen.getByRole('button', { name: 'Git' }))

    expect(await screen.findByText('yedinci hadis metni')).toBeInTheDocument()
    expect(getHadithByNumber).toHaveBeenCalledWith('bukhari', 7)
  })

  it('jumps to an externally-requested hadith (e.g. from Genel Arama)', async () => {
    const getHadithByNumber = vi.fn().mockResolvedValue({
      book_id: 'muslim',
      hadith_number: 3,
      section_number: 1,
      text_ar: 'uçüncü hadis metni'
    })
    vi.stubGlobal('api', {
      listHadithBooks: vi.fn().mockResolvedValue([
        { id: 'bukhari', title: 'Sahîh-i Buhârî', author: 'İmam Buhârî', death_year_hijri: 256, total_hadiths: 2 },
        { id: 'muslim', title: 'Sahîh-i Müslim', author: 'İmam Müslim', death_year_hijri: 261, total_hadiths: 1 }
      ]),
      getHadithSections: vi.fn().mockResolvedValue([]),
      getHadiths: vi.fn().mockResolvedValue([]),
      getHadithByNumber,
      isBookmarked: vi.fn().mockResolvedValue(false),
      listNotes: vi.fn().mockResolvedValue([])
    })

    render(<HadithReader goTo={{ bookId: 'muslim', hadithNumber: 3 }} />)

    expect(await screen.findByText('uçüncü hadis metni')).toBeInTheDocument()
    expect(getHadithByNumber).toHaveBeenCalledWith('muslim', 3)
  })

  it('does not render Tematik Hadis Fihristi tab and allows clicking Arabic words for fluent meal and breakdown', async () => {
    const getHadithByNumber = vi.fn().mockResolvedValue({
      book_id: 'bukhari',
      hadith_number: 1,
      section_number: 1,
      text_ar: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ',
      text_tr: 'Ameller ancak niyetlere göredir.'
    })
    const translateArabicText = vi.fn().mockResolvedValue({
      original_ar: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ',
      translation_tr: 'Ameller ancak niyetlere göredir.',
      word_by_word: [
        { word_ar: 'إِنَّمَا', meaning_tr: 'ancak, yalnız', source: 'Klasik Lügat' },
        { word_ar: 'الأَعْمَالُ', meaning_tr: 'ameller, işler', source: 'Klasik Lügat' },
        { word_ar: 'بِالنِّيَّاتِ', meaning_tr: 'niyetlerle', source: 'Klasik Lügat' }
      ],
      mufredat_notes: [],
      source: 'Hadis-i Şerîf Türkçe Meali (Yerel Kaynak)'
    })

    vi.stubGlobal('api', {
      listHadithBooks: vi.fn().mockResolvedValue([{ id: 'bukhari', title: 'Sahîh-i Buhârî', author: 'İmam Buhârî' }]),
      getHadithSections: vi.fn().mockResolvedValue([]),
      getHadiths: vi.fn().mockResolvedValue([]),
      getHadithByNumber,
      translateArabicText,
      searchDictionary: vi.fn().mockResolvedValue([]),
      searchMufredat: vi.fn().mockResolvedValue([]),
      isBookmarked: vi.fn().mockResolvedValue(false),
      listNotes: vi.fn().mockResolvedValue([])
    })

    render(<HadithReader goTo={{ bookId: 'bukhari', hadithNumber: 1 }} />)
    expect(screen.queryByRole('tab', { name: /Tematik Hadis Fihristi/i })).not.toBeInTheDocument()

    const analyzeBtn = await screen.findByRole('button', { name: /Hadisi Kelime Kelime Çözümle/i })
    fireEvent.click(analyzeBtn)

    expect(await screen.findByText(/Kelime Kelime Manaları \(3 kelime\)/i)).toBeInTheDocument()
    expect(translateArabicText).toHaveBeenCalled()
  })

  it('renders Imam Nawawi Forty hadiths tab with benefits and details', async () => {
    const listNawawiForty = vi.fn().mockResolvedValue([
      {
        hadith_no: 1,
        title_tr: 'Ameller Niyetlere Göredir',
        title_ar: 'إنما الأعمال بالنيات',
        narrator: 'Hz. Ömer (r.a.)',
        text_ar: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ',
        text_tr: 'Ameller ancak niyetlere göredir.',
        takhrij: 'Buhârî (1) ve Müslim (1907)',
        benefits_tr: 'İhlasın ve niyetin önemi.',
        book_ref_id: 'bukhari',
        book_ref_num: 1
      }
    ])

    vi.stubGlobal('api', {
      listHadithBooks: vi.fn().mockResolvedValue([{ id: 'bukhari', title: 'Sahîh-i Buhârî' }]),
      getHadithSections: vi.fn().mockResolvedValue([]),
      getHadiths: vi.fn().mockResolvedValue([]),
      listNawawiForty,
      isBookmarked: vi.fn().mockResolvedValue(false),
      listNotes: vi.fn().mockResolvedValue([])
    })

    render(<HadithReader />)
    fireEvent.click(screen.getByRole('tab', { name: /İmam Nevevî'nin Kırk Hadis'i/i }))

    expect(await screen.findByText('Ameller Niyetlere Göredir')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Hadisi ve Fıkhî Faydalarını İncele/i }))

    expect(await screen.findByText('İhlasın ve niyetin önemi.')).toBeInTheDocument()
    expect(screen.getByText(/Buhârî \(1\) ve Müslim \(1907\)/)).toBeInTheDocument()
  })

  it('renders Muttafaq Alayh badge and cross-collection references in reader', async () => {
    const getHadithByNumber = vi.fn().mockResolvedValue({
      book_id: 'bukhari',
      hadith_number: 1,
      section_number: 1,
      text_ar: 'حَدَّثَنَا عَبْدُ اللَّهِ قَالَ: قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ: إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ',
      text_tr: 'Ameller niyetlere göredir.'
    })
    const getHadithCrossReferences = vi.fn().mockResolvedValue({
      cluster_id: 'niyyah',
      title_tr: 'Ameller Niyetlere Göredir',
      is_muttafaq_alayh: true,
      matches: [
        { book_id: 'bukhari', hadith_number: 1, book_title: 'Sahîh-i Buhârî', notes_tr: null, text_tr: 'Buhari metni' },
        { book_id: 'muslim', hadith_number: 1907, book_title: 'Sahîh-i Müslim', notes_tr: 'Müslim lafzı farkı', text_tr: 'Müslim metni' }
      ]
    })

    vi.stubGlobal('api', {
      listHadithBooks: vi.fn().mockResolvedValue([{ id: 'bukhari', title: 'Sahîh-i Buhârî' }]),
      getHadithSections: vi.fn().mockResolvedValue([]),
      getHadiths: vi.fn().mockResolvedValue([]),
      getHadithByNumber,
      getHadithCrossReferences,
      getHadithMemorization: vi.fn().mockResolvedValue(null),
      isBookmarked: vi.fn().mockResolvedValue(false),
      listNotes: vi.fn().mockResolvedValue([])
    })

    render(<HadithReader goTo={{ bookId: 'bukhari', hadithNumber: 1 }} />)

    expect(await screen.findByText(/Müttefekun Aleyh/i)).toBeInTheDocument()
    expect(screen.getByText(/Sahîh-i Müslim No. 1907 ile Karşılaştır/i)).toBeInTheDocument()

    // Test cross reference comparison drawer
    fireEvent.click(screen.getByText(/Sahîh-i Müslim No. 1907 ile Karşılaştır/i))
    expect(await screen.findByText('Çapraz Rivayet ve Lafız Karşılaştırması')).toBeInTheDocument()
    expect(screen.getByText('Müslim lafzı farkı')).toBeInTheDocument()
  })

  it('renders cross matrix tab and displays ayah-hadith links', async () => {
    const listAllAyahHadithLinks = vi.fn().mockResolvedValue([
      {
        id: 1,
        surah: 1,
        ayah: 1,
        surah_name_tr: 'Fâtiha',
        ayah_text_uthmani: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
        book_id: 'bukhari',
        book_title: 'Sahîh-i Buhârî',
        hadith_number: 1,
        relationship_type: 'tefsir',
        note_tr: 'Besmele ile başlama hakkında rivayet',
        hadith_text_ar: 'حديث',
        hadith_text_tr: 'Hadis meali'
      }
    ])
    vi.stubGlobal('api', {
      listHadithBooks: vi.fn().mockResolvedValue([{ id: 'bukhari', title: 'Sahîh-i Buhârî' }]),
      getHadithSections: vi.fn().mockResolvedValue([]),
      getHadiths: vi.fn().mockResolvedValue([]),
      listAllAyahHadithLinks,
      listSurahs: vi.fn().mockResolvedValue([]),
      isBookmarked: vi.fn().mockResolvedValue(false),
      listNotes: vi.fn().mockResolvedValue([])
    })

    render(<HadithReader />)
    fireEvent.click(screen.getByRole('tab', { name: /Âyet ↔ Hadis Çapraz Matrisi/i }))

    expect(await screen.findByText('Besmele ile başlama hakkında rivayet')).toBeInTheDocument()
    expect(listAllAyahHadithLinks).toHaveBeenCalled()
  })

  it('groups sections under 10 Turkish classical umbrellas and translates English section names', async () => {
    vi.stubGlobal('api', {
      listHadithBooks: vi.fn().mockResolvedValue([
        { id: 'bukhari', title: 'Sahîh-i Buhârî', author: 'İmam Buhârî', total_hadiths: 7589 }
      ]),
      getHadithSections: vi.fn().mockResolvedValue([
        { section_number: 1, name: 'Revelation', hadith_first: 1, hadith_last: 7 },
        { section_number: 12, name: 'Fear Prayer', hadith_first: 942, hadith_last: 947 }
      ]),
      getHadiths: vi.fn().mockResolvedValue([
        {
          book_id: 'bukhari',
          hadith_number: 942,
          section_number: 12,
          text_ar: 'حَدَّثَنَا عَبْدُ اللَّهِ قَالَ قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ: إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ',
          text_tr: 'Ameller ancak niyetlere göredir.'
        }
      ]),
      isBookmarked: vi.fn().mockResolvedValue(false),
      listNotes: vi.fn().mockResolvedValue([])
    })

    render(<HadithReader />)
    const namazUmbrella = await screen.findByRole('button', { name: /Tahâret, Namaz & Cenâiz/i })
    fireEvent.click(namazUmbrella)
    expect(await screen.findByText(/Korku Namazı/i)).toBeInTheDocument()

    // Toggle "Sadece Türkçe" hides Arabic block while keeping Turkish translation visible
    fireEvent.click(screen.getByRole('button', { name: 'Sadece Türkçe' }))
    expect(screen.getByText('Ameller ancak niyetlere göredir.')).toBeInTheDocument()
  })

  it('supports Konulara Göre Çalış study tab and Prev/Next hadith stepping in detail view', async () => {
    const getHadithsForTopic = vi.fn().mockResolvedValue([
      {
        book_id: 'bukhari',
        hadith_number: 1,
        section_number: 1,
        text_ar: 'إنما الأعمال بالنيات',
        text_tr: 'Ameller niyetlere göredir.'
      },
      {
        book_id: 'muslim',
        hadith_number: 55,
        section_number: 1,
        text_ar: 'الدين النصيحة',
        text_tr: 'Din samimiyettir.'
      }
    ])
    vi.stubGlobal('api', {
      listHadithBooks: vi.fn().mockResolvedValue([
        { id: 'bukhari', title: 'Sahîh-i Buhârî', total_hadiths: 7589 },
        { id: 'muslim', title: 'Sahîh-i Müslim', total_hadiths: 7563 }
      ]),
      getHadithSections: vi.fn().mockResolvedValue([]),
      getHadiths: vi.fn().mockResolvedValue([]),
      getHadithsForTopic,
      searchHadithsPage: vi.fn().mockResolvedValue({ items: [], total: 0, page: 0, pageSize: 20 }),
      isBookmarked: vi.fn().mockResolvedValue(false),
      listNotes: vi.fn().mockResolvedValue([])
    })

    render(<HadithReader />)
    fireEvent.click(screen.getByRole('tab', { name: /Konulara Göre Çalış/i }))
    fireEvent.click(await screen.findByRole('button', { name: /İman, Tevhid ve İhlas/i }))

    expect(await screen.findByText('Ameller niyetlere göredir.')).toBeInTheDocument()
    expect(screen.getByText('Din samimiyettir.')).toBeInTheDocument()

    // Enter detail view on first hadith and step to next hadith
    const detailButtons = screen.getAllByRole('button', { name: /Derin İncele/i })
    fireEvent.click(detailButtons[0])
    expect(await screen.findByText('1 / 2')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Sonraki →' }))
    expect(await screen.findByText('2 / 2')).toBeInTheDocument()
    expect(screen.getByText('Din samimiyettir.')).toBeInTheDocument()
  })
})
