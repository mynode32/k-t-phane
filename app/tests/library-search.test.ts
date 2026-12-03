import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import Database from 'better-sqlite3'
import { beforeEach, describe, expect, it } from 'vitest'
import { attachCatalog } from '../src/main/db/attachCatalog'
import { runMigrations } from '../src/main/db/migrate'
import type { Databases } from '../src/main/db/queries'
import {
  buildLibraryContext,
  detectFiqhTopic,
  detectSurahAyah,
  getFiqhSectionsAcrossMadhhabs
} from '../src/main/db/library-search'

const MIGRATIONS_ROOT = join(__dirname, '..', 'migrations')

function buildDbs(): Databases {
  const dir = mkdtempSync(join(tmpdir(), 'kutuphanem-library-search-'))
  const catalog = new Database(join(dir, 'catalog.db'))
  const quran = new Database(join(dir, 'quran.db'))
  const tefsir = new Database(join(dir, 'tefsir.db'))
  const hadis = new Database(join(dir, 'hadis.db'))
  const lugat = new Database(join(dir, 'lugat.db'))
  const zikir = new Database(join(dir, 'zikir.db'))
  const kitaplar = new Database(join(dir, 'kitaplar.db'))
  const user = new Database(join(dir, 'user.db'))

  runMigrations(catalog, join(MIGRATIONS_ROOT, 'catalog'))
  runMigrations(quran, join(MIGRATIONS_ROOT, 'quran'))
  runMigrations(tefsir, join(MIGRATIONS_ROOT, 'tefsir'))
  runMigrations(hadis, join(MIGRATIONS_ROOT, 'hadis'))
  runMigrations(lugat, join(MIGRATIONS_ROOT, 'lugat'))
  runMigrations(zikir, join(MIGRATIONS_ROOT, 'zikir'))
  runMigrations(kitaplar, join(MIGRATIONS_ROOT, 'kitaplar'))
  runMigrations(user, join(MIGRATIONS_ROOT, 'user'))

  quran.exec(`INSERT INTO surahs VALUES (39, 'سُورَةُ الزُّمَرِ', 'Zümer', 75, 'Mekki')`)
  quran.exec(
    `INSERT INTO ayahs (surah, ayah, text_uthmani, text_simple, text_normalized) VALUES
     (39, 53, 'قُلْ يَا عِبَادِيَ', 'قل يا عبادي', 'قل يا عبادي')`
  )
  quran.exec(`INSERT INTO ayahs_fts (surah, ayah, text_normalized) VALUES (39, 53, 'قل يا عبادي')`)

  catalog.exec(
    `INSERT INTO sources (id, title, author, language, type) VALUES
     ('tabari', 'Câmiu''l-Beyân', 'Taberî', 'ar', 'tefsir'),
     ('kuduri', 'Muhtasaru''l-Kudûrî', 'Kudûrî', 'ar', 'kitap'),
     ('muzani', 'Muhtasaru''l-Müzenî', 'Müzenî', 'ar', 'kitap')`
  )
  catalog.exec(
    `INSERT INTO tags (id, group_name, name) VALUES
     (1, 'mezhep', 'Hanefî'), (2, 'tur', 'Fıkıh'), (3, 'mezhep', 'Şâfiî')`
  )
  catalog.exec(
    `INSERT INTO source_tags (source_id, tag_id) VALUES
     ('kuduri', 1), ('kuduri', 2), ('muzani', 3), ('muzani', 2)`
  )
  attachCatalog(tefsir, catalog.name)
  attachCatalog(kitaplar, catalog.name)

  tefsir.exec(
    `INSERT INTO tafsir_entries (source_id, surah, ayah_from, ayah_to, text) VALUES
     ('tabari', 39, 53, 53, 'Zümer 53 hakkında Taberî tefsiri')`
  )

  kitaplar.exec(
    `INSERT INTO books (id, source_id, title, author) VALUES
     ('kuduri', 'kuduri', 'Muhtasaru''l-Kudûrî', 'Kudûrî'),
     ('muzani', 'muzani', 'Muhtasaru''l-Müzenî', 'Müzenî')`
  )
  kitaplar.exec(
    `INSERT INTO book_sections (id, book_id, parent_id, sort, title, text) VALUES
     (1, 'kuduri', NULL, 0, 'كتاب الصلاة', 'Hanefî namaz metni'),
     (2, 'muzani', NULL, 0, 'كتاب الصلاة', 'Şâfiî namaz metni'),
     (3, 'kuduri', NULL, 1, 'كتاب الزكاة', 'Hanefî zekât metni')`
  )
  kitaplar.exec(
    `INSERT INTO topics (id, title) VALUES ('namaz', 'Namaz'), ('zekat', 'Zekât')`
  )
  kitaplar.exec(
    `INSERT INTO book_sections_fts (book_id, section_id, text_normalized) VALUES
     ('kuduri', 1, 'حنفي نماز متني'), ('muzani', 2, 'شافعي نماز متني'), ('kuduri', 3, 'حنفي زكاه متني')`
  )

  hadis.exec(
    `INSERT INTO hadith_books (id, title, author, death_year_hijri, total_hadiths) VALUES
     ('bukhari', 'Sahîh-i Buhârî', 'İmam Buhârî', 256, 1)`
  )
  hadis.exec(
    `INSERT INTO hadiths (book_id, hadith_number, section_number, text_ar) VALUES ('bukhari', 1, 1, 'حديث نماز')`
  )
  hadis.exec(
    `INSERT INTO hadiths_fts (book_id, hadith_number, text_normalized) VALUES ('bukhari', 1, 'حديث نماز')`
  )

  return { catalog, quran, tefsir, hadis, lugat, zikir, kitaplar, user }
}

let dbs: Databases

beforeEach(() => {
  dbs = buildDbs()
})

describe('detectFiqhTopic', () => {
  it('detects a fıkıh topic by its own Turkish title word, from a free-form question', () => {
    expect(detectFiqhTopic(dbs, 'Bugün namaz konusunu çalışmak istiyorum')).toBe('namaz')
    expect(detectFiqhTopic(dbs, 'zekât nasıl verilir?')).toBe('zekat')
  })

  it('returns null when no topic word appears in the question', () => {
    expect(detectFiqhTopic(dbs, 'hava çok güzel bugün')).toBeNull()
  })
})

describe('detectSurahAyah', () => {
  it('detects a surah by its own Turkish name and an ayah number in the question', () => {
    expect(detectSurahAyah(dbs, 'Zümer suresinin 53. ayeti ne anlatıyor?')).toEqual({
      surah: 39,
      ayahFrom: 53,
      ayahTo: null
    })
  })

  it('detects an ayah range', () => {
    expect(detectSurahAyah(dbs, 'Zümer suresi 53-55 arası ayetler')).toEqual({
      surah: 39,
      ayahFrom: 53,
      ayahTo: 55
    })
  })

  it('returns null when no surah name is mentioned', () => {
    expect(detectSurahAyah(dbs, '53. ayet ne diyor?')).toBeNull()
  })
})

describe('getFiqhSectionsAcrossMadhhabs', () => {
  it('finds a topic\'s sections across every madhhab, not just the Hanefî-restricted Fıkıh screen', () => {
    const results = getFiqhSectionsAcrossMadhhabs(dbs, 'namaz')
    const bookIds = results.map((r) => r.book_id).sort()
    expect(bookIds).toEqual(['kuduri', 'muzani'])
    const muzani = results.find((r) => r.book_id === 'muzani')
    expect(muzani?.mezhep).toBe('Şâfiî')
    expect(muzani?.sections.map((s) => s.text)).toEqual(['Şâfiî namaz metni'])
  })

  it('returns an empty array for an unknown topic id', () => {
    expect(getFiqhSectionsAcrossMadhhabs(dbs, 'not-a-topic')).toEqual([])
  })
})

describe('buildLibraryContext', () => {
  it('builds context from a detected surah/ayah, citing the real ayah and its tafsirs', () => {
    const result = buildLibraryContext(dbs, 'Zümer suresinin 53. ayetindeki tefsirleri anlat')
    expect(result).not.toBeNull()
    expect(result?.contextText).toContain('قُلْ يَا عِبَادِيَ')
    expect(result?.contextText).toContain('Zümer 53 hakkında Taberî tefsiri')
    expect(result?.sources).toContainEqual({ label: '39:53', targetType: 'ayah', targetId: '39:53' })
  })

  it('builds context from a detected fıkıh topic, across every madhhab', () => {
    const result = buildLibraryContext(dbs, 'Namaz konusunu tüm kaynaklardan anlat')
    expect(result).not.toBeNull()
    expect(result?.contextText).toContain('Hanefî namaz metni')
    expect(result?.contextText).toContain('Şâfiî namaz metni')
    expect(result?.sources.map((s) => s.targetType)).toEqual(['book_section', 'book_section'])
  })

  it('returns null when nothing in the library plausibly relates to the question', () => {
    expect(buildLibraryContext(dbs, 'yarın hava nasıl olacak')).toBeNull()
  })

  it('detects ASCII-spelled "Buruc Suresi" for "Bürûc" and returns full-surah Turkish meals', () => {
    dbs.quran.exec(`INSERT INTO surahs VALUES (85, 'سُورَةُ البُرُوجِ', 'Bürûc', 2, 'Mekki')`)
    dbs.quran.exec(
      `INSERT INTO ayahs (surah, ayah, text_uthmani, text_simple, text_normalized) VALUES
       (85, 1, 'وَالسَّمَاءِ ذَاتِ الْبُرُوجِ', 'والسماء ذات البروج', 'والسماء ذات البروج'),
       (85, 2, 'وَالْيَوْمِ الْمَوْعُودِ', 'واليوم الموعود', 'واليوم الموعود')`
    )
    dbs.quran.exec(
      `INSERT INTO meal_sources (id, title, translator, origin_url, license_note, ordering) VALUES ('diyanet', 'Diyanet Meali', 'Diyanet', 'https://kuran.diyanet.gov.tr', 'public', 1)`
    )
    dbs.quran.exec(
      `INSERT INTO meal_entries (source_id, surah, ayah, text) VALUES
       ('diyanet', 85, 1, 'İçinde burçları bulunan göğe and olsun;'),
       ('diyanet', 85, 2, 'Söz verilen kıyamet gününe and olsun;')`
    )

    expect(detectSurahAyah(dbs, 'Buruc Suresi meali nedir?')).toEqual({
      surah: 85,
      ayahFrom: 1,
      ayahTo: null
    })

    const result = buildLibraryContext(dbs, 'Buruc Suresi meali nedir?')
    expect(result).not.toBeNull()
    expect(result?.contextText).toContain('İçinde burçları bulunan göğe and olsun;')
    expect(result?.contextText).toContain('Söz verilen kıyamet gününe and olsun;')
    expect(result?.directMealMarkdown).toContain('Bürûc Sûresi')
    expect(result?.directMealMarkdown).toContain('İçinde burçları bulunan göğe and olsun;')
  })
})

