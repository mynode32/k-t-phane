/**
 * İSNAD Atıf Sistemi (2. Edisyon) uyumlu akademik dipnot ve künye üreticisi.
 * Kur'an âyetleri, tefsir kaynakları ve hadis rivayetleri için standart Türkçe akademik atıf üretir.
 */

const HADITH_ISNAD_SHORT: Record<string, string> = {
  bukhari: 'Buhârî',
  muslim: 'Müslim',
  tirmidhi: 'Tirmizî',
  abudawud: 'Ebû Dâvûd',
  nasai: 'Nesâî',
  ibnmajah: 'İbn Mâce',
  malik: "Mâlik, el-Muvatta'",
  'musnad-ahmad': 'Ahmed b. Hanbel, el-Müsned',
  'sunan-al-darimi': 'Dârimî',
  'riyad-al-salihin': 'Nevevî, Riyâzü’s-sâlihîn',
  'mishkat-al-masabih': 'Hatîb et-Tebrîzî, Mişkâtü’l-mesâbîh',
  'nawawi40': 'Nevevî, el-Erbaûn'
}

export function formatIsnadAyah(surahName: string | undefined, surah: number, ayah: number): string {
  const name = surahName?.trim()
  return name ? `${name} ${surah}/${ayah}.` : `Kur'ân-ı Kerîm ${surah}/${ayah}.`
}

export function formatIsnadTafsir(params: {
  author?: string | null
  title: string
  surahName?: string
  surah: number
  ayahFrom: number
  ayahTo?: number
  originUrl?: string | null
}): string {
  const authorPart = params.author?.trim() ? `${params.author.trim()}, ` : ''
  const titlePart = params.title.trim()
  const ayahRange =
    params.ayahTo && params.ayahTo > params.ayahFrom
      ? `${params.ayahFrom}-${params.ayahTo}`
      : String(params.ayahFrom)
  const surahRef = params.surahName?.trim()
    ? `${params.surahName.trim()} ${params.surah}/${ayahRange}`
    : `${params.surah}/${ayahRange}`
  const base = `${authorPart}${titlePart}, ${surahRef}.`
  return params.originUrl ? `${base} (${params.originUrl})` : base
}

export function formatIsnadHadith(params: {
  bookId: string
  bookTitle?: string | null
  sectionName?: string | null
  hadithNumber: number
  gradeLabel?: string | null
}): string {
  const shortBook = HADITH_ISNAD_SHORT[params.bookId] ?? params.bookTitle?.trim() ?? params.bookId
  const section = params.sectionName?.trim()
  const base = section
    ? `${shortBook}, "${section}", ${params.hadithNumber}.`
    : `${shortBook}, Hadis No: ${params.hadithNumber}.`
  return params.gradeLabel?.trim() ? `${base} [${params.gradeLabel.trim()}]` : base
}
