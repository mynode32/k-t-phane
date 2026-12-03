import { MECELLE_PART_1 } from './part1'
import { MECELLE_PART_2 } from './part2'
import { MECELLE_PART_3 } from './part3'
import { MECELLE_PART_4 } from './part4'
import { MECELLE_CATEGORIES, type MecelleArticle, type MecelleCategoryId } from './types'

export * from './types'

export const MECELLE_100_ARTICLES: MecelleArticle[] = [
  ...MECELLE_PART_1,
  ...MECELLE_PART_2,
  ...MECELLE_PART_3,
  ...MECELLE_PART_4
]

export function getMecelleArticle(no: number): MecelleArticle | undefined {
  return MECELLE_100_ARTICLES.find((a) => a.no === no)
}

export function getMecelleCategoryTitle(id: MecelleCategoryId): string {
  return MECELLE_CATEGORIES.find((c) => c.id === id)?.title ?? id
}

export function buildMecelleBookletMarkdown(articles: MecelleArticle[] = MECELLE_100_ARTICLES): string {
  const lines: string[] = [
    '# Mecelle-i Ahkâm-ı Adliyye — 100 Küllî Kâide Şerhli Kitapçığı',
    '',
    '> **Kaynak Çizgisi:** Ahmed Cevdet Paşa & Mecelle Cemiyeti · Ali Haydar Efendi (*Dürerü’l-Hükkâm*) · Ahmed ez-Zerkâ (*Şerhu’l-Kavâidi’l-Fıkhiyye*)',
    `> **Kapsam:** ${articles.length} Madde (Tek tek Arapça harekeli metin, okunuş, Osmanlıca aslı, güncel Türkçe, delil, şerh, klasik/güncel örnekler, istisnalar ve kardeş maddeler)`,
    '',
    '---',
    ''
  ]

  for (const a of articles) {
    lines.push(`## Madde ${a.no} — ${a.ottoman}`)
    lines.push('')
    lines.push(`**Arapça Kâide:** ${a.arabic}`)
    lines.push(`**Okunuşu:** *${a.translit}*`)
    lines.push(`**Güncel Türkçe:** ${a.turkish}`)
    lines.push(`**Kategori:** ${getMecelleCategoryTitle(a.category)}`)
    lines.push('')
    lines.push(`- **Şer’î Delil:** ${a.evidence}`)
    lines.push(`- **Detaylı Şerh:** ${a.commentary}`)
    lines.push(`- **Klasik Fıkıh Örneği:** ${a.examples.classic}`)
    lines.push(`- **Günümüz Hayatı Örneği:** ${a.examples.modern}`)
    lines.push(`- **İstisnası / Sınırı:** ${a.exception}`)
    if (a.related.length > 0) {
      lines.push(`- **Kardeş Maddeler:** ${a.related.map((n) => `Madde ${n}`).join(', ')}`)
    }
    lines.push('')
    lines.push('---')
    lines.push('')
  }

  return lines.join('\n')
}
