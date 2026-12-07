import json
import os
import re
import time
import urllib.parse
import urllib.request

PROJ_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRATCH_USD = r"C:\Users\asrin\.gemini\antigravity\brain\2b59d45a-fd2c-4dea-ad27-4488543f0499\scratch\usd_ghaba.mARkdown"
OUT_JSON = os.path.join(PROJ_DIR, "app", "src", "renderer", "public", "data", "sahabe_archive.json")

HEADERS = {"User-Agent": "KutuphanemLibrary/0.2.1 (Educational Offline Islamic Library)"}

# Pinpointed exact Usd al-Ghaba entry numbers + exact Turkish Wikipedia titles for all 40 Sahabe
SAHABE_MAP = [
    ("ebu-bekir", 3064, ["Ebû Bekir"]),
    ("omer", 3824, ["Ömer bin Hattab", "Ömer (halife)"]),
    ("osman", 3583, ["Osman bin Affan"]),
    ("ali", 3783, ["Ali bin Ebu Talib", "Ali"]),
    ("talha-bin-ubeydullah", 2625, ["Talha bin Ubeydullah"]),
    ("zubeyr-bin-avvam", 1732, ["Zübeyr bin Avvam"]),
    ("abdurrahman-bin-avf", 3364, ["Abdurrahman bin Avf"]),
    ("sad-bin-ebi-vakkas", 2037, ["Sa'd bin Ebu Vakkas", "Sa'd bin Ebî Vakkâs"]),
    ("said-bin-zeyd", 2075, ["Said bin Zeyd"]),
    ("ebu-ubeyde", 2705, ["Ebu Ubeyde bin Cerrah"]),
    ("hatice", 6867, ["Hatice bint Huveylid"]),
    ("aise", 7085, ["Aişe bint Ebu Bekir", "Âişe"]),
    ("fatima", 7175, ["Fatıma bint Muhammed", "Fatıma"]),
    ("ummu-seleme", 7335, ["Ümmü Seleme"]),
    ("hafsa", 6845, ["Hafsa bint Ömer"]),
    ("sumeyye", 7013, ["Sümeyye bint Hubbat", "Sümeyye"]),
    ("nesibe-bint-kab", 7311, ["Nesibe bint Kâ'b", "Ümmü Umare"]),
    ("esma-bint-ebi-bekir", 6698, ["Esma bint Ebu Bekir"]),
    ("halid-bin-velid", 1399, ["Halid bin Velid"]),
    ("hamza", 1251, ["Hamza bin Abdülmuttalib"]),
    ("cafer-bin-ebi-talib", 759, ["Cafer bin Ebu Talib", "Cafer-i Tayyar"]),
    ("zeyd-bin-harise", 1829, ["Zeyd bin Harise"]),
    ("usame-bin-zeyd", 84, ["Üsame bin Zeyd"]),
    ("amr-bin-as", 3965, ["Amr bin As"]),
    ("ebu-ducane", 2235, ["Ebu Dücane"]),
    ("abdullah-bin-mesud", 3177, ["Abdullah bin Mesud"]),
    ("abdullah-bin-abbas", 3035, ["Abdullah bin Abbas"]),
    ("zeyd-bin-sabit", 1824, ["Zeyd bin Sabit"]),
    ("ubey-bin-kab", 34, ["Übey bin Kâ'b", "Übey bin Kab"]),
    ("muaz-bin-cebel", 4953, ["Muaz bin Cebel"]),
    ("ebu-hureyre", 6319, ["Ebu Hüreyre"]),
    ("enes-bin-malik", 258, ["Enes bin Malik"]),
    ("abdullah-bin-omer", 3080, ["Abdullah bin Ömer"]),
    ("bilal-i-habesi", 493, ["Bilal-i Habeşi"]),
    ("selman-i-farisi", 2149, ["Selman-ı Farisi"]),
    ("musab-bin-umeyr", 4929, ["Mus'ab bin Umeyr", "Musab bin Umeyr"]),
    ("ammar-bin-yasir", 3798, ["Ammar bin Yasir"]),
    ("suheyb-i-rumi", 2536, ["Suheyb-i Rumi", "Suheyb bin Sinan"]),
    ("ebu-zer", 800, ["Ebu Zer el-Gıfari"]),
    ("ebu-eyyub", 1361, ["Ebu Eyyûb el-Ensarî", "Ebu Eyyub el-Ensari"]),
]

SKIP_HEADINGS = {
    "kaynakça", "ayrıca bakınız", "dış bağlantılar", "notlar", "dipnotlar",
    "bibliyografya", "ileri okuma", "galeri", "popüler kültürde", "popüler kültür",
    "ek okumalar", "referanslar"
}

def fetch_json(url, retries=5):
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=25) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < retries - 1:
                wait = 3.0 * (attempt + 1)
                print(f"  [429 backoff {wait}s]", flush=True)
                time.sleep(wait)
                continue
            raise

def clean_openiti(raw):
    lines = raw.splitlines()[1:]
    text = "\n".join(lines)
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"PageV\d+P\d+", "", text)
    text = re.sub(r"\bms\d+\b", "", text)
    text = re.sub(r"\n~~\s*", " ", text)
    text = re.sub(r"(?m)^#\s*", "\n", text)
    text = re.sub(r"(?m)^###[^\n]*\n?", "", text)
    text = re.sub(r"[~]+", " ", text)
    text = re.sub(r"[ \t]{2,}", " ", text)
    paras = [p.strip() for p in re.split(r"\n+", text) if len(p.strip()) > 12]
    return paras

def fetch_tr_wiki_batch(title_list):
    results = {}
    for i in range(0, len(title_list), 20):
        chunk = title_list[i:i+20]
        url = "https://tr.wikipedia.org/w/api.php?" + urllib.parse.urlencode({
            "action": "query",
            "prop": "extracts|info",
            "explaintext": "1",
            "exlimit": "20",
            "inprop": "url",
            "redirects": "1",
            "format": "json",
            "titles": "|".join(chunk),
        })
        data = fetch_json(url)
        q = data.get("query", {})
        norm_map = {n["from"]: n["to"] for n in q.get("normalized", [])}
        redir_map = {r["from"]: r["to"] for r in q.get("redirects", [])}
        pages_by_title = {}
        for pid, page in q.get("pages", {}).items():
            if pid != "-1" and page.get("extract", "").strip():
                pages_by_title[page["title"]] = (page["title"], page.get("fullurl", ""), page["extract"])
        for req_title in chunk:
            cur = norm_map.get(req_title, req_title)
            cur = redir_map.get(cur, cur)
            if cur in pages_by_title:
                results[req_title] = pages_by_title[cur]
        time.sleep(2.0)
    return results

def fetch_tr_wiki_single_search(query):
    try:
        surl = "https://tr.wikipedia.org/w/api.php?" + urllib.parse.urlencode({
            "action": "query",
            "list": "search",
            "srsearch": query,
            "srlimit": "1",
            "format": "json",
        })
        sdata = fetch_json(surl)
        time.sleep(2.0)
        hits = sdata.get("query", {}).get("search", [])
        if not hits:
            return "", "", ""
        title = hits[0]["title"]
        res = fetch_tr_wiki_batch([title])
        return res.get(title, ("", "", ""))
    except Exception as e:
        print(f"  [wiki search skip '{query}': {e}]", flush=True)
        return "", "", ""

def parse_wiki_sections(extract):
    sections = []
    cur_heading = "Genel Bakış"
    cur_paras = []
    skip_mode = False

    for raw_line in extract.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        m = re.match(r"^(={2,4})\s*(.+?)\s*\1$", line)
        if m:
            level = len(m.group(1))
            heading = m.group(2).strip()
            low = heading.lower()
            if level == 2 and low in SKIP_HEADINGS:
                skip_mode = True
                continue
            if level == 2:
                skip_mode = False
            if skip_mode:
                continue
            if cur_paras:
                sections.append({"heading": cur_heading, "paragraphs": cur_paras})
                cur_paras = []
            cur_heading = heading
            continue
        if skip_mode:
            continue
        # Remove inline citation artifacts if any
        clean_p = re.sub(r"\[\d+\]", "", line).strip()
        if len(clean_p) > 25:
            cur_paras.append(clean_p)

    if cur_paras:
        sections.append({"heading": cur_heading, "paragraphs": cur_paras})
    return sections

def main():
    if not os.path.exists(SCRATCH_USD):
        raise FileNotFoundError(f"Missing {SCRATCH_USD}")
    with open(SCRATCH_USD, encoding="utf-8", errors="replace") as f:
        usd_text = f.read()

    usd_by_num = {}
    for part in re.split(r"(?m)^(?=### \$\$? )", usd_text)[1:]:
        first = re.sub(r"<[^>]+>", "", part.splitlines()[0]).strip()
        m = re.match(r"^### \$\$?\s*(\d+)-\s*(.+)$", first)
        if m:
            usd_by_num[int(m.group(1))] = (m.group(2).strip(), part)

    archive = {}
    total_wiki_words = 0
    total_ar_chars = 0

    # Batch-fetch primary titles first (only 5 polite HTTP calls!)
    primary_titles = [cands[0] for _, _, cands in SAHABE_MAP]
    wiki_cache = fetch_tr_wiki_batch(primary_titles)

    # Secondary batch for any misses
    secondary_needed = [cands[1] for _, _, cands in SAHABE_MAP if cands[0] not in wiki_cache and len(cands) > 1]
    if secondary_needed:
        wiki_cache.update(fetch_tr_wiki_batch(secondary_needed))

    for sid, usd_num, wiki_titles in SAHABE_MAP:
        ar_title, ar_raw = usd_by_num.get(usd_num, ("", ""))
        ar_paras = clean_openiti(ar_raw) if ar_raw else []
        ar_chars = sum(len(p) for p in ar_paras)
        total_ar_chars += ar_chars

        w_title, w_url, w_extract = "", "", ""
        for cand in wiki_titles:
            if cand in wiki_cache:
                w_title, w_url, w_extract = wiki_cache[cand]
                break
        if not w_extract:
            w_title, w_url, w_extract = fetch_tr_wiki_single_search(wiki_titles[0])

        w_sections = parse_wiki_sections(w_extract) if w_extract else []
        w_words = sum(len(p.split()) for s in w_sections for p in s["paragraphs"])
        total_wiki_words += w_words

        archive[sid] = {
            "encyclopediaTr": {
                "source": "Türkçe Vikipedi (CC BY-SA 4.0)",
                "title": w_title,
                "url": w_url,
                "wordCount": w_words,
                "sections": w_sections,
            },
            "classicalAr": {
                "book": "Üsdü’l-Gâbe fî Ma‘rifeti’s-Sahâbe",
                "author": "İbnü’l-Esîr el-Cezerî (ö. 630/1233)",
                "entryNo": usd_num,
                "heading": ar_title,
                "paragraphs": ar_paras,
            },
        }
        print(f"OK {sid:22s} | TR-Wiki: {w_words:5d} kelime ({len(w_sections):2d} bolum) [{w_title}] | Usd #{usd_num}: {len(ar_paras):3d} par ({ar_chars:5d} ch)", flush=True)

    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(archive, f, ensure_ascii=False, separators=(",", ":"))

    size_mb = os.path.getsize(OUT_JSON) / (1024 * 1024)
    print(f"\n=== DONE: {OUT_JSON} ({size_mb:.2f} MB) ===")
    print(f"Total TR encyclopedia words: {total_wiki_words:,} | Total Classical Arabic chars: {total_ar_chars:,}")

if __name__ == "__main__":
    main()
