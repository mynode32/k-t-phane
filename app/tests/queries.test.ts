import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import Database from 'better-sqlite3'
import { beforeEach, describe, expect, it } from 'vitest'
import { attachCatalog } from '../src/main/db/attachCatalog'
import { runMigrations } from '../src/main/db/migrate'
import {
  addBookmark,
  addChatMessage,
  addNote,
  addPersonalBook,
  clearChatHistory,
  getBookProgress,
  getBookSections,
  getHadithByNumber,
  getHadiths,
  getHadithSections,
  getMealsForAyah,
  getReadingProgress,
  getSiraEventSections,
  getAyahTafsirCounts,
  getSurahHadiths,
  getTafsirsForAyah,
  getTafsirsForSurah,
  getTafsirsForSurahPage,
  getTopicComparison,
  globalSearch,
  getSetting,
  getWirdCounters,
  getWirdForDay,
  getWirdLog,
  getWirdLogMonth,
  getWordInfo,
  deleteNote,
  isBookmarked,
  isLibraryEmpty,
  listAllNotes,
  listBooks,
  listBooksWithMeta,
  listBookmarks,
  listChatHistory,
  listHadithBooks,
  listNotes,
  listPersonalBooks,
  listRecentlyRead,
  listSiraEvents,
  listSurahs,
  listTopics,
  listWirdTexts,
  removeBookmark,
  removePersonalBook,
  searchAyahs,
  searchByRoot,
  searchDictionary,
  searchBookSections,
  searchHadiths,
  searchTafsirs,
  setBookProgress,
  setReadingProgress,
  setSetting,
  setWirdCounter,
  setWirdDone,
  type Databases
} from '../src/main/db/queries'

const MIGRATIONS_ROOT = join(__dirname, '..', 'migrations')

function buildDbs(): Databases {
  // Real temp files, not ':memory:' — ATTACH DATABASE can't share a bare
  // ':memory:' handle across connections (each is a private, isolated DB),
  // and getTafsirsForAyah's cross-db join needs tefsir to see catalog's data.
  const dir = mkdtempSync(join(tmpdir(), 'kutuphanem-queries-'))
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

  quran.exec(`INSERT INTO surahs VALUES (1, 'سُورَةُ ٱلْفَاتِحَةِ', 'Fatiha', 2, 'Mekki')`)
  quran.exec(
    `INSERT INTO ayahs (surah, ayah, text_uthmani, text_simple, text_normalized) VALUES
     (1, 1, 'بِسْمِ اللَّهِ', 'بسم الله', 'بسم الله'),
     (1, 2, 'الرَّحْمَٰنِ الرَّحِيمِ', 'الرحمن الرحيم', 'الرحمن الرحيم')`
  )
  quran.exec(
    `INSERT INTO meal_sources (id, title, translator, origin_url, license_note, ordering) VALUES
     ('elmalili-hamdi-yazir', 'Hak Dini Kur’an Dili - Meal', 'Elmalılı Muhammed Hamdi Yazır', 'https://example.test/elmalili', 'Test source', 10),
     ('diyanet', 'Kur’an-ı Kerim Meali', 'Diyanet İşleri Başkanlığı', 'https://example.test/diyanet', 'Test source', 20)`
  )
  quran.exec(
    `INSERT INTO meal_entries (source_id, surah, ayah, text) VALUES
     ('elmalili-hamdi-yazir', 1, 1, 'Elmalılı meal metni'),
     ('diyanet', 1, 1, 'Diyanet meal metni')`
  )
  quran.exec(
    `INSERT INTO ayahs_fts (surah, ayah, text_normalized) VALUES
     (1, 1, 'بسم الله'), (1, 2, 'الرحمن الرحيم')`
  )

  catalog.exec(
    `INSERT INTO sources (id, title, author, language, type) VALUES ('ibnkathir', 'İbn Kesîr', 'İbn Kesîr', 'ar', 'tefsir')`
  )
  catalog.exec(`INSERT INTO tags (id, group_name, name) VALUES (1, 'mezhep', 'Ehl-i Sünnet')`)
  catalog.exec(`INSERT INTO source_tags (source_id, tag_id) VALUES ('ibnkathir', 1)`)
  tefsir.exec(
    `INSERT INTO tafsir_entries (source_id, surah, ayah_from, ayah_to, text) VALUES ('ibnkathir', 1, 1, 1, 'Besmele tefsiri')`
  )
  tefsir.exec(
    `INSERT INTO tafsir_entries_fts (source_id, surah, ayah_from, text_normalized) VALUES ('ibnkathir', 1, 1, 'Besmele tefsiri')`
  )
  attachCatalog(tefsir, catalog.name)

  hadis.exec(
    `INSERT INTO hadith_books (id, title, author, death_year_hijri, total_hadiths) VALUES
     ('bukhari', 'Sahîh-i Buhârî', 'İmam Buhârî', 256, 2)`
  )
  hadis.exec(
    `INSERT INTO hadith_sections (book_id, section_number, name, hadith_first, hadith_last) VALUES
     ('bukhari', 1, 'Revelation', 1, 2)`
  )
  hadis.exec(
    `INSERT INTO hadiths (book_id, hadith_number, section_number, text_ar, text_tr) VALUES
     ('bukhari', 1, 1, 'حديث الأول', NULL),
     ('bukhari', 2, 1, 'حديث الثاني', 'İkinci hadis')`
  )
  hadis.exec(
    `INSERT INTO hadiths_fts (book_id, hadith_number, text_normalized) VALUES
     ('bukhari', 1, 'حديث الاول'),
     ('bukhari', 2, 'حديث الثاني')`
  )

  lugat.exec(
    `INSERT INTO word_morphology (surah, ayah, word_position, segment_position, text_ar, pos, root, lemma, features) VALUES
     (1, 1, 1, 1, 'بِ', 'P', NULL, 'ب', 'P|PREF|LEM:ب'),
     (1, 1, 1, 2, 'سْمِ', 'N', 'سمو', 'اسْم', 'ROOT:سمو|LEM:اسْم|M|GEN'),
     (1, 1, 2, 1, 'ٱللَّهِ', 'N', 'أله', 'اللَّه', 'PN|ROOT:أله|LEM:اللَّه|GEN')`
  )
  lugat.exec(
    `INSERT INTO word_glosses (surah, ayah, word_position, text_ar, gloss_en, transliteration) VALUES
     (1, 1, 1, 'بِسْمِ', 'In (the) name', 'bismi'),
     (1, 1, 2, 'ٱللَّهِ', 'Allah', 'al-lahi')`
  )
  lugat.exec(
    `INSERT INTO word_translations_tr (surah, ayah, word_position, text_ar, meaning_tr) VALUES
     (1, 1, 1, 'بِسْمِ', 'adıyla')`
  )
  lugat.exec(
    `INSERT INTO dictionary_entries (headword_ar, meaning_tr, source, license) VALUES
     ('شَيْخ', 'yaşlı adam; dinî önder', 'Vikisözlük (tr.wiktionary.org)', 'CC BY-SA 4.0')`
  )

  zikir.exec(
    `INSERT INTO wird_texts (id, title, collection, day_of_week, ordering, text_ar) VALUES
     ('dalail-hizb-1', 'Hizb 1', 'dalail-khayrat', 1, 1, 'بِسْمِ اللَّهِ'),
     ('dalail-hizb-2', 'Hizb 2', 'dalail-khayrat', 2, 2, 'الرَّحْمَٰنِ')`
  )

  catalog.exec(
    `INSERT INTO sources (id, title, author, language, type) VALUES
     ('kuduri', 'Muhtasaru''l-Kudûrî', 'Kudûrî', 'ar', 'kitap'),
     ('sira', 'Sîret', 'İbn İshâk', 'ar', 'kitap')`
  )
  catalog.exec(`INSERT INTO tags (id, group_name, name) VALUES (2, 'mezhep', 'Hanefî'), (3, 'tur', 'Siyer')`)
  catalog.exec(`INSERT INTO source_tags (source_id, tag_id) VALUES ('kuduri', 2), ('sira', 3)`)
  kitaplar.exec(
    `INSERT INTO books (id, source_id, title, author) VALUES
     ('kuduri', 'kuduri', 'Muhtasaru''l-Kudûrî', 'Kudûrî'),
     ('sira', 'sira', 'Sîret', 'İbn İshâk')`
  )
  kitaplar.exec(
    `INSERT INTO book_sections (id, book_id, parent_id, sort, title, text) VALUES
     (1, 'kuduri', NULL, 0, 'كتاب الطهارة', 'metin taharet'),
     (2, 'kuduri', NULL, 1, 'كتاب الصلاة', 'metin namaz'),
     (3, 'sira', NULL, 0, 'حديث الفيل', 'fil vakasi metni')`
  )
  kitaplar.exec(
    `INSERT INTO book_sections_fts (book_id, section_id, text_normalized) VALUES
     ('kuduri', 1, 'كتاب الطهاره متن طهارت'),
     ('sira', 3, 'حديث الفيل فيل واقعه متني')`
  )
  kitaplar.exec(`INSERT INTO topics (id, title) VALUES ('taharet', 'Taharet / Abdest')`)
  kitaplar.exec(`INSERT INTO topic_links (topic_id, book_section_id) VALUES ('taharet', 1)`)
  kitaplar.exec(`INSERT INTO sira_events (id, name, year_hijri, place) VALUES ('fil-vakasi', 'Fil Vakası', NULL, 'Mekke')`)
  kitaplar.exec(`INSERT INTO sira_links (event_id, book_section_id) VALUES ('fil-vakasi', 3)`)
  attachCatalog(kitaplar, catalog.name)

  return { catalog, quran, tefsir, hadis, lugat, zikir, kitaplar, user }
}

describe('queries', () => {
  let dbs: Databases

  beforeEach(() => {
    dbs = buildDbs()
  })

  it('lists surahs', () => {
    expect(listSurahs(dbs)).toEqual([
      { number: 1, name_ar: 'سُورَةُ ٱلْفَاتِحَةِ', name_tr: 'Fatiha', ayah_count: 2, revelation_place: 'Mekki' }
    ])
  })

  it('returns tafsirs joined with source metadata and mezhep tag for an ayah', () => {
    const result = getTafsirsForAyah(dbs, 1, 1)
    expect(result[0]).toMatchObject({
      source_id: 'ibnkathir',
      title: 'İbn Kesîr',
      author: 'İbn Kesîr',
      text: 'Besmele tefsiri',
      mezhep: 'Ehl-i Sünnet',
      language: 'ar'
    })
  })

  it('returns an empty array when no source has a tafsir for that ayah', () => {
    expect(getTafsirsForAyah(dbs, 1, 2)).toEqual([])
  })

  it('returns every imported meal for an ayah with its attribution', () => {
    expect(getMealsForAyah(dbs, 1, 1)).toEqual([
      expect.objectContaining({ source_id: 'elmalili-hamdi-yazir', text: 'Elmalılı meal metni' }),
      expect.objectContaining({ source_id: 'diyanet', text: 'Diyanet meal metni' })
    ])
    expect(getMealsForAyah(dbs, 1, 2)).toEqual([])
  })

  it('returns a tafsir entry that spans a range of ayahs, for any ayah inside it (Faz 5 rivayet tefsirs)', () => {
    dbs.tefsir.exec(
      `INSERT INTO tafsir_entries (source_id, surah, ayah_from, ayah_to, text)
       VALUES ('ibnkathir', 2, 8, 15, 'Münafıklar hakkında birleşik rivayet')`
    )
    expect(getTafsirsForAyah(dbs, 2, 8)).toMatchObject([{ text: 'Münafıklar hakkında birleşik rivayet' }])
    expect(getTafsirsForAyah(dbs, 2, 12)).toMatchObject([{ text: 'Münafıklar hakkında birleşik rivayet' }])
    expect(getTafsirsForAyah(dbs, 2, 15)).toMatchObject([{ text: 'Münafıklar hakkında birleşik rivayet' }])
    expect(getTafsirsForAyah(dbs, 2, 16)).toEqual([])
    expect(getTafsirsForAyah(dbs, 2, 7)).toEqual([])
  })

  it('returns all tafsir entries of a surah in ayah order for a single tafsir source', () => {
    dbs.catalog.exec(
      `INSERT INTO sources (id, title, author, language, type) VALUES ('taberi', 'Taberî Tefsiri', 'İmam Taberî', 'tr', 'tefsir')`
    )
    dbs.tefsir.exec(
      `INSERT INTO tafsir_entries (source_id, surah, ayah_from, ayah_to, text) VALUES
       ('ibnkathir', 1, 2, 2, 'Hamd ve Rahmet tefsiri'),
       ('taberi', 1, 1, 1, 'Taberi besmele'),
       ('taberi', 1, 2, 2, 'Taberi hamd')`
    )

    const ibnkathirFatiha = getTafsirsForSurah(dbs, 1, 'ibnkathir')
    expect(ibnkathirFatiha).toHaveLength(2)
    expect(ibnkathirFatiha.map((r) => [r.ayah_from, r.ayah_to, r.text])).toEqual([
      [1, 1, 'Besmele tefsiri'],
      [2, 2, 'Hamd ve Rahmet tefsiri']
    ])

    const taberiFatiha = getTafsirsForSurah(dbs, 1, 'taberi')
    expect(taberiFatiha).toHaveLength(2)
    expect(taberiFatiha[0]).toMatchObject({ source_id: 'taberi', title: 'Taberî Tefsiri', text: 'Taberi besmele' })
    expect(getTafsirsForSurah(dbs, 1, '')).toEqual([])

    // SQL pagination & search + per-ayah coverage counts
    const page1 = getTafsirsForSurahPage(dbs, 1, 'taberi', { limit: 1, offset: 0 })
    expect(page1.entries).toHaveLength(1)
    expect(page1.totalCount).toBe(2)
    expect(page1.hasMore).toBe(true)
    expect(page1.ayahRanges).toEqual([
      { ayah_from: 1, ayah_to: 1 },
      { ayah_from: 2, ayah_to: 2 }
    ])
    const page2 = getTafsirsForSurahPage(dbs, 1, 'taberi', { limit: 1, offset: 1 })
    expect(page2.entries[0]?.text).toBe('Taberi hamd')
    expect(page2.hasMore).toBe(false)

    const searched = getTafsirsForSurahPage(dbs, 1, 'taberi', { search: 'hamd' })
    expect(searched.entries).toHaveLength(1)
    expect(searched.entries[0]?.ayah_from).toBe(2)

    // Turkish locale normalization (İbrahim === ibrahim), Arabic diacritics, and literal '%' wildcard safety
    dbs.tefsir.exec(
      `INSERT INTO tafsir_entries (source_id, surah, ayah_from, ayah_to, text) VALUES
       ('taberi', 2, 1, 1, 'Hz. İbrahim aleyhisselam ve رَحْمَةُ الله hakkında açıklama'),
       ('taberi', 2, 2, 2, 'Diğer bir ayet metni')`
    )
    const upperTr = getTafsirsForSurahPage(dbs, 2, 'taberi', { search: 'İbrahim' })
    const lowerTr = getTafsirsForSurahPage(dbs, 2, 'taberi', { search: 'ibrahim' })
    expect(upperTr.totalCount).toBe(1)
    expect(lowerTr.totalCount).toBe(1)
    expect(lowerTr.entries[0]?.ayah_from).toBe(1)

    const literalPct = getTafsirsForSurahPage(dbs, 2, 'taberi', { search: '%' })
    expect(literalPct.totalCount).toBe(0)

    const arabicNorm = getTafsirsForSurahPage(dbs, 2, 'taberi', { search: 'رحمة' })
    expect(arabicNorm.totalCount).toBe(1)

    const counts = getAyahTafsirCounts(dbs, 1, 1)
    expect(counts).toEqual({ total: 2, trCount: 1, arCount: 1 })
    const filteredCounts = getAyahTafsirCounts(dbs, 1, 1, ['taberi'])
    expect(filteredCounts).toEqual({ total: 1, trCount: 1, arCount: 0 })

    // Structured meal combined ranges without mutating pure meal text
    dbs.quran.exec(
      `INSERT INTO meal_combined_ranges (source_id, surah, ayah, ayah_from, ayah_to) VALUES ('diyanet', 1, 1, 1, 2)`
    )
    const mealsWithRange = getMealsForAyah(dbs, 1, 1)
    const diyMeal = mealsWithRange.find((m) => m.source_id === 'diyanet')
    expect(diyMeal?.text).toBe('Diyanet meal metni')
    expect(diyMeal?.combined_from).toBe(1)
    expect(diyMeal?.combined_to).toBe(2)
  })

  it('finds ayahs via normalized full-text search regardless of diacritics', () => {
    const result = searchAyahs(dbs, 'بسم')
    expect(result[0]).toMatchObject({ surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ' })
  })

  it('persists and restores reading progress in user.db', () => {
    expect(getReadingProgress(dbs)).toBeNull()
    setReadingProgress(dbs, 2, 5)
    expect(getReadingProgress(dbs)).toEqual({ surah: 2, ayah: 5 })
  })

  it('keeps reading progress in user.db after the content databases are deleted and rebuilt', () => {
    setReadingProgress(dbs, 2, 5)
    const dir = dirname(dbs.catalog.name)
    const userPath = dbs.user.name

    dbs.catalog.close()
    dbs.quran.close()
    dbs.tefsir.close()
    dbs.hadis.close()
    dbs.kitaplar.close()
    dbs.user.close()
    rmSync(join(dir, 'catalog.db'))
    rmSync(join(dir, 'quran.db'))
    rmSync(join(dir, 'tefsir.db'))
    rmSync(join(dir, 'hadis.db'))
    // user.db is deliberately left on disk, untouched, exactly as the real
    // app's re-import flow only ever regenerates library.db content.

    const rebuiltCatalog = new Database(join(dir, 'catalog.db'))
    const rebuiltQuran = new Database(join(dir, 'quran.db'))
    const rebuiltTefsir = new Database(join(dir, 'tefsir.db'))
    const rebuiltHadis = new Database(join(dir, 'hadis.db'))
    const reopenedUser = new Database(userPath)
    runMigrations(rebuiltCatalog, join(MIGRATIONS_ROOT, 'catalog'))
    runMigrations(rebuiltQuran, join(MIGRATIONS_ROOT, 'quran'))
    runMigrations(rebuiltTefsir, join(MIGRATIONS_ROOT, 'tefsir'))
    runMigrations(rebuiltHadis, join(MIGRATIONS_ROOT, 'hadis'))
    attachCatalog(rebuiltTefsir, rebuiltCatalog.name)

    const rebuilt: Databases = {
      catalog: rebuiltCatalog,
      quran: rebuiltQuran,
      tefsir: rebuiltTefsir,
      hadis: rebuiltHadis,
      lugat: dbs.lugat,
      zikir: dbs.zikir,
      kitaplar: dbs.kitaplar,
      user: reopenedUser
    }
    expect(isLibraryEmpty(rebuilt)).toBe(true) // content really was wiped
    expect(getReadingProgress(rebuilt)).toEqual({ surah: 2, ayah: 5 })
  })

  it('lists hadith books, sections, and hadiths for a section', () => {
    expect(listHadithBooks(dbs)[0]).toMatchObject({
      id: 'bukhari', title: 'Sahîh-i Buhârî', author: 'İmam Buhârî', death_year_hijri: 256, total_hadiths: 2
    })
    expect(getHadithSections(dbs, 'bukhari')[0]).toMatchObject({
      section_number: 1, name: 'Revelation', hadith_first: 1, hadith_last: 2
    })
    expect(getHadiths(dbs, 'bukhari', 1)).toMatchObject([
      { book_id: 'bukhari', hadith_number: 1, section_number: 1, text_ar: 'حديث الأول', text_tr: null, translation_source: null, translation_kind: null },
      { book_id: 'bukhari', hadith_number: 2, section_number: 1, text_ar: 'حديث الثاني', text_tr: 'İkinci hadis', translation_source: null, translation_kind: null }
    ])
  })

  it('looks up a single hadith directly by number, per the spec\'s "hadis numarasıyla erişim"', () => {
    expect(getHadithByNumber(dbs, 'bukhari', 2)).toMatchObject({
      book_id: 'bukhari',
      hadith_number: 2,
      section_number: 1,
      text_ar: 'حديث الثاني',
      text_tr: 'İkinci hadis',
      translation_source: null,
      translation_kind: null
    })
    expect(getHadithByNumber(dbs, 'bukhari', 999)).toBeNull()
  })

  it('returns a word\'s morphology segments, gloss and Turkish meaning for word-click lookup', () => {
    expect(getWordInfo(dbs, 1, 1, 1)).toEqual({
      segments: [
        { segment_position: 1, text_ar: 'بِ', pos: 'P', root: null, lemma: 'ب' },
        { segment_position: 2, text_ar: 'سْمِ', pos: 'N', root: 'سمو', lemma: 'اسْم' }
      ],
      gloss_en: 'In (the) name',
      transliteration: 'bismi',
      meaning_tr: 'adıyla'
    })
  })

  it('returns a null Turkish meaning when the word has no translation row', () => {
    expect(getWordInfo(dbs, 1, 1, 2).meaning_tr).toBeNull()
  })

  it('finds every Qur\'an occurrence of a given root', () => {
    expect(searchByRoot(dbs, 'أله')).toEqual([{ surah: 1, ayah: 1, word_position: 2, text_ar: 'ٱللَّهِ' }])
    expect(searchByRoot(dbs, 'xyz')).toEqual([])
  })

  it('finds a Qur\'an word\'s meaning by free-text search, ignoring diacritics', () => {
    expect(searchDictionary(dbs, 'بسمِ')).toEqual([
      { headword_ar: 'بِسْمِ', meaning_tr: 'adıyla', source: "Kur'an (Açık Kuran)" }
    ])
  })

  it('finds a non-Qur\'an word in the general dictionary', () => {
    expect(searchDictionary(dbs, 'شيخ')).toEqual([
      { headword_ar: 'شَيْخ', meaning_tr: 'yaşlı adam; dinî önder', source: 'Vikisözlük (tr.wiktionary.org)' }
    ])
  })

  it('returns an empty list for a word in neither source', () => {
    expect(searchDictionary(dbs, 'xyz')).toEqual([])
  })

  it('finds rich Arabic-Turkish dictionary entries with primary, secondary meanings, morphology, stems and Turkish FTS', () => {
    dbs.lugat.exec(`
      INSERT INTO arabic_dictionary (id, word_ar, word_norm, meanings_primary, meanings_secondary, morphology_note, morphology_norm, example_ar, example_tr)
      VALUES
        (1, 'كَتَبَ', 'كتب', 'yazmak · telif etmek', 'vasiyetle bırakmak · takdir etmek · kaleme almak', 'كَتْبٌ, كِتَابٌ ﹹ', 'كتب كتاب كتبة كتابة', 'كَتَبَ الطَّالِبُ الدَّرْسَ.', 'Öğrenci dersi yazdı.'),
        (2, 'مَسْجِد', 'مسجد', 'mescit · cami', 'secde edilen yer', 'ç. مَسَاجِد', 'چ مساجد', NULL, NULL),
        (3, 'عَهْد', 'عهد', 'çağ · yemin · sözleşme · ahit', 'sorumluluk · misak · dönem', 'ç. عُهُود', 'چ عهود', NULL, NULL);
      INSERT INTO arabic_dictionary_fts(arabic_dictionary_fts) VALUES('rebuild');
    `)

    const direct = searchDictionary(dbs, 'كتب')
    expect(direct[0]).toMatchObject({
      headword_ar: 'كَتَبَ',
      meaning_tr: 'yazmak · telif etmek',
      source: 'Tevakku',
      meanings_secondary: 'vasiyetle bırakmak · takdir etmek · kaleme almak',
      morphology_note: 'كَتْبٌ, كِتَابٌ ﹹ',
      example_ar: 'كَتَبَ الطَّالِبُ الدَّرْسَ.',
      example_tr: 'Öğrenci dersi yazdı.'
    })

    // Prefix-stripped Arabic query: بالمسجد -> مسجد
    const stemmed = searchDictionary(dbs, 'بِالْمَسْجِدِ')
    expect(stemmed.some((m) => m.headword_ar === 'مَسْجِد' && m.meaning_tr.includes('mescit'))).toBe(true)

    // Plural morphology lookup: مساجد -> مسجد
    const plural = searchDictionary(dbs, 'مساجد')
    expect(plural.some((m) => m.headword_ar === 'مَسْجِد')).toBe(true)

    // Turkish -> Arabic FTS lookup
    const trSearch = searchDictionary(dbs, 'sözleşme')
    expect(trSearch.some((m) => m.headword_ar === 'عَهْد')).toBe(true)
  })

  it('lists all wird texts and filters by day of week', () => {
    expect(listWirdTexts(dbs).map((w) => w.id)).toEqual(['dalail-hizb-1', 'dalail-hizb-2'])
    expect(getWirdForDay(dbs, 1)[0]).toMatchObject({
      id: 'dalail-hizb-1', title: 'Hizb 1', collection: 'dalail-khayrat', day_of_week: 1, ordering: 1, text_ar: 'بِسْمِ اللَّهِ'
    })
    expect(getWirdForDay(dbs, 3)).toEqual([])
  })

  it('tracks which wirds were read on a given date, in user.db', () => {
    expect(getWirdLog(dbs, '2026-09-27')).toEqual({})
    setWirdDone(dbs, '2026-09-27', 'dalail-hizb-1', true)
    expect(getWirdLog(dbs, '2026-09-27')).toEqual({ 'dalail-hizb-1': true })
    setWirdDone(dbs, '2026-09-27', 'dalail-hizb-1', false)
    expect(getWirdLog(dbs, '2026-09-27')).toEqual({ 'dalail-hizb-1': false })
  })

  it('counts completed wirds per day for a month, for the Zikir calendar', () => {
    expect(getWirdLogMonth(dbs, '2026-09')).toEqual({})

    setWirdDone(dbs, '2026-09-27', 'dalail-hizb-1', true)
    setWirdDone(dbs, '2026-09-27', 'dalail-hizb-2', true)
    setWirdDone(dbs, '2026-09-28', 'dalail-hizb-1', true)
    setWirdDone(dbs, '2026-09-29', 'dalail-hizb-1', false)
    setWirdDone(dbs, '2026-08-15', 'dalail-hizb-1', true)

    expect(getWirdLogMonth(dbs, '2026-09')).toEqual({ '2026-09-27': 2, '2026-09-28': 1 })
  })

  it('stores per-day dhikr counters so they survive an app restart', () => {
    expect(getWirdCounters(dbs, '2026-09-27')).toEqual({})
    setWirdCounter(dbs, '2026-09-27', 'dalail-hizb-1', 33)
    setWirdCounter(dbs, '2026-09-27', '__genel_tesbih__', 100)
    expect(getWirdCounters(dbs, '2026-09-27')).toEqual({ 'dalail-hizb-1': 33, '__genel_tesbih__': 100 })
    // Overwrite (not increment) and clamp negative values to 0.
    setWirdCounter(dbs, '2026-09-27', 'dalail-hizb-1', 7)
    setWirdCounter(dbs, '2026-09-27', 'dalail-hizb-1', -5)
    expect(getWirdCounters(dbs, '2026-09-27')['dalail-hizb-1']).toBe(0)
    // Other days stay isolated.
    expect(getWirdCounters(dbs, '2026-09-28')).toEqual({})
  })

  it('lists books and their sections for the general book reader', () => {
    expect(listBooks(dbs)).toEqual([
      { id: 'kuduri', title: "Muhtasaru'l-Kudûrî", author: 'Kudûrî' },
      { id: 'sira', title: 'Sîret', author: 'İbn İshâk' }
    ])
    expect(listBooksWithMeta(dbs)).toEqual([
      { id: 'kuduri', title: "Muhtasaru'l-Kudûrî", author: 'Kudûrî', category: null, language: 'ar', mezhep: 'Hanefî' },
      { id: 'sira', title: 'Sîret', author: 'İbn İshâk', category: 'Siyer', language: 'ar', mezhep: null }
    ])
    expect(getBookSections(dbs, 'kuduri')).toEqual([
      { id: 1, book_id: 'kuduri', parent_id: null, sort: 0, title: 'كتاب الطهارة', text: 'metin taharet' },
      { id: 2, book_id: 'kuduri', parent_id: null, sort: 1, title: 'كتاب الصلاة', text: 'metin namaz' }
    ])
  })

  it('persists and restores a general book\'s reading progress separately from the Qur\'an\'s', () => {
    expect(getBookProgress(dbs, 'kuduri')).toBeNull()
    setBookProgress(dbs, 'kuduri', 2)
    expect(getBookProgress(dbs, 'kuduri')).toBe(2)
    expect(getReadingProgress(dbs)).toBeNull()
  })

  it('opens the fıkıh topic comparison screen with each madhhab\'s matching bab side by side', () => {
    expect(listTopics(dbs)).toEqual([{ id: 'taharet', title: 'Taharet / Abdest' }])
    expect(getTopicComparison(dbs, 'taharet')).toEqual([
      {
        book_id: 'kuduri',
        book_title: "Muhtasaru'l-Kudûrî",
        mezhep: 'Hanefî',
        sections: [{ id: 1, book_id: 'kuduri', parent_id: null, sort: 0, title: 'كتاب الطهارة', text: 'metin taharet' }]
      }
    ])
  })

  it('opens the siyer olay indeksi with the sections narrating that event', () => {
    expect(listSiraEvents(dbs)).toEqual([{ id: 'fil-vakasi', name: 'Fil Vakası', year_hijri: null, place: 'Mekke' }])
    expect(getSiraEventSections(dbs, 'fil-vakasi')).toEqual([
      { id: 3, book_id: 'sira', parent_id: null, sort: 0, title: 'حديث الفيل', text: 'fil vakasi metni' }
    ])
  })

  it('adds, lists, and removes personal PDF/EPUB shelf books, in user.db', () => {
    expect(listPersonalBooks(dbs)).toEqual([])

    const id = addPersonalBook(dbs, 'Şerh-i Mevâkıf', 'C:\\kitaplar\\sherh.pdf', 'pdf', 'Kelâm')
    const books = listPersonalBooks(dbs)
    expect(books).toHaveLength(1)
    expect(books[0]).toMatchObject({
      id,
      title: 'Şerh-i Mevâkıf',
      file_path: 'C:\\kitaplar\\sherh.pdf',
      kind: 'pdf',
      shelf: 'Kelâm'
    })

    removePersonalBook(dbs, id)
    expect(listPersonalBooks(dbs)).toEqual([])
  })

  it('finds tafsir entries via normalized full-text search', () => {
    expect(searchTafsirs(dbs, 'besmele')).toEqual([
      { source_id: 'ibnkathir', source_title: 'İbn Kesîr', surah: 1, ayah: 1, text: 'Besmele tefsiri' }
    ])
    expect(searchTafsirs(dbs, 'yoktur')).toEqual([])
  })

  it('finds hadiths via normalized full-text search', () => {
    expect(searchHadiths(dbs, 'الاول')[0]).toMatchObject({
      book_id: 'bukhari', hadith_number: 1, section_number: 1, text_ar: 'حديث الأول', text_tr: null, translation_source: null, translation_kind: null
    })
    expect(searchHadiths(dbs, 'yoktur')).toEqual([])
  })

  it('finds book sections via normalized full-text search', () => {
    expect(searchBookSections(dbs, 'الفيل')).toEqual([
      { id: 3, book_id: 'sira', parent_id: null, sort: 0, title: 'حديث الفيل', text: 'fil vakasi metni' }
    ])
  })

  it('searches the whole library at once and groups results by kind', () => {
    const result = globalSearch(dbs, 'بسم')
    expect(result.ayahs[0]).toMatchObject({ surah: 1, ayah: 1, text_uthmani: 'بِسْمِ اللَّهِ' })

    const filResult = globalSearch(dbs, 'الفيل')
    expect(filResult.bookSections).toHaveLength(1)
    expect(filResult.bookSections[0].title).toBe('حديث الفيل')

    const hadithResult = globalSearch(dbs, 'الثاني')
    expect(hadithResult.hadiths[0]).toMatchObject({
      book_id: 'bukhari', hadith_number: 2, section_number: 1, text_ar: 'حديث الثاني', text_tr: 'İkinci hadis', translation_source: null, translation_kind: null
    })
  })

  it('adds, lists, and deletes notes on an ayah target, in user.db', () => {
    expect(listNotes(dbs, 'ayah', '1:1')).toEqual([])

    const note = addNote(dbs, 'ayah', '1:1', 'Besmele üzerine düşünce')
    expect(note).toMatchObject({ target_type: 'ayah', target_id: '1:1', text: 'Besmele üzerine düşünce' })
    expect(listNotes(dbs, 'ayah', '1:1')).toEqual([note])
    expect(listNotes(dbs, 'ayah', '1:2')).toEqual([])

    deleteNote(dbs, note.id)
    expect(listNotes(dbs, 'ayah', '1:1')).toEqual([])
  })

  it('adds, checks, and removes bookmarks, in user.db', () => {
    expect(isBookmarked(dbs, 'ayah', '1:1')).toBe(false)

    addBookmark(dbs, 'ayah', '1:1')
    expect(isBookmarked(dbs, 'ayah', '1:1')).toBe(true)

    removeBookmark(dbs, 'ayah', '1:1')
    expect(isBookmarked(dbs, 'ayah', '1:1')).toBe(false)
  })

  it('lists bookmarks resolved with a display label and preview, across ayah/hadith/book_section targets', () => {
    addBookmark(dbs, 'ayah', '1:1')
    addBookmark(dbs, 'hadith', 'bukhari:1')
    addBookmark(dbs, 'book_section', 'kuduri:1')

    const bookmarks = listBookmarks(dbs)
    expect(bookmarks).toHaveLength(3)
    expect(bookmarks.find((b) => b.target_type === 'ayah')).toMatchObject({
      target_id: '1:1',
      label: '1:1',
      preview: 'بِسْمِ اللَّهِ'
    })
    expect(bookmarks.find((b) => b.target_type === 'hadith')).toMatchObject({
      target_id: 'bukhari:1',
      label: 'Sahîh-i Buhârî — No. 1',
      preview: 'حديث الأول'
    })
    expect(bookmarks.find((b) => b.target_type === 'book_section')).toMatchObject({
      target_id: 'kuduri:1',
      label: "Muhtasaru'l-Kudûrî — كتاب الطهارة"
    })
  })

  it('drops a bookmark from the resolved list if its target no longer exists', () => {
    addBookmark(dbs, 'ayah', '99:99')
    expect(listBookmarks(dbs)).toEqual([])
  })

  it('lists all notes resolved with a display label and preview', () => {
    addNote(dbs, 'hadith', 'bukhari:2', 'ikinci hadis hakkında not')
    const notes = listAllNotes(dbs)
    expect(notes).toEqual([
      expect.objectContaining({
        target_type: 'hadith',
        target_id: 'bukhari:2',
        text: 'ikinci hadis hakkında not',
        label: 'Sahîh-i Buhârî — No. 2',
        preview: 'حديث الثاني'
      })
    ])
  })

  it('lists recently-read positions, resolving the Qur\'an and book titles', () => {
    expect(listRecentlyRead(dbs)).toEqual([])

    setReadingProgress(dbs, 1, 2)
    setBookProgress(dbs, 'kuduri', 1)

    const recent = listRecentlyRead(dbs)
    expect(recent).toHaveLength(2)
    expect(recent.find((r) => r.book_id === 'quran')).toMatchObject({ title: "Kur'an-ı Kerim" })
    expect(recent.find((r) => r.book_id === 'kuduri')).toMatchObject({ title: "Muhtasaru'l-Kudûrî", position: '1' })
  })

  it('persists AI chat history in order and clears it, in user.db', () => {
    expect(listChatHistory(dbs)).toEqual([])

    addChatMessage(dbs, 'user', 'Selam')
    addChatMessage(dbs, 'assistant', 'Aleyküm selam')

    const history = listChatHistory(dbs)
    expect(history.map((m) => [m.role, m.content])).toEqual([
      ['user', 'Selam'],
      ['assistant', 'Aleyküm selam']
    ])

    clearChatHistory(dbs)
    expect(listChatHistory(dbs)).toEqual([])
  })

  it('stores and overwrites app-level settings (e.g. theme), in user.db', () => {
    expect(getSetting(dbs, 'theme')).toBeNull()

    setSetting(dbs, 'theme', 'dark')
    expect(getSetting(dbs, 'theme')).toBe('dark')

    setSetting(dbs, 'theme', 'sepia')
    expect(getSetting(dbs, 'theme')).toBe('sepia')
  })

  it('reports the library as empty until surahs are imported', () => {
    const empty = new Database(':memory:')
    runMigrations(empty, join(MIGRATIONS_ROOT, 'quran'))
    expect(isLibraryEmpty({ ...dbs, quran: empty })).toBe(true)
    expect(isLibraryEmpty(dbs)).toBe(false)
  })

  it('matches only genuine surah hadiths and excludes bare-word false positives (e.g. Nisa / women)', () => {
    dbs.quran.prepare("INSERT OR REPLACE INTO surahs (number, name_ar, name_tr, ayah_count, revelation_place) VALUES (4, 'النساء', 'Nisâ', 176, 'Medeni')").run()
    dbs.hadis.prepare("INSERT OR IGNORE INTO hadith_books (id, title, author) VALUES ('bukhari', 'Sahîh-i Buhârî', 'Buhârî')").run()
    dbs.hadis
      .prepare("INSERT INTO hadiths (book_id, hadith_number, section_number, text_ar, text_tr) VALUES ('bukhari', 9001, 1, 'قرأ سورة النساء في صلاته', 'Namazında Nisâ sûresini okudu')")
      .run()
    dbs.hadis
      .prepare("INSERT INTO hadiths (book_id, hadith_number, section_number, text_ar, text_tr) VALUES ('bukhari', 9002, 1, 'استوصوا بالنساء خيرا فإن النساء عوان', 'Kadınlar hakkında hayır tavsiye edin')")
      .run()
    dbs.hadis.prepare("INSERT INTO hadiths_fts (book_id, hadith_number, text_normalized) VALUES ('bukhari', 9001, 'قرا سوره النساء في صلاته')").run()
    dbs.hadis.prepare("INSERT INTO hadiths_fts (book_id, hadith_number, text_normalized) VALUES ('bukhari', 9002, 'استوصوا بالنساء خيرا فان النساء عوان')").run()

    const bundle = getSurahHadiths(dbs, 4)
    const nums = bundle.authentic.map((h) => h.hadith_number)
    expect(nums).toContain(9001)
    expect(nums).not.toContain(9002)
  })
})
