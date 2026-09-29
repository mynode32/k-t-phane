CREATE TABLE dictionary_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  headword_ar TEXT NOT NULL,
  meaning_tr TEXT NOT NULL,
  source TEXT NOT NULL,
  license TEXT NOT NULL
);

CREATE INDEX idx_dictionary_entries_headword ON dictionary_entries(headword_ar);
