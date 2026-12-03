"""Import authentic Daily Masnun Dhikr & Supplications (Hısnü'l-Müslim & Quranic Prophet Prayers)
into zikir.db in data/library and AppData.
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

HISNUL_MUSLIM_WIRDS = [
    (
        "hisn-sabah-seyyidul-istigfar",
        "Sabah Zikri: Seyyidü'l-İstiğfâr (İstiğfarların Efendisi)",
        "hisnul-muslim",
        None,
        101,
        """اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي، فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.""",
        "Allah'ım! Sen benim Rabbimsin. Senden başka hiçbir ilah yoktur. Beni Sen yarattın, ben Senin kulunum. Gücüm yettiğince Sana verdiğim ahdime ve vaadime sadığım. İşlediğim şeylerin şerrinden Sana sığınırım. Üzerimdeki nimetini itiraf eder, günahımı da ikrar ederim. Beni bağışla; zira günahları ancak Sen bağışlarsın.",
        "Resûlullah (s.a.v.) buyurdu: 'Kim bu istiğfarı sabahleyin inanarak söyler de o gün akşama kavuşmadan ölürse cennetliklerdendir. Kim de akşamleyin inanarak söyler de sabaha kavuşmadan ölürse cennetliklerdendir.' (Buhârî, Deavât, 2)"
    ),
    (
        "hisn-sabah-asbahna",
        "Sabah Zikri: İslâm Fıtratı Üzere Sabahlamak",
        "hisnul-muslim",
        None,
        102,
        """أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ.""",
        "İslâm fıtratı, ihlas kelimesi (kelime-i tevhid), Peygamberimiz Muhammed'in (s.a.v.) dini ve şirke bulaşmayıp dosdoğru hakka yönelen atamız İbrahim'in milleti üzere sabaha kavuştuk.",
        "Peygamber Efendimiz (s.a.v.) her sabah bu dua ile uyanıp tevhid ve İslâm fıtratını teyit ederdi. (Ahmed b. Hanbel, Müsned, 3/406)"
    ),
    (
        "hisn-sabah-bismillahillezi",
        "Sabah & Akşam Zikri: Belalardan Korunma Duası",
        "hisnul-muslim",
        None,
        103,
        """بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.""",
        "İsmi hürmetine ne yerde ne de gökte hiçbir şeyin zarar veremeyeceği Allah'ın adıyla! O, hakkıyla işiten ve kemâliyle bilendir.",
        "Resûlullah (s.a.v.) buyurdu: 'Kim sabah ve akşam üçer defa bu duayı okursa ona hiçbir musibet ve bela zarar veremez.' (Ebû Dâvûd, Edeb, 101; Tirmizî, Deavât, 13)"
    ),
    (
        "hisn-aksam-euzu-bikelimatillah",
        "Akşam Zikri: İlahî Kelimelere Sığınma",
        "hisnul-muslim",
        None,
        104,
        """أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.""",
        "Yarattığı şeylerin şerrinden Allah'ın tastamam eksiksiz kelimelerine sığınırım.",
        "Resûlullah (s.a.v.) buyurdu: 'Kim akşamleyin üç defa bunu söylerse, o gece hiçbir zehirli haşerat veya zarar verici mahluk ona zarar veremez.' (Müslim, Zikir, 54)"
    ),
    (
        "hisn-namaz-sonrasi-tesbihat",
        "Namaz Ardından Me'sûr Tesbihât ve Tevhid",
        "hisnul-muslim",
        None,
        105,
        """أَسْتَغْفِرُ اللَّهَ، أَسْتَغْفِرُ اللَّهَ، أَسْتَغْفِرُ اللَّهَ، اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ.
سُبْحَانَ اللَّهِ (٣٣)، الْحَمْدُ لِلَّهِ (٣٣)، اللَّهُ أَكْبَرُ (٣٣).
لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.""",
        "Allah'tan bağışlanma dilerim (3 defa). Allah'ım! Sen Selâm'sın, selâmet de ancak Sen'dendir. Ey Celâl ve İkrâm Sahibi, Sen ne yücesin! 33 defa Sübhânallâh, 33 defa Elhamdülillâh, 33 defa Allâhu Ekber. Tamamında: Allah'tan başka ilah yoktur, O tektir, mülk O'nundur, hamd O'nadır, O her şeye kadirdir.",
        "Resûlullah (s.a.v.) buyurdu: 'Kim her namazın peşinden 33 defa tesbih, 33 defa tahmid, 33 defa tekbir getirip yüzüncüyü tevhid kelimesiyle tamamlarsa, günahları deniz köpüğü kadar çok olsa bile bağışlanır.' (Müslim, Mesâcid, 146)"
    ),
    (
        "hisn-uyku-duasi",
        "Uykudan Önce ve Uyanınca Me'sûr Dua",
        "hisnul-muslim",
        None,
        106,
        """بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، فَإِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ.
(عِنْدَ الِاسْتِيقَاظِ): الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ.""",
        "Rabbim! Senin adınla yanımı yatağa koydum, yine Senin inayetinle kaldırırım. Eğer ruhumu alırsan ona merhamet eyle! Eğer geri gönderirsen salih kullarını muhafaza ettiğin şeyle onu da muhafaza eyle! Uyanınca: Bizi öldürdükten (uyuttuktan) sonra dirilten Allah'a hamdolsun; dönüş ancak O'nadır.",
        "Efendimiz (s.a.v.) yatağına girdiğinde sağ yanına yatar, sağ elini yanağının altına koyar ve bu duayı okurdu. (Buhârî, Deavât, 13; Müslim, Zikir, 64)"
    ),
    (
        "hisn-sikinti-huzun",
        "Sıkıntı, Hüzün ve Borçtan Kurtulma Duası",
        "hisnul-muslim",
        None,
        107,
        """اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَأَعُوذُ بِكَ مِنَ الْعَجْزِ وَالْكَسَلِ، وَأَعُوذُ بِكَ مِنَ الْجُبْنِ وَالْبُخْلِ، وَأَعُوذُ بِكَ مِنْ غَلَبَةِ الدَّيْنِ وَقَهْرِ الرِّجَالِ.""",
        "Allah'ım! Kederden ve hüzünden Sana sığınırım. Acizlikten ve tembellikten Sana sığınırım. Korkaklıktan ve cimrilikten Sana sığınırım. Borcun belimi bükmesinden ve insanların kahrından Sana sığınırım.",
        "Peygamber Efendimiz (s.a.v.) Mescid-i Nebevi'de keder ve borç içinde oturan Ebû Ümâme'ye (r.a.) bu duayı sabah ve akşam okumasını tavsiye etmiş; Ebû Ümâme bunu okuyunca Allah'ın kederini giderip borcunu ödettiğini söylemiştir. (Ebû Dâvûd, Vitr, 32)"
    ),
    # --- PEYGAMBERLERİN ME'SÛR DUALARI ---
    (
        "dua-adem-tevbe",
        "Hz. Âdem'in (a.s.) Tevbe ve Mağfiret Duası (A'râf 23)",
        "peygamber-dualari",
        None,
        201,
        """رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ""",
        "Rabbimiz! Biz kendimize zulmettik. Eğer bizi bağışlamaz ve bize merhamet etmezsen muhakkak hüsrana uğrayanlardan oluruz!",
        "Hz. Âdem ve Hz. Havvâ aleyhimesselâmın cennetten yeryüzüne indirildiklerinde yaptıkları ve kabul olunan meşhur tevbe duasıdır."
    ),
    (
        "dua-yunus-tesbih",
        "Hz. Yûnus'un (a.s.) Balığın Karnındaki Necât Duası (Enbiyâ 87)",
        "peygamber-dualari",
        None,
        202,
        """لَّا إِلَهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ""",
        "Senden başka hiçbir ilah yoktur. Seni her türlü noksanlıktan tenzih ederim. Şüphesiz ben nefsimize haksızlık eden zalimlerden oldum!",
        "Resûlullah (s.a.v.) buyurdu: 'Zünnûn'un (Hz. Yûnus) balığın karnındayken yaptığı bu dua ile sıkıntıya düşen hangi Müslüman dua ederse, Allah mutlaka onun duasına icabet eder.' (Tirmizî, Deavât, 81)"
    ),
    (
        "dua-ibrahim-namaz",
        "Hz. İbrâhim'in (a.s.) Namaz ve Nesil Duası (İbrâhîm 40-41)",
        "peygamber-dualari",
        None,
        203,
        """رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ، رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ""",
        "Rabbim! Beni ve neslimden gelecekleri namazı dosdoğru kılanlardan eyle! Rabbimiz, duamı kabul buyur! Rabbimiz! Hesabın görüleceği günde beni, anne-babamı ve bütün müminleri bağışla!",
        "Hz. İbrâhim Halîlullâh'ın Kâbe'yi inşa ettikten sonra nesli ve müminler için yaptığı Kur'ânî duadır."
    ),
    (
        "dua-musa-inşirah",
        "Hz. Mûsâ'nın (a.s.) Şerh-i Sadr ve Kolaylık Duası (Tâhâ 25-28)",
        "peygamber-dualari",
        None,
        204,
        """رَبِّ اشْرَحْ لِي صَدْرِي، وَيَسِّرْ لِي أَمْرِي، وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي، يَفْقَهُوا قَوْلِي""",
        "Rabbim! Göğsüme genişlik ver, işimi bana kolaylaştır! Dilimdeki düğümü çöz ki sözümü hakkıyla anlasınlar!",
        "Hz. Mûsâ'nın (a.s.) Firavun'a tebliğe gitmeden önce Cenâb-ı Hak'tan talep ettiği hidayet ve hitabet duasıdır."
    ),
    (
        "dua-eyyub-sifa",
        "Hz. Eyyûb'un (a.s.) Şifâ ve Sabır Duası (Enbiyâ 83)",
        "peygamber-dualari",
        None,
        205,
        """أَنِّي مَسَّنِيَ الضُّرُّ وَأَنتَ أَرْحَمُ الرَّاحِمِينَ""",
        "Şüphesiz bana bir dert ve hastalık dokundu; Sen ise merhametlilerin en merhametlisisin!",
        "Hz. Eyyûb'un (a.s.) ağır hastalık ve çileler karşısında edeple sadece halini arz ederek şifa bulduğu duadır."
    )
]


def update_database(db_path: Path) -> None:
    print(f"\nUpdating zikir database: {db_path}")
    if not db_path.exists():
        return

    con = sqlite3.connect(db_path)
    cur = con.cursor()

    # Check columns in wird_texts
    cur.execute("PRAGMA table_info(wird_texts)")
    cols = [r[1] for r in cur.fetchall()]
    if "meaning_tr" not in cols:
        cur.execute("ALTER TABLE wird_texts ADD COLUMN meaning_tr TEXT")
        print("Added column meaning_tr to wird_texts")
    if "virtue_tr" not in cols:
        cur.execute("ALTER TABLE wird_texts ADD COLUMN virtue_tr TEXT")
        print("Added column virtue_tr to wird_texts")

    # Insert or update each wird
    inserted = 0
    for w_id, title, collection, day_of_week, ordering, text_ar, meaning_tr, virtue_tr in HISNUL_MUSLIM_WIRDS:
        cur.execute("SELECT id FROM wird_texts WHERE id=?", (w_id,))
        if not cur.fetchone():
            cur.execute(
                "INSERT INTO wird_texts (id, title, collection, day_of_week, ordering, text_ar, meaning_tr, virtue_tr) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (w_id, title, collection, day_of_week, ordering, text_ar, meaning_tr, virtue_tr)
            )
            inserted += 1
        else:
            cur.execute(
                "UPDATE wird_texts SET title=?, collection=?, day_of_week=?, ordering=?, text_ar=?, meaning_tr=?, virtue_tr=? WHERE id=?",
                (title, collection, day_of_week, ordering, text_ar, meaning_tr, virtue_tr, w_id)
            )

    con.commit()
    total = cur.execute("SELECT count(*) FROM wird_texts").fetchone()[0]
    print(f"Total wird_texts: {total} (newly added/updated: {len(HISNUL_MUSLIM_WIRDS)})")
    con.close()


def main() -> None:
    for db_dir in DB_DIRS:
        zikir_db = db_dir / "zikir.db"
        update_database(zikir_db)
    print("Zikir and Hisnu'l-Muslim import finished successfully.")


if __name__ == "__main__":
    main()
