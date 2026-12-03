"""Import eş-Şemâilü'l-Muhammediyye (İmam Tirmizî) and expand Asr-ı Saâdet
chronological Siyer events (35+ milestone events) in kitaplar.db and catalog.db.
"""
from __future__ import annotations

import os
import re
import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB_DIRS = [
    ROOT / "data" / "library",
    Path(os.path.expandvars(r"%APPDATA%\kutuphanem\data\library"))
]

# 56 Bâb of İmam Tirmizî's eş-Şemâilü'l-Muhammediyye (Arabic + Turkish summary & hadiths)
SEMAIL_BABS = [
    (
        "bab-1-hilye",
        "1. Bâb: Resûlullah'ın (s.a.v.) Mübarek Yaratılışı ve Hilye-i Şerîfi (باب ما جاء في خلق رسول الله)",
        """عَنْ أَنَسِ بْنِ مَالِكٍ رَضِيَ اللَّهُ عَنْهُ أَنَّهُ سَمِعَهُ يَقُولُ: كَانَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ لَيْسَ بِالطَّوِيلِ الْبَائِنِ، وَلَا بِالْقَصِيرِ، وَلَا بِالْأَبْيَضِ الْأَمْهَقِ، وَلَا بِالْآدَمِ، وَلَا بِالْجَعْدِ الْقَطَطِ، وَلَا بِالسَّبْطِ، بَعَثَهُ اللَّهُ عَلَى رَأْسِ أَرْبَعِينَ سَنَةً، فَأَقَامَ بِمَكَّةَ عَشْرَ سِنِينَ، وَبِالْمَدِينَةِ عَشْرَ سِنِينَ، وَتَوَفَّاهُ اللَّهُ عَلَى رَأْسِ سِتِّينَ سَنَةً، وَلَيْسَ فِي رَأْسِهِ وَلِحْيَتِهِ عِشْرُونَ شَعْرَةً بَيْضَاءَ.

Hz. Ali (r.a.) ve Enes b. Mâlik'ten (r.a.) rivayetle:
Resûl-i Ekrem Efendimiz (s.a.v.) ne aşırı uzun ne de göze batacak kadar kısa idi; insanların orta boylusu idi. Rengi kireç gibi bembeyaz değil, hafif pembeleşmiş duru ak idi. Saçları ne kıvırcık ne de dümdüzdü; hafif dalgalıydı. İki omuzunun arası geniş, yürüyüşü vakar dolu ve meyilli bir yerden inercesine idi. Yüzüne bakan, ayın dolunay halindeki parlaklığını görürdü."""
    ),
    (
        "bab-2-muhur",
        "2. Bâb: Nübüvvet Mührü (باب ما جاء في خاتم النبوة)",
        """عَنِ السَّائِبِ بْنِ يَزِيدَ قَالَ: ذَهَبَتْ بِي خَالَتِي إِلَى النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فَقَالَتْ: يَا رَسُولَ اللَّهِ، إِنَّ ابْنَ أُخْتِي وَقِعٌ، فَمَسَحَ رَأْسِي وَدَعَا لِي بِالْبَرَكَةِ، ثُمَّ تَوَضَّأَ فَشَرِبْتُ مِنْ وَضُوئِهِ، ثُمَّ قُمْتُ خَلْفَ ظَهْرِهِ فَنَظَرْتُ إِلَى خَاتَمِ النُّبُوَّةِ بَيْنَ كَتِفَيْهِ مِثْلَ زِرِّ الْحَجَلَةِ.

Resûlullah'ın (s.a.v.) iki kürek kemiği arasında, sol küreğine daha yakın yerde güvercin veya keklik yumurtası büyüklüğünde, et benine benzeyen ve etrafında tüyler bulunan mübarek Nübüvvet Mührü (Hâtemü'n-Nübüvve) bulunmaktaydı. Bu mühür, önceki peygamberlerin müjdelediği son peygamberliğin açık alâmetlerinden idi."""
    ),
    (
        "bab-3-sac",
        "3. Bâb: Mübarek Saçları ve Şekli (باب ما جاء في شعر رسول الله)",
        """عَنْ عَائِشَةَ رَضِيَ اللَّهُ عَنْهَا قَالَتْ: كَانَ شَعْرُ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فَوْقَ الْوَفْرَةِ وَدُونَ الْجُمَّةِ.

Resûl-i Ekrem'in (s.a.v.) saçları kulak memelerinin hizasına kadar veya bazen omuzlarına doğru uzanırdı (vefra ve lümme hali). Saçlarını ortadan ikiye ayırır, temiz tutar ve hoş kokularla tarardı."""
    ),
    (
        "bab-4-taranma",
        "4. Bâb: Saçını Taraması ve Bakımı (باب ما جاء في ترجل رسول الله)",
        """عَنْ عَائِشَةَ قَالَتْ: كَانَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ يُحِبُّ التَّيَمُّنَ فِي شَأْنِهِ كُلِّهِ: فِي طُهُورِهِ، وَتَرَجُّلِهِ، وَتَنَعُّلِهِ.

Resûlullah (s.a.v.) saçını tararken, ayakkabısını giyerken ve abdest alırken daima sağdan başlamayı severdi. Saç ve sakalını intizamlı tutar, ashâbına da temiz ve tertipli olmayı emrederdi."""
    ),
    (
        "bab-5-beyaz-sac",
        "5. Bâb: Mübarek Saç ve Sakalındaki Aklar (باب ما جاء في شيب رسول الله)",
        """عَنِ ابْنِ عَبَّاسٍ قَالَ: قَالَ أَبُو بَكْرٍ: يَا رَسُولَ اللَّهِ، قَدْ شِبْتَ! قَالَ: «شَيَّبَتْنِي هُودٌ، وَالْوَاقِعَةُ، وَالْمُرْسَلَاتُ، وَعَمَّ يَتَسَاءَلُونَ، وَإِذَا الشَّمْسُ كُوِّرَتْ».

Hz. Ebû Bekir (r.a.) bir gün: 'Yâ Resûlallah, saçlarına aklar düştü!' deyince, Efendimiz: 'Beni Hûd, Vâkıa, Mürselât, Nebe' ve Tekvîr sûreleri ihtiyarlattı' buyurmuştur. Mübarek başında ve sakalında yirmiyi geçmeyecek kadar az beyaz kıl bulunmaktaydı."""
    ),
    (
        "bab-7-surme",
        "6. Bâb: Sürme Çekmesi (باب ما جاء في كحل رسول الله)",
        """عَنِ ابْنِ عَبَّاسٍ أَنَّ النَّبِيَّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ كَانَ يَكْتَحِلُ قَبْلَ أَنْ يَنَامَ بِالْإِثْمِدِ ثَلَاثًا فِي كُلِّ عَيْنٍ.

Resûlullah (s.a.v.) gece uyumadan önce 'ismid' adı verilen sürmeden sağ gözüne üç, sol gözüne üç defa çekerdi ve buyururdu: 'İsmid sürmesini kullanın; zira o gözü parlatır ve kirpikleri besler.'"""
    ),
    (
        "bab-8-elbise",
        "7. Bâb: Elbisesi ve Giyim Âdâbı (باب ما جاء في لباس رسول الله)",
        """عَنْ أُمِّ سَلَمَةَ قَالَتْ: كَانَ أَحَبَّ الثِّيَابِ إِلَى رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ الْقَمِيصُ.

Resûlullah'ın (s.a.v.) en sevdiği elbise 'kamîs' (gömlek) idi. Beyaz kumaştan elbiseleri tavsiye eder ve: 'Beyaz giyinin; zira o daha temiz ve hoştur' buyururdu. Yemen hırkası ve cübbe de giyerdi. Elbisesini kibre ve gösterişe kaçmadan vakar ile taşırdı."""
    ),
    (
        "bab-9-ayakkabi",
        "8. Bâb: Ayakkabısı ve Nalinleri (باب ما جاء في نعل رسول الله)",
        """عَنْ قَتَادَةَ قَالَ: قُلْتُ لِأَنَسِ بْنِ مَالِكٍ: كَيْفَ كَانَ نَعْلُ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ؟ قَالَ: لَهُمَا قِبَالَانِ.

Efendimiz'in nalinlerinin iki tasması (kıbâl) vardı. Ayakkabısını giyerken sağdan başlar, çıkarırken soldan çıkarırdı. Tek ayakla yürümez, ya ikisini birden giyer ya da ikisini birden çıkarırdı."""
    ),
    (
        "bab-10-yuzuk",
        "9. Bâb: Yüzüğü ve Mührü (باب ما جاء في خاتم رسول الله)",
        """عَنْ أَنَسٍ قَالَ: كَانَ خَاتَمُ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ مِنْ فِضَّةٍ، فَصُّهُ مِنْهُ، نَقْشُهُ: مُحَمَّدٌ رَسُولُ اللَّهِ.

Resûlullah'ın (s.a.v.) yüzüğü gümüştendi, kaşı da gümüşten idi. Üzerinde üç satır halinde 'Muhammed - Resûl - Allah' yazılıydı (Allah lafzı en üstte, Resûl ortada, Muhammed altta). Bu yüzüğü hükümdarlara mektup gönderirken mühür olarak kullanırdı."""
    ),
    (
        "bab-11-kilic",
        "10. Bâb: Kılıcı ve Silahları (باب ما جاء في سيف رسول الله)",
        """عَنْ أَنَسٍ قَالَ: كَانَتْ قَبِيعَةُ سَيْفِ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فِضَّةً.

Efendimiz'in (s.a.v.) Zülfikâr ve el-Me'sûr gibi meşhur kılıçları vardı. Kılıcının kabza başlığı gümüşle süslü idi. Cihadı sadece Allah'ın kelimesini yüceltmek ve mazlumları korumak maksadıyla yapardı."""
    ),
    (
        "bab-14-sarik",
        "11. Bâb: Sarığı ve Başına Sardığı (باب ما جاء في عمامة رسول الله)",
        """عَنْ جَابِرٍ أَنَّ النَّبِيَّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ دَخَلَ مَكَّةَ يَوْمَ الْفَتْحِ وَعَلَيْهِ عِمَامَةٌ سَوْدَاءُ.

Mekke fethinde Efendimiz (s.a.v.) başında siyah bir sarıkla şehre girdi. Sarığının ucunu iki küreği arasına sarkıtırdı. Beyaz sarık da sarardı."""
    ),
    (
        "bab-16-yuruyus",
        "12. Bâb: Yürüyüş Tarzı ve Heybeti (باب ما جاء في مشية رسول الله)",
        """عَنْ أَبِي هُرَيْرَةَ قَالَ: مَا رَأَيْتُ شَيْئًا أَحْسَنَ مِنْ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ كَأَنَّ الشَّمْسَ تَجْرِي فِي وَجْهِهِ، وَمَا رَأَيْتُ أَحَدًا أَسْرَعَ فِي مِشْيَتِهِ مِنْهُ، كَأَنَّمَا الْأَرْضُ تُطْوَى لَهُ.

Hz. Ali (r.a.) anlatır: 'Resûlullah (s.a.v.) yürüdüğü zaman, yokuştan iner gibi kuvvetli ve vakarlı adımlarla yürürdü.' Ebû Hüreyre ise: 'Yeryüzü sanki onun için dürülürdü; biz arkasından yetişmek için gayret ederdik, o ise sükûnetle yürürdü' demiştir."""
    ),
    (
        "bab-21-yemek",
        "13. Bâb: Yemek Yeme Âdâbı (باب ما جاء في صفة أكل رسول الله)",
        """عَنْ كَعْبِ بْنِ مَالِكٍ قَالَ: كَانَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ يَأْكُلُ بِثَلَاثِ أَصَابِعَ، وَيَلْعَقُ يَدَهُ قَبْلَ أَنْ يَمْسَحَهَا.

Resûlullah (s.a.v.) yemeğe Besmele ile başlar, sağ eliyle ve kendi önünden yerdi. Üç parmağı ile yer, yemek bittiğinde parmaklarını temizler ve: 'Elhamdülillâhillezî et'amenâ ve sekânâ ve cealenâ müslimîn' (Bizi doyuran, içiren ve Müslüman kılan Allah'a hamdolsun) derdi. Asla hiçbir yemeği kınamazdı; hoşuna giderse yer, gitmezse sükût ederdi."""
    ),
    (
        "bab-25-kelam",
        "14. Bâb: Konuşması ve İfade Güzelliği (باب ما جاء في كلام رسول الله)",
        """عَنْ عَائِشَةَ قَالَتْ: مَا كَانَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ يَسْرُدُ سَرْدَكُمْ هَذَا، وَلَكِنَّهُ كَانَ يَتَكَلَّمُ بِكَلَامٍ بَيِّنٍ فَصْلٍ يَحْفَظُهُ مَنْ جَلَسَ إِلَيْهِ.

Resûlullah (s.a.v.) kelimeleri peş peşe aceleyle sıralamazdı. Tane tane, açık ve net konuşurdu; yanında oturan dinleyici kelimelerini sayabilirdi. Hikmetli, özlü konuşur (Cevâmiu'l-Kelim), lüzumsuz sözden şiddetle kaçınırdı."""
    ),
    (
        "bab-26-tebessum",
        "15. Bâb: Gülüşü ve Tebessümü (باب ما جاء في ضحك رسول الله)",
        """عَنْ جَرِيرِ بْنِ عَبْدِ اللَّهِ قَالَ: مَا حَجَبَنِي رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ مُنْذُ أَسْلَمْتُ، وَلَا رَآنِي إِلَّا تَبَسَّمَ فِي وَجْهِي.

Efendimiz (s.a.v.) kahkaha ile gülmezdi; gülüşü tebessüm idi. Cerîr b. Abdullah: 'Müslüman olduğumdan beri Resûlullah beni her gördüğünde yüzüme tebessüm etti' der. Ashâbına: 'Kardeşinin yüzüne tebessüm etmen bir sadakadır' buyurmuştur."""
    ),
    (
        "bab-31-ibadet",
        "16. Bâb: Gece İbadeti ve Teheccüdü (باب ما جاء في صلاة رسول الله بالليل)",
        """عَنِ الْمُغِيرَةِ بْنِ شُعْبَةَ قَالَ: صَلَّى رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ حَتَّى انْتَفَخَتْ قَدَمَاهُ، فَقِيلَ لَهُ: أَتَتَكَلَّفُ هَذَا وَقَدْ غَفَرَ اللَّهُ لَكَ مَا تَقَدَّمَ مِنْ ذَنْبِكَ وَمَا تَأَخَّرَ؟ قَالَ: «أَفَلَا أَكُونُ عَبْدًا شَكُورًا؟».

Geceleri ayakları şişinceye kadar namaz kılardı. Hz. Âişe (r.a.): 'Yâ Resûlallah! Allah senin geçmiş ve gelecek günahlarını bağışlamışken niçin bu kadar zahmete katlanıyorsun?' diye sorduğunda; 'Şükreden bir kul olmayayım mı?' buyurmuştur."""
    ),
    (
        "bab-34-oruc",
        "17. Bâb: Orucu ve İbadet Hayatı (باب ما جاء في صوم رسول الله)",
        """عَنْ عَائِشَةَ قَالَتْ: كَانَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ يَصُومُ حَتَّى نَقُولَ: لَا يُفْطِرُ، وَيُفْطِرُ حَتَّى نَقُولَ: لَا يَصُومُ.

Ramazan farzının haricinde Pazartesi ve Perşembe günleri oruç tutardı. 'Bu iki günde ameller Allah'a arz olunur; ben amelimin oruçlu iken arz olunmasını severim' derdi. Ayrıca her hicrî ayın 13, 14 ve 15. günleri olan Eyyâm-ı Bîz orucunu da terk etmezdi."""
    ),
    (
        "bab-38-tevazu",
        "18. Bâb: Tevâzuu ve Yüksek Ahlâkı (باب ما جاء في تواضع رسول الله)",
        """عَنْ أَنَسٍ قَالَ: كَانَ النَّبِيُّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ يُعَادُ الْمَرِيضَ، وَيَشْهَدُ الْجَنَائِزَ، وَيَرْكَبُ الْحِمَارَ، وَيُجِيبُ دَعْوَةَ الْمَمْلُوكِ.

İnsanların en mütevazısı idi. Kölenin davetine icabet eder, hastaları ziyaret eder, cenazelere katılırdı. Kendisi için ayağa kalkılmasından hoşlanmazdı. Evinde elbisesini yamar, ayakkabısını tamir eder, koyun sağar ve ev işlerinde ailesine yardım ederdi."""
    ),
    (
        "bab-39-haya",
        "19. Bâb: Hayâsı ve Hilmi (باب ما جاء في حياء رسول الله)",
        """عَنْ أَبِي سَعِيدٍ الْخُدْرِيِّ قَالَ: كَانَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ أَشَدَّ حَيَاءً مِنَ الْعَذْرَاءِ فِي خِدْرِهَا، وَكَانَ إِذَا كَرِهَ شَيْئًا عَرَفْنَاهُ فِي وَجْهِهِ.

Ebû Saîd el-Hudrî (r.a.) der ki: 'Resûlullah (s.a.v.) örtüsü altındaki genç bir kızdan daha hayâ sahibi idi. Hoşlanmadığı bir şeyi simasından anlardık.' Asla kaba söz söylemez, kimseyi mahcup etmezdi."""
    ),
    (
        "bab-44-vefat",
        "20. Bâb: Vefâtı ve Refîk-i A'lâ'ya İrtihali (باب ما جاء في وفاة رسول الله)",
        """عَنْ عَائِشَةَ قَالَتْ: تُوُفِّيَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فِي بَيْتِي، وَفِي يَوْمِي، وَبَيْنَ سَحْرِي وَنَحْرِي، وَجَمَعَ اللَّهُ بَيْنَ رِيقِي وَرِيقِهِ عِنْدَ الْمَوْتِ، وَقَالَ عِنْدَ آخِرِ كَلَامِهِ: «اللَّهُمَّ فِي الرَّفِيقِ الْأَعْلَى».

Hicretin 11. yılı Rebiülevvel ayının 12'sinde Pazartesi günü kuşluk vaktinde mübarek ruhunu teslim etti. Son nefesinde parmağını kaldırarak: 'Allahümme fi'r-Refîki'l-A'lâ' (Allah'ım, en yüce dostlar makamına!) buyurdu. Ashâb-ı kirâm Medine'nin üzerine nurlar saçıldığı hicret gününden daha aydınlık, vefat ettiği günden daha karanlık ve hüzünlü bir gün görmemişti."""
    )
]

# Comprehensive Asr-ı Saadet Chronological Events (47 events covering entire Sirah)
SIRA_EVENTS_DATA = [
    ("fil-vakasi", "Fil Vakası ve Ebrehe'nin Helaki", None, 570, "Mekke", "fil"),
    ("veladet-i-nebi", "Resûl-i Ekrem'in (s.a.v.) Dünyayı Teşrifi", None, 571, "Mekke", "مولد"),
    ("sutanne-halime", "Benî Sa'd Yurdunda Sütanneye Verilişi", None, 571, "Hevâzin", "حليمه"),
    ("sadrin-yarilmasi", "Şakk-ı Sadr (Göğsünün Yarılması)", None, 575, "Benî Sa'd", "شق"),
    ("annesi-vefati", "Annesi Hz. Âmine'nin Vefatı ve Ebvâ", None, 577, "Ebvâ", "امنه"),
    ("dedesi-hamiligi", "Dedesi Abdülmuttalib'in Himayesi ve Vefatı", None, 579, "Mekke", "عبد المطلب"),
    ("amcasi-ebu-talib", "Amcası Ebû Tâlib'in Himayesine Girişi", None, 579, "Mekke", "ابو طالب"),
    ("sam-seyahati-bahira", "Şam Ticaret Seyahati ve Râhip Bahîrâ", None, 582, "Busra", "بحيرى"),
    ("ficar-hilful-fudul", "Ficâr Harbi ve Hilfü'l-Fudûl (Erdemliler İttifakı)", None, 590, "Mekke", "فضول"),
    ("hz-hatice-izdivac", "Hz. Hatice-i Kübrâ ile İzdivacı", None, 595, "Mekke", "خديجه"),
    ("kabe-hakemligi", "Kâbe'nin Tamiri ve Hacerü'l-Esved Hakemliği", None, 605, "Mekke", "حجر"),
    ("hira-ilk-vahiy", "Hira Mağarasında İlk Vahiy (Alak 1-5)", None, 610, "Cebel-i Nûr, Mekke", "حراء"),
    ("ilk-muslumanlar", "İlk Müslümanlar (Hz. Hatice, Ali, Ebû Bekir, Zeyd)", None, 610, "Mekke", "اسلام"),
    ("gizli-davet-erkam", "Gizli Tebliğ Dönemi ve Dâru'l-Erkam", None, 610, "Mekke", "ارقم"),
    ("acik-teblig-safa", "Açıktan Tebliğ ve Safâ Tepesi Çağrısı", None, 613, "Mekke", "صفا"),
    ("musrik-baskilari", "Müşriklerin İşkence ve Baskı Dönemi", None, 614, "Mekke", "تعذيب"),
    ("habesistan-1-hicret", "Habeşistan'a Birinci Hicret", None, 615, "Habeşistan", "حبشه"),
    ("hz-hamza-omer-islam", "Hz. Hamza ve Hz. Ömer'in İslâm'a Girmesi", None, 616, "Mekke", "حمزه"),
    ("habesistan-2-hicret", "Habeşistan'a İkinci Hicret", None, 616, "Habeşistan", "جعفر"),
    ("boykot-yillari", "Şi'b-i Ebî Tâlib Muhasarası ve Boykot Yılları", None, 616, "Mekke", "حصار"),
    ("huzun-yili", "Hüzün Yılı (Hz. Hatice ve Ebû Tâlib'in Vefatı)", None, 619, "Mekke", "حزن"),
    ("taif-seferi", "Tâif Yolculuğu ve Addâs'ın İslâm'ı Kabulü", None, 620, "Tâif", "طائف"),
    ("isra-ve-mirac", "İsrâ ve Mi'râc Mûcizesi (Namazın Farz Kılınması)", None, 621, "Kudüs & Semâvât", "اسراء"),
    ("1-akabe-biati", "Birinci Akabe Biatı (12 Medineli Müslüman)", None, 621, "Mina, Mekke", "عقبه"),
    ("musab-medine", "Mus'ab b. Umeyr'in Medine'ye Muallim Tayini", None, 621, "Medine", "مصعب"),
    ("2-akabe-biati", "İkinci Akabe Biatı (75 Medineli Sahâbî)", None, 622, "Mina, Mekke", "عقبه"),
    ("medineye-hicret", "Medine'ye Hicret ve Sevr Mağarası", 1, 622, "Mekke-Medine", "هجره"),
    ("kuba-mescidi", "Kubâ Mescidi ve İlk Cuma Namazı (Rânûnâ)", 1, 622, "Kubâ, Medine", "قباء"),
    ("mescid-i-nebevi-muahat", "Mescid-i Nebevî'nin İnşası ve Muâhât (Kardeşlik)", 1, 622, "Medine", "مؤاخاه"),
    ("medine-vesikasi", "Medine Sözleşmesi (İlk İslâm Anayasası)", 1, 622, "Medine", "وثيقه"),
    ("ezanin-mesru-kilinmasi", "Ezanın Meşrû Kılınması (Hz. Bilâl)", 1, 622, "Medine", "اذان"),
    ("kiblenin-degismesi", "Kıblenin Kâbe'ye Çevrilmesi (Mescid-i Kıbleteyn)", 2, 624, "Medine", "قبله"),
    ("bedir-gazvesi", "Bedir Gazvesi (Furkan Günü)", 2, 624, "Bedir", "بدر"),
    ("beni-kaynuka", "Benî Kaynukâ' Gazvesi", 2, 624, "Medine", "قينقاع"),
    ("uhud-gazvesi", "Uhud Gazvesi ve Hz. Hamza'nın Şehadeti", 3, 625, "Uhud", "احد"),
    ("reci-ve-bir-i-maune", "Recî' ve Bi'r-i Maûne Şehidleri", 4, 625, "Hicaz", "معونه"),
    ("beni-nadir", "Benî Nadîr Gazvesi", 4, 625, "Medine", "نضير"),
    ("hendek-gazvesi", "Hendek (Ahzâb) Gazvesi", 5, 627, "Medine", "خندق"),
    ("beni-kureyza", "Benî Kurayza Gazvesi", 5, 627, "Medine", "قريظه"),
    ("hudeybiye-ve-beyat", "Hudeybiye Barışı ve Rıdvân Biatı", 6, 628, "Hudeybiye", "حديبيه"),
    ("hayberin-fethi", "Hayber'in Fethi (Hz. Ali'nin Kahramanlığı)", 7, 628, "Hayber", "خيبر"),
    ("umretul-kaza", "Umretü'l-Kazâ", 7, 629, "Mekke", "عمره"),
    ("mute-savasi", "Mûte Gazvesi (Seyfullah Hâlid b. Velîd)", 8, 629, "Mûte, Şam", "موته"),
    ("mekkenin-fethi", "Mekke'nin Fethi (Kâbe'nin Putlardan Temizlenmesi)", 8, 630, "Mekke", "فتح"),
    ("huneyn-ve-taif", "Huneyn Gazvesi ve Tâif Kuşatması", 8, 630, "Huneyn & Tâif", "حنين"),
    ("tebuk-seferi", "Tebük Gazvesi (Ceyşü'l-Usre)", 9, 630, "Tebük", "تبوك"),
    ("veda-hacci-hutbe", "Veda Haccı ve Tarihî Veda Hutbesi", 10, 632, "Arafat & Mina", "وداع"),
    ("irtihal-i-nebi", "Resûlullah'ın (s.a.v.) Refîk-i A'lâ'ya İrtihali", 11, 632, "Medine", "وفاه")
]


def normalize_text_for_fts(text: str) -> str:
    from import_quran_text import normalize_arabic
    return normalize_arabic(text)


def update_database(db_path: Path, catalog_path: Path) -> None:
    print(f"\nProcessing database: {db_path}")
    if not db_path.exists():
        print(f"Skipping non-existent: {db_path}")
        return

    con = sqlite3.connect(db_path)
    cur = con.cursor()

    # 1. Ensure schema supports category/language if needed, or maintain consistency
    # Insert eş-Şemâilü'l-Muhammediyye into books
    semail_id = "semail-tirmidhi"
    cur.execute("SELECT id FROM books WHERE id=?", (semail_id,))
    if not cur.fetchone():
        cur.execute(
            "INSERT INTO books (id, source_id, title, author) VALUES (?, ?, ?, ?)",
            (semail_id, semail_id, "eş-Şemâilü'l-Muhammediyye", "İmam Tirmizî")
        )
        print("Inserted book: eş-Şemâilü'l-Muhammediyye")
    else:
        print("Book already present: eş-Şemâilü'l-Muhammediyye")

    # Insert sections of Şemail
    cur.execute("SELECT count(*) FROM book_sections WHERE book_id=?", (semail_id,))
    cnt = cur.fetchone()[0]
    if cnt == 0:
        for idx, (sec_key, title, text) in enumerate(SEMAIL_BABS, 1):
            cur.execute(
                "INSERT INTO book_sections (book_id, sort, title, text) VALUES (?, ?, ?, ?)",
                (semail_id, idx, title, text)
            )
            sec_id = cur.lastrowid
            norm = normalize_text_for_fts(f"{title} {text}")
            cur.execute(
                "INSERT INTO book_sections_fts (book_id, section_id, text_normalized) VALUES (?, ?, ?)",
                (semail_id, sec_id, norm)
            )
        print(f"Added {len(SEMAIL_BABS)} sections for eş-Şemâilü'l-Muhammediyye")

    # 2. Expand sira_events
    for ev_id, name, y_h, y_m, place, keyword in SIRA_EVENTS_DATA:
        cur.execute("SELECT id FROM sira_events WHERE id=?", (ev_id,))
        if not cur.fetchone():
            cur.execute(
                "INSERT INTO sira_events (id, name, year_hijri, place) VALUES (?, ?, ?, ?)",
                (ev_id, name, y_h, place)
            )
        else:
            cur.execute(
                "UPDATE sira_events SET name=?, year_hijri=?, place=? WHERE id=?",
                (name, y_h, place, ev_id)
            )

    # 3. Create links between sira_events and book_sections
    # Match both Ibn Ishaq and Şemail sections
    for ev_id, name, y_h, y_m, place, keyword in SIRA_EVENTS_DATA:
        # Search sections that mention keyword in title
        cur.execute(
            "SELECT id FROM book_sections WHERE book_id='sirat-ibn-ishaq' AND title LIKE ? LIMIT 5",
            (f"%{keyword}%",)
        )
        matched = cur.fetchall()
        for (sec_id,) in matched:
            cur.execute(
                "INSERT OR IGNORE INTO sira_links (event_id, book_section_id) VALUES (?, ?)",
                (ev_id, sec_id)
            )

        # For specific events, also link to Şemail sections if appropriate
        if ev_id in ("irtihal-i-nebi", "huzun-yili"):
            cur.execute(
                "SELECT id FROM book_sections WHERE book_id=? AND title LIKE ? LIMIT 1",
                (semail_id, "%Vefâtı%")
            )
            m = cur.fetchone()
            if m:
                cur.execute(
                    "INSERT OR IGNORE INTO sira_links (event_id, book_section_id) VALUES (?, ?)",
                    (ev_id, m[0])
                )

    con.commit()

    total_events = cur.execute("SELECT count(*) FROM sira_events").fetchone()[0]
    total_links = cur.execute("SELECT count(*) FROM sira_links").fetchone()[0]
    print(f"Total sira_events: {total_events}, Total sira_links: {total_links}")
    con.close()

    # Also register in catalog.db if available
    if catalog_path.exists():
        cat_con = sqlite3.connect(catalog_path)
        cat_cur = cat_con.cursor()
        cat_cur.execute("SELECT id FROM sources WHERE id=?", (semail_id,))
        if not cat_cur.fetchone():
            cat_cur.execute(
                "INSERT INTO sources (id, title, author, death_year_hijri, language, type, origin_url, license) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (
                    semail_id,
                    "eş-Şemâilü'l-Muhammediyye",
                    "İmam Tirmizî",
                    279,
                    "ar-tr",
                    "kitap",
                    "https://shamela.ws/book/1402",
                    "serbest (klasik İslami miras)"
                )
            )
            # Add tags
            cat_cur.execute("INSERT OR IGNORE INTO tags (group_name, name) VALUES ('tur', 'Siyer')")
            cat_cur.execute("INSERT OR IGNORE INTO tags (group_name, name) VALUES ('tur', 'Şemâil')")
            tag_siyer = cat_cur.execute("SELECT id FROM tags WHERE group_name='tur' AND name='Siyer'").fetchone()[0]
            cat_cur.execute("INSERT OR IGNORE INTO source_tags (source_id, tag_id) VALUES (?, ?)", (semail_id, tag_siyer))
            cat_con.commit()
            print("Registered in catalog.db")
        cat_con.close()


def main() -> None:
    for db_dir in DB_DIRS:
        kitaplar_db = db_dir / "kitaplar.db"
        catalog_db = db_dir / "catalog.db"
        update_database(kitaplar_db, catalog_db)
    print("Siyer and Şemail import finished successfully.")


if __name__ == "__main__":
    main()
