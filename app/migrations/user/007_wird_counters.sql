-- 007_wird_counters.sql
-- Zikir sayacı kalıcılığı: her gün, her vird için kaç kez okunduğu saklanır.
-- Genel tesbih için wird_id = '__genel_tesbih__' kullanılır.
CREATE TABLE IF NOT EXISTS wird_counters (
  date TEXT NOT NULL,
  wird_id TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (date, wird_id)
);
