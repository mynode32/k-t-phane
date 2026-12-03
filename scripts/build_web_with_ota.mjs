import { execSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const appDir = join(__dirname, '..', 'app')
const buildId = process.env.KUTUPHANEM_BUILD_ID || new Date().toISOString().replace(/[:.]/g, '-')
const env = { ...process.env, KUTUPHANEM_BUILD_ID: buildId }

console.log(`[Build:Web+OTA] buildId=${buildId}`)
execSync('npx vite build --config vite.web.config.ts', { cwd: appDir, env, stdio: 'inherit' })
execSync(`node "${join(__dirname, 'build_ota_bundle.mjs')}"`, { cwd: appDir, env, stdio: 'inherit' })
