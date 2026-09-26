import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import Database from 'better-sqlite3'
import { describe, expect, it } from 'vitest'
import { runMigrations } from '../src/main/db/migrate'

function makeMigrationsDir(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'kutuphanem-migrations-'))
  for (const [name, sql] of Object.entries(files)) {
    writeFileSync(join(dir, name), sql, 'utf-8')
  }
  return dir
}

describe('runMigrations', () => {
  it('applies .sql files in order and records them', () => {
    const dir = makeMigrationsDir({
      '001_init.sql': 'CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT);',
      '002_seed.sql': "INSERT INTO t (name) VALUES ('a');"
    })
    const db = new Database(':memory:')
    const applied = runMigrations(db, dir)
    expect(applied).toEqual(['001_init.sql', '002_seed.sql'])
    expect(db.prepare('SELECT name FROM t').all()).toEqual([{ name: 'a' }])
  })

  it('does not reapply already-applied migrations', () => {
    const dir = makeMigrationsDir({
      '001_init.sql': 'CREATE TABLE t (id INTEGER PRIMARY KEY);'
    })
    const db = new Database(':memory:')
    runMigrations(db, dir)
    const second = runMigrations(db, dir)
    expect(second).toEqual([])
  })
})
