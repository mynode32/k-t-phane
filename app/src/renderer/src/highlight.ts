/**
 * Arama sonuçlarında eşleşen terimi vurgulamak için normalize eden yardımcı.
 *
 * Kaynak metin ASLA değiştirilmez: vurgulama yalnızca gösterim katmanında
 * yapılır. Arama indeksiyle aynı mantık kullanılır (hareke sil, elif/ye/te
 * varyantlarını sadeleştir) ve buna ek olarak Türkçe harfler katlanır, böylece
 * "şukür" yazan kullanıcı "şükür" metninde de eşleşme görür.
 */

/** Harekeler, tatvîl ve Kur'an vakıf işaretleri. */
const COMBINING_MARKS = new Set<string>([
  ...Array.from({ length: 0x0652 - 0x064b + 1 }, (_, i) => String.fromCharCode(0x064b + i)),
  '\u0670',
  '\u0640',
  ...Array.from({ length: 0x06ed - 0x06d6 + 1 }, (_, i) => String.fromCharCode(0x06d6 + i))
])

const FOLDED_CHARS: Record<string, string> = {
  // Arapça varyantlar
  '\u0622': '\u0627', // آ
  '\u0623': '\u0627', // أ
  '\u0625': '\u0627', // إ
  '\u0671': '\u0627', // ٱ
  '\u0649': '\u064a', // ى
  '\u0629': '\u0647', // ة
  // Türkçe harf katlaması
  'ı': 'i',
  'İ': 'i',
  'ş': 's',
  'Ş': 's',
  'ğ': 'g',
  'Ğ': 'g',
  'ç': 'c',
  'Ç': 'c',
  'ö': 'o',
  'Ö': 'o',
  'ü': 'u',
  'Ü': 'u'
}

interface Folded {
  text: string
  /** folded[i] → orijinal metindeki karakter indeksi. */
  map: number[]
}

function fold(text: string): Folded {
  let out = ''
  const map: number[] = []
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (COMBINING_MARKS.has(ch)) continue
    out += FOLDED_CHARS[ch] ?? ch.toLowerCase()
    map.push(i)
  }
  return { text: out, map }
}

export interface MatchSegment {
  text: string
  match: boolean
}

/** Son eşleşen harften sonra gelen harekeleri de vurguya dahil eder. */
function extendOverMarks(text: string, end: number): number {
  let out = end
  while (out < text.length && COMBINING_MARKS.has(text[out])) out++
  return out
}

/** Sorguyu, vurgulanacak tek karakterli kısa parçacıkları atarak terimlere böler. */
function queryTerms(query: string): string[] {
  return query
    .trim()
    .split(/\s+/)
    .map((term) => term.replace(/^["'(\[]+|["')\]]+$/g, ''))
    .filter((term) => fold(term).text.length >= 2)
}

/**
 * Metni, sorgu terimlerinin denk geldiği (match: true) ve denk gelmediği
 * parçalara böler. Hiç terim yoksa tek parça döner.
 */
export function highlightSegments(text: string, query: string): MatchSegment[] {
  if (!text) return []
  const terms = queryTerms(query)
  if (terms.length === 0) return [{ text, match: false }]

  const { text: folded, map } = fold(text)
  const ranges: Array<[number, number]> = []
  for (const term of terms) {
    const needle = fold(term).text
    if (needle.length < 2) continue
    let from = 0
    for (;;) {
      const at = folded.indexOf(needle, from)
      if (at === -1) break
      ranges.push([map[at], extendOverMarks(text, map[at + needle.length - 1] + 1)])
      from = at + needle.length
    }
  }
  if (ranges.length === 0) return [{ text, match: false }]

  ranges.sort((a, b) => a[0] - b[0])
  const merged: Array<[number, number]> = []
  for (const range of ranges) {
    const last = merged[merged.length - 1]
    if (last && range[0] <= last[1]) {
      last[1] = Math.max(last[1], range[1])
    } else {
      merged.push([range[0], range[1]])
    }
  }

  const segments: MatchSegment[] = []
  let cursor = 0
  for (const [start, end] of merged) {
    if (start > cursor) segments.push({ text: text.slice(cursor, start), match: false })
    segments.push({ text: text.slice(start, end), match: true })
    cursor = end
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), match: false })
  return segments
}

export function hasMatch(text: string, query: string): boolean {
  return highlightSegments(text, query).some((segment) => segment.match)
}
