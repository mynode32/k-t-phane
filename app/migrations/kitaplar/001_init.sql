CREATE TABLE books (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  title TEXT NOT NULL,
  author TEXT
);

CREATE TABLE book_sections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  book_id TEXT NOT NULL REFERENCES books(id),
  parent_id INTEGER REFERENCES book_sections(id),
  sort INTEGER NOT NULL,
  title TEXT NOT NULL,
  text TEXT NOT NULL
);

CREATE INDEX idx_book_sections_book_sort ON book_sections(book_id, sort);

CREATE VIRTUAL TABLE book_sections_fts USING fts5(
  book_id UNINDEXED,
  section_id UNINDEXED,
  text_normalized
);

CREATE TABLE topics (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL
);

CREATE TABLE topic_links (
  topic_id TEXT NOT NULL REFERENCES topics(id),
  book_section_id INTEGER NOT NULL REFERENCES book_sections(id)
);

CREATE INDEX idx_topic_links_topic ON topic_links(topic_id);

CREATE TABLE sira_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  year_hijri INTEGER,
  place TEXT
);

CREATE TABLE sira_links (
  event_id TEXT NOT NULL REFERENCES sira_events(id),
  book_section_id INTEGER NOT NULL REFERENCES book_sections(id)
);

CREATE INDEX idx_sira_links_event ON sira_links(event_id);
