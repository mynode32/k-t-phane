import { useEffect, useRef, useState } from 'react'
import {
  cacheSurahAudioRange,
  countCachedAyahsForSurah,
  getCachedAudioObjectUrl,
  getEveryAyahUrl,
  HIFZ_RECITERS
} from '../utils/surahAudioCache'

interface SurahHifzPlayerProps {
  surah: number
  surahName: string
  totalAyahs: number
  defaultFrom?: number
  defaultTo?: number
}

export function SurahHifzPlayer({
  surah,
  surahName,
  totalAyahs,
  defaultFrom = 1,
  defaultTo
}: SurahHifzPlayerProps): React.JSX.Element {
  const safeMax = Math.max(1, totalAyahs)
  const [fromAyah, setFromAyah] = useState(Math.min(defaultFrom, safeMax))
  const [toAyah, setToAyah] = useState(Math.min(defaultTo ?? Math.min(5, safeMax), safeMax))
  const [repeatPerAyah, setRepeatPerAyah] = useState<1 | 3 | 5 | 10>(3)
  const [reciterId, setReciterId] = useState(HIFZ_RECITERS[0].id)
  const [speed, setSpeed] = useState<number>(1)
  const [playing, setPlaying] = useState(false)
  const [currentAyah, setCurrentAyah] = useState(fromAyah)
  const [currentRepeat, setCurrentRepeat] = useState(1)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [cachedCount, setCachedCount] = useState(0)
  const [cachingProgress, setCachingProgress] = useState<{ done: number; total: number } | null>(null)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const objectUrlRef = useRef<string | null>(null)

  useEffect(() => {
    setFromAyah(Math.min(defaultFrom, safeMax))
    setToAyah(Math.min(defaultTo ?? Math.min(5, safeMax), safeMax))
    setCurrentAyah(Math.min(defaultFrom, safeMax))
    setPlaying(false)
  }, [surah, defaultFrom, defaultTo, safeMax])

  useEffect(() => {
    let alive = true
    countCachedAyahsForSurah(reciterId, surah, safeMax).then((c) => {
      if (alive) setCachedCount(c)
    })
    return () => {
      alive = false
    }
  }, [reciterId, surah, safeMax])

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    }
  }, [])

  async function playAyahNumber(ayahNum: number): Promise<void> {
    const audio = audioRef.current
    if (!audio) return
    setStatusMsg(null)
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    const cachedUrl = await getCachedAudioObjectUrl(reciterId, surah, ayahNum)
    if (cachedUrl) {
      objectUrlRef.current = cachedUrl
      audio.src = cachedUrl
    } else {
      audio.src = getEveryAyahUrl(reciterId, surah, ayahNum)
    }
    audio.playbackRate = speed
    try {
      await audio.play()
      setPlaying(true)
    } catch {
      setPlaying(false)
      setStatusMsg('Ses oynatılamadı (internet veya çevrimdışı önbelleği kontrol edin).')
    }
  }

  function handleTogglePlay(): void {
    const audio = audioRef.current
    if (!audio) return
    if (playing) {
      audio.pause()
      setPlaying(false)
      return
    }
    const startAyah = currentAyah < fromAyah || currentAyah > toAyah ? fromAyah : currentAyah
    setCurrentAyah(startAyah)
    setCurrentRepeat(1)
    void playAyahNumber(startAyah)
  }

  function handleEnded(): void {
    if (currentRepeat < repeatPerAyah) {
      const nextRep = currentRepeat + 1
      setCurrentRepeat(nextRep)
      void playAyahNumber(currentAyah)
      return
    }
    if (currentAyah < toAyah) {
      const nextA = currentAyah + 1
      setCurrentAyah(nextA)
      setCurrentRepeat(1)
      void playAyahNumber(nextA)
      return
    }
    // Loop back to start of range for continuous hifz
    setCurrentAyah(fromAyah)
    setCurrentRepeat(1)
    void playAyahNumber(fromAyah)
  }

  async function handleDownloadOffline(): Promise<void> {
    setCachingProgress({ done: 0, total: safeMax })
    setStatusMsg(null)
    try {
      const res = await cacheSurahAudioRange(reciterId, surah, 1, safeMax, (done, total) => {
        setCachingProgress({ done, total })
      })
      setCachedCount(res.cached)
      setStatusMsg(
        res.failed === 0
          ? `${surahName} Sûresi (${res.cached} âyet) çevrimdışı dinleme için önbelleğe kaydedildi.`
          : `${res.cached} âyet kaydedildi, ${res.failed} âyet indirilemedi.`
      )
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Ses önbelleğe alınamadı.')
    } finally {
      setCachingProgress(null)
    }
  }

  return (
    <div className="home-card p-3.5 sm:p-4 space-y-3">
      <audio ref={audioRef} onEnded={handleEnded} preload="none" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="obsidian-pill obsidian-pill--emerald">Hıfz &amp; Sesli Tekrar Modu</span>
          <p className="mt-1 text-xs text-stone-600">
            Seçili aralığı âyet başına <strong>{repeatPerAyah}x</strong> tekrarlayarak dinle ve ezberle
            {cachedCount > 0 ? ` · ${cachedCount}/${safeMax} âyet çevrimdışı hazır` : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="rounded-lg bg-rubric-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rubric-800 cursor-pointer"
          >
            {playing ? `Duraklat (${currentAyah}. Âyet · ${currentRepeat}/${repeatPerAyah})` : 'Hıfz Döngüsünü Başlat ▶'}
          </button>
          <button
            type="button"
            disabled={cachingProgress !== null}
            onClick={() => void handleDownloadOffline()}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-50 cursor-pointer"
          >
            {cachingProgress
              ? `İndiriliyor %${Math.round((cachingProgress.done / cachingProgress.total) * 100)}`
              : cachedCount >= safeMax
                ? 'Sûre Sesi Çevrimdışı Hazır ✓'
                : 'Sûre Sesini İndir (Çevrimdışı)'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <label className="flex flex-col gap-1 text-[11px] text-stone-500">
          Başlangıç Âyeti
          <input
            type="number"
            min={1}
            max={safeMax}
            value={fromAyah}
            onChange={(e) => {
              const v = Math.max(1, Math.min(safeMax, Number(e.target.value) || 1))
              setFromAyah(v)
              if (toAyah < v) setToAyah(v)
            }}
            className="rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs text-stone-900"
          />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-stone-500">
          Bitiş Âyeti
          <input
            type="number"
            min={fromAyah}
            max={safeMax}
            value={toAyah}
            onChange={(e) => setToAyah(Math.max(fromAyah, Math.min(safeMax, Number(e.target.value) || fromAyah)))}
            className="rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs text-stone-900"
          />
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-stone-500">
          Âyet Tekrarı
          <select
            value={repeatPerAyah}
            onChange={(e) => setRepeatPerAyah(Number(e.target.value) as 1 | 3 | 5 | 10)}
            className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs text-stone-800"
          >
            <option value={1}>1x (Normal)</option>
            <option value={3}>3x Tekrar</option>
            <option value={5}>5x Tekrar</option>
            <option value={10}>10x Ezber</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[11px] text-stone-500">
          Kârî &amp; Hız
          <div className="flex gap-1">
            <select
              value={reciterId}
              onChange={(e) => setReciterId(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs text-stone-800"
            >
              {HIFZ_RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Hız"
              value={speed}
              onChange={(e) => {
                const s = Number(e.target.value)
                setSpeed(s)
                if (audioRef.current) audioRef.current.playbackRate = s
              }}
              className="w-16 shrink-0 rounded-lg border border-stone-300 bg-white px-1.5 py-1 text-xs text-stone-800"
            >
              <option value={0.75}>0.75x</option>
              <option value={1}>1x</option>
              <option value={1.25}>1.25x</option>
            </select>
          </div>
        </label>
      </div>

      {statusMsg && <p className="text-xs font-medium text-rubric-700">{statusMsg}</p>}
    </div>
  )
}
