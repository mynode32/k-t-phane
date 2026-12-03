import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { networkInterfaces } from 'node:os'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = join(__dirname, '..')
const appDir = join(rootDir, 'app')
const deployVercel = process.argv.includes('--vercel')

function run(cmd, cwd) {
  console.log(`\n[OTA-RELEASE] > ${cmd}`)
  execSync(cmd, { cwd, stdio: 'inherit' })
}

function getLanIp() {
  const nets = networkInterfaces()
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) return net.address
    }
  }
  return '127.0.0.1'
}

run('npm run typecheck', appDir)
run('npm run build:web', appDir)

const versionPath = join(appDir, 'dist-web', 'version.json')
const meta = JSON.parse(readFileSync(versionPath, 'utf-8'))
const lanIp = getLanIp()

console.log('\n======================================================')
console.log('  KUTUPHANEM OTA YAYIN PAKETI HAZIR!')
console.log(`  buildId : ${meta.buildId}`)
console.log(`  Wi-Fi   : http://${lanIp}:8765/version.json`)
console.log('======================================================')

if (deployVercel) {
  console.log('\n[OTA-RELEASE] Vercel bulut yayini baslatiliyor...')
  run('npx vercel --prod --yes', rootDir)
}
