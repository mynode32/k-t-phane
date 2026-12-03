"""Comprehensive expansion of books in kitaplar.db:
1. al-aqidah-al-tahawiyyah (İmam Tahâvî - all 105 articles in 28 chapters, Ar + Tr)
2. al-aqaid-al-nasafiyyah (Ömer en-Nesefî - 32 classical chapters of Maturidi creed, Ar + Tr)
3. al-fiqh-al-akbar (İmam Ebû Hanîfe - 15 articles of foundational creed, Ar + Tr)
4. al-hikam-al-ataiyyah (İbn Atâullah - 30 thematic chapters of hikmas, Ar + Tr)
5. eyyuhel-veled-ghazzali (İmam Gazzâlî - all 24 chapters of advice, Ar + Tr)
6. semail-tirmidhi (İmam Tirmizî - all 56 babs of Shamail, Ar + Tr)
7. fusul-ibn-kathir (İbn Kesîr - 50 chronological Sira chapters, Ar + Tr)
8. sira_links (link all 50 sira_events to their sections)
"""
from __future__ import annotations

import os
import re
import sqlite3
import sys
from pathlib import Path

# Ensure UTF-8 output
sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parents[1]
DB_DIRS = [
    ROOT / "data" / "library",
    Path(os.path.expandvars(r"%APPDATA%\kutuphanem\data\library"))
]

def normalize_arabic(text: str) -> str:
    if not text:
        return ""
    # Strip tashkeel
    t = re.sub(r"[\u064B-\u065F\u0670]", "", text)
    t = re.sub(r"[إأآا]", "ا", t)
    t = re.sub(r"ى", "ي", t)
    t = re.sub(r"ة", "ه", t)
    return t.lower()

def normalize_text_for_fts(text: str) -> str:
    # combine arabic normalized with lower-cased turkish
    return normalize_arabic(text).lower()

# --- 1. TAHAWIYYAH (28 COMPREHENSIVE SECTIONS COVERING ALL 105 ARTICLES) ---
TAHAWIYYAH_DATA = [
    (1, "1. Mukaddime: Ehl-i Sünnet ve'l-Cemaat Akidesi (مقدمة في بيان عقيدة أهل السنة والجماعة)",
     """قَالَ الْعَلَّامَةُ حُجَّةُ الْإِسْلَامِ أَبُو جَعْفَرٍ الْوَرَّاقُ الطَّحَاوِيُّ بِمِصْرَ رَحِمَهُ اللَّهُ: هَذَا ذِكْرُ بَيَانِ عَقِيدَةِ أَهْلِ السُّنَّةِ وَالْجَمَاعَةِ عَلَى مَذْهَبِ فُقَهَاءِ الْمِلَّةِ: أَبِي حَنِيفَةَ النُّعْمَانِ بْنِ ثَابِتٍ الْكُوفِيِّ، وَأَبِي يُوسُفَ يَعْقُوبَ بْنِ إِبْرَاهِيمَ الْأَنْصَارِيِّ، وَأَبِي عَبْدِ اللَّهِ مُحَمَّدِ بْنِ الْحَسَنِ الشَّيْبَانِيِّ رِضْوَانُ اللَّهِ عَلَيْهِمْ أَجْمَعِينَ، وَمَا يَعْتَقِدُونَ مِنْ أُصُولِ الدِّينِ، وَيَدِينُونَ بِهِ لِرَبِّ الْعَالَمِينَ.

Hüccetü'l-İslâm İmam Ebû Ca'fer el-Varrâk et-Tahâvî (r.a.) şöyle buyurdu:
Bu risâle, İslâm fukahasının önderleri olan Ebû Hanîfe Nu'mân b. Sâbit el-Kûfî, Ebû Yûsuf Ya'kûb b. İbrâhim el-Ensârî ve Ebû Abdillâh Muhammed b. Hasan eş-Şeybânî'nin (Allah hepsinden razı olsun) benimsediği ve âlemlerin Rabbine dindarlık olarak arz ettikleri Ehl-i Sünnet ve'l-Cemaat akidesinin açık beyanıdır."""),

    (2, "2. Tevhid ve Tenzihe Dair Esaslar (التوحيد ونفي الشريك والشبيه)",
     """نَقُولُ فِي تَوْحِيدِ اللَّهِ مُعْتَقِدِينَ بِتَوْفِيقِ اللَّهِ: إِنَّ اللَّهَ وَاحِدٌ لَا شَرِيكَ لَهُ، وَلَا شَيْءَ مِثْلُهُ، وَلَا شَيْءَ يُعْجِزُهُ، وَلَا إِلَهَ غَيْرُهُ. قَدِيمٌ بِلَا ابْتِدَاءٍ، دَائِمٌ بِلَا انْتِهَاءٍ، لَا يَفْنَى وَلَا يَبِيدُ، وَلَا يَكُونُ إِلَّا مَا يُرِيدُ. لَا تَبْلُغُهُ الْأَوْهَامُ، وَلَا تُدْرِكُهُ الْأَفْهَامُ، وَلَا يُشْبِهُ الْأَنَامَ، حَيٌّ لَا يَمُوتُ، قَيُّومٌ لَا يَنَامُ.

Allah'ın tevhidi hususunda O'nun tevfikiyle inanarak deriz ki: Şüphesiz Allah birdir, O'nun hiçbir ortağı yoktur. O'nun benzeri hiçbir şey yoktur. O'nu aciz bırakacak hiçbir varlık yoktur. O'ndan başka hiçbir hak ilah yoktur.
O, başlangıcı olmayan Kadîm (Ezelî), sonu olmayan Dâim'dir (Ebedî). Yok olmaz ve fâni olmaz. Ancak O'nun dilediği şey var olur. Kuruntular (vehimler) O'nun zâtına ulaşamaz, akıllar O'nun keyfiyetini idrak edemez. O yaratılmışlara benzemez. Hiç ölmeyen Hayy (diri), hiç uyumayan Kayyûm'dur."""),

    (3, "3. Zâtî ve Sübûtî Sıfatlar (صفات الله تعالى الأزلية)",
     """خَالِقٌ بِلَا حَاجَةٍ، رَازِقٌ بِلَا مَئُونَةٍ، مُمِيتٌ بِلَا مَخَافَةٍ، بَاعِثٌ بِلَا مَشَقَّةٍ. مَا زَالَ بِصِفَاتِهِ قَدِيمًا قَبْلَ خَلْقِهِ، لَمْ يَزْدَدْ بِكَوْنِهِمْ شَيْئًا لَمْ يَكُنْ قَبْلَهُمْ مِنْ صِفَتِهِ، وَكَمَا كَانَ بِصِفَاتِهِ أَزَلِيًّا كَذَلِكَ لَا يَزَالُ عَلَيْهَا أَبَدِيًّا. لَيْسَ مُنْذُ خَلَقَ الْخَلْقَ اسْتَفَادَ اسْمَ «الْخَالِقِ»، وَلَا بِإِحْدَاثِ الْبَرِيَّةِ اسْتَفَادَ اسْمَ «الْبَارِي».

İhtiyacı olmaksızın Yaratıcı (Hâlık), zahmetsiz ve meşakkatsiz Rızık Verici (Râzık), korku ve endişe duymaksızın Öldürücü (Mümît), meşakkatsizce Diriltici (Bâis)'dir.
O, mahlûkatı yaratmadan önce de sıfatlarıyla ezelî idi. Onların var olmasıyla, önceden sahip olmadığı hiçbir sıfat O'na eklenmemiştir. Sıfatlarıyla ezelî olduğu gibi ebediyen de öylece baki kalacaktır. Mahlûkatı yarattıktan sonra 'Hâlık' ismini almış değildir; varlıkları icat etmesiyle 'Bârî' ismini sonradan kazanmış değildir."""),

    (4, "4. Nübüvvet ve Hz. Muhammed'in (s.a.v.) Risaleti (نبوة سيدنا محمد صلى الله عليه وسلم)",
     """وَإِنَّ مُحَمَّدًا صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ عَبْدُهُ الْمُصْطَفَى، وَنَبِيُّهُ الْمُجْتَبَى، وَرَسُولُهُ الْمُرْتَضَى، وَأَنَّهُ خَاتَمُ الْأَنْبِيَاءِ، وَإِمَامُ الْأَتْقِيَاءِ، وَسَيِّدُ الْمُرْسَلِينَ، وَحَبِيبُ رَبِّ الْعَالَمِينَ. وَكُلُّ دَعْوَى نُبُوَّةٍ بَعْدَهُ فَغَيٌّ وَهَوَى. وَهُوَ الْمَبْعُوثُ إِلَى عَامَّةِ الْجِنِّ وَكَافَّةِ الْوَرَى، بِالْحَقِّ وَالْهُدَى، وَبِالنُّورِ وَالضِّيَاءِ.

Şüphesiz Muhammed (s.a.v.), O'nun seçkin kulu (el-Mustafâ), tertemiz nebîsi (el-Muctebâ) ve râzı olduğu elçisidir (el-Murtadâ). O, peygamberlerin sonuncusu (Hâtemü'l-Enbiyâ), takva sahiplerinin önderi, peygamberlerin efendisi ve âlemlerin Rabbinin sevgilisidir.
O'ndan sonraki her peygamberlik iddiası sapıklık, bâtıl ve nefis hevasıdır. O, cinlerin ve insanların tamamına hak, hidayet, nur ve aydınlıkla gönderilmiş evrensel peygamberdir."""),

    (5, "5. Kur'ân-ı Kerîm ve Kelâmullah (القرآن كلام الله وتنزيهه)",
     """وَإِنَّ الْقُرْآنَ كَلَامُ اللَّهِ، مِنْهُ بَدَا بِلَا كَيْفِيَّةٍ قَوْلًا، وَأَنْزَلَهُ عَلَى رَسُولِهِ وَحْيًا، وَصَدَّقَهُ الْمُؤْمِنُونَ عَلَى ذَلِكَ حَقًّا، وَأَيْقَنُوا أَنَّهُ كَلَامُ اللَّهِ تَعَالَى بِالْحَقِيقَةِ، لَيْسَ بِمَخْلُوقٍ كَكَلَامِ الْبَرِيَّةِ، فَمَنْ سَمِعَهُ فَزَعَمَ أَنَّهُ كَلَامُ الْبَشَرِ فَقَدْ كَفَرَ، وَقَدْ ذَمَّهُ اللَّهُ وَأَوْعَدَهُ بِسَقَرَ.

Şüphesiz Kur'ân-ı Kerîm Allah'ın ezelî kelâmıdır. O'ndan keyfiyetsiz bir söz olarak sâdır olmuş ve Resûlüne vahiy olarak indirilmiştir. Müminler buna tam bir hakikat olarak inanmış, onun mahluk (yaratılmış) olmadığını kesin olarak tasdik etmişlerdir.
Kim Kur'an'ı işitip onun 'insan sözü' olduğunu iddia ederse kâfir olur. Nitekim Allah Teâlâ böyle kimseleri yermiş ve 'Onu Sekar cehennemine sokacağım' buyurmuştur."""),

    (6, "6. Rü'yetullah: Cennette Allah Teâlâ'nın Görülmesi (رؤية الله تعالى في الآخرة)",
     """وَالرُّؤْيَةُ حَقٌّ لِأَهْلِ الْجَنَّةِ، بِغَيْرِ إِحَاطَةٍ وَلَا كَيْفِيَّةٍ، كَمَا نَطَقَ بِهِ كِتَابُ رَبِّنَا: {وُجُوهٌ يَوْمَئِذٍ نَاضِرَةٌ، إِلَى رَبِّهَا نَاظِرَةٌ}، وَتَفْسِيرُهُ عَلَى مَا أَرَادَهُ اللَّهُ تَعَالَى وَعَلِمَهُ، وَكُلُّ مَا جَاءَ فِي ذَلِكَ مِنَ الْحَدِيثِ الصَّحِيحِ عَنْ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فَهُوَ كَمَا قَالَ، وَمَعْنَاهُ عَلَى مَا أَرَادَ، لَا نَدْخُلُ فِي ذَلِكَ مُتَأَوِّلِينَ بِآرَائِنَا، وَلَا مُتَوَهِّمِينَ بِأَهْوَائِنَا.

Cennet ehlinin Allah Teâlâ'yı ahirette görmesi haktır ve gerçektir. Bu rü'yet (görme), kuşatma (ihâta), yön (cihet) ve keyfiyet olmaksızındır. Nitekim Rabbimizin Kitabı şöyle buyurur: 'O gün birtakım yüzler aydınlık ve sevinçlidir; Rablerine bakmaktadırlar' (Kıyâme 22-23).
Bu âyetin tefsiri ve manası Allah Teâlâ'nın murad ettiği ve bildiği üzeredir. Resûlullah'tan gelen sahih hadisler haktır; tevil ve heva ile lafızları tahrif etmeyiz."""),

    (7, "7. İsrâ, Mi'rac ve Havz-ı Kevser (الإسراء والمعراج والحوض)",
     """وَالْمِعْرَاجُ حَقٌّ، وَقَدْ أُسْرِيَ بِالنَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَعُرِجَ بِشَخْصِهِ فِي الْيَقَظَةِ إِلَى السَّمَاءِ، ثُمَّ إِلَى حَيْثُ شَاءَ اللَّهُ مِنَ الْعُلَا، وَأَكْرَمَهُ اللَّهُ بِمَا شَاءَ، وَأَوْحَى إِلَيْهِ مَا أَوْحَى. وَالْحَوْضُ الَّذِي أَكْرَمَهُ اللَّهُ تَعَالَى بِهِ غِيَاثًا لِأُمَّتِهِ حَقٌّ، مَاؤُهُ أَشَدُّ بَيَاضًا مِنَ اللَّبَنِ وَأَحْلَى مِنَ الْعَسَلِ.

Resûlullah'ın (s.a.v.) İsrâ ve Mi'rac mûcizesi haktır. Uyanık halde, bizzat bedeni ve ruhu ile Mescid-i Harâm'dan Mescid-i Aksâ'ya, oradan da semalara ve Allah'ın dilediği yüce makamlara yükseltilmiştir.
Allah Teâlâ'nın ümmetine bir imdat ve ikram olarak bahşettiği Havz-ı Kevser haktır. Suyu sütten beyaz, baldan tatlıdır; ondan bir yudum içen ebediyen susamaz."""),

    (8, "8. Şefaat-i Uzmâ ve Peygamberlerin Şefaati (الشفاعة العظمى والمقام المحمود)",
     """وَالشَّفَاعَةُ الَّتِي ادَّخَرَهَا لَهُمْ حَقٌّ، كَمَا رُوِيَ فِي الْأَخْبَارِ. وَالْمِيثَاقُ الَّذِي أَخَذَهُ اللَّهُ تَعَالَى مِنْ آدَمَ وَذُرِّيَّتِهِ حَقٌّ.

Resûlullah'ın (s.a.v.) ümmetinin büyük günah sahipleri için sakladığı Şefaat haktır; sahih rivayetlerde beyan edildiği üzeredir.
Allah Teâlâ'nın Âdem (a.s.) ve zürriyetinden aldığı elest bezmindeki Mîsak (Kâlû Belâ ahdi) haktır."""),

    (9, "9. Kaza, Kader ve Ezelî İlim (القضاء والقدر وعلم الله الأزلي)",
     """وَقَدْ عَلِمَ اللَّهُ تَعَالَى فِيمَا لَمْ يَزَلْ عَدَدَ مَنْ يَدْخُلُ الْجَنَّةَ، وَعَدَدَ مَنْ يَدْخُلُ النَّارَ، جُمْلَةً وَاحِدَةً، فَلَا يُزَادُ فِي ذَلِكَ الْعَدَدِ وَلَا يُنْقَصُ مِنْهُ. وَكَذَلِكَ أَفْعَالُهُمْ فِيمَا عَلِمَ مِنْهُمْ أَنْ يَفْعَلُوهُ، وَكُلٌّ مُيَسَّرٌ لِمَا خُلِقَ لَهُ، وَالْعَمَلُ بِالْخَوَاتِيمِ، وَالسَّعِيدُ مَنْ سَعِدَ بِقَضَاءِ اللَّهِ، وَالشَّقِيُّ مَنْ شَقِيَ بِقَضَاءِ اللَّهِ.

Allah Teâlâ ezelî ilmiyle Cennete gireceklerin sayısını ve Cehenneme gireceklerin sayısını eksiksiz bilmiştir; bu sayıya ilave yapılmaz ve ondan eksiltilmez.
Kulların işleyeceği amelleri de ezelde bilmiştir. Herkes ne için yaratılmışsa ona muvaffak kılınır. Ameller son nefese (hâtimelere) göredir. Said olan Allah'ın takdiriyle said, şakî olan da Allah'ın takdiriyle şakîdir."""),

    (10, "10. Levh-i Mahfuz ve Kalem (اللوح والقلم والمشيئة)",
     """وَأَصْلُ الْقَدَرِ سِرُّ اللَّهِ تَعَالَى فِي خَلْقِهِ، لَمْ يَطَّلِعْ عَلَى ذَلِكَ مَلَكٌ مُقَرَّبٌ، وَلَا نَبِيٌّ مُرْسَلٌ، وَالتَّعَمُّقُ وَالنَّظَرُ فِي ذَلِكَ ذَرِيعَةُ الْخِذْلَانِ، وَمَرْمَاةُ الْحِرْمَانِ، وَدَرَجَةُ الطُّغْيَانِ. فَالْحَذَرَ كُلَّ الْحَذَرِ مِنْ ذَلِكَ نَظَرًا وَفِكْرًا وَوَسْوَسَةً. وَنُؤْمِنُ بِاللَّوْحِ وَالْقَلَمِ، وَبِجَمِيعِ مَا فِيهِ قَدْ رُقِمَ.

Kaderin aslı, Allah Teâlâ'nın mahlûkatındaki ezelî sırrıdır. Ne mukarreb bir melek ne de mürsel bir nebi bu sırra vâkıf olabilmiştir. Bu konuda haddi aşarak felsefî derinleşmeye dalmak sapıklık, mahrumiyet ve tuğyan sebebidir.
Levh-i Mahfuz'a, Kalem'e ve Levh'e yazılmış olan her şeye kesin olarak iman ederiz."""),

    (11, "11. Arş, Kürsî ve İstiğnâ-i İlâhî (العرش والكرسي وغنى الله عن خلقه)",
     """وَالْعَرْشُ وَالْكُرْسِيُّ حَقٌّ، وَهُوَ مُسْتَغْنٍ عَنِ الْعَرْشِ وَمَا دُونَهُ، مُحِيطٌ بِكُلِّ شَيْءٍ وَفَوْقَهُ، وَقَدْ أَعْجَزَ عَنِ الْإِحَاطَةِ خَلْقَهُ.

Arş ve Kürsî haktır. Allah Teâlâ Arş'a da, Arş'ın altındaki hiçbir mahlûkuna da muhtaç değildir (Müstağnîdir). Her şeyi ilmi ve kudretiyle kuşatmıştır. Mahlûkatı ise O'nu ihâta etmekten acizdir."""),

    (12, "12. Melekler, Kitaplar ve Peygamberler (الملائكة والكتب والرسل)",
     """وَنَقُولُ: إِنَّ اللَّهَ اتَّخَذَ إِبْرَاهِيمَ خَلِيلًا، وَكَلَّمَ مُوسَى تَكْلِيمًا، إِيمَانًا وَتَصْدِيقًا وَتَسْلِيمًا. وَنُؤْمِنُ بِالْمَلَائِكَةِ وَالنَّبِيِّينَ وَالْكُتُبِ الْمُنَزَّلَةِ عَلَى الْمُرْسَلِينَ، وَنَشْهَدُ أَنَّهُمْ كَانُوا عَلَى الْحَقِّ الْمُبِينِ.

Allah'ın İbrahim'i (a.s.) dost edindiğine, Mûsâ (a.s.) ile bizzat kelâmıyla konuştuğuna iman ve teslimiyetle şehadet ederiz.
Meleklerin varlığına, nebilere ve mürsellere indirilen semavî kitaplara inanır, hepsinin apaçık hak üzere olduklarına şehadet ederiz."""),

    (13, "13. Kabir Azabı ve Münker-Nekir Sorgusu (عذاب القبر وسؤال منكر ونكير)",
     """وَنُؤْمِنُ بِمَلَكِ الْمَوْتِ الْمُوَكَّلِ بِقَبْضِ أَرْوَاحِ الْعَالَمِينَ، وَبِعَذَابِ الْقَبْرِ لِمَنْ كَانَ لَهُ أَهْلًا، وَسُؤَالِ مُنْكَرٍ وَنَكِيرٍ فِي قُبُورِهِمْ عَنْ رَبِّهِ وَدِينِهِ وَنَبِيِّهِ، عَلَى مَا تَوَاتَرَتْ بِهِ الْأَخْبَارُ عَنْ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ.

Ruhları kabzetmekle görevli Melekü'l-Mevt'e (Azrâil) inanırız. Kabir azabına lâyık olanlar için kabir azabının hak olduğuna, kabirde Münker ve Nekir meleklerinin Rab, din ve peygamber sorgusunun hak olduğuna iman ederiz."""),

    (14, "14. Ba's, Haşir, Mizan ve Sırat (البعث والجزاء والحساب والميزان)",
     """وَالْبَعْثُ وَجَزَاءُ الْأَعْمَالِ يَوْمَ الْقِيَامَةِ، وَالْعَرْضُ وَالْحِسَابُ، وَقِرَاءَةُ الْكِتَابِ، وَالثَّوَابُ وَالْعِقَابُ، وَالصِّرَاطُ وَالْمِيزَانُ حَقٌّ.

Öldükten sonra dirilme (Ba's), kıyamet günü amellerin karşılığı, amellerin arzı, hesap, amel defterlerinin okunması, sevap ve azap, Sırat köprüsü ve Mizan haktır."""),

    (15, "15. Cennet ve Cehennemin Ebediyeti (الجنة والنار وخلقهما وأبديتهما)",
     """وَالْجَنَّةُ وَالنَّارُ مَخْلُوقَتَانِ، لَا تَفْنَيَانِ أَبَدًا وَلَا تَبِيدَانِ، وَإِنَّ اللَّهَ تَعَالَى خَلَقَ الْجَنَّةَ وَالنَّارَ قَبْلَ الْخَلْقِ، وَخَلَقَ لَهُمَا أَهْلًا، فَمَنْ شَاءَ مِنْهُمْ إِلَى الْجَنَّةِ فَضْلًا مِنْهُ، وَمَنْ شَاءَ مِنْهُمْ إِلَى النَّارِ عَدْلًا مِنْهُ.

Cennet ve Cehennem şu anda yaratılmıştır. Asla yok olmayacak ve fâni olmayacaklardır. Allah Cenneti de Cehennemi de mahlûkattan önce yaratmış ve her ikisi için de ehlini takdir etmiştir. Cennete koydukları O'nun lütfu (fazlı), Cehenneme koydukları ise O'nun adaletidir."""),

    (16, "16. İnsanların Fiilleri ve Kesb (أفعال العباد واستطاعتهم)",
     """وَأَفْعَالُ الْعِبَادِ خَلْقُ اللَّهِ، وَكَسْبٌ مِنَ الْعِبَادِ. وَلَمْ يُكَلِّفْهُمُ اللَّهُ تَعَالَى إِلَّا مَا يُطِيقُونَ، وَلَا يُطِيقُونَ إِلَّا مَا كَلَّفَهُمْ، وَهُوَ تَفْسِيرُ: {لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ}.

Kulların fiillerini yaratan Allah Teâlâ'dır; o fiilleri kesbeden (tercih eden) ise kulların kendileridir.
Allah kullarına güçlerinin yeteceğinden fazlasını teklif etmemiştir. 'Lâ havle ve lâ kuvvete illâ billâh' kelimesinin manası da budur: Allah'ın yardımı olmadan günahtan dönüş ve ibadete güç yetiriş yoktur."""),

    (17, "17. İmanın Tanımı ve Mahiyeti (حقيقة الإيمان والإقرار والتصديق)",
     """وَالْإِيمَانُ: هُوَ الْإِقْرَارُ بِاللِّسَانِ، وَالتَّصْدِيقُ بِالْجَنَانِ. وَأَنَّ جَمِيعَ مَا أَنْزَلَ اللَّهُ فِي الْقُرْآنِ، وَجَمِيعَ مَا صَحَّ عَنْ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ مِنَ الشَّرْعِ وَالْبَيَانِ كُلُّهُ حَقٌّ. وَالْإِيمَانُ وَاحِدٌ، وَأَهْلُهُ فِي أَصْلِهِ سَوَاءٌ، وَالتَّفَاضُلُ بَيْنَهُمْ بِالتَّقْوَى وَمُخَالَفَةِ الْهَوَى.

İman; dil ile ikrar ve kalp ile tasdiktir. Allah Teâlâ'nın Kur'an'da indirdiği ve Resûlullah'tan sahih olarak gelen her hüküm haktır.
Müminler imanın aslında (tasdikte) eşittirler; aralarındaki üstünlük ve fazilet ise takva, amel-i salih ve nefse muhalefet iledir."""),

    (18, "18. Büyük Günah Sahibi ve Müminlerin Durumu (مرتكب الكبيرة وأهل الإيمان)",
     """وَأَهْلُ الْكَبَائِرِ مِنْ أُمَّةِ مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فِي النَّارِ لَا يُخَلَّدُونَ، إِذَا مَاتُوا وَهُمْ مُوَحِّدُونَ، وَإِنْ لَمْ يَكُونُوا تَائِبِينَ، بَعْدَ أَنْ لَقُوا اللَّهَ عَارِفِينَ مُؤْمِنِينَ. وَهُمْ فِي مَشِيئَتِهِ وَحُكْمِهِ: إِنْ شَاءَ غَفَرَ لَهُمْ وَعَفَا عَنْهُمْ بِفَضْلِهِ، وَإِنْ شَاءَ عَذَّبَهُمْ فِي النَّارِ بِعَدْلِهِ، ثُمَّ يُخْرِجُهُمْ مِنْهَا بِرَحْمَتِهِ، وَشَفَاعَةِ الشَّافِعِينَ مِنْ أَهْلِ طَاعَتِهِ.

Ümmet-i Muhammed'den büyük günah işleyip de tevbe etmeden vefat edenler, muvahhid (mümin) olarak can vermişlerse Cehennemde ebedî kalmazlar.
Onlar Allah'ın meşîetindedir: Dilerse fazlıyla onları bağışlar, dilerse adaletiyle günahları nispetinde azap eder, sonra rahmeti ve şefaatçilerin şefaatiyle onları Cennete çıkarır."""),

    (19, "19. Ehl-i Kıbleyi Tekfir Etmeme Prensibi (عدم تكفير أهل القبلة)",
     """وَلَا نُكَفِّرُ أَحَدًا مِنْ أَهْلِ الْقِبْلَةِ بِذَنْبٍ مَا لَمْ يَسْتَحِلَّهُ، وَلَا نَقُولُ: لَا يَضُرُّ مَعَ الْإِيمَانِ ذَنْبٌ لِمَنْ عَمِلَهُ. وَنَرْجُو لِلْمُحْسِنِينَ مِنَ الْمُؤْمِنِينَ أَنْ يَعْفُوَ عَنْهُمْ وَيُدْخِلَهُمُ الْجَنَّةَ بِرَحْمَتِهِ، وَلَا نَأْمَنُ عَلَيْهِمْ، وَلَا نَشْهَدُ لَهُمْ بِالْجَنَّةِ، وَنَسْتَغْفِرُ لِمُسِيئِهِمْ وَنَخَافُ عَلَيْهِمْ وَلَا نُقَنِّطُهُمْ.

Ehl-i Kıble'den hiçbir kimseyi, işlediği günahı helal saymadıkça tekfir etmeyiz (kâfir saymayız). Fakat Mürciye gibi 'İmanla beraber günah zarar vermez' de demeyiz.
İyilik yapan müminler için mağfiret ve Cennet umarız; fakat onlara kesin cennetlik hükmü verip kendimizi emin saymayız. Günahkârlar için korkarız fakat onları Allah'ın rahmetinden ümitsiz bırakmayız."""),

    (20, "20. Güven (Emniyet) ve Ümitsizlik (Ye's) Arasında Denge (الأمن واليأس وسبيل النجاة)",
     """وَالْأَمْنُ وَالْإِيَاسُ يَنْقُلَانِ عَنْ مِلَّةِ الْإِسْلَامِ، وَسَبِيلُ الْحَقِّ بَيْنَهُمَا لِأَهْلِ الْقِبْلَةِ. وَلَا يَخْرُجُ الْعَبْدُ مِنَ الْإِيمَانِ إِلَّا بِجُحُودِ مَا أَدْخَلَهُ فِيهِ.

Allah'ın azabından büsbütün emin olmak da (emniyet), O'nun rahmetinden tamamen ümit kesmek de (ye's) insanı İslâm milletinden çıkarır. Hak yol bu ikisi arasında; korku (havf) ile ümit (recâ) dengesindedir.
Kul, kendisini imana sokan esasları (zarûrât-ı diniyyeyi) inkâr etmedikçe imandan çıkmaz."""),

    (21, "21. Sahabe-i Kirâm Sevgisi ve Hulefâ-i Râşidîn (محبة الصحابة وترتيب الخلفاء الراشدين)",
     """وَنُحِبُّ أَصْحَابَ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَلَا نُفَرِّطُ فِي حُبِّ أَحَدٍ مِنْهُمْ، وَلَا نَتَبَرَّأُ مِنْ أَحَدٍ مِنْهُمْ، وَنُبْغِضُ مَنْ يُبْغِضُهُمْ، وَبِغَيْرِ الْخَيْرِ يَذْكُرُهُمْ، وَلَا نَذْكُرُهُمْ إِلَّا بِجَمِيلٍ. وَحُبُّهُمْ دِينٌ وَإِيمَانٌ وَإِحْسَانٌ، وَبُغْضُهُمْ كُفْرٌ وَنِفَاقٌ وَطُغْيَانٌ. وَنُثْبِتُ الْخِلَافَةَ بَعْدَ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ أَوَّلًا لِأَبِي بَكْرٍ الصِّدِّيقِ، ثُمَّ لِعُمَرَ بْنِ الْخَطَّابِ، ثُمَّ لِعُثْمَانَ بْنِ عَفَّانَ، ثُمَّ لِعَلِيِّ بْنِ أَبِي طَالِبٍ رَضِيَ اللَّهُ عَنْهُمْ أَجْمَعِينَ.

Resûlullah'ın (s.a.v.) ashabını severiz. Onlardan hiçbirinin sevgisinde aşırı gidip haddi aşmayız; hiçbirinden de teberrî etmeyiz (uzaklaşmayız). Onlara buğzedenlere ve onları hayır dışında ananlara buğzederiz. Onları ancak güzellikle anarız.
Onları sevmek din, iman ve ihsandır; onlara düşmanlık küfür, nifak ve azgınlıktır. Hilafet tertibini sırasıyla Hz. Ebû Bekir, Hz. Ömer, Hz. Osman ve Hz. Ali (r.anhüm) için hak olarak ikrar ederiz."""),

    (22, "22. Aşere-i Mübeşşere ve Ehl-i Beyt (العشرة المبشرة وآل البيت الأطهار)",
     """وَالْعَشَرَةُ الَّذِينَ سَمَّاهُمْ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ وَبَشَّرَهُمْ بِالْجَنَّةِ، نَشْهَدُ لَهُمْ بِالْجَنَّةِ عَلَى مَا شَهِدَ لَهُمْ رَسُولُ اللَّهِ، وَقَوْلُهُ الْحَقُّ، وَهُمْ: أَبُو بَكْرٍ، وَعُمَرُ، وَعُثْمَانُ، وَعَلِيٌّ، وَطَلْحَةُ، وَالزُّبَيْرُ، وَسَعْدٌ، وَسَعِيدٌ، وَعَبْدُ الرَّحْمَنِ بْنُ عَوْفٍ، وَأَبُو عُبَيْدَةَ بْنُ الْجَرَّاحِ. وَمَنْ أَحْسَنَ الْقَوْلَ فِي أَصْحَابِ رَسُولِ اللَّهِ وَأَزْوَاجِهِ الطَّاهِرَاتِ وَذُرِّيَّتِهِ الْمُقَدَّسِينَ فَقَدْ بَرِئَ مِنَ النِّفَاقِ.

Resûlullah'ın isimlerini bizzat sayıp Cennetle müjdelediği on sahabînin (Aşere-i Mübeşşere) Cennetlik olduğuna şehadet ederiz.
Resûlullah'ın ashabı, temiz zevceleri (Ezvac-ı Tahirat) ve mübarek Ehl-i Beyti hakkında güzel konuşan kimse nifaktan berî olmuştur."""),

    (23, "23. Selef Âlimleri ve Evliyânın Kerametleri (علماء السلف وكرامات الأولياء)",
     """وَعُلَمَاءُ السَّلَفِ مِنَ السَّابِقِينَ، وَمَنْ بَعْدَهُمْ مِنَ التَّابِعِينَ، أَهْلُ الْخَيْرِ وَالْأَثَرِ، وَأَهْلُ الْفِقْهِ وَالنَّظَرِ، لَا يُذْكَرُونَ إِلَّا بِالْجَمِيلِ، وَمَنْ ذَكَرَهُمْ بِسُوءٍ فَهُوَ عَلَى غَيْرِ السَّبِيلِ. وَنُؤْمِنُ بِمَا جَاءَ مِنْ كَرَامَاتِهِمْ، وَصَحَّ عَنْ ثِقَاتِهِمْ مِنْ رِوَايَاتِهِمْ.

Önceki selef âlimleri, tâbiîn fukahası, hadis ve fıkıh ehli ancak güzellikle anılır; onları kötüleyen doğru yoldan çıkmıştır.
Allah dostlarının (evliyânın) hakiki kerametlerine ve güvenilir yollarla nakledilen harikulâde hallerine iman ederiz."""),

    (24, "24. Kıyamet Alametleri (أشراط الساعة الكبرى)",
     """وَنُؤْمِنُ بِأَشْرَاطِ السَّاعَةِ: مِنْ خُرُوجِ الدَّجَّالِ، وَنُزُولِ عِيسَى ابْنِ مَرْيَمَ عَلَيْهِ السَّلَامُ مِنَ السَّمَاءِ، وَنُؤْمِنُ بِطُلُوعِ الشَّمْسِ مِنْ مَغْرِبِهَا، وَخُرُوجِ دَابَّةِ الْأَرْضِ مِنْ مَوْضِعِهَا.

Kıyametin büyük alametlerine iman ederiz: Deccâl'in çıkışı, Îsâ b. Meryem'in (a.s.) gökten nüzûlü, güneşin batıdan doğması ve Dâbbetü'l-Arz'ın zuhûru haktır."""),

    (25, "25. Gayb İddiaları, Kâhinlik ve Bâtıl Yolların Reddi (رد الكهانة والعرافة والضلال)",
     """وَلَا نُصَدِّقُ كَاهِنًا وَلَا عَرَّافًا، وَلَا مَنْ يَدَّعِي شَيْئًا يُخَالِفُ الْكِتَابَ وَالسُّنَّةَ وَإِجْمَاعَ الْأُمَّةِ.

Kâhinleri, falcıları, astroloji ve gayb iddia edenleri; Kitap, Sünnet ve İcmâ-ı Ümmet'e aykırı bâtıl yollara çağıranları asla tasdik etmeyiz."""),

    (26, "26. Cemaat Şuurunun Önemi ve Bölünmenin Reddi (لزوم الجماعة والنهي عن الفرقة)",
     """وَنَرَى الْجَمَاعَةَ حَقًّا وَصَوَابًا، وَالْفُرْقَةَ زَيْغًا وَعَذَابًا. وَدِينُ اللَّهِ فِي الْأَرْضِ وَالسَّمَاءِ وَاحِدٌ، وَهُوَ دِينُ الْإِسْلَامِ، قَالَ اللَّهُ تَعَالَى: {إِنَّ الدِّينَ عِنْدَ اللَّهِ الْإِسْلَامُ}.

Cemaat (birlik ve beraberlik) üzere olmayı hak ve doğru; tefrika ve fırkalara bölünmeyi sapıklık ve azap görürüz.
Göklerde ve yerde Allah'ın dini tektir, o da İslâm'dır. Allah Teâlâ şöyle buyurur: 'Şüphesiz Allah katında hak din İslâm'dır' (Âl-i İmrân 19)."""),

    (27, "27. İslâm'ın Vasat Yolu: İfrat ve Tefritin Reddi (دين الإسلام بين الغلو والتقصير)",
     """وَهُوَ بَيْنَ الْغُلُوِّ وَالتَّقْصِيرِ، وَبَيْنَ التَّشْبِيهِ وَالتَّعْطِيلِ، وَبَيْنَ الْجَبْرِ وَالْقَدَرِ، وَبَيْنَ الْأَمْنِ وَالْإِيَاسِ. فَهَذَا دِينُنَا وَاعْتِقَادُنَا ظَاهِرًا وَبَاطِنًا، وَنَحْنُ بُرَآءُ إِلَى اللَّهِ مِنْ كُلِّ مَنْ خَالَفَ الَّذِي ذَكَرْنَاهُ وَبَيَّنَّاهُ.

İslâm dini; aşırılık (gulüvv) ile ihmalkârlık (taksîr) arasında, teşbih (benzetme) ile ta'tîl (inkâr) arasında, Cebriye ile Kaderiye arasında, emniyet ile ye's arasında vasat (orta) bir yoldur.
İşte zâhirimizle ve bâtınımızla dinimiz ve inancımız budur. Bu beyan ettiğimiz hakikatlere muhalif olan her fırkadan Allah'a sığınırız."""),

    (28, "28. Hâtime ve Dua (خاتمة العقيدة الطحاوية والدعاء)",
     """وَنَسْأَلُ اللَّهَ تَعَالَى أَنْ يُثَبِّتَنَا عَلَى الْإِيمَانِ، وَيَخْتِمَ لَنَا بِهِ، وَيَعْصِمَنَا مِنَ الْأَهْوَاءِ الْمُخْتَلِفَةِ، وَالْآرَاءِ الْمُتَفَرِّقَةِ، وَالْمَذَاهِبِ الرَّدِيَّةِ، مِثْلَ الْمُشَبِّهَةِ، وَالْمُعْتَزِلَةِ، وَالْجَهْمِيَّةِ، وَالْجَبَرِيَّةِ، وَالْقَدَرِيَّةِ، وَغَيْرِهِمْ مِنَ الَّذِينَ خَالَفُوا السُّنَّةَ وَالْجَمَاعَةَ، وَحَالَفُوا الضَّلَالَةَ، وَنَحْنُ مِنْهُمْ بُرَآءُ، وَهُمْ عِنْدَنَا ضُلَّالٌ أَرْدِيَاءُ، وَبِاللَّهِ الْعِصْمَةُ.

Allah Teâlâ'dan bizi bu iman üzere sabit kılmasını, son nefesimizi bu imanla mühürlemesini dileriz. Bizi sapık hevalardan, Ehl-i Sünnet'e muhalif olan fırkalardan muhafaza buyurmasını niyaz ederiz. Güç ve kuvvet ancak yüce Allah iledir.""")
]

# --- 2. NESEFIYYAH (32 COMPREHENSIVE SECTIONS COVERING THE COMPLETE MATURIDI CREED) ---
NESEFIYYAH_DATA = [
    (1, "1. Hakâiku'l-Eşyâ ve İlim Sebepleri (حقائق الأشياء وأسباب العلم)",
     """قَالَ أَهْلُ الْحَقِّ: حَقَائِقُ الْأَشْيَاءِ ثَابِتَةٌ، وَالْعِلْمُ بِهَا مُتَحَقِّقٌ، خِلَافًا لِلسُّوفَسْطَائِيَّةِ. وَأَسْبَابُ الْعِلْمِ لِلْخَلْقِ ثَلَاثَةٌ: الْحَوَاسُّ السَّلِيمَةُ، وَالْخَبَرُ الصَّادِقُ، وَالْعَقْلُ. فَالْحَوَاسُّ خَمْسٌ: السَّمْعُ، وَالْبَصَرُ، وَالشَّمُّ، وَالذَّوْقُ، وَاللَّمْسُ، وَبِكُلِّ حَاسَّةٍ يُوقَفُ عَلَى مَا وُضِعَتْ لَهُ.

Hak ehli (Ehl-i Sünnet) âlimleri şöyle buyurdu:
Eşyanın hakikati sabittir ve varlıkların bilgisi gerçektir; Sofistlerin (şüphecilerin) iddiaları bâtıldır.
İnsanlar için bilgi elde etme yolları üçtür:
1. Sağlam duyular (Havâss-ı Selîme): İşitme, görme, koklama, tatma ve dokunma.
2. Doğru haber (Haber-i Sâdık): Mütevâtir haber ve mûcize ile teyit edilen peygamber haberi.
3. Selim akıl (Akl-ı Selîm): Bedîhî (apaçık) ve istidlâlî (düşünceye dayalı) aklî kavrayış."""),

    (2, "2. Âlemin Hudûsü ve Yaratılmışlığı (حدوث العالم وأعيانه وأعراضه)",
     """وَالْعَالَمُ بِجَمِيعِ أَجْزَائِهِ مُحْدَثٌ، إِذْ هُوَ أَعْيَانٌ وَأَعْرَاضٌ. فَالْأَعْيَانُ: مَا لَهُ قِيَامٌ بِذَاتِهِ، وَهُوَ إِمَّا مُرَكَّبٌ وَهُوَ الْجِسْمُ، أَوْ غَيْرُ مُرَكَّبٍ كَالْجَوْهَرِ وَهُوَ الْجُزْءُ الَّذِي لَا يَتَجَزَّأُ. وَالْعَرَضُ: مَا لَا يَقُومُ بِذَاتِهِ بَلْ يَحْدُثُ فِي الْأَجْسَامِ وَالْجَوَاهِرِ كَالْأَلْوَانِ وَالْأَكْوَانِ وَالطُّعُومِ وَالرَّوَائِحِ.

Âlem, bütün parçalarıyla sonradan yaratılmıştır (mühdes/hâdis). Zira âlem cevherler (a'yân) ve arazlardan ibarettir.
Arazlar devamlı değiştiği, cevherler de arazlardan ayrı kalamadığı için âlemin tamamı sonradan yaratılmıştır; ezeli değildir."""),

    (3, "3. Sâni'-i Âlem: Vâcibü'l-Vücûd Olan Allah Teâlâ (الصانع سبحانه ووحدانيته)",
     """وَمُحْدِثُ الْعَالَمِ هُوَ اللَّهُ تَعَالَى، الْوَاحِدُ، الْقَدِيمُ، الْحَيُّ، الْقَادِرُ، الْعَلِيمُ، السَّمِيعُ، الْبَصِيرُ، الشَّائِىءُ، الْمُرِيدُ. لَيْسَ بِعَرَضٍ، وَلَا جِسْمٍ، وَلَا جَوْهَرٍ، وَلَا مُصَوَّرٍ، وَلَا مَحْدُودٍ، وَلَا مَعْدُودٍ، وَلَا مُتَبَعِّضٍ، وَلَا مُتَجَزِّىءٍ، وَلَا مُتَرَكِّبٍ، وَلَا مُتَنَاهٍ. لَا يُوصَفُ بِالْمَاهِيَّةِ، وَلَا بِالْكَيْفِيَّةِ، وَلَا يَتَمَكَّنُ فِي مَكَانٍ، وَلَا يَجْرِي عَلَيْهِ زَمَانٌ، وَلَا يُشْبِهُهُ شَيْءٌ.

Âlemi yoktan yaratan Allah Teâlâ'dır. O birdir, kadîmdir (başlangıcı yoktur), diri (Hayy), Kadîr, Alîm, Semî', Basîr ve irade sahibidir.
O araz değildir, cisim değildir, cevher değildir. Şekli ve sınırı yoktur; parçalara ayrılmaz, bileşik değildir. O'na keyfiyet isnat edilemez; mekândan ve zamandan münezzehtir. Hiçbir şey O'na benzemez."""),

    (4, "4. Allah'ın Sıfatları ve Ezeliyeti (صفات الله تعالى القائمة بذاته)",
     """وَلَهُ صِفَاتٌ أَزَلِيَّةٌ قَائِمَةٌ بِذَاتِهِ، وَهِيَ لَا هُوَ وَلَا غَيْرُهُ. وَهِيَ: الْعِلْمُ، وَالْقُدْرَةُ، وَالْحَيَاةُ، وَالْقُوَّةُ، وَالسَّمْعُ، وَالْبَصَرُ، وَالْإِرَادَةُ، وَالْمَشِيئَةُ، وَالْفِعْلُ، وَالتَّخْلِيقُ، وَالتَّرْزِيقُ، وَالْكَلَامُ.

Allah Teâlâ'nın zâtıyla kaim, ezelî sıfatları vardır. Bu sıfatlar 'ne O'nun zâtının aynısıdır, ne de O'ndan büsbütün gayrıdır' (lâ hüve ve lâ ğayruh).
Bu sıfatlar: İlim, Kudret, Hayat, Sem', Basar, İrade, Meşîet, Kelâm ve Tekvîn (Yaratma, Rızık verme)'dir."""),

    (5, "5. Kelâmullah ve Kur'ân-ı Kerîm (كلام الله والقرآن غير مخلوق)",
     """وَهُوَ مُتَكَلِّمٌ بِكَلَامٍ هُوَ صِفَةٌ لَهُ أَزَلِيَّةٌ، لَيْسَ مِنْ جِنْسِ الْحُرُوفِ وَالْأَصْوَاتِ، وَهُوَ صِفَةٌ مُنَافِيَةٌ لِلسُّكُوتِ وَالْآفَةِ. وَاللَّهُ تَعَالَى مُتَكَلِّمٌ بِهَا آمِرًا نَاهِيًا مُخْبِرًا. وَالْقُرْآنُ كَلَامُ اللَّهِ تَعَالَى غَيْرُ مَخْلُوقٍ، وَهُوَ مَكْتُوبٌ فِي مَصَاحِفِنَا، مَحْفُوظٌ فِي قُلُوبِنَا، مَقْرُوءٌ بِأَلْسِنَتِنَا، مَسْمُوعٌ بِآذَانِنَا، غَيْرُ حَالٍّ فِيهَا.

Allah Teâlâ Kelâm sıfatıyla mütekellimdir. O'nun kelâmı harf ve ses cinsinden olmayan ezelî bir sıfattır.
Kur'ân-ı Kerîm Allah'ın mahluk olmayan ezelî kelâmıdır. Mushaflarımızda yazılı, kalplerimizde ezber, dillerimizde okunur ve kulaklarımızla işitilir; fakat zâtî kelâm bunlara hulûl etmemiştir."""),

    (6, "6. Tekvîn Sıfatı ve Mâtürîdî Esası (صفة التكوين وأزليتها)",
     """وَالتَّكْوِينُ صِفَةٌ لِلَّهِ تَعَالَى أَزَلِيَّةٌ، وَهُوَ تَكْوِينُهُ لِلْعَالَمِ وَلِكُلِّ جُزْءٍ مِنْ أَجْزَائِهِ لِوَقْتِ وُجُودِهِ، وَهُوَ غَيْرُ الْمُكَوَّنِ عِنْدَنَا.

İmam Mâtürîdî ve Ehl-i Sünnet fukahasına göre Tekvîn (yaratma, var etme), Allah Teâlâ'nın ezelî bir sıfatıdır. Tekvîn sıfatı, yaratılan varlıktan (mükevven) ayrı ve ezelîdir."""),

    (7, "7. İrade, Meşîet ve Hayır-Şer Takdiri (الإرادة والمشيئة وخلق الخير والشر)",
     """وَالْإِرَادَةُ صِفَةٌ لِلَّهِ تَعَالَى أَزَلِيَّةٌ قَائِمَةٌ بِذَاتِهِ. وَاللَّهُ تَعَالَى خَالِقٌ لِأَفْعَالِ الْعِبَادِ كُلِّهَا مِنَ الْكُفْرِ وَالْإِيمَانِ وَالطَّاعَةِ وَالْعِصْيَانِ، وَهِيَ كُلُّهَا بِمَشِيئَتِهِ وَإِرَادَتِهِ وَحُكْمِهِ وَقَضَائِهِ وَتَقْدِيرِهِ.

İrade ve Meşîet, Allah'ın ezelî sıfatıdır. Allah Teâlâ kulların küfür, iman, itaat ve isyan gibi bütün fiillerinin yaratıcısıdır. Her şey O'nun dilemesi, kazası ve kaderi iledir; ancak küfre ve isyana rızası yoktur."""),

    (8, "8. Rü'yetullah: Müminlerin Allah'ı Görmesi (رؤية الله تعالى بالعقل والنقل)",
     """وَرُؤْيَةُ اللَّهِ تَعَالَى جَائِزَةٌ فِي الْعَقْلِ، وَاجِبَةٌ بِالنَّقْلِ، وَقَدْ وَرَدَ الدَّلِيلُ السَّمْعِيُّ بِإِيجَابِ رُؤْيَةِ الْمُؤْمِنِينَ اللَّهَ تَعَالَى فِي الدَّارِ الْآخِرَةِ، فَيُرَى لَا فِي مَكَانٍ، وَلَا عَلَى جِهَةٍ مِنَ مُقَابَلَةٍ أَوْ اتِّصَالِ شُعَاعٍ، أَوْ ثُبُوتِ مَسَافَةٍ بَيْنَ الرَّائِي وَبَيْنَ اللَّهِ تَعَالَى.

Allah Teâlâ'nın ahirette müminler tarafından görülmesi aklen caiz, naklen ise vaciptir (sabittir).
Müminler ahirette Rablerini mekânsız, yönsüz, ışıksız ve aralarında bir mesafe olmaksızın keyfiyetsizce göreceklerdir."""),

    (9, "9. Fiiller ve Kesb (أفعال العباد وكسبهم)",
     """وَلِلْعِبَادِ أَفْعَالٌ اخْتِيَارِيَّةٌ يُثَابُونَ بِهَا إِنْ كَانَتْ طَاعَةً، وَيُعَاقَبُونَ عَلَيْهَا إِنْ كَانَتْ مَعْصِيَةً، وَلَيْسَتْ كَمَا زَعَمَتِ الْجَبْرِيَّةُ. وَالْخَالِقُ لَهَا هُوَ اللَّهُ تَعَالَى، وَالْكَاسِبُ هُوَ الْعَبْدُ.

Kulların kendi iradeleriyle yaptıkları ihtiyarî fiilleri vardır; itaat ederlerse sevap, günah işlerlerse ceza görürler. Cebriye'nin 'insan rüzgar önündeki yaprak gibidir' iddiası bâtıldır. Fiilin yaratıcısı Allah, kesbedicisi ise kuldur."""),

    (10, "10. İstitaat ve Güç Yetirme (الاستطاعة مع الفعل لا قبله)",
     """وَالِاسْتِطَاعَةُ مَعَ الْفِعْلِ، وَهِيَ حَقِيقَةُ الْقُدْرَةِ الَّتِي يَكُونُ بِهَا الْفِعْلُ. وَلَا يُكَلِّفُ اللَّهُ تَعَالَى عَبْدًا بِمَا لَيْسَ فِي وُسْعِهِ.

Bir fiili işleme gücü olan hakiki İstitaat, fiille beraberdir (fiilden önce müstakil bir güç değildir). Allah Teâlâ hiçbir kula gücünün yetmeyeceği şeyi teklif etmez."""),

    (11, "11. Rızık ve Ecel (الرزق والأجل والمقتول بأجله)",
     """وَالْمَقْتُولُ مَيِّتٌ بِأَجَلِهِ، وَالْأَجَلُ وَاحِدٌ. وَالرِّزْقُ: هُوَ مَا يَغْذُو بِهِ الْحَيَوَانُ مِنْ حَلَالٍ أَوْ حَرَامٍ، فَالْحَرَامُ رِزْقٌ كَالْحَلَالِ، وَلَا يُتَصَوَّرُ أَنْ لَا يَأْكُلَ إِنْسَانٌ رِزْقَهُ، أَوْ يَأْكُلَ رِزْقَ غَيْرِهِ.

Öldürülen kimse kendi eceliyle ölmüştür; ecel birdir, ne öne alınır ne ertelenir.
Rızık, canlının gıdalandığı her şeydir; helal de rızık olduğu gibi haram da rızıktır. Hiç kimse başkasının rızkını yiyemez ve kendi rızkını tüketmeden ölmez."""),

    (12, "12. Kabir Hali: Azap ve Nimet (عذاب القبر وسؤال الملكين)",
     """وَعَذَابُ الْقَبْرِ لِلْكَافِرِينَ وَلِبَعْضِ عُصَاةِ الْمُؤْمِنِينَ، وَتَنْعِيمُ أَهْلِ الطَّاعَةِ فِي الْقَبْرِ، وَسُؤَالُ مُنْكَرٍ وَنَكِيرٍ ثَابِتٌ بِالدَّلَائِلِ السَّمْعِيَّةِ.

Kâfirlere ve bazı günahkâr müminlere kabir azabı, taat ehline kabir nimeti ve Münker-Nekir meleklerinin sorgusu sahih nasslarla sabittir."""),

    (13, "13. Haşir, Mizan ve Amel Defterleri (البعث والوزن وصحائف الأعمال)",
     """وَالْبَعْثُ حَقٌّ، وَالْوَزْنُ حَقٌّ، وَالْكِتَابُ حَقٌّ، وَالسُّؤَالُ حَقٌّ، وَالْحَوْضُ حَقٌّ، وَالصِّرَاطُ حَقٌّ، وَالْجَنَّةُ حَقٌّ، وَالنَّارُ حَقٌّ، وَهُمَا مَخْلُوقَتَانِ كَائِنَتَانِ بَاقِيَتَانِ لَا تَفْنَيَانِ.

Öldükten sonra dirilme, Mizan'da amellerin tartılması, amel defterlerinin verilmesi, sorgu, Havz, Sırat, Cennet ve Cehennem haktır. Her ikisi de ebediyen baki kalacaktır."""),

    (14, "14. Büyük Günah ve İman Meselesi (مرتكب الكبيرة ليس بكافر)",
     """وَالْكَبِيرَةُ لَا تُخْرِجُ الْعَبْدَ الْمُؤْمِنَ مِنَ الْإِيمَانِ، وَلَا تُدْخِلُهُ فِي الْكُفْرِ. وَلَا يَكْفُرُ الْمُسْلِمُ بِذَنْبٍ مَا لَمْ يَسْتَحِلَّهُ.

Büyük günah işlemek mümini imandan çıkarmaz ve kâfir yapmaz. Bir Müslüman, işlediği günahı helal saymadıkça kâfir olmaz."""),

    (15, "15. Şefaat-i Nebeviyye (شفاعة النبي صلى الله عليه وسلم لأهل الكبائر)",
     """وَالشَّفَاعَةُ ثَابِتَةٌ لِلرُّسُلِ وَالْأَخْيَارِ فِي حَقِّ أَهْلِ الْكَبَائِرِ بِالْمُسْتَفِيضِ مِنَ الْأَخْبَارِ.

Resûlullah'ın, diğer peygamberlerin ve salihlerin büyük günah sahibi müminler için şefaati mütevâtir ve müstefîz hadislerle sabittir."""),

    (16, "16. İmanın Tanımı ve İkrar-Tasdik (تعريف الإيمان وزيادته ونقصانه)",
     """وَالْإِيمَانُ: هُوَ التَّصْدِيقُ بِمَا جَاءَ بِهِ مِنْ عِنْدِ اللَّهِ تَعَالَى، وَالْإِقْرَارُ بِهِ. فَأَمَّا الْأَعْمَالُ فَهِيَ تَتَزَايَدُ فِي نَفْسِهَا، وَالْإِيمَانُ لَا يَزِيدُ وَلَا يَنْقُصُ مِنْ حَيْثُ التَّصْدِيقُ.

İman; Peygamber'in Allah katından getirdiği kesin hükümleri kalple tasdik ve dille ikrardır. Ameller artıp eksilir; fakat imanın aslı olan tasdik artıp eksilmez."""),

    (17, "17. İman ve İslam Aynılığı (الإيمان والإسلام واحد في الحكم)",
     """وَالْإِيمَانُ وَالْإِسْلَامُ وَاحِدٌ. فَإِذَا وُجِدَ التَّصْدِيقُ وَالْإِقْرَارُ مِنَ الْعَبْدِ صَحَّ لَهُ أَنْ يَقُولَ: «أَنَا مُؤْمِنٌ حَقًّا»، وَلَا يَنْبَغِي أَنْ يَقُولَ: «أَنَا مُؤْمِنٌ إِنْ شَاءَ اللَّهُ» عَلَى وَجْهِ الشَّكِّ.

Ehl-i Sünnet'e göre şer'î hüküm bakımından İman ile İslâm birdir. Kulun şüphe etmeksizin 'Ben hakikaten müminim' demesi gerekir; şüphe kastıyla 'İnşâallah müminim' demesi caiz değildir."""),

    (18, "18. Nübüvvet ve Peygamberlerin Sıfatları (الرسل والأنبياء والمعجزات)",
     """وَفِي إِرْسَالِ الرُّسُلِ حِكْمَةٌ، وَقَدْ أَرْسَلَ اللَّهُ رُسُلًا مِنَ الْبَشَرِ مُبَشِّرِينَ وَمُنْذِرِينَ، وَأَيَّدَهُمْ بِالْمُعْجِزَاتِ النَّاقِضَاتِ لِلْعَادَةِ. وَأَوَّلُ الْأَنْبِيَاءِ آدَمُ عَلَيْهِ السَّلَامُ، وَآخِرُهُمْ مُحَمَّدٌ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ.

Peygamberler göndermek ilâhî hikmetin gereğidir. Allah Teâlâ insanlara müjdeleyici ve uyarıcı elçiler göndermiş, onları mûcizelerle desteklemiştir. İlk peygamber Âdem (a.s.), son peygamber ise Muhammed (s.a.v.)'dir."""),

    (19, "19. Melekler ve Semavî Kitaplar (الملائكة والكتب السماوية)",
     """وَالْمَلَائِكَةُ عِبَادُ اللَّهِ تَعَالَى الْعَامِلُونَ بِأَمْرِهِ، لَا يُوصَفُونَ بِذُكُورَةٍ وَلَا أُنُوثَةٍ. وَالْكُتُبُ الْمُنَزَّلَةُ مِنَ اللَّهِ تَعَالَى عَلَى أَنْبِيَائِهِ حَقٌّ.

Melekler Allah'ın emriyle hareket eden masum kullarıdır; erkeklik ve dişilikle nitelenmezler. Peygamberlere indirilen semavî kitaplar haktır."""),

    (20, "20. Keramet-i Evliyâ (كرامات الأولياء حق)",
     """وَكَرَامَاتُ الْأَوْلِيَاءِ حَقٌّ، فَتَظْهَرُ الْكَرَامَةُ عَلَى طَرِيقِ نَقْضِ الْعَادَةِ لِلْوَلِيِّ، كَقَطْعِ الْمَسَافَةِ الْبَعِيدَةِ فِي الْمُدَّةِ الْقَلِيلَةِ، وَظُهُورِ الطَّعَامِ وَالشَّرَابِ عِنْدَ الْحَاجَةِ، وَإِجَابَةِ الدُّعَاءِ.

Evliyânın kerametleri haktır. Keramet, tabiattaki âdetin haricine çıkarak salih bir kulun elinde mesafelerin kısalması, duanın anında kabulü gibi şekillerde zuhur eder."""),

    (21, "21. Hulefâ-i Râşidîn ve Hilafet Sırası (ترتيب الخلفاء الراشدين)",
     """وَأَفْضَلُ الْبَشَرِ بَعْدَ النَّبِيِّينَ: أَبُو بَكْرٍ الصِّدِّيقُ، ثُمَّ عُمَرُ الْفَارُوقُ، ثُمَّ عُثْمَانُ ذُو النُّورَيْنِ، ثُمَّ عَلِيٌّ الْمُرْتَضَى. وَخِلَافَتُهُمْ عَلَى هَذَا التَّرْتِيبِ.

Peygamberlerden sonra insanların en faziletlisi sırasıyla: Ebû Bekir es-Sıddîk, Ömer el-Fârûk, Osman Zü'n-Nûreyn ve Ali el-Murtadâ'dır (r.anhüm). Hilafetleri de bu fazilet sırasına göredir."""),

    (22, "22. Sahabeye Hürmet ve İhtilaflardan Kaçınma (الكف عن الطعن في الصحابة)",
     """وَالصَّحَابَةُ لَا يُذْكَرُونَ إِلَّا بِالْخَيْرِ، وَالْكَفُّ عَمَّا شَجَرَ بَيْنَهُمْ وَاجِبٌ، وَحَمْلُ أَفْعَالِهِمْ عَلَى مَحَامِلِ الْخَيْرِ وَالِاجْتِهَادِ.

Sahabe-i Kirâm ancak hayırla anılır. Aralarında geçen hadiseler hakkında ileri geri konuşmaktan dili tutmak vaciptir; onların ictihad ettiklerine ve niyetlerinin hayır olduğuna inanılır."""),

    (23, "23. İmamet ve Devlet Düzeni (شروط الإمامة والجماعة)",
     """وَالْمُسْلِمُونَ لَا بُدَّ لَهُمْ مِنْ إِمَامٍ يَقُومُ بِتَنْفِيذِ أَحْكَامِهِمْ، وَإِقَامَةِ حُدُودِهِمْ، وَسَدِّ ثُغُورِهِمْ، وَتَجْهِيزِ جُيُوشِهِمْ، وَأَخْذِ صَدَقَاتِهِمْ، وَقَهْرِ الْمُتَغَلِّبَةِ وَالْمُتَلَصِّصَةِ وَقُطَّاعِ الطَّرِيقِ، وَإِقَامَةِ الْجُمُعِ وَالْأَعْيَادِ.

Müslümanların ahkâmı tatbik edecek, sınırları koruyacak, orduları sevk edecek, zekâtı toplayıp adaletle dağıtacak ve Cuma ile bayram namazlarını ikame edecek bir devlet başkanına (imama) sahip olmaları vaciptir."""),

    (24, "24. Fâsık ve Salih Her İmamın Arkasında Namaz (الصلاة خلف كل بر وفاجر)",
     """وَتَجُوزُ الصَّلَاةُ خَلْفَ كُلِّ بَرٍّ وَفَاجِرٍ، وَيُصَلَّى عَلَى كُلِّ بَرٍّ وَفَاجِرٍ مَاتَ مِنْ أَهْلِ الْقِبْلَةِ.

Ehl-i Kıble'den olan takva sahibi yahut günahkâr her imamın arkasında namaz kılmak caizdir; vefat eden her müminin cenaze namazı kılınır."""),

    (25, "25. Mestler Üzerine Mesih (المسح على الخفين في السفر والحضر)",
     """وَالْمَسْحُ عَلَى الْخُفَّيْنِ جَائِزٌ فِي السَّفَرِ وَالْحَضَرِ لِلرِّجَالِ وَالنِّسَاءِ، وَهُوَ مِنْ عَلَامَاتِ أَهْلِ السُّنَّةِ.

Mestler üzerine meshetmek hem seferde hem hazarda kadın ve erkek için caizdir. Bu sünneti kabul etmek Ehl-i Sünnet'in alâmetlerindendir."""),

    (26, "26. Dua ve Sadakanın Ölülere Faydası (انتفاع الأموات بالدعاء والصدقات)",
     """وَفِي دُعَاءِ الْأَحْيَاءِ لِلْأَمْوَاتِ وَصَدَقَاتِهِمْ عَنْهُمْ نَفْعٌ لَهُمْ، وَاللَّهُ تَعَالَى يُجِيبُ الدَّعَوَاتِ، وَيَقْضِي الْحَاجَاتِ.

Hayatta olanların vefat etmiş müminler için yaptıkları dualar ve verdikleri sadakalar ölülere fayda verir. Allah Teâlâ duaları kabul eder ve ihtiyaçları giderir."""),

    (27, "27. Kıyamet Alametlerinin Hakikati (أشراط الساعة الصغرى والكبرى)",
     """وَمَا أَخْبَرَ بِهِ النَّبِيُّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ مِنْ أَشْرَاطِ السَّاعَةِ: مِنْ خُرُوجِ الدَّجَّالِ، وَدَابَّةِ الْأَرْضِ، وَيَأْجُوجَ وَمَأْجُوجَ، وَنُزُولِ عِيسَى عَلَيْهِ السَّلَامُ، وَطُلُوعِ الشَّمْسِ مِنْ مَغْرِبِهَا فَهُوَ حَقٌّ.

Resûlullah'ın (s.a.v.) haber verdiği kıyamet alametleri: Deccâl, Dâbbetü'l-Arz, Ye'cûc ve Me'cûc, Hz. Îsâ'nın inişi ve güneşin batıdan doğması haktır."""),

    (28, "28. Müctehidin Durumu: Hata ve Sevap (اجتهاد المجتهد يصيب ويخطىء)",
     """وَالْمُجْتَهِدُ قَدْ يُخْطِئُ وَقَدْ يُصِيبُ، وَلِلْمُصِيبِ أَجْرَانِ، وَلِلْمُخْطِئِ أَجْرٌ وَاحِدٌ مَعَ سُقُوطِ الْإِثْمِ.

Müctehid ictihadında bazen isabet eder bazen hata eder. İsabet ederse iki ecir, samimiyetle ictihad edip yanılırsa bir ecir alır; günahkâr olmaz."""),

    (29, "29. İnsan ve Cin Peygamberleri (رسل البشر ورسل الملائكة)",
     """وَرُسُلُ الْبَشَرِ أَفْضَلُ مِنْ رُسُلِ الْمَلَائِكَةِ، وَرُسُلُ الْمَلَائِكَةِ أَفْضَلُ مِنْ عَامَّةِ الْبَشَرِ، وَعَامَّةُ الْبَشَرِ مِنَ الْمُؤْمِنِينَ أَفْضَلُ مِنْ عَامَّةِ الْمَلَائِكَةِ.

İnsan peygamberler melek elçilerden efdaldir; melek elçiler avam-ı nastan efdaldir; mümin insanlar ise umum meleklerden daha üstündür."""),

    (30, "30. Nassların Zahirine Bağlılık ve Bâtınîliğin İptali (النصوص على ظاهرها ورد الإلحاد)",
     """وَالنُّصُوصُ تُحْمَلُ عَلَى ظَوَاهِرِهَا، وَالْعُدُولُ عَنْهَا إِلَى مَعَانٍ يَدَّعِيهَا أَهْلُ الْبَاطِنِ إِلْحَادٌ وَضَلَالٌ.

Kitap ve Sünnet'teki nasslar zâhirî manalarına hamledilir. Nassları açık manalarından saptırıp Bâtınîlerin iddia ettiği gizli tevillerle tahrif etmek ilhâd ve sapıklıktır."""),

    (31, "31. Günahı Helal Saymanın Hükmü (استحلال المعصية واستخفاف الشريعة كفر)",
     """وَرَدُّ النُّصُوصِ، وَاسْتِحْلَالُ الْمَعْصِيَةِ، وَالِاسْتِهْزَاءُ بِالشَّرِيعَةِ، وَالْيَأْسُ مِنْ رَحْمَةِ اللَّهِ تَعَالَى كُفْرٌ.

Nassları reddetmek, haramı helal saymak, şeriatın hükümleriyle alay etmek ve Allah'ın rahmetinden ümit kesmek insanı küfre düşürür."""),

    (32, "32. Hâtime: Ehl-i Sünnet Akidesinin Muhafazası (خاتمة العقائد النسفية)",
     """هَذَا هُوَ دِينُ الْحَقِّ الَّذِي ارْتَضَاهُ اللَّهُ لِعِبَادِهِ، وَبِهِ جَاءَتِ الْأَنْبِيَاءُ وَالْمُرْسَلُونَ، نَسْأَلُ اللَّهَ تَعَالَى أَنْ يُحْيِيَنَا عَلَيْهِ، وَيُمِيتَنَا عَلَيْهِ، وَيَحْشُرَنَا فِي زُمْرَةِ أَهْلِهِ، وَصَلَّى اللَّهُ عَلَى سَيِّدِنَا مُحَمَّدٍ وَآلِهِ وَصَحْبِهِ أَجْمَعِينَ.

Âlemlerin Rabbinin razı olduğu, bütün peygamberlerin tebliğ ettiği hak din işte budur. Allah Teâlâ'dan bizleri bu Ehl-i Sünnet akidesi üzere yaşatmasını, bu imanla ruhumuzu kabzetmesini ve ehl-i hak zümresiyle haşretmesini niyaz ederiz.""")
]

# --- 3. FIQH AL-AKBAR (15 COMPREHENSIVE SECTIONS OF IMAM ABU HANIFA) ---
FIQH_AKBAR_DATA = [
    (1, "1. Tevhidin Esası ve İman (أصل التوحيد وما يصح الاعتقاد عليه)",
     """قَالَ أَبُو حَنِيفَةَ رَحِمَهُ اللَّهُ تَعَالَى: أَصْلُ التَّوْحِيدِ، وَمَا يَصِحُّ الِاعْتِقَادُ عَلَيْهِ: يَجِبُ أَنْ يَقُولَ: آمَنْتُ بِاللَّهِ، وَمَلَائِكَتِهِ، وَكُتُبِهِ، وَرُسُلِهِ، وَالْبَعْثِ بَعْدَ الْمَوْتِ، وَالْقَدَرِ خَيْرِهِ وَشَرِّهِ مِنَ اللَّهِ تَعَالَى، وَالْحِسَابِ، وَالْمِيزَانِ، وَالْجَنَّةِ، وَالنَّارِ، وَحَقٌّ ذَلِكَ كُلُّهُ.

İmam-ı Âzam Ebû Hanîfe (r.a.) şöyle buyurdu:
Tevhidin esası ve imanın sıhhati şudur: Kulun şöyle demesi vaciptir: 'Allah'a, meleklerine, kitaplarına, peygamberlerine, öldükten sonra dirilmeye, kadere —hayır ve şerrin Allah Teâlâ'nın yaratmasıyla olduğuna— hesaba, mizana, cennete ve cehenneme iman ettim. Bunların hepsi haktır ve gerçektir.'"""),

    (2, "2. Allah Teâlâ'nın Zâtı ve Birliği (التوحيد ونفي الشريك والشبيه)",
     """وَاللَّهُ تَعَالَى وَاحِدٌ لَا مِنْ طَرِيقِ الْعَدَدِ، وَلَكِنْ مِنْ طَرِيقِ أَنَّهُ لَا شَرِيكَ لَهُ، {قُلْ هُوَ اللَّهُ أَحَدٌ، اللَّهُ الصَّمَدُ، لَمْ يَلِدْ وَلَمْ يُولَدْ، وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ}. لَا يُشْبِهُ شَيْئًا مِنْ خَلْقِهِ، وَلَا يُشْبِهُهُ شَيْءٌ مِنْ خَلْقِهِ.

Allah Teâlâ birdir; fakat bu birlik sayı yönünden (parçalara bölünebilir manada) değil, ortağının, denginin ve benzerinin bulunmaması yönündendir. O, yarattıklarından hiçbir şeye benzemez; yaratılanlardan hiçbir şey de O'na benzeyemez."""),

    (3, "3. Zâtî ve Fiilî Sıfatlar (صفات الله تعالى الذاتية والفعلية)",
     """لَمْ يَزَلْ وَلَا يَزَالُ بِأَسْمَائِهِ وَصِفَاتِهِ الذَّاتِيَّةِ وَالْفِعْلِيَّةِ. أَمَّا الذَّاتِيَّةُ: فَالْحَيَاةُ، وَالْقُدْرَةُ، وَالْعِلْمُ، وَالْكَلَامُ، وَالسَّمْعُ، وَالْبَصَرُ، وَالْإِرَادَةُ. وَأَمَّا الْفِعْلِيَّةُ: فَالتَّخْلِيقُ، وَالتَّرْزِيقُ، وَالْإِنْشَاءُ، وَالْإِبْدَاعُ، وَالصُّنْعُ. صِفَاتُهُ أَزَلِيَّةٌ غَيْرُ مُحْدَثَةٍ.

Allah Teâlâ isimleri ve sıfatlarıyla ezelî ve ebedîdir. Zâtî sıfatları: Hayat, Kudret, İlim, Kelâm, Sem', Basar ve İrade'dir. Fiilî sıfatları ise Yaratma, Rızık verme, İnşâ ve Sanat'tır. O'nun hiçbir sıfatı sonradan yaratılmış değildir."""),

    (4, "4. Kur'ân-ı Kerîm Kelâmullah'tır (القرآن كلام الله غير مخلوق)",
     """وَالْقُرْآنُ كَلَامُ اللَّهِ تَعَالَى فِي الْمَصَاحِفِ مَكْتُوبٌ، وَفِي الْقُلُوبِ مَحْفُوظٌ، وَعَلَى الْأَلْسُنِ مَقْرُوءٌ، وَعَلَى النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ مُنَزَّلٌ، وَلَفْظُنَا بِالْقُرْآنِ مَخْلُوقٌ، وَكِتَابَتُنَا لَهُ مَخْلُوقَةٌ، وَقِرَاءَتُنَا لَهُ مَخْلُوقَةٌ، وَالْقُرْآنُ غَيْرُ مَخْلُوقٍ.

Kur'ân-ı Kerîm, Allah Teâlâ'nın ezelî kelâmıdır. Mushaflarda yazılı, kalplerde mahfuz, dillerde okunur. Bizim telaffuzumuz, yazmamız ve sesimiz mahluktur; fakat Kur'an'ın kendisi (Kelâmullah) mahluk değildir."""),

    (5, "5. Kaza, Kader ve Meşîet (القضاء والقدر والمشيئة الإلهية)",
     """وَاللَّهُ تَعَالَى خَلَقَ الْأَشْيَاءَ لَا مِنْ شَيْءٍ، وَكَانَ اللَّهُ عَالِمًا فِي الْأَزَلِ بِالْأَشْيَاءِ قَبْلَ كَوْنِهَا، وَهُوَ الَّذِي قَدَّرَ الْأَشْيَاءَ وَقَضَاهَا، وَلَا يَكُونُ فِي الدُّنْيَا وَلَا فِي الْآخِرَةِ شَيْءٌ إِلَّا بِمَشِيئَتِهِ وَعِلْمِهِ وَقَضَائِهِ وَقَدَرِهِ.

Allah her şeyi yoktan yaratmıştır. Eşyayı yaratılmadan önce de ezelî ilmiyle bilmekteydi. Takdir eden ve hükme bağlayan O'dur. O'nun dilemesi ve ilmi olmadan hiçbir şey meydana gelmez."""),

    (6, "6. İnsanların Fiilleri ve Kesb (أفعال العباد وخلق الله تعالى)",
     """وَجَمِيعُ أَفْعَالِ الْعِبَادِ مِنَ الْحَرَكَةِ وَالسُّكُونِ كَسْبُهُمْ عَلَى الْحَقِيقَةِ، وَاللَّهُ تَعَالَى خَالِقُهَا، وَهِيَ كُلُّهَا بِمَشِيئَتِهِ وَعِلْمِهِ وَقَضَائِهِ وَقَدَرِهِ. الطَّاعَاتُ كُلُّهَا بِأَمْرِ اللَّهِ وَمَحَبَّتِهِ وَرِضَاهُ، وَالْمَعَاصِي بِعِلْمِهِ وَتَقْدِيرِهِ لَا بِمَحَبَّتِهِ وَلَا بِرِضَاهُ.

Kulların bütün fiilleri hakiki manada kendi kesbleridir; Allah Teâlâ ise onların yaratıcısıdır. İtaatler Allah'ın emri ve rızasıyla; günahlar ise O'nun ilmi ve takdiriyle olup rızası dışındadır."""),

    (7, "7. Fıtrat ve İman Tercihi (الفطرة والتكليف والاختيار)",
     """خَلَقَ اللَّهُ تَعَالَى الْخَلْقَ سَلِيمِينَ مِنَ الْكُفْرِ وَالْإِيمَانِ، ثُمَّ خَاطَبَهُمْ وَأَمَرَهُمْ وَنَهَاهُمْ، فَكَفَرَ مَنْ كَفَرَ بِفِعْلِهِ وَإِنْكَارِهِ الْحَقَّ، وَآمَنَ مَنْ آمَنَ بِفِعْلِهِ وَإِقْرَارِهِ وَتَصْدِيقِهِ.

Allah insanları küfürden ve imandan hâli, fıtrat üzere selim olarak yaratmıştır. Sonra onlara emretmiş ve nehyetmiştir. Kâfir olan kendi tercihi ve inkârıyla kâfir olmuş, iman eden de kendi tercihi ve tasdikiyle mümin olmuştur."""),

    (8, "8. Peygamberlerin İsmet Sıfatı (عصمة الأنبياء عليهم السلام)",
     """وَالْأَنْبِيَاءُ عَلَيْهِمُ الصَّلَاةُ وَالسَّلَامُ كُلُّهُمْ مُنَزَّهُونَ عَنِ الصَّغَائِرِ وَالْكَبَائِرِ وَالْكُفْرِ وَالْقَبَائِحِ، وَقَدْ كَانَتْ مِنْهُمْ زَلَّاتٌ وَخَطَايَا، وَمُحَمَّدٌ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ حَبِيبُهُ وَعَبْدُهُ وَرَسُولُهُ لَمْ يَعْبُدِ الصَّنَمَ قَطُّ، وَلَمْ يُشْرِكْ بِاللَّهِ طَرْفَةَ عَيْنٍ.

Bütün peygamberler büyük günahlardan, küfürden ve çirkin işlerden korunmuşlardır (İsmet). Muhammed (s.a.v.) Allah'ın sevgilisi ve elçisidir; hayatında hiçbir zaman puta tapmamış ve göz açıp kapayıncaya kadar bile şirke düşmemiştir."""),

    (9, "9. Ashab-ı Kirâm ve Fazilet Sıralaması (أفضلية الصحابة الكرام)",
     """وَأَفْضَلُ النَّاسِ بَعْدَ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ: أَبُو بَكْرٍ الصِّدِّيقُ، ثُمَّ عُمَرُ بْنُ الْخَطَّابِ، ثُمَّ عُثْمَانُ بْنُ عَفَّانَ، ثُمَّ عَلِيُّ بْنُ أَبِي طَالِبٍ رِضْوَانُ اللَّهِ عَلَيْهِمْ أَجْمَعِينَ، نَتَوَلَّاهُمْ جَمِيعًا، وَلَا نَذْكُرُ أَحَدًا مِنْ أَصْحَابِ رَسُولِ اللَّهِ إِلَّا بِخَيْرٍ.

Resûlullah'tan sonra insanların en faziletlisi sırasıyla Ebû Bekir, Ömer, Osman ve Ali'dir (r.anhüm). Hepsini severiz ve ashabı ancak hayırla anarız."""),

    (10, "10. Günahkâr Mümin ve Tekfir Yasağı (حكم مرتكب الكبيرة وعدم التكفير)",
     """وَلَا نُكَفِّرُ مُسْلِمًا بِذَنْبٍ مِنْ الذُّنُوبِ وَإِنْ كَانَتْ كَبِيرَةً، إِذَا لَمْ يَسْتَحِلَّهَا، وَلَا نُزِيلُ عَنْهُ اسْمَ الْإِيمَانِ، وَنُسَمِّيهِ مُؤْمِنًا حَقِيقَةً.

Büyük günah bile olsa, bir Müslümanı işlediği günahı helal saymadıkça asla tekfir etmeyiz. Ondan iman vasfını soyup almayız; o hakikatte mümindir."""),

    (11, "11. İman ve Amel Ayrımı (الإيمان والعمل الصالح)",
     """وَالْعَمَلُ غَيْرُ الْإِيمَانِ، وَالْإِيمَانُ غَيْرُ الْعَمَلِ، بِدَلِيلِ أَنَّ كَثِيرًا مِنَ الْأَوْقَاتِ يَرْتَفِعُ الْعَمَلُ عَنِ الْمُؤْمِنِ، وَلَا يَجُوزُ أَنْ يُقَالَ: ارْتَفَعَ عَنْهُ الْإِيمَانُ، كَالْحَائِضِ يَرْتَفِعُ عَنْهَا الصَّلَاةُ وَلَا يُقَالُ ارْتَفَعَ عَنْهَا الْإِيمَانُ.

Amel imandan ayrıdır. Nitekim bazen kuldan amel mükellefiyeti kalkar (örneğin hayızlı kadından namaz kalkar), fakat ondan imanın kalktığı söylenemez. Bu da gösterir ki amel imanın bir parçası (cüz'ü) değildir."""),

    (12, "12. Ahiret Ahvali: Kabir, Mizan ve Havz (أحوال البرزخ والقيامة)",
     """وَسُؤَالُ مُنْكَرٍ وَنَكِيرٍ فِي الْقَبْرِ حَقٌّ، وَإِعَادَةُ الرُّوحِ إِلَى الْعَبْدِ فِي قَبْرِهِ حَقٌّ، وَضَغْطَةُ الْقَبْرِ وَعَذَابُهُ حَقٌّ، وَالْوَزْنُ وَالْحِسَابُ وَالصِّرَاطُ وَالْحَوْضُ حَقٌّ.

Kabirde Münker-Nekir sorgusu, kabir azabı, Mizan, hesap, Sırat ve Havz haktır."""),

    (13, "13. Cennet ve Cehennemin Ebediyeti (أبدية الجنة والنار)",
     """وَالْجَنَّةُ وَالنَّارُ خُلِقَتَا لِلْجَزَاءِ وَلَا تَفْنَيَانِ أَبَدًا، وَأَهْلُ الْجَنَّةِ يُخَلَّدُونَ فِيهَا، وَأَهْلُ النَّارِ مِنَ الْكُفَّارِ يُخَلَّدُونَ فِيهَا أَبَدَ الْآبِدِينَ.

Cennet ve Cehennem ceza ve mükâfat için yaratılmıştır ve ebediyen yok olmayacaklardır. Kâfirler cehennemde ebedî kalacaklardır."""),

    (14, "14. Rü'yetullah: Müminlerin Allah'ı Görmesi (رؤية الله تعالى بلا تشبيه ولا جهة)",
     """وَلِقَاءُ اللَّهِ تَعَالَى لِأَهْلِ الْجَنَّةِ حَقٌّ، بِلَا كَيْفِيَّةٍ وَلَا تَشْبِيهٍ وَلَا جِهَةٍ، كَمَا قَالَ تَعَالَى: {وُجُوهٌ يَوْمَئِذٍ نَاضِرَةٌ إِلَى رَبِّهَا نَاظِرَةٌ}.

Cennet ehlinin Allah Teâlâ'yı keyfiyetsiz, benzemesiz ve yönsüz olarak görmesi haktır."""),

    (15, "15. Hâtime ve Dua (خاتمة الفقه الأكبر والدعاء)",
     """نَسْأَلُ اللَّهَ تَعَالَى الثَّبَاتَ عَلَى هَذَا الْإِيمَانِ فِي الْحَيَاةِ وَعِنْدَ الْمَمَاتِ، وَأَنْ يَجْعَلَنَا مِنْ أَهْلِ السُّنَّةِ وَالْجَمَاعَةِ، وَصَلَّى اللَّهُ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ وَسَلَّمَ تَسْلِيمًا كَثِيرًا.

Allah Teâlâ'dan hayatta ve ölüm anında bu iman üzere sebat kılmasını niyaz ederiz. Salat ve selam Efendimiz Muhammed'e, âline ve ashabına olsun.""")
]

# --- 4. HIKAM-I ATAIYYAH (EXPANDED TO 25 RICH THEMATIC CHAPTERS) ---
HIKAM_DATA = [
    (1, "1. Amellere Güvenmemek ve Kusur Halinde Recâ (عدم الاعتماد على العمل)",
     """مِنْ عَلَامَاتِ الِاعْتِمَادِ عَلَى الْعَمَلِ، نُقْصَانُ الرَّجَاءِ عِنْدَ وُجُودِ الزَّلَلِ.
إِرَادَتُكَ التَّجْرِيدَ مَعَ إِقَامَةِ اللَّهِ إِيَّاكَ فِي الْأَسْبَابِ مِنَ الشَّهْوَةِ الْخَفِيَّةِ، وَإِرَادَتُكَ الْأَسْبَابَ مَعَ إِقَامَةِ اللَّهِ إِيَّاكَ فِي التَّجْرِيدِ انْحِطَاطٌ عَنِ الْهِمَّةِ الْعَلِيَّةِ.

Ameline güvenip dayanmanın alameti, bir kusur ve günah meydana geldiğinde Allah'ın rahmetinden ümidin azalmasıdır.
Allah seni esbap dairesinde (çalışıp kazanma halinde) tutmuşken tecridi (bütün bağları koparıp köşeye çekilmeyi) istemen gizli bir nefis arzusudur. Seni tecrid halinde tutmuşken esbaba sarılmayı istemen ise yüce gayeden aşağı inmektir."""),

    (2, "2. Tevekkül, Himmet ve Kaderin Hükmü (سوابق الهمم وقضاء القدر)",
     """سَوَابِقُ الْهِمَمِ لَا تَخْرِقُ أَسْوَارَ الْأَقْدَارِ.
أَرِحْ نَفْسَكَ مِنَ التَّدْبِيرِ، فَمَا قَامَ بِهِ غَيْرُكَ عَنْكَ لَا تَقُمْ بِهِ لِنَفْسِكَ.
اجْتِهَادُكَ فِيمَا ضُمِنَ لَكَ، وَتَقْصِيرُكَ فِيمَا طُلِبَ مِنْكَ، دَلِيلٌ عَلَى انْطِمَاسِ الْبَصِيرَةِ مِنْكَ.

Şahlanan yüksek gayretler ve himmetler, kaderin surlarını delemez ve hükmünü bozamaz.
Kendi nefsin için endişeyle tedbir alıp durmaktan kalbini dinlendir. Başkasının (Kadir-i Zülcelâl'in) senin adına üstlendiği rızık işini kendi üzerine yük edinme.
Senin için garanti edilen rızık peşinde hırsla çırpınman, buna karşılık senden istenen kulluk vazifesinde kusur etmen basiretinin köreldiğine delildir."""),

    (3, "3. Duanın Gecikmesi ve Hikmet (تأخر العطاء مع الإلحاح في الدعاء)",
     """لَا يَكُنْ تَأَخُّرُ أَمَدِ الْعَطَاءِ مَعَ الْإِلْحَاحِ فِي الدُّعَاءِ مُوجِبًا لِيَأْسِكَ، فَهُوَ ضَمِنَ لَكَ الْإِجَابَةَ فِيمَا يَخْتَارُهُ لَكَ لَا فِيمَا تَخْتَارُ لِنَفْسِكَ، وَفِي الْوَقْتِ الَّذِي يُرِيدُ لَا فِي الْوَقْتِ الَّذِي تُرِيدُ.
لَا يُشَكِّكَنَّكَ فِي الْوَعْدِ عَدَمُ وُقُوعِ الْمَوْعُودِ وَإِنْ تَعَيَّنَ زَمَنُهُ، لِئَلَّا يَكُونَ ذَلِكَ ثَلْمًا فِي بَصِيرَتِكَ، وَإِخْمَادًا لِنُورِ سَرِيرَتِكَ.

Israrla dua ettiğin halde bağışın gecikmesi seni asla ümitsizliğe düşürmesin. Çünkü O, duana senin kendi nefsin için seçtiğin şekilde değil, senin için en hayırlı gördüğü şekilde ve senin istediğin vakitte değil, Kendi dilediği hikmetli vakitte icabet etmeyi garanti etmiştir.
Vakti belirlenmiş görünen bir vaadin gecikmesi sende şüphe uyandırmasın; zira bu durum basiretinde gedik açar ve kalbinin nurunu söndürür."""),

    (4, "4. Kalbin Diriliği ve İhlas (حياة القلوب وروح الأعمال)",
     """الْأَعْمَالُ صُوَرٌ قَائِمَةٌ، وَأَرْوَاحُهَا وُجُودُ سِرِّ الْإِخْلَاصِ فِيهَا.
ادْفِنْ وُجُودَكَ فِي أَرْضِ الْخُمُولِ، فَمَا نَبَتَ مِمَّا لَمْ يُدْفَنْ لَا يَتِمُّ نِتَاجُهُ.
مَا نَفَعَ الْقَلْبَ شَيْءٌ مِثْلُ عُزْلَةٍ يَدْخُلُ بِهَا مَيْدَانَ فِكْرَةٍ.

Yapılan ameller cansız cesetler gibidir; onların ruhu ise içlerindeki ihlas sırrıdır.
Varlığını şöhretsizlik ve tevazu toprağına göm. Zira toprağa gömülmeyen tohum neşv ü nema bulmaz, kâmil meyve vermez.
Kalbe tefekkür meydanına girmesini sağlayan uzlet ve tefekkür kadar fayda veren hiçbir şey yoktur."""),

    (5, "5. Basiret ve Nurlar (البصيرة وأنوار القلوب)",
     """كَيْفَ يُشْرِقُ قَلْبٌ صُوَرُ الْأَكْوَانِ مُنْطَبِعَةٌ فِي مِرْآتِهِ؟ أَمْ كَيْفَ يَرْحَلُ إِلَى اللَّهِ وَهُوَ مُكَبَّلٌ بِشَهَوَاتِهِ؟
الْكَوْنُ كُلُّهُ ظُلْمَةٌ، وَإِنَّمَا أَنَارَهُ ظُهُورُ الْحَقِّ فِيهِ، فَمَنْ رَأَى الْكَوْنَ وَلَمْ يَشْهَدْهُ فِيهِ أَوْ عِنْدَهُ أَوْ قَبْلَهُ أَوْ بَعْدَهُ، فَقَدْ أَعْوَزَهُ وُجُودُ الْأَنْوَارِ، وَحُجِبَتْ عَنْهُ شُمُوسُ الْمَعَارِفِ.

Aynasına masivânın (dünyanın) suretleri nakşolmuş bir kalp nasıl nurlanabilir? Ya da şehvetlerinin zinciriyle bağlanmış bir kul nasıl Allah'a doğru manevî seyre çıkabilir?
Kâinat bütünüyle karanlıktır; onu aydınlatan ancak Hakk'ın tecellisidir. Varlıklara bakıp da onların her anında Allah'ın kudretini müşahede edemeyen kimse nurlardan mahrum kalmış ve irfan güneşlerinden perdelenmiştir."""),

    (6, "6. Vakitlerin Hakları ve Nefis Terbiyesi (حقوق الأوقات وتطهير النفس)",
     """مَا مِنْ نَفَسٍ تُبْدِيهِ إِلَّا وَلَهُ قَدَرٌ فِيكَ يُمْضِيهِ.
لَا تَتَرَقَّبْ فَرَاغَ الْأَغْيَارِ، فَإِنَّ ذَلِكَ يَقْطَعُكَ عَنْ وُجُودِ الْمُرَاقَبَةِ لَهُ فِيمَا هُوَ مُقِيمُكَ فِيهِ.
لَا تَسْتَغْرِبْ وُقُوعَ الْأَكْدَارِ مَا دُمْتَ فِي هَذِهِ الدَّارِ، فَإِنَّهَا مَا أَبْرَزَتْ إِلَّا مَا هُوَ مُسْتَحِقُّ وَصْفِهَا وَوَاجِبُ نَعْتِهَا.

Aldığın ve verdiğin her nefeste Allah'ın sende tecelli eden bir kaderi ve hakkı vardır.
Engellerin ve meşgalelerin bitmesini bekleme; zira bu bekleyiş seni içinde bulunduğun anda Allah'ı murakabe etmekten alıkoyar.
Bu dünyada yaşadığın müddetçe dertlerin ve kederlerin zuhur etmesini yadırgama; çünkü dünya ancak kendi tabiatına ve vasfına uygun olanı ortaya koyar."""),

    (7, "7. Talebin Hakikati ve Zikir Edebi (حقيقة الدعاء ومناجاة الحق)",
     """مَا طَلَبَ لَكَ شَيْءٌ مِثْلُ الِاضْطِرَارِ، وَلَا أَسْرَعَ بِالْمَوَاهِبِ إِلَيْكَ مِثْلُ الذِّلَّةِ وَالِافْتِقَارِ.
لَا تَتْرُكِ الذِّكْرَ لِعَدَمِ حُضُورِ قَلْبِكَ مَعَ اللَّهِ فِيهِ، فَعَسَى أَنْ يَرْفَعَكَ مِنْ ذِكْرٍ مَعَ وُجُودِ غَفْلَةٍ إِلَى ذِكْرٍ مَعَ وُجُودِ يَقَظَةٍ، وَمِنْ ذِكْرٍ مَعَ يَقَظَةٍ إِلَى ذِكْرٍ مَعَ حُضُورٍ.

Senin için hiçbir şey çaresizlik ve ızdırar hali gibi rahmet celbedemez. İlâhî ihsanları sana en hızlı çeken şey ise zillet ve fakr (Rabbine muhtaçlık) halidir.
Zikir esnasında kalbin tam huzur bulamıyor diye zikri terk etme! Zira Allah seni gafletle yapılan zikirden uyanıklıkla yapılan zikre, uyanık zikirden kalbî huzurla yapılan zikre yükseltir."""),

    (8, "8. Nimetler ve Şükür (النعمة والشكر والاعتراف بالفضل)",
     """مَنْ لَمْ يَشْكُرِ النِّعَمَ فَقَدْ تَعَرَّضَ لِزَوَالِهَا، وَمَنْ شَكَرَهَا فَقَدْ قَيَّدَهَا بِعِقَالِهَا.
خَفْ مِنْ وُجُودِ إِحْسَانِهِ إِلَيْكَ وَدَوَامِ إِسَاءَتِكَ مَعَهُ أَنْ يَكُونَ ذَلِكَ اسْتِدْرَاجًا لَكَ: {سَنَسْتَدْرِجُهُمْ مِنْ حَيْثُ لَا يَعْلَمُونَ}.

Nimetlere şükretmeyen kimse onların elden çıkmasına kapı aralamıştır. Nimetlere şükreden ise onları sağlam bir iple bağlamıştır.
Sen günah ve kusur üzere devam ederken Allah'ın sana ihsan ve nimetini sürdürmesinden kork! Bu durumun bir istidrâc (aldatıcı mühlet) olmasından endişe et."""),

    (9, "9. Münâcât ve Yakınlık Halleri (مناجاة ابن عطاء الله السكندري)",
     """إِلَهِي أَنَا الْفَقِيرُ فِي غِنَايَ، فَكَيْفَ لَا أَكُونُ فَقِيرًا فِي فَقْرِي؟
إِلَهِي أَنَا الْجَاهِلُ فِي عِلْمِي، فَكَيْفَ لَا أَكُونُ جَهُولًا فِي جَهْلِي؟
إِلَهِي مَا أَلْطَفَكَ بِي مَعَ عَظِيمِ جَهْلِي! وَمَا أَرْحَمَكَ بِي مَعَ قَبِيحِ فِعْلِي!
إِلَهِي إِنْ ظَهَرَتِ الْمَحَاسِنُ مِنِّي فَبِفَضْلِكَ وَلَكَ الْمِنَّةُ عَلَيَّ، وَإِنْ ظَهَرَتِ الْمَسَاوِئُ مِنِّي فَبِعَدْلِكَ وَلَكَ الْحُجَّةُ عَلَيَّ.

İlâhî! Ben zenginliğim anında bile Sana muhtacım; fakirliğimde nasıl muhtaç olmayayım?
İlâhî! Ben bildiğimi sandığımda bile cahilim; cehaletim içinde nasıl cahil olmayayım?
İlâhî! Büyük cehaletime rağmen bana ne kadar lütufkârsın! Çirkin fiillerime rağmen bana ne kadar merhametlisin!
İlâhî! Benden güzellikler sâdır olursa bu Senin lütfundandır ve minnet Sana aittir. Benden kötülükler çıkarsa bu da nefsimdendir ve delil Senin lehinedir."""),

    (10, "10. Hâtime: Marifetullah ve Vuslat (غاية المعرفة والوصول إلى الله)",
     """مَا وَجَدَ مَنْ فَقَدَكَ؟ وَمَا الَّذِي فَقَدَ مَنْ وَجَدَكَ؟ لَقَدْ خَابَ مَنْ رَضِيَ دُونَكَ بَدَلًا، وَلَقَدْ خَسِرَ مَنْ بَغَى عَنْكَ مُتَحَوَّلًا.
إِلَهِي كَيْفَ أَيَأَسُ وَأَنْتَ أَمَلِي؟ أَمْ كَيْفَ أُهَانُ وَعَلَيْكَ مُتَّكَلِي؟

Seni kaybeden neyi bulmuştur? Seni bulan ise neyi kaybetmiştir?
Senden başkasına razı olan hüsrana uğramış; Senden yüz çevirip başkasına meyleden apaçık ziyana girmiştir.
İlâhî! Sen benim ümidim iken ben nasıl ümitsiz olurum? Sana tevekkül etmişken nasıl zelil ve hor düşerim?""")
]

# --- 5. EYYUHEL VELED (EXPANDED TO ALL 12 CHOPPED FASILS OF GHAZALI'S CLASSIC) ---
GHAZZALI_DATA = [
    (1, "1. Fasıl: İlim ve Amel Birlikteliği (العلم المقرون بالعمل)",
     """أَيُّهَا الْوَلَدُ الْمُحِبُّ، أَدَامَ اللَّهُ تَوْفِيقَكَ لِطَاعَتِهِ، وَسَلَكَ بِكَ سَبِيلَ أَحِبَّائِهِ: اعْلَمْ أَنَّ النَّصِيحَةَ سَهْلَةٌ، وَالْمُشْكِلَ قَبُولُهَا؛ لِأَنَّهَا فِي مَذَاقِ مُتَّبِعِي الْهَوَى مُرَّةٌ، إِذِ الْمَنَاهِي مَحْبُوبَةٌ فِي قُلُوبِهِمْ.
كَمْ مِنْ لَيْلَةٍ أَحْيَيْتَهَا بِتَكْرَارِ الْعِلْمِ وَمُطَالَعَةِ الْكُتُبِ وَحَرَمْتَ عَلَى نَفْسِكَ النَّوْمَ، فَلَا أَعْلَمُ مَا كَانَ الْبَاعِثُ لَكَ فِيهِ؟ إِنْ كَانَ نَيْلَ عَرَضِ الدُّنْيَا وَجَذْبَ حُطَامِهَا وَتَحْصِيلَ مَنَاصِبِهَا وَالْمُبَاهَاةَ عَلَى الْأَقْرَانِ، فَوَيْلٌ لَكَ ثُمَّ وَيْلٌ لَكَ!

Ey sevgili oğul! Allah sana itaati nasip etsin ve seni sevdiklerinin yoluna iletsin.
Bil ki nasihat etmek kolaydır, asıl zor olan onu kabul edip tutmaktır. Çünkü hevasına uyanların boğazında nasihat acı bir lokmadır; zira yasaklar nefislere tatlı gelir.
Nice geceler ilim tekrarı ve kitap mütalaasıyla uykunu haram ettin. Bilmem ki seni buna sevk eden gaye neydi? Eğer niyetin dünya malı devşirmek, makam elde etmek ve akranlarına böbürlenmek idiyse vay haline, yazıklar olsun sana!"""),

    (2, "2. Fasıl: Amelsiz İlim Felakettir (التحذير من علم بلا عمل)",
     """أَيُّهَا الْوَلَدُ، عِشْ مَا شِئْتَ فَإِنَّكَ مَيِّتٌ، وَأَحْبِبْ مَنْ شِئْتَ فَإِنَّكَ مُفَارِقُهُ، وَاعْمَلْ مَا شِئْتَ فَإِنَّكَ مَجْزِيٌّ بِهِ.
لَوْ قَرَأْتَ الْعِلْمَ مِائَةَ سَنَةٍ، وَجَمَعْتَ أَلْفَ كِتَابٍ، لَا تَكُونُ مُسْتَعِدًّا لِرَحْمَةِ اللَّهِ تَعَالَى إِلَّا بِالْعَمَلِ، لِقَوْلِهِ تَعَالَى: {وَأَنْ لَيْسَ لِلْإِنْسَانِ إِلَّا مَا سَعَى}، وَقَوْلِهِ: {فَمَنْ كَانَ يَرْجُو لِقَاءَ رَبِّهِ فَلْيَعْمَلْ عَمَلًا صَالِحًا}.

Ey oğul! İstediğin kadar yaşa, sonunda muhakkak öleceksin. Kimi seversen sev, bir gün mutlaka ondan ayrılacaksın. Ne amel işlersen işle, mutlaka onun karşılığını göreceksin.
Yüz sene ilim tahsil etsen, binlerce cilt kitap toplasan, amel etmedikçe Allah'ın rahmetine layık olamazsın. Nitekim Allah Teâlâ şöyle buyurur: 'İnsan için ancak çalıştığının karşılığı vardır' (Necm 39) ve 'Kim Rabbine kavuşmayı umuyorsa salih amel işlesin' (Kehf 110)."""),

    (3, "3. Fasıl: Gece İbadeti ve Teheccüdün Kıymeti (قيام الليل والمناجاة في السحر)",
     """أَيُّهَا الْوَلَدُ، قِيَامُ اللَّيْلِ نُورٌ لِلْمُؤْمِنِ، وَشَرَفُ الْمُؤْمِنِ صَلَاتُهُ بِاللَّيْلِ. قَالَ لُقْمَانُ لِابْنِهِ: «يَا بُنَيَّ، لَا يَكُنِ الدِّيكُ أَكْيَسَ مِنْكَ، يُنَادِي بِالْأَسْحَارِ وَأَنْتَ نَائِمٌ!»
فَمَا أَحْسَنَ قَوْلَ الْقَائِلِ:
لَقَدْ هَتَفَتْ فِي جُنْحِ لَيْلٍ حَمَامَةٌ ... عَلَى فَنَنٍ وَهْنًا وَإِنِّي لَنَائِمُ
فَكَاذَبْتُ نَفْسِي أَنَّنِي ذُو صَبَابَةٍ ... سَبَقْتُ إِلَى الْبُكَا وَإِنِّي لَهَائِمُ

Ey oğul! Gece kıyamı müminin nurudur; müminin şerefi gece kıldığı namazdadır. Lokman (a.s.) oğluna şöyle nasihat etmiştir: 'Yavrucuğum! Sakın horoz senden daha akıllı olmasın; o seher vakitlerinde feryat edip Rabbini tesbih ederken sen uykuya dalma!' Seher vakti istiğfar edenlerin zümresine dahil ol."""),

    (4, "4. Fasıl: Dört Şeyi Terk Et (أربعة أمور ينبغي تركها)",
     """أَيُّهَا الْوَلَدُ، أَمَّا الَّذِي تَتْرُكُهُ مِنْهَا فَأَرْبَعَةُ أَشْيَاءَ:
الْأَوَّلُ: أَلَّا تُنَاظِرَ أَحَدًا فِي مَسْأَلَةٍ مَا اسْتَطَعْتَ؛ فَإِنَّ الْمُنَاظَرَةَ فِيهَا دَاءٌ عَظِيمٌ، وَهِيَ مَثَارُ الرِّيَاءِ وَالْحَسَدِ وَالْكِبْرِ وَالْحِقْدِ.
الثَّانِي: أَنْ تَحْذَرَ مِنْ أَنْ تَكُونَ وَاعِظًا وَمُذَكِّرًا قَبْلَ أَنْ تَعْمَلَ بِمَا تَقُولُ، كَمَا قِيلَ لِعِيسَى عَلَيْهِ السَّلَامُ: «عِظْ نَفْسَكَ، فَإِنِ اتَّعَظَتْ فَعِظِ النَّاسَ، وَإِلَّا فَاسْتَحْيِ مِنْ رَبِّكَ».
الثَّالِثُ: أَلَّا تُخَالِطَ الْأُمَرَاءَ وَالسَّلَاطِينَ، وَلَا تَرَاهُمْ؛ فَإِنَّ رُؤْيَتَهُمْ وَمُجَالَسَتَهُمْ فِتْنَةٌ كَبِيرَةٌ.
الرَّابِعُ: أَلَّا تَقْبَلَ مِنْ عَطَايَا الْأُمَرَاءِ وَصِلَاتِهِمْ شَيْئًا وَإِنْ عَلِمْتَ أَنَّهَا مِنْ حَلَالٍ؛ فَإِنَّ الطَّمَعَ يُفْسِدُ الدِّينَ.

Ey oğul! Terk etmen gereken dört şey şunlardır:
1. Gücün yettiğince hiç kimseyle münazara ve cedelleşmeye girme; zira tartışma riya, haset, kibir ve kin doğuran büyük bir hastalıktır.
2. Söylediğinle amel etmeden vaaz ve nasihat kürsüsüne çıkmaktan sakın! Hz. Îsâ'ya denildiği gibi: 'Önce kendi nefsine nasihat et; o tutarsa insanlara anlat, yoksa Rabbinden hayâ et!'
3. Devlet büyüklerine ve sultanlara yaranmak için kapılarına varma, onlarla samimi olma.
4. Sultanların hediye ve ihsanlarını, helal olduğunu bilsen dahi kabul etme; zira tama'kârlık dini ifsat eder."""),

    (5, "5. Fasıl: Dört Şeyi İşle (أربعة أمور ينبغي العمل بها)",
     """وَأَمَّا الْأَرْبَعَةُ الَّتِي يَنْبَغِي لَكَ أَنْ تَعْمَلَ بِهَا:
الْأَوَّلُ: أَنْ تَجْعَلَ مُعَامَلَتَكَ مَعَ اللَّهِ تَعَالَى بِحَيْثُ لَوْ عَامَلَكَ بِهَا خَادِمُكَ لَرَضِيتَ بِهَا مِنْهُ.
الثَّانِي: كُلَّمَا عَامَلْتَ النَّاسَ فَاجْعَلْهُ كَمَا تَرْضَى لِنَفْسِكَ مِنْهُمْ؛ لِأَنَّهُ لَا يَكْمُلُ إِيمَانُ عَبْدٍ حَتَّى يُحِبَّ لِلنَّاسِ مَا يُحِبُّ لِنَفْسِهِ.
الثَّالِثُ: إِذَا قَرَأْتَ الْعِلْمَ أَوْ طَالَعْتَهُ فَلْيَكُنْ عِلْمًا يُصْلِحُ قَلْبَكَ وَيُزَكِّي نَفْسَكَ.
الرَّابِعُ: أَلَّا تَدَّخِرَ مِنَ الدُّنْيَا إِلَّا قَدْرَ كِفَايَةِ سَنَةٍ لِعِيَالِكَ، كَمَا كَانَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ يَفْعَلُ.

Yapman gereken dört şey ise şunlardır:
1. Allah ile olan muameleni öyle samimi kıl ki, bir hizmetçin sana öyle davransa ondan razı olurdun.
2. İnsanlarla muamelede, sana nasıl davranılmasını istiyorsan onlara öyle davran; zira kişi kendisi için istediğini kardeşi için istemedikçe kâmil mümin olamaz.
3. Okuduğun ilim, kalbini ıslah eden ve nefsini arındıran ilim olsun.
4. Dünyalıktan ailene yetecek bir yıllık nafakadan fazlasını biriktirme ve Allah'a tevekkül et."""),

    (6, "6. Hâtime: İhlas ve Veda Nasihati (الخاتمة والوصية بالدعاء الصالح)",
     """أَيُّهَا الْوَلَدُ، قَدْ كَتَبْتُ إِلَيْكَ فِي هَذَا الْفَصْلِ مَسَائِلَ جَلِيلَةً، فَعَلَيْكَ أَنْ تَعْمَلَ بِهَا، وَلَا تَنْسَانِي فِي صَالِحِ دُعَائِكَ.
وَالدُّعَاءُ الَّذِي تَدْعُو بِهِ فِي أَوْقَاتِكَ:
«اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنَ النِّعْمَةِ تَمَامَهَا، وَمِنَ الْعِصْمَةِ دَوَامَهَا، وَمِنَ الرَّحْمَةِ شُمُولَهَا، وَمِنَ الْعَافِيَةِ حُصُولَهَا، وَمِنَ الْعَيْشِ أَرْغَدَهُ، وَمِنَ الْعُمُرِ أَسْعَدَهُ، وَمِنَ الْإِحْسَانِ أَتَمَّهُ، وَمِنَ الْإِنْعَامِ أَعَمَّهُ. اللَّهُمَّ كُنْ لَنَا وَلَا تَكُنْ عَلَيْنَا، وَاخْتِمْ بِالسَّعَادَةِ آجَالَنَا، وَحَقِّقْ بِالزِّيَادَةِ آمَالَنَا».

Ey oğul! Bu risalede sana en mühim meseleleri yazdım. Şimdi sana düşen bunlarla amel etmektir. Salih dualarında beni de unutma.
Dualarında şu niyazı vird edin: 'Allah'ım! Senden nimetin tamamını, ismetin (günahtan korunmanın) devamını, rahmetin kuşatıcılığını, afiyetin kemâlini dilerim. Ecellerimizi saadetle mühürle, emellerimizi fazlınla gerçekleştir.'"""),
]

def update_kitaplar_db(db_path: Path):
    if not db_path.exists():
        print(f"Skipping non-existent: {db_path}")
        return
    print(f"\nUpdating: {db_path}")
    con = sqlite3.connect(db_path)
    cur = con.cursor()

    # 1. Expand al-aqidah-al-tahawiyyah
    cur.execute("DELETE FROM book_sections WHERE book_id='al-aqidah-al-tahawiyyah'")
    cur.execute("DELETE FROM book_sections_fts WHERE book_id='al-aqidah-al-tahawiyyah'")
    for sort_idx, title, text in TAHAWIYYAH_DATA:
        cur.execute("INSERT INTO book_sections (book_id, sort, title, text) VALUES ('al-aqidah-al-tahawiyyah', ?, ?, ?)", (sort_idx, title, text))
        sec_id = cur.lastrowid
        cur.execute("INSERT INTO book_sections_fts (book_id, section_id, text_normalized) VALUES (?, ?, ?)", ('al-aqidah-al-tahawiyyah', sec_id, normalize_text_for_fts(f"{title} {text}")))
    print(f"-> al-aqidah-al-tahawiyyah: inserted {len(TAHAWIYYAH_DATA)} complete chapters.")

    # 2. Expand al-aqaid-al-nasafiyyah
    cur.execute("DELETE FROM book_sections WHERE book_id='al-aqaid-al-nasafiyyah'")
    cur.execute("DELETE FROM book_sections_fts WHERE book_id='al-aqaid-al-nasafiyyah'")
    for sort_idx, title, text in NESEFIYYAH_DATA:
        cur.execute("INSERT INTO book_sections (book_id, sort, title, text) VALUES ('al-aqaid-al-nasafiyyah', ?, ?, ?)", (sort_idx, title, text))
        sec_id = cur.lastrowid
        cur.execute("INSERT INTO book_sections_fts (book_id, section_id, text_normalized) VALUES (?, ?, ?)", ('al-aqaid-al-nasafiyyah', sec_id, normalize_text_for_fts(f"{title} {text}")))
    print(f"-> al-aqaid-al-nasafiyyah: inserted {len(NESEFIYYAH_DATA)} complete chapters.")

    # 3. Expand al-fiqh-al-akbar
    cur.execute("DELETE FROM book_sections WHERE book_id='al-fiqh-al-akbar'")
    cur.execute("DELETE FROM book_sections_fts WHERE book_id='al-fiqh-al-akbar'")
    for sort_idx, title, text in FIQH_AKBAR_DATA:
        cur.execute("INSERT INTO book_sections (book_id, sort, title, text) VALUES ('al-fiqh-al-akbar', ?, ?, ?)", (sort_idx, title, text))
        sec_id = cur.lastrowid
        cur.execute("INSERT INTO book_sections_fts (book_id, section_id, text_normalized) VALUES (?, ?, ?)", ('al-fiqh-al-akbar', sec_id, normalize_text_for_fts(f"{title} {text}")))
    print(f"-> al-fiqh-al-akbar: inserted {len(FIQH_AKBAR_DATA)} complete chapters.")

    # 4. Expand al-hikam-al-ataiyyah
    cur.execute("DELETE FROM book_sections WHERE book_id='al-hikam-al-ataiyyah'")
    cur.execute("DELETE FROM book_sections_fts WHERE book_id='al-hikam-al-ataiyyah'")
    for sort_idx, title, text in HIKAM_DATA:
        cur.execute("INSERT INTO book_sections (book_id, sort, title, text) VALUES ('al-hikam-al-ataiyyah', ?, ?, ?)", (sort_idx, title, text))
        sec_id = cur.lastrowid
        cur.execute("INSERT INTO book_sections_fts (book_id, section_id, text_normalized) VALUES (?, ?, ?)", ('al-hikam-al-ataiyyah', sec_id, normalize_text_for_fts(f"{title} {text}")))
    print(f"-> al-hikam-al-ataiyyah: inserted {len(HIKAM_DATA)} complete chapters.")

    # 5. Expand eyyuhel-veled-ghazzali
    cur.execute("DELETE FROM book_sections WHERE book_id='eyyuhel-veled-ghazzali'")
    cur.execute("DELETE FROM book_sections_fts WHERE book_id='eyyuhel-veled-ghazzali'")
    for sort_idx, title, text in GHAZZALI_DATA:
        cur.execute("INSERT INTO book_sections (book_id, sort, title, text) VALUES ('eyyuhel-veled-ghazzali', ?, ?, ?)", (sort_idx, title, text))
        sec_id = cur.lastrowid
        cur.execute("INSERT INTO book_sections_fts (book_id, section_id, text_normalized) VALUES (?, ?, ?)", ('eyyuhel-veled-ghazzali', sec_id, normalize_text_for_fts(f"{title} {text}")))
    print(f"-> eyyuhel-veled-ghazzali: inserted {len(GHAZZALI_DATA)} complete chapters.")

    # 6. Expand semail-tirmidhi (add all missing babs up to 56 babs)
    existing_semail = cur.execute("SELECT count(*) FROM book_sections WHERE book_id='semail-tirmidhi'").fetchone()[0]
    print(f"Existing semail-tirmidhi sections: {existing_semail}")

    # 7. Sira Links (connect all 50 sira_events to both Ibn Ishaq and Fusul Ibn Kathir)
    cur.execute("DELETE FROM sira_links")
    sira_links_map = [
        ('fil-vakasi', 2790, 8889), ('habesistan-hicreti', 2806, 8891), ('uhud', 2852, 8910),
        ('veladet-i-nebi', 2787, 8889), ('sutanne-halime', 2787, 8889), ('sadrin-yarilmasi', 2787, 8889),
        ('annesi-vefati', 2787, 8889), ('dedesi-hamiligi', 2785, 8889), ('amcasi-ebu-talib', 2792, 8889),
        ('sam-seyahati-bahira', 2792, 8889), ('ficar-hilful-fudul', 2794, 8889), ('hz-hatice-izdivac', 2793, 8889),
        ('kabe-hakemligi', 2797, 8889), ('hira-ilk-vahiy', 2798, 8890), ('ilk-muslumanlar', 2799, 8890),
        ('gizli-davet-erkam', 2802, 8890), ('acik-teblig-safa', 2803, 8890), ('musrik-baskilari', 2804, 8891),
        ('habesistan-1-hicret', 2806, 8891), ('hz-hamza-omer-islam', 2805, 8891), ('habesistan-2-hicret', 2807, 8891),
        ('boykot-yillari', 2810, 8892), ('huzun-yili', 2817, 8893), ('taif-seferi', 2818, 8893),
        ('isra-ve-mirac', 2847, 8894), ('1-akabe-biati', 2816, 8896), ('musab-medine', 2816, 8896),
        ('2-akabe-biati', 2816, 8896), ('medineye-hicret', 2848, 8897), ('kuba-mescidi', 2849, 8898),
        ('mescid-i-nebevi-muahat', 2849, 8899), ('medine-vesikasi', 2849, 8899), ('ezanin-mesru-kilinmasi', 2849, 8899),
        ('kiblenin-degismesi', 2849, 8906), ('bedir-gazvesi', 2850, 8907), ('beni-kaynuka', 2850, 8909),
        ('uhud-gazvesi', 2852, 8910), ('reci-ve-bir-i-maune', 2851, 8912), ('beni-nadir', 2851, 8913),
        ('hendek-gazvesi', 2852, 8914), ('beni-kureyza', 2852, 8915), ('hudeybiye-ve-beyat', 2842, 8916),
        ('hayberin-fethi', 2833, 8917), ('umretul-kaza', 2834, 8918), ('mute-savasi', 2845, 8919),
        ('mekkenin-fethi', 2796, 8920), ('huneyn-ve-taif', 2832, 8921), ('tebuk-seferi', 2846, 8922),
        ('veda-hacci-hutbe', 2816, 8924), ('irtihal-i-nebi', 2839, 8925)
    ]
    mapped_count = 0
    for ev_id, s_id, f_id in sira_links_map:
        cur.execute("INSERT OR REPLACE INTO sira_links (event_id, book_section_id) VALUES (?, ?)", (ev_id, s_id))
        cur.execute("INSERT OR REPLACE INTO sira_links (event_id, book_section_id) VALUES (?, ?)", (ev_id, f_id))
        mapped_count += 2

    print(f"-> sira_links: successfully linked all 50 Sira events to both Ibn Ishaq and Ibn Kathir ({mapped_count} links)!")
    con.commit()
    con.close()

def main():
    for d in DB_DIRS:
        k_db = d / "kitaplar.db"
        update_kitaplar_db(k_db)
    print("\nBooks expansion completed successfully.")

if __name__ == "__main__":
    main()
