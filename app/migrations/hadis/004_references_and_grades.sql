ALTER TABLE hadith_books ADD COLUMN source_url TEXT;
ALTER TABLE hadith_books ADD COLUMN source_name TEXT;
ALTER TABLE hadith_books ADD COLUMN edition_label TEXT;
ALTER TABLE hadith_books ADD COLUMN license_note TEXT;

ALTER TABLE hadith_sections ADD COLUMN name_tr TEXT;

ALTER TABLE hadiths ADD COLUMN reference_book INTEGER;
ALTER TABLE hadiths ADD COLUMN reference_hadith INTEGER;

CREATE TABLE hadith_grades (
  book_id TEXT NOT NULL,
  hadith_number INTEGER NOT NULL,
  grader TEXT NOT NULL,
  grade TEXT NOT NULL,
  source_url TEXT,
  PRIMARY KEY (book_id, hadith_number, grader, grade)
);

CREATE INDEX hadith_grades_hadith ON hadith_grades (book_id, hadith_number);

CREATE VIRTUAL TABLE hadiths_tr_fts USING fts5(
  book_id UNINDEXED,
  hadith_number UNINDEXED,
  text_tr
);

INSERT INTO hadiths_tr_fts (book_id, hadith_number, text_tr)
SELECT book_id, hadith_number, text_tr FROM hadiths WHERE text_tr IS NOT NULL;
