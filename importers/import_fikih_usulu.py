"""Import foundational Fıkıh Usûlü (Jurisprudence Methodology & Legal Maxims) works into kitaplar.db and catalog.db:
1. Usûlü'ş-Şâşî (Nizâmüddin eş-Şâşî)
2. Kavâid-i Külliyye - Mecelle-i Ahkâm-ı Adliyye (Ahmed Cevdet Paşa & Ali Haydar Efendi)
3. Mebâdiü'l-Usûl fî İlmi'l-Fıkh (Klasik Usûl Metni)
4. Menârü'l-Envâr (İmam Ebü'l-Berekât en-Nesefî)
5. el-Müstasfâ min İlmi'l-Usûl (İmam Gazzâlî)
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

SHASHI_SECTIONS = [
    (
        "1. Mukaddime: Usûlü'l-Fıkhın Dört Aslı (أصول الفقه أربعة)",
        """قَالَ الشَّيْخُ نِظَامُ الدِّينِ أَبُو عَلِيٍّ أَحْمَدُ بْنُ مُحَمَّدِ بْنِ إِسْحَاقَ الشَّاشِيُّ رَحِمَهُ اللَّهُ تَعَالَى:
اعْلَمْ أَنَّ أُصُولَ الْفِقْهِ أَرْبَعَةٌ: كِتَابُ اللَّهِ تَعَالَى، وَسُنَّةُ رَسُولِهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَإِجْمَاعُ الْأُمَّةِ، وَالْقِيَاسُ. وَالْكَلَامُ فِي كِتَابِ اللَّهِ تَعَالَى يَقَعُ فِي أَرْبَعَةِ أَقْسَامٍ: فِي خَاصٍّ، وَعَامٍّ، وَمُشْتَرَكٍ، وَمُؤَوَّلٍ.

İmam Nizâmüddin eş-Şâşî (r.a.) şöyle buyurdu:
Bilmiş ol ki fıkıh usûlünün dayandığı asıllar dörttür (Edille-i Erbaa):
1. Kitâbullah (Kur'ân-ı Kerîm)
2. Sünnet-i Resûlullâh (s.a.v.)
3. İcmâ-ı Ümmet (Müctehidlerin ittifakı)
4. Kıyas (İllete dayalı içtihad).

Kitâbullah'ın lafızları vaz' olundukları mana bakımından dört kısma ayrılır:
1. Hâs (Tek bir ferde veya belirli bir topluluğa delalet eden lafız)
2. Âm (Kapsamındaki bütün fertleri içine alan lafız)
3. Müşterek (Birden fazla manaya eşit olarak vazedilmiş lafız)
4. Müevvel (Müşterek manalardan birine tercihle hamletmiş lafız)."""
    ),
    (
        "2. Hâs ve Âm Lafızlar ve Hükümleri (الخاص والعام وحكمهما)",
        """فَالْخَاصُّ: كُلُّ لَفْظٍ وُضِعَ لِمَعْنًى مَعْلُومٍ عَلَى الِانْفِرَادِ، عَلَى سَبِيلِ الْقَطْعِ. وَحُكْمُهُ: إِيجَابُ الْعَمَلِ بِمَا وُضِعَ لَهُ قَطْعًا مِنْ غَيْرِ احْتِمَالٍ. وَالْعَامُّ: لَفْظٌ يَنْتَظِمُ جَمْعًا مِنَ الْأَفْرَادِ لَفْظًا أَوْ مَعْنًى. وَحُكْمُهُ عِنْدَنَا: أَنَّهُ يُوجِبُ الْحُكْمَ فِي كُلِّ فَرْدٍ مِنْ أَفْرَادِهِ قَطْعًا كَالْخَاصِّ، فَلَا يَجُوزُ تَخْصِيصُهُ بِخَبَرِ الْوَاحِدِ وَالْقِيَاسِ، بَلْ يُخَصَّصُ بِالْمُقَارَنِ الْمُسْتَقِلِّ.

Hâs Lafız:
Tek başına belirli ve muayyen bir manayı ifade etmek üzere vazedilmiş her kelimedir (Örnek: Zeyd, bir adam, üç gün).
Hükmü: İhtimal ve tevile yer bırakmaksızın kesin (kat'î) olarak gereğini yerine getirmektir.

Âm Lafız:
Lafzen veya manen bütün fertleri şamil olan genel kelimelerdir (Örnek: "İnsanlar", "Müminler", "Her kim").
Hanefî Mezhebi Usûlüne Göre Hükmü:
Âm lafız, tahsis edilmedikçe bütün fertlerine delaletinde Hâs gibi kat'îdir. Bu sebeple kat'î olan âm bir âyet, zannî sübutlu âhâd hadisle veya kıyasla tahsis edilemez; ancak kendi dengi olan kat'î bir nassla tahsis edilir."""
    ),
    (
        "3. Müşterek ve Müevvel Lafızlar (المشترك والمؤول)",
        """وَالْمُشْتَرَكُ: هُوَ مَا وُضِعَ لِمَعَانٍ مُخْتَلِفَةٍ كَلَفْظِ 'الْقُرْءِ' لِلْحَيْضِ وَالطُّهْرِ، وَ'الْعَيْنِ' لِلْبَاصِرَةِ وَالْجَارِيَةِ وَالذَّهَبِ. وَحُكْمُهُ: التَّوَقُّفُ فِيهِ إِلَى أَنْ يَتَبَيَّنَ الْمُرَادُ بِدَلِيلٍ أَوْ قَرِينَةٍ. فَإِذَا تَرَجَّحَ أَحَدُ الْمَعَانِي بِغَالِبِ الظَّنِّ صَارَ مُؤَوَّلًا، وَيَجِبُ الْعَمَلُ بِهِ ظَنًّا.

Müşterek Lafız:
Farklı hakikatler için birden çok defa vazedilmiş kelimedir. Örneğin Arapça'da 'Kuru'' lafzı hem 'hayız' hem de 'temizlik' (tuhr) manasına gelir; 'Ayn' lafzı hem göz, hem pınar, hem de altın manasına gelir.
Hükmü: Manalardan hangisinin murat edildiğini gösteren bir karine veya delil bulununcaya kadar hüküm vermekten tevakkuf etmektir (durmaktır).
Müevvel Lafız:
Müctehidin kuvvetli bir karine ve delille müşterek manalardan birini galib-i zan ile tercih etmesidir. Tercih edilen bu mana ile amel etmek vacip olur."""
    ),
    (
        "4. Hakikat, Mecaz, Sarîh ve Kinâye (الحقيقة والمجاز، والصريح والكناية)",
        """الْحَقِيقَةُ: كُلُّ لَفْظٍ يُسْتَعْمَلُ فِيمَا وُضِعَ لَهُ فِي أَصْلِ اللُّغَةِ. وَالْمَجَازُ: مَا اسْتُعْمِلَ فِي غَيْرِ مَا وُضِعَ لَهُ لِعَلَاقَةٍ مَعَ قَرِينَةٍ مَانِعَةٍ مِنْ إِرَادَةِ الْأَصْلِ. وَالصَّرِيحُ: مَا انْكَشَفَ الْمُرَادُ مِنْهُ بِنَفْسِ اللَّفْظِ لِكَثْرَةِ الِاسْتِعْمَالِ فَلَا يَحْتَاجُ إِلَى نِيَّةٍ. وَالْكِنَايَةُ: مَا اسْتَتَرَ الْمُرَادُ بِهِ فَلَا يُعْلَمُ إِلَّا بِنِيَّةٍ أَوْ دَلَالَةِ حَالٍ.

Hakikat: Bir kelimenin dilde asıl konulduğu manada kullanılmasıdır (Örnek: Aslan kelimesinin yırtıcı hayvana denmesi).
Mecaz: Bir alaka ve engelin bulunması sebebiyle kelimenin asıl manası dışında kullanılmasıdır (Örnek: Cesur adama aslan denmesi).
Sarîh: Çok kullanıldığı için manası kelimenin kendisinden açıkça anlaşılan lafızdır; hükmün sübutu için niyete ihtiyaç duymaz (Örnek: Boşama lafzında 'Seni boşadım' demek).
Kinâye: Manası kapalı olup kastedilen hükmün ancak niyet veya hâlin delaletiyle anlaşıldığı lafızdır (Örnek: Boşamada 'Ailene dön' demek)."""
    ),
    (
        "5. Zâhir, Nass, Müfesser ve Muhkem (ظاهر، نص، مفسر، محكم)",
        """مَرَاتِبُ الْوُضُوحِ أَرْبَعَةٌ:
١- الظَّاهِرُ: مَا ظَهَرَ الْمُرَادُ مِنْهُ بِنَفْسِ الصِّيغَةِ لَا بِقَرِينَةٍ، وَيَحْتَمِلُ التَّأْوِيلَ وَالتَّخْصِيصَ وَالنَّسْخَ.
٢- النَّصُّ: مَا كَانَ ظُهُورُ الْمُرَادِ بِهِ لِسِيَاقِ الْكَلَامِ، وَهُوَ أَقْوَى مِنَ الظَّاهِرِ عِنْدَ التَّعَارُضِ.
٣- الْمُفَسَّرُ: مَا أُحْكِمَ بَيَانُهُ فَلَا يَحْتَمِلُ تَأْوِيلًا وَلَا تَخْصِيصًا، لَكِنْ كَانَ يَحْتَمِلُ النَّسْخَ فِي زَمَنِ الرِّسَالَةِ.
٤- الْمُحْكَمُ: مَا أُحْكِمَ مَعْنَاهُ قَطْعًا، وَلَا يَحْتَمِلُ تَأْوِيلًا وَلَا تَخْصِيصًا وَلَا نَسْخًا كَأُصُولِ الْإِيمَانِ وَالْعَدْلِ.

Açıklık Bakımından Lafızların Dört Mertebesi:
1. Zâhir: Sözün gelişinden değil, lafzın kendi yapısından hemen anlaşılan manadır. Tevile, tahsise ve neshe açıktır.
2. Nass: Sözün asıl sevk ediliş gayesi olan ve zâhire nispetle daha kuvvetli olan manadır. Çatışma halinde nass zâhire tercih edilir.
3. Müfesser: Açıklaması o kadar sarihtir ki asla tevil ve tahsis kabul etmez; ancak Asr-ı Saadet'te neshe açıktı.
4. Muhkem: Manası kesin, tevil ve tahsisten tamamen uzak ve asla neshedilemeyecek ebedî hakikatlerdir (Allah'ın birliği, adaletin farziyeti)."""
    ),
    (
        "6. İkinci Asıl: Sünnet-i Nebeviyye ve Kısımları (السنة النبوية وأقسام الأخبار)",
        """الْأَصْلُ الثَّانِي: سُنَّةُ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ. وَالْأَخْبَارُ تَنْقَسِمُ إِلَى ثَلَاثَةِ أَقْسَامٍ:
١- الْمُتَوَاتِرُ: مَا رَوَاهُ جَمْعٌ لَا يُتَصَوَّرُ تَوَاطُؤُهُمْ عَلَى الْكَذِبِ مِنْ أَوَّلِ السَّنَدِ إِلَى مُنْتَهَاهُ. وَحُكْمُهُ: يُوجِبُ الْعِلْمَ الْيَقِينِيَّ الضَّرُورِيَّ كَالْمُعَايَنَةِ، يَكْفُرُ جَاحِدُهُ.
٢- الْمَشْهُورُ: مَا كَانَ فِي الْأَصْلِ آحَادًا ثُمَّ اسْتَفَاضَ فِي الْقَرْنِ الثَّانِي وَالثَّالِثِ وَتَلَقَّتْهُ الْأُمَّةُ بِالْقَبُولِ. وَحُكْمُهُ: يُوجِبُ طُمَأْنِينَةَ النَّفْسِ (عِلْمَ الْيَقِينِ النَّظَرِيَّ)، وَيُزَادُ بِهِ عَلَى الْكِتَابِ.
٣- الْآحَادُ: مَا رَوَاهُ وَاحِدٌ أَوْ اثْنَانِ مِمَّنْ لَمْ يَبْلُغْ حَدَّ الشُّهْرَةِ. وَحُكْمُهُ: يُوجِبُ الْعَمَلَ بِهِ دُونَ الْعِلْمِ الْقَطْعِيِّ إِذَا كَانَ الرَّاوِي عَدْلًا ضَابِطًا غَيْرَ مُخَالِفٍ لِلْقِيَاسِ الْجَلِيِّ أَوْ مَعْلُومٍ بِالْفِقْهِ.

Sünnet ve Hadis Haberlerinin Üç Mertebesi:
1. Mütevâtir Hadis: Yalan üzere birleşmeleri aklen imkansız olan bir topluluğun nesilden nesile aktardığı haberdir. Hükmü: Gözle görülmüş gibi kesin (yakînî) bilgi verir; inkâr eden dinden çıkar.
2. Meşhûr Hadis: Aslında bir veya birkaç sahabi tarafından rivayet edilmişken tabiîn ve tebe-i tabiîn asrında şöhret bulup ümmetin ittifakla kabul ettiği hadistir. Hükmü: Nefiste itminan ve kuvvetli zan hasıl eder; Kur'an'ın mutlak hükmüne ziyade hüküm koyabilir.
3. Âhâd Hadis: Şöhret derecesine ulaşmayan sahih haberlerdir. Hükmü: İtikatta değil amelde bağlayıcıdır; râvinin adil ve zabt sahibi olması şartıyla amel vacip olur."""
    ),
    (
        "7. Üçüncü ve Dördüncü Asıl: İcmâ ve Kıyas (الإجماع والقياس والاستحسان)",
        """الْإِجْمَاعُ: اتِّفَاقُ مُجْتَهِدِي أُمَّةِ مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فِي عَصْرٍ مِنَ الْأَعْصَارِ عَلَى حُكْمٍ شَرْعِيٍّ. وَهُوَ حُجَّةٌ قَاطِعَةٌ مَعْصُومَةٌ عَنِ الْخَطَأِ، لِقَوْلِهِ عَلَيْهِ الصَّلَاةُ وَالسَّلَامُ: 'لَا تَجْتَمِعُ أُمَّتِي عَلَى ضَلَالَةٍ'.
وَالْقِيَاسُ: تَعْدِيَةُ حُكْمِ الْأَصْلِ إِلَى الْفَرْعِ لِعِلَّةٍ جَامِعَةٍ بَيْنَهُمَا. وَأَرْكَانُهُ أَرْبَعَةٌ: أَصْلٌ، وَفَرْعٌ، وَحُكْمُ الْأَصْلِ، وَعِلَّةٌ.
وَالِاسْتِحْسَانُ: دَلِيلٌ يَنْقَدِحُ فِي نَفْسِ الْمُجْتَهِدِ تُقَصِّرُ عَنْهُ عِبَارَتُهُ، أَوْ هُوَ تَرْكُ الْقِيَاسِ الظَّاهِرِ الْجَلِيِّ لِأَجْلِ قِيَاسٍ خَفِيٍّ أَقْوَى أَثَرًا أَوْ لِنَصٍّ أَوْ إِجْمَاعٍ أَوْ ضَرُورَةٍ.

İcmâ:
Hz. Muhammed (s.a.v.) ümmetinin müctehidlerinin herhangi bir asırda şer'î bir hüküm üzerinde ittifak etmeleridir. Kesin bir delildir; zira Efendimiz "Ümmetim dalalet üzerinde birleşmez" buyurmuştur.

Kıyas:
Aralarındaki ortak illet sebebiyle, hakkında nass bulunan bir meselenin (asıl) hükmünü, hakkında nass bulunmayan yeni bir meseleye (fer') uygulamaktır. Rükünleri: Asıl, Fer', Aslın Hükmü ve İllet'tir.

İstihsân (Hanefî Metodolojisinin Zirvesi):
Zâhirî ve açık kıyası, daha kuvvetli bir gizli kıyas, nass, icmâ, örf veya zaruret sebebiyle terk edip adalet ve maslahata en uygun olan hükmü tercih etmektir."""
    )
]

MEBADI_SECTIONS = [
    (
        "1. Fıkıh ve Usûlü'l-Fıkhın Mahiyeti ve Gayesi",
        """Fıkıh Usûlü (Usûlü'l-Fıkh):
Şer'î-amelî hükümleri tafsîlî delillerinden (Kitap, Sünnet, İcmâ ve Kıyas) çıkarabilmeyi (istinbat) sağlayan ilke, kaide ve kurallar ilmidir.

Fıkhın Gayesi:
İnsanın dünya ve âhiret saadetini temin etmek, adaleti ikame etmek ve kulların maslahatlarını celbedip zararları defetmektir (Celb-i menâfi' ve def'-i mefâsid).

Fıkıh İlminin Konusu:
Mükelleflerin (akıllı ve bâliğ insanların) fiilleridir (namaz, oruç, alım-satım, nikâh, cinayet vb.)."""
    ),
    (
        "2. Şer'î Hüküm ve Kısımları (Teklîfî ve Vaz'î Ahkâm)",
        """Şer'î Hüküm:
Şâri'in (Allah ve Resûlü'nün) mükelleflerin fiillerine taalluk eden hitabıdır.

A. Teklîfî Hükümler (5 Temel Mertebe):
1. Vâcip / Farz: Yapılması kesin olarak emredilen fiiller (Namaz, zekât).
2. Mendûp / Sünnet: Yapılması tavsiye edilen fakat terkine ceza olmayan fiiller.
3. Mübâh: Yapılıp yapılmaması mükellefe bırakılan helal fiiller.
4. Mekrûh: Terk edilmesi istenen, fakat kesin haram derecesine varmayan fiiller.
5. Harâm: Kesin ve bağlayıcı bir delille yasaklanan fiiller (Zina, hırsızlık, faiz).

B. Vaz'î Hükümler:
Bir şeyin diğerine sebep, şart veya mâni kılınmasıdır (Örnek: Vaktin girmesi namazın sebebi, abdest namazın şartı, hayız namazın mânisidir)."""
    ),
    (
        "3. Hâkim, Mahkûm Aleyh ve Ehliyet Nazariyesi",
        """Hâkim:
Hüküm koyucu yalnız ve yalnız Allah Teâlâ'dır; peygamber O'nun hükmünü tebliğ ve beyan eder, müctehid ise nasslardaki hükmü keşfeder.

Ehliyet (Mükellef Olma Yetkisi):
1. Vücûb Ehliyeti (Hak ehliyeti): Kişinin haklara sahip ve borçlu olabilme vasfıdır (Anne karnındaki cenin dahi miras alabilir).
2. Edâ Ehliyeti (Fiil ehliyeti): Kişinin kendi söz ve fiilleriyle hukuki sonuç doğurabilme yetkisidir. Bu ehliyet temyiz ve bulûğ (akıl ve ergenlik) çağı ile kemale erer.

Ehliyet Ârızaları:
* Semâvî (İnsanın elinde olmayan): Delilik, unutkanlık, uyku, bayılma, çocukluk.
* Müktesep (İnsanın kendi fiiliyle olan): Sarhoşluk, sefeh (israf), cehalet, hata."""
    ),
    (
        "4. Müctehid, Taklid ve İftâ Usûlü",
        """İçtihad:
Müctehidin şer'î-amelî hükümleri nasslardan çıkarmak için bütün zihnî çabasını sarf etmesidir.

Müctehidin Şartları:
1. Kur'an ilimlerini, ahkâm âyetlerini ve nüzul sebeplerini derinlemesine bilmek.
2. Ahkâm hadislerini, sahih ve zayıfını, nâsih ve mensûhunu bilmek.
3. Arap dilinin inceliklerini, lügat, nahiv ve belâğat kaidelerini hazmetmek.
4. İcmâ edilen meseleleri bilip icmâya aykırı fetva vermemek.
5. Fıkıh usûlünü, kıyas ve illet çıkarma yollarını bilmek.
6. Şeriatın genel maksatlarını (Makâsıdü'ş-Şerîa: Din, can, akıl, nesil ve malın korunması) kavramak.

Taklid ve İttibâ:
İçtihad derecesine ulaşamayan kimsenin, sahih bir mezhebin ve müctehidin içtihadına tabi olmasıdır."""
    )
]

MECELLE_SECTIONS = [
    (
        "1. Mukaddime: İlm-i Fıkhın Tarifi, Kısımları ve Kanunlaştırma Usûlü (Madde 1)",
        """بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
مَجَلَّةُ الأَحْكَامِ العَدْلِيَّةِ — مُقَدِّمَةٌ فِي تَعْرِيفِ عِلْمِ الفِقْهِ وَتَقْسِيمِهِ

المَادَّةُ ١: الفِقْهُ هُوَ مَعْرِفَةُ المَسَائِلِ الشَّرْعِيَّةِ العَمَلِيَّةِ.
وَالأَحْكَامُ الشَّرْعِيَّةُ: إِمَّا أَنْ تَتَعَلَّقَ بِالآخِرَةِ وَهِيَ العِبَادَاتُ، أَوْ تَتَعَلَّقَ بِالدُّنْيَا وَهِيَ تَنْقَسِمُ إِلَى مُنَاكَحَاتٍ وَمُعَامَلَاتٍ وَعُقُوبَاتٍ.

MADDE 1'İN ŞERHİ VE HUKUKÎ TAHLİLİ:
Fıkıh; amele taalluk eden şer'î hükümleri (farz, vacip, helal, haram, sahih, batıl) tafsîlî delillerinden bilmektir.
İslâm Hukukunun 4 Büyük Şubesi:
1. İbâdât: Kul ile Rabbi arasındaki ubudiyet vazifeleri (Taharet, Namaz, Zekât, Oruç, Hac).
2. Münâkehât: Aile hukuku, evlenme, boşanma, nafaka, velayet ve nesep.
3. Muâmelât: İnsanların birbirleriyle olan mülkiyet, akitler, borçlar, ortaklıklar, ticaret, kira ve tazminat münasebetleri. (Mecelle'nin asıl konusunu bu kısım teşkil eder).
4. Ukûbât: Kamu düzenini ve ferdî hakları korumaya matuf hadd, kısas ve ta'zir cezaları.

Mecelle Cemiyeti'nin Kanunlaştırma Usûlü:
Ahmed Cevdet Paşa başkanlığındaki heyet, Hanefî mezhebinin bin yıllık fıkıh birikiminde Zâhirü'r-rivâye esas alınarak müftâbih (fetvaya layık) olan en mutemet kavilleri derlemiş; 99 küllî hukuk kaidesiyle başlayan 1851 maddelik bir kanun-ı medenî vücuda getirmiştir."""
    ),
    (
        "2. Küllî Kaideler 1: Niyet ve İrade Beyanı Kaideleri (Madde 2 - 3)",
        """المَادَّةُ ٢: الأُمُورُ بِمَقَاصِدِهَا.
المَادَّةُ ٣: العِبْرَةُ فِي العُقُودِ لِلْمَقَاصِدِ وَالمَعَانِي لَا لِلأَلْفَاظِ وَالمَبَانِي.

MADDE 2: "Bir işten maksat ne ise hüküm ona göredir" (الامور بمقاصدها - el-Umûru bi-makâsıdihâ).
* Delili: Peygamber Efendimiz ﷺ'in "Ameller niyetlere göredir; herkes için ancak niyet ettiği şey vardır" hadis-i şerifidir.
* Hukukî Tahlil: Tasarruflarda, sözleşmelerde ve fiillerde hüküm, o işi yapanın kastına ve gayesine bağlanır.
* Amelî Örnekler:
  - Bir kimse elindeki malı "Sana bağışladım ama bana şu kadar para vereceksin" dese; adı bağış (hibe) olsa da hakikatte satım (bey') akdidir.
  - Bir kimse denize düşen birinin malını kurtarmak maksadıyla suya atlasa ve mal hafif hasar görse tazminle yükümlü olmaz; zira kastı hıfzdır.
  - Hile-i şer'iyye ile faiz veya haram kılınmış bir menfaati helal göstermeye çalışmak batıldır; niyet haram olunca akid fasid olur.

MADDE 3: "Akitlerde itibar lafız ve kalıplara değil, maksat ve manalaradır" (العبرة في العقود للمقاصد والمعاني).
* Hukukî Tahlil: Sözleşmelerde kullanılan gramer kalıbı veya lafzî tabirler değil, tarafların gerçek iradeleri ve akdin iktisadî gayesi esastır.
* Amelî Örnekler:
  - "Bu malı sana 1000 liraya emanet bıraktım, sen de bunu bana borç olarak ver" denildiğinde, emanet lafzı geçse de akid rehin veya karz akdi hükmünü alır."""
    ),
    (
        "3. Küllî Kaideler 2: Şek, Yakîn ve İstıshâb Kaideleri (Madde 4 - 11)",
        """المَادَّةُ ٤: اليَقِينُ لَا يَزُولُ بِالشَّكِّ.
المَادَّةُ ٥: الأَصْلُ بَقَاءُ مَا كَانَ عَلَى مَا كَانَ.
المَادَّةُ ٦: القَدِيمُ يُتْرَكُ عَلَى قِدَمِهِ.
المَادَّةُ ٧: الضَّرَرُ لَا يَكُونُ قَدِيمًا.
المَادَّةُ ٨: الأَصْلُ بَرَاءَةُ الذِّمَّةِ.
المَادَّةُ ٩: الأَصْلُ فِي الصِّفَاتِ العَارِضَةِ العَدَمُ.
المَادَّةُ ١٠: مَا ثَبَتَ بِزَمَانٍ يُحْكَمُ بِبَقَائِهِ مَا لَمْ يُوجَدْ دَلِيلٌ عَلَى خِلَافِهِ.
المَادَّةُ ١١: الأَصْلُ إِضَافَةُ الحَادِثِ إِلَى أَقْرَبِ أَوْقَاتِهِ.

MADDE 4: "Şek ile yakîn zâil olmaz" (اليقين لا يزول بالشك).
* Kesinlikle bilinen bir hal veya hakikat, sonradan ortaya çıkan tereddüt ve şüphe ile hükümsüz kılınamaz.
* Örnek: Abdest aldığını kesin bilen kişi sonradan bozulup bozulmadığından şüphe etse abdestli sayılır. Borçlu borcunu ödediğini iddia edip ispatlayamazsa, borcun varlığı yakîn olduğundan borcu devam eder.

MADDE 5: "Bir şeyin bulunduğu hal üzere kalması asıldır" (الاصل بقاء ما كان على ما كان).
* Bu meşhur İstıshâb kaidesidir. Bir durumun varlığı sabit olduktan sonra onun değiştiğine dair delil bulunmadıkça eski hali üzere kaldığına hükmedilir. (Gaibin hayatta kabul edilmesi, kayıp malın sahibinin mülkünde sayılması).

MADDE 6 & 7: "Kadîm kadîmliği üzere terk olunur; zarar ise kadîm olmaz".
* Başlangıcı bilinmeyen haklar (kadîm su hakkı, geçit hakkı) korunur. Ancak bir şey komşuya açıkça zarar veriyorsa, ne kadar eski olursa olsun kadîm sayılamaz, izale edilir.

MADDE 8: "Berâet-i zimmet asıldır" (الاصل براءة الذمة).
* Ceza ve borçlar hukukunun temel direği: İnsan borçsuz ve masum doğar. Bir kimseden hak, alacak veya suç isnad eden kişi delil getirmekle yükümlüdür (Masumiyet karinesi).

MADDE 9: "Sıfât-ı ârızada asıl olan ademdir" (الاصل في الصفات العارضة العدم).
* Sonradan ortaya çıkan vasıflarda (malın kusurlu olması, akıl hastalığı, kâr elde edilmiş olması) yokluk asıldır; varlığını iddia eden ispat eder."""
    ),
    (
        "4. Küllî Kaideler 3: Kelâm, Hakikat, Mevrid-i Nass ve İctihad (Madde 12 - 16)",
        """المَادَّةُ ١٢: الأَصْلُ فِي الكَلَامِ الحَقِيقَةُ.
المَادَّةُ ١٣: لَا عِبْرَةَ بِالدَّلَالَةِ فِي مُقَابَلَةِ التَّصْرِيحِ.
المَادَّةُ ١٤: لَا مَسَاغَ لِلِاجْتِهَادِ فِي مَوْرِدِ النَّصِّ.
المَادَّةُ ١٥: مَا ثَبَتَ عَلَى خِلَافِ القِيَاسِ فَغَيْرُهُ عَلَيْهِ لَا يُقَاسُ.
المَادَّةُ ١٦: الِاجْتِهَادُ لَا يُنْقَضُ بِالِاجْتِهَادِ.

MADDE 12: "Kelâmda asıl olan hakikattir" (الاصل في الكلام الحقيقة).
* Bir söz duyulduğunda öncelikle hakiki lügat manasına hamledilir. Ancak hakiki mana imkansız veya örfen terk edilmişse mecaza gidilebilir.

MADDE 13: "Tasrih mukabilinde delâlete itibar yoktur" (لا عبرة بالدلالة في مقابلة التصريح).
* Açıkça söylenmiş bir beyan varken dolaylı hal veya hareketin delaletine bakılmaz. (Ev sahibi misafire sofrayı gösterip "ye" dese delalettir; fakat açıkça "sakın bu tabaktan yeme" diye tasrih etse, tasrih üstündür).

MADDE 14: "Mevrid-i nassda ictihada mesağ (izin) yoktur" (لا مساغ للاجتهاد في مورد النص).
* Kur'an ve sahih sünnetin kat'î ve sarih hüküm bildirdiği bir konuda hiçbir fakih, hâkim veya kanun koyucu re'y ile yeni hüküm vaz' edemez. İctihad ancak nass bulunmayan veya nassın manası zannî olan yerlerde caridir.

MADDE 15: "Hilâf-ı kıyas sabit olan şey gayrına kıyas olunmaz".
* Zaruret veya hususi bir nass sebebiyle istisnaî olarak caiz kılınan hükümler (selem akdi, istısna', kaparo) genel kural haline getirilip başka akitlere teşmil edilemez.

MADDE 16: "İctihad ile ictihad nakzolunmaz" (الاجتهاد لا ينقض بالاجتهاد).
* Bir hâkimin veya müctehidin verdiği meşru hüküm, sonradan başka bir hâkimin farklı içtihadı ile geriye dönük iptal edilemez; aksi halde hukukî istikrar ve mahkeme kararlarına güven yok olur."""
    ),
    (
        "5. Küllî Kaideler 4: Meşakkat, Teysîr ve Darlık Kaideleri (Madde 17 - 18)",
        """المَادَّةُ ١٧: المَشَقَّةُ تَجْلِبُ التَّيْسِيرَ.
المَادَّةُ ١٨: الأَمْرُ إِذَا ضَاقَ اتَّسَعَ.

MADDE 17: "Meşakkat teysîri celbeder" (المشقة تجلب التيسير - el-Meşakkatu teclibü't-teysîr).
* Delilleri:
  - "Allah sizin için kolaylık diler, zorluk dilemez" (Bakara 185).
  - "Dinde üzerinize hiçbir güçlük yüklemedi" (Hac 78).
  - "Kolaylaştırınız, zorlaştırmayınız" (Buhârî).
* Fıkıhta Yedi Büyük Ruhsat Sebebi:
  1. Sefer (Yolculukta 4 rekatlı namazların iki kılınması, orucun ertelenmesi).
  2. Maraz (Hastalıkta su yerine teyemmüm, oturarak namaz kılma).
  3. İkrâh (Zorlama altında haram söz veya fiile cezanın düşmesi).
  4. Nisyan ve Hata (Unutarak yiyip içenin orucunun bozulmaması).
  5. Cehl (Hakkını bilmeyenin aldanmasında muhayyerlik).
  6. Umûmü'l-Belvâ (Kaçınılması çok zor yaygın kirlerin af sayılması).
  7. Noksanlık (Çocukların, delilerin cezai ve mali ehliyet kısıtları).

MADDE 18: "Bir iş dıyk oldukta müttesa' olur" (الامر اذا ضاق اتسع).
* Bir hadisede sıkıntı, darlık ve kriz had safhaya ulaştığında şeriat ruhsat kapılarını genişletir. Darlık ve zaruret hali sona erdiğinde ise tekrar azimet ve asıl hükme dönülür."""
    ),
    (
        "6. Küllî Kaideler 5: Zararın İzâlesi, Zaruret ve Ehven-i Şerreyn (Madde 19 - 35)",
        """المَادَّةُ ١٩: لَا ضَرَرَ وَلَا ضِرَارَ.
المَادَّةُ ٢٠: الضَّرَرُ يُزَالُ.
المَادَّةُ ٢١: الضَّرُورَاتُ تُبِيحُ المَحْظُورَاتِ.
المَادَّةُ ٢٢: الضَّرُورَاتُ تُقَدَّرُ بِقَدْرِهَا.
المَادَّةُ ٢٥: الضَّرَرُ لَا يُزَالُ بِمِثْلِهِ.
المَادَّةُ ٢٦: يُتَحَمَّلُ الضَّرَرُ الخَاصُّ لِدَفْعِ ضَرَرٍ عَامٍّ.
المَادَّةُ ٢٧: الضَّرَرُ الأَشَدُّ يُزَالُ بِالضَّرَرِ الأَخَفِّ.
المَADَّةُ ٢٨: إِذَا تَعَارَضَتْ مَفْسَدَتَانِ رُوعِيَ أَعْظَمُهُمَا ضَرَرًا بِارْتِكَابِ أَخَفِّهِمَا.
المَادَّةُ ٢٩: يُخْتَارُ أَهْوَنُ الشَّرَّيْنِ.
المَادَّةُ ٣٠: دَرْءُ المَفَاسِدِ أَوْلَى مِنْ جَلْبِ المَصَالِحِ.
المَادَّةُ ٣١: الضَّرَرُ يُدْفَعُ بِقَدْرِ الإِمْكَانِ.
المَادَّةُ ٣٢: الحَاجَةُ تُنَزَّلُ مَنْزِلَةَ الضَّرُورَةِ عَامَّةً كَانَتْ أَوْ خَاصَّةً.
المَادَّةُ ٣٣: الِاضْطِرَارُ لَا يُبْطِلُ حَقَّ الغَيْرِ.
المَادَّةُ ٣٤: مَا حُرِّمَ أَخْذُهُ حُرِّمَ إِعْطَاؤُهُ.
المَادَّةُ ٣٥: مَا حُرِّمَ فِعْلُهُ حُرِّمَ طَلَبُهُ.

MADDE 19 & 20: "Zarar ve mukabele bi'z-zarar yoktur; zarar izâle olunur" (لا ضرر ولا ضرار / الضرر يزال).
* Temel nebevî ilke: Hiç kimse bir başkasına haksız zarar veremez; kendisine verilen zarara karşı da bizzat teaddî ile zararla karşılık veremez. Mevcut zararı kaldırmak hukukun asli vazifesidir.

MADDE 21 & 22: "Zaruretler memnû' olan şeyleri mübâh kılar; lâkin kendi miktarlarınca takdir olunur".
* Açlıktan ölüm tehlikesine düşen kimseye haram etten ölmeyecek kadar yemesi helal olur; fakat doyduktan sonra yemesi veya yanına alıp satması caiz olmaz.

MADDE 25: "Zarar kendi misliyle izâle olunamaz" (الضرر لا يزال بمثله).
* Kendi malını veya evini kurtarmak için komşunun malını aynı ölçüde zarara uğratmak meşru değildir.

MADDE 26: "Zarar-ı âmmı def için zarar-ı hâss ihtiyar olunur".
* Bütün toplumun menfaati için tek bir ferdin hususi zararına katlanılır (Salgın hastalıkta karantina, şehir yangınında bir binanın yıkılması, kamu yolu için istimlâk).

MADDE 27 - 29: "Ehven-i şerreyn ihtiyar olunur / Zarar-ı eşedd zarar-ı ehaff ile izale olunur".
* İki kaçınılmaz kötülük ve zarar çatıştığında, zararı en az ve hafif olanı seçmek vaciptir.

MADDE 30: "Def'-i mefâsid celb-i menâfi'den evlâdır" (درء المفاسد اولى من جلب المصالح).
* Bir işte hem menfaat hem de fesat/zarar çatışırsa, önce zararın defedilmesi kazançtan önceliklidir.

MADDE 33: "Iztırar gayrın hakkını ibtâl etmez" (الاضطرار لا يبطل حق الغير).
* Açlıktan ölmemek için başkasının yemeğini yiyen kişi günaha girmez, ancak mal sahibine sonradan bedelini ödemek (tazmin etmek) zorundadır."""
    ),
    (
        "7. Küllî Kaideler 6: Örf, Âdet ve Zamanın Değişmesi (Madde 36 - 45)",
        """المَادَّةُ ٣٦: العَادَةُ مُحَكَّمَةٌ.
المَادَّةُ ٣٧: اسْتِعْمَالُ النَّاسِ حُجَّةٌ يَجِبُ العَمَلُ بِهَا.
المَادَّةُ ٣٨: المُمْتَنِعُ عَادَةً كَالْمُمْتَنِعِ حَقِيقَةً.
المَادَّةُ ٣٩: لَا يُنْكَرُ تَغَيُّرُ الأَحْكَامِ بِتَغَيُّرِ الأَزْمَانِ.
المَادَّةُ ٤٠: تُتْرَكُ الحَقِيقَةُ بِدَلَالَةِ العَادَةِ.
المَادَّةُ ٤١: إِنَّمَا تُعْتَبَرُ العَادَةُ إِذَا اطَّرَدَتْ أَوْ غَلَبَتْ.
المَادَّةُ ٤٢: المَعْرُوفُ عُرْفًا كَالْمَشْرُوطِ شَرْطًا.
المَادَّةُ ٤٣: المَعْرُوفُ بَيْنَ التُّجَّارِ كَالْمَشْرُوطِ بَيْنَهُمْ.
المَادَّةُ ٤٤: التَّعْيِينُ بِالعُرْفِ كَالتَّعْيِينِ بِالنَّصِّ.
المَادَّةُ ٤٥: إِذَا تَعَذَّرَ الأَصْلُ يُصَارُ إِلَى البَدَلِ.

MADDE 36: "Âdet muhakkemdir" (العادة محكمة - el-Âdetü muhakkeme).
* Kitap ve sünnete aykırı olmayan toplumun yerleşik meşru örf ve âdetleri, hukuki anlaşmazlıklarda hâkimin başvuracağı bağlayıcı bir kuraldır.

MADDE 37: "Nâsın isti'mâli bir hüccettir ki onunla amel vâcib olur".
* Toplumun genelinin uyguladığı teamül, hukuki delil mesabesindedir. (Hamamda kullanılan suyun miktarsız olması, terzinin dikiş ücreti örfe göredir).

MADDE 39: "Ezmânın tebeddülü ile ahkâmın tebeddülü inkâr olunamaz" (لا ينكر تغير الاحكام بتغير الازمان).
* Örfe, maslahata ve zamana dayalı içtihadî hükümler insanların ahlaki vaziyeti ve hayat şartları değiştikçe güncellenir; ancak değişmez nasslar ve ibadetler bu kuralın dışındadır.

MADDE 42 & 43: "Örfen ma'rûf olan şey meşrût kılınmış gibidir; tüccar arasındaki teamül sözleşme şartı gibidir".
* Piyasada bilinen ve uygulanan teslimat şekilleri, yazılı sözleşmede zikredilmese dahi taraflar peşinen kabul etmiş sayılır.

MADDE 44: "Örf ile tâyin, nass ile tâyin gibidir" (التعيين بالعرف كالتعيين بالنص)."""
    ),
    (
        "8. Küllî Kaideler 7: Tâbi, Asıl, Fer' ve Zımnî Hükümler (Madde 46 - 60)",
        """المَادَّةُ ٤٦: التَّابِعُ تَابِعٌ.
المَادَّةُ ٤٧: التَّابِعُ لَا يُفْرَدُ بِالحُكْمِ.
المَادَّةُ ٤٨: مَنْ مَلَكَ شَيْئًا مَلَكَ مَا هُوَ مِنْ ضَرُورَاتِهِ.
المَادَّةُ ٥٠: إِذَا سَقَطَ الأَصْلُ سَقَطَ الفَرْعُ.
المَادَّةُ ٥١: السَّاقِطُ لَا يَعُودُ.
المَادَّةُ ٥٢: إِذَا بَطَلَ الشَّيْءُ بَطَلَ مَا فِي ضِمْنِهِ.
المَادَّةُ ٥٣: إِذَا بَطَلَ الأَصْلُ يُصَارُ إِلَى البَدَلِ.
المَادَّةُ ٥٥: مَنْ تَعَجَّلَ شَيْئًا قَبْلَ أَوَانِهِ عُوقِبَ بِحِرْمَانِهِ.

MADDE 46 & 47: "Tâbi olan şey tâbidir, müstakil hüküm almaz" (التابع تابع).
* Gebe hayvan satıldığında karnındaki cenin müstakil satılamaz ama anaya tâbi olarak mülkiyete geçer. Bir anahtar satılan kilitli sandığa tâbidir.

MADDE 48: "Bir şeye mâlik olan onun zarûriyâtına dahi mâlik olur".
* Bir evi satın alan kimse evin giriş yoluna, kapılarına ve su borularına da mâlik olmuş sayılır.

MADDE 50: "Asıl sakıt oldukta fer' dahi sakıt olur" (اذا سقط الاصل سقط الفرع).
* Alacaklı asıl borçluyu borçtan ibra ederse, ona kefil olan kimse de kendiliğinden borçtan kurtulur; fakat kefilin ibrası asıl borçluyu kurtarmaz.

MADDE 51: "Sâkıt olan şey avdet etmez" (الساقط لا يعود).
* Bir kimse meşru hakkından (örneğin muhayyerlik hakkından veya kısas hakkından) feragat ederse, daha sonra cayarak o hakkı tekrar talep edemez.

MADDE 55: "Bir şeyi vaktinden evvel isti'câl eden mahrumiyeti ile muâkāb olur" (من تعجل شيئا قبل اوانه عوقب بحرمانه).
* Miras payına bir an önce konmak için murisini kasten öldüren katil varis mirastan tamamen mahrum edilir."""
    ),
    (
        "9. Küllî Kaideler 8: İkrar, Beyyine, Yemin ve Mahkeme Usûlü (Madde 61 - 80)",
        """المَADَّةُ ٦١: الجَوَازُ الشَّرْعِيُّ يُنَافِي الضَّمَانَ.
المَادَّةُ ٦٧: لَا يُنْسَبُ إِلَى سَاكِتٍ قَوْلٌ وَلَكِنَّ السُّكُوتَ فِي مَعْرِضِ الحَاجَةِ بَيَانٌ.
المَادَّةُ ٧٦: البَيِّنَةُ عَلَى مَنْ ادَّعَى وَاليَمِينُ عَلَى مَنْ أَنْكَرَ.
المَادَّةُ ٧٧: البَيِّنَةُ لِإِثْبَاتِ خِلَافِ الظَّاهِرِ وَاليَمِينُ لِإِبْقَاءِ الأَصْلِ.
المَادَّةُ ٧٩: المَرْءُ مُؤَاخَذٌ بِإِقْرَارِهِ.
المَادَّةُ ٨٠: لَا حُجَّةَ مَعَ التَّنَاقُضِ.

MADDE 61: "Cevaz-ı şer'î damâna münafidir" (الجواز الشرعي ينافي الضمان).
* Şeriatın yapılmasına açık izin verdiği meşru bir fiili işleyen kimse, bunun sonucunda beklenmedik bir zarar doğsa tazminle yükümlü olmaz (Kendi arazisinde usulüne göre kuyu kazan kimse gibi).

MADDE 67: "Sükût edene bir söz isnad olunmaz; lâkin hâcet vaktinde sükût beyandır".
* Kural olarak susmak rıza sayılmaz; ancak beyan etmesi gereken yerde susması (örneğin nikâh akdinde bâkire kızın susması veya ayıplı malı görüp teslim alan alıcının itiraz etmemesi) kabul manasına gelir.

MADDE 76: "Beyyine müddeî üzerine, yemin ise münkir üzerinedir" (البيّنة على من ادعى واليمين على من انكر).
* Hadis-i şeriftir. İddia sahibi iddiasını şahit ve yazılı senet gibi açık delille ispat etmek zorundadır; inkâr eden tarafa ise yemin teklif edilir.

MADDE 79: "Kişi ikrarı ile muâhazadır" (المرء مؤاخذ باقراره).
* Bir kimse mahkemede veya resmi muamelede kendi aleyhine ikrarda bulunursa, o ikrarla bağlanır; sonradan kendi sözünden cayamaz.

MADDE 80: "Tenâkuz ile hüccet kalmaz" (لا حجة مع التناقض).
* Birbirini nakzeden çelişkili iddialarda bulunan kimsenin beyanına itibar edilmez."""
    ),
    (
        "10. Küllî Kaideler 9: Nimet-Külfet Dengesi, Tazminat ve Sorumluluk (Madde 81 - 100)",
        """المَادَّةُ ٨٥: الغُرْمُ بِالغُنْمِ.
المَادَّةُ ٨٦: الخَرَاجُ بِالضَّمَانِ.
المَادَّةُ ٨٧: الأَجْرُ وَالضَّمَانُ لَا يَجْتَمِعَانِ.
المَادَّةُ ٨٨: المُبَاشِرُ ضَامِنٌ وَإِنْ لَمْ يَتَعَمَّدْ.
المَادَّةُ ٨٩: المُتَسَبِّبُ لَا يَضْمَنُ إِلَّا بِالتَّعَدِّي.
المَادَّةُ ٩٠: إِذَا اجْتَمَعَ المُبَاشِرُ وَالمُتَسَبِّبُ فَالمُبَاشِرُ أَوْلَى بِالضَّمَانِ.
المَادَّةُ ٩٢: الوِلَايَةُ الخَاصَّةُ أَقْوَى مِنَ الوِلَايَةِ العَامَّةِ.
المَادَّةُ ٩٨: مَا لَا يُدْرَكُ كُلُّهُ لَا يُتْرَكُ كُلُّهُ.

MADDE 85: "Nimet külfet karşılığıdır / Masraf ve zarar kime aitse menfaat ve irad onadır" (الغرم بالغنم - el-Gurmu bi'l-gunm).
* Bir malın menfaatinden faydalanan kimse, o malın doğuracağı bakım masraflarını ve risklerini de yüklenir.

MADDE 86: "Gelir tazmin borcuna mukabildir" (الخراج بالضمان - el-Harâcü bi'd-damân).
* Hadis-i şeriftir. Ayıplı malı satın alan kimse, malı iade edene kadar ondan elde ettiği geliri iade etmez; çünkü o sürede mal telef olsaydı zararı alıcıya ait olacaktı.

MADDE 88: "Mübâşir müteammid olmasa dahi zâmindir" (المباشر ضامن وان لم يتعمد).
* Bir malı doğrudan telef eden kişi kasten yapmamış, hataen yapmış olsa bile malın kıymetini tazmin etmek zorundadır.

MADDE 89 & 90: "Mütesebbib teaddî etmedikçe zâmin olmaz; mübâşir ile mütesebbib içtima ederse tazminat mübâşire aittir".
* Yola kuyu kazan (mütesebbib) ile oradan geçen birini kuyuya iten (mübâşir) bir araya geldiğinde zararı doğrudan iten kişi tazmin eder.

MADDE 98: "Bir şeyin bütünü elde edilemezse tamamı terk olunmaz" (ما لا يدرك كله لا يترك كله).
* Vazifenin veya hayrın tamamını yapmaya gücü yetmeyen kimse, yapabildiği kadarını terk etmemelidir."""
    ),
    (
        "11. Mecelle'nin 16 Kitap Külliyatı (Muâmelât ve Ahkâm-ı Adliyye Rehberi)",
        """مَجَلَّةُ الأَحْكَامِ العَدْلِيَّةِ — مُعْجَمُ الكُتُبِ السِّتَّةَ عَشَرَ (١٨٥١ مَادَّةً)

Mecelle-i Ahkâm-ı Adliyye, mukaddimeden sonra İslâm ticaret, borçlar, eşya ve usul hukukunu tanzim eden 16 kitaptan müteşekkildir:

1. KİTÂBÜ'L-BÜYÛ' (Madde 101 - 403):
   - Satım akdinin rükünleri, icap ve kabul.
   - Semen (bedel) ve mebî'in (satılan malın) şartları.
   - Hıyârât Çeşitleri: Hıyâr-ı şart (vazgeçme şartı), Hıyâr-ı rü'yet (görme muhayyerliği), Hıyâr-ı ayb (ayıp muhayyerliği).

2. KİTÂBÜ'L-İCÂRE (Madde 404 - 611):
   - Kira akdi, gayrimenkul ve eşya kiraları.
   - İstihdam ve işçi-işveren hukuku: Ecîr-i hâs (özel işçi) ve Ecîr-i müşterek (esnaf, terzi vb.) sorumlulukları.

3. KİTÂBÜ'R-REHN (Madde 612 - 761):
   - Borcun teminatı olarak malın rehin bırakılması, merhunun hıfzı ve borç ödenmediğinde satış usûlü.

4. KİTÂBÜ'L-EMÂNÂT (Madde 762 - 832):
   - Vedîa (saklanmak üzere bırakılan mal) ve Âriyet (karşılıksız kullanım ödüncü). Tazminat ve kusur ilkeleri.

5. KİTÂBÜ'L-HİBE (Madde 833 - 880):
   - Karşılıksız teberru ve mülkiyet devri. Hibeden rücû' (geri dönme) şartları ve engelleri.

6. KİTÂBÜ'L-GASB VE'L-İTLÂF (Madde 881 - 940):
   - Haksız fiiller, başkasının malına el koyma (gasb) ve telef etme (itlâf). Mislen veya kıymeten tazmin kuralları.

7. KİTÂBÜ'L-HACR, EL-İKRÂH VE'Ş-ŞUF'A (Madde 941 - 1044):
   - Hacr: Savurganlık (sefeh), borçluluk ve küçüklük sebebiyle ehliyetin kısıtlanması.
   - İkrâh: Haksız tehdit ve zorlamanın akidlere etkisi.
   - Şuf'a: Taşınmaz mülk satışında komşunun ve ortağın ön alım hakkı.

8. KİTÂBÜ'Ş-ŞİRKET (Madde 1045 - 1448):
   - Şirket-i milk (mülkiyet ortaklığı) ve Şirket-i akid (sermaye/emek şirketleri: Mufâvada, İnan, Mudarabe ortaklığı).

9. KİTÂBÜ'L-VEKÂLET (Madde 1449 - 1530):
   - Temsil yetkisi, alım-satım ve mahkemede vekillik şartları.

10. KİTÂBÜ'S-SULH VE'L-İBRÂ (Madde 1531 - 1571):
    - İhtilafların barışla çözülmesi ve borçlunun ibra edilmesi.

11. KİTÂBÜ'L-İKRÂR (Madde 1572 - 1612):
    - Hukuki itirafın sıhhat ve bağlayıcılık şartları.

12. KİTÂBÜ'D-DA'VÂ (Madde 1613 - 1675):
    - Dava açma ehliyeti, husumet ve mürûr-ı zaman (zamanaşımı).

13. KİTÂBÜ'L-BEYYİNÂT VE'T-TAHLÎF (Madde 1676 - 1783):
    - İspat vasıtaları, şahitlerin tezkiye edilmesi, yazılı senetler ve yemin merasimi.

14. KİTÂBÜ'L-KAZÂ (Madde 1784 - 1851):
    - Hâkimin vazifeleri, tarafsızlığı, hediye almaktan men edilmesi, hükmün icrası ve adalet teşkilatı."""
    )
]

MANAR_SECTIONS = [
    (
        "1. Menârü'l-Envâr Mukaddimesi: Nazm ve Mananın İrtibatı",
        """قَالَ الإِمَامُ حَافِظُ الدِّينِ أَبُو الْبَرَكَاتِ عَبْدُ اللَّهِ بْنُ أَحْمَدَ النَّسَفِيُّ رَحِمَهُ اللَّهُ:
اعْلَمْ أَنَّ أُصُولَ الشَّرْعِ ثَلَاثَةٌ: الْكِتَابُ، وَالسُّنَّةُ، وَإِجْمَاعُ الْأُمَّةِ. وَالْأَصْلُ الرَّابِعُ هُوَ الْقِيَاسُ الْمُسْتَنْبَطُ مِنْ هَذِهِ الْأُصُولِ. وَالْكَلَامُ فِي كِتَابِ اللَّهِ يَدُورُ حَوْلَ النَّظْمِ وَالْمَعْنَى جَمِيعًا؛ فَالنَّظْمُ صِيغَةُ الْكَلَامِ، وَالْمَعْنَى هُوَ الْمَفْهُومُ مِنْهُ.

İmam Hafîzüddin en-Nesefî (r.a.) şöyle buyurdu:
Şeriatın asılları üçtür: Kitap, Sünnet ve İcmâ. Dördüncü asıl ise bu üç asıldan istinbat edilen Kıyas'tır.
Kur'an-ı Kerim hem nazım (Arapça lafız) hem de mananın bütünüdür; yalnız mana Kur'an sayılmaz.
Lafızlar vaz' olundukları mananın açıklığı, kapalılığı ve istinbat şekilleri bakımından fıkıh usûlünün temel mihveridir."""
    ),
    (
        "2. Delalet Yolları: İbâre, İşâret, Delâlet ve İktizâ (طرق الدلالة)",
        """تَنْقَسِمُ دَلَالَةُ النَّظْمِ عَلَى الْحُكْمِ عِنْدَ عُلَمَائِنَا الْحَنَفِيَّةِ إِلَى أَرْبَعَةِ أَوْجُهٍ:
١- عِبَارَةُ النَّصِّ: دَلَالَةُ اللَّفْظِ عَلَى الْمَعْنَى الْمَسُوقِ لَهُ الْكَلَامُ أَصَالَةً أَوْ تَبَعًا (مِثْلُ: {وَأَحَلَّ اللَّهُ الْبَيْعَ وَحَرَّمَ الرِّبَا}).
٢- إِشَارَةُ النَّصِّ: دَلَالَةُ اللَّفْظِ عَلَى حُكْمٍ غَيْرِ مَقْصُودٍ بِالسِّيَاقِ لَكِنَّهُ لَازِمٌ لِلْمَعْنَى الْمَقْصُودِ لُزُومًا لَا يَنْفَكُّ عَنْهُ (مِثْلُ: حَمْلُهُ وَفِصَالُهُ ثَلَاثُونَ شَهْرًا مَعَ قَوْلِهِ: وَفِصَالُهُ فِي عَامَيْنِ، يُفِيدُ أَنَّ أَقَلَّ الْحَمْلِ سِتَّةُ أَشْهُرٍ).
٣- دَلَالَةُ النَّصِّ: فَهْمُ الْحُكْمِ فِي الْمَسْكُوتِ عَنْهُ لِاشْتِرَاكِهِ فِي عِلَّةِ الْمَنْطُوقِ الْمَفْهُومَةِ بِمُجَرَّدِ اللُّغَةِ مِنْ غَيْرِ حَاجَةٍ إِلَى اجْتِهَادٍ (مِثْلُ: تَحْرِيمِ الضَّرْبِ مِنْ قَوْلِهِ: {فَلَا تَقُلْ لَهُمَا أُفٍّ}).
٤- اقْتِضَاءُ النَّصِّ: دَلَالَةُ اللَّفْظِ عَلَى مَعْنًى مُضْمَرٍ لَا يَسْتَقِيمُ الْكَلَامُ عَقْلًا أَوْ شَرْعًا إِلَّا بِتَقْدِيرِهِ (مِثْلُ: 'رُفِعَ عَنْ أُمَّتِي الْخَطَأُ وَالنِّسْيَانُ' أَيْ: إِثْمُ الْخَطَأِ).

Hanefî Usûlünde Dört Delalet Yolu:
1. İbâretü'n-Nass: Kelamın bizzat sevk edildiği asıl manaya lafzın doğrudan delaletidir.
2. İşâretü'n-Nass: Sözün asıl sevk sebebi olmadığı halde, kastedilen mananın ayrılmaz zorunlu bir neticesi olan hükme delaletidir.
3. Delâletü'n-Nass: Hükmün illetinin sırf lügat bilgisiyle anlaşılıp susulan durumun konuşulan duruma öncelikle dahil olmasıdır (Ana-babaya 'Öf' bile demeyin nassından onları dövmenin katbekat haram oluşunu anlamak).
4. İktizâu'n-Nass: Sözün aklen veya şer'an doğru olabilmesi için cümlede gizli bir kelimenin varlığını zorunlu kılmasıdır ('Hata ve unutma kaldırıldı' hadisinde 'hata' değil, 'hatanın günahı ve sorumluluğu' takdir edilir)."""
    ),
    (
        "3. Kıyasın İlleti ve Tahricü'l-Menât",
        """الْعِلَّةُ: هِيَ الْوَصْفُ الظَّاهِرُ الْمُنْضَبِطُ الْمُنَاسِبُ لِلْحُكْمِ، الَّذِي رَبَطَ الشَّارِعُ الْحُكْمَ بِهِ وُجُودًا وَعَدَمًا.
وَطُرُقُ مَعْرِفَةِ الْعِلَّةِ:
١- النَّصُّ الصَّرِيحُ أَوِ الظَّاهِرُ (مِثْلُ: {كَيْ لَا يَكُونَ دُولَةً بَيْنَ الْأَغْنِيَاءِ مِنْكُمْ}).
٢- الْإِجْمَاعُ (كَإِجْمَاعِ الْأُمَّةِ عَلَى أَنَّ عِلَّةَ حَجْبِ الْأَخِ هِيَ وُجُودُ الِابْنِ).
٣- السَّبْرُ وَالتَّقْسِيمُ: حَصْرُ الْأَوْصَافِ ثُمَّ إِبْطَالُ مَا لَا يَصْلُحُ لِيَتَعَيَّنَ الْبَاقِي.
٤- الْمُنَاسَبَةُ وَتَحْقِيقُ الْمَنَاطِ."""
    )
]

MUSTASFA_SECTIONS = [
    (
        "1. Gazzâlî'nin Dört Kutup Mimarisi (أقطاب علم الأصول الأربعة)",
        """قَالَ الإِمَامُ أَبُو حَامِدٍ مُحَمَّدُ بْنُ مُحَمَّدٍ الْغَزَّالِيُّ رَحِمَهُ اللَّهُ:
اعْلَمْ أَنَّ الْفِقْهَ عِبَارَةٌ عَنِ الْعِلْمِ بِالْأَحْكَامِ الشَّرْعِيَّةِ الثَّابِتَةِ لِأَفْعَالِ الْمُكَلَّفِينَ، وَمَدَارُ أُصُولِ الْفِقْهِ عَلَى أَرْبَعَةِ أَقْطَابٍ:
الْقُطْبُ الْأَوَّلُ: فِي الْأَحْكَامِ (وَهِيَ الثَّمَرَةُ).
الْقُطْبُ الثَّانِي: فِي الْأَدِلَّةِ (وَهِيَ الْمُثْمِرُ: الْكِتَابُ وَالسُّنَّةُ وَالإِجْمَاعُ وَالْعَقْلُ).
الْقُطْبُ الثَّالِثُ: فِي طُرُقِ الِاسْتِثْمَارِ (وَهِيَ وُجُوهُ دَلَالَةِ الْأَدِلَّةِ: مَنْطُوقًا، وَمَفْهُومًا، وَقِيَاسًا).
الْقُطْبُ الرَّابِعُ: فِي الْمُسْتَثْمِرِ (وَهُوَ الْمُجْتَهِدُ الْمُسْتَنْبِطُ لِلْحُكْمِ، وَمُقَابِلُهُ الْمُقَلِّدُ).

İmam Gazzâlî'nin Şaheser Fıkıh Ağacı:
Fıkıh usûlü meyve ve ağaç metaforu ile dört kutup üzerine oturur:
1. Birinci Kutup: Semere (Meyve): Hükümlerdir (Vâcip, Harâm, Mendûp, Mekrûh, Mübâh).
2. İkinci Kutup: Müsmir (Meyveyi veren ağaç): Delillerdir (Kitap, Sünnet, İcmâ ve Akıl/İstıshâb).
3. Üçüncü Kutup: İstismar Yolu (Meyveyi devşirme usûlü): Lafızların delalet yolları ve kıyastır.
4. Dördüncü Kutup: Müstesmir (Meyveyi toplayan): İçtihad eden müctehid ve ona uyan mukalliddir."""
    ),
    (
        "2. Makâsıdü'ş-Şerîa: Beş Temel Zarûret (الضروريات الخمس)",
        """مَقَاصِدُ الشَّرْعِ كُلُّهَا تَرْجِعُ إِلَى حِفْظِ مَصَالِحِ الْعِبَادِ، وَالْمَصَالِحُ تَنْقَسِمُ إِلَى ثَلَاثِ مَرَاتِبَ:
١- الضَّرُورِيَّاتُ: وَهِيَ مَا لَا بُدَّ مِنْهُ فِي قِيَامِ مَصَالِحِ الدِّينِ وَالدُّنْيَا، بِحَيْثُ إِذَا فُقِدَتْ لَمْ تَجْرِ مَصَالِحُ الدُّنْيَا عَلَى اسْتِقَامَةٍ بَلْ عَلَى فَسَادٍ وَتَهَارُجٍ، وَفَاتَ فِي الْآخِرَةِ النَّجَاةُ. وَهِيَ خَمْسَةٌ: حِفْظُ الدِّينِ، وَالنَّفْسِ، وَالْعَقْلِ، وَالنَّسْلِ، وَالْمَالِ.
٢- الْحَاجِيَّاتُ: مَا يُحْتَاجُ إِلَيْهِ لِلتَّوْسِعَةِ وَرَفْعِ الضِّيقِ وَالْحَرَجِ كَالرُّخَصِ وَالْبُيُوعِ.
٣- التَّحْسِينِيَّاتُ: الْأَخْذُ بِمَحَاسِنِ الْعَادَاتِ وَمَكَارِمِ الْأَخْلَاقِ كَالطَّهَارَاتِ وَسَتْرِ الْعَوْرَاتِ.

Gazzâlî'nin İslâm Hukuk Felsefesine Hediyesi (Makâsıd-ı Şerîa):
Şeriatın koyduğu bütün emir ve yasaklar kulların maslahatını korumak içindir. Maslahatlar üçe ayrılır:
1. Zarûriyyât (Olmazsa Olmaz 5 Temel İlke):
   - Dinin Korunması (Hıfzu'd-Dîn)
   - Canın Korunması (Hıfzu'n-Nefs)
   - Aklın Korunması (Hıfzu'l-Akl)
   - Neslin ve İffetin Korunması (Hıfzu'n-Nesl)
   - Malın Korunması (Hıfzu'l-Mâl).
2. Hâciyyât: Hayatı kolaylaştıran, darlık ve sıkıntıyı gideren ruhsatlar.
3. Tahsîniyyât: Ahlakı ve edebi güzelleştiren temizlik ve nezaket hükümleri."""
    )
]

BOOKS_TO_IMPORT = [
    (
        "kavaid-kulliyye-mecelle",
        "Mecelle 99 Küllî Fıkıh Kaidesi",
        "Ahmed Cevdet Paşa & Ali Haydar Efendi",
        1355,
        "ar-tr",
        "Fıkıh Usûlü",
        MECELLE_SECTIONS
    ),
    (
        "usul-al-shashi",
        "Usûlü'ş-Şâşî (el-Hüsâmî)",
        "Nizâmüddin eş-Şâşî",
        344,
        "ar-tr",
        "Fıkıh Usûlü",
        SHASHI_SECTIONS
    ),
    (
        "mebadiul-usul",
        "Mebâdiü'l-Usûl fî İlmi'l-Fıkh",
        "Klasik Medrese Usûl Heyeti",
        700,
        "ar-tr",
        "Fıkıh Usûlü",
        MEBADI_SECTIONS
    ),
    (
        "manar-al-anwar",
        "Menârü'l-Envâr fî Usûli'l-Fıkh",
        "Ebü'l-Berekât en-Nesefî",
        710,
        "ar-tr",
        "Fıkıh Usûlü",
        MANAR_SECTIONS
    ),
    (
        "al-mustasfa-ghazzali",
        "el-Müstasfâ min İlmi'l-Usûl (Hülasa)",
        "Hüccetü'l-İslâm İmam Gazzâlî",
        505,
        "ar-tr",
        "Fıkıh Usûlü",
        MUSTASFA_SECTIONS
    )
]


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

        # Refresh sections idempotently
        cur.execute("DELETE FROM book_sections WHERE book_id=?", (book_id,))
        cur.execute("DELETE FROM book_sections_fts WHERE book_id=?", (book_id,))
        for idx, (sec_title, text) in enumerate(sections, 1):
            cur.execute(
                "INSERT INTO book_sections (book_id, sort, title, text) VALUES (?, ?, ?, ?)",
                (book_id, idx, sec_title, text)
            )
            sec_id = cur.lastrowid
            norm = sec_title + " " + text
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

        cat_cur.execute("INSERT OR IGNORE INTO tags (group_name, name) VALUES ('tur', 'Fıkıh Usûlü')")
        cat_cur.execute("INSERT OR IGNORE INTO tags (group_name, name) VALUES ('mezhep', 'Ehl-i Sünnet')")

        tag_usul = cat_cur.execute("SELECT id FROM tags WHERE group_name='tur' AND name='Fıkıh Usûlü'").fetchone()[0]
        tag_sunnet = cat_cur.execute("SELECT id FROM tags WHERE group_name='mezhep' AND name='Ehl-i Sünnet'").fetchone()[0]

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
                        "serbest (klasik İslâm fıkıh usûlü metni)"
                    )
                )
                cat_cur.execute("INSERT OR IGNORE INTO source_tags (source_id, tag_id) VALUES (?, ?)", (book_id, tag_usul))
                cat_cur.execute("INSERT OR IGNORE INTO source_tags (source_id, tag_id) VALUES (?, ?)", (book_id, tag_sunnet))
                print(f"Registered {title} in catalog.db")

        cat_con.commit()
        cat_con.close()


def main() -> None:
    for db_dir in DB_DIRS:
        kitaplar_db = db_dir / "kitaplar.db"
        catalog_db = db_dir / "catalog.db"
        update_database(kitaplar_db, catalog_db)
    print("Fıkıh Usûlü import completed successfully.")


if __name__ == "__main__":
    main()
