-- 005_hadith_memorization.sql
-- Hadis ezber ve tekrar takibi

CREATE TABLE IF NOT EXISTS hadith_memorization (
  book_id TEXT NOT NULL,
  hadith_number INTEGER NOT NULL,
  status TEXT NOT NULL, -- 'memorized', 'reviewing', 'favorite'
  updated_at TEXT NOT NULL,
  PRIMARY KEY (book_id, hadith_number)
);
