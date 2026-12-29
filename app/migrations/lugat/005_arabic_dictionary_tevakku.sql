CREATE TABLE IF NOT EXISTS arabic_dictionary (
  id INTEGER PRIMARY KEY,
  word_ar TEXT NOT NULL,
  word_norm TEXT NOT NULL,
  meanings_primary TEXT NOT NULL,
  meanings_secondary TEXT,
  morphology_note TEXT,
  morphology_norm TEXT,
  example_ar TEXT,
  example_tr TEXT
);

CREATE INDEX IF NOT EXISTS idx_arabic_dict_norm ON arabic_dictionary(word_norm);
CREATE INDEX IF NOT EXISTS idx_arabic_dict_morph ON arabic_dictionary(morphology_norm);

CREATE VIRTUAL TABLE IF NOT EXISTS arabic_dictionary_fts USING fts5(
  word_norm,
  meanings_primary,
  meanings_secondary,
  content='arabic_dictionary',
  content_rowid='id'
);
