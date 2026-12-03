import sqlite3
import os
import sys

# Ensure UTF-8 output
sys.stdout.reconfigure(encoding='utf-8')

db_path = os.path.join("data", "library", "kitaplar.db")
conn = sqlite3.connect(db_path)
cur = conn.cursor()

print("=== BOOKS IN KITAPLAR.DB ===")
books = cur.execute("SELECT id, source_id, title, author FROM books ORDER BY id").fetchall()

for b_id, s_id, title, author in books:
    sections = cur.execute("SELECT count(*), sum(length(text)), avg(length(text)) FROM book_sections WHERE book_id=?", (b_id,)).fetchone()
    count, total_len, avg_len = sections
    print(f"\nID: {b_id}")
    print(f"Title: {title}")
    print(f"Author: {author}")
    print(f"Sections count: {count}")
    print(f"Total text chars: {total_len or 0:,}")
    print(f"Avg section chars: {int(avg_len or 0):,}")
    
    # List first 3 sections
    sample = cur.execute("SELECT id, sort, title, length(text) FROM book_sections WHERE book_id=? ORDER BY sort LIMIT 5", (b_id,)).fetchall()
    for s in sample:
        print(f"   - [sort {s[1]}] {s[2]} ({s[3]} chars)")

conn.close()
