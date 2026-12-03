import { createServer } from 'node:http'
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { networkInterfaces } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = join(__dirname, '..')
const apkPath = join(rootDir, 'Kutuphanem-v0.1.13.apk')
const distWebDir = join(rootDir, 'app', 'dist-web')
const dataRootDir = join(process.env.APPDATA || rootDir, 'kutuphanem', 'data')
const tefsirPath = join(dataRootDir, 'library', 'tefsir.db')
const syncSnapshotPath = join(dataRootDir, 'sync_snapshot.json')
const PORT = 8765

function getLocalIps() {
  const nets = networkInterfaces()
  const ips = []
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        ips.push(net.address)
      }
    }
  }
  return ips
}

const server = createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }
  const url = (req.url || '/').split('?')[0]

  if (url === '/api/sync/snapshot') {
    if (req.method === 'GET') {
      if (!existsSync(syncSnapshotPath)) {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ updatedAt: null, data: {} }))
        return
      }
      const raw = readFileSync(syncSnapshotPath, 'utf-8')
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' })
      res.end(raw)
      return
    }
    if (req.method === 'POST') {
      const chunks = []
      req.on('data', (c) => chunks.push(c))
      req.on('end', () => {
        try {
          const payload = JSON.parse(Buffer.concat(chunks).toString('utf-8'))
          mkdirSync(dirname(syncSnapshotPath), { recursive: true })
          const wrapped = { updatedAt: new Date().toISOString(), data: payload.data ?? payload }
          writeFileSync(syncSnapshotPath, JSON.stringify(wrapped, null, 2), 'utf-8')
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
          res.end(JSON.stringify({ ok: true, updatedAt: wrapped.updatedAt }))
        } catch (err) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' })
          res.end(JSON.stringify({ error: String(err) }))
        }
      })
      return
    }
  }

  if (url === '/version.json' || url === '/ota-bundle.zip') {
    const filePath = join(distWebDir, url.slice(1))
    if (!existsSync(filePath)) {
      res.writeHead(404)
      res.end('OTA dosyasi bulunamadi')
      return
    }
    const stat = statSync(filePath)
    res.writeHead(200, {
      'Content-Type': url.endsWith('.json') ? 'application/json; charset=utf-8' : 'application/zip',
      'Cache-Control': 'no-cache',
      'Content-Length': stat.size
    })
    createReadStream(filePath).pipe(res)
    return
  }

  if (url === '/Kutuphanem-v0.1.13.apk') {
    if (!existsSync(apkPath)) {
      res.writeHead(404)
      res.end('APK bulunamadi')
      return
    }
    const stat = statSync(apkPath)
    res.writeHead(200, {
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Disposition': 'attachment; filename="Kutuphanem-v0.1.13.apk"',
      'Content-Length': stat.size
    })
    createReadStream(apkPath).pipe(res)
    return
  }

  if (url === '/tefsir.db') {
    if (!existsSync(tefsirPath)) {
      res.writeHead(404)
      res.end('tefsir.db bulunamadi')
      return
    }
    const stat = statSync(tefsirPath)
    res.writeHead(200, {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'attachment; filename="tefsir.db"',
      'Content-Length': stat.size
    })
    createReadStream(tefsirPath).pipe(res)
    return
  }

  const apkSizeMb = existsSync(apkPath) ? (statSync(apkPath).size / (1024 * 1024)).toFixed(1) : '0'
  const tefsirExists = existsSync(tefsirPath)
  const tefsirSizeGb = tefsirExists ? (statSync(tefsirPath).size / (1024 * 1024 * 1024)).toFixed(2) : '0'

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
  res.end(`<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Kütüphanem — Telefona İndir</title>
  <style>
    body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:#050706; color:#f0ede6; display:flex; min-height:100vh; align-items:center; justify-content:center; padding:20px; }
    .card { max-width:420px; width:100%; background:#0f1412; border:1px solid rgba(255,255,255,0.1); border-radius:24px; padding:28px; text-align:center; box-shadow:0 20px 60px rgba(0,0,0,0.6); }
    h1 { margin:0 0 8px; font-size:24px; color:#e2bc6b; }
    p { margin:0 0 22px; font-size:14px; color:#a8b3ad; line-height:1.5; }
    a.btn { display:block; padding:16px 20px; border-radius:16px; background:#10b981; color:#04120d; font-weight:700; font-size:16px; text-decoration:none; margin-bottom:12px; }
    a.btn2 { display:block; padding:13px 18px; border-radius:14px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12); color:#e2bc6b; font-weight:600; font-size:13px; text-decoration:none; }
    .note { margin-top:16px; font-size:12px; color:#7c8a83; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Kütüphanem v0.1.13</h1>
    <p>Aynı Wi-Fi üzerinden kablosuz ve ultra hızlı indirme.</p>
    <a class="btn" href="/Kutuphanem-v0.1.13.apk">Kütüphanem APK İndir (${apkSizeMb} MB)</a>
    ${tefsirExists ? `<a class="btn2" href="/tefsir.db">İsteğe Bağlı: Büyük Tefsir Paketi (${tefsirSizeGb} GB)</a>` : ''}
    <div class="note">İndirme bitince bildirime dokunup "Yükle" de.</div>
  </div>
</body>
</html>`)
})

server.listen(PORT, '0.0.0.0', () => {
  const ips = getLocalIps()
  console.log('======================================================')
  console.log('  KUTUPHANEM WI-FI TELEFONA AKTARIM SUNUCUSU ACIK!')
  console.log('======================================================')
  console.log('')
  console.log('Telefonun ayni Wi-Fi agindayken Chrome/Tarayicida su adresi ac:')
  for (const ip of ips) {
    console.log(`  -->  http://${ip}:${PORT}`)
  }
  console.log('')
  console.log('Indirme bitince bu pencereyi kapatabilirsin.')
})
