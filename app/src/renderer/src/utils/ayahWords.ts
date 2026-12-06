const ARABIC_LETTER_RE = /[\u0621-\u064A\u0671]/
const DIACRITICS_RE = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g

export interface AyahWordToken {
  text: string
  /** 1-based word_position in word_morphology, or null for pause/ornament marks */
  position: number | null
  /** Target surah/ayah for morphology lookup (1:1 for prepended Besmele) */
  targetSurah: number
  targetAyah: number
}

function stripDiacritics(token: string): string {
  return token.replace(DIACRITICS_RE, '').replace(/ٱ/g, 'ا')
}

function hasPrependedBesmele(tokens: string[], surah: number, ayah: number): boolean {
  if (surah <= 1 || surah === 9 || ayah !== 1 || tokens.length < 5) return false
  return (
    stripDiacritics(tokens[0]) === 'بسم' &&
    stripDiacritics(tokens[1]) === 'الله' &&
    stripDiacritics(tokens[2]) === 'الرحمن' &&
    stripDiacritics(tokens[3]) === 'الرحيم'
  )
}

/**
 * Removes the prepended 4-word Besmele from Ayah 1 of surahs 2..114 (except 9),
 * so Mushaf/Ayah headers can render a single centered Besmele without duplicating it.
 */
export function stripLeadingBasmala(text: string, surah: number, ayah: number): string {
  const raw = text.trim().split(/\s+/).filter(Boolean)
  if (hasPrependedBesmele(raw, surah, ayah)) {
    return raw.slice(4).join(' ')
  }
  return text
}

/**
 * Splits Uthmani ayah text into display tokens with exact 1-based morphology
 * word positions. Skips Quranic pause marks (ۖ ۗ ۛ ۚ ۙ ۘ ۞ ۩) and maps
 * prepended Besmele on surahs 2..114 (except 9) to 1:1 (positions 1..4) so
 * actual ayah words stay aligned with word_morphology & word_translations_tr.
 */
export function tokenizeAyahWords(
  text: string,
  surah: number,
  ayah: number,
  excludePrependedBesmele = false
): AyahWordToken[] {
  const raw = text.trim().split(/\s+/).filter(Boolean)
  const besmelePrefix = hasPrependedBesmele(raw, surah, ayah)
  const result: AyahWordToken[] = []
  let pos = 0

  for (let i = 0; i < raw.length; i++) {
    const token = raw[i]
    if (besmelePrefix && i < 4) {
      if (!excludePrependedBesmele) {
        result.push({
          text: token,
          position: i + 1,
          targetSurah: 1,
          targetAyah: 1
        })
      }
      continue
    }

    if (!ARABIC_LETTER_RE.test(token)) {
      result.push({
        text: token,
        position: null,
        targetSurah: surah,
        targetAyah: ayah
      })
      continue
    }

    pos += 1
    result.push({
      text: token,
      position: pos,
      targetSurah: surah,
      targetAyah: ayah
    })
  }

  return result
}
