import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type Database from 'better-sqlite3'

export function runMigrations(db: Database.Database, migrationsDir: string): string[] {
  db.exec('CREATE TABLE IF NOT EXISTS _migrations (filename TEXT PRIMARY KEY, applied_at TEXT NOT NULL)')
  const appliedRows = db.prepare('SELECT filename FROM _migrations').all() as { filename: string }[]
  const applied = new Set(appliedRows.map((row) => row.filename))

  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort()

  const newlyApplied: string[] = []
  for (const file of files) {
    if (applied.has(file)) continue
    const sql = readFileSync(join(migrationsDir, file), 'utf-8')
    const runOne = db.transaction(() => {
      try {
        db.exec(sql)
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err)
        if (msg.includes('duplicate column name') || msg.includes('already exists')) {
          // Column or table was already created in earlier seed/script; safe to continue.
        } else {
          throw err
        }
      }
      db.prepare('INSERT INTO _migrations (filename, applied_at) VALUES (?, ?)').run(
        file,
        new Date().toISOString()
      )
    })
    runOne()
    newlyApplied.push(file)
  }
  return newlyApplied
}
