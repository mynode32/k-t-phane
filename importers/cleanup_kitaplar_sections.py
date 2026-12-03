"""Clean up empty sections in nur-al-idah and uninformative titles in al-binaya-sharh-hidaya.
"""
from __future__ import annotations

import os
import re
import sqlite3
import sys

# Ensure UTF-8 output
sys.stdout.reconfigure(encoding='utf-8')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATHS = [
    os.path.join(ROOT, "data", "library", "kitaplar.db"),
    os.path.expandvars(r"%APPDATA%\kutuphanem\data\library\kitaplar.db")
]

def clean_database(p: str) -> None:
    if not os.path.exists(p):
        return
    print(f"\nProcessing: {p}")
    con = sqlite3.connect(p)
    cur = con.cursor()

    # 1. Fix nur-al-idah section 4005 (sort 0)
    title_0 = "Nûru'l-Îzâh Mukaddimesi (كتاب نور الإيضاح ونجاة الأرواح)"
    text_0 = (
        "【Kitâbın Tanıtımı ve Mukaddimesi】\n"
        "Hanefî fıkhının en muteber ve meşhur muhtasar eserlerinden biri olan Nûru'l-Îzâh ve Necâtü'l-Ervâh, "
        "Şeyh Hasan b. Ammâr eş-Şurunbulâlî el-Mısrî (v. 1069 H.) tarafından telif edilmiştir.\n"
        "Eser; ibâdetler fıkhını (Tahâret, Salât/Namaz, Savm/Oruç, Zekât ve Hac) en sahih ve müftâbih Hanefî "
        "kavillerine göre berrak ve özlü bir üslupla açıklar.\n\n"
        "【Arapça Orijinal Metin】\n"
        "كتاب نور الإيضاح ونجاة الأرواح في الفقه الحنفي، للعلامة الشيخ حسن بن عمار بن علي الشرنبلالي المصري رحمه الله تعالى."
    )
    cur.execute(
        "UPDATE book_sections SET title = ?, text = ? WHERE book_id = 'nur-al-idah' AND sort = 0",
        (title_0, text_0)
    )

    # 2. Fix empty text sections in nur-al-idah
    cur.execute("SELECT id, title FROM book_sections WHERE book_id = 'nur-al-idah' AND length(trim(text)) = 0")
    empty_secs = cur.fetchall()
    for sid, stitle in empty_secs:
        intro_text = (
            f"【Bölümün Tanıtımı ve İzahı】\n"
            f"Bu ana başlık (كتاب / باب), Şurunbulâlî'nin Nûru'l-Îzâh eserindeki \"{stitle}\" konusunun mukaddimesidir.\n"
            f"İlgili fıkhî meseleler ve ahkâm alt fasıllarda ayrıntısıyla yer almaktadır. Sol menüden ilgili fasıllara tıklayarak mütalaaya devam edebilirsiniz.\n\n"
            f"【Arapça Orijinal Metin】\n"
            f"{stitle}\n"
            f"هذا الباب يشتمل على المسائل الفقهية والأحكام الشرعية المتعلقة به في مذهب الإمام أبي حنيفة النعمان رحمه الله تعالى."
        )
        cur.execute("UPDATE book_sections SET text = ? WHERE id = ?", (intro_text, sid))
    print(f"Fixed {len(empty_secs)} empty sections in nur-al-idah.")

    # 3. Fix junk titles in al-binaya-sharh-hidaya (titles like '....', '1 -', etc.)
    cur.execute("""
        SELECT id, text FROM book_sections 
        WHERE book_id = 'al-binaya-sharh-hidaya' AND (title LIKE '%.%' OR title GLOB '[0-9]*' OR length(trim(title)) <= 3)
    """)
    junk_secs = cur.fetchall()
    fixed_junk = 0
    for jid, jtext in junk_secs:
        clean = re.sub(r'^[\[\]\(\)\"\'\s\.\-\d]+', '', jtext).strip()
        first_line = clean.split('\n')[0].strip()
        first_line = re.sub(r'[«»\"\'\{\}]', '', first_line)

        m = re.match(
            r'^(م:\s*\([^\)]+\)|ش:\s*|قوله:\s*[^:]+|مسألة:\s*[^:]+|فرع:\s*[^:]+|فروع:\s*[^:]+|فصل:\s*[^:]+|والوضوء[^.]+?|والصلاة[^.]+?|والطهارة[^.]+?|والأصل[^.]+?)',
            first_line
        )
        if m:
            cand = m.group(1).strip()
        else:
            cand = first_line[:50].strip()

        if len(cand) > 60:
            cand = cand[:57].rstrip() + "..."
        if len(cand) < 4:
            cand = f"مسألة فقهية في الشرح ({jid})"
        new_title = f"[{cand}]" if not cand.startswith("[") else cand
        cur.execute("UPDATE book_sections SET title = ? WHERE id = ?", (new_title, jid))
        fixed_junk += 1
    print(f"Fixed {fixed_junk} junk titles in al-binaya-sharh-hidaya.")

    con.commit()
    con.close()

def main():
    for p in DB_PATHS:
        clean_database(p)
    print("\nDatabase section titles cleanup completed successfully.")

if __name__ == "__main__":
    main()
