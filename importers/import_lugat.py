import requests

from common import open_db

MORPHOLOGY_URL = "https://raw.githubusercontent.com/mustafa0x/quran-morphology/master/quran-morphology.txt"
WORDS_URL = "https://api.quran.com/api/v4/verses/by_chapter/{surah}?words=true&word_fields=text_uthmani,translation,transliteration&per_page=300"
SURAH_COUNT = 114


def parse_morphology_line(line: str) -> dict | None:
    """Each line: 'surah:ayah:word:segment<TAB>text<TAB>pos<TAB>feature|feature|ROOT:x|LEM:y'."""
    parts = line.rstrip("\n").split("\t")
    if len(parts) != 4:
        return None
    location, text, pos, features = parts
    try:
        surah, ayah, word_position, segment_position = (int(p) for p in location.split(":"))
    except ValueError:
        return None

    root = None
    lemma = None
    for tag in features.split("|"):
        if tag.startswith("ROOT:"):
            root = tag[len("ROOT:") :]
        elif tag.startswith("LEM:"):
            lemma = tag[len("LEM:") :]

    return {
        "surah": surah,
        "ayah": ayah,
        "word_position": word_position,
        "segment_position": segment_position,
        "text_ar": text,
        "pos": pos,
        "root": root,
        "lemma": lemma,
        "features": features,
    }


def fetch_morphology_lines() -> list[str]:
    resp = requests.get(MORPHOLOGY_URL, timeout=60)
    resp.raise_for_status()
    # Server sends no charset (Content-Type: application/octet-stream), so
    # requests' auto-detected .text mis-guesses the encoding and corrupts the
    # Arabic into CJK-range mojibake. Decode explicitly as UTF-8 instead.
    return resp.content.decode("utf-8").splitlines()


def import_morphology(conn) -> int:
    conn.execute("DELETE FROM word_morphology")
    count = 0
    for line in fetch_morphology_lines():
        row = parse_morphology_line(line)
        if row is None:
            continue
        conn.execute(
            """INSERT OR REPLACE INTO word_morphology
               (surah, ayah, word_position, segment_position, text_ar, pos, root, lemma, features)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                row["surah"], row["ayah"], row["word_position"], row["segment_position"],
                row["text_ar"], row["pos"], row["root"], row["lemma"], row["features"],
            ),
        )
        count += 1
    conn.commit()
    return count


def fetch_chapter_words(surah: int) -> list[dict]:
    resp = requests.get(WORDS_URL.format(surah=surah), timeout=60)
    resp.raise_for_status()
    return resp.json()["verses"]


def import_glosses(conn) -> int:
    conn.execute("DELETE FROM word_glosses")
    count = 0
    for surah in range(1, SURAH_COUNT + 1):
        for verse in fetch_chapter_words(surah):
            ayah = verse["verse_number"]
            for word in verse["words"]:
                if word.get("char_type_name") != "word":
                    continue
                translation = (word.get("translation") or {}).get("text")
                transliteration = (word.get("transliteration") or {}).get("text")
                conn.execute(
                    """INSERT OR REPLACE INTO word_glosses
                       (surah, ayah, word_position, text_ar, gloss_en, transliteration)
                       VALUES (?, ?, ?, ?, ?, ?)""",
                    (surah, ayah, word["position"], word.get("text_uthmani", word.get("text", "")), translation, transliteration),
                )
                count += 1
        conn.commit()
    return count


def main() -> None:
    conn = open_db("lugat")
    morph_count = import_morphology(conn)
    print(f"{morph_count} morfoloji kaydı içe aktarıldı")
    gloss_count = import_glosses(conn)
    print(f"{gloss_count} kelime anlamı içe aktarıldı")


if __name__ == "__main__":
    main()
