CREATE TABLE word_translations_tr (
  surah INTEGER NOT NULL,
  ayah INTEGER NOT NULL,
  word_position INTEGER NOT NULL,
  text_ar TEXT NOT NULL,
  meaning_tr TEXT,
  PRIMARY KEY (surah, ayah, word_position)
);
