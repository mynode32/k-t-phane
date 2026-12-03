export type TajweedRule = 'qalqalah' | 'ghunnah' | 'madd' | 'iqlab' | 'ikhfa' | 'none'

export interface TajweedSegment {
  text: string
  rule: TajweedRule
}

export const TAJWEED_LEGEND: { rule: Exclude<TajweedRule, 'none'>; label: string; colorClass: string; dotColor: string; desc: string }[] = [
  {
    rule: 'ghunnah',
    label: 'Gunne',
    colorClass: 'text-emerald-600 dark:text-emerald-400',
    dotColor: '#10b981',
    desc: 'Şeddeli nûn (نّ) ve mîm (مّ)'
  },
  {
    rule: 'qalqalah',
    label: 'Kalkale',
    colorClass: 'text-amber-600 dark:text-amber-400',
    dotColor: '#f59e0b',
    desc: 'Cezmli ق ط ب ج د harfleri'
  },
  {
    rule: 'madd',
    label: 'Med',
    colorClass: 'text-sky-600 dark:text-sky-400',
    dotColor: '#0ea5e9',
    desc: 'Med işareti (ٓ / آ) ve asar (ٰ)'
  },
  {
    rule: 'iqlab',
    label: 'İklâb',
    colorClass: 'text-violet-600 dark:text-violet-400',
    dotColor: '#8b5cf6',
    desc: 'Sâkin nûn / tenvin + ب'
  },
  {
    rule: 'ikhfa',
    label: 'İhfâ / İdğâm',
    colorClass: 'text-rose-600 dark:text-rose-400',
    dotColor: '#f43f5e',
    desc: 'Sâkin nûn / tenvin + ihfâ/idğâm harfleri'
  }
]

const QALQALAH_LETTERS = new Set(['ق', 'ط', 'ب', 'ج', 'د'])
const IKHFA_IDGHAM_LETTERS = new Set([
  'ت', 'ث', 'ج', 'د', 'ذ', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ف', 'ق', 'ك',
  'ي', 'ر', 'م', 'ل', 'و', 'ن'
])
const SUKUN_MARKS = new Set(['\u0652', '\u06E1']) // sukûn or Uthmani small high dotless head of khah
const SHADDAH = '\u0651'
const MADD_MARKS = new Set(['\u0653', '\u0670']) // maddah above, superscript alef
const TANWIN_MARKS = new Set(['\u064B', '\u064C', '\u064D'])
const COMBINING_RE = /[\u064B-\u065F\u0670\u06D6-\u06ED]/

/**
 * Splits an Arabic Uthmani word or phrase into grapheme clusters (base letter + combining marks)
 * and tags each cluster with its primary Tajweed rule for color-coded Mushaf rendering.
 */
export function tokenizeTajweed(text: string): TajweedSegment[] {
  if (!text) return []

  // Group into base-char + combining diacritics clusters
  const clusters: { base: string; marks: string; full: string }[] = []
  for (const ch of text) {
    if (COMBINING_RE.test(ch) && clusters.length > 0) {
      const last = clusters[clusters.length - 1]
      last.marks += ch
      last.full += ch
    } else {
      clusters.push({ base: ch, marks: '', full: ch })
    }
  }

  const rawRules: TajweedRule[] = clusters.map((c, idx) => {
    const { base, marks } = c

    // 1. Maddah / Dagger Alif / Alif Maddah
    if (base === 'آ' || [...marks].some((m) => MADD_MARKS.has(m))) {
      return 'madd'
    }

    // 2. Ghunnah: Shaddah on Noon or Meem
    if ((base === 'ن' || base === 'م') && marks.includes(SHADDAH)) {
      return 'ghunnah'
    }

    // 3. Qalqalah: Qalqalah letter with Sukun
    if (QALQALAH_LETTERS.has(base) && [...marks].some((m) => SUKUN_MARKS.has(m))) {
      return 'qalqalah'
    }

    // 4. Noon Sakinah or Tanwin lookahead for Iqlab / Ikhfa / Idgham
    const isNoonSakinah = base === 'ن' && ([...marks].some((m) => SUKUN_MARKS.has(m)) || marks === '')
    const hasTanwin = [...marks].some((m) => TANWIN_MARKS.has(m))
    if (isNoonSakinah || hasTanwin) {
      // Find next non-space Arabic base letter
      let nextBase = ''
      for (let j = idx + 1; j < clusters.length; j++) {
        const nb = clusters[j].base
        if (nb.trim() === '' || nb === 'ا' || nb === 'ٱ') continue
        nextBase = nb
        break
      }
      if (nextBase === 'ب') return 'iqlab'
      if (nextBase && IKHFA_IDGHAM_LETTERS.has(nextBase)) return 'ikhfa'
    }

    return 'none'
  })

  // Merge adjacent segments with the same rule
  const merged: TajweedSegment[] = []
  for (let i = 0; i < clusters.length; i++) {
    const rule = rawRules[i]
    const full = clusters[i].full
    if (merged.length > 0 && merged[merged.length - 1].rule === rule) {
      merged[merged.length - 1].text += full
    } else {
      merged.push({ text: full, rule })
    }
  }
  return merged
}

export function getTajweedClass(rule: TajweedRule): string {
  switch (rule) {
    case 'ghunnah':
      return 'text-emerald-600 dark:text-emerald-400'
    case 'qalqalah':
      return 'text-amber-600 dark:text-amber-400'
    case 'madd':
      return 'text-sky-600 dark:text-sky-400'
    case 'iqlab':
      return 'text-violet-600 dark:text-violet-400'
    case 'ikhfa':
      return 'text-rose-600 dark:text-rose-400'
    default:
      return ''
  }
}

export function toArabicIndicDigits(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']
  return String(num)
    .split('')
    .map((d) => digits[Number(d)] ?? d)
    .join('')
}
