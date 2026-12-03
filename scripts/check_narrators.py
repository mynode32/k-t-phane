import sqlite3

conn = sqlite3.connect('data/library/hadis.db')
c = conn.cursor()
c.execute("SELECT name FROM sqlite_master WHERE type='table'")
print("Tables in hadis.db:", [r[0] for r in c.fetchall()])

for t in ['hadith_narrators', 'narrators']:
    try:
        c.execute(f"PRAGMA table_info({t})")
        print(t, [r[1] for r in c.fetchall()])
        c.execute(f"SELECT * FROM {t} LIMIT 3")
        print("Sample:", c.fetchall())
    except Exception as e:
        print(f"Error on {t}:", e)

conn.close()
