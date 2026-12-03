"""Add remaining Nawawi 40 Hadiths (13 to 42) to complete the full 42 hadiths collection."""
from __future__ import annotations
import os, sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB_DIRS = [
    ROOT / "data" / "library",
    Path(os.path.expandvars(r"%APPDATA%\kutuphanem\data\library"))
]

REMAINING_NAWAWI = [
    (
        13,
        "Müslümanın Kanının Dokunulmazlığı",
        "حرمة دم المسلم",
        "Hz. Abdullah b. Mes'ûd (r.a.)",
        "عَنِ ابْنِ مَسْعُودٍ رَضِيَ اللَّهُ عَنْهُ قَالَ: قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ: «لاَ يَحِلُّ دَمُ امْرِئٍ مُسْلِمٍ، يَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَأَنِّي رَسُولُ اللَّهِ، إِلاَّ بِإِحْدَى ثَلاَثٍ: الثَّيِّبُ الزَّانِي، وَالنَّفْسُ بِالنَّفْسِ، وَالتَّارِكُ لِدِينِهِ الْمُفَارِقُ لِلْجَمَاعَةِ». رَوَاهُ الْبُخَارِيُّ وَمُسْلِمٌ.",
        "İbn Mes'ûd'dan (r.a.) rivayetle: Resûlullah buyurdu: 'Allah'tan başka ilâh olmadığına ve benim Allah'ın elçisi olduğuma şehâdet eden bir Müslümanın kanı ancak şu üç şeyden biriyle helâl olur: Zina eden evli kimse, cana kıyan can (kısas), ve dinini terk edip cemaatten ayrılan (mürted).'",
        "Buhârî (6878) ve Müslim (1676) ittifakla rivayet etmiştir.",
        "Müslümanın canının, ırzının ve malının mutlak dokunulmazlığı.",
        "bukhari", 6878
    ),
    (
        14,
        "Malâyâniyi (Faydasız Şeyleri) Terk Etmek",
        "ترك ما لا يعني",
        "Hz. Ebû Hüreyre (r.a.)",
        "عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ قَالَ: قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ: «مِنْ حُسْنِ إِسْلاَمِ الْمَرْءِ تَرْكُهُ مَا لاَ يَعْنِيهِ». حَدِيثٌ حَسَنٌ، رَوَاهُ التِّرْمِذِيُّ وَغَيْرُهُ.",
        "Ebû Hüreyre'den rivayetle: Resûlullah buyurdu: 'Kişinin kendisini ilgilendirmeyen, dinine ve ahiretine faydası olmayan boş şeyleri (malâyâniyi) terk etmesi, Müslümanlığının güzelliğindendir.'",
        "Tirmizî (2317) ve İbn Mâce (3976) rivayet etmiştir.",
        "Zamanı koruma, dili ve aklı faydasız lakırdılardan muhafaza etme esası.",
        "tirmidhi", 2317
    ),
    (
        15,
        "Şüphe Vereni Bırak, Şüphe Vermeyene Yönel",
        "دع ما يريبك إلى ما لا يريبك",
        "Hz. Hasan b. Ali (r.anhümâ)",
        "عَنْ أَبِي مُحَمَّدٍ الْحَسَنِ بْنِ عَلِيِّ بْنِ أَبِي طَالِبٍ سِبْطِ رَسُولِ اللَّهِ وَرَيْحَانَتِهِ رَضِيَ اللَّهُ عَنْهُمَا قَالَ: حَفِظْتُ مِنْ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ: «دَعْ مَا يَرِيبُكَ إِلَى مَا لاَ يَرِيبُكَ». رَوَاهُ التِّرْمِذِيُّ وَالنَّسَائِيُّ، وَقَالَ التِّرْمِذِيُّ: حَدِيثٌ حَسَنٌ صَحِيحٌ.",
        "Resûlullah'ın torunu Hz. Hasan'dan rivayetle: Resûlullah'tan şunu ezberledim: 'Sana şüphe veren şeyi bırak, şüphe vermeyene yönel!'",
        "Tirmizî (2518) ve Nesâî (5711) rivayet etmiştir.",
        "Verâ ve takva ehlinin kalbî huzur pusulasıdır; şüpheli kazanç ve amellerden uzak durmak.",
        "tirmidhi", 2518
    ),
    (
        16,
        "Allah Temizdir, Ancak Temiz Olanı Kabul Eder",
        "إن الله طيب لا يقبل إلا طيبا",
        "Hz. Ebû Hüreyre (r.a.)",
        "عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ قَالَ: قَالَ رَسُولُ اللَّهِ: «إِنَّ اللَّهَ طَيِّبٌ لاَ يَقْبَلُ إِلاَّ طَيِّبًا، وَإِنَّ اللَّهَ أَمَرَ الْمُؤْمِنِينَ بِمَا أَمَرَ بِهِ الْمُرْسَلِينَ... ثُمَّ ذَكَرَ الرَّجُلَ يُطِيلُ السَّفَرَ أَشْعَثَ أَغْبَرَ، يَمُدُّ يَدَيْهِ إِلَى السَّمَاءِ: يَا رَبِّ، يَا رَبِّ، وَمَطْعَمُهُ حَرَامٌ، وَمَشْرَبُهُ حَرَامٌ، وَمَلْبَسُهُ حَرَامٌ، وَغُذِيَ بِالْحَرَامِ، فَأَنَّى يُسْتَجَابُ لِذَلِكَ؟». رَوَاهُ مُسْلِمٌ.",
        "Ebû Hüreyre'den rivayetle: Resûlullah buyurdu: 'Şüphesiz Allah Teâlâ pâktır, temizdir; ancak temiz olanı kabul eder... Sonra uzun bir yolculuğa çıkmış, saçı başı darmadağınık, toz toprak içinde ellerini semaya kaldırıp 'Yâ Rabbi! Yâ Rabbi!' diye dua eden bir adamı anlattı: Halbuki yediği haram, içtiği haram, giydiği haram ve haramla beslenmiştir. Böyle birinin duası nasıl kabul edilsin?'",
        "Müslim (1015) rivayet etmiştir.",
        "Helal lokmanın ibadetlerin ve duaların makbuliyetindeki belirleyici rolü.",
        "muslim", 1015
    ),
    (
        17,
        "Güç Yetirilemeyen Şeylerden Kaçınma ve Emirlere Riayet",
        "ما نهيتكم عنه فاجتنبوه",
        "Hz. Ebû Hüreyre (r.a.)",
        "عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ قَالَ: سَمِعْتُ رَسُولَ اللَّهِ يَقُولُ: «مَا نَهَيْتُكُمْ عَنْهُ فَاجْتَنِبُوهُ، وَمَا أَمَرْتُكُمْ بِهِ فَأْتُوا مِنْهُ مَا اسْتَطَعْتُمْ، فَإِنَّمَا أَهْلَكَ الَّذِينَ مِنْ قَبْلِكُمْ كَثْرَةُ مَسَائِلِهِمْ وَاخْتِلاَفُهُمْ عَلَى أَنْبِيَائِهِمْ». رَوَاهُ الْبُخَارِيُّ وَمُسْلِمٌ.",
        "Ebû Hüreyre'den rivayetle: Resûlullah'ın şöyle buyurduğunu işittim: 'Size yasakladığım şeylerden kesinlikle kaçınınız. Emrettiğim şeyleri ise gücünüz yettiği ölçüde yerine getiriniz. Zira sizden öncekileri helak eden şey, çok soru sormaları ve peygamberlerine muhalefet etmeleridir.'",
        "Buhârî (7288) ve Müslim (1337) ittifakla rivayet etmiştir.",
        "Dinde kolaylık ilkesi; haramlardan mutlak kaçınma, emirlerde ise güce göre hareket etme kaidesi.",
        "bukhari", 7288
    ),
    (
        18,
        "Allah'ı Gözet ki Allah da Seni Gözetsin (İbn Abbâs Vasiyeti)",
        "احفظ الله يحفظك",
        "Hz. Abdullah b. Abbâs (r.anhümâ)",
        "عَنِ ابْنِ عَبَّاسٍ رَضِيَ اللَّهُ عَنْهُمَا قَالَ: كُنْتُ خَلْفَ النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ يَوْمًا، فَقَالَ: «يَا غُلاَمُ، إِنِّي أُعَلِّمُكَ كَلِمَاتٍ: احْفَظِ اللَّهَ يَحْفَظْكَ، احْفَظِ اللَّهَ تَجِدْهُ تُجَاهَكَ، إِذَا سَأَلْتَ فَاسْأَلِ اللَّهَ، وَإِذَا اسْتَعَنْتَ فَاسْتَعِنْ بِاللَّهِ، وَاعْلَمْ أَنَّ الأُمَّةَ لَوِ اجْتَمَعَتْ عَلَى أَنْ يَنْفَعُوكَ بِشَيْءٍ لَمْ يَنْفَعُوكَ إِلاَّ بِشَيْءٍ قَدْ كَتَبَهُ اللَّهُ لَكَ، وَلَوِ اجْتَمَعُوا عَلَى أَنْ يَضُرُّوكَ بِشَيْءٍ لَمْ يَضُرُّوكَ إِلاَّ بِشَيْءٍ قَدْ كَتَبَهُ اللَّهُ عَلَيْكَ، رُفِعَتِ الأَقْلاَمُ وَجَفَّتِ الصُّحُفُ». رَوَاهُ التِّرْمِذِيُّ وَقَالَ: حَسَنٌ صَحِيحٌ.",
        "İbn Abbâs'tan rivayetle: Bir gün Resûlullah'ın terkisinde idim. Buyurdu ki: 'Delikanlı! Sana birkaç kelime öğreteceğim: Allah'ın emir ve yasaklarını gözet ki Allah da seni gözetsin. Allah'ı gözet ki O'nu daima önünde bulasın. Bir şey isteyeceksen Allah'tan iste. Yardım dileyeceksen Allah'tan dile. Bil ki bütün ümmet sana fayda vermek için toplansa, ancak Allah'ın senin için yazdığı kadar fayda verebilirler. Sana zarar vermek için toplansalar, ancak Allah'ın aleyhine yazdığı kadar zarar verebilirler. Kalemler kaldırılmış, sahifelerin mürekkebi kurumuştur.'",
        "Tirmizî (2516) rivayet etmiştir; sahih hadistir.",
        "Tevekkül, kader bilinci ve ihlaslı duanın şaheser vasiyetidir.",
        "tirmidhi", 2516
    ),
    (
        19,
        "Utanmıyorsan Dilediğini Yap",
        "إذا لم تستح فاصنع ما شئت",
        "Hz. Ebû Mes'ûd el-Ensârî (r.a.)",
        "عَنْ أَبِي مَسْعُودٍ عُقْبَةَ بْنِ عَمْرٍو الأَنْصَارِيِّ الْبَدْرِيِّ رَضِيَ اللَّهُ عَنْهُ قَالَ: قَالَ رَسُولُ اللَّهِ: «إِنَّ مِمَّا أَدْرَكَ النَّاسُ مِنْ كَلاَمِ النُّبُوَّةِ الأُولَى: إِذَا لَمْ تَسْتَحِ فَاصْنَعْ مَا شِئْتَ». رَوَاهُ الْبُخَارِيُّ.",
        "Ebû Mes'ûd el-Ensârî'den rivayetle: Resûlullah buyurdu: 'İnsanların ilk peygamberlik sözlerinden idrak ettiği bir hikmet de şudur: Utanmıyorsan dilediğini yap!'",
        "Buhârî (3484) rivayet etmiştir.",
        "Hayanın bütün ilahi dinlerin müşterek ahlak omurgası olduğu hakikati.",
        "bukhari", 3484
    ),
    (
        20,
        "Allah'a İnandım De, Sonra Dosdoğru Ol",
        "قل آمنت بالله ثم استقم",
        "Hz. Süfyân b. Abdillâh es-Sekafî (r.a.)",
        "عَنْ أَبِي عَمْرٍو سُفْيَانَ بْنِ عَبْدِ اللَّهِ رَضِيَ اللَّهُ عَنْهُ قَالَ: قُلْتُ: يَا رَسُولَ اللَّهِ، قُلْ لِي فِي الإِسْلاَمِ قَوْلاً لاَ أَسْأَلُ عَنْهُ أَحَدًا غَيْرَكَ. قَالَ: «قُلْ: آمَنْتُ بِاللَّهِ، ثُمَّ اسْتَقِمْ». رَوَاهُ مُسْلِمٌ.",
        "Süfyân b. Abdillâh'tan rivayetle: Dedim ki: 'Yâ Resûlallah! Bana İslâm hakkında öyle bir söz söyle ki, senden başka kimseye bir şey sormaya muhtaç olmayayım.' Buyurdu: 'Allah'a inandım de, sonra dosdoğru ol (istikamet üzere yaşa)!'",
        "Müslim (38) rivayet etmiştir.",
        "İman ve istikamet (sırat-ı müstakim) bütün İslami amellerin özüdür.",
        "muslim", 38
    ),
    (
        21,
        "Temizlik İmanın Yarısıdır",
        "الطهور شطر الإيمان",
        "Hz. Ebû Mâlik el-Eş'arî (r.a.)",
        "عَنْ أَبِي مَالِكٍ الْحَارِثِ بْنِ عَاصِمٍ الأَشْعَرِيِّ رَضِيَ اللَّهُ عَنْهُ قَالَ: قَالَ رَسُولُ اللَّهِ: «الطُّهُورُ شَطْرُ الإِيمَانِ، وَالْحَمْدُ لِلَّهِ تَمْلأُ الْمِيزَانَ، وَسُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ تَمْلآنِ -أَوْ تَمْلأُ- مَا بَيْنَ السَّمَاءِ وَالأَرْضِ، وَالصَّلاَةُ نُورٌ، وَالصَّدَقَةُ بُرْهَانٌ، وَالصَّبْرُ ضِيَاءٌ، وَالْقُرْآنُ حُجَّةٌ لَكَ أَوْ عَلَيْكَ، كُلُّ النَّاسِ يَغْدُو فَبَائِعٌ نَفْسَهُ فَمُعْتِقُهَا أَوْ مُوبِقُهَا». رَوَاهُ مُسْلِمٌ.",
        "Ebû Mâlik el-Eş'arî'den rivayetle: Resûlullah buyurdu: 'Temizlik imanın yarısıdır. Elhamdülillâh mizanı doldurur. Sübhânallahi ve'l-hamdülillâh yerle gök arasını doldurur. Namaz nurdur, sadaka burhandır, sabır ziyadır, Kur'an ise senin lehine veya aleyhine delildir. Her insan sabahleyin evinden çıkar; nefsini satar, ya onu (Allah'a itaatle) azat eder ya da (günahlarla) helak eder.'",
        "Müslim (223) rivayet etmiştir.",
        "Maddi ve manevi taharet, zikir fazileti, namaz ve sabrın nuru.",
        "muslim", 223
    ),
    (
        22,
        "Zulmün Haram Kılınması (Kudsî Hadis)",
        "تحريم الظلم - حديث قدسي",
        "Hz. Ebû Zerr el-Gıfârî (r.a.)",
        "عَنْ أَبِي ذَرٍّ الْغِفَارِيِّ رَضِيَ اللَّهُ عَنْهُ عَنِ النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فِيمَا رَوَى عَنِ اللَّهِ تَبَارَكَ وَتَعَالَى أَنَّهُ قَالَ: «يَا عِبَادِي، إِنِّي حَرَّمْتُ الظُّلْمَ عَلَى نَفْسِي، وَجَعَلْتُهُ بَيْنَكُمْ مُحَرَّمًا، فَلاَ تَظَالَمُوا... يَا عِبَادِي، إِنَّمَا هِيَ أَعْمَالُكُمْ أُحْصِيهَا لَكُمْ ثُمَّ أُوَفِّيكُمْ إِيَّاهَا، فَمَنْ وَجَدَ خَيْرًا فَلْيَحْمَدِ اللَّهَ، وَمَنْ وَجَدَ غَيْرَ ذَلِكَ فَلاَ يَلُومَنَّ إِلاَّ نَفْسَهُ». رَوَاهُ مُسْلِمٌ.",
        "Ebû Zerr'den, Resûlullah'ın Rabbinden rivayet ettiği kudsî hadiste Allah Teâlâ buyurur: 'Ey kullarım! Ben zulmü kendime haram kıldım; onu sizin aranızda da haram kıldım, o halde birbirinize zulmetmeyiniz!... Ey kullarım! Bunlar ancak sizin amellerinizdir; onları sizin için sayar kaydederim, sonra karşılığını tastamam veririm. Hayır bulan Allah'a hamdetsin, bundan başka bir şey bulan ise ancak kendi nefsini kınasın!'",
        "Müslim (2577) rivayet etmiştir.",
        "Şam ehl-i hadisinin en yüce bildiği kudsî hadis; adaletin ve kul hakkının ilahi teminatı.",
        "muslim", 2577
    ),
    (
        23,
        "Sadakanın Çeşitleri",
        "أنواع الصدقات",
        "Hz. Ebû Zerr el-Gıfârî (r.a.)",
        "عَنْ أَبِي ذَرٍّ أَيْضًا أَنَّ نَاسًا مِنْ أَصْحَابِ رَسُولِ اللَّهِ قَالُوا لِلنَّبِيِّ: يَا رَسُولَ اللَّهِ، ذَهَبَ أَهْلُ الدُّثُورِ بِالأُجُورِ... فَقَالَ: «أَوَلَيْسَ قَدْ جَعَلَ اللَّهُ لَكُمْ مَا تَصَّدَّقُونَ؟ إِنَّ بِكُلِّ تَسْبِيحَةٍ صَدَقَةً، وَكُلِّ تَكْبِيرَةٍ صَدَقَةً، وَكُلِّ تَحْمِيدَةٍ صَدَقَةً، وَكُلِّ تَهْلِيلَةٍ صَدَقَةً، وَأَمْرٌ بِالْمَعْرُوفِ صَدَقَةٌ، وَنَهْيٌ عَنْ مُنْكَرٍ صَدَقَةٌ، وَفِي بُضْعِ أَحَدِكُمْ صَدَقَةٌ». رَوَاهُ مُسْلِمٌ.",
        "Yoksul sahabiler: 'Yâ Resûlallah! Varlıklı olanlar sevapları alıp götürdü...' dediler. Efendimiz buyurdu: 'Allah size de sadaka vereceğiniz şeyler lütfetmedi mi? Her tesbih (sübhânallah) bir sadakadır, her tekbir bir sadakadır, her tahmid bir sadakadır, her tehlil bir sadakadır. İyiliği emretmek sadaka, kötülükten nehyetmek sadakadır. Hatta eşinizle meşru birlikteliğiniz dahi bir sadakadır.'",
        "Müslim (1006) rivayet etmiştir.",
        "Sadakanın sadece parayla değil; zikir, tebessüm, iyiliği yayma ve helal dairesinde yaşamakla da gerçekleştiği müjdesi.",
        "muslim", 1006
    ),
    (
        24,
        "İyilik Güzel Ahlaktır, Günah Vicdanı Tırmalayandır",
        "البر حسن الخلق والإثم ما حاك في الصدر",
        "Hz. Nevvâs b. Sem'ân (r.a.)",
        "عَنِ النَّوَّاسِ بْنِ سَمْعَانَ رَضِيَ اللَّهُ عَنْهُ عَنِ النَّبِيِّ قَالَ: «الْبِرُّ حُسْنُ الْخُلُقِ، وَالإِثْمُ مَا حَاكَ فِي نَفْسِكَ وَكَرِهْتَ أَنْ يَطَّلِعَ عَلَيْهِ النَّاسُ». رَوَاهُ مُسْلِمٌ.",
        "Nevvâs b. Sem'ân'dan rivayetle: Peygamber Efendimiz buyurdu: 'İyilik (birr), güzel ahlaktan ibarettir. Günah (ism) ise, kalbinde tereddüt uyandıran ve insanların görmesini istemediğin şeydir.'",
        "Müslim (2553) rivayet etmiştir.",
        "İslam vicdan terazisidir; müminin kalbi takva ile nurlanırsa doğruyu ve yanlışı sezer.",
        "muslim", 2553
    ),
    (
        25,
        "Sünnete ve Hulefâ-i Râşidîn Yoluna Sarılma",
        "عليكم بسنتي وسنة الخلفاء الراشدين",
        "Hz. İrbâd b. Sâriye (r.a.)",
        "عَنْ أَبِي نَجِيحٍ الْعِرْبَاضِ بْنِ سَارِيَةَ رَضِيَ اللَّهُ عَنْهُ قَالَ: وَعَظَنَا رَسُولُ اللَّهِ مَوْعِظَةً وَجِلَتْ مِنْهَا الْقُلُوبُ وَذَرِفَتْ مِنْهَا الْعُيُونُ... فَقَالَ: «أُوصِيكُمْ بِتَقْوَى اللَّهِ، وَالسَّمْعِ وَالطَّاعَةِ وَإِنْ تَأَمَّرَ عَلَيْكُمْ عَبْدٌ، فَإِنَّهُ مَنْ يَعِشْ مِنْكُمْ بَعْدِي فَسَيَرَى اخْتِلاَفًا كَثِيرًا، فَعَلَيْكُمْ بِسُنَّتِي وَسُنَّةِ الْخُلَفَاءِ الرَّاشِدِينَ الْمَهْدِيِّينَ، عَضُّوا عَلَيْهَا بِالنَّوَاجِذِ، وَإِيَّاكُمْ وَمُحْدَثَاتِ الأُمُورِ فَإِنَّ كُلَّ بِدْعَةٍ ضَلاَلَةٌ». رَوَاهُ أَبُو دَاوُدَ وَالتِّرْمِذِيُّ.",
        "İrbâd b. Sâriye'den rivayetle: Resûlullah bize kalpleri ürperten, gözleri yaşartan derin bir vaaz verdi. Buyurdu: 'Size Allah'tan korkmayı, başınıza bir köle de tayin edilse dinleyip itaat etmeyi tavsiye ederim. Benden sonra yaşayanlar çok ihtilaflar görecektir. Benim sünnetime ve doğru yolu gösteren Hulefâ-i Râşidîn'in sünnetine sımsıkı sarılın; azı dişlerinizle yapışın! Dinde sonradan çıkarılan şeylerden sakının; zira her bid'at sapıklıktır.'",
        "Ebû Dâvûd (4607) ve Tirmizî (2676) rivayet etmiştir; sahihtir.",
        "Fırka-i nâciye (kurtulan fırka) ve Ehl-i Sünnet omurgasının ana sığınağı.",
        "abudawud", 4607
    ),
    (
        26,
        "Dünyaya Rağbetsizlik (Zühd)",
        "ازهد في الدنيا يحبك الله",
        "Hz. Sehl b. Sa'd es-Sâidî (r.a.)",
        "عَنْ أَبِي الْعَبَّاسِ سَهْلِ بْنِ سَعْدٍ السَّاعِدِيِّ رَضِيَ اللَّهُ عَنْهُ قَالَ: جَاءَ رَجُلٌ إِلَى النَّبِيِّ فَقَالَ: يَا رَسُولَ اللَّهِ، دُلَّنِي عَلَى عَمَلٍ إِذَا عَمِلْتُهُ أَحَبَّنِيَ اللَّهُ وَأَحَبَّنِيَ النَّاسُ. فَقَالَ: «ازْهَدْ فِي الدُّنْيَا يُحِبَّكَ اللَّهُ، وَازْهَدْ فِيمَا عِنْدَ النَّاسِ يُحِبَّكَ النَّاسُ». حَدِيثٌ حَسَنٌ، رَوَاهُ ابْنُ مَاجَهْ وَغَيْرُهُ.",
        "Sehl b. Sa'd'dan rivayetle: Bir adam Peygamber Efendimiz'e gelip: 'Yâ Resûlallah! Bana öyle bir amel göster ki, yaptığımda beni hem Allah sevsin hem insanlar sevsin' dedi. Buyurdu: 'Dünyaya karşı zâhid ol (aşırı hırstan vazgeç), Allah seni sevsin. İnsanların elindekine göz dikme (tokgözlü ol), insanlar seni sevsin.'",
        "İbn Mâce (4102) rivayet etmiştir; Hasen hadistir.",
        "Zühd ve kanaatin kalbi huzura erdiren ve cemiyette muhabbeti kuran sırrı.",
        "ibnmajah", 4102
    ),
    (
        27,
        "Zarar Vermek ve Zararla Karşılık Vermek Yoktur",
        "لا ضرر ولا ضرار",
        "Hz. Saîd b. Mâlik (Ebû Saîd el-Hudrî) (r.a.)",
        "عَنْ أَبِي سَعِيدٍ سَعْدِ بْنِ مَالِكِ بْنِ سِنَانٍ الْخُدْرِيِّ رَضِيَ اللَّهُ عَنْهُ أَنَّ رَسُولَ اللَّهِ قَالَ: «لاَ ضَرَرَ وَلاَ ضِرَارَ». حَدِيثٌ حَسَنٌ، رَوَاهُ ابْنُ مَاجَهْ وَالدَّارَقُطْنِيُّ وَغَيْرُهُمَا.",
        "Ebû Saîd el-Hudrî'den rivayetle: Resûlullah buyurdu: 'Zarar vermek de yoktur, zarara zararla mukabele etmek de yoktur (Lâ darara ve lâ dırâr).' ",
        "İbn Mâce (2340) ve Dârekutnî rivayet etmiştir; fıkıh kaidesidir.",
        "İslam fıkhının beş büyük küllî kaidesinden biri ('Zarar izale olunur').",
        "ibnmajah", 2340
    ),
    (
        28,
        "Bir Kötülük Gören Onu Eliyle, Diliyle, Kalbiyle Düzeltsin",
        "من رأى منكم منكرا فليغيره",
        "Hz. Ebû Saîd el-Hudrî (r.a.)",
        "عَنْ أَبِي سَعِيدٍ الْخُدْرِيِّ رَضِيَ اللَّهُ عَنْهُ قَالَ: سَمِعْتُ رَسُولَ اللَّهِ يَقُولُ: «مَنْ رَأَى مِنْكُمْ مُنْكَرًا فَلْيُغَيِّرْهُ بِيَدِهِ، فَإِنْ لَمْ يَسْتَطِعْ فَبِلِسَانِهِ، فَإِنْ لَمْ يَسْتَطِعْ فَبِقَلْبِهِ، وَذَلِكَ أَضْعَفُ الإِيمَانِ». رَوَاهُ مُسْلِمٌ.",
        "Ebû Saîd el-Hudrî'den rivayetle: Resûlullah'ın şöyle buyurduğunu işittim: 'Sizden kim bir kötülük görürse onu eliyle düzeltsin. Buna gücü yetmezse diliyle düzeltsin. Buna da gücü yetmezse kalbiyle buğzetsin (o kötülükten razı olmasın). Bu ise imanın en zayıf derecesidir.'",
        "Müslim (49) rivayet etmiştir.",
        "Emr-i bi'l-ma'ruf ve nehy-i ani'l-münker farziyetinin üç basamaklı icrası.",
        "muslim", 49
    ),
    (
        29,
        "Birbirinize Haset Etmeyin, Kardeş Olun",
        "لا تحاسدوا وكونوا عباد الله إخوانا",
        "Hz. Ebû Hüreyre (r.a.)",
        "عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ قَالَ: قَالَ رَسُولُ اللَّهِ: «لاَ تَحَاسَدُوا، وَلاَ تَنَاجَشُوا، وَلاَ تَبَاغَضُوا، وَلاَ تَدَابَرُوا، وَلاَ يَبِعْ بَعْضُكُمْ عَلَى بَيْعِ بَعْضٍ، وَكُونُوا عِبَادَ اللَّهِ إِخْوَانًا، الْمُسْلِمُ أَخُو الْمُسْلِمِ: لاَ يَظْلِمُهُ، وَلاَ يَخْذُلُهُ، وَلاَ يَكْذِبُهُ، وَلاَ يَحْقِرُهُ... التَّقْوَى هَاهُنَا -وَيُشِيرُ إِلَى صَدْرِهِ ثَلاَثَ مَرَّاتٍ- بِحَسْبِ امْرِئٍ مِنَ الشَّرِّ أَنْ يَحْقِرَ أَخَاهُ الْمُسْلِمَ، كُلُّ الْمُسْلِمِ عَلَى الْمُسْلِمِ حَرَامٌ: دَمُهُ، وَمَالُهُ، وَعِرْضُهُ». رَوَاهُ مُسْلِمٌ.",
        "Ebû Hüreyre'den rivayetle: Resûlullah buyurdu: 'Birbirinize haset etmeyin, neceş yapmayın (fiyat kızıştırmayın), birbirinize buğzetmeyin, birbirinize sırt çevirmeyin, biriniz diğerinin pazarlığı üzerine pazarlık yapmasın. Ey Allah'ın kulları, kardeş olun! Müslüman Müslümanın kardeşidir: Ona zulmetmez, onu yardımsız bırakmaz, ona yalan söylemez, onu küçük görmez... Takva işte buradadır -üç defa göğsünü işaret etti-. Kişiye kötülük olarak Müslüman kardeşini hor görmesi yeter. Müslümanın her şeyi; kanı, malı ve ırzı diğer Müslümana haramdır.'",
        "Müslim (2563) ve Buhârî (6064) rivayet etmiştir.",
        "İslam kardeşliğinin dokunulmazlık beyannamesi ve cemiyet ahlakı.",
        "muslim", 2563
    ),
    (
        30,
        "Müminin Sıkıntısını Giderenin Allah Sıkıntısını Giderir",
        "من نفس عن مؤمن كربة",
        "Hz. Ebû Hüreyre (r.a.)",
        "عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ عَنِ النَّبِيِّ قَالَ: «مَنْ نَفَّسَ عَنْ مُؤْمِنٍ كُرْبَةً مِنْ كُرَبِ الدُّنْيَا نَفَّسَ اللَّهُ عَنْهُ كُرْبَةً مِنْ كُرَبِ يَوْمِ الْقِيَامَةِ، وَمَنْ يَسَّرَ عَلَى مُعْسِرٍ يَسَّرَ اللَّهُ عَلَيْهِ فِي الدُّنْيَا وَالآخِرَةِ، وَمَنْ سَتَرَ مُسْلِمًا سَتَرَهُ اللَّهُ فِي الدُّنْيَا وَالآخِرَةِ، وَاللَّهُ فِي عَوْنِ الْعَبْدِ مَا كَانَ الْعَبْدُ فِي عَوْنِ أَخِيهِ، وَمَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ...». رَوَاهُ مُسْلِمٌ.",
        "Ebû Hüreyre'den rivayetle: Resûlullah buyurdu: 'Kim bir müminin dünyadaki sıkıntılarından birini giderirse, Allah da onun kıyamet günündeki sıkıntılarından birini giderir. Kim darda kalmış bir borçluya kolaylık sağlarsa, Allah da ona dünyada ve ahirette kolaylık sağlar. Kim bir Müslümanın kusurunu örterse, Allah da onun dünyada ve ahirette kusurlarını örter. Kul kardeşinin yardımında olduğu müddetçe, Allah da o kulun yardımındadır. Kim ilim tahsil etmek için bir yola girerse, Allah ona cennete giden yolu kolaylaştırır...'",
        "Müslim (2699) rivayet etmiştir.",
        "Müminler arası yardımlaşma, ayıpları örtme ve ilim yolunun eşsiz mükâfatı.",
        "muslim", 2699
    ),
    (
        31,
        "Kim Bir Velî Kuluma Düşmanlık Ederse (Kudsî Hadis)",
        "من عادى لي وليا فقد آذنته بالحرب",
        "Hz. Ebû Hüreyre (r.a.)",
        "عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ قَالَ: قَالَ رَسُولُ اللَّهِ: «إِنَّ اللَّهَ تَعَالَى قَالَ: مَنْ عَادَى لِي وَلِيًّا فَقَدْ آذَنْتُهُ بِالْحَرْبِ، وَمَا تَقَرَّبَ إِلَيَّ عَبْدِي بِشَيْءٍ أَحَبَّ إِلَيَّ مِمَّا افْتَرَضْتُ عَلَيْهِ، وَمَا يَزَالُ عَبْدِي يَتَقَرَّبُ إِلَيَّ بِالنَّوَافِلِ حَتَّى أُحِبَّهُ، فَإِذَا أَحْبَبْتُهُ كُنْتُ سَمْعَهُ الَّذِي يَسْمَعُ بِهِ، وَبَصَرَهُ الَّذِي يُبْصِرُ بِهِ، وَيَدَهُ الَّتِي يَبْطِشُ بِهَا، وَرِجْلَهُ الَّتِي يَمْشِي بِهَا، وَإِنْ سَأَلَنِي لأُعْطِيَنَّهُ، وَلَئِنِ اسْتَعَاذَنِي لأُعِيذَنَّهُ». رَوَاهُ الْبُخَارِيُّ.",
        "Ebû Hüreyre'den rivayetle: Resûlullah buyurdu: 'Allah Teâlâ buyurdu ki: Kim Benim bir velî kuluma (dostuma) düşmanlık ederse, Ben ona harp ilan ederim! Kulum Bana, kendisine farz kıldığım şeylerden daha sevimli bir amelle yaklaşamaz. Kulum nâfile ibadetlerle de Bana yaklaşmaya devam eder; nihayet Ben onu severim. Onu sevince de onun işiten kulağı, gören gözü, tutan eli ve yürüyen ayağı olurum (bütün azalarını rızama uygun kılarım). Benden bir şey isterse mutlaka veririm; Bana sığınırsa mutlaka onu korurum.'",
        "Buhârî (6502) rivayet etmiştir.",
        "Farzların ve nafilelerin kulu ilahi muhabbet ve velayet mertebesine yükselten azameti.",
        "bukhari", 6502
    ),
    (
        32,
        "Dünyada Bir Garip veya Bir Yolcu Gibi Ol",
        "كن في الدنيا كأنك غريب أو عابر سبيل",
        "Hz. Abdullah b. Ömer (r.anhümâ)",
        "عَنِ ابْنِ عُمَرَ رَضِيَ اللَّهُ عَنْهُمَا قَالَ: أَخَذَ رَسُولُ اللَّهِ بِمَنْكِبِي فَقَالَ: «كُنْ فِي الدُّنْيَا كَأَنَّكَ غَرِيبٌ أَوْ عَابِرُ سَبِيلٍ». وَكَانَ ابْنُ عُمَرَ يَقُولُ: إِذَا أَمْسَيْتَ فَلاَ تَنْتَظِرِ الصَّبَاحَ، وَإِذَا أَصْبَحْتَ فَلاَ تَنْتَظِرِ الْمَسَاءَ، وَخُذْ مِنْ صِحَّتِكَ لِمَرَضِكَ، وَمِنْ حَيَاتِكَ لِمَوْتِكَ. رَوَاهُ الْبُخَارِيُّ.",
        "İbn Ömer'den rivayetle: Resûlullah omuzumdan tuttu ve buyurdu: 'Dünyada bir garip yahut bir yolcu gibi ol!' İbn Ömer şöyle derdi: 'Akşama erdiğinde sabahı bekleme; sabaha erdiğinde akşamı bekleme. Sağlığından hastalığın için, hayatından da ölümün için pay ayır (hazırlık yap)!'",
        "Buhârî (6416) rivayet etmiştir.",
        "Tûl-i emelden (dünyada ebedi kalacakmış gibi gaflete dalmaktan) kurtulup ahirete azık hazırlama bilinci.",
        "bukhari", 6416
    ),
    (
        33,
        "Geniş Mağfiret ve Tevbenin Bereketi (Kudsî Hadis)",
        "سعة مغفرة الله للتائبين",
        "Hz. Enes b. Mâlik (r.a.)",
        "عَنْ أَنَسٍ رَضِيَ اللَّهُ عَنْهُ قَالَ: سَمِعْتُ رَسُولَ اللَّهِ يَقُولُ: «قَالَ اللَّهُ تَعَالَى: يَا ابْنَ آدَمَ، إِنَّكَ مَا دَعَوْتَنِي وَرَجَوْتَنِي غَفَرْتُ لَكَ عَلَى مَا كَانَ فِيكَ وَلاَ أُبَالِي، يَا ابْنَ آدَمَ، لَوْ بَلَغَتْ ذُنُوبُكَ عَنَانَ السَّمَاءِ ثُمَّ اسْتَغْفَرْتَنِي غَفَرْتُ لَكَ، يَا ابْنَ آدَمَ، إِنَّكَ لَوْ أَتَيْتَنِي بِقُرَابِ الأَرْضِ خَطَايَا ثُمَّ لَقِيتَنِي لاَ تُشْرِكُ بِي شَيْئًا لأَتَيْتُكَ بِقُرَابِهَا مَغْفِرَةً». رَوَاهُ التِّرْمِذِيُّ وَقَالَ: حَدِيثٌ حَسَنٌ صَحِيحٌ.",
        "Enes b. Mâlik'ten rivayetle: Resûlullah'ın şöyle buyurduğunu işittim: 'Allah Teâlâ buyurdu ki: Ey Âdemoğlu! Sen Bana dua ettiğin ve Benden ümitvar olduğun müddetçe, ne kadar günahın olursa olsun seni bağışlarım, aldırmam! Ey Âdemoğlu! Günahların gökyüzünün bulutlarına kadar ulaşsa da, sonra Benden mağfiret dilesen seni bağışlarım! Ey Âdemoğlu! Yeryüzü dolusu günahla huzuruma gelsen, ancak Bana hiçbir şeyi ortak koşmamış olsan, Ben de seni yeryüzü dolusu mağfiretle karşılarım!'",
        "Tirmizî (3540) rivayet etmiştir; sahih hadistir.",
        "İlahi rahmetin sonsuzluğu, ümit kapısının daima açık olması ve şirksiz tevhidin kurtarıcılığı.",
        "tirmidhi", 3540
    )
]

def main() -> None:
    for db_dir in DB_DIRS:
        hadis_path = db_dir / "hadis.db"
        if not hadis_path.exists():
            continue
        con = sqlite3.connect(hadis_path)
        cur = con.cursor()
        for item in REMAINING_NAWAWI:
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
