export type SahabeCategory = 'hulefa' | 'asere' | 'hanim' | 'komutan' | 'ilim' | 'ilkler'

export interface SahabeTimelineItem {
  period: string
  title: string
  detail: string
}

export interface SahabeProfile {
  id: string
  name: string
  nameAr: string
  epithet: string
  category: SahabeCategory
  tags: string[]
  lifespan: string
  conversion: string
  tribe: string
  oneLiner: string
  quote?: {
    text: string
    context: string
  }
  sections: {
    lifeAndIslam: string
    historicalRole: string
    scholarlyLegacy: string
    characterAndLegacy: string
  }
  milestones: SahabeTimelineItem[]
  hadithSearchTerms: string[]
  relatedIds: string[]
  classicalSources: string[]
  tdvSlug: string
}

export const SAHABE_CATEGORIES: { id: 'all' | SahabeCategory; label: string; shortLabel: string }[] = [
  { id: 'all', label: 'Tümü', shortLabel: 'Tümü' },
  { id: 'hulefa', label: 'Hulefâ-yi Râşidîn', shortLabel: 'Dört Halife' },
  { id: 'asere', label: 'Aşere-i Mübeşşere', shortLabel: 'Aşere-i Mübeşşere' },
  { id: 'hanim', label: 'Hanım Sahabeler', shortLabel: 'Hanım Sahabeler' },
  { id: 'komutan', label: 'Komutanlar & Kahramanlar', shortLabel: 'Komutanlar' },
  { id: 'ilim', label: 'İlim, Kur’an & Hadis', shortLabel: 'İlim & Kur’an' },
  { id: 'ilkler', label: 'İlkler & Semboller', shortLabel: 'İlkler & Semboller' }
]
