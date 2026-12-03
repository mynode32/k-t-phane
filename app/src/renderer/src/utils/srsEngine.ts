// Aralıklı Tekrar (SRS — Spaced Repetition) Motoru (1g → 3g → 7g → 21g → 45g)

export interface SrsWordCard {
  id: string // `${surah}:${root}`
  surah: number
  surahName: string
  wordAr: string
  root: string
  meaningTr: string
  ayah: number
  box: number // 0..4
  nextReviewAt: string // ISO date
  reviews: number
  lastReviewedAt?: string
}

export const SRS_SETTING_KEY = 'sure_calis:srs_v1'
const INTERVAL_DAYS = [1, 3, 7, 21, 45]

export function parseSrsDeck(raw: string | null): SrsWordCard[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as SrsWordCard[]) : []
  } catch {
    return []
  }
}

export function createSrsCard(params: {
  surah: number
  surahName: string
  wordAr: string
  root: string
  meaningTr: string
  ayah: number
}): SrsWordCard {
  const now = new Date()
  return {
    id: `${params.surah}:${params.root}`,
    surah: params.surah,
    surahName: params.surahName,
    wordAr: params.wordAr,
    root: params.root,
    meaningTr: params.meaningTr,
    ayah: params.ayah,
    box: 0,
    nextReviewAt: now.toISOString(),
    reviews: 0
  }
}

export function reviewSrsCard(
  card: SrsWordCard,
  quality: 'hard' | 'good' | 'easy',
  now = new Date()
): SrsWordCard {
  let nextBox = card.box
  if (quality === 'hard') nextBox = 0
  else if (quality === 'good') nextBox = Math.min(INTERVAL_DAYS.length - 1, card.box + 1)
  else nextBox = Math.min(INTERVAL_DAYS.length - 1, card.box + 2)

  const days = quality === 'hard' ? 1 : INTERVAL_DAYS[nextBox]
  const nextDate = new Date(now.getTime() + days * 86400000)

  return {
    ...card,
    box: nextBox,
    reviews: card.reviews + 1,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextDate.toISOString()
  }
}

export function getDueSrsCards(deck: SrsWordCard[], now = new Date()): SrsWordCard[] {
  const nowMs = now.getTime()
  return deck
    .filter((c) => new Date(c.nextReviewAt).getTime() <= nowMs)
    .sort((a, b) => new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime())
}
