import { SAHABE_PART_1 } from './sahabePart1'
import { SAHABE_PART_2 } from './sahabePart2'
import { SAHABE_PART_3 } from './sahabePart3'
import { SAHABE_PART_4 } from './sahabePart4'
import { SAHABE_PART_5 } from './sahabePart5'
import { SAHABE_PART_6 } from './sahabePart6'
import { SAHABE_PART_7 } from './sahabePart7'
import { SAHABE_PART_8 } from './sahabePart8'
import { SAHABE_PART_9 } from './sahabePart9'
import { SAHABE_PART_10 } from './sahabePart10'
import { SAHABE_CATEGORIES, type SahabeCategory, type SahabeProfile } from './sahabeTypes'

export { SAHABE_CATEGORIES, type SahabeCategory, type SahabeProfile }

export const SAHABE_LIST: SahabeProfile[] = [
  ...SAHABE_PART_1,
  ...SAHABE_PART_2,
  ...SAHABE_PART_3,
  ...SAHABE_PART_4,
  ...SAHABE_PART_5,
  ...SAHABE_PART_6,
  ...SAHABE_PART_7,
  ...SAHABE_PART_8,
  ...SAHABE_PART_9,
  ...SAHABE_PART_10
]

const SAHABE_BY_ID = new Map<string, SahabeProfile>(SAHABE_LIST.map((s) => [s.id, s]))

export function getSahabeById(id: string): SahabeProfile | undefined {
  return SAHABE_BY_ID.get(id)
}

function normalizeTrSearch(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[‘’'`´.,-]/g, ' ')
    .replace(/ı/g, 'i')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u')
    .replace(/\b(hz|b|bin|ibn|bint)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function filterSahabeList(
  query: string,
  category: 'all' | SahabeCategory = 'all'
): SahabeProfile[] {
  const q = normalizeTrSearch(query)
  return SAHABE_LIST.filter((item) => {
    if (category !== 'all' && item.category !== category) return false
    if (!q) return true
    const haystack = normalizeTrSearch(
      [
        item.name,
        item.nameAr,
        item.epithet,
        item.tribe,
        item.oneLiner,
        item.tags.join(' '),
        item.hadithSearchTerms.join(' '),
        item.milestones.map((m) => m.title).join(' ')
      ].join(' ')
    )
    const tokens = q.split(' ').filter(Boolean)
    return tokens.every((tok) => haystack.includes(tok))
  })
}

export function getSahabeCategoryLabel(category: SahabeCategory): string {
  return SAHABE_CATEGORIES.find((c) => c.id === category)?.label ?? category
}

export function getTdvUrl(slug: string): string {
  return `https://islamansiklopedisi.org.tr/${slug}`
}
