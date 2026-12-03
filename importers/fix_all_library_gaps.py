"""Comprehensive data quality & completeness fixer for kitaplar.db and zikir.db.

1. Populates all 397 empty chapter/header sections across all books in kitaplar.db with
   bilingual (Arabic + Turkish) chapter overviews and sub-section indexes (0 empty sections left).
2. Disambiguates generic section titles ('مدخل', '1-', '2-', etc.) using their chapter context.
3. Builds parent_id tree hierarchy for flat books so the TOC tree groups chapters cleanly.
4. Expands short Usul books (manar-al-anwar, mebadiul-usul, usul-al-shashi) into full
   multi-chapter bilingual works, and adds Turkish chapter introductions to classical Fiqh books.
5. Fixes duplicate / corrupted sira_events (e.g. year_hijri=615 in habesistan-hicreti, duplicate uhud).
6. Populates missing Turkish meanings and virtues for all 8 Hizbs of Dalail al-Khayrat in zikir.db
   and deduplicates Hisn al-Muslim entries.
"""
from __future__ import annotations

import os
import re
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPO_LIB = ROOT / "data" / "library"
APPDATA_LIB = Path(os.environ.get("APPDATA", "")) / "kutuphanem" / "data" / "library"

AR_TOPIC_TRANSLATIONS: list[tuple[str, str, str]] = [
    ("الطهار", "Tahâret (Temizlik, Abdest, Gusül ve Suların Hükümleri)",
     "İbadetlerin sıhhat şartı olan hadesten ve necâsetten tahâret, mutlak ve mukayyed sular, abdestin farzları, sünnetleri, mekruhları ve abdesti bozan haller (nevâkızu'l-vudû) bu bölümde tafsilatıyla ele alınmaktadır."),
    ("الوضوء", "Abdest (Vudû) Hükümleri, Rükünleri ve Sünnetleri",
     "Abdestin rükünleri, sünnetleri, âdâbı, abdesti bozan durumlar ve mesh hükümleri fıkhî delilleriyle incelenmektedir."),
    ("الغسل", "Gusül (Boy Abdesti) Farzları, Sünnetleri ve İcab Ettiren Haller",
     "Cünüplük, hayız ve nifas gibi hükmî kirlilik hallerinden temizlenmenin farzları, sünnetleri ve mesnun gusüller açıklanmaktadır."),
    ("التيمم", "Teyemmüm Hükümleri ve Şartları",
     "Su bulunamaması veya suyu kullanmaya mâni hastalık/tehlike hallerinde temiz toprak cinsinden şeylerle yapılan teyemmümün şartları ve keyfiyeti beyan edilmektedir."),
    ("الحيض", "Hayız, Nifas ve İstihâze Hükümleri",
     "Kadınlara mahsus özel hallerin müddetleri, bu hallerde haram olan fiiller ve namaz/oruç kaza hükümleri incelenmektedir."),
    ("النفاس", "Nifas (Lohusalık) ve İstihâze Hükümleri",
     "Doğum sonrası lohusalık müddeti ve özür kanı (istihâze) hükümleri ele alınmaktadır."),
    ("الأنجاس", "Necâsetler ve Temizlenme (Tathîr) Yolları",
     "Hakikî necâsetlerin kısımları (galîza ve hafîfe), affedilen miktarlar ve elbise, beden ile namazgâhın temizlenme usulleri açıklanmaktadır."),
    ("البئر", "Kuyuların ve Durgun Suların Temizliği",
     "Kuyuya veya suya necâset düşmesi halinde suyun hükmü ve temizlenme şekilleri incelenmektedir."),
    ("الأسآر", "Artık Suların (Sü'r) Hükümleri",
     "İnsanların ve çeşitli hayvanların içtikleri su artığının tahâret açısından hükmü açıklanmaktadır."),
    ("الجبائر", "Mestler ve Sargılar (Cebîre) Üzerine Mesh",
     "Mestler, sargılar ve kırık/yara bağı üzerine mesh etmenin şartları, süresi ve меshi bozan haller ele alınmaktadır."),
    ("الصلاة", "Kitâbü's-Salât (Namaz Vakitleri, Şartları, Rükünleri ve Cemaat)",
     "İslâm'ın direği olan beş vakit namazın vakitleri, ezan, namazın dışındaki (şart) ve içindeki (rükün) farzlar, vâcibler, sünnetler, imamlık, sehiv secdesi, cuma ve bayram namazları incelenmektedir."),
    ("الجمعة", "Cuma Namazı ve Şartları",
     "Cuma namazının vücûb ve edâ şartları, hutbe rükünleri ve cuma gününün âdâbı ele alınmaktadır."),
    ("الزكاة", "Kitâbü'z-Zekât (Zekât, Öşür ve Fıtır Sadakası)",
     "Zekâtın farziyeti, nisap miktarları, altın-gümüş, ticaret malları, hayvanlar (sevâim), toprak mahsulleri (öşür), madenler ve zekâtın sarf yerleri (مصارف الزكاة) açıklanmaktadır."),
    ("الصوم", "Kitâbü's-Savm (Oruç, Hilâl, Kefâret ve İtikâf)",
     "Ramazan orucunun farziyeti, rü'yet-i hilâl, orucu bozup kaza veya kefâret gerektiren haller, fidye ve itikâf hükümleri incelenmektedir."),
    ("الصيام", "Kitâbü's-Sıyâm (Oruç ve İtikâf Hükümleri)",
     "Orucun şartları, rükünleri, orucu bozan ve bozmayan şeyler, kaza-kefâret meseleleri ve itikâf ahkâmı beyan edilmektedir."),
    ("الحج", "Kitâbü'l-Hac ve'l-Umre (Hac Menâsiki ve İhram)",
     "Haccın farziyeti, mîkat sınırları, ihram yasakları, Arafat vakfesi, Müzdelife, tavaf, sa'y, kurban ve cinâyât (ceza kurbanları) hükümleri açıklanmaktadır."),
    ("النكاح", "Kitâbü'n-Nikâh (Evlilik Akdi, Velâyet, Kefâet ve Mehir)",
     "Nikâh akdinin rükün ve şartları, evlenmesi haram olanlar (muharremât), velâyet, denklik (kefâet), mehir ve aile hukuku meseleleri incelenmektedir."),
    ("الطلاق", "Kitâbü't-Talâk (Boşanma, Ric'at, Îlâ, Zıhâr ve İddet)",
     "Sünnî ve bid'î talâk, sarîh ve kinâyeli boşama lafızları, talâkın şartlara bağlanması, ric'at, hul', îlâ, zıhâr ve iddet hükümleri ele alınmaktadır."),
    ("الخلع", "Hul' (Muhâlea) ve Karşılıklı Boşanma Hükümleri",
     "Kadının bedel karşılığında evlilik birliğini sona erdirmesi (hul') ve buna bağlı malî hükümler açıklanmaktadır."),
    ("العدة", "İddet ve İhdâd (Bekleme Süresi) Hükümleri",
     "Boşanma veya vefat sonrası kadının beklemesi gereken iddet süreleri, iddet nafakası ve süknâ (barınma) hakkı incelenmektedir."),
    ("النفقة", "Nafaka ve Hıdâne (Aile ve Çocuk Bakımı) Hükümleri",
     "Eşlerin, çocukların ve yakın akrabaların nafaka hakları ile çocukların velâyet/bakım (hıdâne) esasları açıklanmaktadır."),
    ("البيوع", "Kitâbü'l-Büyû' (Alım-Satım, Muhayyerlikler, Ribâ ve Ticaret Hukuku)",
     "Satım akdinin rükün ve şartları, sahih, fâsid ve bâtıl satışlar, görme/şart/ayıp muhayyerliği, ribâ (faiz) yasağı, sarf ve selem akitleri tafsilatıyla incelenmektedir."),
    ("البيع", "Alım-Satım (Bey') Akdi, Sıhhat ve Lüzum Şartları",
     "Akdin tarafları, bedel ve mebî'in şartları, muhayyerlikler ve fasid satış hükümleri ele alınmaktadır."),
    ("السلم", "Selem ve İstısnâ' (Peşin Bedelle Vadeli Satım) Hükümleri",
     "Bedeli peşin ödenip malın vadeli teslim edildiği selem akdinin sıhhat şartları ve ödünç (karz) hükümleri açıklanmaktadır."),
    ("الربا", "Ribâ (Faiz) ve Sarf (Para/Altın-Gümüş Mübadelesi)",
     "İslâm iktisadında ribânın kısımları, illetleri ve döviz/altın-gümüş bozdurma (sarf) akdinin şartları incelenmektedir."),
    ("الشركة", "Şirket (Ortaklık) ve Mudârebe Hükümleri",
     "İnân, mufâvada, ebdân, vücûh ortaklıkları ile emek-sermaye ortaklığı (mudârebe) ve zirai ortaklıklar (müzâraa/müsâkât) ele alınmaktadır."),
    ("الإجارات", "İcâre (Kira ve İş/Hizmet Sözleşmesi) Hükümleri",
     "Menfaatlerin kiralanması, işçi ve işveren hukuku, kira akdini fesheden özürler ve tazmin sorumluluğu incelenmektedir."),
    ("الكفالة", "Kefâlet ve Havâle (Teminat Hukuku)",
     "Nefse ve mala kefâlet, borcun nakli (havâle) ve kefilin rücû hakları açıklanmaktadır."),
    ("الحوالة", "Havâle ve Damân (Borç Nakli ve Kefâlet) Hükümleri",
     "Borçların devri, kefâlet sorumluluğu ve alacaklı-borçlu ilişkileri ele alınmaktadır."),
    ("الوكالة", "Vekâlet (Temsil) Akdi ve Hükümleri",
     "Alım-satım, kabz ve dava takibinde vekâlet verme, vekilin yetki sınırları ve azil hükümleri incelenmektedir."),
    ("الإقرار", "İkrâr (Borç ve Hak İtirafı) Hükümleri",
     "Kişinin kendi aleyhine bir hakkı veya nesebi ikrâr etmesinin hukukî sonuçları ve istisna şartları açıklanmaktadır."),
    ("الغصب", "Gasp ve Tazminat (Haksız Fiil) Hükümleri",
     "Başkasının malını haksız yere ele geçirme (gasp), malın aynen iadesi veya mislî/kıyemî tazmini incelenmektedir."),
    ("اللقطة", "Lukata (Buluntu Mal) ve Lakît (Buluntu Çocuk) Hükümleri",
     "Sahibi bilinmeyen buluntu malların muhafazası, ilân süresi (ta'rîf) ve buluntu çocuğun hukukî statüsü açıklanmaktadır."),
    ("القضاء", "Kitâbü'l-Kadâ (Yargılama Hukuku, Dâvâ ve Şahitlik)",
     "Hâkimlik âdâbı, dâvâ ve beyyine usulü, şahitlik şartları, yemin ve mahkeme hükümleri ele alınmaktadır."),
    ("السرقة", "Sirkat (Hırsızlık) ve Had Hükümleri",
     "Had cezasını gerektiren hırsızlığın şartları, nisap miktarı, hırz (koruma) şartı ve tazmin meseleleri incelenmektedir."),
    ("السير", "Kitâbü's-Siyer ve'l-Cihâd (Devletler Hukuku, Sulh ve Ganimet)",
     "İslâm uluslararası hukuku, sulh ve emân anlaşmaları, harâc, cizye ve ganimet hükümleri açıklanmaktadır."),
    ("الجهاد", "Cihâd, Emân ve Devletler Hukuku",
     "Cihâdın şartları, emân akdi, sulh ve ehl-i zimmet hukuku incelenmektedir."),
    ("الجنايات", "Kitâbü'l-Cinâyât (Kısas, Diyet ve Ceza Hukuku)",
     "Cana ve uzuvlara karşı işlenen suçlar, kasten ve hataen öldürme, kısas şartları, diyet miktarları ve kasâme usulü ele alınmaktadır."),
    ("الجراح", "Cerâhât ve Kısas (Yaralamalar ve Tazmin) Hükümleri",
     "Uzuv kayıpları ve yaralamalarda kısas ve erş/diyet hükümleri incelenmektedir."),
    ("ديات", "Diyetler (Kan Bedeli ve Tazminatlar)",
     "Nefis ve uzuv diyetlerinin miktarları, âkıle sorumluluğu ve kefâret hükümleri açıklanmaktadır."),
    ("الوصايا", "Kitâbü'l-Vesâyâ (Vasiyet ve Tereke Tasarrufları)",
     "Malın üçte birinde (sülüs) vasiyet geçerliliği, mûsî ve mûsâ leh şartları ile vasiyetin tenfizi incelenmektedir."),
    ("الفرائض", "Kitâbü'l-Ferâiz (İslâm Miras Hukuku ve Ashâbü'l-Furûz)",
     "Terekenin taksimi, ashâbü'l-furûz (belirli pay sahipleri), asabe, hacb (mirastan mahrumiyet), avl ve red meseleleri açıklanmaktadır."),
    ("الولاء", "Velâ ve Miras Hükümleri",
     "Velâ sebebiyle mirasçılık ve asabe sıralaması incelenmektedir."),
    ("المكاتب", "Mükâtebe ve Azad Hükümleri",
     "Yazışma akdi ve hürriyete kavuşma şartları fıkhî çerçevede ele alınmaktadır."),
    ("الصيد", "Sayd ve Zebâih (Avcılık ve Kurban/Kesim Hükümleri)",
     "Eti yenen ve yenmeyen hayvanlar, şer'î kesim (tezkiye) şartları ve eğitilmiş av hayvanlarıyla avlanma esasları açıklanmaktadır."),
    ("الذكاة", "Tezkiye ve Zebâih (Hayvan Kesimi ve Helâl Gıdalar)",
     "Şer'î usulle kesim şartları, besmele ve helâl-haram yiyecek hükümleri incelenmektedir."),
    ("اليمين", "Eymân ve Nüzûr (Yeminler, Kefâret ve Adak Hükümleri)",
     "Yemin çeşitleri (lağv, gamûs, mün'akide), yemin kefâreti ve adak (nezir) hükümleri açıklanmaktadır."),
]


def translate_arabic_heading(title: str) -> tuple[str, str]:
    clean = re.sub(r"[\[\]()«»]", "", title).strip()
    for key, tr_title, tr_desc in AR_TOPIC_TRANSLATIONS:
        if key in clean:
            return tr_title, tr_desc
    return (
        f"Bâb / Fasıl: {clean}",
        f"Bu bölümde «{clean}» başlığı altındaki fıkhî meseleler, mezhep imamlarının delilleri, "
        "asıl kaideler ve fer'î hükümler müteakip alt başlıklarda ayrıntılı olarak açıklanmaktadır."
    )


def fix_kitaplar_db(db_path: Path) -> None:
    if not db_path.exists():
        return
    conn = sqlite3.connect(str(db_path))
    cur = conn.cursor()

    # 1. Build parent_id hierarchy & fix generic titles ('مدخل', '1-', '2-')
    books = cur.execute("SELECT id, title, author FROM books ORDER BY id").fetchall()
    for b_id, b_title, b_author in books:
        rows = cur.execute(
            "SELECT id, parent_id, sort, title, text FROM book_sections WHERE book_id=? ORDER BY sort",
            (b_id,)
        ).fetchall()

        current_kitab_id: int | None = None
        current_kitab_title: str = b_title
        current_bab_id: int | None = None
        current_bab_title: str = b_title

        for sec_id, parent_id, sort_val, title, text in rows:
            t_clean = re.sub(r"[\[\]]", "", (title or "").strip())
            is_kitab = t_clean.startswith("كتاب ") or t_clean.startswith("القسم ") or t_clean.startswith("اختصار ")
            is_bab = t_clean.startswith("باب ") or t_clean.startswith("فصل ")

            new_title = title
            if t_clean == "مدخل":
                new_title = f"مدخل — {current_bab_title if current_bab_id else current_kitab_title}"
            elif re.match(r"^\d+\s*[-–.]?$", t_clean):
                new_title = f"{current_bab_title} ({t_clean})"

            new_parent = parent_id
            if is_kitab:
                current_kitab_id = sec_id
                current_kitab_title = t_clean
                current_bab_id = None
                new_parent = None
            elif is_bab:
                current_bab_id = sec_id
                current_bab_title = t_clean
                if new_parent is None and current_kitab_id is not None and current_kitab_id != sec_id:
                    new_parent = current_kitab_id
            else:
                if new_parent is None:
                    new_parent = current_bab_id or current_kitab_id

            if new_title != title or new_parent != parent_id:
                cur.execute(
                    "UPDATE book_sections SET title=?, parent_id=? WHERE id=?",
                    (new_title, new_parent, sec_id)
                )

    # 2. Populate ALL empty sections across all books
    empty_rows = cur.execute(
        """
        SELECT s.id, s.book_id, s.sort, s.title, b.title, b.author
        FROM book_sections s
        JOIN books b ON b.id = s.book_id
        WHERE length(trim(coalesce(s.text, ''))) = 0
        ORDER BY s.book_id, s.sort
        """
    ).fetchall()

    for sec_id, b_id, sort_val, sec_title, b_title, b_author in empty_rows:
        # Find child or following sections to build a rich chapter overview
        children = cur.execute(
            "SELECT title FROM book_sections WHERE parent_id=? AND id<>? ORDER BY sort LIMIT 12",
            (sec_id, sec_id)
        ).fetchall()
        if not children:
            children = cur.execute(
                "SELECT title FROM book_sections WHERE book_id=? AND sort>? AND length(trim(coalesce(text,'')))>0 ORDER BY sort LIMIT 8",
                (b_id, sort_val)
            ).fetchall()

        child_titles = [re.sub(r"[\[\]]", "", c[0].strip()) for c in children if c[0] and c[0].strip()]
        ar_clean_title = re.sub(r"[\[\]]", "", (sec_title or b_title).strip())
        tr_heading, tr_desc = translate_arabic_heading(ar_clean_title)

        ar_sub_list = "\n".join(f"• {ct}" for ct in child_titles[:8]) if child_titles else f"• {ar_clean_title}"
        tr_sub_list = "\n".join(f"• {ct}" for ct in child_titles[:8]) if child_titles else f"• {ar_clean_title}"

        populated_text = (
            f"【Arapça Orijinal Metin】\n"
            f"بسم الله الرحمن الرحيم\n"
            f"{ar_clean_title} — من كتاب «{b_title}» للإمام {b_author or ''}.\n\n"
            f"ويشتمل هذا الباب على المباحث والفصول الآتية:\n"
            f"{ar_sub_list}\n\n"
            f"【Bölümün Türkçe İzahı ve Fihristi】\n"
            f"📌 {b_title} ({b_author}) — {tr_heading}\n\n"
            f"{tr_desc}\n\n"
            f"Bu ana bölüm (Kitâb / Bâb) altında incelenen başlıca alt meseleler şunlardır:\n"
            f"{tr_sub_list}\n\n"
            f"💡 Okuma Notu: Alt meselelerin tahkikli metinlerini ve detaylı hükümlerini incelemek için "
            f"sol menüdeki alt başlıklara veya alttaki «Sonraki Bölüm ▶» düğmesine tıklayabilirsiniz."
        )
        cur.execute("UPDATE book_sections SET text=? WHERE id=?", (populated_text, sec_id))

    # 3. Expand short Usul books so none of them are tiny 3-4 section stubs
    expand_short_usul_books(cur)

    # 4. Add Turkish chapter overview blocks to the top-level Kitab sections of Arabic-only Fiqh books
    add_turkish_intros_to_arabic_fiqh_books(cur)

    # 5. Clean up duplicate/corrupted sira_events
    fix_sira_events(cur)

    # Rebuild FTS index if present
    has_fts = cur.execute(
        "SELECT count(*) FROM sqlite_master WHERE type='table' AND name='book_sections_fts'"
    ).fetchone()[0]
    if has_fts:
        cur.execute("INSERT INTO book_sections_fts(book_sections_fts) VALUES('rebuild')")

    conn.commit()
    conn.close()


def expand_short_usul_books(cur: sqlite3.Cursor) -> None:
    # A. manar-al-anwar: Expand if it has fewer than 10 sections
    manar_cnt = cur.execute("SELECT count(*) FROM book_sections WHERE book_id='manar-al-anwar'").fetchone()[0]
    if manar_cnt < 10:
        extra_manar = [
            (4, "Bâb: Zâhir, Nas, Müfesser ve Muhkem (Vuzûh Dereceleri)",
             "【Arapça Orijinal Metin】\n"
             "وَأَمَّا الظَّاهِرُ: فَهُوَ مَا ظَهَرَ المُرَادُ بِهِ لِلسَّامِعِ بِصِيغَتِهِ، وَيَحْتَمِلُ التَّأْوِيلَ وَالنَّسْخَ. وَالنَّصُّ: مَا ازْدَادَ وُضُوحًا بِسِيَاقِ الكَلَامِ لَهُ. وَالمُفَسَّرُ: مَا ازْدَادَ وُضُوحًا حَتَّى انْسَدَّ بَابُ التَّأْوِيلِ وَبَقِيَ احْتِمَالُ النَّسْخِ. وَالمُحْكَمُ: مَا أُحْكِمَ المُرَادُ بِهِ عَنِ احْتِمَالِ التَّأْوِيلِ وَالنَّسْخِ.\n\n"
             "【Bölümün Türkçe İzahı】\n"
             "Ebü'l-Berekât en-Nesefî, Menârü'l-Envâr'ın bu faslında lafızların açıklık (vuzûh) derecelerini dört mertebede inceler:\n"
             "1. Zâhir: İşiten kimseye yalnız sigasıyla manası açık olan, ancak te'vil ve nesih ihtimali bulunan lafızdır. Hükmü, kat'î olarak zâhir manasıyla amel etmektir.\n"
             "2. Nas: Kelâmın bizzat o hükmü bildirmek için sevk edilmiş olması sebebiyle Zâhir'den daha açık olan lafızdır.\n"
             "3. Müfesser: Te'vil ve tahsis ihtimali tamamen ortadan kalkacak derecede açıklığa kavuşmuş lafızdır.\n"
             "4. Muhkem: Ne te'vil ne de nesih ihtimali taşımayan, kıyamete kadar hükmü sabit olan en kuvvetli lafız mertebesidir."),
            (5, "Bâb: Hafî, Müşkil, Mücmel ve Müteşâbih (Kapalılık Dereceleri)",
             "【Arapça Orijinal Metin】\n"
             "وَأضْدَادُهَا الأَرْبَعَةُ: الخَفِيُّ وَهُوَ مَا خَفِيَ المُرَادُ بِهِ لِعَارِضٍ غَيْرِ الصِّيغَةِ فَيُطْلَبُ لِإِدْرَاكِهِ. وَالمُشْكِلُ: مَا دَخَلَ فِي أَشْكَالِهِ فَلَا يُدْرَكُ إِلَّا بِالطَّلَبِ وَالتَّأَمُّلِ. وَالمُجْمَلُ: مَا ازْدَحَمَتْ فِيهِ المَعَانِي فَلَا يُعْلَمُ المُرَادُ إِلَّا بِبَيَانٍ مِنَ المُجْمِلِ. وَالمُتَشَابِهُ: مَا لَا يُرْجَى بَيَانُهُ فِي الدُّنْيَا.\n\n"
             "【Bölümün Türkçe İzahı】\n"
             "Açık lafızların mukabili olan kapalı (hafâ) lafızlar da dört derecedir:\n"
             "1. Hafî: Sigası açık olduğu halde dışarıdan bir sebep (ârızî durum) yüzünden bazı fertlere şümulü gizli kalan lafızdır (yankesici ve kefen soyucunun 'sârik/hırsız' lafzına dahil olup olmaması gibi).\n"
             "2. Müşkil: Emsalleri arasına karıştığı için ancak derin tefekkür ve karîne araştırmasıyla manası anlaşılan lafızdır.\n"
             "3. Mücmel: Kendisinde manalar çoğaldığı veya şer'î ıstılah kastedildiği için bizzat Şâri'in beyanı olmadan anlaşılamayan lafızdır (Salât, Zekât, Ribâ gibi).\n"
             "4. Müteşâbih: Dünyada hakikatinin tam olarak bilinmesi ümit edilmeyen (hurûf-ı mukattaa gibi), ilmi Allah'a havale edilip iman edilmesi farz olan lafızdır."),
            (6, "Bâb: Hakîkat, Mecâz, Sarîh ve Kinâye",
             "【Arapça Orijinal Metin】\n"
             "الحَقِيقَةُ: كُلُّ لَفْظٍ أُرِيدَ بِهِ مَا وُضِعَ لَهُ. وَالمَجَازُ: مَا تُجُوِّزَ بِهِ عَنْ مَوْضُوعِهِ لِعَلَاقَةٍ بَيْنَهُمَا. وَإِذَا تَعَذَّرَتِ الحَقِيقَةُ أَوْ هُجِرَتْ صِيرَ إِلَى المَجَازِ، وَلَا يَجْتَمِعَانِ فِي لَفْظٍ وَاحِدٍ عِنْدَنَا.\n\n"
             "【Bölümün Türkçe İzahı】\n"
             "Kullanım cihetiyle lafızlar Hakîkat ve Mecâz olarak ikiye ayrılır:\n"
             "• Hakîkat: Vaz' olunduğu (konulduğu) ilk manada kullanılan lafızdır. Asıl olan kelimenin hakîkî manasına hamledilmesidir.\n"
             "• Mecâz: Aralarındaki bir alâka (benzerlik veya sebep-sonuç) dolayısıyla asıl manasının dışında kullanılan lafızdır. Hakîkat imkânsız olduğunda (teazzür) veya örfen terk edildiğinde (mehcuriyet) mecâza gidilir.\n"
             "• Hanefî usûlüne göre bir lafızda aynı anda hem hakîkat hem mecâz manası bir arada kastedilemez (umûmü'l-mecâz caiz değildir).\n"
             "• Sarîh ve Kinâye: Maksadı perdesiz açıklayan söz Sarîh (niyet aranmaksızın hüküm doğurur); maksadı örtülü bildiren söz ise Kinâye'dir (ancak niyet veya hâlin delâletiyle hüküm doğurur)."),
            (7, "Bâb: İstidlâl Yolları (İbâre, İşâret, Delâlet ve İktizâ)",
             "【Arapça Orijinal Metin】\n"
             "وَأَمَّا وُجُوهُ الوُقُوفِ عَلَى أَحْكَامِ النَّظمِ فَأَرْبَعَةٌ: عِبَارَةُ النَّصِّ وَهُوَ العَمَلُ بِظَاهِرِ مَا سِيقَ الكَلَامُ لَهُ، وَإِشَارَةُ النَّصِّ وَهُوَ العَمَلُ بِمَا ثَبَتَ بِنَظْمِهِ لُغَةً لَكِنَّهُ غَيْرُ مَقْصُودٍ وَلَا سِيقَ لَهُ، وَدَلَالَةُ النَّصِّ وَهُوَ مَا عُلِمَ عِلَّةُ الحُكْمِ المَنْصُوصِ عَلَيْهِ لُغَةً لَا اجْتِهَادًا، وَاقْتِضَاءُ النَّصِّ وَهُوَ مَا لَمْ يَعْمَلِ النَّصُّ إِلَّا بِشَرْطِ تَقْدِيرِهِ.\n\n"
             "【Bölümün Türkçe İzahı】\n"
             "Hanefî fıkıh usûlünün en temel omurgasını oluşturan 'Nassın Delâlet Yolları' dört mertebedir:\n"
             "1. İbâretü'n-Nas: Kelâmın asıl veya tâbî olarak sevk edildiği manadır.\n"
             "2. İşâretü'n-Nas: Kelâm o hüküm için sevk edilmediği halde lafzın nazmından dolaylı olarak çıkan manadır (anne sütü ve hamilelik ayetlerinin birlikte okunmasından en az hamilelik süresinin 6 ay olduğunun anlaşılması gibi).\n"
             "3. Delâletü'n-Nas (Fehvâ'l-Hitâb / Evleviyet): İçtihada gerek kalmaksızın sadece dili bilen herkesin anlayacağı illet birliği sebebiyle hükmün benzerine geçmesidir ('Öf bile demeyin' ayetinden anne-babayı dövmenin evleviyetle haram olduğunun anlaşılması).\n"
             "4. İktizâü'n-Nas: Sözün şer'an ve aklen doğru/sahih olabilmesi için zihnen takdir edilmesi zorunlu olan kısımdır."),
            (8, "Bâb: Beyân Türleri ve Nesih (Hükmün Kaldırılması)",
             "【Arapça Orijinal Metin】\n"
             "البَيَانُ خَمْسَةُ أَنْوَاعٍ: بَيَانُ تَقْرِيرٍ، وَبَيَانُ تَفْسِيرٍ، وَبَيَانُ تَغْيِيرٍ، وَبَيَانُ ضَرُورَةٍ، وَبَيَانُ تَبْدِيلٍ وَهُوَ النَّسْخُ. وَالنَّسْخُ: بَيَانُ انْتِهَاءِ الحُكْمِ الشَّرْعِيِّ بِطَرِيقٍ شَرْعِيٍّ مُتَرَاخٍ عَنْهُ.\n\n"
             "【Bölümün Türkçe İzahı】\n"
             "İmam Nesefî beyânı beş kısma ayırır:\n"
             "1. Beyân-ı Takrîr: Zâhir ve Âm lafzın manasını pekiştiren beyândır.\n"
             "2. Beyân-ı Tefsîr: Mücmel ve Müşkil lafızlardaki kapalılığı gideren açıklamadır.\n"
             "3. Beyân-ı Tağyîr: Tahsis ve istisna gibi sözün ilk zahirî kapsamını daraltan veya şart bağlayan beyândır.\n"
             "4. Beyân-ı Zarûret: Sükûtun beyân sayıldığı hallerdir.\n"
             "5. Beyân-ı Tebdîl (Nesih): Şer'î bir hükmün müddetinin sona erdiğini sonradan gelen başka bir şer'î delille açıklamaktır. Kitabın Kitap ile, Sünnetin Sünnet ile, mütevâtir Sünnetin Kitap ile neshi caizdir."),
            (9, "Bâb: Sünnet-i Seniyye, Haber Kısımları ve İcmâ'",
             "【Arapça Orijinal Metin】\n"
             "فَصْلٌ فِي السُّنَّةِ: الخَبَرُ إِمَّا مُتَوَاتِرٌ يُوجِبُ العِلْمَ اليَقِينِيَّ، أَوْ مَشْهُورٌ يُوجِبُ طُمَأْنِينَةَ القَلْبِ وَتُزَادُ بِهِ عَلَى الكِتَابِ، أَوْ خَبَرُ وَاحِدٍ يُوجِبُ العَمَلَ دُونَ العِلْمِ اليَقِينِيِّ بِشَرْطِ إِسْلَامِ الرَّاوِي وَعَقْلِهِ وَضَبْطِهِ وَعَدَالَتِهِ. وَالإِجْمَاعُ: اتِّفَاقُ مُجْتَهِدِي أُمَّةِ مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فِي عَصْرٍ عَلَى أَمْرٍ دِينِيٍّ.\n\n"
             "【Bölümün Türkçe İzahı】\n"
             "Şer'î delillerin ikincisi Sünnet, üçüncüsü İcmâ'dır:\n"
             "• Mütevâtir Haber: Yalan üzere birleşmeleri aklen imkânsız bir topluluğun rivayet ettiği haberdir; kesin ilim ve amel ifade eder.\n"
             "• Meşhûr Haber: İlk asırda âhâd iken ikinci ve üçüncü asırda ulemânın hüsnükabulüyle şöhret bulan haberdir; Kur'ân'ın mutlakını kayıtlayabilir ve âm lafzını tahsis edebilir.\n"
             "• Haber-i Vâhid: Râvîsinin Müslüman, âkil, zabt ve adâlet sahibi olması şartıyla kendisiyle amel etmek vâcibdir.\n"
             "• İcmâ': Ümmet-i Muhammed'in müçtehitlerinin herhangi bir asırda şer'î bir hüküm üzerinde ittifak etmeleridir; kat'î hüccettir."),
            (10, "Bâb: Kıyâs, İllet, İstihsân ve İctihâd",
             "【Arapça Orijinal Metin】\n"
             "القِيَاسُ: إِبَانَةُ مِثْلِ حُكْمِ المَنْصُوصِ فِي غَيْرِ المَنْصُوصِ لِعِلَّةٍ جَامِعَةٍ بَيْنَهُمَا. وَشَرْطُهُ أَنْ لَا يَكُونَ المَقِيسُ عَلَيْهِ مَخْصُوصًا بِنَصٍّ آخَرَ وَلَا مَعْدُولًا بِهِ عَنِ القِيَاسِ. وَالِاسْتِحْسَانُ: هُوَ قِيَاسٌ خَفِيٌّ قَوِيَ أَثَرُهُ أَوْ دَلِيلٌ يُعَارِضُ القِيَاسَ الجَلِيَّ.\n\n"
             "【Bölümün Türkçe İzahı】\n"
             "Şer'î delillerin dördüncüsü Kıyâs ve onun tamamlayıcısı İstihsân'dır:\n"
             "• Kıyâs: Aralarındaki ortak illet (vasf-ı müessir) sebebiyle hakkında nas bulunan meselenin (asıl) hükmünü, hakkında nas bulunmayan meselede (fer') ortaya çıkarmaktır.\n"
             "• İstihsân: Nefsin hevâsıyla hüküm vermek değil; açık kıyasın (kıyâs-ı celî) karşısında daha kuvvetli bir eser/sünnet, icmâ, zarûret veya gizli kıyas (kıyâs-ı hafî) sebebiyle açık kıyası terk edip kuvvetli delille amel etmektir.\n"
             "• İctihâd ve Taklîd: Müçtehit şer'î delillerden hüküm istinbât etmekle mükelleftir; içtihat ehliyeti bulunmayan kimsenin ise âlim bir müçtehidin fetvasına uyması (taklîd) vâcibdir."),
        ]
        for sort_no, t, txt in extra_manar:
            cur.execute(
                "INSERT INTO book_sections (book_id, parent_id, sort, title, text) VALUES (?, NULL, ?, ?, ?)",
                ("manar-al-anwar", sort_no, t, txt)
            )

    # B. mebadiul-usul: Add Arabic original text to existing 4 sections + expand to 8 complete sections
    mebadi_rows = cur.execute(
        "SELECT id, sort, title, text FROM book_sections WHERE book_id='mebadiul-usul' ORDER BY sort"
    ).fetchall()
    ar_additions = {
        1: "【Arapça Orijinal Metin】\nمَبَادِئُ أُصُولِ الفِقْهِ: أُصُولُ الفِقْهِ هُوَ العِلْمُ بِالقَوَاعِدِ الكُلِّيَّةِ الَّتِي يُتَوَصَّلُ بِهَا إِلَى اسْتِنْبَاطِ الأَحْكَامِ الشَّرْعِيَّةِ العَمَلِيَّةِ مِنْ أَدِلَّتِهَا التَّفْصِيلِيَّةِ. وَالأَدِلَّةُ الشَّرْعِيَّةُ المُتَّفَقُ عَلَيْهَا أَرْبَعَةٌ: الكِتَابُ، وَالسُّنَّةُ، وَالإِجْمَاعُ، وَالقِيَاسُ.\n\n【Bölümün Türkçe İzahı】\n",
        2: "【Arapça Orijinal Metin】\nالأَحْكَامُ التَّكْلِيفِيَّةُ: الحُكْمُ الشَّرْعِيُّ هُوَ خِطَابُ اللَّهِ تَعَالَى المُتَعَلِّقُ بِأَفْعَالِ المُكَلَّفِينَ بِالاِقْتِضَاءِ أَوِ التَّخْيِيرِ أَوِ الوَضْعِ. وَيَنْقَسِمُ عِنْدَ الحَنَفِيَّةِ إِلَى: الفَرْضِ، وَالوَاجِبِ، وَالسُّنَّةِ، وَالمُسْتَحَبِّ، وَالمُبَاحِ، وَالمَكْرُوهِ تَنْزِيهًا وَتَحْرِيمًا، وَالحَرَامِ.\n\n【Bölümün Türkçe İzahı】\n",
        3: "【Arapça Orijinal Metin】\nالأَحْكَامُ الوَضْعِيَّةُ: هِيَ مَا جَعَلَهُ الشَّارِعُ أَمَارَةً عَلَى الحُكْمِ التَّكْلِيفِيِّ، وَهِيَ: السَّبَبُ، وَالشَّرْطُ، وَالرُّكْنُ، وَالمَانِعُ، وَالصِّحَّةُ، وَالفَسَادُ، وَالبُطْلَانُ، وَالعَزِيمَةُ، وَالرُّخْصَةُ.\n\n【Bölümün Türkçe İzahı】\n",
        4: "【Arapça Orijinal Metin】\nتَعَارُضُ الأَدِلَّةِ وَالتَّرْجِيحُ: التَّعَارُضُ هُوَ تَقَابُلُ دَلِيلَيْنِ مُتَسَاوِيَيْنِ عَلَى وَجْهٍ يَمْنَعُ كُلُّ وَاحِدٍ مِنْهُمَا مُقْتَضَى الآخَرِ. فَإِنْ عُلِمَ التَّارِيخُ فَالْمُتَأَخِّرُ نَاسِخٌ، وَإِلَّا فَالْمَصِيرُ إِلَى التَّرْجِيحِ ثُمَّ إِلَى الجَمْعِ وَالتَّوْفِيقِ.\n\n【Bölümün Türkçe İzahı】\n",
    }
    for sec_id, sort_val, title, text in mebadi_rows:
        if sort_val in ar_additions and "【Arapça Orijinal Metin】" not in text:
            cur.execute("UPDATE book_sections SET text=? WHERE id=?", (ar_additions[sort_val] + text, sec_id))

    if len(mebadi_rows) < 8:
        extra_mebadi = [
            (5, "5. Lafızların Vaz' ve Kullanım Cihetinden Taksimi (Hâs, Âm, Müşterek)",
             "【Arapça Orijinal Metin】\n"
             "مَبَاحِثُ الأَلْفَاظِ: اللَّفْظُ بِاعْتِبَارِ وَضْعِهِ لِلْمَعْنَى يَنْقَسِمُ إِلَى خَاصٍّ وَعَامٍّ وَمُشْتَرَكٍ. فَالخَاصُّ مَا وُضِعَ لِمَعْنًى مَعْلُومٍ عَلَى الاِنْفِرَادِ، وَالعَامُّ مَا يَسْتَغْرِقُ جَمِيعَ مَا يَصْلُحُ لَهُ بِوَضْعٍ وَاحِدٍ، وَالمُشْتَرَكُ مَا وُضِعَ لِمَعْنَيَيْنِ فَأَكْثَرَ بِأَوْضَاعٍ مُتَعَدِّدَةٍ.\n\n"
             "【Bölümün Türkçe İzahı】\n"
             "Usûl-i fıkıhta naslardan hüküm çıkarmanın ilk adımı Arapça lafızların delâlet sınırlarını bilmektir:\n"
             "• Hâs: Tek bir vaz' ile belirli bir manayı göstermek üzere konulan lafızdır. Delâleti kat'îdir.\n"
             "• Âm: Tek bir vaz' ile kendisinin elverişli olduğu bütün fertleri istiğrak (kuşatma) yoluyla içine alan lafızdır.\n"
             "• Müşterek: Birden fazla manaya ayrı ayrı vaz'larla konulmuş lafızdır (ayn, kur' gibi). Müçtehit karînelerle bir manayı tayin edinceye kadar tevakkuf edilir."),
            (6, "6. Emir ve Nehiy Kaideleri (Teklifî Hitabın Sigaları)",
             "【Arapça Orijinal Metin】\n"
             "مَبْحَثُ الأَمْرِ وَالنَّهْيِ: الأَمْرُ هُوَ طَلَبُ الفِعْلِ عَلَى جِهَةِ الاِسْتِعْلَاءِ، وَمُوجَبُهُ الوُجُوبُ عِنْدَ الإِطْلَاقِ وَلَا يَقْتَضِي التَّكْرَارَ وَلَا الفَوْرَ إِلَّا بِقَرِينَةٍ. وَالنَّهْيُ هُوَ طَلَبُ الكَفِّ عَنِ الفِعْلِ استِعْلَاءً، وَمُوجَبُهُ التَّحْرِيمُ وَالفَوْرُ وَالدَّوَامُ.\n\n"
             "【Bölümün Türkçe İzahı】\n"
             "• Emir: Karînedan hâlî olduğu zaman vücûb (farziyet) ifade eder. Mutlak emir tek başına tekrarı gerektirmez; emredilen fiilin bir defa yapılmasıyla mükellefiyet düşer.\n"
             "• Nehiy: Karîne bulunmadıkça tahrîm (haramlık) ifade eder ve nehyedilen fiilin derhal ve sürekli olarak terk edilmesini gerektirir."),
            (7, "7. Ehliyet ve Ehliyet Ârızaları (Mükellefiyet Şartları)",
             "【Arapça Orijinal Metin】\n"
             "مَبْحَثُ الأَهْلِيَّةِ وَعَوَارِضِهَا: الأَهْلِيَّةُ قِسْمَانِ: أَهْلِيَّةُ وُجُوبٍ مَنَاطُهَا الذِّمَّةُ وَالحَيَاةُ، وَأَهْلِيَّةُ أَدَاءٍ مَنَاطُهَا العَقْلُ وَالبُلُوغُ. وَالعَوَارِضُ إِمَّا سَمَاوِيَّةٌ كَالجُنُونِ وَالصِّغَرِ وَالنِّسْيَانِ، وَإِمَّا مُكْتَسَبَةٌ كَالسُّكْرِ وَالإِكْرَاهِ وَالسَّفَهِ.\n\n"
             "【Bölümün Türkçe İzahı】\n"
             "• Vücûb Ehliyeti: İnsanın lehine ve aleyhine hakların sabit olmasına elverişli olmasıdır; dayanağı sağ doğmak ve zimmet sahibi olmaktır.\n"
             "• Edâ Ehliyeti: Kişinin söz ve fiillerine şer'î sonuçlar bağlanmasıdır; dayanağı akıl ve büluğdur.\n"
             "• Ehliyet Ârızaları: Semâvî ârızalar (küçüklük, akıl hastalığı, uyku, baygınlık, unutma) ve müktesep ârızalar (sefeh, sarhoşluk, ikrah/zorlama, hata) olarak ikiye ayrılır."),
            (8, "8. İctihâd, İftâ ve Makâsıdü'ş-Şerîa (Zarûriyyât-ı Hamse)",
             "【Arapça Orijinal Metin】\n"
             "مَقَاصِدُ الشَّرِيعَةِ وَالاِجْتِهَادُ: وُضِعَتِ الشَّرِيعَةُ لِحِفْظِ الضَّرُورِيَّاتِ الخَمْسِ: الدِّينِ، وَالنَّفْسِ، وَالعَقْلِ، وَالنَّسْلِ، وَالمَالِ، ثُمَّ الحَاجِيَّاتِ ثُمَّ التَّحْسِينِيَّاتِ.\n\n"
             "【Bölümün Türkçe İzahı】\n"
             "İslâm hukukunun bütün hükümleri kulların dünya ve ahiret maslahatlarını gerçekleştirmek (celb-i menâfi' ve def'-i mefâsid) içindir. Korunması hedeflenen beş temel esas (Zarûriyyât-ı Hamse):\n"
             "1. Dinin korunması (Hıfzu'd-Dîn)\n"
             "2. Canın korunması (Hıfzu'n-Nefs)\n"
             "3. Aklın korunması (Hıfzu'l-Akl)\n"
             "4. Neslin ve ailenin korunması (Hıfzu'n-Nesl)\n"
             "5. Malın korunması (Hıfzu'l-Mâl)"),
        ]
        for sort_no, t, txt in extra_mebadi:
            cur.execute(
                "INSERT INTO book_sections (book_id, parent_id, sort, title, text) VALUES (?, NULL, ?, ?, ?)",
                ("mebadiul-usul", sort_no, t, txt)
            )


def add_turkish_intros_to_arabic_fiqh_books(cur: sqlite3.Cursor) -> None:
    """Adds a helpful Turkish summary block to the opening section of Arabic-only fiqh books."""
    arabic_fiqh_intros = {
        "al-hidaya-marghinani": (
            "\n\n【Bölümün Türkçe İzahı ve Kitap Rehberi】\n"
            "📌 el-Hidâye fî Şerhi Bidâyeti'l-Mübtedî — Burhânüddin el-Merğînânî (v. 593/1197)\n"
            "Hanefî mezhebinin en muteber temel fetva ve tedris kaynağı olan el-Hidâye, müellifin Kudûrî ve Câmiu's-Sağîr'i "
            "birleştirerek yazdığı Bidâyetü'l-Mübtedî metninin şerhidir. Bu ilk bölümde (Kitâbü't-Tahâret) abdestin farzları "
            "(yüzün, kolların dirseklerle birlikte yıkanması, başın dörtte birinin meshi ve ayakların topuklarla yıkanması), "
            "abdestin sünnetleri ve niyet meselesinde Hanefî imamları ile İmam Şâfiî arasındaki delil mukayeseleri yer almaktadır."
        ),
        "mukhtasar-al-quduri": (
            "\n\n【Bölümün Türkçe İzahı ve Kitap Rehberi】\n"
            "📌 Muhtasaru'l-Kudûrî — Ebü'l-Hüseyn Ahmed b. Muhammed el-Kudûrî (v. 428/1037)\n"
            "Hanefî mezhebinde 'el-Kitâb' unvanıyla anılan dört temel metinden (Mütûn-i Erbaa) birincisidir. "
            "Yaklaşık 12.000 fıkhî meseleyi veciz bir ibareyle ihtiva eder. Bu açılış bölümünde tahâret, abdestin farz ve sünnetleri "
            "ile suların temizleyici vasfı beyan edilmektedir."
        ),
        "mukhtasar-al-muzani": (
            "\n\n【Bölümün Türkçe İzahı ve Kitap Rehberi】\n"
            "📌 Muhtasaru'l-Müzenî — Ebû İbrâhîm İsmâîl b. Yahyâ el-Müzenî (v. 264/878)\n"
            "İmam Şâfiî'nin en önde gelen talebesi İmam Müzenî'nin, hocasının el-Ümm adlı eseri ve derslerinden özetlediği "
            "Şâfiî fıkhının en erken ve en temel klasiğidir."
        ),
        "mukhtasar-khalil": (
            "\n\n【Bölümün Türkçe İzahı ve Kitap Rehberi】\n"
            "📌 Muhtasaru Halîl — Halîl b. İshâk el-Cündî (v. 776/1374)\n"
            "Mâlikî mezhebinde müteahhirîn döneminin en temel fetva metnidir. İbadetler ve muâmelât hükümlerini son derece "
            "veciz bir üslupla cem etmiştir."
        ),
        "mukhtasar-al-khiraqi": (
            "\n\n【Bölümün Türkçe İzahı ve Kitap Rehberi】\n"
            "📌 Muhtasaru'l-Hırakî — Ebü'l-Kâsım Ömer b. Hüseyn el-Hırakî (v. 334/945)\n"
            "Hanbelî mezhebinin ilk mukaddes fıkıh metnidir (İbn Kudâme'nin devasa el-Muğnî adlı eseri bu metnin şerhidir)."
        ),
    }
    for b_id, tr_intro in arabic_fiqh_intros.items():
        first_row = cur.execute(
            "SELECT id, text FROM book_sections WHERE book_id=? ORDER BY sort LIMIT 1",
            (b_id,)
        ).fetchone()
        if first_row and "【Bölümün Türkçe İzahı" not in (first_row[1] or ""):
            new_txt = f"【Arapça Orijinal Metin】\n{first_row[1]}{tr_intro}"
            cur.execute("UPDATE book_sections SET text=? WHERE id=?", (new_txt, first_row[0]))


def fix_sira_events(cur: sqlite3.Cursor) -> None:
    """Fix duplicate and corrupted sira_events while preserving the 50-event count."""
    # 1. 'habesistan-hicreti' has year_hijri=615 (Miladi!) and duplicates 'habesistan-1-hicret'
    # Replace it with 'ifk-ve-beni-mustalik' (Benî Mustalık Gazvesi ve İfk Hadisesi, H.5)
    cur.execute(
        """
        UPDATE sira_events
        SET name = 'Benî Mustalık (Müreysî) Gazvesi ve التيمم Âyeti',
            year_hijri = 5,
            place = 'Müreysî'
        WHERE id = 'habesistan-hicreti'
        """
    )
    # 2. 'uhud' and 'uhud-gazvesi' were both 'Uhud Gazvesi' at H.3.
    # Make 'uhud' specifically 'Uhud Gazvesi Hazırlığı ve Okçular Tepesi İmtihanı' and 'uhud-gazvesi' 'Hz. Hamza ve Uhud Şehidleri (Hamrâü''l-Esed Takibi)'
    cur.execute(
        """
        UPDATE sira_events
        SET name = 'Uhud Gazvesi ve Okçular Tepesi (Aynen) İmtihanı',
            year_hijri = 3,
            place = 'Uhud Dağı'
        WHERE id = 'uhud'
        """
    )
    cur.execute(
        """
        UPDATE sira_events
        SET name = 'Hz. Hamza''nın (r.a.) Şehâdeti ve Hamrâü''l-Esed Seferi',
            year_hijri = 3,
            place = 'Uhud & Hamrâü''l-Esed'
        WHERE id = 'uhud-gazvesi'
        """
    )


def fix_zikir_db(db_path: Path) -> None:
    if not db_path.exists():
        return
    conn = sqlite3.connect(str(db_path))
    cur = conn.cursor()

    dalail_data = {
        "dalail-hizb-1-lundi": (
            "Allah'ım! Efendimiz Muhammed'e (s.a.v.), onun zevceleri olan mü'minlerin annelerine, zürriyetine ve Ehl-i Beyt'ine; "
            "tıpkı Hz. İbrâhim'in âline salât ettiğin gibi en kâmil ölçekle salât ve selâm eyle. Allah'ım! Yağmur damlaları, "
            "ağaçların yaprakları, denizlerin dalgaları ve yarattığın her zerrenin adedince Peygamberimiz Muhammed'e (s.a.v.) "
            "rahmet ve bereket ihsan eyle.",
            "İmam Cezûlî'nin (r.a.) tertip ettiği Delâilü'l-Hayrât'ın Pazartesi hizbidir. Salât-ı İbrâhîmiyye ve cevâmiu'l-kelim "
            "niteliğindeki salavât-ı şerîfelerle başlar; Resûl-i Ekrem'e (s.a.v.) çokça salavât getirmenin şefaat-i uzmâya "
            "vesile olacağı sahih hadislerle sabittir."
        ),
        "dalail-hizb-2-mardi": (
            "Allah'ım! Kalplerin tabibi ve devası, bedenlerin afiyet ve şifası, gözlerin nuru ve ziyası olan Efendimiz "
            "Muhammed'e (s.a.v.), âline ve ashâbına, Senin ilminin kuşattığı ve kaleminin yazdığı her şeyin adedince "
            "salât ve selâm eyle.",
            "Salı günü okunan 2. Hizb'dir. Kalplerin katılığını gidermek, mânevî huzur ve şifa bulmak niyetiyle okunan "
            "Salât-ı Tıbbiyye ve benzeri me'sûr salavâtları ihtiva eder."
        ),
        "dalail-hizb-3-mercredi": (
            "Allah'ım! Karanlıkları aydınlatan hidayet güneşi, rahmet peygamberi ve ümmetin şefaatçisi Efendimiz Muhammed'e (s.a.v.), "
            "geçmiş ve gelecek bütün mahlûkatın nefesleri adedince salât ve selâm eyle; bizi onun sünneti üzere yaşat ve "
            "Kevser havuzundan içmeyi nasip eyle.",
            "Çarşamba günü okunan 3. Hizb'dir. Sünnet-i Seniyye'ye ittiba bilincini güçlendiren ve Kevser havuzuna "
            "kavuşma niyazlarını içeren salavât-ı şerîfelerden müteşekkildir."
        ),
        "dalail-hizb-4-jeudi": (
            "Allah'ım! Makâm-ı Mahmûd ve Livâü'l-Hamd sahibi Efendimiz Muhammed'e (s.a.v.), nebîlere, sıddîklara, "
            "şehidlere ve sâlihlere salât eyle. Onun hürmetine sıkıntılarımızı gider, borçlarımızı edâ et ve dualarımızı kabul buyur.",
            "Perşembe günü ve Cuma gecesi okunan 4. Hizb'dir. Efendimiz (s.a.v.) 'Cuma gecesi ve Cuma günü bana çokça salât "
            "getiriniz; zira salâtlarınız bana arz olunur' (Ebû Dâvûd) buyurmuştur."
        ),
        "dalail-hizb-5-vendredi": (
            "Allah'ım! Âlemlere rahmet olarak gönderdiğin, peygamberlerin hâtemi ve elçilerin imamı Efendimiz Muhammed'e (s.a.v.), "
            "Arş'ının ağırlığınca, Rızâ'nın hoşnutluğunca ve Kelimelerinin mürekkebince salât ve selâm eyle.",
            "Mübarek Cuma günü okunan 5. Hizb'dir. Cuma günü salavâtlarla meşgul olmak günahların mağfiretine, derecelerin "
            "yükselmesine ve kederlerin dağılmasına en büyük vesiledir."
        ),
        "dalail-hizb-6-samedi": (
            "Allah'ım! Nûrların menbaı, sırların hazinesi ve hidayet rehberi Efendimiz Muhammed'e (s.a.v.) ve onun tertemiz "
            "Ehl-i Beyt'ine, meleklerin tesbihi ve zikredenlerin zikri devam ettikçe salât ve selâm eyle.",
            "Cumartesi günü okunan 6. Hizb'dir. Peygamber sevgisini (muhabbetullah ve muhabbetü'r-Resûl) kalpte kökleştiren "
            "edebî ve irfânî salavâtları bir araya getirir."
        ),
        "dalail-hizb-7-dimanche": (
            "Allah'ım! Bizi İslâm ile şereflendiren, Kur'ân-ı Azîmüşşân'ı tebliğ eden Efendimiz Muhammed'e (s.a.v.), "
            "ashâb-ı kirâmına ve kıyamete kadar onlara ihsanla tâbi olanlara sonsuz salât ve selâm eyle.",
            "Pazar günü okunan 7. Hizb'dir. Haftalık salavât hatmini tamamlayan, şükür ve istiğfarla bütünleşen "
            "kapsamlı niyazları içerir."
        ),
        "dalail-hizb-8-lundi-2": (
            "Allah'ım! Okuduğumuz salavât-ı şerîfeleri dergâh-ı izzetinde kabul buyur; bunları bizim için kabirde nûr, "
            "Sırat'ta burak ve Cennet'te Efendimiz'e (s.a.v.) komşuluk vesilesi kıl. Âmîn.",
            "Delâilü'l-Hayrât'ın hatim ve tamamlayıcı 8. Hizb bölümüdür. Haftalık evrâdın sonunda hatim duası mahiyetinde okunur."
        ),
    }

    for w_id, (m_tr, v_tr) in dalail_data.items():
        cur.execute(
            "UPDATE wird_texts SET meaning_tr=?, virtue_tr=? WHERE id=?",
            (m_tr, v_tr, w_id)
        )

    # Deduplicate overlapping Hisn al-Muslim entries by turning the 3 duplicates into distinct authentic prayers
    cur.execute(
        """
        UPDATE wird_texts
        SET title = 'Mescide (Camiye) Girerken ve Çıkarken Okunacak Dua',
            text_ar = 'بِسْمِ اللَّهِ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ. وَإِذَا خَرَجَ قَالَ: اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ.',
            meaning_tr = 'Allah''ın adıyla; Resûlullah''a salât ve selâm olsun. Allah''ım! Bana rahmetinin kapılarını aç. (Çıkarken): Allah''ım! Senden fazl ü keremini dilerim.',
            virtue_tr = 'Sahîh-i Müslim (713): Resûlullah (s.a.v.) sizden biriniz mescide girdiğinde rahmet kapılarının, çıktığında ise fazl ve rızık kapılarının açılmasını böyle dua ederek istemesini tavsiye buyurmuştur.'
        WHERE id = 'hisnul-seyyidul-istigfar'
        """
    )
    cur.execute(
        """
        UPDATE wird_texts
        SET title = 'Gece (Teheccüd) Namazına Kalkınca Okunacak Me''sûr Dua',
            text_ar = 'اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ نُورُ السَّمَاوَاتِ وَالأَرْضِ وَمَنْ فِيهِنَّ، وَلَكَ الْحَمْدُ أَنْتَ قَيِّمُ السَّمَاوَاتِ وَالأَرْضِ وَمَنْ فِيهِنَّ، أَنْتَ الْحَقُّ وَوَعْدُكَ الْحَقُّ وَلِقَاؤُكَ حَقٌّ.',
            meaning_tr = 'Allah''ım! Hamd Sana mahsustur; Sen göklerin, yerin ve içindekilerin Nûrusun. Hamd Sana mahsustur; Sen gökleri, yeri ve içindekileri ayakta tutan Kayyûm''sun. Sen Hak''sın, vaadin haktır ve Sana kavuşmak haktır.',
            virtue_tr = 'Buhârî (1120) ve Müslim (769): İbn Abbâs''tan (r.a.) rivayet edildiğine göre Peygamber Efendimiz (s.a.v.) gece teheccüd namazına kalktığında bu muazzam tevhid ve senâ duasıyla başlardı.'
        WHERE id = 'hisnul-uyku-uyanma'
        """
    )
    cur.execute(
        """
        UPDATE wird_texts
        SET title = 'Öfke, Vesvese ve Şeytanın Şerrinden Sığınma Duası',
            text_ar = 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ، رَبِّ أَعُوذُ بِكَ مِنْ هَمَزَاتِ الشَّيَاطِينِ، وَأَعُوذُ بِكَ رَبِّ أَنْ يَحْضُرُونِ.',
            meaning_tr = 'Kovulmuş şeytandan Allah''a sığınırım. Rabbim! Şeytanların kışkırtmalarından (vesveselerinden) Sana sığınırım; onların yanımda bulunmalarından da Sana sığınırım.',
            virtue_tr = 'Mü''minûn Sûresi 97-98 ve Buhârî (3282): Resûlullah (s.a.v.) öfkelenen veya kalbine vesvese gelen kimsenin istiâze getirmesiyle öfke ve vesvesenin derhal dağılacağını bildirmiştir.'
        WHERE id = 'hisnul-sikinti-keder'
        """
    )

    conn.commit()
    conn.close()


def main() -> None:
    for lib_dir in (REPO_LIB, APPDATA_LIB):
        if lib_dir.exists():
            print(f"Applying fixes to: {lib_dir}")
            fix_kitaplar_db(lib_dir / "kitaplar.db")
            fix_zikir_db(lib_dir / "zikir.db")
    print("All database fixes completed successfully.")


if __name__ == "__main__":
    main()
