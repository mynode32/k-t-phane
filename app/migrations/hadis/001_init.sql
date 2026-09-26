CREATE TABLE hadith_books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT,
  death_year_hijri INTEGER,
  total_hadiths INTEGER NOT NULL
);

CREATE TABLE hadith_sections (
  book_id TEXT NOT NULL,
  section_number INTEGER NOT NULL,
  name TEXT NOT NULL,
  hadith_first INTEGER NOT NULL,
  hadith_last INTEGER NOT NULL,
  PRIMARY KEY (book_id, section_number)
);

CREATE TABLE hadiths (
  book_id TEXT NOT NULL,
  hadith_number INTEGER NOT NULL,
  section_number INTEGER NOT NULL,
  text_ar TEXT NOT NULL,
  PRIMARY KEY (book_id, hadith_number)
);

CREATE VIRTUAL TABLE hadiths_fts USING fts5(
  book_id UNINDEXED,
  hadith_number UNINDEXED,
  text_normalized
);
