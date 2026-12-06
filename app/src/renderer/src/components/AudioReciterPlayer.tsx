import { useEffect, useRef, useState } from 'react'

export interface Reciter {
  id: string
  name: string
  subtext: string
  bitrate: string
}

export const RECITERS: Reciter[] = [
  { id: 'Alafasy_128kbps', name: 'Mişâri Râşid el-Afâsî', subtext: 'Kuveyt • Meşhur Tilavet', bitrate: '128 kbps' },
  { id: 'Abdul_Basit_Murattal_192kbps', name: 'Abdülbâsit Abdüssamed', subtext: 'Mısır • Murattal Tertil', bitrate: '192 kbps' },
  { id: 'Minshawy_Murattal_128kbps', name: 'Muhammed Sıddîk el-Minşâvî', subtext: 'Mısır • Huşûlu Tertil', bitrate: '128 kbps' },
  { id: 'Husary_128kbps', name: 'Mahmûd Halîl el-Husarî', subtext: 'Mısır • Tecvid Üstadı', bitrate: '128 kbps' },
  { id: 'Ghamadi_40kbps', name: 'Sa\'d el-Gâmidî', subtext: 'Suudi Arabistan • Akıcı Kıraat', bitrate: '40 kbps' }
]

export function getAyahAudioCandidates(reciterId: string, surah: number, ayah: number): string[] {
  const sStr = String(surah).padStart(3, '0')
  const aStr = String(ayah).padStart(3, '0')
  const list: string[] = []

  // High-speed Cloudflare CDN mirrors for top reciters
  if (reciterId === 'Alafasy_128kbps') {
    list.push(`https://verses.quran.com/Alafasy/mp3/${sStr}${aStr}.mp3`)
    list.push(`https://everyayah.com/data/Alafasy_128kbps/${sStr}${aStr}.mp3`)
  } else if (reciterId === 'Abdul_Basit_Murattal_192kbps') {
    list.push(`https://verses.quran.com/AbdulBaset/Murattal/mp3/${sStr}${aStr}.mp3`)
    list.push(`https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/${sStr}${aStr}.mp3`)
  } else if (reciterId === 'Minshawy_Murattal_128kbps') {
    list.push(`https://verses.quran.com/Minshawi/Murattal/mp3/${sStr}${aStr}.mp3`)
    list.push(`https://everyayah.com/data/Minshawy_Murattal_128kbps/${sStr}${aStr}.mp3`)
  } else {
    list.push(`https://everyayah.com/data/${reciterId}/${sStr}${aStr}.mp3`)
  }
  return list
}

export function getAyahAudioUrl(reciterId: string, surah: number, ayah: number): string {
  return getAyahAudioCandidates(reciterId, surah, ayah)[0]
}

export type AudioRepeatMode = 1 | 3 | 5 | 0 // 0 = sonsuz (∞) tekrar

export interface AudioReciterPlayerProps {
  surah: number
  surahName?: string
  currentAyah: number
  totalAyahs: number
  onAyahChange: (ayah: number) => void
  onPlayingChange?: (isPlaying: boolean, playingAyah: number) => void
  playTrigger?: number
  repeatMode?: AudioRepeatMode
  onRepeatModeChange?: (mode: AudioRepeatMode) => void
  className?: string
}

export function AudioReciterPlayer({
  surah,
  surahName,
  currentAyah,
  totalAyahs,
  onAyahChange,
  onPlayingChange,
  playTrigger,
  repeatMode: controlledRepeatMode,
  onRepeatModeChange,
  className = ''
}: AudioReciterPlayerProps): React.JSX.Element {
  const [selectedReciter, setSelectedReciter] = useState<string>('Alafasy_128kbps')
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true)
  const [internalRepeatMode, setInternalRepeatMode] = useState<AudioRepeatMode>(1)
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0)
  const [hasError, setHasError] = useState<string | null>(null)
  const [isMinimized, setIsMinimized] = useState<boolean>(false)
  const repeatMode: AudioRepeatMode = controlledRepeatMode ?? internalRepeatMode
  const repeatPlayedRef = useRef<number>(0)

  function setRepeatMode(next: AudioRepeatMode): void {
    setInternalRepeatMode(next)
    onRepeatModeChange?.(next)
    repeatPlayedRef.current = 0
  }

  function cycleRepeatMode(): void {
    const order: AudioRepeatMode[] = [1, 3, 5, 0]
    const idx = order.indexOf(repeatMode)
    setRepeatMode(order[(idx + 1) % order.length])
  }

  // Çevrimdışı İndirme & Önbellek Durumu
  const [cachedAyahs, setCachedAyahs] = useState<number[]>([])
  const [downloadProgress, setDownloadProgress] = useState<{
    current: number
    total: number
    downloaded: number
  } | null>(null)
  const [isDownloading, setIsDownloading] = useState<boolean>(false)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const candidateIndexRef = useRef<number>(0)

  // Track current playing ayah
  const activeAyahRef = useRef<number>(currentAyah)
  activeAyahRef.current = currentAyah

  useEffect(() => {
    onPlayingChange?.(isPlaying, currentAyah)
  }, [isPlaying, currentAyah, onPlayingChange])

  // Sûrenin yerel diskteki önbellek durumunu kontrol et
  useEffect(() => {
    if (typeof window.api?.getCachedAyahs !== 'function') return
    window.api.getCachedAyahs(selectedReciter, surah).then(setCachedAyahs).catch(() => setCachedAyahs([]))
  }, [selectedReciter, surah])

  // İndirme ilerlemesini dinle
  useEffect(() => {
    if (typeof window.api?.onAudioDownloadProgress !== 'function') return
    const cleanup = window.api.onAudioDownloadProgress((data) => {
      if (data.surah === surah && data.reciterId === selectedReciter) {
        setDownloadProgress({
          current: data.current,
          total: data.total,
          downloaded: data.downloaded
        })
        if (data.current >= data.total) {
          setIsDownloading(false)
          window.api.getCachedAyahs(selectedReciter, surah).then(setCachedAyahs).catch(() => setCachedAyahs([]))
        }
      }
    })
    return cleanup
  }, [surah, selectedReciter])

  async function handleDownloadSurah(): Promise<void> {
    if (typeof window.api?.downloadSurahAudio !== 'function' || isDownloading) return
    setIsDownloading(true)
    try {
      await window.api.downloadSurahAudio(selectedReciter, surah, totalAyahs)
      setIsDownloading(false)
      setDownloadProgress(null)
      const list = await window.api.getCachedAyahs(selectedReciter, surah)
      setCachedAyahs(list)
    } catch (err) {
      setIsDownloading(false)
      setHasError('İndirme sırasında bir hata oluştu: ' + (err instanceof Error ? err.message : String(err)))
    }
  }

  async function playSource(index: number): Promise<void> {
    if (!audioRef.current) return
    setIsLoading(true)
    setHasError(null)
    audioRef.current.playbackRate = playbackSpeed

    // 1. Önce yerel disk önbelleğini (tamamen çevrimdışı) kontrol et
    if (index === 0 && typeof window.api?.getLocalAudioUrl === 'function') {
      try {
        const localUrl = await window.api.getLocalAudioUrl(selectedReciter, surah, currentAyah)
        if (localUrl && audioRef.current) {
          candidateIndexRef.current = 0
          audioRef.current.src = localUrl
          await audioRef.current.play()
          setIsPlaying(true)
          setIsLoading(false)
          return
        }
      } catch {
        // Çevrimiçi sunucuya geç
      }
    }

    // 2. Çevrimiçi CDN sunucularından dinle
    const urls = getAyahAudioCandidates(selectedReciter, surah, currentAyah)
    if (index >= urls.length) {
      setIsLoading(false)
      setIsPlaying(false)
      setHasError('Ses akışı yüklenemedi. İnternet bağlantınızı kontrol edin.')
      return
    }
    candidateIndexRef.current = index
    audioRef.current.src = urls[index]
    audioRef.current
      .play()
      .then(() => {
        setIsPlaying(true)
        setIsLoading(false)
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return
        if (index + 1 < urls.length) {
          playSource(index + 1)
        } else {
          setIsLoading(false)
          setIsPlaying(false)
          setHasError('Ses akışı yüklenemedi. İnternet bağlantınızı kontrol edin.')
        }
      })
  }

  // External play trigger
  useEffect(() => {
    if (playTrigger && playTrigger > 0) {
      playSource(0)
    }
  }, [playTrigger])

  // Update audio source when ayah or reciter changes while playing
  useEffect(() => {
    repeatPlayedRef.current = 0
    if (isPlaying) {
      playSource(0)
    } else if (audioRef.current) {
      audioRef.current.src = getAyahAudioUrl(selectedReciter, surah, currentAyah)
    }
  }, [surah, currentAyah, selectedReciter])

  function togglePlay(): void {
    if (!audioRef.current) return
    setHasError(null)

    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      playSource(0)
    }
  }

  function handleAudioEnded(): void {
    if (repeatMode === 0) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0
        audioRef.current.play().catch(console.warn)
      }
      return
    }

    if (repeatMode > 1 && repeatPlayedRef.current + 1 < repeatMode) {
      repeatPlayedRef.current += 1
      if (audioRef.current) {
        audioRef.current.currentTime = 0
        audioRef.current.play().catch(console.warn)
      }
      return
    }

    repeatPlayedRef.current = 0

    if (autoAdvance && activeAyahRef.current < totalAyahs) {
      const nextAyah = activeAyahRef.current + 1
      onAyahChange(nextAyah)
    } else {
      setIsPlaying(false)
    }
  }

  function changeSpeed(speed: number): void {
    setPlaybackSpeed(speed)
    if (audioRef.current) {
      audioRef.current.playbackRate = speed
    }
  }

  function handlePrevAyah(): void {
    if (currentAyah > 1) {
      onAyahChange(currentAyah - 1)
    }
  }

  function handleNextAyah(): void {
    if (currentAyah < totalAyahs) {
      onAyahChange(currentAyah + 1)
    }
  }

  const currentReciterObj = RECITERS.find((r) => r.id === selectedReciter) || RECITERS[0]

  return (
    <div
      className={`home-card p-3.5 shadow-sm transition-all ${className}`}
    >
      <audio
        ref={audioRef}
        preload="none"
        onEnded={handleAudioEnded}
        onError={() => {
          const nextIdx = candidateIndexRef.current + 1
          const urls = getAyahAudioCandidates(selectedReciter, surah, currentAyah)
          if (nextIdx < urls.length) {
            playSource(nextIdx)
          } else {
            setIsLoading(false)
            setIsPlaying(false)
            setHasError('Ses sunucusuna ulaşılamadı.')
          }
        }}
        onWaiting={() => setIsLoading(true)}
        onPlaying={() => setIsLoading(false)}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Tilavet & Reciter selector */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white shadow-xs">
            {isLoading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <span className="text-xs font-bold">{isPlaying ? '❚❚' : '▶'}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-stone-900 truncate">
                {surahName ? `${surahName} Sûresi` : `${surah}. Sûre`} · {currentAyah}. Âyet
              </span>
              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900 border border-emerald-300">
                Sesli Tilavet
              </span>
            </div>
            <div className="mt-1">
              <label htmlFor="reciter-select" className="sr-only">
                Kârî Seçin
              </label>
              <select
                id="reciter-select"
                value={selectedReciter}
                onChange={(e) => setSelectedReciter(e.target.value)}
                className="w-full sm:w-auto max-w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-800 shadow-2xs focus:border-amber-600 focus:outline-hidden"
              >
                {RECITERS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} · {r.subtext.split(' · ')[0]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Center: Controls (Prev, Play/Pause, Next) */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentAyah <= 1}
            onClick={handlePrevAyah}
            aria-label="Önceki Âyet"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-30 shadow-2xs transition"
            title="Önceki Âyet"
          >
            ⏮
          </button>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Tilaveti Duraklat' : 'Âyeti Dinle'}
            className={`flex h-10 px-4 items-center gap-2 rounded-full font-bold text-xs shadow-sm transition ${
              isPlaying
                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                : 'bg-emerald-700 hover:bg-emerald-800 text-white'
            }`}
          >
            <span>{isLoading ? 'Yükleniyor…' : isPlaying ? 'Duraklat' : 'Dinle'}</span>
          </button>

          <button
            type="button"
            disabled={currentAyah >= totalAyahs}
            onClick={handleNextAyah}
            aria-label="Sonraki Âyet"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-30 shadow-2xs transition"
            title="Sonraki Âyet"
          >
            ⏭
          </button>
        </div>

        {/* Right: Options (Auto-advance, Repeat, Speed) */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setAutoAdvance((v) => !v)}
            className={`rounded-md border px-2 py-1 text-[11px] font-medium transition shadow-2xs ${
              autoAdvance
                ? 'border-emerald-500 bg-emerald-100 font-bold text-emerald-950'
                : 'border-stone-300 bg-white text-stone-600 hover:bg-stone-100'
            }`}
            title="Âyet bittiğinde otomatik olarak sonraki âyete geç"
          >
            {autoAdvance ? '✓ Otomatik Geçiş' : 'Otomatik Geçiş: Kapalı'}
          </button>

          <button
            type="button"
            onClick={cycleRepeatMode}
            className={`rounded-md border px-2 py-1 text-[11px] font-medium transition shadow-2xs cursor-pointer ${
              repeatMode !== 1
                ? 'border-amber-500 bg-amber-200 font-bold text-amber-950'
                : 'border-stone-300 bg-white text-stone-600 hover:bg-stone-100'
            }`}
            title="Âyet tekrar döngüsünü değiştir: 1x → 3x → 5x → Sonsuz (Hıfz)"
          >
            {repeatMode === 0 ? 'Tekrar: ∞' : repeatMode === 1 ? 'Tekrar: 1x' : `Tekrar: ${repeatMode}x`}
          </button>

          {/* Speed Selector */}
          <div className="flex items-center rounded-md border border-stone-300 bg-white shadow-2xs overflow-hidden">
            {[0.75, 1.0, 1.25].map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => changeSpeed(speed)}
                className={`px-1.5 py-0.5 text-[10px] transition ${
                  playbackSpeed === speed ? 'bg-amber-100 font-bold text-amber-900' : 'text-stone-600 hover:bg-stone-50'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>

          {/* Offline Cache Download Button */}
          {cachedAyahs.length >= totalAyahs && totalAyahs > 0 ? (
            <span
              className="inline-flex items-center gap-1 rounded-md bg-emerald-100 border border-emerald-400 px-2 py-1 text-[11px] font-bold text-emerald-900 shadow-2xs"
              title="Bu sûrenin tüm âyetleri cihazınızda çevrimdışı önbelleğe alındı"
            >
              ✓ Çevrimdışı Hazır
            </span>
          ) : isDownloading ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 border border-amber-400 px-2 py-1 text-[11px] font-bold text-amber-900 animate-pulse shadow-2xs">
              ⏳ %{Math.round(((downloadProgress?.downloaded ?? cachedAyahs.length) / Math.max(1, totalAyahs)) * 100)} İndiriliyor…
            </span>
          ) : (
            <button
              type="button"
              onClick={handleDownloadSurah}
              className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2 py-1 text-[11px] font-semibold text-stone-700 hover:bg-stone-100 transition shadow-2xs cursor-pointer"
              title={`Bu sûreyi internetsiz dinlemek için yerel diske indirin (${cachedAyahs.length}/${totalAyahs} indirildi)`}
            >
              Çevrimdışı İndir {cachedAyahs.length > 0 ? `(${cachedAyahs.length}/${totalAyahs})` : ''}
            </button>
          )}
        </div>
      </div>

      {hasError ? (
        <div className="mt-2 rounded-md bg-red-50 p-1.5 text-center text-xs font-medium text-red-700 border border-red-200">
          {hasError}
        </div>
      ) : null}
    </div>
  )
}
