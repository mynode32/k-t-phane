// @vitest-environment node
import { createServer, type Server } from 'node:http'
import { createHash, randomBytes } from 'node:crypto'
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('../src/main/db/connection', () => ({
  closeDatabases: vi.fn(),
  openDatabases: vi.fn(),
  getDataDir: () => tmpdir()
}))

import { downloadFileResumable, sha256File } from '../src/main/libraryDownloader'

const data = randomBytes(300_000)
const ranges: (string | undefined)[] = []
let dropFirst = true
let server: Server
let base = ''
let dir = ''

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'dl-test-'))
  server = createServer((req, res) => {
    if (req.url === '/missing') {
      res.writeHead(404).end()
      return
    }
    const range = req.headers.range
    ranges.push(range)
    const start = range ? Number(/bytes=(\d+)-/.exec(range)![1]) : 0
    const body = data.subarray(start)
    res.writeHead(range ? 206 : 200, { 'content-length': body.length })
    if (dropFirst && !range) {
      dropFirst = false
      res.write(body.subarray(0, 100_000))
      setTimeout(() => res.destroy(), 20) // bağlantı yarıda kopar
      return
    }
    res.end(body)
  })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})

afterAll(() => {
  server.close()
  rmSync(dir, { recursive: true, force: true })
})

describe('downloadFileResumable', () => {
  it('bağlantı kopunca Range ile kaldığı yerden devam eder ve dosya birebir aynı olur', async () => {
    const dest = join(dir, 'a.part')
    await downloadFileResumable(`${base}/file`, dest, data.length, () => undefined, 10)
    expect(readFileSync(dest).equals(data)).toBe(true)
    expect(ranges[0]).toBeUndefined()
    expect(ranges.some((r) => r && /^bytes=\d+-$/.test(r))).toBe(true)
  })

  it('önceden yarım kalmış dosyadan devam eder', async () => {
    const dest = join(dir, 'b.part')
    writeFileSync(dest, data.subarray(0, 50_000))
    ranges.length = 0
    await downloadFileResumable(`${base}/file`, dest, data.length, () => undefined, 10)
    expect(readFileSync(dest).equals(data)).toBe(true)
    expect(ranges[0]).toBe('bytes=50000-')
  })

  it('404 tekrar denenmeden hata verir', async () => {
    const dest = join(dir, 'c.part')
    await expect(downloadFileResumable(`${base}/missing`, dest, 0, () => undefined, 10)).rejects.toThrow('404')
    expect(existsSync(dest)).toBe(false)
  })
})

describe('sha256File', () => {
  it('doğru özeti üretir', async () => {
    const f = join(dir, 'h.bin')
    writeFileSync(f, data)
    expect(await sha256File(f)).toBe(createHash('sha256').update(data).digest('hex'))
  })
})
