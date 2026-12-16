export interface SurahLectureHighlight {
  title: string
  teaser: string
  fullStory: string
  timestampSec?: number
}

export interface SurahLectureSection {
  ayahLabel: string
  timestampSec: number
  title: string
  summary: string
  highlights: SurahLectureHighlight[]
}

export interface SurahScholarLecture {
  id: string
  surah: number
  lessonNo?: number
  ayahRange?: string
  scholarId: string
  scholarName: string
  scholarTitle: string
  videoId: string
  videoTitle: string
  channelName: string
  durationMinutes: number
  coreThesis: string
  keyTakeaways: string[]
  sections: SurahLectureSection[]
}

export function formatTimestamp(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}

export interface SurahSeriesVideo {
  videoId: string
  lessonNo: number
  title: string
  ayahStart: number | null
  ayahEnd: number | null
  ayahRange: string
}

export type SurahLectureIndexMap = Record<string, SurahSeriesVideo[]>

let cachedLectures: SurahScholarLecture[] | null = null
let inflightPromise: Promise<SurahScholarLecture[]> | null = null
let cachedIndex: SurahLectureIndexMap | null = null
let inflightIndexPromise: Promise<SurahLectureIndexMap> | null = null
const cachedExtraBySurah = new Map<number, SurahScholarLecture[]>()
const MULTI_LECTURE_SURAHS = new Set<number>([2])

export async function loadSurahExtraLectures(surahNumber: number): Promise<SurahScholarLecture[]> {
  if (!MULTI_LECTURE_SURAHS.has(surahNumber)) return []
  const existing = cachedExtraBySurah.get(surahNumber)
  if (existing) return existing
  if (typeof window === 'undefined' || typeof fetch !== 'function') return []
  try {
    const url = new URL(`./data/lectures/surah_${surahNumber}.json`, window.location.href).toString()
    const res = await fetch(url)
    if (!res.ok) return []
    const data = (await res.json()) as SurahScholarLecture[]
    if (!Array.isArray(data)) return []
    cachedExtraBySurah.set(surahNumber, data)
    return data
  } catch {
    return []
  }
}

export async function loadSurahLectures(): Promise<SurahScholarLecture[]> {
  if (cachedLectures) return cachedLectures
  if (inflightPromise) return inflightPromise
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return []
  }

  inflightPromise = (async () => {
    try {
      const url = new URL('./data/surah_lectures.json', window.location.href).toString()
      const res = await fetch(url)
      if (!res.ok) return []
      const data = (await res.json()) as SurahScholarLecture[]
      if (!Array.isArray(data)) return []
      cachedLectures = data
      return data
    } catch {
      return []
    } finally {
      inflightPromise = null
    }
  })()

  return inflightPromise
}

export async function loadSurahLectureIndex(): Promise<SurahLectureIndexMap> {
  if (cachedIndex) return cachedIndex
  if (inflightIndexPromise) return inflightIndexPromise
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return {}
  }

  inflightIndexPromise = (async () => {
    try {
      const url = new URL('./data/surah_lecture_index.json', window.location.href).toString()
      const res = await fetch(url)
      if (!res.ok) return {}
      const data = (await res.json()) as SurahLectureIndexMap
      if (!data || typeof data !== 'object') return {}
      cachedIndex = data
      return data
    } catch {
      return {}
    } finally {
      inflightIndexPromise = null
    }
  })()

  return inflightIndexPromise
}

export function findSeriesVideosForAyah(
  videos: SurahSeriesVideo[],
  ayahNumber: number
): SurahSeriesVideo[] {
  if (!videos.length || ayahNumber <= 0) return []
  return videos.filter(
    (v) =>
      v.ayahStart !== null &&
      v.ayahEnd !== null &&
      v.ayahStart > 0 &&
      ayahNumber >= v.ayahStart &&
      ayahNumber <= v.ayahEnd
  )
}
