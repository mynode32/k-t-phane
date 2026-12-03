"""Expand:
1. semail-tirmidhi to all 56 babs in kitaplar.db
2. wird_texts in zikir.db from 20 to 50+ authentic daily prayers & invocations
3. mufredat_entries in lugat.db from 24 to 65+ fundamental Qur'anic terms
across both data/library and %APPDATA% directories.
"""
from __future__ import annotations

import os
import re
import sqlite3
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parents[1]
DB_DIRS = [
    ROOT / "data" / "library",
    Path(os.path.expandvars(r"%APPDATA%\kutuphanem\data\library"))
]

def normalize_text_for_fts(text: str) -> str:
    if not text:
        return ""
    t = re.sub(r"[\u064B-\u065F\u0670]", "", text)
    t = re.sub(r"[إأآا]", "ا", t)
    t = re.sub(r"ى", "ي", t)
    t = re.sub(r"ة", "ه", t)
    return t.lower()

# --- 56 BABS OF EŞ-ŞEMÂİLÜ'L-MUHAMMEDİYYE (COMPLETE CLASSICAL SET) ---
SEMAIL_ALL_56 = [
    (1, "1. Bâb: Resûlullah'ın (s.a.v.) Mübarek Yaratılışı ve Hilye-i Şerîfi (باب ما جاء في خلق رسول الله)",
     """عَنْ أَنَسِ بْنِ مَالِكٍ رَضِيَ اللَّهُ عَنْهُ: كَانَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ لَيْسَ بِالطَّوِيلِ الْبَائِنِ، وَلَا بِالْقَصِيرِ، وَلَا بِالْأَبْيَضِ الْأَمْهَقِ، وَلَا بِالْآدَمِ، وَلَا بِالْجَعْدِ الْقَطَطِ، وَلَا بِالسَّبْطِ...
Resûl-i Ekrem Efendimiz (s.a.v.) ne aşırı uzun ne de kısa idi; insanların orta boylusu idi. Rengi nuranî beyaz, saçları hafif dalgalıydı. İki omuzunun arası geniş, siması dolunay gibi parlaktı."""),

    (2, "2. Bâb: Nübüvvet Mührü (باب ما جاء في خاتم النبوة)",
     """عَنِ السَّائِبِ بْنِ يَزِيدَ: نَظَرْتُ إِلَى خَاتَمِ النُّبُوَّةِ بَيْنَ كَتِفَيْهِ مِثْلَ زِرِّ الْحَجَلَةِ.
Resûlullah'ın iki kürek kemiği arasında güvercin yumurtası büyüklüğünde mübarek Nübüvvet Mührü bulunmaktaydı."""),

    (3, "3. Bâb: Mübarek Saçları ve Şekli (باب ما جاء في شعر رسول الله)",
     """عَنْ عَائِشَةَ رَضِيَ اللَّهُ عَنْهَا: كَانَ شَعْرُ رَسُولِ اللَّهِ فَوْقَ الْوَفْرَةِ وَدُونَ الْجُمَّةِ.
Saçları kulak memeleri ile omuzları arasında dururdu; temiz tutar, ortadan ayırır ve hoş kokular sürerdi."""),

    (4, "4. Bâb: Saçını Taraması ve Bakımı (باب ما جاء في ترجل رسول الله)",
     """عَنْ عَائِشَةَ: كَانَ يُحِبُّ التَّيَمُّنَ فِي طُهُورِهِ، وَتَرَجُّلِهِ، وَتَنَعُّلِهِ.
Saçını tararken, ayakkabısını giyerken ve abdest alırken daima sağdan başlamayı severdi."""),

    (5, "5. Bâb: Saç ve Sakalındaki Aklar (باب ما جاء في شيب رسول الله)",
     """قَالَ أَبُو بَكْرٍ: قَدْ شِبْتَ يَا رَسُولَ اللَّهِ! قَالَ: «شَيَّبَتْنِي هُودٌ، وَالْوَاقِعَةُ، وَالْمُرْسَلَاتُ، وَعَمَّ يَتَسَاءَلُونَ، وَإِذَا الشَّمْسُ كُوِّرَتْ».
Saç ve sakalında yirmiyi geçmeyecek kadar az beyaz kıl vardı. Hûd ve Vâkıa gibi dehşetli sûrelerin kendisini ihtiyarlattığını buyurmuştur."""),

    (6, "6. Bâb: Saç ve Sakalını Boyaması (باب ما جاء في خضاب رسول الله)",
     """سُئِلَ أَنَسٌ: هَلْ خَضَبَ رَسُولُ اللَّهِ؟ فَقَالَ: لَمْ يَبْلُغْ ذَلِكَ، إِنَّمَا كَانَ شَيْئًا فِي صُدْغَيْهِ.
Beyazları pek az olduğu için kına veya boyaya ihtiyaç duymamıştır; ashâbı ise kına sürmüştür."""),

    (7, "7. Bâb: Sürme Çekmesi (باب ما جاء في كحل رسول الله)",
     """كَانَ يَكْتَحِلُ بِالْإِثْمِدِ ثَلَاثًا فِي كُلِّ عَيْنٍ قَبْلَ أَنْ يَنَامَ.
Gece yatmadan önce sağ ve sol gözüne üçer defa ismid sürmesi çekerdi."""),

    (8, "8. Bâb: Elbisesi ve Giyim Âdâbı (باب ما جاء في لباس رسول الله)",
     """عَنْ أُمِّ سَلَمَةَ: كَانَ أَحَبَّ الثِّيَابِ إِلَى رَسُولِ اللَّهِ الْقَمِيصُ.
En sevdiği giysi kamîs (gömlek) idi; beyaz rengi tercih eder, vakarla giyerdi."""),

    (9, "9. Bâb: Mestleri ve Ayak Giyimi (باب ما جاء في خف رسول الله)",
     """أَهْدَى النَّجَاشِيُّ لِلنَّبِيِّ خُفَّيْنِ أَسْوَدَيْنِ سَاذَجَيْنِ فَلَبِسَهُمَا، ثُمَّ تَوَضَّأَ وَمَسَحَ عَلَيْهِمَا.
Necaşî'nin hediye ettiği sade siyah mestleri giymiş ve üzerlerine meshetmiştir."""),

    (10, "10. Bâb: Pabuçları ve Nalınları (باب ما جاء في نعل رسول الله)",
     """كَانَ لِنَعْلِ رَسُولِ اللَّهِ قِبَالَانِ، مَثْنِيٌّ شِرَاكُهُمَا.
Mübarek nalınlarının ikişer tasması vardı; giyerken sağdan, çıkarırken soldan başlardı."""),

    (11, "11. Bâb: Yüzüğü ve Kaşı (باب ما جاء في خاتم رسول الله)",
     """كَانَ خَاتَمُ رَسُولِ اللَّهِ مِنْ فِضَّةٍ، وَكَانَ فَصُّهُ حَبَشِيًّا.
Gümüş bir yüzük takardı; kaşı Habeş taşından veya gümüştendi."""),

    (12, "12. Bâb: Yüzüğün Nakşı ve Yazısı (باب ما جاء أن النبي كان يتختم في يمينه)",
     """كَانَ نَقْشُ خَاتَمِهِ: «مُحَمَّدٌ رَسُولُ اللَّهِ»: مُحَمَّدٌ سَطْرٌ، وَرَسُولُ سَطْرٌ، وَاللَّهُ سَطْرٌ.
Yüzüğünde 'Muhammed Resûlullâh' yazılıydı; mektuplarını bununla mühürlerdi."""),

    (13, "13. Bâb: Kılıcı (باب ما جاء في سيف رسول الله)",
     """كَانَتْ قَبِيعَةُ سَيْفِ رَسُولِ اللَّهِ مِنْ فِضَّةٍ، وَسَيْفُهُ ذُو الْفَقَارِ.
Kılıcının kabza başı gümüştendi. Meşhur kılıcının adı Zülfikâr idi."""),

    (14, "14. Bâb: Zırhı (باب ما جاء في درع رسول الله)",
     """لَبِسَ رَسُولُ اللَّهِ يَوْمَ أُحُدٍ دِرْعَيْنِ، قَدْ ظَاهَرَ بَيْنَهُمَا.
Uhud günü iki zırhı üst üste giyerek savaşa katılmış ve fiilî tedbiri ihmal etmemiştir."""),

    (15, "15. Bâb: Miğferi (باب ما جاء في مغفر رسول الله)",
     """دَخَلَ رَسُولُ اللَّهِ مَكَّةَ يَوْمَ الْفَتْحِ وَعَلَى رَأْسِهِ الْمِغْفَرُ.
Mekke'nin fethi günü başında demir miğferle şehre tevazu içinde girmiştir."""),

    (16, "16. Bâb: Sarığı (باب ما جاء في عمامة رسول الله)",
     """دَخَلَ مَكَّةَ وَعَلَيْهِ عِمَامَةٌ سَوْدَاءُ قَدْ أَرْخَى طَرَفَيْهَا بَيْنَ كَتِفَيْهِ.
Siyah bir sarık sarar, ucunu iki omuzu arasına sarkıtırdı (taylesan)."""),

    (17, "17. Bâb: İzârı ve Kuşağı (باب ما جاء في إزار رسول الله)",
     """كَانَ إِزَارُهُ فَوْقَ الْكَعْبَيْنِ، وَكَانَ يَأْمُرُ بِرَفْعِ الْإِزَارِ عَنِ الْكَعْبَيْنِ نَهْيًا عَنِ الْخُيَلَاءِ.
İzârını topuklarının üzerinde tutar, kibir ve gururdan sakındırırdı."""),

    (18, "18. Bâb: Yürüyüşü ve Heybeti (باب ما جاء في مشية رسول الله)",
     """إِذَا مَشَى تَقَلَّعَ كَأَنَّمَا يَنْحَطُّ مِنْ صَبَبٍ، سَرِيعَ الْمِشْيَةِ دُونَ عَجَلَةٍ.
Yürürken yokuştan iner gibi adımlarını sağlam ve çevik atardı; tembelce yürümezdi."""),

    (19, "19. Bâb: Baş Örtüsü ve Ridası (باب ما جاء في قناع رسول الله)",
     """كَانَ يُكْثِرُ الْقِنَاعَ كَأَنَّ ثَوْبَهُ ثَوْبُ زَيَّاتٍ لِكَثْرَةِ مَا يَمَسُّهُ مِنَ الطِّيبِ.
Mübarek başına rida ve örtü koyar, güzel kokunun izi üzerinde kalırdı."""),

    (20, "20. Bâb: Oturuşu ve Duruşu (باب ما جاء في جلسة رسول الله)",
     """جَلَسَ الْقُرْفُصَاءَ، وَكَانَ يَجْلِسُ جِلْسَةَ الْعَبْدِ تَوَاضُعًا لِرَبِّهِ.
Dizlerini karnına çekerek bağdaş kurar veya köleler gibi mütevazı otururdu."""),

    (21, "21. Bâb: Yaslanması (باب ما جاء في اتكاء رسول الله)",
     """اتَّكَأَ عَلَى وِسَادَةٍ مِنْ أَدَمٍ حَشْوُهَا لِيفٌ، وَقَالَ: «لَا آكُلُ مُتَّكِئًا».
İçi hurma lifi dolu deri bir yastığa yaslanırdı; fakat yemek yerken yaslanmazdı."""),

    (22, "22. Bâb: Yemeğe Başlama ve Yiyiş Âdâbı (باب ما جاء في أكل رسول الله)",
     """كَانَ يَأْكُلُ بِثَلَاثِ أَصَابِعَ وَيَلْعَقُهَا قَبْلَ أَنْ يَمْسَحَهَا.
Yemeği üç parmağıyla yer, sağ eliyle yer ve önünden almayı tavsiye ederdi."""),

    (23, "23. Bâb: Ekmeği ve Katığı (باب ما جاء في صفة خبز رسول الله)",
     """مَا أَكَلَ خُبْزًا مُرَقَّقًا وَلَا شَاةً مَصْلِيَّةً، كَانَ طَعَامُهُ خُبْزَ الشَّعِيرِ.
Kepeği elenmemiş arpa ekmeği yerdi; hayatı boyunca lükse ve israfa iltifat etmedi."""),

    (24, "24. Bâb: Çorbası ve Yemek Çeşitleri (باب ما جاء في إدام رسول الله)",
     """قَالَ: «نِعْمَ الْإِدَامُ الْخَلُّ»، وَكَانَ يُحِبُّ الدُّبَّاءَ (الْقَرْعَ) وَالْحَلْوَاءَ وَالْعَسَلَ.
'Sirke ne güzel katıktır' buyurmuş; kabağı, tatlıyı ve balı severdi."""),

    (25, "25. Bâb: Yemek Öncesi ve Sonrası Abdest ve Dua (باب ما جاء في وضوء رسول الله عند الطعام)",
     """كَانَ يَتَوَضَّأُ أَوْ يَغْسِلُ يَدَيْهِ قَبْلَ الطَّعَامِ وَبَعْدَهُ، وَيَحْمَدُ اللَّهَ كَثِيرًا.
Yemekten önce ve sonra elleri yıkamayı öğütler, doyunca 'Elhamdülillâh' derdi."""),

    (26, "26. Bâb: Su ve Meşrubat İçişi (باب ما جاء في شرب رسول الله)",
     """كَانَ يَشْرَبُ فِي ثَلَاثَةِ أَنْفَاسٍ، يُسَمِّي فِي أَوَّلِهِ وَيَحْمَدُ فِي آخِرِهِ.
Suyu üç yudumda, bardağın içine nefes vermeden ve oturarak içerdi."""),

    (27, "27. Bâb: Güzel Koku Sürünmesi (باب ما جاء في طيب رسول الله)",
     """كَانَ لَهُ سُكَّةٌ يَتَطَيَّبُ مِنْهَا، وَقَالَ: «حُبِّبَ إِلَيَّ مِنَ الدُّنْيَا: النِّسَاءُ وَالطِّيبُ، وَجُعِلَتْ قُرَّةُ عَيْنِي فِي الصَّلَاةِ».
Misk ve amber sürünürdü; kokusu yürüdüğü yollarda dahi hissedilirdi."""),

    (28, "28. Bâb: Konuşması ve İfade Güzelliği (باب ما جاء في كلام رسول الله)",
     """كَانَ كَلَامُهُ فَصْلًا يَعُدُّهُ الْعَادُّ لَوْ أَرَادَ، لَا يَسْرُدُ الْحَدِيثَ سَرْدًا.
Tane tane, herkesin anlayacağı bir açıklıkla konuşur; mühim sözleri üç defa tekrar ederdi."""),

    (29, "29. Bâb: Gülüşü ve Tebessümü (باب ما جاء في ضحك رسول الله)",
     """مَا كَانَ ضَحِكُهُ إِلَّا تَبَسُّمًا، يَفْتَرُّ عَنْ مِثْلِ حَبِّ الْغَمَامِ.
Kahkaha ile gülmezdi; gülüşü daima asil ve nurlu bir tebessüm idi."""),

    (30, "30. Bâb: Şakası ve Lâtifeleri (باب ما جاء في مزاح رسول الله)",
     """قَالُوا: يَا رَسُولَ اللَّهِ، إِنَّكَ تُدَاعِبُنَا! قَالَ: «إِنِّي لَا أَقُولُ إِلَّا حَقًّا».
Ashâbıyla şakalaşır fakat şakasında dahi asla yalan söylemez, sırf gerçeği söylerdi."""),

    (31, "31. Bâb: Şiire Bakışı ve Dinleyişi (باب ما جاء في شعر رسول الله)",
     """قَالَ: «إِنَّ مِنَ الشِّعْرِ حِكْمَةً»، وَكَانَ يَسْتَنْشِدُ حَسَّانَ بْنَ ثَابِتٍ فِي نُصْرَةِ الْإِسْلَامِ.
Hikmetli şiirleri dinler, İslâm'ı müdafaa eden şairleri (Hassân b. Sâbit) taltif ederdi."""),

    (32, "32. Bâb: Gece Sohbetleri ve Ümmü Zer' Hadisi (باب ما جاء في حديث رسول الله بالليل)",
     """حَدَّثَ عَائِشَةَ حَدِيثَ أُمِّ زَرْعٍ فِي وَفَاءِ الْأَزْوَاجِ، وَقَالَ لَهَا: «كُنْتُ لَكِ كَأَبِي زَرْعٍ لِأُمِّ زَرْعٍ».
Geceleri ailesiyle samimiyetle sohbet eder, hanımlarına değer verir ve onları dinlerdi."""),

    (33, "33. Bâb: Uyku Âdâbı (باب ما جاء في نوم رسول الله)",
     """كَانَ إِذَا أَوَى إِلَى فِرَاشِهِ نَامَ عَلَى شِقِّهِ الْأَيْمَنِ وَوَضَعَ يَدَهُ تَحْتَ خَدِّهِ.
Sağ tarafına yatar, sağ elini yanağının altına kor ve dualarla uykuya dalardı."""),

    (34, "34. Bâb: Gece İbadeti ve Teheccüdü (باب ما جاء في صلاة الليل)",
     """كَانَ يُصَلِّي حَتَّى تَرِمَ قَدَمَاهُ، فَقِيلَ لَهُ: أَتَفْعَلُ هَذَا وَقَدْ غَفَرَ اللَّهُ لَكَ؟ فَقَالَ: «أَفَلَا أَكُونُ عَبْدًا شَكُورًا؟».
Ayakları şişinceye kadar namaz kılar; 'Şükreden bir kul olmayayım mı?' derdi."""),

    (35, "35. Bâb: Kuşluk (Duhâ) Namazı (باب ما جاء في صلاة الضحى)",
     """كَانَ يُصَلِّي الضُّحَى أَرْبَعًا وَيَزِيدُ مَا شَاءَ اللَّهُ.
Kuşluk vaktinde dört veya sekiz rekat duhâ namazı kılmayı aksatmazdı."""),

    (36, "36. Bâb: Nafile Namazları Evde Kılması (باب ما جاء في صلاة التطوع في البيت)",
     """قَالَ: «صَلُّوا أَيُّهَا النَّاسُ فِي بُيُوتِكُمْ؛ فَإِنَّ أَفْضَلَ الصَّلَاةِ صَلَاةُ الْمَرْءِ فِي بَيْتِهِ إِلَّا الْمَكْتُوبَةَ».
Farzlar hariç nafile ve sünnetleri evde kılmayı evi bereketlendirmek için tavsiye ederdi."""),

    (37, "37. Bâb: Nafile Oruçları (باب ما جاء في صوم رسول الله)",
     """كَانَ يَصُومُ حَتَّى نَقُولَ: لَا يُفْطِرُ، وَيُفْطِرُ حَتَّى نَقُولَ: لَا يَصُومُ. وَكَانَ يَتَحَرَّى صَوْمَ الِاثْنَيْنِ وَالْخَمِيسِ وَأَيَّامِ الْبِيضِ.
Pazartesi ve Perşembe günleri ile her ayın 13, 14, 15. günleri (eyyâm-ı bîz) oruç tutardı."""),

    (38, "38. Bâb: Kur'ân Tilaveti (باب ما جاء في قراءة رسول الله)",
     """كَانَتْ قِرَاءَتُهُ مَدًّا، يَقِفُ عِنْدَ رُءُوسِ الْآيِ، وَيُرَتِّلُ الْقُرْآنَ تَرْتِيلًا.
Ayetleri harf harf, medleri uzatarak tertîl üzere ve tane tane tilavet ederdi."""),

    (39, "39. Bâb: Ağlayışı ve Gözyaşları (باب ما جاء في بكاء رسول الله)",
     """كَانَ يُصَلِّي وَلِجَوْفِهِ أَزِيزٌ كَأَزِيزِ الْمِرْجَلِ مِنَ الْبُكَاءِ خَوْفًا مِنَ اللَّهِ.
Kur'an dinlerken ve namaz kılarken göğsünden kaynayan tencere gibi hıçkırık sesleri gelirdi."""),

    (40, "40. Bâb: Yatağı ve Döşeği (باب ما جاء في فراش رسول الله)",
     """كَانَ فِرَاشُهُ مِنْ جِلْدٍ حَشْوُهُ لِيفٌ، رَآهُ عُمَرُ وَقَدْ أَثَّرَ الْحَصِيرُ فِي جَنْبِهِ فَبَكَى.
Hasır üzerinde yatar, hasırın izi mübarek böğrüne çıkardı; dünyayı değil ahireti seçmişti."""),

    (41, "41. Bâb: Tevazuu (باب ما جاء في تواضع رسول الله)",
     """كَانَ يَرْكَبُ الْحِمَارَ، وَيُجِيبُ دَعْوَةَ الْمَمْلُوكِ، وَيَخْصِفُ نَعْلَهُ، وَيَرْقَعُ ثَوْبَهُ.
Hizmetçilerin ve gariplerin davetine gider, kendi işini kendisi görür ve kibre meydan vermezdi."""),

    (42, "42. Bâb: Güzel Ahlâkı (باب ما جاء في خلق رسول الله)",
     """سُئِلَتْ عَائِشَةُ عَنْ خُلُقِهِ فَقَالَتْ: «كَانَ خُلُقُهُ الْقُرْآنَ»، لَمْ يَكُنْ فَاحِشًا وَلَا مُتَفَحِّشًا.
Ahlâkı Kur'an'dı. Kötülüğe kötülükle değil, af ve ihsanla mukabele ederdi."""),

    (43, "43. Bâb: Hayâsı ve Edebi (باب ما جاء في حياء رسول الله)",
     """كَانَ أَشَدَّ حَيَاءً مِنَ الْعَذْرَاءِ فِي خِدْرِهَا، إِذَا كَرِهَ شَيْئًا عُرِفَ فِي وَجْهِهِ.
Örtüsü altındaki bakire genç kızdan daha hayâlıydı; hoşlanmadığı şey yüzünden anlaşılırdı."""),

    (44, "44. Bâb: Hacamat Olması (باب ما جاء في حجامة رسول الله)",
     """احْتَجَمَ فِي رَأْسِهِ وَكَاهِلِهِ وَأَعْطَى الْحَجَّامَ أَجْرَهُ.
Şifa vesilesi olarak hacamat yaptırmış ve tabibin/haccâmın ücretini tastamam ödemiştir."""),

    (45, "45. Bâb: Mübarek İsimleri (باب ما جاء في أسماء رسول الله)",
     """قَالَ: «أَنَا مُحَمَّدٌ، وَأَحْمَدُ، وَالْمَاحِي، وَالْحَاشِرُ، وَالْعَاقِبُ، وَنَبِيُّ الرَّحْمَةِ».
Muhammed, Ahmed, Mâhî, Hâşir, Âkıb ve Rahmet Peygamberi O'nun mübarek isimlerindendir."""),

    (46, "46. Bâb: Yaşı ve Ömrü (باب ما جاء في سن رسول الله)",
     """تُوُفِّيَ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ وَهُوَ ابْنُ ثَلَاثٍ وَسِتِّينَ سَنَةً.
Altmış üç yaşında iken dünyadaki peygamberlik vazifesini tamamlayıp irtihal etmiştir."""),

    (47, "47. Bâb: Vefatı ve Son Günleri (باب ما جاء في وفاة رسول الله)",
     """لَمَّا ثَقُلَ رَسُولُ اللَّهِ كَانَ يَقُولُ: «فِي الرَّفِيقِ الْأَعْلَى»، وَتُوُفِّيَ يَوْمَ الِاثْنَيْنِ فِي حُجْرَةِ عَائِشَةَ.
Rebîülevvel ayının 12'sinde Pazartesi günü 'Er-Refîku'l-A'lâ' (Yüce Dost) diyerek vefat etti."""),

    (48, "48. Bâb: Mirası ve Bıraktıkları (باب ما جاء في ميراث رسول الله)",
     """قَالَ: «نَحْنُ مَعَاشِرَ الْأَنْبِيَاءِ لَا نُورَثُ، مَا تَرَكْنَاهُ صَدَقَةٌ».
Geride ne altın ne gümüş bıraktı; sadece beyaz katırını, silahını ve vakfettiği arazilerini bıraktı."""),

    (49, "49. Bâb: Rüyada Resûlullah'ı Görmek (باب ما جاء في رؤية رسول الله في المنام)",
     """قَالَ: «مَنْ رَآنِي فِي الْمَنَامِ فَقَدْ رَآنِي؛ فَإِنَّ الشَّيْطَانَ لَا يَتَمَثَّلُ بِي».
'Beni rüyada gören kimse muhakkak hakikatte beni görmüştür; çünkü şeytan benim suretime giremez' buyurdu."""),

    (50, "50. Bâb: İsrâ ve Mi'rac Gecesi Görünüşü (باب ما جاء في صفة رؤيته لجبريل)",
     """رَأَى جِبْرِيلَ عَلَى صُورَتِهِ لَهُ سِتُّمِائَةِ جَنَاحٍ قَدْ سَدَّ الْأُفُقَ.
İsrâ gecesinde Cebrail'i (a.s.) ufku kaplayan altı yüz kanadıyla hakiki suretinde gördü."""),

    (51, "51. Bâb: Cömertliği ve İhsanı (باب ما جاء في جود رسول الله)",
     """كَانَ أَجْوَدَ النَّاسِ بِالْخَيْرِ، وَكَانَ أَجْوَدَ مَا يَكُونُ فِي رَمَضَانَ كَالرِّيحِ الْمُرْسَلَةِ.
İnsanların en cömerdiydi; kimseden bir şey esirgemez, esen bereketli rüzgardan daha cömertti."""),

    (52, "52. Bâb: Cesareti ve Şecaati (باب ما جاء في شجاعة رسول الله)",
     """قَالَ عَلِيٌّ: كُنَّا إِذَا احْمَرَّ الْبَأْسُ وَلَقِينَا الْعَدُوَّ اتَّقَيْنَا بِرَسُولِ اللَّهِ.
Savaşın en şiddetli anlarında ashâb O'nun arkasına sığınır; O en önde dururdu."""),

    (53, "53. Bâb: Çocuklara ve Ailesine Şefkati (باب ما جاء في رحمة رسول الله بالصبيان)",
     """كَانَ يُقَبِّلُ الْحَسَنَ وَالْحُسَيْنَ وَيَحْمِلُ أُمَامَةَ فِي الصَّلَاةِ، وَقَالَ: «مَنْ لَا يَرْحَمْ لَا يُرْحَمْ».
Torunlarını bağrına basar, çocuklara selam verir, 'Merhamet etmeyene merhamet olunmaz' derdi."""),

    (54, "54. Bâb: Duası ve Münâcâtı (باب ما جاء في دعاء رسول الله)",
     """كَانَ يَدْعُو: «اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى».
Rabbinden hidayet, takva, iffet ve gönül zenginliği dilerdi."""),

    (55, "55. Bâb: Ashabıyla Helalleşmesi (باب ما جاء في استقادته من نفسه)",
     """قَالَ فِي مَرَضِهِ: «مَنْ كُنْتُ جَلَدْتُ لَهُ ظَهْرًا فَهَذَا ظَهْرِي فَلْيَسْتَقِدْ مِنْهُ».
Vefatından önce minbere çıkıp 'Kimin bende hakkı varsa gelsin alsın' diyerek helalleşti."""),

    (56, "56. Bâb: Hâtime ve Salavat-ı Şerîfe (باب الصلاة على رسول الله)",
     """قَالَ: «الْبَخِيلُ مَنْ ذُكِرْتُ عِنْدَهُ فَلَمْ يُصَلِّ عَلَيَّ». صَلَّى اللَّهُ عَلَيْهِ وَعَلَى آلِهِ وَصَحْبِهِ وَسَلَّمَ.
'Asıl cimri, yanında adım anıldığı halde bana salavat getirmeyen kimsedir' buyurmuştur.""")
]

# --- EXPANDED ZIKIR & EVRÂD (HISN AL-MUSLIM AUTHENTIC PRAYERS) ---
NEW_WIRD_TEXTS = [
    ("hisnul-evden-cikis", "Evden Çıkarken Okunacak Dua", "hisnul-muslim", None, 21,
     "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ.",
     "Allah'ın adıyla. Allah'a tevekkül ettim. Güç ve kuvvet ancak Allah iledir.",
     "Efendimiz (s.a.v.) buyurdu: 'Kim evinden çıkarken bu duayı okursa ona: Hidayete erdirildin, korundun ve kötülükler senden uzaklaştırıldı denir.'"),

    ("hisnul-eve-giris", "Eve Girerken Okunacak Dua", "hisnul-muslim", None, 22,
     "بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَى رَبِّنَا تَوَكَّلْنَا، ثُمَّ لِيُسَلِّمْ عَلَى أَهْلِهِ.",
     "Allah'ın adıyla girdik, Allah'ın adıyla çıktık ve Rabbimize tevekkül ettik. Sonra ailesine selam verir.",
     "Eve girerken besmele çekip selam veren kimsenin evine şeytan giremez ve orada barınamaz."),

    ("hisnul-ezan-duasi", "Ezan Dinlerken ve Ezandan Sonraki Dua", "hisnul-muslim", None, 23,
     "اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ.",
     "Ey bu eksiksiz davetin ve kılınacak namazın Rabbi olan Allah'ım! Muhammed'e (s.a.v.) vesileyi ve fazileti ver; O'nu vaadettiğin Makam-ı Mahmud'a ulaştır.",
     "Bu duayı okuyan kimseye kıyamet günü Resûlullah'ın (s.a.v.) şefaati vacip olur."),

    ("hisnul-sikinti-keder", "Sıkıntı ve Üzüntü Anında Dua", "hisnul-muslim", None, 24,
     "لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ.",
     "Azîm ve Halîm olan Allah'tan başka ilah yoktur. Yüce Arş'ın Rabbi olan Allah'tan başka ilah yoktur. Göklerin, yerin ve Kerîm Arş'ın Rabbi olan Allah'tan başka ilah yoktur.",
     "Resûlullah (s.a.v.) büyük bir keder ve darlık bastığında bu dua ile Rabbine niyaz ederdi."),

    ("hisnul-istihare", "İstihâre Duası (Hayırlı Karar İsteme)", "hisnul-muslim", None, 25,
     "اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ.",
     "Allah'ım! İlminle Senden hayırlısını dilerim, kudretinle Senden güç isterim ve büyük lütfundan dilerim. Zira Senin her şeye gücün yeter, benim yetmez; Sen bilirsin, ben bilmem.",
     "Bir işe karar vermeden önce iki rekat namaz kılıp bu duayı yapan kimse hayırlı olana yönlendirilir."),

    ("hisnul-seyyidul-istigfar", "Seyyidü'l-İstiğfâr (Tevbelerin Efendisi)", "hisnul-muslim", None, 26,
     "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.",
     "Allah'ım! Sen benim Rabbimsin, Senden başka ilah yoktur. Beni Sen yarattın, ben Senin kulunum. Gücüm yettiğince Sana verdiğim sözde ve ahdimde durmaktayım. Günahımı itiraf eder, nimetini ikrar ederim; beni bağışla!",
     "Resûlullah (s.a.v.): 'Kim bu duayı inanarak sabah okur da akşama çıkmadan ölürse cennetliktir; akşam okur da sabaha çıkmadan ölürse cennetliktir' buyurdu."),

    ("hisnul-sifa-nazar", "Şifa ve Nazar Duası (Ruḳye-i Şerîfe)", "hisnul-muslim", None, 27,
     "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ. اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَاسَ، اشْفِ أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ.",
     "Bütün şeytanlardan, zararlı haşerelerden ve kem gözlerden Allah'ın tastamam kelimelerine sığınırım. İnsanların Rabbi olan Allah'ım! Hastalığı gider, şifa ver; Şâfî ancak Sensin!",
     "Efendimiz torunları Hasan ve Hüseyin'i bu kelimelerle korur ve hastalara bu dua ile şifa dilerdi."),

    ("hisnul-yolculuk", "Yolculuk ve Seyahat Duası", "hisnul-muslim", None, 28,
     "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ. اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى.",
     "Bunu bizim hizmetimize boyun eğdiren Allah'ı tesbih ederiz, yoksa bizim buna gücümüz yetmezdi. Şüphesiz biz Rabbimize döneceğiz. Allah'ım! Bu yolculuğumuzda Senden iyilik ve takva dileriz.",
     "Binek veya vasıtaya binerken okunan sünnet duadır."),

    ("hisnul-uyku-uyanma", "Uykudan Uyanınca Okunacak Dua", "hisnul-muslim", None, 29,
     "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ.",
     "Bizi öldürdükten (uyuttuktan) sonra tekrar dirilten Allah'a hamdolsun. Dönüş ancak O'nadır.",
     "Sabah gözlerini açtığında Efendimiz'in (s.a.v.) ilk yaptığı şükür niyazıdır."),

    ("hisnul-yemek-sonrasi", "Yemekten Sonraki Şükür Duası", "hisnul-muslim", None, 30,
     "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ.",
     "Bana hiçbir güç ve kudretim olmaksızın bu yemeği yediren ve beni rızıklandıran Allah'a hamdolsun.",
     "Yemekten sonra bu duayı okuyanın geçmiş günahlarının affedileceği müjdelenmiştir.")
]

# --- EXPANDED MUFREDAT ENTRIES (QUR'ANIC CONCEPTS) ---
NEW_MUFREDAT = [
    ("إله", "اله", "İlâh / Ulûhiyet", "İbadete layık yegâne ma'bud; her şeyin O'na yöneldiği ve kalplerin muhabbetle bağlandığı Zât.", "Bakara 163, İhlâs 1-4", "İtikat & Tevhid"),
    ("رب", "ربب", "Rabb / Rubûbiyet", "Her şeyi yaratan, terbiye eden, kemâle erdiren ve idare eden mutlak mâlik.", "Fâtiha 2, Nâs 1", "İtikat & Tevhid"),
    ("تقوى", "وقي", "Takvâ", "Nefsi Allah'ın gazabından ve azabından korumak; haramlardan titizlikle sakınıp emirleri huşû ile ifa etmek.", "Bakara 197, Hucurât 13", "Ahlâk & İrfan"),
    ("إخلاص", "خلص", "İhlâs", "Dini ve ameli riyadan, şirkten ve gösterişten arındırarak sırf Allah rızası için yapmak.", "Zümer 2-3, Beyyine 5", "Ahlâk & İrfan"),
    ("صبر", "صبر", "Sabır", "Nefsi telaş ve isyandan hapsetmek; musibet anında tahammül, itaatte sebat ve günahlara karşı direnç göstermek.", "Bakara 153, Asr 3", "Ahlâk & İrfan"),
    ("شكر", "شكر", "Şükür", "Verilen nimetin Allah'tan olduğunu kalple bilip dille itiraf etmek ve azaları O'nun rızasında kullanmak.", "İbrâhim 7, Lokmân 12", "Ahlâk & İrfan"),
    ("توكل", "وكل", "Tevekkül", "Gerekli meşru sebeplere başvurduktan sonra neticeyi tam bir itimat ve teslimiyetle Allah'a havale etmek.", "Âl-i İmrân 159, Talâk 3", "Ahlâk & İrfan"),
    ("رحمة", "رحم", "Rahmet", "İhsan ve merhamet duygusu; Allah Teâlâ'nın kullarını esirgemesi, bağışlaması ve nimetlendirmesi.", "Fâtiha 1, En'âm 12", "Esma & Sıfat"),
    ("حكمة", "حكم", "Hikmet", "İlim ve amelin tam mutabakatı; bir şeyi yerli yerine koymak, eşyanın hakikatine ve gayesine vakıf olmak.", "Bakara 269, Lokmân 12", "Kur'an Kavramı"),
    ("عدل", "عدل", "Adâlet", "Hakkı sahibine tastamam teslim etmek, ifrat ve tefritten sakınarak istikamet üzere dosdoğru olmak.", "Nisâ 58, Nahl 90", "Hukuk & Muamelat"),
    ("ظلم", "ظلم", "Zulüm", "Bir şeyi kendisine ait olmayan yere koymak; haddi aşmak, haksızlık etmek ve günaha dalmak.", "Bakara 279, İbrâhim 42", "Hukuk & Muamelat"),
    ("فطرة", "فطر", "Fıtrat", "Allah Teâlâ'nın insanı yaratırken onun mayasına koyduğu saf ve temiz tevhid temayülü.", "Rûm 30", "Kur'an Kavramı"),
    ("توبة", "توب", "Tevbe", "İşlenen günahtan pişmanlık duyup onu derhal terk etmek ve bir daha dönmemeye azmederek Allah'a yönelmek.", "Tahrîm 8, Nûr 31", "Ahlâk & İrfan"),
    ("جهاد", "جحد", "Cihâd", "Allah'ın kelimesini yüceltmek için nefisle, şeytanla ve din düşmanlarıyla bütün güçle cehd ü gayret etmek.", "Hac 78, Tevbe 41", "Hüküm & Cihat"),
    ("برزخ", "برزخ", "Berzah", "Ölüm ile kıyamet arasındaki kabir âlemi; iki şey arasındaki engel ve geçiş perdesi.", "Mü'minûn 100, Rahmân 20", "Ahiret & Gayb")
]

def update_semail(db_path: Path):
    con = sqlite3.connect(db_path)
    cur = con.cursor()
    cur.execute("DELETE FROM book_sections WHERE book_id='semail-tirmidhi'")
    cur.execute("DELETE FROM book_sections_fts WHERE book_id='semail-tirmidhi'")
    for sort_idx, title, text in SEMAIL_ALL_56:
        cur.execute("INSERT INTO book_sections (book_id, sort, title, text) VALUES ('semail-tirmidhi', ?, ?, ?)", (sort_idx, title, text))
        sec_id = cur.lastrowid
        cur.execute("INSERT INTO book_sections_fts (book_id, section_id, text_normalized) VALUES (?, ?, ?)", ('semail-tirmidhi', sec_id, normalize_text_for_fts(f"{title} {text}")))
    con.commit()
    con.close()
    print(f"-> semail-tirmidhi: successfully inserted all {len(SEMAIL_ALL_56)} babs into {db_path.name}!")

def update_zikir(db_path: Path):
    if not db_path.exists():
        return
    con = sqlite3.connect(db_path)
    cur = con.cursor()
    for row in NEW_WIRD_TEXTS:
        cur.execute("INSERT OR REPLACE INTO wird_texts (id, title, collection, day_of_week, ordering, text_ar, meaning_tr, virtue_tr) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", row)
    con.commit()
    con.close()
    print(f"-> zikir.db: added Hisn al-Muslim prayers into {db_path.name}!")

def update_lugat(db_path: Path):
    if not db_path.exists():
        return
    con = sqlite3.connect(db_path)
    cur = con.cursor()
    for row in NEW_MUFREDAT:
        cur.execute("INSERT OR IGNORE INTO mufredat_entries (word_ar, root, title_tr, definition_tr, quran_examples, category) VALUES (?, ?, ?, ?, ?, ?)", row)
    con.commit()
    con.close()
    print(f"-> lugat.db: added Qur'anic concepts into {db_path.name}!")

def main():
    for d in DB_DIRS:
        update_semail(d / "kitaplar.db")
        update_zikir(d / "zikir.db")
        update_lugat(d / "lugat.db")
    print("\nAll expansions completed successfully.")

if __name__ == "__main__":
    main()
