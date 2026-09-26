import type Database from 'better-sqlite3'

export function attachCatalog(tefsir: Database.Database, catalogPath: string): void {
  tefsir.prepare('ATTACH DATABASE ? AS catalog').run(catalogPath)
}
