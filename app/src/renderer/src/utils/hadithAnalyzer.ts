export type HadithGradeLevel = 'sahih' | 'hasan' | 'daif' | 'unknown'

export interface HadithGradeInfo {
  level: HadithGradeLevel
  label: string
  detail: string
  badgeClass: string
}

export interface ParsedIsnadMatn {
  hasIsnad: boolean
  isnadAr: string
  matnAr: string
  narrators: string[]
}

/**
 * Derives authentic classical grading metadata for a hadith based on its
 * collection authority and explicit grading notes inside Arabic/Turkish text.
 */
export function classifyHadithGrade(
  bookId: string,
  textAr?: string | null,
  textTr?: string | null
): HadithGradeInfo {
  const id = (bookId || '').toLowerCase()
  const combined = `${textAr ?? ''} ${textTr ?? ''}`

  if (id.includes('bukhari') || id.includes('buhari')) {
    return {
      level: 'sahih',
      label: 'Sahîh · Buhârî',
      detail: 'Sahîh-i Buhârî — İcmâ ile en sahîh hadis kaynağı',
      badgeClass: 'border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
    }
  }
  if (id.includes('muslim')) {
    return {
      level: 'sahih',
      label: 'Sahîh · Müslim',
      detail: 'Sahîh-i Müslim — Sahîhayn',
      badgeClass: 'border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
    }
  }
  if (id.includes('nawawi') || id.includes('nevevi') || id.includes('qudsi') || id.includes('riyad')) {
    return {
      level: 'sahih',
      label: 'Sahîh / Müntehab',
      detail: 'Seçilmiş güvenilir rivayet derlemesi',
      badgeClass: 'border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
    }
  }
  if (id.includes('malik') || id.includes('muwatta')) {
    return {
      level: 'sahih',
      label: 'Muvatta · Güçlü',
      detail: 'İmam Mâlik — Muvatta',
      badgeClass: 'border-teal-600/40 bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
    }
  }

  // Explicit grading clues in text (Tirmizî, Ebû Dâvûd, İbn Mâce, Nesâî, Ahmed)
  if (/متفق عليه|Müttefekun Aleyh/i.test(combined)) {
    return {
      level: 'sahih',
      label: 'Müttefekun Aleyh',
      detail: 'Buhârî ve Müslim ittifakıyla sahîh',
      badgeClass: 'border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
    }
  }
  if (/حسن صحيح|Hasen-Sahîh|Hasen Sahîh/i.test(combined)) {
    return {
      level: 'sahih',
      label: 'Hasen-Sahîh',
      detail: 'Metin içi tahric hükmü: Hasen-Sahîh',
      badgeClass: 'border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
    }
  }
  if (/ضعيف|Zayıf|Münker|Mevzû|موضوع/i.test(combined)) {
    return {
      level: 'daif',
      label: 'Zayıf / Tahkîk Gerekli',
      detail: 'Metin içi değerlendirme uyarısı tespit edildi',
      badgeClass: 'border-amber-600/40 bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300'
    }
  }
  if (/حديث حسن|Hasen/i.test(combined)) {
    return {
      level: 'hasan',
      label: 'Hasen',
      detail: 'Hasen derecesinde rivayet',
      badgeClass: 'border-sky-600/40 bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
    }
  }
  if (/حديث صحيح|Sahîh/i.test(combined)) {
    return {
      level: 'sahih',
      label: 'Sahîh',
      detail: 'Sahîh derecesinde rivayet',
      badgeClass: 'border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
    }
  }

  // Remaining Kutub al-Sitta / Tis'a collections default to Hasen/Makbul unless flagged
  if (
    id.includes('abudawud') ||
    id.includes('tirmidhi') ||
    id.includes('nasai') ||
    id.includes('ibnmajah') ||
    id.includes('darimi') ||
    id.includes('ahmad')
  ) {
    return {
      level: 'hasan',
      label: 'Kütüb-i Tis’a',
      detail: 'Sünen / Müsned rivayeti — tahricle birlikte değerlendirilir',
      badgeClass: 'border-sky-600/30 bg-sky-50/70 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300'
    }
  }

  return {
    level: 'unknown',
    label: 'Rivâyet',
    detail: 'Klasik hadis kaynağı',
    badgeClass: 'border-stone-300 bg-stone-100 text-stone-700'
  }
}

/**
 * Separates the Arabic isnad (transmission chain) from the prophetic matn (main text)
 * and extracts individual narrator segments for visual inspection.
 */
export function splitIsnadAndMatn(textAr: string): ParsedIsnadMatn {
  const clean = (textAr || '').trim()
  if (!clean || clean.length < 30) {
    return { hasIsnad: false, isnadAr: '', matnAr: clean, narrators: [] }
  }

  // Common boundary markers where the Prophet's saying or Companion's report begins
  const matnStartPatterns = [
    /(?:قَالَ|قَالَتْ|يَقُولُ)\s+(?:رَسُولُ اللَّهِ|النَّبِيُّ|رَسُولَ اللَّهِ)/,
    /(?:أَنَّ رَسُولَ اللَّهِ|أَنَّ النَّبِيَّ|سَمِعْتُ رَسُولَ اللَّهِ|سَمِعْتُ النَّبِيَّ|كَانَ رَسُولُ اللَّهِ|كَانَ النَّبِيُّ)/,
    /رَضِيَ اللَّهُ عَنْهُ[^\s]*\s*[،,]?\s*(?:قَالَ|أَنَّ|قَالَتْ)/,
    /رضي الله عنه[^\s]*\s*[،,]?\s*(?:قال|أن|قالت)/
  ]

  let splitIdx = -1
  for (const re of matnStartPatterns) {
    const m = re.exec(clean)
    if (m && m.index > 15 && m.index < clean.length * 0.72) {
      splitIdx = m.index
      break
    }
  }

  if (splitIdx < 0) {
    return { hasIsnad: false, isnadAr: '', matnAr: clean, narrators: [] }
  }

  const isnadAr = clean.slice(0, splitIdx).trim()
  const matnAr = clean.slice(splitIdx).trim()

  // Extract narrator chain pieces split by classical transmission verbs
  const narrators = isnadAr
    .split(/(?:حَدَّثَنَا|حَدَّثَنِي|أَخْبَرَنَا|أَخْبَرَنِي|عَنْ|حدثنا|أخبرنا|عن)\s+/)
    .map((s) => s.replace(/[،,:؛\.]+$/g, '').trim())
    .filter((s) => s.length >= 3 && s.length <= 65)
    .slice(0, 12)

  return {
    hasIsnad: narrators.length >= 2,
    isnadAr,
    matnAr,
    narrators
  }
}
