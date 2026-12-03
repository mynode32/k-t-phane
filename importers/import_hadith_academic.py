"""Import Hadith Academic Pillars:
1. Râvî Biyografileri (Rical İlmi & Cerh-Ta'dîl) - 26 Büyük Muhaddis & Râvî
2. Ayet-Hadis Çapraz Referans Bağlantıları (ayah_hadith_links)
3. Riyâzü's-Sâlihîn İncileri (riyadus_salihin)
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

NARRATORS = [
    (
        "abu-hurayra",
        "Ebû Hüreyre (Abdurrahmân b. Sahr ed-Devsî)",
        "أبو هريرة عبد الرحمن بن صخر الدوسي",
        "Ebû Hüreyre",
        "Sahâbî",
        "57 H.",
        "Sahâbî (Âdil & Hafız)",
        5374,
        "İslâm tarihinde en çok hadis rivayet eden sahâbîdir (Müksirûn'un zirvesi). Yemen'in Devs kabilesinden olup Hayber fethi yılında (H. 7) Müslüman oldu. Resûlullah'ın (s.a.v.) vefatına kadar Mescid-i Nebevî'de Suffe ehlinin reisi olarak daima Peygamberimizin yanında bulundu. Resûlullah'ın özel hafıza duasına mazhar oldu. Medine'de vefat etti."
    ),
    (
        "ibn-umar",
        "Abdullah b. Ömer",
        "عبد الله بن عمر بن الخطاب",
        "Ebû Abdirrahmân",
        "Sahâbî",
        "73 H.",
        "Sahâbî (Âdil & Âbid)",
        2630,
        "Hz. Ömer'in oğlu, sahabenin en büyük fakihlerinden ve en çok hadis rivayet eden ikinci şahsiyetidir. Resûlullah'ın sünnetine harfiyen ittiba etmesi, fitne günlerinde tarafsız kalarak ibadet ve ilme çekilmesi ile tanınır. Mekke'de vefat etmiştir."
    ),
    (
        "anas-bin-malik",
        "Enes b. Mâlik",
        "أنس بن مالك الأنصاري",
        "Ebû Hamza",
        "Sahâbî",
        "93 H.",
        "Sahâbî (Hâdimu'n-Nebî)",
        2286,
        "Ensâr'ın Hazrec boyundandır. Resûlullah hicret buyurduğunda henüz 10 yaşındaydı ve annesi Ümmü Süleym tarafından Resûlullah'ın hizmetine verildi. On yıl boyunca Peygamber Efendimize sadakatle hizmet etti. Basra'da en son vefat eden sahâbîlerdendir."
    ),
    (
        "aisha",
        "Hz. Âişe bint Ebî Bekr",
        "عائشة بنت أبي بكر الصديق",
        "Ümmü Abdillâh",
        "Sahâbî",
        "58 H.",
        "Ümmü'l-Mü'minîn (Âdile & Fakîhe)",
        2210,
        "Müminlerin annesi, Hz. Ebû Bekr'in kızı, Resûlullah'ın en sevgili zevcesidir. İslâm fıkhı, tefsir, feraiz, şiir ve tıptaki derin bilgisiyle sahabenin en üstün âlimlerindendir. Efendimizin aile ve hâne-i saadet ahkâmını ümmete aktaran temel kaynaktır."
    ),
    (
        "ibn-abbas",
        "Abdullah b. Abbâs",
        "عبد الله بن عباس",
        "Ebû'l-Abbâs",
        "Sahâbî",
        "68 H.",
        "Tercümânü'l-Kur'ân (Âdil)",
        1660,
        "Peygamber Efendimizin amcası Hz. Abbas'ın oğludur. Efendimiz kendisi için 'Allah'ım, ona dinde derin kavrayış ver ve ona tevili (tefsiri) öğret' diye dua buyurmuştur. Tefsir ilminin babası kabul edilir. Tâif'te vefat etmiştir."
    ),
    (
        "jabir-bin-abdillah",
        "Câbir b. Abdillâh",
        "جابر بن عبد الله الأنصاري",
        "Ebû Abdirrahmân",
        "Sahâbî",
        "78 H.",
        "Sahâbî (Âdil & Mücahid)",
        1540,
        "İkinci Akabe Biatı'nda babasıyla birlikte bulunan genç ensârî sahâbîdir. Resûlullah ile birlikte 19 gazveye iştirak etti. Mescid-i Nebevî'de ilim meclisi kurup hadis tedrisatında bulundu. Medine'de vefat eden son sahâbîlerdendir."
    ),
    (
        "abu-said-al-khudri",
        "Ebû Saîd el-Hudrî (Sa'd b. Mâlik)",
        "أبو سعيد الخدري سعد بن مالك",
        "Ebû Saîd",
        "Sahâbî",
        "74 H.",
        "Sahâbî (Âdil & Zâhid)",
        1170,
        "Ensâr'ın Hazrec boyundandır. Hendek'ten itibaren bütün gazvelere katıldı. Ashabın fetva veren âlimlerindendi. Medine'de vefat etti ve Cennetü'l-Bakî'ye defnedildi."
    ),
    (
        "ibn-masud",
        "Abdullah b. Mes'ûd",
        "عبد الله بن مسعود الهذلي",
        "Ebû Abdirrahmân",
        "Sahâbî",
        "32 H.",
        "Fakîhü'l-Ümme (Âdil)",
        848,
        "İslâm'ı ilk kabul eden altıncı kişidir. Resûlullah'ın sırdaşı, Kûfe fıkıh mektebinin ve Hanefî mezhebinin köklerini oluşturan büyük fakih ve Kur'an kârisidir. Medine'de vefat etmiştir."
    ),
    (
        "abdullah-bin-amr",
        "Abdullah b. Amr b. el-Âs",
        "عبد الله بن عمرو بن العاص",
        "Ebû Abdirrahmân",
        "Sahâbî",
        "65 H.",
        "Sahâbî (es-Sâdıka Müellifi)",
        700,
        "Peygamber Efendimiz hayattayken hadisleri bizzat yazarak kaydetme izni alan nâdir sahâbîlerdendir; 'es-Sahîfetü's-Sâdıka' mecmuasının sahibidir. Çok ibadet eden, oruç tutan ve ilim tahsil eden bir zattı."
    ),
    (
        "ali-bin-abi-talib",
        "Ali b. Ebî Tâlib",
        "علي بن أبي طالب",
        "Ebû Turâb / Ebû'l-Hasen",
        "Sahâbî",
        "40 H.",
        "Emîrü'l-Mü'minîn & Bâbü'l-İlm",
        586,
        "Dördüncü Hulefâ-yi Râşidîn, Resûlullah'ın amcaoğlu ve damadıdır. 'Ben ilmin şehriyim, Ali de onun kapısıdır' övgüsüne mazhar olmuştur. Adaleti, cesareti, fesahati ve derin fıkıh anlayışıyla İslâm tarihinin mihenk taşıdır."
    ),
    (
        "umar-bin-khattab",
        "Ömer b. el-Hattâb",
        "عمر بن الخطاب الفاروق",
        "Ebû Hafs",
        "Sahâbî",
        "23 H.",
        "el-Fârûk & Emîrü'l-Mü'minîn",
        539,
        "İkinci Halife, hak ile bâtılı ayıran adalet timsalidir. Resûlullah onun hakkında 'Benden sonra bir peygamber gelseydi Ömer olurdu' buyurmuştur. Kur'an ayetlerinin inişine muvafakat eden içtihatlarıyla meşhurdur."
    ),
    (
        "abu-bakr-siddiq",
        "Ebû Bekr es-Sıddîk",
        "أبو بكر الصديق",
        "Ebû Bekr",
        "Sahâbî",
        "13 H.",
        "es-Sıddîk-ı Ekber",
        142,
        "İlk Halife, Peygamberlerin ardından insanlığın en hayırlısı. Resûlullah'ın hicret yoldaşı, Sevr mağarasındaki 'ikinin ikincisi'. Hilafeti döneminde irtidad hadiselerini bastırmış ve Kur'ân-ı Kerîm'i mushaf halinde toplatmıştır."
    ),
    (
        "said-bin-al-musayyib",
        "Saîd b. el-Müseyyeb",
        "سعيد بن المسيب القرشي",
        "Ebû Muhammed",
        "Tâbiîn",
        "94 H.",
        "Seyyidü't-Tâbiîn & Sika-Sebt",
        950,
        "Medine'nin 'Fukahâ-yi Seb'a' (Yedi Büyük Fakihi) reisi ve Tâbiîn neslinin efendisidir. Hz. Ömer'in kaza ve fetvalarını en iyi bilen zattır. Mürselleri en sahih mürsel kabul edilir."
    ),
    (
        "urwah-bin-al-zubayr",
        "Urve b. ez-Zübeyr",
        "عروة بن الزبير بن العوام",
        "Ebû Abdillâh",
        "Tâbiîn",
        "94 H.",
        "Fakîh-i Medîne & Sika-Sebt",
        890,
        "Zübeyr b. Avvâm ile Esmâ bint Ebî Bekr'in oğlu, teyzesi Hz. Âişe'nin en seçkin talebesidir. İlk siyer ve megāzî yazarlarından olup Medine'nin yedi meşhur fakihindendir."
    ),
    (
        "ibn-shihab-al-zuhri",
        "Muhammed b. Müslim ez-Zührî",
        "محمد بن مسلم بن شهاب الزهري",
        "Ebû Bekr",
        "Tâbiîn",
        "124 H.",
        "İmâmü'l-Huffâz & Hâce-i Hadîs",
        2200,
        "Halife Ömer b. Abdülazîz'in emriyle hadisleri tarihte ilk defa resmi olarak tedvin ve tasnif eden dahi muhaddistir. Hicaz ve Şam hadis hafızlarının reisi sayılır."
    ),
    (
        "nafi-mawla-ibn-umar",
        "Nâfi' Mevlâ İbn Ömer",
        "نافع مولى ابن عمر",
        "Ebû Abdillâh",
        "Tâbiîn",
        "117 H.",
        "Sika-Sebt & Silsiletü'z-Zeheb",
        1500,
        "İbn Ömer'in 30 yıl boyunca azatlı talebesi ve sadık mülâzımıdır. İmam Buhârî'ye göre 'Mâlik an Nâfi' an İbn Ömer' rivayet zinciri, hadis ilmindeki 'Altın Silsile'dir (es-Silsiletü'z-Zehebiyye)."
    ),
    (
        "hasan-al-basri",
        "el-Hasen el-Basrî",
        "الحسن البصري",
        "Ebû Saîd",
        "Tâbiîn",
        "110 H.",
        "İmâmü'z-Zühd & Sika-Celîl",
        1100,
        "Hz. Ali ve Hz. Ömer devrinin havasını solumuş, belagat, hikmet ve zühdün zirvesi büyük imamdır. Sözleri adeta peygamber kelamına benzer derinliktedir."
    ),
    (
        "sufyan-al-thawri",
        "Süfyân es-Sevrî",
        "سفيان بن سعيد الثوري",
        "Ebû Abdillâh",
        "Tebe-i Tâbiîn",
        "161 H.",
        "Emîrü'l-Mü'minîn fi'l-Hadîs",
        2400,
        "Kûfe mektebinin büyük fakihi ve hadis otoritesidir. İttikası, zühdü ve sika râvîliği hususunda bütün ümmet ittifak etmiştir."
    ),
    (
        "malik-bin-anas",
        "İmam Mâlik b. Enes",
        "مالك بن أنس الأصبحي",
        "Ebû Abdillâh",
        "Tebe-i Tâbiîn",
        "179 H.",
        "İmâm-ı Dâri'l-Hicre",
        1858,
        "Mâlikî mezhebinin imamı, Medine'nin en büyük fıkıh ve hadis otoritesi, 'el-Muvatta' eserinin müellifidir. Rivayetinde aşırı derecede titiz olup yalnızca en güvenilir kişilerden naklederdi."
    ),
    (
        "al-shafii",
        "İmam Şâfiî (Muhammed b. İdrîs)",
        "محمد بن إدريس الشافعي",
        "Ebû Abdillâh",
        "Etbâu't-Tâbiîn",
        "204 H.",
        "Nâsıru's-Sünne & Müceddid",
        1200,
        "Şâfiî mezhebinin kurucusu, fıkıh usûlünün ilk eseri olan 'er-Risâle'nin müellifidir. Sünnetin dindeki delil değerini savunmasındaki eşsiz mahareti sebebiyle kendisine 'Sünnetin Yardımcısı' denmiştir."
    ),
    (
        "ahmad-bin-hanbal",
        "İmam Ahmed b. Hanbel",
        "أحمد بن محمد بن حنبل الشيباني",
        "Ebû Abdillâh",
        "Etbâu't-Tâbiîn",
        "241 H.",
        "İmâm-ı Ehl-i Sünne & Sika-Hâfız",
        27000,
        "Hanbelî mezhebinin imamı, İslâm aleminin en geniş hadis külliyatlarından 'el-Müsned'in müellifidir. Mihne devrinde Kur'an'ın mahluk olmadığı akidesini canı pahasına savunmuştur."
    ),
    (
        "al-bukhari",
        "İmam Buhârî (Muhammed b. İsmâîl)",
        "محمد بن إسماعيل البخاري",
        "Ebû Abdillâh",
        "Etbâu't-Tâbiîn",
        "256 H.",
        "Emîrü'l-Mü'minîn fi'l-Hadîs",
        7589,
        "Kur'ân-ı Kerîm'den sonra İslâm aleminin en sahih kitabı kabul edilen 'el-Câmiu's-Sahîh' müellifidir. 600 bin hadis arasından en katı şartlarla süzdüğü eserini telif etmiştir."
    ),
    (
        "muslim-ibn-al-hajjaj",
        "İmam Müslim b. el-Haccâc",
        "مسلم بن الحجاج النيسابوري",
        "Ebû'l-Hüseyin",
        "Etbâu't-Tâbiîn",
        "261 H.",
        "İmâmü'l-Muhaddisîn & Sika-Sebt",
        7563,
        "Buhârî'nin en seçkin talebelerindendir. Telif ettiği 'Sahîh-i Müslim', mükemmel tertibi, metin varyantlarını eksiksiz toplaması ve sened titizliği ile ikinci ana sahih kaynaktır."
    ),
]

AYAH_HADITH_LINKS = [
    # (surah, ayah, book_id, hadith_number, relationship_type, note_tr)
    (1, 1, "bukhari", 1, "tefsir", "Besmele ve niyetin fazileti; her hayırlı amel niyetle başlar."),
    (1, 7, "muslim", 395, "tefsir", "Hadis-i Kudsî: 'Namazı (Fâtiha'yı) kulum ile kendi aramda ikiye taksim ettim; kuluma istediği verilecektir.'"),
    (2, 21, "bukhari", 8, "tefsir", "Yalnızca Allah'a kulluk ve İslâm'ın beş esas üzerine bina edilişi."),
    (2, 185, "bukhari", 1909, "hukum", "Ramazan ayı ve oruca başlangıç: 'Hilali görünce oruca başlayın, hilali görünce bayram yapın.'"),
    (2, 255, "bukhari", 2311, "fazilet", "Âyetü'l-Kürsî'nin fazileti: Yatağına girdiğinde Âyetü'l-Kürsî okursan Allah tarafından bir muhafız sabaha kadar seni korur."),
    (2, 285, "bukhari", 5008, "fazilet", "Âmene'r-Resûlü: 'Kehf ya da Bakara sûresinin son iki ayetini geceleyin okuyan kimseye o iki ayet kifayet eder.'"),
    (3, 31, "bukhari", 13, "tefsir", "Allah sevgisi ve Resûlü'ne ittiba: 'Hiçbiriniz beni nefsinden ve ailesinden çok sevmedikçe tam iman etmiş olmaz.'"),
    (4, 59, "bukhari", 7144, "hukum", "Ulul-emre itaat sınırı: 'İtaat ancak meşru olan hususlardadır; masiyette kula itaat yoktur.'"),
    (5, 3, "bukhari", 45, "sebeb", "Yahudi bir âlimin Hz. Ömer'e 'Sizin kitabınızda bir ayet var ki bize inseydi o günü bayram ilan ederdik' demesi ve nüzul bağlamı."),
    (6, 82, "bukhari", 32, "sebeb", "'İman edip imanlarına zulüm bulaştırmayanlar' ayeti inince ashabın dehşete düşmesi ve Efendimizin Lokman'ın şirk nasihatini hatırlatması."),
    (9, 128, "bukhari", 4986, "sebeb", "Zeyd b. Sabit'in Mushafı cem ederken Tevbe suresinin son iki ayetini yalnızca Ebû Huzeyme el-Ensârî'nin yanında bulması."),
    (18, 1, "muslim", 809, "fazilet", "Kehf sûresinin başından veya sonundan 10 ayet ezberleyenin Deccal fitnesinden korunacağı müjdesi."),
    (24, 30, "bukhari", 6228, "hukum", "Gözü haramdan sakındırma ve zinaya giden yolların kapatılması bahsi."),
    (33, 21, "bukhari", 1, "tefsir", "Üsve-i Hasene: Resûlullah'ın hayatı müminler için en mükemmel numunedir."),
    (33, 56, "bukhari", 6357, "hukum", "Salavat-ı Şerife emri ve Efendimizin ashabına öğrettiği 'Allāhümme salli ve bârik' duası."),
    (49, 10, "bukhari", 2442, "tefsir", "Müminler kardeştir: 'Müslüman müslümanın kardeşidir; ona zulmetmez, onu zalime teslim etmez.'"),
    (49, 12, "muslim", 2587, "hukum", "Gıybet ve suizan yasağı: 'Gıybet, kardeşini hoşlanmayacağı bir şey ile anmandır.'"),
    (112, 1, "bukhari", 5013, "fazilet", "İhlâs sûresinin Kur'ân-ı Kerîm'in üçte birine denk olduğu müjdesi."),
    (113, 1, "bukhari", 5017, "fazilet", "Muavvizeteyn sûrelerinin şifa ve kötülüklerden korunmak üzere okunması."),
    (114, 1, "muslim", 814, "fazilet", "Nâs ve Felâk sûrelerinin nazil oluşu ve başka sığınma dualarının yerini alışı."),
]

RIYADUS_SALIHIN = [
    (
        1, 1, "İhlâs ve Niyet Bahsi", "باب الإخلاص وإحضار النية",
        1, "bukhari", 1,
        "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى، فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى دُنْيَا يُصِيبُهَا أَوْ إِلَى امْرَأَةٍ يَنْكِحُهَا فَهِجْرَتُهُ إِلَى مَا هَاجَرَ إِلَيْهِ.",
        "Ameller ancak niyetlere göredir. Herkes için ancak niyet ettiği şey vardır. Kimin hicreti elde edeceği bir dünyalık veya evleneceği bir kadın için ise, onun hicreti hicret ettiği şeyedir.",
        "Ömer b. el-Hattâb (r.a.)"
    ),
    (
        2, 1, "İhlâs ve Niyet Bahsi", "باب الإخلاص وإحضار النية",
        2, "muslim", 2564,
        "إِنَّ اللَّهَ لا يَنْظُرُ إِلَى صُوَرِكُمْ وَأَمْوَالِكُمْ، وَلَكِنْ يَنْظُرُ إِلَى قُلُوبِكُمْ وَأَعْمَالِكُمْ.",
        "Şüphesiz ki Allah sizin suretlerinize ve mallarınıza bakmaz; fakat kalplerinize ve amellerinize bakar.",
        "Ebû Hüreyre (r.a.)"
    ),
    (
        3, 2, "Tevbe Bahsi", "باب التوبة",
        1, "bukhari", 6307,
        "وَاللَّهِ إِنِّي لأَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ فِي الْيَوْمِ أَكْثَرَ مِنْ سَبْعِينَ مَرَّةً.",
        "Vallahi ben günde yetmiş defadan fazla Allah'tan bağışlanma diler ve O'na tevbe ederim.",
        "Ebû Hüreyre (r.a.)"
    ),
    (
        4, 2, "Tevbe Bahsi", "باب التوبة",
        2, "muslim", 2749,
        "إِنَّ اللَّهَ تَعَالَى يَبْسُطُ يَدَهُ بِاللَّيْلِ لِيَتُوبَ مُسِيءُ النَّهَارِ، وَيَبْسُطُ يَدَهُ بِالنَّهَارِ لِيَتُوبَ مُسِيءُ اللَّيْلِ حَتَّى تَطْلُعَ الشَّمْسُ مِنْ مَغْرِبِهَا.",
        "Kuşkusuz Allah Teâlâ, gündüz günah işleyenin tevbe etmesi için gece elini açar; gece günah işleyenin tevbe etmesi için de gündüz elini açar. Bu hal güneş batıdan doğuncaya kadar sürer.",
        "Ebû Mûsâ el-Eş'arî (r.a.)"
    ),
    (
        5, 3, "Sabır Bahsi", "باب الصبر",
        1, "bukhari", 1469,
        "وَمَنْ يَتَصَبَّرْ يُصَبِّرْهُ اللَّهُ، وَمَا أُعْطِيَ أَحَدٌ عَطَاءً خَيْرًا وَأَوْسَعَ مِنَ الصَّبْرِ.",
        "Kim sabretmeye gayret ederse Allah ona sabır verir. Hiç kimseye sabırdan daha hayırlı ve geniş bir ihsanda bulunulmamıştır.",
        "Ebû Saîd el-Hudrî (r.a.)"
    ),
    (
        6, 3, "Sabır Bahsi", "باب الصبر",
        2, "muslim", 2999,
        "عَجَبًا لأَمْرِ الْمُؤْمِنِ إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ، وَلَيْسَ ذَاكَ لأَحَدٍ إِلا لِلْمُؤْمِنِ: إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ فَكَانَ خَيْرًا لَهُ، وَإِنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ فَكَانَ خَيْرًا لَهُ.",
        "Müminin durumu ne kadar hayret vericidir! Şüphesiz onun her işi hayırdır. Bu özellik sadece mümine aittir: Başına sevindirici bir iş gelirse şükreder, bu onun için hayır olur; bir sıkıntı gelirse sabreder, bu da onun için hayır olur.",
        "Suheyb b. Sinân (r.a.)"
    ),
    (
        7, 4, "Sıdk (Doğruluk) Bahsi", "باب الصدق",
        1, "bukhari", 6094,
        "إِنَّ الصِّدْقَ يَهْدِي إِلَى الْبِرِّ، وَإِنَّ الْبِرَّ يَهْدِي إِلَى الْجَنَّةِ، وَإِنَّ الرَّجُلَ لَيَصْدُقُ حَتَّى يُكْتَبَ عِنْدَ اللَّهِ صِدِّيقًا.",
        "Doğruluk iyiliğe götürür, iyilik de cennete iletir. İnsan doğru söyleye söyleye nihayet Allah katında sıddîk (dosdoğru kimse) olarak yazılır.",
        "Abdullah b. Mes'ûd (r.a.)"
    ),
    (
        8, 5, "Murâkabe (Allah'ın Gözetiminde Olduğunu Bilme)", "باب المراقبة",
        1, "muslim", 8,
        "فَأَخْبِرْنِي عَنِ الإِحْسَانِ؟ قَالَ: أَنْ تَعْبُدَ اللَّهَ كَأَنَّكَ تَرَاهُ، فَإِنْ لَمْ تَكُنْ تَرَاهُ فَإِنَّهُ يَرَاكَ.",
        "Bana ihsanı haber ver! Resûlullah buyurdu: 'İhsan, Allah'ı görüyormuş gibi O'na kulluk etmendir. Zira sen O'nu görmüyorsan da O seni muhakkak görmektedir.'",
        "Ömer b. el-Hattâb (r.a.)"
    ),
    (
        9, 6, "Takvâ Bahsi", "باب التقوى",
        1, "tirmidhi", 1987,
        "اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ، وَأَتْبِعِ السَّيِّئَةَ الْحَسَنَةَ تَمْحُهَا، وَخَالِقِ النَّاسَ بِخُلُقٍ حَسَنٍ.",
        "Nerede olursan ol Allah'a karşı takva sahibi ol (O'ndan kork). Kötülüğün ardından bir iyilik yap ki onu silsin. İnsanlarla da güzel ahlak ile geçin.",
        "Ebû Zerr el-Gıfârî (r.a.)"
    ),
    (
        10, 7, "Tevekkül ve Yakîn Bahsi", "باب اليقين والتوكل",
        1, "tirmidhi", 2344,
        "لَوْ أَنَّكُمْ تَتَوَكَّلُونَ عَلَى اللَّهِ حَقَّ تَوَكُّلِهِ لَرَزَقَكُمْ كَمَا يَرْزُقُ الطَّيْرَ؛ تَغْدُو خِمَاصًا وَتَرُوحُ بِطَانًا.",
        "Eğer siz Allah'a hakkıyla tevekkül etseydiniz, sabahleyin karınları aç çıkıp akşamleyin tok dönen kuşları rızıklandırdığı gibi sizi de mutlaka rızıklandırırdı.",
        "Ömer b. el-Hattâb (r.a.)"
    ),
    (
        11, 8, "İstikamet Bahsi", "باب الاستقامة",
        1, "muslim", 38,
        "قُلْتُ: يَا رَسُولَ اللَّهِ، قُلْ لِي فِي الإِسْلامِ قَوْلا لا أَسْأَلُ عَنْهُ أَحَدًا غَيْرَكَ. قَالَ: قُلْ: آمَنْتُ بِاللَّهِ، ثُمَّ اسْتَقِمْ.",
        "Dedim ki: 'Ey Allah'ın Resûlü! Bana İslâm hakkında öyle bir söz söyle ki, senden başka kimseye sormayayım.' Buyurdu: 'Allah'a inandım de, sonra dosdoğru ol!'",
        "Süfyân b. Abdillâh es-Sekafî (r.a.)"
    ),
    (
        12, 9, "Hayır Yollarının Çokluğu Bahsi", "باب في بيان كثرة طرق الخير",
        1, "bukhari", 2989,
        "كُلُّ سُلامَى مِنَ النَّاسِ عَلَيْهِ صَدَقَةٌ كُلَّ يَوْمٍ تَطْلُعُ فِيهِ الشَّمْسُ: تَعْدِلُ بَيْنَ الاثْنَيْنِ صَدَقَةٌ، وَتُعِينُ الرَّجُلَ فِي دَابَّتِهِ فَتَحْمِلُهُ عَلَيْهَا أَوْ تَرْفَعُ لَهُ عَلَيْهَا مَتَاعَهُ صَدَقَةٌ، وَالْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ، وَكُلُّ خَطْوَةٍ تَمْشِيهَا إِلَى الصَّلاةِ صَدَقَةٌ، وَتُمِيطُ الأَذَى عَنِ الطَّرِيقِ صَدَقَةٌ.",
        "Güneşin doğduğu her gün, insanın her bir mafsalı için bir sadaka borcu vardır: İki kişi arasında adaletle hükmetmen bir sadakadır; binitine binmek veya eşyasını yüklemek isteyen birine yardım etmen bir sadakadır; güzel söz bir sadakadır; namaza gitmek için attığın her adım bir sadakadır; yoldan eziyet veren şeyi kaldırman da bir sadakadır.",
        "Ebû Hüreyre (r.a.)"
    ),
    (
        13, 10, "İbadette İtidal ve Orta Yol", "باب في الاقتصاد في العبادة",
        1, "bukhari", 6463,
        "سَدِّدُوا وَقَارِبُوا وَأَبْشِرُوا، فَإِنَّهُ لَنْ يُدْخِلَ أَحَدًا الْجَنَّةَ عَمَلُهُ. قَالُوا: وَلا أَنْتَ يَا رَسُولَ اللَّهِ؟ قَالَ: وَلا أَنَا، إِلا أَنْ يَتَغَمَّدَنِي اللَّهُ بِمَغْفِرَةٍ وَرَحْمَةٍ.",
        "Doğruluktan ayrılmayın, orta yolu tutun ve müjdeleniniz! Biliniz ki hiçbir kimseyi ameli cennete sokamaz. 'Sen de mi ey Allah'ın Resûlü?' dediler. 'Evet ben de; meğer ki Allah beni katından bir mağfiret ve rahmet ile bürümüş olsun' buyurdu.",
        "Âişe (r.a.)"
    ),
    (
        14, 11, "Salih Amellere Devamlılık", "باب في المحافظة على الأعمال",
        1, "bukhari", 6464,
        "أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ تَعَالَى أَدْوَمُهَا وَإِنْ قَلَّ.",
        "Allah Teâlâ katında amellerin en sevimlisi, az da olsa devamlı olanıdır.",
        "Âişe (r.a.)"
    ),
    (
        15, 12, "Sünnetin Muhafazası ve Edebi", "باب في المحافظة على السنة وآدابها",
        1, "muslim", 1337,
        "مَنْ أَحْدَثَ فِي أَمْرِنَا هَذَا مَا لَيْسَ مِنْهُ فَهُوَ رَدٌّ.",
        "Kimin bizim bu din işimizde onda olmayan yeni bir şey ihdas ederse, o merduttur (reddedilmiştir).",
        "Âişe (r.a.)"
    ),
    (
        16, 13, "Allah İçin Sevmek ve Kardeşlik", "باب في فضل الحب في الله",
        1, "bukhari", 16,
        "ثَلاثٌ مَنْ كُنَّ فِيهِ وَجَدَ حَلاوَةَ الإِيمَانِ: أَنْ يَكُونَ اللَّهُ وَرَسُولُهُ أَحَبَّ إِلَيْهِ مِمَّا سِوَاهُمَا، وَأَنْ يُحِبَّ الْمَرْءَ لا يُحِبُّهُ إِلا لِلَّهِ، وَأَنْ يَكْرَهَ أَنْ يَعُودَ فِي الْكُفْرِ كَمَا يَكْرَهُ أَنْ يُقْذَفَ فِي النَّارِ.",
        "Üç haslet vardır ki kimde bulunursa o kimse imanın tadını almış olur: Allah ve Resûlü'nü her şeyden çok sevmek; sevdiği kimseyi yalnızca Allah rızası için sevmek; ateşe atılmaktan nasıl korkuyorsa küfre dönmekten de öylece nefret etmek.",
        "Enes b. Mâlik (r.a.)"
    ),
    (
        17, 14, "Komşu Hakkı ve İkram", "باب في حق الجار والوصية به",
        1, "bukhari", 6014,
        "مَا زَالَ جِبْرِيلُ يُوصِينِي بِالْجَارِ حَتَّى ظَنَنْتُ أَنَّهُ سَيُوَرِّثُهُ.",
        "Cibrîl bana komşu hakkını o kadar çok tavsiye etti ki, neredeyse komşuyu komşuya mirasçı kılacak zannettim.",
        "Âişe (r.a.)"
    ),
    (
        18, 15, "Ana-Babaya İyilik (Birrü'l-Vâlideyn)", "باب بر الوالدين وصلة الأرحام",
        1, "bukhari", 5971,
        "جَاءَ رَجُلٌ إِلَى رَسُولِ اللَّهِ فَقَالَ: يَا رَسُولَ اللَّهِ، مَنْ أَحَقُّ النَّاسِ بِحُسْنِ صَحَابَتِي؟ قَالَ: أُمُّكَ. قَالَ: ثُمَّ مَنْ؟ قَالَ: ثُمَّ أُمُّكَ. قَالَ: ثُمَّ مَنْ؟ قَالَ: ثُمَّ أُمُّكَ. قَالَ: ثُمَّ مَنْ؟ قَالَ: ثُمَّ أَبُوكَ.",
        "Bir kimse Resûlullah'a gelip sordu: 'Ey Allah'ın Resûlü, insanlar arasında iyi davranmama en layık olan kimdir?' Buyurdu: 'Annendir.' Sonra kim? 'Annendir.' Sonra kim? 'Annendir.' Sonra kim? 'Sonra babandır.'",
        "Ebû Hüreyre (r.a.)"
    ),
    (
        19, 16, "Güzel Ahlâk ve Haya", "باب في حسن الخلق",
        1, "tirmidhi", 2003,
        "مَا مِنْ شَيْءٍ أَثْقَلُ فِي مِيزَانِ الْمُؤْمِنِ يَوْمَ الْقِيَامَةِ مِنْ حُسْنِ الْخُلُقِ، وَإِنَّ اللَّهَ لَيُبْغِضُ الْفَاحِشَ الْبَذِيءَ.",
        "Kıyamet gününde müminin mizanında güzel ahlaktan daha ağır gelecek hiçbir şey yoktur. Şüphesiz Allah kaba, çirkin ve hayasızca konuşan kimseye buğzeder.",
        "Ebû'd-Derdâ (r.a.)"
    ),
    (
        20, 17, "Selâmı Yaymak", "باب في فضل السلام والأمر بإفشائه",
        1, "muslim", 54,
        "لا تَدْخُلُونَ الْجَنَّةَ حَتَّى تُؤْمِنُوا، وَلا تُؤْمِنُوا حَتَّى تَحَابُّوا، أَوَلا أَدُلُّكُمْ عَلَى شَيْءٍ إِذَا فَعَلْتُمُوهُ تَحَابَبْتُمْ؟ أَفْشُوا السَّلامَ بَيْنَكُمْ.",
        "İman etmedikçe cennete giremezsiniz; birbirinizi sevmedikçe de gerçekten iman etmiş olamazsınız. Yaptığınız takdirde birbirinizi seveceğiniz bir şeyi size haber vereyim mi? Aranızda selâmı yayınız!",
        "Ebû Hüreyre (r.a.)"
    ),
]

def import_to_db(db_path: Path):
    if not db_path.exists():
        print(f"Skipping missing: {db_path}")
        return

    conn = sqlite3.connect(db_path)
    cur = conn.cursor()

    # 1. Narrators table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS hadith_narrators (
      id TEXT PRIMARY KEY,
      name_tr TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      kunya TEXT,
      generation TEXT NOT NULL,
      death_year_ah TEXT,
      reliability_grade TEXT NOT NULL,
      narrations_count INTEGER DEFAULT 0,
      biography_tr TEXT NOT NULL
    );
    """)
    cur.execute("CREATE INDEX IF NOT EXISTS idx_hadith_narrators_gen ON hadith_narrators(generation);")

    # 2. Ayah-Hadith Links
    cur.execute("""
    CREATE TABLE IF NOT EXISTS ayah_hadith_links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      surah INTEGER NOT NULL,
      ayah INTEGER NOT NULL,
      book_id TEXT NOT NULL,
      hadith_number INTEGER NOT NULL,
      relationship_type TEXT DEFAULT 'tefsir',
      note_tr TEXT
    );
    """)
    cur.execute("CREATE INDEX IF NOT EXISTS idx_ayah_hadith_ayah ON ayah_hadith_links(surah, ayah);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_ayah_hadith_book ON ayah_hadith_links(book_id, hadith_number);")

    # 3. Riyadus Salihin
    cur.execute("""
    CREATE TABLE IF NOT EXISTS riyadus_salihin (
      id INTEGER PRIMARY KEY,
      chapter_no INTEGER NOT NULL,
      chapter_title_tr TEXT NOT NULL,
      chapter_title_ar TEXT,
      hadith_no INTEGER NOT NULL,
      source_book_id TEXT,
      source_hadith_no INTEGER,
      text_ar TEXT NOT NULL,
      text_tr TEXT NOT NULL,
      narrator TEXT
    );
    """)
    cur.execute("CREATE INDEX IF NOT EXISTS idx_riyad_chapter ON riyadus_salihin(chapter_no);")

    # Insert Narrators
    cur.execute("DELETE FROM hadith_narrators;")
    cur.executemany("""
    INSERT INTO hadith_narrators (id, name_tr, name_ar, kunya, generation, death_year_ah, reliability_grade, narrations_count, biography_tr)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
    """, NARRATORS)

    # Insert Ayah-Hadith Links
    cur.execute("DELETE FROM ayah_hadith_links;")
    cur.executemany("""
    INSERT INTO ayah_hadith_links (surah, ayah, book_id, hadith_number, relationship_type, note_tr)
    VALUES (?, ?, ?, ?, ?, ?);
    """, AYAH_HADITH_LINKS)

    # Insert Riyadus Salihin
    cur.execute("DELETE FROM riyadus_salihin;")
    cur.executemany("""
    INSERT INTO riyadus_salihin (id, chapter_no, chapter_title_tr, chapter_title_ar, hadith_no, source_book_id, source_hadith_no, text_ar, text_tr, narrator)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
    """, RIYADUS_SALIHIN)

    conn.commit()
    conn.close()
    print(f"Successfully populated Hadith Academic data in: {db_path}")

def main():
    for db_dir in DB_DIRS:
        hadis_db = db_dir / "hadis.db"
        import_to_db(hadis_db)

if __name__ == "__main__":
    main()
