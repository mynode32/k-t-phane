// Çevrimdışı Tilavet Önbelleği (Cache Storage API — WebView + Electron + PWA)

const AUDIO_CACHE_NAME = 'kutuphanem-audio-v1'

export const HIFZ_RECITERS = [
  { id: 'Alafasy_128kbps', name: 'Mişâri Râşid el-Afâsî' },
  { id: 'Husary_128kbps', name: 'Mahmûd Halîl el-Husarî (Ta‘lîm)' },
  { id: 'Minshawy_Murattal_128kbps', name: 'Muhammed Sıddîk el-Minşâvî' }
]

export function getEveryAyahUrl(reciterId: string, surah: number, ayah: number): string {
  const s = String(surah).padStart(3, '0')
  const a = String(ayah).padStart(3, '0')
  return `https://everyayah.com/data/${reciterId}/${s}${a}.mp3`
}

export async function getCachedAudioObjectUrl(reciterId: string, surah: number, ayah: number): Promise<string | null> {
  if (typeof caches === 'undefined') return null
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME)
    const url = getEveryAyahUrl(reciterId, surah, ayah)
    const match = await cache.match(url)
    if (!match) return null
    const blob = await match.blob()
    return URL.createObjectURL(blob)
  } catch {
    return null
  }
}

export async function countCachedAyahsForSurah(
  reciterId: string,
  surah: number,
  totalAyahs: number
): Promise<number> {
  if (typeof caches === 'undefined') return 0
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME)
    let count = 0
    for (let a = 1; a <= totalAyahs; a++) {
      const hit = await cache.match(getEveryAyahUrl(reciterId, surah, a))
      if (hit) count++
    }
    return count
  } catch {
    return 0
  }
}

export async function cacheSurahAudioRange(
  reciterId: string,
  surah: number,
  fromAyah: number,
  toAyah: number,
  onProgress?: (done: number, total: number) => void
): Promise<{ cached: number; failed: number }> {
  if (typeof caches === 'undefined') {
    throw new Error('Bu tarayıcıda çevrimdışı ses önbelleği desteklenmiyor.')
  }
  const cache = await caches.open(AUDIO_CACHE_NAME)
  const total = Math.max(1, toAyah - fromAyah + 1)
  let cached = 0
  let failed = 0
  let done = 0

  for (let a = fromAyah; a <= toAyah; a++) {
    const url = getEveryAyahUrl(reciterId, surah, a)
    try {
      const existing = await cache.match(url)
      if (!existing) {
        const res = await fetch(url)
        if (res.ok) {
          await cache.put(url, res)
          cached++
        } else {
          failed++
        }
      } else {
        cached++
      }
    } catch {
      failed++
    }
    done++
    onProgress?.(done, total)
  }
  return { cached, failed }
}
