import { createWriteStream, existsSync, mkdirSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { closeDatabases, getDataDir, openDatabases } from './db/connection'

const execFileAsync = promisify(execFile)

export type LibraryPackId = 'core' | 'tefsir'

export interface LibraryPackProgress {
  pack: LibraryPackId
  phase: 'downloading' | 'extracting' | 'done' | 'error'
  percent: number
  receivedMb: number
  totalMb: number
  message: string
}

const GITHUB_DATA_BASE = 'https://github.com/mynode32/k-t-phane/releases/download/data-v1'

const PACK_FILES: Record<LibraryPackId, { file: string; label: string }> = {
  core: {
    file: 'kutuphanem-cekirdek-db.zip',
    label: "Çekirdek Kütüphane (Kur'an, 74.566 Hadis, Hanefî Fıkhı, Lügat)"
  },
  tefsir: {
    file: 'kutuphanem-tefsir-db.zip',
    label: '38 Tefsir Külliyatı (tefsir.db)'
  }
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
  const tmpZip = join(dataDir, `.download_${pack}_${Date.now()}.zip`)

  try {
    onProgress({
      pack,
      phase: 'downloading',
      percent: 0,
      receivedMb: 0,
      totalMb: 0,
      message: `${info.label} indiriliyor…`
    })

    const res = await fetch(url, { redirect: 'follow' })
    if (!res.ok || !res.body) {
      throw new Error(`HTTP ${res.status} — Paket GitHub Releases (data-v1) üzerinde bulunamadı.`)
    }

    const totalBytes = Number(res.headers.get('content-length') ?? 0)
    const totalMb = totalBytes > 0 ? Math.round((totalBytes / (1024 * 1024)) * 10) / 10 : 0
    const reader = res.body.getReader()
    const out = createWriteStream(tmpZip)
    let received = 0
    let lastEmit = 0

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (value) {
          out.write(Buffer.from(value))
          received += value.byteLength
          if (received - lastEmit >= 2 * 1024 * 1024 || (totalBytes > 0 && received >= totalBytes)) {
            lastEmit = received
            const receivedMb = Math.round((received / (1024 * 1024)) * 10) / 10
            const percent = totalBytes > 0 ? Math.min(99, Math.round((received / totalBytes) * 100)) : 0
            onProgress({
              pack,
              phase: 'downloading',
              percent,
              receivedMb,
              totalMb,
              message: `${info.label} indiriliyor (%${percent})…`
            })
          }
        }
      }
      await new Promise<void>((resolve, reject) => {
        out.end(() => resolve())
        out.on('error', reject)
      })
    } catch (e) {
      out.destroy()
      throw e
    }

    onProgress({
      pack,
      phase: 'extracting',
      percent: 99,
      receivedMb: totalMb,
      totalMb,
      message: 'Veritabanları kütüphaneye yerleştiriliyor…'
    })

    // Close active SQLite handles before overwriting DBs
    closeDatabases()

    // Extract using Windows built-in tar.exe (supports ZIP64 >4GB seamlessly!)
    const tarExe = process.platform === 'win32' ? 'tar.exe' : 'tar'
    await execFileAsync(tarExe, ['-xf', tmpZip, '-C', libDir])

    if (existsSync(tmpZip)) unlinkSync(tmpZip)

    // Reopen fresh databases
    openDatabases()

    onProgress({
      pack,
      phase: 'done',
      percent: 100,
      receivedMb: totalMb,
      totalMb,
      message: `${info.label} başarıyla kuruldu ✓`
    })

    return { ok: true, pack }
  } catch (err) {
    if (existsSync(tmpZip)) {
      try {
        unlinkSync(tmpZip)
      } catch {
        // ignore
      }
    }
    const msg = err instanceof Error ? err.message : String(err)
    onProgress({
      pack,
      phase: 'error',
      percent: 0,
      receivedMb: 0,
      totalMb: 0,
      message: `İndirme hatası: ${msg}`
    })
    throw err
  }
}
