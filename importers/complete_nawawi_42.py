"""Add hadiths 34 through 42 to complete all 42 hadiths of Imam Nawawi's Arbain."""
from __future__ import annotations
import os, sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB_DIRS = [
    ROOT / "data" / "library",
    Path(os.path.expandvars(r"%APPDATA%\kutuphanem\data\library"))
]

FINAL_NINE = [
    (
        34,
        "İyilik ve Kötülüklerin Yazılması ve Niyetin Değeri",
        "كتابة الحسنات والسيئات",
        "Hz. Abdullah b. Abbâs (r.anhümâ)",
        "عَنِ ابْنِ عَبَّاسٍ رَضِيَ اللَّهُ عَنْهُمَا عَنْ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فِيمَا يَرْوِي عَنْ رَبِّهِ تَبَارَكَ وَتَعَالَى قَالَ: «إِنَّ اللَّهَ كَتَبَ الْحَسَنَاتِ وَالسَّيِّئَاتِ ثُمَّ بَيَّنَ ذَلِكَ: فَمَنْ هَمَّ بِحَسَنَةٍ فَلَمْ يَعْمَلْهَا كَتَبَهَا اللَّهُ عِنْدَهُ حَسَنَةً كَامِلَةً، وَإِنْ هَمَّ بِهَا فَعَمِلَهَا كَتَبَهَا اللَّهُ عِنْدَهُ عَشْرَ حَسَنَاتٍ إِلَى سَبْعِمِائَةِ ضِعْفٍ إِلَى أَضْعَافٍ كَثِيرَةٍ، وَإِنْ هَمَّ بِسَيِّئَةٍ فَلَمْ يَعْمَلْهَا كَتَبَهَا اللَّهُ عِنْدَهُ حَسَنَةً كَامِلَةً، وَإِنْ هَمَّ بِهَا فَعَمِلَهَا كَتَبَهَا اللَّهُ سَيِّئَةً وَاحِدَةً». رَوَاهُ الْبُخَارِيُّ وَمُسْلِمٌ فِي صَحِيحَيْهِمَا.",
        "İbn Abbâs'tan rivayetle Resûlullah'ın Rabbinden rivayet ettiği kudsî hadiste buyruldu: 'Şüphesiz Allah iyilikleri ve kötülükleri takdir edip yazdı, sonra bunları şöyle açıkladı: Kim bir iyilik yapmaya niyet eder de yapamazsa, Allah katında onu tam bir iyilik olarak yazar. Eğer niyetlenir ve o iyiliği yaparsa, Allah onu on katından yedi yüz katına ve daha fazlasına kadar mükafatla yazar. Kim de bir kötülüğe niyetlenir fakat (Allah korkusuyla) onu yapmazsa, Allah katında bunu tam bir iyilik sayar. Eğer niyetlenir ve o kötülüğü işlerse, Allah onu sadece tek bir günah olarak yazar.'",
        "Buhârî (6491) ve Müslim (131) ittifakla rivayet etmiştir.",
        "Allah Teâlâ'nın engin lütuf ve keremi, niyetin müstakil sevap kaynağı olması ve kötülükten vazgeçmenin mükâfatı.",
        "bukhari", 6491
    ),
    (
        35,
        "Hata, Unutma ve Zorlamanın (İkrah) Affedilmesi",
        "رفع الخطأ والنسيان وما استكرهوا عليه",
        "Hz. Abdullah b. Abbâs (r.anhümâ)",
        "عَنِ ابْنِ عَبَّاسٍ رَضِيَ اللَّهُ عَنْهُمَا أَنَّ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ قَالَ: «إِنَّ اللَّهَ تَجَاوَزَ لِي عَنْ أُمَّتِي الْخَطَأَ وَالنِّسْيَانَ وَمَا اسْتُكْرِهُوا عَلَيْهِ». حَدِيثٌ حَسَنٌ، رَوَاهُ ابْنُ مَاجَهْ وَالْبَيْهَقِيُّ وَغَيْرُهُمَا.",
        "İbn Abbâs'tan rivayetle: Resûlullah buyurdu: 'Şüphesiz Allah Teâlâ benim hatırıma ümmetimden hata ile, unutarak ve zor altında (baskı ve tehditle) yaptıklarının sorumluluğunu kaldırmıştır.'",
        "İbn Mâce (2045) ve Beyhakî rivayet etmiştir; hadis hasendir.",
        "İslam fıkhının en temel kolaylık kaidelerinden biridir; ceza ve günah kasıtlı iradeye bağlıdır.",
        "ibnmajah", 2045
    ),
    (
        36,
        "Nefsini ve Hevasını Peygamber'in Getirdiğine Tabi Kılmak",
        "اتباع الهوى لما جاء به النبي",
        "Hz. Abdullah b. Amr b. el-Âs (r.anhümâ)",
        "عَنْ أَبِي مُحَمَّدٍ عَبْدِ اللَّهِ بْنِ عَمْرِو بْنِ الْعَاصِ رَضِيَ اللَّهُ عَنْهُمَا قَالَ: قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ: «لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يَكُونَ هَوَاهُ تَبَعًا لِمَا جِئْتُ بِهِ». حَدِيثٌ حَسَنٌ صَحِيحٌ، رُوِّينَاهُ فِي كِتَابِ الحُجَّةِ بِإِسْنَادٍ صَحِيحٍ.",
        "Abdullah b. Amr'dan rivayetle: Resûlullah buyurdu: 'Hiçbiriniz, arzusu ve hevası benim getirdiğim dine tâbi olmadıkça (kâmil manada) iman etmiş olamaz.'",
        "İmam Nevevî Kitâbü'l-Hucce'den sahih senetle nakletmiştir.",
        "Hakiki imanın ölçüsü; heva ve nefis heveslerini Kur'ân ve Sünnet ahkâmına teslim etmektir.",
        "bukhari", 1
    ),
    (
        37,
        "İddia Sahibine Delil, İnkâr Edene Yemin Düşer",
        "البينة على المدعي واليمين على من أنكر",
        "Hz. Abdullah b. Abbâs (r.anhümâ)",
        "عَنِ ابْنِ عَبَّاسٍ رَضِيَ اللَّهُ عَنْهُمَا أَنَّ رَسُولَ اللَّهِ قَالَ: «لَوْ يُعْطَى النَّاسُ بِدَعْوَاهُمْ، لاَدَّعَى رِجَالٌ أَمْوَالَ قَوْمٍ وَدِمَاءَهُمْ، لَكِنِ الْبَيِّنَةُ عَلَى الْمُدَّعِي، وَالْيَمِينُ عَلَى مَنْ أَنْكَرَ». حَدِيثٌ حَسَنٌ، رَوَاهُ الْبَيْهَقِيُّ وَبَعْضُهُ فِي الصَّحِيحَيْنِ.",
        "İbn Abbâs'tan rivayetle: Resûlullah buyurdu: 'Eğer insanlara sadece kuru iddialarına göre hak verilseydi, nice kimseler başkalarının canlarını ve mallarını dava edip almaya kalkışırdı. Lâkin iddia sahibine delil ve şahit getirmek, inkâr eden davalıya ise yemin etmek düşer.'",
        "Beyhakî (es-Sünenü'l-Kübrâ 10/252) rivayet etmiştir; esası Buhârî ve Müslim'dedir.",
        "Yargılama ve muhakeme hukukunun ana direği; masumiyet karinesi ve delil getirme mükellefiyeti.",
        "bukhari", 4552
    ),
    (
        38,
        "Her Mafsal İçin Sadaka ve İnsanlar Arasında Adalet",
        "صدقة المفاصل والإصلاح بين الناس",
        "Hz. Ebû Hüreyre (r.a.)",
        "عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ قَالَ: قَالَ رَسُولُ اللَّهِ: «كُلُّ سُلاَمَى مِنَ النَّاسِ عَلَيْهِ صَدَقَةٌ كُلَّ يَوْمٍ تَطْلُعُ فِيهِ الشَّمْسُ: تَعْدِلُ بَيْنَ الاِثْنَيْنِ صَدَقَةٌ، وَتُعِينُ الرَّجُلَ فِي دَابَّتِهِ فَتَحْمِلُهُ عَلَيْهَا أَوْ تَرْفَعُ لَهُ عَلَيْهَا مَتَاعَهُ صَدَقَةٌ، وَالْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ، وَكُلُّ خَطْوَةٍ تَمْشِيهَا إِلَى الصَّلاَةِ صَدَقَةٌ، وَتُمِيطُ الأَذَى عَنِ الطَّرِيقِ صَدَقَةٌ». رَوَاهُ الْبُخَارِيُّ وَمُسْلِمٌ.",
        "Ebû Hüreyre'den rivayetle: Resûlullah buyurdu: 'Güneşin doğduğu her günde insanların her bir eklemi (kemik mafsalı) için bir sadaka borcu vardır: İki kişi arasında adaletle hükmetmek veya aralarını bulmak sadakadır. Bir kimseye bineğine binerken yardım etmek veya eşyasını yüklemek sadakadır. Güzel ve tatlı söz söylemek sadakadır. Namaza gitmek üzere attığın her adım sadakadır. Yoldan insanlara eziyet veren bir şeyi kaldırıp atmak da sadakadır.'",
        "Buhârî (2989) ve Müslim (1009) ittifakla rivayet etmiştir.",
        "Müslümanın beden sıhhati için şükrü ve sadakanın sadece malî değil her türlü iyilik ve hizmeti kapsayan genişliği.",
        "bukhari", 2989
    ),
    (
        39,
        "Kalbine Danış (Vicdanın Fetvası): İyilik Kalbin Yatıştığı Şeydir",
        "استفت قلبك وإن أفتاك الناس",
        "Hz. Vâbisa b. Ma'bed (r.a.)",
        "عَنْ وَابِصَةَ بْنِ مَعْبَدٍ رَضِيَ اللَّهُ عَنْهُ قَالَ: أَتَيْتُ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فَقَالَ: «جِئْتَ تَسْأَلُ عَنِ الْبِرِّ؟» قُلْتُ: نَعَمْ. قَالَ: «اسْتَفْتِ قَلْبَكَ؛ الْبِرُّ مَا اطْمَأَنَّتْ إِلَيْهِ النَّفْسُ، وَاطْمَأَنَّ إِلَيْهِ الْقَلْبُ، وَالإِثْمُ مَا حَاكَ فِي النَّفْسِ وَتَرَدَّدَ فِي الصَّدْرِ، وَإِنْ أَفْتَاكَ النَّاسُ وَأَفْتَوْكَ». حَدِيثٌ حَسَنٌ، رُوِّينَاهُ فِي مُسْنَدَيِ الإِمَامَيْنِ أَحْمَدَ وَالدَّارِمِيِّ بِإِسْنَادٍ حَسَنٍ.",
        "Vâbisa b. Ma'bed'den rivayetle: Resûlullah'ın huzuruna vardım. Bana 'İyilik ve sevabın ne olduğunu sormaya mı geldin?' buyurdu. 'Evet' dedim. Buyurdu ki: 'Kalbine danış! İyilik, nefsin ve kalbin kendisine mutmain olup huzur bulduğu şeydir. Günah ise, insanlar sana fetva verseler bile, içinde tereddüt uyandıran ve göğsünü tırmalayan şeydir.'",
        "Ahmed b. Hanbel (Müsned 18035) ve Dârimî rivayet etmiştir; hasen hadistir.",
        "Müminin saf fıtratı ve takva dolu vicdanı, helal ile haram arasındaki en hassas manevi mihenk taşıdır.",
        "ahmad", 18035
    ),
    (
        40,
        "Farzları Yapan Cennete Girer mi? (A'râbî Hadisi)",
        "الفرائض مفتاح الجنة",
        "Hz. Câbir b. Abdillâh (r.a.)",
        "عَنْ أَبِي عَبْدِ اللَّهِ جَابِرِ بْنِ عَبْدِ اللَّهِ الأَنْصَارِيِّ رَضِيَ اللَّهُ عَنْهُمَا: أَنَّ رَجُلاً سَأَلَ رَسُولَ اللَّهِ فَقَالَ: أَرَأَيْتَ إِذَا صَلَّيْتُ الْمَكْتُوبَاتِ، وَصُمْتُ رَمَضَانَ، وَأَحْلَلْتُ الْحَلاَلَ، وَحَرَّمْتُ الْحَرَامَ، وَلَمْ أَزِدْ عَلَى ذَلِكَ شَيْئًا، أَأَدْخُلُ الْجَنَّةَ؟ قَالَ: «نَعَمْ». رَوَاهُ مُسْلِمٌ.",
        "Câbir b. Abdillâh'tan rivayetle: Bir adam Resûlullah'a: 'Söyler misiniz, farz namazlarımı kılsam, Ramazan orucumu tutsam, helali helal bilip haramı haram kılsam ve bunlara hiçbir şey eklemesem, cennete girer miyim?' diye sordu. Efendimiz: 'Evet!' buyurdu.",
        "Müslim (15) rivayet etmiştir.",
        "İslam'ın farzlarına riayet edip haramlardan kaçınmanın cennet için kafi olduğu müjdesi ve ibadetlerde itidal.",
        "muslim", 15
    ),
    (
        41,
        "Din Kolaylıktır, Aşırılıktan Kaçının",
        "إن الدين يسر",
        "Hz. Ebû Hüreyre (r.a.)",
        "عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ عَنِ النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ قَالَ: «إِنَّ الدِّينَ يُسْرٌ، وَلَنْ يُشَادَّ الدِّينَ أَحَدٌ إِلاَّ غَلَبَهُ، فَسَدِّدُوا وَقَارِبُوا وَأَبْشِرُوا، وَاسْتَعِينُوا بِالْغَدْوَةِ وَالرَّوْحَةِ وَشَيْءٍ مِنَ الدُّلْجَةِ». رَوَاهُ الْبُخَارِيُّ.",
        "Ebû Hüreyre'den rivayetle Resûlullah buyurdu: 'Şüphesiz bu din kolaylıktır. Hiç kimse dini aşmaya, onda aşırılığa kaçmaya kalkışmasın; din onu mağlup eder. O halde orta yolu tutun, dosdoğru olmaya yaklaşın, müjdelenip sevinin ve sabahın, akşamın ve gecenin bir kısmındaki vakitlerden istifade ederek ibadette sebat edin.'",
        "Buhârî (39) rivayet etmiştir.",
        "İbadet ve taatte aşırılık ve ifrattan sakınma, itidal ve devamlılık esası.",
        "bukhari", 39
    ),
    (
        42,
        "Dilin Zikirle Islak Kalması",
        "لا يزال لسانك رطبا من ذكر الله",
        "Hz. Abdullah b. Büsr (r.a.)",
        "عَنْ عَبْدِ اللَّهِ بْنِ بُسْرٍ رَضِيَ اللَّهُ عَنْهُ أَنَّ رَجُلاً قَالَ: يَا رَسُولَ اللَّهِ، إِنَّ شَرَائِعَ الإِسْلاَمِ قَدْ كَثُرَتْ عَلَيَّ، فَأَخْبِرْنِي بِشَيْءٍ أَتَشَبَّثُ بِهِ. قَالَ: «لاَ يَزَالُ لِسَانُكَ رَطْبًا مِنْ ذِكْرِ اللَّهِ». رَوَاهُ التِّرْمِذِيُّ وَابْنُ مَاجَهْ، وَقَالَ التِّرْمِذِيُّ: حَدِيثٌ حَسَنٌ.",
        "Abdullah b. Büsr'den rivayetle: Bir zat: 'Yâ Resûlallah! İslâm'ın nafile hükümleri bana çok geldi, bana sımsıkı sarılacağım öz bir amel bildir!' dedi. Efendimiz: 'Dilin daima Allah'ın zikriyle ıslak kalsın (zikirden ayrılmasın)!' buyurdu.",
        "Tirmizî (3375) ve İbn Mâce (3793) rivayet etmiştir; hadis hasendir.",
        "Zikrullahın kalbi diri tutan, bütün amellerin feyzini artıran ve kula daima Hakk'ı hatırlatan eşsiz kıymeti.",
        "tirmidhi", 3375
    )
]

def main() -> None:
    for db_dir in DB_DIRS:
        hadis_path = db_dir / "hadis.db"
        if not hadis_path.exists():
            continue
        con = sqlite3.connect(hadis_path)
        cur = con.cursor()
        for item in FINAL_NINE:
            cur.execute(
                """INSERT OR REPLACE INTO nawawi_forty
                   (hadith_no, title_tr, title_ar, narrator, text_ar, text_tr, takhrij, benefits_tr, book_ref_id, book_ref_num)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                item
            )
        con.commit()
        total = cur.execute("SELECT count(*) FROM nawawi_forty").fetchone()[0]
        print(f"Total nawawi_forty in {hadis_path}: {total}")
        con.close()

if __name__ == "__main__":
    main()
