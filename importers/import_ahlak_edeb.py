"""Import classic Islamic Ethics, Wisdom and Tasawwuf works into kitaplar.db and catalog.db:
1. Eyyühe'l-Veled / Ey Oğul (Hüccetü'l-İslâm İmam Gazzâlî)
2. el-Hikemü'l-Atâiyye (İbn Atâullah el-İskenderî)
"""
from __future__ import annotations

import os
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB_DIRS = [
    ROOT / "data" / "library",
    Path(os.path.expandvars(r"%APPDATA%\kutuphanem\data\library"))
]

EYYUHEL_VELED_SECTIONS = [
    (
        "1. İlim ve Amel Birlikteliği (العلم المقرون بالعمل)",
        """قَالَ الإِمَامُ حُجَّةُ الإِسْلاَمِ أَبُو حَامِدٍ مُحَمَّدُ بْنُ مُحَمَّدٍ الْغَزَالِيُّ رَحِمَهُ اللَّهُ:
أَيُّهَا الْوَلَدُ الْحَبِيبُ! أَطَالَ اللَّهُ بَقَاءَكَ بِطَاعَتِهِ، وَسَلَكَ بِكَ سَبِيلَ أَحِبَّائِهِ...
اعْلَمْ أَنَّ النَّصِيحَةَ سَهْلَةٌ، وَالْمُشْكِلُ قَبُولُهَا؛ لِأَنَّهَا فِي مَذَاقِ مُتَّبِعِي الْهَوَى مُرَّةٌ.
أَيُّهَا الْوَلَدُ: كَمْ مِنْ لَيْلَةٍ أَحْيَيْتَهَا بِتَكْرَارِ الْعِلْمِ وَمُطَالَعَةِ الْكُتُبِ، وَحَرَمْتَ عَلَى نَفْسِكَ النَّوْمَ! فَلَا أَعْلَمُ مَا كَانَ الْبَاعِثُ فِيهِ؟ إِنْ كَانَ نَيْلَ عَرَضِ الدُّنْيَا وَجَذْبَ حُطَامِهَا وَتَحْصِيلَ مَنَاصِبِهَا وَالْمُبَاهَاةَ عَلَى الْأَقْرَانِ، فَوَيْلٌ لَكَ ثُمَّ وَيْلٌ لَكَ! وَإِنْ كَانَ قَصْدُكَ فِيهِ إِحْيَاءَ شَرِيعَةِ النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ وَتَهْذِيبَ أَخْلَاقِكَ وَكَسْرَ النَّفْسِ الْأَمَّارَةِ بِالسُّوءِ، فَطُوبَى لَكَ ثُمَّ طُوبَى لَكَ!

Hüccetü'l-İslâm İmam Gazzâlî (k.s.) talebesine hitaben buyurdu:
'Ey sevgili oğul! Allah senin ömrünü O'na itaatle bereketlendirsin ve seni sevdiklerinin yolunda yürütsün!
Bil ki nasihat vermek kolay, zor olan onu kabul edip nefse kabul ettirmektir; zira nefsinin hevasına uyanlara nasihat pek acı gelir.
Ey oğul! Nice geceleri ilim tekrar ederek, kitap mütalaa ederek uykusuz geçirdin. Bilmiyorum, seni buna sevk eden niyetin neydi? Eğer gayen fani dünyanın malını devşirmek, dünyevî makamlar elde etmek ve akranlarına üstünlük taslamak idiyse, sana yazıklar olsun, hem de binlerce kez yazıklar olsun! Yok eğer gayen Resûlullah'ın (s.a.v.) şeriatını ihya etmek, ahlakını güzelleştirmek ve kötülüğü emreden nefs-i emmâreyi kırmak idiyse, ne mutlu sana, ne kutlu sana!'"""
    ),
    (
        "2. Amelsiz İlim Felakettir (التحذير من علم بلا عمل)",
        """أَيُّهَا الْوَلَدُ: لَوْ قَرَأْتَ الْعِلْمَ مِائَةَ سَنَةٍ، وَجَمَعْتَ أَلْفَ كِتَابٍ، لَا تَكُونُ مُسْتَعِدًّا لِرَحْمَةِ اللَّهِ تَعَالَى إِلَّا بِالْعَمَلِ، لِقَوْلِهِ تَعَالَى: {وَأَنْ لَيْسَ لِلْإِنْسَانِ إِلَّا مَا سَعَى}، وَقَوْلِهِ: {فَمَنْ كَانَ يَرْجُو لِقَاءَ رَبِّهِ فَلْيَعْمَلْ عَمَلًا صَالِحًا}.
أَيُّهَا الْوَلَدُ: مَثَلُكَ مَثَلُ رَجُلٍ فِي فَلَاةٍ، مَعَهُ عَشَرَةُ أَسْيَافٍ هِنْدِيَّةٍ، وَهُوَ رَجُلٌ شُجَاعٌ شَهْمٌ، فَحَمَلَ عَلَيْهِ أَسَدٌ عَظِيمٌ مَهِيبٌ، فَمَا ظَنُّكَ؟ هَلْ تَدْفَعُ الْأَسْلِحَةُ شَرَّهُ عَنْهُ بِلَا اسْتِعْمَالٍ وَضَرْبٍ؟ فَكَذَلِكَ لَوْ قَرَأَ رَجُلٌ مِائَةَ أَلْفِ مَسْأَلَةٍ عِلْمِيَّةٍ وَتَعَلَّمَهَا، وَلَمْ يَعْمَلْ بِهَا، لَا تُفِيدُهُ إِلَّا بِالْعَمَلِ.

'Ey oğul! Yüz sene ilim tahsil etsen ve binlerce cilt kitap toplasan, amelin olmadıkça Allah Teâlâ'nın rahmetine ve rızasına müstahak olamazsın. Nitekim Cenâb-ı Hak: 'İnsan için ancak çalıştığının karşılığı vardır' (Necm, 39) ve 'Kim Rabbine kavuşmayı umuyorsa salih amel işlesin' (Kehf, 110) buyurmuştur.
Ey oğul! Amelsiz ilim sahibi kimsenin misali şuna benzer: Issız bir çölde yanında on tane keskin Hint kılıcı bulunan yiğit ve cesur bir adam düşün. Bu adama kükreyen heybetli bir arslan saldırsa, adam o kılıçları kınından çıkarıp vurmadıkça kılıçların varlığı onu parçalanmaktan kurtarabilir mi? Elbette kurtaramaz! İşte bunun gibi, bir kimse yüz bin fıkhî ve ahlakî meseleyi ezberlese fakat gereğiyle amel etmese, o ilim amel olmadıkça sahibine hiçbir fayda sağlamaz!'"""
    ),
    (
        "3. Dört Şeyi Terk Et, Dört Şeyi Yap (الأمور الأربعة التي تترك والتي تفعل)",
        """أَيُّهَا الْوَلَدُ: أَمَّا الَّذِي تَتْرُكُهُ مِنْهَا فَأَرْبَعَةُ أَشْيَاءَ:
الْأَوَّلُ: أَلَّا تُنَاظِرَ أَحَدًا فِي مَسْأَلَةٍ مَا اسْتَطَعْتَ؛ فَإِنَّ الْمُنَاظَرَةَ دَاءٌ عَظِيمٌ، وَفِيهَا آفَاتٌ كَالرِّيَاءِ وَالْحَسَدِ وَالْكِبْرِ.
الثَّانِي: أَنْ تَحْذَرَ مِنْ أَنْ تَكُونَ قَاصًّا وَمُذَكِّرًا قَبْلَ أَنْ تَعْمَلَ بِمَا تَقُولُ.
الثَّالِثُ: أَلَّا تُخَالِطَ الْأُمَرَاءَ وَالسَّلَاطِينَ، وَلَا تَقْبَلَ مِنْ عَطَايَاهُمْ شَيْئًا.
الرَّابِعُ: أَلَّا تَدَّخِرَ مِنَ الدُّنْيَا فَوْقَ حَاجَتِكَ.
وَأَمَّا الْأَرْبَعَةُ الَّتِي تَفْعَلُهَا:
الْأَوَّلُ: أَنْ تَجْعَلَ مُعَامَلَتَكَ مَعَ اللَّهِ تَعَالَى بِحَيْثُ لَوْ عَامَلَكَ بِهَا عَبْدُكَ لَرَضِيتَ مِنْهُ.
الثَّانِي: كُلَّمَا عَامَلْتَ النَّاسَ فَاجْعَلْهُ كَمَا تَرْضَى لِنَفْسِكَ مِنْهُمْ؛ فَإِنَّهُ لَا يَكْمُلُ إِيمَانُ عَبْدٍ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ.
الثَّالِثُ: كُلُّ عِلْمٍ تَقْرَؤُهُ فَلْيَكُنْ مِمَّا يُصْلِحُ قَلْبَكَ وَيُزَكِّي نَفْسَكَ.
الرَّابِعُ: أَلَّا تَمُدَّ يَدَكَ إِلَى أَحَدٍ مِنَ الْخَلْقِ، بَلْ يَكُونُ اعْتِمَادُكَ وَتَوَكُّلُكَ عَلَى اللَّهِ وَحْدَهُ.

'Ey oğul! Sana tavsiyem: Dört şeyi terk et, dört şeyi de hayatının esası kıl!
Terk edeceğin dört şey:
1. Gücün yettiğince nefsi ve riyayı kabartan münazara ve tartışmalardan kaçın.
2. Kendin amel etmediğin bir hakikati başkalarına vaaz etmeye kalkışma.
3. Zalim sultanların ve dünya ehlinin meclislerinden ve hediyelerinden uzak dur.
4. Dünyalıktan zaruri ihtiyacının ötesinde kalbine bağ bağlayacak mal biriktirme.
Yapacağın dört şey ise:
1. Allah ile muameleni öyle samimi kıl ki, bir kulun seninle öyle muamele etse ondan razı olurdun.
2. İnsanlara, kendine yapılmasını istediğin gibi muamele et; zira kişi kendisi için istediğini din kardeşi için de istemedikçe kâmil mümin olamaz.
3. Öğrendiğin her ilim kalbini ıslah eden, nefsini arındıran bir ilim olsun.
4. Rızık ve ihtiyaç hususunda mahlukata el açma; tevekkül ve itimadın sadece Âlemlerin Rabbi olan Allah'a olsun!'"""
    )
]

HIKEM_ATA_SECTIONS = [
    (
        "1. Amellere Dayanmamak ve Recâ (عدم الاعتماد على العمل ورجاء فضل الله)",
        """قَالَ الشَّيْخُ ابْنُ عَطَاءِ اللَّهِ السَّكَنْدَرِيُّ رَحِمَهُ اللَّهُ:
مِنْ عَلَامَاتِ الِاعْتِمَادِ عَلَى الْعَمَلِ، نُقْصَانُ الرَّجَاءِ عِنْدَ وُجُودِ الزَّلَلِ.
إِرَادَتُكَ التَّجْرِيدَ مَعَ إِقَامَةِ اللَّهِ إِيَّاكَ فِي الْأَسْبَابِ مِنَ الشَّهْوَةِ الْخَفِيَّةِ، وَإِرَادَتُكَ الْأَسْبَابَ مَعَ إِقَامَةِ اللَّهِ إِيَّاكَ فِي التَّجْرِيدِ انْحِطَاطٌ عَنِ الْهِمَّةِ الْعَلِيَّةِ.
سَوَابِقُ الْهِمَمِ لَا تَخْرِقُ أَسْوَارَ الْأَقْدَارِ.

İbn Atâullah el-İskenderî (k.s.) buyurur:
Kusur ve sürçme anında Allah'ın rahmetinden ümidin azalması, kişinin ameline güvenip dayandığının açık bir alametidir. Hakiki kul, ameline değil Allah'ın lütuf ve keremine güvenir.
Allah seni sebepler dairesinde (çalışma, ticaret, maişet) istihdam etmişken sebep dairesini terk edip uzlete çekilmek istemen gizli bir hevestir. Allah seni tecrid makamında tutmuşken sebeplere sarılmaya meylin ise yüksek himmetten aşağıya düşmektir.
En coşkun himmetler ve gayretler dahi ilahî takdirin ve kaderin surlarını delemez; kula düşen sebeplere sarılıp takdire rıza göstermektir."""
    ),
    (
        "2. Tevekkül, Kalp Huzuru ve Duâ (التوكل وراحة القلب وإجابة الدعاء)",
        """أَرِحْ نَفْسَكَ مِنَ التَّدْبِيرِ، فَمَا قَامَ بِهِ غَيْرُكَ عَنْكَ لَا تَقُمْ بِهِ لِنَفْسِكَ.
اجْتِهَادُكَ فِيمَا ضُمِنَ لَكَ، وَتَقْصِيرُكَ فِيمَا طُلِبَ مِنْكَ، دَلِيلٌ عَلَى انْطِمَاسِ الْبَصِيرَةِ مِنْكَ.
لَا يَكُنْ تَأَخُّرُ أَمَدِ الْعَطَاءِ مَعَ الْإِلْحَاحِ فِي الدُّعَاءِ مُوجِبًا لِيَأْسِكَ؛ فَهُوَ ضَمِنَ لَكَ الْإِجَابَةَ فِيمَا يَخْتَارُهُ لَكَ، لَا فِيمَا تَخْتَارُ لِنَفْسِكَ، وَفِي الْوَقْتِ الَّذِي يُرِيدُ، لَا فِي الْوَقْتِ الَّذِي تُرِيدُ.

Kendini lüzumsuz dünyevî endişe ve kaygılardan kurtar; senin adına Cenâb-ı Hakk'ın kefil olduğu rızkı ve geleceği temin etmeye sen kendi nefsine vehim yapma!
Sana garanti edilen rızık hususunda hırsla çabalaman, buna mukabil senden istenen kulluk ve ibadet hususunda gevşeklik göstermen, kalp gözünün köreldiğine delildir.
Duanda ısrar ettiğin halde duanın kabulünün gecikmesi seni asla ümitsizliğe sevk etmesin! Zira Allah sana icabeti garanti etmiştir; ancak senin nefsin için seçtiğin şeyi değil, O'nun senin için seçtiği hayrı verir. Hem de senin istediğin vakitte değil, O'nun hikmetinin dilediği en münasip vakitte verir."""
    ),
    (
        "3. İhlas, Niyet ve Kalbin Diriliği (الإخلاص وروح الأعمال وحياة القلوب)",
        """الْأَعْمَالُ صُوَرٌ قَائِمَةٌ، وَأَرْوَاحُهَا وُجُودُ سِرِّ الْإِخْلَاصِ فِيهَا.
ادْفِنْ وُجُودَكَ فِي أَرْضِ الْخُمُولِ، فَمَا نَبَتَ مِمَّا لَمْ يُدْفَنْ لَا يَتِمُّ نِتَاجُهُ.
مَا نَفَعَ الْقَلْبَ شَيْءٌ مِثْلُ عُزْلَةٍ يَدْخُلُ بِهَا مَيْدَانَ فِكْرَةٍ.
كَيْفَ يُشْرِقُ قَلْبٌ صُوَرُ الْأَكْوَانِ مُنْطَبِعَةٌ فِي مِرْآتِهِ؟ أَمْ كَيْفَ يَرْحَلُ إِلَى اللَّهِ وَهُوَ مُكَبَّلٌ بِشَهَوَاتِهِ؟

Ameller ayakta duran cesetler ve bedenler gibidir; o amellerin ruhu ve canı ise içlerindeki ihlas sırrıdır. İhlassız amel, ruhsuz bir cesetten farksızdır.
Varlığını şöhretten uzak tevazu toprağına göm; toprağa gömülmeyen tohum nasıl meyve vermezse, ihlas ve mahviyetle yoğrulmayan gayret de kemale eremez.
Kalbe, tefekkür meydanına kanat açtığı tefekkür ve zikir yalnızlığı kadar hiçbir şey şifa veremez.
Aynasında masiva ve dünya sevgisi nakşedilmiş bir kalp nasıl ilahî nurlarla parlayabilir? Şehevî arzularının zincirleriyle bağlanmış bir kul nasıl Allah'a doğru vuslat yolculuğuna çıkabilir?"""
    )
]

BOOKS_TO_IMPORT = [
    (
        "eyyuhel-veled-ghazzali",
        "Eyyühe'l-Veled (Ey Oğul)",
        "İmam Gazzâlî",
        505,
        "ar-tr",
        "Ahlâk",
        EYYUHEL_VELED_SECTIONS
    ),
    (
        "al-hikam-al-ataiyyah",
        "el-Hikemü'l-Atâiyye",
        "İbn Atâullah el-İskenderî",
        709,
        "ar-tr",
        "Tasavvuf",
        HIKEM_ATA_SECTIONS
    )
]


def normalize_text_for_fts(text: str) -> str:
    from import_quran_text import normalize_arabic
    return normalize_arabic(text)


def update_database(db_path: Path, catalog_path: Path) -> None:
    print(f"\nProcessing database: {db_path}")
    if not db_path.exists():
        return

    con = sqlite3.connect(db_path)
    cur = con.cursor()

    for book_id, title, author, death, lang, category, sections in BOOKS_TO_IMPORT:
        cur.execute("SELECT id FROM books WHERE id=?", (book_id,))
        if not cur.fetchone():
            cur.execute(
                "INSERT INTO books (id, source_id, title, author) VALUES (?, ?, ?, ?)",
                (book_id, book_id, title, author)
            )
            print(f"Inserted book: {title}")

        cur.execute("SELECT count(*) FROM book_sections WHERE book_id=?", (book_id,))
        cnt = cur.fetchone()[0]
        if cnt == 0:
            for idx, (sec_title, text) in enumerate(sections, 1):
                cur.execute(
                    "INSERT INTO book_sections (book_id, sort, title, text) VALUES (?, ?, ?, ?)",
                    (book_id, idx, sec_title, text)
                )
                sec_id = cur.lastrowid
                norm = normalize_text_for_fts(f"{sec_title} {text}")
                cur.execute(
                    "INSERT INTO book_sections_fts (book_id, section_id, text_normalized) VALUES (?, ?, ?)",
                    (book_id, sec_id, norm)
                )
            print(f"Added {len(sections)} sections for {title}")

    con.commit()
    con.close()

    if catalog_path.exists():
        cat_con = sqlite3.connect(catalog_path)
        cat_cur = cat_con.cursor()

        cat_cur.execute("INSERT OR IGNORE INTO tags (group_name, name) VALUES ('tur', 'Ahlâk')")
        cat_cur.execute("INSERT OR IGNORE INTO tags (group_name, name) VALUES ('tur', 'Tasavvuf')")

        tag_ahlak = cat_cur.execute("SELECT id FROM tags WHERE group_name='tur' AND name='Ahlâk'").fetchone()[0]
        tag_tasavvuf = cat_cur.execute("SELECT id FROM tags WHERE group_name='tur' AND name='Tasavvuf'").fetchone()[0]

        for book_id, title, author, death, lang, category, sections in BOOKS_TO_IMPORT:
            cat_cur.execute("SELECT id FROM sources WHERE id=?", (book_id,))
            if not cat_cur.fetchone():
                cat_cur.execute(
                    "INSERT INTO sources (id, title, author, death_year_hijri, language, type, origin_url, license) "
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    (
                        book_id,
                        title,
                        author,
                        death,
                        lang,
                        "kitap",
                        "https://shamela.ws",
                        "serbest (klasik İslami miras)"
                    )
                )
                chosen_tag = tag_tasavvuf if category == "Tasavvuf" else tag_ahlak
                cat_cur.execute("INSERT OR IGNORE INTO source_tags (source_id, tag_id) VALUES (?, ?)", (book_id, chosen_tag))
                print(f"Registered {title} in catalog.db")

        cat_con.commit()
        cat_con.close()


def main() -> None:
    for db_dir in DB_DIRS:
        kitaplar_db = db_dir / "kitaplar.db"
        catalog_db = db_dir / "catalog.db"
        update_database(kitaplar_db, catalog_db)
    print("Ahlak and Edeb import completed successfully.")


if __name__ == "__main__":
    main()
