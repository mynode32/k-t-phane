CREATE TABLE wird_texts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  collection TEXT NOT NULL,
  day_of_week INTEGER,
  ordering INTEGER NOT NULL,
  text_ar TEXT NOT NULL
);
