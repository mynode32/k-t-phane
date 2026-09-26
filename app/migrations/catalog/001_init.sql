CREATE TABLE sources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT,
  death_year_hijri INTEGER,
  language TEXT NOT NULL,
  type TEXT NOT NULL,
  origin_url TEXT,
  license TEXT
);

CREATE TABLE tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  group_name TEXT NOT NULL,
  name TEXT NOT NULL,
  UNIQUE(group_name, name)
);

CREATE TABLE source_tags (
  source_id TEXT NOT NULL REFERENCES sources(id),
  tag_id INTEGER NOT NULL REFERENCES tags(id),
  PRIMARY KEY (source_id, tag_id)
);
