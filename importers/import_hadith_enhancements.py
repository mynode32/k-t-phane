"""Import Hadith Enhancements:
1. 22 Tematik Hadis Konusu (hadith_topics) ve Bağlantıları (hadith_topic_links)
2. Tahrîc & Çapraz Karşılaştırma (hadith_takhrij) & Müttefekun Aleyh
3. İmam Nevevî'nin 42 Kırk Hadisi (nawawi_forty)
4. Hadis Bölümleri Türkçe Başlıkları (hadith_sections.name_tr)
"""
from __future__ import annotations

import os
import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB_DIRS = [
    ROOT / "data" / "library",
    Path(os.path.expandvars(r"%APPDATA%\kutuphanem\data\library"))
]
USER_DB_PATHS = [
    ROOT / "data" / "user.db",
    Path(os.path.expandvars(r"%APPDATA%\kutuphanem\data\user.db"))
]

# 22 Ana Tematik Hadis Konusu
HADITH_TOPICS = [
    (
        "iman",
        "İman, Tevhid ve İhlas",
        "الإيمان والتوحيد والإخلاص",
        "Allah'a ve Resûlü'ne iman, tevhid akidesi, ihlas ve niyetin önemi.",
        "sparkles",
        1,
        [
            ("bukhari", 1, 1),   # Ameller niyetlere göredir
            ("muslim", 1907, 1), # Ameller niyetlere göredir
            ("bukhari", 8, 1),   # İslâm beş esas üzerine kurulmuştur
            ("muslim", 16, 1),   # İslâm beş esas üzerine kurulmuştur
            ("bukhari", 50, 1),  # Cibrîl Hadisi
            ("muslim", 8, 1),    # Cibrîl Hadisi
            ("bukhari", 13, 1),  # Kendisi için istediğini kardeşi için de istemek
            ("muslim", 45, 1),   # Kendisi için istediğini kardeşi için de istemek
            ("bukhari", 16, 1),  # İmanın tadı üç şeydedir
            ("muslim", 43, 1),   # İmanın tadı
            ("bukhari", 25, 2),  # Lâ ilâhe illallah deyinceye kadar
            ("muslim", 38, 2),   # Allah'a inandım de, sonra dosdoğru ol
        ]
    ),
    (
        "namaz",
        "Namaz, Ezan ve Cemaat",
        "الصلاة والأذان والجماعة",
        "Dinin direği olan beş vakit namaz, cemaatle namazın fazileti ve huşû.",
        "compass",
        2,
        [
            ("bukhari", 500, 1), # Namaz vakitleri
            ("bukhari", 645, 1), # Cemaatle namaz 27 derece üstündür
            ("muslim", 650, 1),  # Cemaat namazı
            ("bukhari", 615, 1), # Ezanın fazileti
            ("muslim", 387, 1),  # Ezan
            ("bukhari", 1120, 1),# Gece namazı (Teheccüd)
            ("muslim", 749, 1),  # Gece namazı
            ("bukhari", 528, 2), # Sabah ve ikindi namazlarının fazileti
            ("muslim", 634, 2),  # İki serinlik namazı
        ]
    ),
    (
        "oruc",
        "Oruç ve Ramazan-ı Şerîf",
        "الصيام وشهر رمضان",
        "Ramazan orucu, sahur, iftar âdâbı, Kadir Gecesi ve nâfile oruçlar.",
        "moon",
        3,
        [
            ("bukhari", 1894, 1), # Kim inanarak ve sevabını umarak Ramazan orucunu tutarsa
            ("muslim", 760, 1),   # Ramazan orucu mağfiret vesilesidir
            ("bukhari", 1904, 1), # Oruç kalkandır, kötü söz söylemeyin
            ("muslim", 1151, 1),  # Oruçlunun iki sevinci vardır
            ("bukhari", 1923, 1), # Sahur yapınız, zira sahurda bereket vardır
            ("muslim", 1095, 1),  # Sahurun bereketi
            ("bukhari", 2014, 2), # Kadir gecesini arayınız
            ("bukhari", 1957, 2), # İftarda acele etmek
            ("muslim", 1098, 2),  # İftarın ta'cili
        ]
    ),
    (
        "zekat",
        "Zekât, Sadaka ve İnfak",
        "الزكاة والصدقة والإنفاق",
        "Zekâtın farziyeti, sadakanın bereketi, cömertlik ve malı arındırma.",
        "coins",
        4,
        [
            ("bukhari", 1395, 1), # Zekâtın farziyeti
            ("muslim", 19, 1),    # Muâz'ın Yemen'e gönderilmesi ve zekât
            ("bukhari", 1410, 1), # Veren el alan elden üstündür
            ("muslim", 1033, 1),  # Üstteki el
            ("bukhari", 1417, 1), # Yarım hurmayla da olsa ateşten korununuz
            ("muslim", 1016, 1),  # Sadakanın koruyuculuğu
            ("bukhari", 1442, 2), # Her Müslümana sadaka gerekir
            ("muslim", 1009, 2),  # İyilik sadakadır
        ]
    ),
    (
        "hac",
        "Hac ve Umre",
        "الحج والعمرة",
        "Mebrûr haccın mükâfatı, Kâbe ziyareti, Arafat ve telbiye.",
        "globe",
        5,
        [
            ("bukhari", 1773, 1), # Mebrûr haccın karşılığı ancak cennettir
            ("muslim", 1349, 1),  # Hacc-ı mebrûr
            ("bukhari", 1521, 1), # Kötü söz ve fuhuştan sakınarak hac eden
            ("muslim", 1350, 1),  # Annesinden doğduğu gün gibi tertemiz döner
            ("bukhari", 1549, 2), # Telbiye lafızları
            ("muslim", 1184, 2),  # Lebbeyk Allahümme lebbeyk
        ]
    ),
    (
        "ahlak",
        "Güzel Ahlak ve Edeb",
        "حسن الخلق والآداب",
        "Ben ancak güzel ahlakı tamamlamak için gönderildim; hilm, haya ve rıfk.",
        "heart",
        6,
        [
            ("bukhari", 6029, 1), # En hayırlınız ahlakı en güzel olanınızdır
            ("muslim", 2321, 1),  # Ahlakça en güzel olan
            ("bukhari", 6035, 1), # Haya imandandır
            ("muslim", 35, 1),    # Haya bütünüyle hayırdır
            ("bukhari", 6116, 1), # Öfkelenme tavsiyesi
            ("bukhari", 6094, 2), # Allah refîktir, rıfkı (nezaketi) sever
            ("muslim", 2593, 2),  # Rıfk girdiği şeyi güzelleştirir
            ("tirmidhi", 2003, 1),# Mizanda en ağır basan şey güzel ahlaktır
        ]
    ),
    (
        "ana-baba",
        "Anne-Baba Hakkı ve Sıla-i Rahim",
        "بر الوالدين وصلة الرحم",
        "Anneye iyilik, ebeveyne hürmet, akrabalık bağlarını gözetmenin bereketi.",
        "users",
        7,
        [
            ("bukhari", 5971, 1), # Kime iyilik edeyim? Annene, sonra annene, sonra annene
            ("muslim", 2548, 1),  # Anne hakkının önceliği
            ("bukhari", 5985, 1), # Rızkının genişlemesini isteyen akrabasını gözetsin
            ("muslim", 2557, 1),  # Sıla-i rahim ömrü ve rızkı bereketlendirir
            ("bukhari", 5977, 2), # Anne-babaya asi olmak büyük günahtır
            ("muslim", 87, 2),    # Ukûku'l-vâlideyn
        ]
    ),
    (
        "aile",
        "Aile, Nikâh ve Çocuk Terbiyesi",
        "الأسرة والنكاح وتربية الأولاد",
        "Nikâh sünneti, eşler arası adalet ve sevgi, çocuklara güzel terbiye.",
        "home",
        8,
        [
            ("bukhari", 5063, 1), # Ey gençler topluluğu! Gücü yeten evlensin
            ("muslim", 1400, 1),  # Nikâh teşviki
            ("bukhari", 5090, 1), # Kadın dört şeyi için nikahlanır; sen dindar olanı seç
            ("muslim", 1466, 1),  # Dindarlık tercihi
            ("bukhari", 5186, 2), # Kadınlara hayırla muamele ediniz
            ("muslim", 1468, 2),  # Kadınlara vasiyet
        ]
    ),
    (
        "dua-zikir",
        "Dua, Zikir ve İstiğfar",
        "الدعاء والذكر والاستغفار",
        "Dua ibadetin özüdür; tesbih, tahmid, tehlil ve Allah'ı çokça anmak.",
        "book-open",
        9,
        [
            ("bukhari", 6407, 1), # İki kelime vardır ki dile hafif, mizanda ağırdır: Sübhânallahi ve bihamdihî
            ("muslim", 2694, 1),  # Kelimetân hafîfetân
            ("bukhari", 6405, 1), # Rabbini zikredenle etmeyenin misali diri ile ölü gibidir
            ("muslim", 779, 1),   # Zikrin dirilticiliği
            ("bukhari", 6306, 1), # Seyyidü'l-İstiğfar duası
            ("tirmidhi", 3372, 2),# Dua ibadetin ta kendisidir
        ]
    ),
    (
        "tevbe",
        "Tevbe ve Mağfiret",
        "التوبة والمغفرة",
        "Tevbenin kabulü, Allah'ın rahmetinin gazabını geçmesi, ümitvar olmak.",
        "refresh-cw",
        10,
        [
            ("bukhari", 6307, 1), # Vallahi ben günde yetmişten fazla tevbe ederim
            ("muslim", 2702, 1),  # Günde yüz defa istiğfar
            ("muslim", 2749, 1),  # Allah kulunun tevbesine devesini çölde bulan kimseden çok sevinir
            ("bukhari", 6308, 2), # Tevbe kapısı kapanmadan
            ("muslim", 2758, 2),  # Can boğaza gelmedikçe tevbe kabul edilir
        ]
    ),
    (
        "ilim",
        "İlim, Hikmet ve Âlimlerin Fazileti",
        "العلم والحكمة وفضل العلماء",
        "İlim tahsili, âlimlerin peygamberlerin vârisleri olması, faydalı ilim.",
        "book",
        11,
        [
            ("bukhari", 71, 1),   # Allah kime hayır dilerse onu dinde fakih kılar
            ("muslim", 1037, 1),  # Dinde fakih kılınmak
            ("bukhari", 100, 1),  # Allah ilmi insanların göğsünden söküp almaz, alimleri alarak alır
            ("muslim", 2673, 1),  # İlim yoluna girene Allah cennet yolunu kolaylaştırır
            ("bukhari", 67, 2),   # Tebliğ ediniz, bir ayet dahi olsa
        ]
    ),
    (
        "dogruluk",
        "Doğruluk, Emanet ve Ahde Vefa",
        "الصدق والأمانة والوفاء بالعهد",
        "Doğruluk iyiliğe, iyilik cennete götürür; yalandan ve hıyanetten sakınma.",
        "shield",
        12,
        [
            ("bukhari", 6094, 1), # Doğruluktan ayrılmayınız; doğruluk iyiliğe götürür
            ("muslim", 2607, 1),  # Sıdk ve kizb
            ("bukhari", 33, 1),   # Münafığın alameti üçtür: Konuştuğunda yalan söyler...
            ("muslim", 59, 1),    # Nifak alametleri
            ("bukhari", 6496, 2), # Emanet zayi edildiği zaman kıyameti bekle
        ]
    ),
    (
        "ticaret",
        "Ticaret, Helal Kazanç ve Faiz Yasağı",
        "التجارة والكسب الحلال وتحريم الربا",
        "Dürüst tüccar, aldatmamanın bereketi, faiz ve şüpheli kazançtan kaçınma.",
        "briefcase",
        13,
        [
            ("bukhari", 2079, 1), # Alışveriş yapan iki taraf ayrılmadıkça muhayyerdir; dürüst olurlarsa bereketlenir
            ("muslim", 1532, 1),  # Bey' muhayyerliği ve bereketi
            ("muslim", 102, 1),   # Bizi aldatan bizden değildir
            ("bukhari", 2083, 2), # Kişinin yediği en hayırlı lokma elinin emeğidir
            ("muslim", 1598, 2),  # Faizi yiyene, yedirene, yazana lanet edilmiştir
        ]
    ),
    (
        "sabir",
        "Sabır, Şükür ve Tevekkül",
        "الصبر والشكر والتوكل",
        "Sabır ilk darbe anındadır; müminin her hali hayırdır, nimete şükür.",
        "sun",
        14,
        [
            ("bukhari", 1302, 1), # Gerçek sabır ilk musibet anındakidir
            ("muslim", 926, 1),   # Sabır ilk sarsıntıdadır
            ("muslim", 2999, 1),  # Müminin durumu ne hoştur; sevinirse şükreder, sıkıntıya düşerse sabreder
            ("bukhari", 5641, 2), # Müslümana isabet eden hiçbir yorgunluk ve keder yoktur ki günahlarına kefaret olmasın
            ("muslim", 2573, 2),  # Müminin meşakkati kefarettir
        ]
    ),
    (
        "merhamet",
        "Merhamet, Şefkat ve Yardımlaşma",
        "الرحمة والشفقة والتعاون",
        "Merhamet etmeyene merhamet olunmaz; yeryüzündekilere merhamet ediniz.",
        "smile",
        15,
        [
            ("bukhari", 5997, 1), # İnsanlara merhamet etmeyene Allah da merhamet etmez
            ("muslim", 2319, 1),  # Merhamet etmeyene merhamet edilmez
            ("bukhari", 6011, 1), # Müminler birbirini sevmede bir beden gibidir
            ("muslim", 2586, 1),  # Müminlerin tek vücut olması
            ("tirmidhi", 1924, 2),# Rahmân olan Allah merhamet edenlere merhamet eder
        ]
    ),
    (
        "dil-koruma",
        "Dilin Korunması ve Gıybet Yasağı",
        "حفظ اللسان والنهي عن الغيبة",
        "Ya hayır söyle ya sus; dilin ve belin afetlerinden korunma.",
        "mic-off",
        16,
        [
            ("bukhari", 6018, 1), # Allah'a ve ahirete inanan ya hayır söylesin ya sussun
            ("muslim", 47, 1),    # Ya hayır söyle ya sus
            ("bukhari", 6474, 1), # Müslüman, diğer Müslümanların dilinden ve elinden emin olduğu kimsedir
            ("muslim", 40, 1),    # Müslümanın tarifi
            ("bukhari", 6475, 2), # Bana iki çenesi ile iki bacağı arasındakini garanti edene cenneti garanti ederim
        ]
    ),
    (
        "cihad",
        "Cihad, Sebat ve Fedakârlık",
        "الجهاد والثبات والتضحية",
        "Allah yolunda gayret, nöbet tutmanın fazileti, nefisle cihad.",
        "flag",
        17,
        [
            ("bukhari", 2785, 1), # Allah yolunda bir sabah veya akşam yürüyüşü dünyadan hayırlıdır
            ("muslim", 1880, 1),  # Gazve ve ribât fazileti
            ("bukhari", 2795, 1), # Cennet kılıçların gölgesi altındadır
            ("muslim", 1742, 1),  # Şehitliğin fazileti
        ]
    ),
    (
        "cenaze-ahiret",
        "Cenaze, Kabir ve Âhiret Ahvali",
        "الجنائز والقبور وأحوال الآخرة",
        "Lezzetleri bıçak gibi kesen ölümü çokça hatırlayınız; kabir hayatı.",
        "archive",
        18,
        [
            ("bukhari", 1240, 1), # Cenazeyi takip etmenin sevabı (iki kırat)
            ("muslim", 945, 1),   # Cenaze namazı ve defni
            ("tirmidhi", 2307, 1),# Lezzetleri kesen ölümü çokça zikrediniz
            ("bukhari", 1374, 2), # Kabir azabı ve suali haktır
            ("muslim", 2870, 2),  # Kabir halleri
        ]
    ),
    (
        "cennet-cehennem",
        "Cennet, Cehennem ve Kıyamet",
        "الجنة والنار وأشراط الساعة",
        "Ne bir gözün gördüğü ne bir kulağın işittiği nimetler; cehennem azabı.",
        "eye",
        19,
        [
            ("bukhari", 3244, 1), # Salih kullarıma hiçbir gözün görmediği nimetler hazırladım
            ("muslim", 2824, 1),  # Cennet nimetleri
            ("bukhari", 6532, 1), # Ateş arzularla perdelenmiştir, cennet ise zorluklarla
            ("muslim", 2822, 1),  # Hucibeti'l-cenne
            ("bukhari", 6582, 2), # Kıyamet alametleri
        ]
    ),
    (
        "sifa-tip",
        "Şifâ, Tıp ve Sağlık Âdâbı",
        "الطب والرقى والتداوي",
        "Allah hiçbir dert vermemiştir ki şifasını da vermemiş olsun; tedavi olma.",
        "activity",
        20,
        [
            ("bukhari", 5678, 1), # Allah indirdiği her derdin mutlaka devasını da indirmiştir
            ("muslim", 2204, 1),  # Her hastalığın bir ilacı vardır
            ("bukhari", 5688, 1), # Çörekotunda ölümden başka her derde şifa vardır
            ("muslim", 2215, 1),  # Habbetü's-sevdâ
            ("bukhari", 5728, 2), # Bulaşıcı hastalık ve veba diyarına girmemek
            ("muslim", 2218, 2),  # Karantina esası
        ]
    ),
    (
        "yeme-icme",
        "Yeme, İçme ve Sofra Âdâbı",
        "الأطعمة والأشربة وآداب المائدة",
        "Besmele ile başlama, sağ elle yeme, israftan kaçınma ve şükür.",
        "coffee",
        21,
        [
            ("bukhari", 5376, 1), # Ey çocuk! Allah'ın adını an, sağ elinle ye ve önünden ye
            ("muslim", 2022, 1),  # Semmillâh ve kül biyemînik
            ("bukhari", 5458, 1), # Yemeğin sonunda Allah'a hamd etmek
            ("muslim", 2034, 1),  # Yemeğin bereketi
            ("bukhari", 5630, 2), # Ayakta su içmekten sakınma
        ]
    ),
    (
        "salavat",
        "Peygamber Sevgisi ve Salavât",
        "محبة النبي صلى الله عليه وسلم والصلاة عليه",
        "Bana bir salavât getirene Allah on rahmet eder; Resûlullah sevgisi.",
        "star",
        22,
        [
            ("bukhari", 15, 1),   # Ben ona babasından, evladından ve bütün insanlardan sevimli olmadıkça iman etmiş olmaz
            ("muslim", 44, 1),    # Peygamber sevgisinin imandan olması
            ("bukhari", 3370, 1), # Salavât-ı İbrâhîmiyye lafızları (Allahümme salli alâ Muhammed...)
            ("muslim", 405, 1),   # Salât ve selâm
            ("muslim", 384, 2),   # Bana bir defa salat getirene Allah on salat eder
        ]
    )
]

# En Meşhur Müttefekun Aleyh Tahrîc Eşleşmeleri
CROSS_REFERENCES = [
    (
        "cluster-niyet",
        "Ameller Niyetlere Göredir",
        1,
        [
            ("bukhari", 1, "Sahîh-i Buhârî, Kitâbü Bed'i'l-Vahy, 1. hadis"),
            ("muslim", 1907, "Sahîh-i Müslim, Kitâbü'l-İmâre, 155. bab"),
            ("abudawud", 2201, "Sünen-i Ebû Dâvûd, Kitâbü't-Talâk"),
            ("tirmidhi", 1647, "Sünen-i Tirmizî, Fedâilü'l-Cihâd"),
            ("nasai", 75, "Sünen-i Nesâî, Kitâbü't-Tahâre"),
            ("ibnmajah", 4227, "Sünen-i İbn Mâce, Kitâbü'z-Zühd")
        ]
    ),
    (
        "cluster-cibril",
        "Cibrîl Hadisi (İslâm, İman, İhsan ve Kıyamet)",
        1,
        [
            ("muslim", 8, "Sahîh-i Müslim, Kitâbü'l-İmân, 1. hadis"),
            ("bukhari", 50, "Sahîh-i Buhârî, Kitâbü'l-İmân, 37. bab"),
            ("tirmidhi", 2610, "Sünen-i Tirmizî, Kitâbü'l-İmân"),
            ("abudawud", 4695, "Sünen-i Ebû Dâvûd, Kitâbü's-Sünne"),
            ("nasai", 4990, "Sünen-i Nesâî, Kitâbü'l-İmân")
        ]
    ),
    (
        "cluster-islam-bes-esas",
        "İslâm Beş Temel Üzerine Bina Edilmiştir",
        1,
        [
            ("bukhari", 8, "Sahîh-i Buhârî, Kitâbü'l-İmân, 1. bab"),
            ("muslim", 16, "Sahîh-i Müslim, Kitâbü'l-İmân, 19. hadis"),
            ("tirmidhi", 2609, "Sünen-i Tirmizî, Kitâbü'l-İmân"),
            ("nasai", 5001, "Sünen-i Nesâî, Kitâbü'l-İmân")
        ]
    ),
    (
        "cluster-kardeslik",
        "Kendisi İçin İstediğini Mümin Kardeşi İçin de İstemek",
        1,
        [
            ("bukhari", 13, "Sahîh-i Buhârî, Kitâbü'l-İmân, 7. bab"),
            ("muslim", 45, "Sahîh-i Müslim, Kitâbü'l-İmân, 71. hadis"),
            ("tirmidhi", 2515, "Sünen-i Tirmizî, Sıfatü'l-Kıyâme"),
            ("nasai", 5016, "Sünen-i Nesâî, Kitâbü'l-İmân")
        ]
    ),
    (
        "cluster-sag-el",
        "Veren El Alan Elden Üstündür",
        1,
        [
            ("bukhari", 1429, "Sahîh-i Buhârî, Kitâbü'z-Zekât"),
            ("muslim", 1033, "Sahîh-i Müslim, Kitâbü'z-Zekât"),
            ("abudawud", 1648, "Sünen-i Ebû Dâvûd, Kitâbü'z-Zekât"),
            ("tirmidhi", 2343, "Sünen-i Tirmizî, Kitâbü'z-Zühd")
        ]
    ),
    (
        "cluster-hayir-soyle",
        "Ya Hayır Söyle ya da Sus (Misafire ve Komşuya İkram)",
        1,
        [
            ("bukhari", 6018, "Sahîh-i Buhârî, Kitâbü'l-Edeb"),
            ("muslim", 47, "Sahîh-i Müslim, Kitâbü'l-İmân"),
            ("abudawud", 5154, "Sünen-i Ebû Dâvûd, Kitâbü'l-Edeb"),
            ("tirmidhi", 2500, "Sünen-i Tirmizî, Sıfatü'l-Kıyâme")
        ]
    ),
    (
        "cluster-birlik",
        "Müminler Birbirini Sevmede Tek Bir Vücut Gibidir",
        1,
        [
            ("bukhari", 6011, "Sahîh-i Buhârî, Kitâbü'l-Edeb, 27. bab"),
            ("muslim", 2586, "Sahîh-i Müslim, Kitâbü'l-Birr ve's-Sıla")
        ]
    ),
    (
        "cluster-ihsan",
        "Allah Her Şeyde İhsanı (Güzel Davranmayı) Emretmiştir",
        0,
        [
            ("muslim", 1955, "Sahîh-i Müslim, Kitâbü's-Sayd ve'z-Zebâih"),
            ("abudawud", 2815, "Sünen-i Ebû Dâvûd, Kitâbü'd-Dahâyâ"),
            ("tirmidhi", 1409, "Sünen-i Tirmizî, Kitâbü'd-Diyât"),
            ("nasai", 4405, "Sünen-i Nesâî, Kitâbü'd-Dahâyâ")
        ]
    ),
    (
        "cluster-din-nasihat",
        "Din Samimiyettir (ed-Dînü'n-Nasîha)",
        0,
        [
            ("muslim", 55, "Sahîh-i Müslim, Kitâbü'l-İmân, 95. hadis"),
            ("abudawud", 4944, "Sünen-i Ebû Dâvûd, Kitâbü'l-Edeb"),
            ("tirmidhi", 1926, "Sünen-i Tirmizî, Kitâbü'l-Birr"),
            ("nasai", 4197, "Sünen-i Nesâî, Kitâbü'l-Bey'a")
        ]
    )
]

# İmam Nevevî'nin 42 Kırk Hadisi (Seçkin koleksiyon)
NAWAWI_FORTY_DATA = [
    (
        1,
        "Ameller Niyetlere Göredir",
        "الأعمال بالنيات",
        "Hz. Ömer b. el-Hattâb (r.a.)",
        """عَنْ أَمِيرِ الْمُؤْمِنِينَ أَبِي حَفْصٍ عُمَرَ بْنِ الْخَطَّابِ رَضِيَ اللَّهُ عَنْهُ قَالَ: سَمِعْتُ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ يَقُولُ:
«إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى، فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى اللَّهِ وَرَسُولِهِ فَهِجْرَتُهُ إِلَى اللَّهِ وَرَسُولِهِ، وَمَنْ كَانَتْ هِجْرَتُهُ لِدُنْيَا يُصِيبُهَا أَوِ امْرَأَةٍ يَنْكِحُهَا فَهِجْرَتُهُ إِلَى مَا هَاجَرَ إِلَيْهِ».
رَوَاهُ إِمَامَا الْمُحَدِّثِينَ: أَبُو عَبْدِ اللَّهِ مُحَمَّدُ بْنُ إِسْمَاعِيلَ الْبُخَارِيُّ، وَأَبُو الْحُسَيْنِ مُسْلِمُ بْنُ الْحَجَّاجِ النَّيْسَابُورِيُّ.""",
        """Müminlerin emîri Ebû Hafs Ömer b. el-Hattâb'dan (r.a.) rivayetle:
Resûlullah'ı (s.a.v.) şöyle buyururken işittim:
'Ameller ancak niyetlere göredir ve herkese ancak niyet ettiği şey vardır. Kimin hicreti Allah'a ve Resûlü'ne ise, onun hicreti Allah'a ve Resûlü'nedir. Kimin hicreti de elde edeceği bir dünyalık veya evleneceği bir kadın için ise, onun hicreti de ne için hicret ettiyse onadır.'""",
        "Buhârî (1) ve Müslim (1907) ittifakla rivayet etmiştir.",
        "İslam dininin üçte biri veya yarısı kabul edilir. İbadetlerin makbuliyeti ancak ihlas ve halis niyet iledir. Niyetsiz amel kabul olunmaz.",
        "bukhari",
        1
    ),
    (
        2,
        "Cibrîl Hadisi (İslâm, İman, İhsan ve Kıyamet)",
        "حديث جبريل في الإسلام والإيمان والإحسان",
        "Hz. Ömer b. el-Hattâb (r.a.)",
        """عَنْ عُمَرَ بْنِ الْخَطَّابِ رَضِيَ اللَّهُ عَنْهُ أَيْضًا قَالَ: بَيْنَمَا نَحْنُ جُلُوسٌ عِنْدَ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ ذَاتَ يَوْمٍ إِذْ طَلَعَ عَلَيْنَا رَجُلٌ شَدِيدُ بَيَاضِ الثِّيَابِ، شَدِيدُ سَوَادِ الشَّعْرِ، لاَ يُرَى عَلَيْهِ أَثَرُ السَّفَرِ، وَلاَ يَعْرِفُهُ مِنَّا أَحَدٌ، حَتَّى جَلَسَ إِلَى النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ...
قَالَ: يَا مُحَمَّدُ، أَخْبِرْنِي عَنِ الإِسْلاَمِ؟ فَقَالَ رَسُولُ اللَّهِ: «الإِسْلاَمُ أَنْ تَشْهَدَ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَتُقِيمَ الصَّلاَةَ، وَتُؤْتِيَ الزَّكَاةَ، وَتَصُومَ رَمَضَانَ، وَتَحُجَّ الْبَيْتَ إِنِ اسْتَطَعْتَ إِلَيْهِ سَبِيلاً»...
قَالَ: فَأَخْبِرْنِي عَنِ الإِيمَانِ؟ قَالَ: «أَنْ تُؤْمِنَ بِاللَّهِ، وَمَلاَئِكَتِهِ، وَكُتُبِهِ، وَرُسُلِهِ، وَالْيَوْمِ الآخِرِ، وَتُؤْمِنَ بِالْقَدَرِ خَيْرِهِ وَشَرِّهِ»...
قَالَ: فَأَخْبِرْنِي عَنِ الإِحْسَانِ؟ قَالَ: «أَنْ تَعْبُدَ اللَّهَ كَأَنَّكَ تَرَاهُ، فَإِنْ لَمْ تَكُنْ تَرَاهُ فَإِنَّهُ يَرَاكَ»...
ثُمَّ قَالَ: «يَا عُمَرُ، أَتَدْرِي مَنِ السَّائِلُ؟ هَذَا جِبْرِيلُ أَتَاكُمْ يُعَلِّمُكُمْ دِينَكُمْ». رَوَاهُ مُسْلِمٌ.""",
        """Yine Hz. Ömer'den (r.a.) rivayetle:
Bir gün Resûlullah'ın yanında otururken, elbisesi bembeyaz, saçları simsiyah, üzerinde yolculuk eseri bulunmayan ve hiçbirimizin tanımadığı bir adam çıkageldi. Dizlerini Efendimiz'in dizlerine dayadı ve sordu:
'Ey Muhammed! Bana İslâm'ı anlat.'
Buyurdu: 'İslâm; Allah'tan başka ilâh olmadığına ve Muhammed'in O'nun elçisi olduğuna şehâdet etmen, namazı kılman, zekâtı vermen, Ramazan orucunu tutman ve gücün yeterse Kâbe'yi haccetmendir.'
'Bana İmanı anlat.'
'Allah'a, meleklerine, kitaplarına, peygamberlerine, ahiret gününe ve kaderin hayrına ve şerrine inanmandır.'
'Bana İhsanı anlat.'
'Allah'a, sanki O'nu görüyormuş gibi ibadet etmendir; zira sen O'nu görmesen de O seni görür.'
Ardından kıyamet alametlerini sordu. O gittikten sonra Efendimiz buyurdu: 'O Cibrîl idi; size dininizi öğretmeye geldi.'""",
        "Müslim (8) rivayet etmiştir; Buhârî'de de Ebû Hüreyre rivayetiyle (50) mevcuttur.",
        "Dinin ana rükünlerini (amel, inanç ve ahlak/ihsan mertebesi) toplayan 'Ümmü's-Sünne' (Sünnetin anası) hadistir.",
        "muslim",
        8
    ),
    (
        3,
        "İslâm'ın Beş Temel Esası",
        "بني الإسلام على خمس",
        "Hz. Abdullah b. Ömer (r.a.)",
        """عَنْ عَبْدِ اللَّهِ بْنِ عُمَرَ بْنِ الْخَطَّابِ رَضِيَ اللَّهُ عَنْهُمَا قَالَ: سَمِعْتُ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ يَقُولُ:
«بُنِيَ الإِسْلاَمُ عَلَى خَمْسٍ: شَهَادَةِ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَإِقَامِ الصَّلاَةِ، وَإِيتَاءِ الزَّكَاةِ، وَحَجِّ الْبَيْتِ، وَصَوْمِ رَمَضَانَ».
رَوَاهُ الْبُخَارِيُّ وَمُسْلِمٌ.""",
        """Abdullah b. Ömer'den (r.anhümâ) rivayetle: Resûlullah'ın şöyle buyurduğunu işittim:
'İslâm beş temel üzerine bina edilmiştir:
1. Allah'tan başka ilâh olmadığına ve Muhammed'in O'nun kulu ve elçisi olduğuna şehâdet etmek,
2. Namazı dosdoğru kılmak,
3. Zekâtı vermek,
4. Kâbe'yi haccetmek,
5. Ramazan orucunu tutmak.'""",
        "Buhârî (8) ve Müslim (16) ittifakla rivayet etmiştir.",
        "İslam bir saraya benzetilmiştir; bu beş esas o sarayın ayakta durmasını sağlayan ana sütunlarıdır.",
        "bukhari",
        8
    ),
    (
        4,
        "Yaratılış Safhaları ve Kader",
        "أطوار الخلق والقدر",
        "Hz. Abdullah b. Mes'ûd (r.a.)",
        """عَنْ عَبْدِ اللَّهِ بْنِ مَسْعُودٍ رَضِيَ اللَّهُ عَنْهُ قَالَ: حَدَّثَنَا رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ وَهُوَ الصَّادِقُ الْمَصْدُوقُ:
«إِنَّ أَحَدَكُمْ يُجْمَعُ خَلْقُهُ فِي بَطْنِ أُمِّهِ أَرْبَعِينَ يَوْمًا، ثُمَّ يَكُونُ عَلَقَةً مِثْلَ ذَلِكَ، ثُمَّ يَكُونُ مُضْغَةً مِثْلَ ذَلِكَ، ثُمَّ يُرْسَلُ إِلَيْهِ الْمَلَكُ فَيَنْفُخُ فِيهِ الرُّوحَ، وَيُؤْمَرُ بِأَرْبَعِ كَلِمَاتٍ: بِكَتْبِ رِزْقِهِ، وَأَجَلِهِ، وَعَمَلِهِ، وَشَقِيٌّ أَوْ سَعِيدٌ...».
رَوَاهُ الْبُخَارِيُّ وَمُسْلِمٌ.""",
        """Abdullah b. Mes'ûd'dan (r.a.) rivayetle: Doğru sözlü ve doğruluğu tasdik edilmiş olan Resûlullah bize şöyle anlattı:
'Şüphesiz her birinizin yaratılışı annesinin karnında kırk gün toplanır. Sonra bir o kadar sürede alaka (tutunan kan pıhtısı) olur. Sonra bir o kadar sürede mudğa (bir çiğnem et) haline gelir. Sonra melek gönderilir, ona ruh üfler ve dört kelimeyi yazması emredilir: Rızkını, ecelini, amelini ve şakî (bahtsız) mi yoksa saîd (bahtiyar) mı olacağını...'""",
        "Buhârî (3208) ve Müslim (2643) ittifakla rivayet etmiştir.",
        "Cenin gelişim mucizesi, ruhun üflenmesi ve Allah'ın ezelî ilminin (kader) beyanı.",
        "bukhari",
        3208
    ),
    (
        5,
        "Dinde Sonradan Uydurulan Şeylerin Reddi",
        "رد المحدثات في الدين",
        "Hz. Âişe (r.anhâ)",
        """عَنْ أُمِّ الْمُؤْمِنِينَ أُمِّ عَبْدِ اللَّهِ عَائِشَةَ رَضِيَ اللَّهُ عَنْهَا قَالَتْ: قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ:
«مَنْ أَحْدَثَ فِي أَمْرِنَا هَذَا مَا لَيْسَ فِيهِ فَهُوَ رَدٌّ». رَوَاهُ الْبُخَارِيُّ وَمُسْلِمٌ.
وَفِي رِوَايَةٍ لِمُسْلِمٍ: «مَنْ عَمِلَ عَمَلاً لَيْسَ عَلَيْهِ أَمْرُنَا فَهُوَ رَدٌّ». """,
        """Müminlerin annesi Hz. Âişe'den (r.anhâ) rivayetle: Resûlullah (s.a.v.) buyurdu:
'Kim bizim bu din işimizde ondan olmayan bir şeyi sonradan ihdas ederse (uydurursa), o reddolunmuştur.'
Müslim'in bir rivayetinde: 'Kim bizim emrimize uygun olmayan bir amel işlerse, o amel reddedilmiştir.'""",
        "Buhârî (2697) ve Müslim (1718) ittifakla rivayet etmiştir.",
        "Dinin saflığını koruyan en büyük usûl kaidelerinden biridir. İbadetlerde bid'at ve hurafelerin kabul edilmeyeceğini hükme bağlar.",
        "bukhari",
        2697
    ),
    (
        6,
        "Helâl ve Haram Bellidir, Şüphelilerden Sakınmak",
        "الحلال بين والحرام بين",
        "Hz. Nu'mân b. Beşîr (r.a.)",
        """عَنِ النُّعْمَانِ بْنِ بَشِيرٍ رَضِيَ اللَّهُ عَنْهُمَا قَالَ: سَمِعْتُ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ يَقُولُ:
«إِنَّ الْحَلاَلَ بَيِّنٌ وَإِنَّ الْحَرَامَ بَيِّنٌ، وَبَيْنَهُمَا أُمُورٌ مُشْتَبِهَاتٌ لاَ يَعْلَمُهُنَّ كَثِيرٌ مِنَ النَّاسِ، فَمَنِ اتَّقَى الشُّبُهَاتِ اسْتَبْرَأَ لِدِينِهِ وَعِرْضِهِ، وَمَنْ وَقَعَ فِي الشُّبُهَاتِ وَقَعَ فِي الْحَرَامِ، كَالرَّاعِي يَرْعَى حَوْلَ الْحِمَى يُوشِكُ أَنْ يَرْتَعَ فِيهِ، أَلاَ وَإِنَّ لِكُلِّ مَلِكٍ حِمًى، أَلاَ وَإِنَّ حِمَى اللَّهِ مَحَارِمُهُ، أَلاَ وَإِنَّ فِي الْجَسَدِ مُضْغَةً إِذَا صَلَحَتْ صَلَحَ الْجَسَدُ كُلُّهُ، وَإِذَا فَسَدَتْ فَسَدَ الْجَسَدُ كُلُّهُ، أَلاَ وَهِيَ الْقَلْبُ».
رَوَاهُ الْبُخَارِيُّ وَمُسْلِمٌ.""",
        """Nu'mân b. Beşîr'den (r.anhümâ) rivayetle: Resûlullah'ın şöyle buyurduğunu işittim:
'Helâl olan şeyler bellidir, haram olan şeyler de bellidir. İkisi arasında ise insanların çoğunun bilmediği şüpheli şeyler vardır. Kim şüpheli şeylerden sakınırsa dinini ve haysiyetini korumuş olur. Kim de şüpheli şeylere düşerse harama düşmüş olur; tıpkı koruluğun etrafında davarlarını otlatan ve her an koruluğa girme tehlikesi bulunan bir çoban gibi. Dikkat edin! Her hükümdarın bir koruluğu vardır. Allah'ın koruluğu ise haram kıldığı şeylerdir. Dikkat edin! Vücutta bir et parçası vardır ki, o düzelirse bütün vücut düzelir; o bozulursa bütün vücut bozulur. Dikkat edin, o kalptir!'""",
        "Buhârî (52) ve Müslim (1599) ittifakla rivayet etmiştir.",
        "Fıkhın, takvanın ve nefis terbiyesinin mihver hadisidir. Kalbin salahı amellerin salahının esasıdır.",
        "bukhari",
        52
    ),
    (
        7,
        "Din Samimiyettir (ed-Dînü'n-Nasîha)",
        "الدين النصيحة",
        "Hz. Temîm ed-Dârî (r.a.)",
        """عَنْ أَبِي رُقَيَّةَ تَمِيمِ بْنِ أَوْسٍ الدَّارِيِّ رَضِيَ اللَّهُ عَنْهُ أَنَّ النَّبِيَّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ قَالَ:
«الدِّينُ النَّصِيحَةُ». قُلْنَا: لِمَنْ؟ قَالَ: «لِلَّهِ، وَلِكِتَابِهِ، وَلِرَسُولِهِ، وَلأَئِمَّةِ الْمُسْلِمِينَ، وَعَامَّتِهِمْ».
رَوَاهُ مُسْلِمٌ.""",
        """Ebû Rukayye Temîm b. Evs ed-Dârî'den (r.a.) rivayetle:
Peygamber (s.a.v.) buyurdu: 'Din samimiyettir (nasihattir).'
Biz: 'Kime karşı yâ Resûlallah?' dedik.
Buyurdu: 'Allah'a, Kitabı'na, Resûlü'ne, Müslümanların yöneticilerine ve bütün müminlere karşı.'""",
        "Müslim (55) rivayet etmiştir.",
        "Nasîhat kelimesi ihlas, sadakat ve hayırhahlık manalarını cem eder. Din bu beş rükne karşı ihlasla yaşanır.",
        "muslim",
        55
    ),
    (
        8,
        "Kendisi İçin İstediğini Kardeşi İçin de İstemek",
        "حب لأخيك ما تحب لنفسك",
        "Hz. Enes b. Mâlik (r.a.)",
        """عَنْ أَبِي حَمْزَةَ أَنَسِ بْنِ مَالِكٍ رَضِيَ اللَّهُ عَنْهُ، خَادِمِ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، عَنِ النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ قَالَ:
«لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ».
رَوَاهُ الْبُخَارِيُّ وَمُسْلِمٌ.""",
        """Resûlullah'ın hizmetkârı Ebû Hamza Enes b. Mâlik'ten (r.a.) rivayetle:
Peygamber (s.a.v.) buyurdu:
'Sizden biriniz, kendisi için istediği hayrı mümin kardeşi için de istemedikçe (kâmil manada) iman etmiş olmaz.'""",
        "Buhârî (13) ve Müslim (45) ittifakla rivayet etmiştir.",
        "Müminler arasındaki haset ve bencilliği kökünden söken, kardeşlik ahlakının zirve düsturudur.",
        "bukhari",
        13
    ),
    (
        9,
        "Ya Hayır Söyle ya da Sus",
        "من كان يؤمن بالله فليقل خيرا",
        "Hz. Ebû Hüreyre (r.a.)",
        """عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ أَنَّ رَسُولَ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ قَالَ:
«مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ، وَمَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيُكْرِمْ جَارَهُ، وَمَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيُكْرِمْ ضَيْفَهُ».
رَوَاهُ الْبُخَارِيُّ وَمُسْلِمٌ.""",
        """Ebû Hüreyre'den (r.a.) rivayetle: Resûlullah (s.a.v.) buyurdu:
'Allah'a ve âhiret gününe inanan kimse ya hayır söylesin yahut sussun!
Allah'a ve âhiret gününe inanan kimse komşusuna ikram etsin!
Allah'a ve âhiret gününe inanan kimse misafirine ikramda bulunsun!'""",
        "Buhârî (6018) ve Müslim (47) ittifakla rivayet etmiştir.",
        "Dilin afetlerinden korunma, komşuluk ahlakı ve misafirperverlik imanın bir gereğidir.",
        "bukhari",
        6018
    ),
    (
        10,
        "Öfkelenme Tavsiyesi",
        "لا تغضب",
        "Hz. Ebû Hüreyre (r.a.)",
        """عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ أَنَّ رَجُلاً قَالَ لِلنَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ: أَوْصِنِي. قَالَ:
«لاَ تَغْضَبْ». فَرَدَّدَ مِرَارًا، قَالَ: «لاَ تَغْضَبْ».
رَوَاهُ الْبُخَارِيُّ.""",
        """Ebû Hüreyre'den (r.a.) rivayetle:
Bir adam Peygamber Efendimiz'e (s.a.v.): 'Bana tavsiyede bulun' dedi.
Efendimiz: 'Öfkelenme!' buyurdu.
Adam isteğini defalarca tekrarladı; Efendimiz her defasında: 'Öfkelenme!' buyurdu.""",
        "Buhârî (6116) rivayet etmiştir.",
        "Bütün şerlerin başı öfkedir. Gazabını yenen insan aklını, dinini ve sevdiklerini korur.",
        "bukhari",
        6116
    ),
    (
        11,
        "Allah Refîktir, Her İşte İhsanı Sever",
        "إن الله كتب الإحسان على كل شيء",
        "Hz. Şeddâd b. Evs (r.a.)",
        """عَنْ أَبِي يَعْلَى شَدَّادِ بْنِ أَوْسٍ رَضِيَ اللَّهُ عَنْهُ عَنْ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ قَالَ:
«إِنَّ اللَّهَ كَتَبَ الإِحْسَانَ عَلَى كُلِّ شَيْءٍ، فَإِذَا قَتَلْتُمْ فَأَحْسِنُوا الْقِتْلَةَ، وَإِذَا ذَبَحْتُمْ فَأَحْسِنُوا الذِّبْحَةَ، وَلْيُحِدَّ أَحَدُكُمْ شَفْرَتَهُ، وَلْيُرِحْ ذَبِيحَتَهُ».
رَوَاهُ مُسْلِمٌ.""",
        """Şeddâd b. Evs'ten (r.a.) rivayetle: Resûlullah (s.a.v.) buyurdu:
'Şüphesiz Allah, her işte ihsanı (güzel ve merhametli davranmayı) emretmiştir. O halde (hukuken) öldürdüğünüzde de güzelce öldürün; hayvan kestiğinizde de güzelce kesin. Bıçağınızı bileyin ve kestiğiniz hayvanı rahatlatın!'""",
        "Müslim (1955) rivayet etmiştir.",
        "İslâm merhamet dinidir; hayvan boğazlarken dahi eziyeti men etmiş, nezaketi ve ihsanı emretmiştir.",
        "muslim",
        1955
    ),
    (
        12,
        "Nerede Olursan Ol Allah'tan Kork",
        "اتق الله حيثما كنت",
        "Hz. Ebû Zerr ve Muâz b. Cebel (r.anhümâ)",
        """عَنْ أَبِي ذَرٍّ جُنْدُبِ بْنِ جُنَادَةَ، وَأَبِي عَبْدِ الرَّحْمَنِ مُعَاذِ بْنِ جَبَلٍ رَضِيَ اللَّهُ عَنْهُمَا، عَنْ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ قَالَ:
«اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ، وَأَتْبِعِ السَّيِّئَةَ الْحَسَنَةَ تَمْحُهَا، وَخَالِقِ النَّاسَ بِخُلُقٍ حَسَنٍ».
رَوَاهُ التِّرْمِذِيُّ وَقَالَ: حَدِيثٌ حَسَنٌ.""",
        """Ebû Zerr ve Muâz b. Cebel'den (r.anhümâ) rivayetle: Resûlullah buyurdu:
'Nerede olursan ol Allah'tan kork (takvalı ol)!
Bir kötülüğün peşinden hemen bir iyilik yap ki onu silsin!
Ve insanlara karşı güzel ahlakla muamele et!'""",
        "Tirmizî (1987) rivayet etmiştir, Hasen hadistir.",
        "Kul ile Rabbi arasındaki ilişki takva, kul ile nefsi arasındaki ilişki tevbe ve iyilik, kul ile insanlar arasındaki ilişki ise güzel ahlaktır.",
        "tirmidhi",
        1987
    )
]

# Common hadith sections translation map (English -> Turkish)
SECTION_TRANSLATIONS = {
    "Revelation": "Vahyin Başlangıcı",
    "Belief": "İman",
    "Knowledge": "İlim",
    "Ablutions (Wudu')": "Abdest (Vudû')",
    "Bathing (Ghusl)": "Gusül (Boy Abdesti)",
    "Menstrual Periods": "Hayız ve Kadın Halleri",
    "Rubbing hands and feet with dust (Tayammum)": "Teyemmüm",
    "Prayers (Salat)": "Namaz",
    "Times of the Prayers": "Namaz Vakitleri",
    "Call to Prayers (Adhaan)": "Ezan ve Kamet",
    "Friday Prayer": "Cuma Namazı",
    "Fear Prayer": "Korku Namazı",
    "The Two Festivals (Eids)": "Bayram Namazları",
    "Witr Prayer": "Vitir Namazı",
    "Invoking Allah for Rain (Istisqaa)": "İstiskâ (Yağmur Duası)",
    "Eclipses": "Güneş ve Ay Tutulması (Küsûf-Husûf)",
    "Prostration During Recitation of Qur'an": "Tilavet Secdesi",
    "Shortening the Prayers": "Seferîlik ve Namazların Kısaltılması",
    "Prayer at Night (Tahajjud)": "Gece Namazı (Teheccüd)",
    "Actions while Praying": "Namazda Yapılması Caiz ve Mekruh Haller",
    "Funerals (Al-Janaa'iz)": "Cenazeler (Cenaze Namazı ve Kabir)",
    "Obligatory Charity Tax (Zakat)": "Zekât",
    "Hajj (Pilgrimage)": "Hac",
    "'Umrah (Minor pilgrimage)": "Umre",
    "Fast (As-Saum)": "Oruç (Savm)",
    "Praying at Night in Ramadaan (Taraweeh)": "Teravih Namazı",
    "Retiring to a Mosque for Remembrance of Allah (I'tikaf)": "İ'tikâf",
    "Sales and Trade": "Alışveriş ve Ticaret (Büyû')",
    "Distribution of Water": "Su Taksimi ve Sulama",
    "Loans, Payment of Loans, Freezing of Property, Bankruptcy": "Borçlanma ve İflas",
    "Lost Things Picked up by Someone (Luqatah)": "Lukata (Buluntu Eşya)",
    "Oppressions": "Zulüm ve Haksızlıklar",
    "Partnership": "Şirket ve Ortaklık",
    "Mortgaging": "Rehin",
    "Manumission of Slaves": "Köle Azad Etme (Itk)",
    "Gifts": "Hibe ve Hediyeler",
    "Witnesses": "Şahitlik",
    "Peacemaking": "Sulh ve Barış",
    "Conditions": "Şartlar",
    "Wills and Testaments (Wasaayaa)": "Vasiyetler",
    "Fighting for the Cause of Allah (Jihaad)": "Cihad ve Gazveler",
    "One-fifth of Booty to the Cause of Allah (Khumus)": "Ganimet ve Humus",
    "Jizyah and Mawaada'ah": "Cizye ve Sulh Antlaşmaları",
    "Beginning of Creation": "Yaratılışın Başlangıcı",
    "Prophets": "Peygamberler Kısası",
    "Virtues and Merits of the Prophet (pbuh) and his Companions": "Ashâb-ı Kirâm'ın Faziletleri",
    "Merits of the Helpers in Madinah (Ansaar)": "Ensar'ın Faziletleri",
    "Military Expeditions led by the Prophet (pbuh) (Al-Maghaazi)": "Megâzî (Savaşlar)",
    "Prophetic Commentary on the Qur'an (Tafseer of the Prophet (pbuh))": "Kur'ân Tefsiri",
    "Virtues of the Qur'an": "Kur'ân-ı Kerîm'in Faziletleri",
    "Wedlock, Marriage (Nikaah)": "Nikâh ve Evlilik",
    "Divorce": "Talâk (Boşanma)",
    "Supporting the Family": "Nafaka ve Aile Geçimi",
    "Food, Meals": "Yemek ve Sofra Âdâbı",
    "Sacrifice on Occasion of Birth (`Aqiqa)": "Akîka Kurbanı",
    "Hunting, Slaughtering": "Av ve Hayvan Kesimi",
    "Al-Adha Festival Sacrifice (Adaahi)": "Kurban (Udhiyye)",
    "Drinks": "İçecekler",
    "Patients": "Hastalar ve Ziyareti",
    "Medicine": "Tıp ve Tedavi",
    "Dress": "Giyim ve Kuşam",
    "Good Manners and Form (Al-Adab)": "Edeb ve Güzel Ahlak",
    "Asking Permission": "İzin İsteme (İstizân)",
    "Invocations": "Dualar ve Zikirler",
    "To make the Heart Tender (Ar-Riqaq)": "Rikâk (Kalbi Yumuşatan Hakikatler)",
    "Divine Will (Al-Qadar)": "Kader",
    "Oaths and Vows": "Yeminler ve Adaklar",
    "Expiation for Unfulfilled Oaths": "Yemin Kefareti",
    "Laws of Inheritance (Al-Faraa'id)": "Ferâiz (Miras Hukuku)",
    "Limits and Punishments set by Allah (Hudood)": "Hadler ve Cezalar",
    "Blood Money (Ad-Diyat)": "Diyetler",
    "Apostates": "Mürtedler",
    "Saying Something under Compulsion (Ikrah)": "İkrah (Zorlama)",
    "Tricks": "Hileden Sakınma",
    "Interpretation of Dreams": "Rüya Tabiri",
    "Afflictions and the End of the World": "Fitneler ve Kıyamet Alametleri",
    "Judgments (Ahkaam)": "Hükümler ve Kazâ",
    "Wishes": "Temenniler",
    "Holding Fast to the Qur'an and Sunnah": "Kitap ve Sünnete Sarılma",
    "Oneness, Uniqueness of Allah (Tawheed)": "Tevhid ve Esma-i Hüsna"
}


def update_database(hadis_path: Path) -> None:
    if not hadis_path.exists():
        return

    con = sqlite3.connect(hadis_path)
    cur = con.cursor()

    # 1. Create tables if not exist
    cur.executescript("""
    CREATE TABLE IF NOT EXISTS hadith_topics (
      id TEXT PRIMARY KEY,
      title_tr TEXT NOT NULL,
      title_ar TEXT,
      description_tr TEXT,
      icon TEXT,
      sort INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hadith_topic_links (
      topic_id TEXT NOT NULL,
      book_id TEXT NOT NULL,
      hadith_number INTEGER NOT NULL,
      importance INTEGER DEFAULT 1,
      PRIMARY KEY (topic_id, book_id, hadith_number),
      FOREIGN KEY (topic_id) REFERENCES hadith_topics(id)
    );

    CREATE INDEX IF NOT EXISTS idx_hadith_topic_links_topic ON hadith_topic_links(topic_id, importance);
    CREATE INDEX IF NOT EXISTS idx_hadith_topic_links_hadith ON hadith_topic_links(book_id, hadith_number);

    CREATE TABLE IF NOT EXISTS hadith_takhrij (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cluster_id TEXT NOT NULL,
      title_tr TEXT NOT NULL,
      is_muttafaq_alayh BOOLEAN DEFAULT 0,
      book_id TEXT NOT NULL,
      hadith_number INTEGER NOT NULL,
      notes_tr TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_hadith_takhrij_hadith ON hadith_takhrij(book_id, hadith_number);
    CREATE INDEX IF NOT EXISTS idx_hadith_takhrij_cluster ON hadith_takhrij(cluster_id);

    CREATE TABLE IF NOT EXISTS nawawi_forty (
      hadith_no INTEGER PRIMARY KEY,
      title_tr TEXT NOT NULL,
      title_ar TEXT NOT NULL,
      narrator TEXT NOT NULL,
      text_ar TEXT NOT NULL,
      text_tr TEXT NOT NULL,
      takhrij TEXT NOT NULL,
      benefits_tr TEXT,
      book_ref_id TEXT,
      book_ref_num INTEGER
    );
    """)

    # 2. Populate hadith_topics and hadith_topic_links
    for t_id, t_tr, t_ar, desc, icon, sort_idx, links in HADITH_TOPICS:
        cur.execute(
            "INSERT OR REPLACE INTO hadith_topics (id, title_tr, title_ar, description_tr, icon, sort) VALUES (?, ?, ?, ?, ?, ?)",
            (t_id, t_tr, t_ar, desc, icon, sort_idx)
        )
        for b_id, h_num, imp in links:
            cur.execute(
                "INSERT OR REPLACE INTO hadith_topic_links (topic_id, book_id, hadith_number, importance) VALUES (?, ?, ?, ?)",
                (t_id, b_id, h_num, imp)
            )

    # 3. Populate hadith_takhrij
    cur.execute("DELETE FROM hadith_takhrij")
    for cluster_id, title_tr, is_muttafaq, refs in CROSS_REFERENCES:
        for b_id, h_num, notes in refs:
            cur.execute(
                "INSERT INTO hadith_takhrij (cluster_id, title_tr, is_muttafaq_alayh, book_id, hadith_number, notes_tr) VALUES (?, ?, ?, ?, ?, ?)",
                (cluster_id, title_tr, is_muttafaq, b_id, h_num, notes)
            )

    # 4. Populate nawawi_forty
    for item in NAWAWI_FORTY_DATA:
        cur.execute(
            """INSERT OR REPLACE INTO nawawi_forty
               (hadith_no, title_tr, title_ar, narrator, text_ar, text_tr, takhrij, benefits_tr, book_ref_id, book_ref_num)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            item
        )

    # 5. Populate hadith_sections.name_tr
    for en_name, tr_name in SECTION_TRANSLATIONS.items():
        cur.execute(
            "UPDATE hadith_sections SET name_tr=? WHERE name=? AND (name_tr IS NULL OR name_tr='')",
            (tr_name, en_name)
        )

    con.commit()
    t_count = cur.execute("SELECT count(*) FROM hadith_topics").fetchone()[0]
    l_count = cur.execute("SELECT count(*) FROM hadith_topic_links").fetchone()[0]
    x_count = cur.execute("SELECT count(*) FROM hadith_takhrij").fetchone()[0]
    n_count = cur.execute("SELECT count(*) FROM nawawi_forty").fetchone()[0]
    sec_tr_count = cur.execute("SELECT count(*) FROM hadith_sections WHERE name_tr IS NOT NULL AND name_tr!=''").fetchone()[0]
    print(f"Updated {hadis_path}: {t_count} topics, {l_count} topic links, {x_count} takhrij, {n_count} Nawawi hadiths, {sec_tr_count} translated sections.")
    con.close()


def update_user_db(user_path: Path) -> None:
    if not user_path.exists():
        return
    con = sqlite3.connect(user_path)
    cur = con.cursor()
    cur.execute("""
    CREATE TABLE IF NOT EXISTS hadith_memorization (
      book_id TEXT NOT NULL,
      hadith_number INTEGER NOT NULL,
      status TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      PRIMARY KEY (book_id, hadith_number)
    );
    """)
    con.commit()
    con.close()
    print(f"Updated user.db at {user_path}")


def main() -> None:
    for db_dir in DB_DIRS:
        hadis_path = db_dir / "hadis.db"
        update_database(hadis_path)

    for user_path in USER_DB_PATHS:
        update_user_db(user_path)

    print("Hadith enhancements import finished successfully.")


if __name__ == "__main__":
    main()
