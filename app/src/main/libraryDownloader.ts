import {
  createReadStream,
  createWriteStream,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statfsSync,
  statSync,
  writeFileSync
} from 'node:fs'
import { createHash } from 'node:crypto'
import { Transform, Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { join } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { closeDatabases, getDataDir, openDatabases } from './db/connection'

const execFileAsync = promisify(execFile)

export type LibraryPackId = 'core' | 'tefsir'

export interface LibraryPackProgress {
  pack: LibraryPackId
  phase: 'downloading' | 'verifying' | 'extracting' | 'done' | 'error'
  percent: number
  receivedMb: number
  totalMb: number
  message: string
}

const GITHUB_DATA_BASE = 'https://github.com/mynode32/k-t-phane/releases/download/data-v1'
const RELEASE_API = 'https://api.github.com/repos/mynode32/k-t-phane/releases/tags/data-v1'
const STALL_MS = 30_000
const MAX_ATTEMPTS = 6

const PACK_FILES: Record<LibraryPackId, { file: string; label: string; probeDb: string }> = {
  core: {
    file: 'kutuphanem-cekirdek-db.zip',
    label: "Çekirdek Kütüphane (Kur'an, 74.566 Hadis, Hanefî Fıkhı, Lügat)",
    probeDb: 'quran.db'
  },
  tefsir: {
    file: 'kutuphanem-tefsir-db.zip',
    label: '38 Tefsir Külliyatı (tefsir.db)',
    probeDb: 'tefsir.db'
  }
}

export interface RemoteAsset {
  size: number
  sha256: string | null
}

/** GitHub her release dosyası için SHA-256 özetini verir; ayrı manifest gerekmez. Hata/ağ yoksa null. */
async function fetchReleaseAssets(): Promise<Map<string, RemoteAsset> | null> {
  try {
    const res = await fetch(RELEASE_API, { headers: { Accept: 'application/vnd.github+json' } })
    if (!res.ok) return null
    const json = (await res.json()) as {
      assets?: { name: string; size: number; digest?: string | null }[]
    }
    const map = new Map<string, RemoteAsset>()
    for (const a of json.assets ?? []) {
      map.set(a.name, {
        size: a.size,
        sha256: a.digest?.startsWith('sha256:') ? a.digest.slice('sha256:'.length) : null
      })
    }
    return map
  } catch {
    return null
  }
}

export function sha256File(path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const h = createHash('sha256')
    createReadStream(path)
      .on('data', (c) => h.update(c))
      .on('error', reject)
      .on('end', () => resolve(h.digest('hex')))
  })
}

class HttpError extends Error {
  constructor(public status: number) {
    super(`HTTP ${status}`)
  }
}

/**
 * `dest` dosyasına indirir; bağlantı koparsa veya 30 sn veri gelmezse, dosyanın kaldığı yerden
 * (HTTP Range) otomatik yeniden dener. Dosya tamamlanınca döner; başarısızlıkta kısmi dosyayı SİLMEZ.
 */
export async function downloadFileResumable(
  url: string,
  dest: string,
  expectedSize: number,
  onBytes: (received: number, total: number) => void,
  retryDelayMs = 2000
): Promise<void> {
  let lastErr: unknown
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    let have = existsSync(dest) ? statSync(dest).size : 0
    if (expectedSize > 0 && have > expectedSize) {
      rmSync(dest, { force: true })
      have = 0
    }
    if (expectedSize > 0 && have === expectedSize) return

    const ctrl = new AbortController()
    let timer = setTimeout(() => ctrl.abort(), STALL_MS)
    try {
      const res = await fetch(url, {
        redirect: 'follow',
        signal: ctrl.signal,
        headers: have > 0 ? { Range: `bytes=${have}-` } : {}
      })
      if (res.status === 416) {
        // Kısmi dosya sunucudaki dosyayla uyuşmuyor: baştan başla.
        rmSync(dest, { force: true })
        continue
      }
      if (!res.ok || !res.body) throw new HttpError(res.status)

      const resumed = res.status === 206
      if (!resumed) have = 0
      const len = Number(res.headers.get('content-length') ?? 0)
      const total = expectedSize > 0 ? expectedSize : len > 0 ? have + len : 0

      const counter = new Transform({
        transform(chunk: Buffer, _enc, cb) {
          have += chunk.length
          clearTimeout(timer)
          timer = setTimeout(() => ctrl.abort(), STALL_MS)
          onBytes(have, total)
          cb(null, chunk)
        }
      })
      await pipeline(
        Readable.fromWeb(res.body as never),
        counter,
        createWriteStream(dest, { flags: resumed ? 'a' : 'w' })
      )
      if (total > 0 && have !== total) throw new Error('İndirme eksik kaldı.')
      return
    } catch (e) {
      lastErr = e
      // Kalıcı istemci hataları (ör. 404) tekrar denemekle düzelmez.
      if (e instanceof HttpError && e.status >= 400 && e.status < 500 && e.status !== 408 && e.status !== 429) {
        throw e
      }
      await new Promise((r) => setTimeout(r, retryDelayMs * (attempt + 1)))
    } finally {
      clearTimeout(timer)
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr))
}

// ---- Kurulu paket kaydı: hangi paket hangi SHA-256 ile kuruldu (güncelleme tespiti için) ----
function recordPath(): string {
  return join(getDataDir(), 'library', '.pack-sha.json')
}

function readRecord(): Partial<Record<LibraryPackId, string>> {
  try {
    return JSON.parse(readFileSync(recordPath(), 'utf-8'))
  } catch {
    return {}
  }
}

function writeRecord(rec: Partial<Record<LibraryPackId, string>>): void {
  writeFileSync(recordPath(), JSON.stringify(rec), 'utf-8')
}

/**
 * Kurulu olup GitHub'daki sürümden farklı olan paketleri döner. Kaydı olmayan (bu özellikten önce
 * kurulmuş) paketler için o anki sürüm başlangıç kabul edilir; gelecekteki değişiklik yakalanır.
 * Ağ yoksa boş liste.
 */
export async function checkLibraryPackUpdates(): Promise<LibraryPackId[]> {
  const assets = await fetchReleaseAssets()
  if (!assets) return []
  const rec = readRecord()
  const libDir = join(getDataDir(), 'library')
  const stale: LibraryPackId[] = []
  let changed = false
  for (const pack of Object.keys(PACK_FILES) as LibraryPackId[]) {
    const sha = assets.get(PACK_FILES[pack].file)?.sha256
    if (!sha || !existsSync(join(libDir, PACK_FILES[pack].probeDb))) continue
    if (!rec[pack]) {
      rec[pack] = sha
      changed = true
    } else if (rec[pack] !== sha) {
      stale.push(pack)
    }
  }
  if (changed) writeRecord(rec)
  return stale
}

export async function downloadLibraryPackFromGitHub(
  pack: LibraryPackId,
  onProgress: (p: LibraryPackProgress) => void
): Promise<{ ok: boolean; pack: LibraryPackId }> {
  const info = PACK_FILES[pack]
  const url = `${GITHUB_DATA_BASE}/${info.file}`
  const dataDir = getDataDir()
  const libDir = join(dataDir, 'library')
  mkdirSync(libDir, { recursive: true })
  // Sabit ad: indirme yarım kalırsa bir sonraki denemede kaldığı yerden devam eder.
  const partFile = join(dataDir, `.download_${pack}.part`)
  const stageDir = join(dataDir, `.extract_${pack}`)
  let keepPart = true

  const mb = (n: number): number => Math.round((n / (1024 * 1024)) * 10) / 10
  const emit = (phase: LibraryPackProgress['phase'], percent: number, got: number, total: number, message: string): void =>
    onProgress({ pack, phase, percent, receivedMb: mb(got), totalMb: mb(total), message })

  try {
    emit('downloading', 0, 0, 0, `${info.label} indiriliyor…`)

    const remote = (await fetchReleaseAssets())?.get(info.file) ?? null

    // Zip + açılmış hâli birlikte diskte durur (tefsir: 686 MB zip → ~2,8 GB); ~4x pay bırak.
    if (remote) {
      const already = existsSync(partFile) ? statSync(partFile).size : 0
      try {
        const st = statfsSync(dataDir)
        const need = remote.size * 4 - already
        if (st.bavail * st.bsize < need) {
          throw new Error(`Diskte yeterli boş alan yok (en az ${(need / 1024 ** 3).toFixed(1)} GB gerekli).`)
        }
      } catch (e) {
        if (e instanceof Error && e.message.startsWith('Diskte')) throw e
        // statfs desteklenmiyorsa kontrolü atla
      }
    }

    let lastEmit = 0
    await downloadFileResumable(url, partFile, remote?.size ?? 0, (got, total) => {
      if (got - lastEmit < 2 * 1024 * 1024 && got !== total) return
      lastEmit = got
      const percent = total > 0 ? Math.min(99, Math.round((got / total) * 100)) : 0
      emit('downloading', percent, got, total, `${info.label} indiriliyor (%${percent})…`)
    })
    keepPart = false // bundan sonraki her hatada kısmi/bozuk dosya silinir

    // SHA-256 yoksa (eski release) doğrulama atlanır; varsa bozuk indirme asla kurulmaz.
    if (remote?.sha256) {
      emit('verifying', 99, remote.size, remote.size, 'İndirilen dosya doğrulanıyor…')
      if ((await sha256File(partFile)) !== remote.sha256) {
        throw new Error('İndirilen dosya doğrulanamadı (SHA-256 uyuşmuyor). Lütfen tekrar deneyin.')
      }
    }

    emit('extracting', 99, remote?.size ?? 0, remote?.size ?? 0, 'Veritabanları kütüphaneye yerleştiriliyor…')

    // Önce geçici klasöre aç: tar hata verirse mevcut veritabanlarına hiç dokunulmaz.
    // ZIP64 (>4 GB) için Windows'un yerleşik tar.exe'si kullanılır.
    rmSync(stageDir, { recursive: true, force: true })
    mkdirSync(stageDir, { recursive: true })
    const tarExe = process.platform === 'win32' ? 'tar.exe' : 'tar'
    await execFileAsync(tarExe, ['-xf', partFile, '-C', stageDir])
    const extracted = readdirSync(stageDir).filter((f) => f.endsWith('.db'))
    if (extracted.length === 0) throw new Error('Paket boş veya bozuk (.db dosyası bulunamadı).')

    // Veritabanları ancak şimdi kapatılır; ne olursa olsun finally'de yeniden açılır.
    closeDatabases()
    try {
      for (const f of extracted) {
        rmSync(join(libDir, `${f}-wal`), { force: true })
        rmSync(join(libDir, `${f}-shm`), { force: true })
        renameSync(join(stageDir, f), join(libDir, f))
      }
    } finally {
      openDatabases()
    }

    if (remote?.sha256) writeRecord({ ...readRecord(), [pack]: remote.sha256 })
    rmSync(partFile, { force: true })
    rmSync(stageDir, { recursive: true, force: true })

    const total = remote?.size ?? 0
    emit('done', 100, total, total, `${info.label} başarıyla kuruldu ✓`)
    return { ok: true, pack }
  } catch (err) {
    rmSync(stageDir, { recursive: true, force: true })
    if (!keepPart) rmSync(partFile, { force: true })
    const msg = err instanceof Error ? err.message : String(err)
    const hint = keepPart ? ' Tekrar denerseniz kaldığı yerden devam eder.' : ''
    emit('error', 0, 0, 0, `İndirme hatası: ${msg}${hint}`)
    throw err
  }
}
