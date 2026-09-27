CREATE TABLE personal_books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  file_path TEXT NOT NULL,
  kind TEXT NOT NULL,
  shelf TEXT,
  added_at TEXT NOT NULL
);
