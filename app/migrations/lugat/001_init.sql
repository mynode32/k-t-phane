CREATE TABLE word_morphology (
  surah INTEGER NOT NULL,
  ayah INTEGER NOT NULL,
  word_position INTEGER NOT NULL,
  segment_position INTEGER NOT NULL,
  text_ar TEXT NOT NULL,
  pos TEXT NOT NULL,
  root TEXT,
  lemma TEXT,
  features TEXT NOT NULL,
  PRIMARY KEY (surah, ayah, word_position, segment_position)
);

CREATE INDEX idx_word_morphology_root ON word_morphology (root);

CREATE TABLE word_glosses (
  surah INTEGER NOT NULL,
  ayah INTEGER NOT NULL,
  word_position INTEGER NOT NULL,
  text_ar TEXT NOT NULL,
  gloss_en TEXT,
  transliteration TEXT,
  PRIMARY KEY (surah, ayah, word_position)
);
