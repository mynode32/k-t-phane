"""Expand Fıkıh topics and topic_links in kitaplar.db to cover 10 core fields of Islamic jurisprudence
across all 4 Sunni Madhhabs (Hanefî, Şâfiî, Mâlikî, Hanbelî).
"""
from __future__ import annotations

import os
import re
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB_DIRS = [
    ROOT / "data" / "library",
    Path(os.path.expandvars(r"%APPDATA%\kutuphanem\data\library"))
]

EXPANDED_TOPICS = [
    ("taharet", "Tahâret / Abdest, Gusül ve Necâset Temizliği", ["طهاره", "طهارات", "وضوء", "غسل", "تيمم", "نجاس"]),
    ("namaz", "Namaz (Salât) — Vakitler, Şartlar ve Cemaat", ["صلاه", "صلوات", "اذان", "اقامه", "جماعه", "جمعه", "سجود"]),
    ("zekat", "Zekât, Sadaka ve Fıtır", ["زكاه", "صدقه", "فطر", "عشر", "ركاز"]),
    ("oruc", "Oruç (Savm) ve İtikâf", ["صوم", "صيام", "اعتكاف"]),
    ("hac", "Hac ve Umre Menâsiki", ["حج", "عمره", "احرام", "طواف", "مناسك"]),
    ("kurban", "Kurban, Akîka ve Nezîr (Adak)", ["اضحيه", "ضحايا", "عقيقه", "نذر", "ذبائح", "صيد"]),
    ("nikah", "Nikâh, Mehir, Talâk ve Aile Hukuku (Münâkehât)", ["نكاح", "طلاق", "مهر", "رجعه", "عده", "رضاع", "نفقه", "حضانه"]),
    ("ticaret", "Büyû', Alışveriş, Faiz ve Muâmelât (Ticaret)", ["بيوع", "بيع", "ربا", "سلم", "صرف", "اجاره", "شركه", "مضاربه", "شفعه", "رهن", "حواله", "كفاله", "وكاله", "قراض"]),
    ("helal-haram", "Helâller, Harâmlar, Yiyecek ve İçecekler (Et'ime)", ["اطعمه", "اشربه", "حلال", "حرام", "لباس", "حظر", "اباحه", "كراهيه"]),
    ("ferais", "Ferâiz ve Vasiyet (İslam Miras Hukuku)", ["فرائض", "ميراث", "وصايا", "وصيه", "تركه"])
]


def update_database(db_path: Path) -> None:
    print(f"\nExpanding fiqh topics in: {db_path}")
    if not db_path.exists():
        return

    con = sqlite3.connect(db_path)
    cur = con.cursor()

    # 1. Update/insert topics
    for topic_id, title, _ in EXPANDED_TOPICS:
        cur.execute("SELECT id FROM topics WHERE id=?", (topic_id,))
        if not cur.fetchone():
            cur.execute("INSERT INTO topics (id, title) VALUES (?, ?)", (topic_id, title))
        else:
            cur.execute("UPDATE topics SET title=? WHERE id=?", (title, topic_id))

    # 2. Re-map / enrich topic_links for every fiqh book in books table
    # Get all fiqh books
    fiqh_books = [
        "mukhtasar-al-quduri",
        "al-hidaya-marghinani",
        "nur-al-idah",
        "al-jami-al-saghir-shaybani",
        "al-binaya-sharh-hidaya",
        "mukhtasar-al-muzani",
        "mukhtasar-khalil",
        "mukhtasar-al-khiraqi"
    ]

    links_added = 0
    for topic_id, title, keywords in EXPANDED_TOPICS:
        for b_id in fiqh_books:
            # Check sections
            cur.execute("SELECT id, title FROM book_sections WHERE book_id=?", (b_id,))
            sections = cur.fetchall()
            for s_id, s_title in sections:
                if not s_title:
                    continue
                # Normalize title for matching
                s_title_clean = re.sub(r"[^\w\s]", "", s_title.replace("ـ", ""))
                # If any keyword matches
                if any(kw in s_title_clean for kw in keywords):
                    # Check if already linked
                    cur.execute(
                        "SELECT 1 FROM topic_links WHERE topic_id=? AND book_section_id=?",
                        (topic_id, s_id)
                    )
                    if not cur.fetchone():
                        cur.execute(
                            "INSERT INTO topic_links (topic_id, book_section_id) VALUES (?, ?)",
                            (topic_id, s_id)
                        )
                        links_added += 1

    con.commit()
    total_topics = cur.execute("SELECT count(*) FROM topics").fetchone()[0]
    total_links = cur.execute("SELECT count(*) FROM topic_links").fetchone()[0]
    print(f"Total topics: {total_topics}, Total topic_links: {total_links} (newly added: {links_added})")
    con.close()


def main() -> None:
    for db_dir in DB_DIRS:
        kitaplar_db = db_dir / "kitaplar.db"
        update_database(kitaplar_db)
    print("Fıkıh expansion completed successfully.")


if __name__ == "__main__":
    main()
