// @vitest-environment jsdom
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { formatIsnadAyah, formatIsnadHadith, formatIsnadTafsir } from '../../src/renderer/src/utils/isnadCitation'
import { AyahDossierModal } from '../../src/renderer/src/components/AyahDossierModal'

describe('Phase 2: İSNAD 2 citations & Ayah Dossier (Passage Guide)', () => {
  it('formats standard İSNAD 2 citations for ayah, tafsir, and hadith', () => {
    expect(formatIsnadAyah('el-Bakara', 2, 255)).toBe('el-Bakara 2/255.')
    expect(
      formatIsnadTafsir({
        author: 'Taberî',
        title: "Câmiu'l-Beyân",
        surahName: 'el-Bakara',
        surah: 2,
        ayahFrom: 255
      })
    ).toBe("Taberî, Câmiu'l-Beyân, el-Bakara 2/255.")
    expect(
      formatIsnadHadith({
        bookId: 'bukhari',
        sectionName: 'İman',
        hadithNumber: 1
      })
    ).toBe('Buhârî, "İman", 1.')
  })

  it('renders a unified Ayah Dossier combining meals, asbab, hadiths, words, and tafsirs', async () => {
    vi.stubGlobal('api', {
      getMealsForAyah: vi.fn().mockResolvedValue([
        { source_id: 'diyanet', title: 'Diyanet İşleri', translator: 'Diyanet', text: 'Rahmân ve Rahîm olan Allah’ın adıyla.' }
      ]),
      getTafsirsForAyah: vi.fn().mockResolvedValue([
        {
          source_id: 'tr-tefsir-taberi',
          title: 'Taberî Tefsiri',
          author: 'Taberî',
          language: 'tr',
          surah: 1,
          ayah_from: 1,
          ayah_to: 1,
          text: 'Besmele her hayırlı işin başlangıcıdır.'
        }
      ]),
      getAsbabAlNuzul: vi.fn().mockResolvedValue([
        { id: 1, surah: 1, ayah_from: 1, ayah_to: 1, source: 'Vâhidî', text_ar: '', text_tr: 'Fâtiha sûresinin iniş açıklaması.' }
      ]),
      getHadithsForAyah: vi.fn().mockResolvedValue([
        {
          id: 1,
          surah: 1,
          ayah: 1,
          surah_name_tr: 'Fâtiha',
          ayah_text_uthmani: 'بِسْمِ اللَّهِ',
          book_id: 'bukhari',
          book_title: 'Sahîh-i Buhârî',
          hadith_number: 1,
          relationship_type: 'tefsir',
          note_tr: 'Niyet ve besmele irtibatı',
          hadith_text_ar: '',
          hadith_text_tr: 'Ameller niyetlere göredir.'
        }
      ]),
      getWordInfo: vi.fn().mockResolvedValue({
        segments: [{ segment_position: 1, text_ar: 'بِسْمِ', pos: 'N', root: 'سمو', lemma: 'اسْم' }],
        gloss_en: 'In the name',
        transliteration: 'bismi',
        meaning_tr: 'adıyla'
      })
    })

    const onClose = vi.fn()
    render(
      <AyahDossierModal
        surah={1}
        ayah={1}
        surahName="Fâtiha"
        ayahText="بِسْمِ اللَّهِ"
        ayahTranslation="Rahmân ve Rahîm olan Allah'ın adıyla."
        onClose={onClose}
      />
    )

    expect(await screen.findByText('Taberî Tefsiri')).toBeInTheDocument()
    expect(screen.getByText('Besmele her hayırlı işin başlangıcıdır.')).toBeInTheDocument()
    expect(screen.getByText('Fâtiha sûresinin iniş açıklaması.')).toBeInTheDocument()
    expect(screen.getByText('Ameller niyetlere göredir.')).toBeInTheDocument()
    expect(screen.getAllByText('سمو').length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: 'Markdown İndir' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'İSNAD Kopyala' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Âyet dosyasını kapat' }))
    expect(onClose).toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
