import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import Database from 'better-sqlite3'
import { describe, expect, it } from 'vitest'
import { attachCatalog } from '../src/main/db/attachCatalog'

describe('attachCatalog', () => {
  it('attaches catalog even when the data directory path contains an apostrophe', () => {
    // A literal ' in the path used to break `ATTACH DATABASE '${path}'` string
    // interpolation; parameter binding must be used instead.
    const dir = mkdtempSync(join(tmpdir(), "kutuphanem-o'brien-"))
    const catalog = new Database(join(dir, 'catalog.db'))
    catalog.exec("CREATE TABLE sources (id TEXT PRIMARY KEY, title TEXT)")
    catalog.prepare('INSERT INTO sources VALUES (?, ?)').run('x', 'Test Source')

    const tefsir = new Database(join(dir, 'tefsir.db'))
    attachCatalog(tefsir, catalog.name)

    expect(tefsir.prepare('SELECT title FROM catalog.sources WHERE id = ?').get('x')).toEqual({
      title: 'Test Source'
    })
  })
})
