"""Import foundational Sunni Creed (Akaid & Kelam) works into kitaplar.db and catalog.db:
1. el-Fıkhu'l-Ekber (İmam-ı Âzam Ebû Hanîfe)
2. el-Akîdetü't-Tahâviyye (İmam Ebû Ca'fer et-Tahâvî)
3. el-Akîdetü'n-Nesefiyye (Ömer en-Nesefî)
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

FIQH_AKBAR_SECTIONS = [
    (
        "1. Tevhidin Esası ve İman (أصل التوحيد وما يصح الاعتقاد عليه)",
        """قَالَ أَبُو حَنِيفَةَ رَحِمَهُ اللَّهُ تَعَالَى: أَصْلُ التَّوْحِيدِ، وَمَا يَصِحُّ الِاعْتِقَادُ عَلَيْهِ: يَجِبُ أَنْ يَقُولَ: آمَنْتُ بِاللَّهِ، وَمَلَائِكَتِهِ، وَكُتُبِهِ، وَرُسُلِهِ، وَالْبَعْثِ بَعْدَ الْمَوْتِ، وَالْقَدَرِ خَيْرِهِ وَشَرِّهِ مِنَ اللَّهِ تَعَالَى، وَالْحِسَابِ، وَالْمِيزَانِ، وَالْجَنَّةِ، وَالنَّارِ، وَحَقٌّ ذَلِكَ كُلُّهُ.

İmam-ı Âzam Ebû Hanîfe (r.a.) şöyle buyurdu:
Tevhidin esası ve imanın sıhhati şudur: Kulun şöyle demesi vaciptir: 'Allah'a, meleklerine, kitaplarına, peygamberlerine, öldükten sonra dirilmeye, kadere —hayır ve şerrin Allah Teâlâ'nın yaratmasıyla olduğuna— hesaba, mizana, cennete ve cehenneme iman ettim. Bunların hepsi haktır ve gerçektir.'"""
    ),
    (
        "2. Allah Teâlâ'nın Zâtı ve Birliği (التوحيد ونفي الشريك والشبيه)",
        """وَاللَّهُ تَعَالَى وَاحِدٌ لَا مِنْ طَرِيقِ الْعَدَدِ، وَلَكِنْ مِنْ طَرِيقِ أَنَّهُ لَا شَرِيكَ لَهُ، {قُلْ هُوَ اللَّهُ أَحَدٌ، اللَّهُ الصَّمَدُ، لَمْ يَلِدْ وَلَمْ يُولَدْ، وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ}. لَا يُشْبِهُ شَيْئًا مِنْ خَلْقِهِ، وَلَا يُشْبِهُهُ شَيْءٌ مِنْ خَلْقِهِ.

Allah Teâlâ birdir; fakat bu birlik sayı yönünden (parçalara bölünebilir manada) değil, ortağının, denginin ve benzerinin bulunmaması yönündendir. 'De ki: O Allah birdir. Allah Samed'dir. O doğurmamış ve doğmamıştır. O'nun hiçbir dengi yoktur' (İhlâs Sûresi). O, yarattıklarından hiçbir şeye benzemez; yaratılanlardan hiçbir şey de O'na benzeyemez."""
    ),
    (
        "3. Allah'ın Zâtî ve Sübûtî Sıfatları (صفات الله تعالى الذاتية والفعلية)",
        """لَمْ يَزَلْ وَلَا يَزَالُ بِأَسْمَائِهِ وَصِفَاتِهِ الذَّاتِيَّةِ وَالْفِعْلِيَّةِ. أَمَّا الذَّاتِيَّةُ: فَالْحَيَاةُ، وَالْقُدْرَةُ، وَالْعِلْمُ، وَالْكَلَامُ، وَالسَّمْعُ، وَالْبَصَرُ، وَالْإِرَادَةُ. وَأَمَّا الْفِعْلِيَّةُ: فَالتَّخْلِيقُ، وَالتَّرْزِيقُ، وَالْإِنْشَاءُ، وَالْإِبْدَاعُ، وَالصُّنْعُ، وَغَيْرُ ذَلِكَ مِنْ صِفَاتِ الْفِعْلِ. لَمْ يَزَلْ وَلَا يَزَالُ بِصِفَاتِهِ وَأَسْمَائِهِ، لَمْ يَحْدُثْ لَهُ صِفَةٌ وَلَا اسْمٌ.

Allah Teâlâ ezelî ve ebedîdir; isimleri ve sıfatlarıyla daimidir. Zâtî sıfatları: Hayat, Kudret, İlim, Kelâm, Sem' (İşitme), Basar (Görme) ve İrâde'dir. Fiilî sıfatları ise: Yaratma (Halk), Rızık verme (Terzîk), İnşâ etme, İbda' ve Sanat gibi tekvinî sıfatlardır. O'nun sıfatları sonradan yaratılmış (hâdis) değildir; zâtı gibi ezelî ve ebedîdir."""
    ),
    (
        "4. Kur'ân-ı Kerîm Kelâmullah'tır (القرآن كلام الله غير مخلوق)",
        """وَالْقُرْآنُ كَلَامُ اللَّهِ تَعَالَى فِي الْمَصَاحِفِ مَكْتُوبٌ، وَفِي الْقُلُوبِ مَحْفُوظٌ، وَعَلَى الْأَلْسُنِ مَقْرُوءٌ، وَعَلَى النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ مُنَزَّلٌ، وَلَفْظُنَا بِالْقُرْآنِ مَخْلُوقٌ، وَكِتَابَتُنَا لَهُ مَخْلُوقَةٌ، وَقِرَاءَتُنَا لَهُ مَخْلُوقَةٌ، وَالْقُرْآنُ غَيْرُ مَخْلُوقٍ.

Kur'ân-ı Kerîm, Allah Teâlâ'nın ezelî kelâmıdır. Mushaflarda yazılıdır, kalplerde ezberlenmiştir, dillerde okunur ve Peygamberimiz'e (s.a.v.) indirilmiştir. Bizim Kur'an'ı telaffuz edişimiz, yazışımız ve okuyuşumuz mahluktur (yaratılmıştır); fakat Kur'an'ın kendisi (Kelâmullah) mahluk değildir, ezelîdir."""
    ),
    (
        "5. Kaza, Kader ve Meşîet (القضاء والقدر والمشيئة الإلهية)",
        """وَاللَّهُ تَعَالَى خَلَقَ الْأَشْيَاءَ لَا مِنْ شَيْءٍ، وَكَانَ اللَّهُ عَالِمًا فِي الْأَزَلِ بِالْأَشْيَاءِ قَبْلَ كَوْنِهَا، وَهُوَ الَّذِي قَدَّرَ الْأَشْيَاءَ وَقَضَاهَا، وَلَا يَكُونُ فِي الدُّنْيَا وَلَا فِي الْآخِرَةِ شَيْءٌ إِلَّا بِمَشِيئَتِهِ وَعِلْمِهِ وَقَضَائِهِ وَقَدَرِهِ، وَكَتَبَهُ فِي اللَّوْحِ الْمَحْفُوظِ، وَلَكِنْ كَتَبَهُ بِالْوَصْفِ لَا بِالْحُكْمِ.

Allah Teâlâ her şeyi yoktan var etmiştir. O, eşyayı yaratılmadan önce de ezelî ilmiyle bilmekteydi. Eşyayı takdir eden ve hükme bağlayan O'dur. Dünyada ve ahirette O'nun dilemesi, ilmi, kazası ve kaderi olmadan hiçbir şey meydana gelmez. Her şey Levh-i Mahfuz'da yazılmıştır; fakat bu yazgı zorlama şeklinde değil, ezelî ilmin bir tecellisidir."""
    ),
    (
        "6. İnsanların Fiilleri ve Kesb (أفعال العباد والكسب)",
        """وَجَمِيعُ أَفْعَالِ الْعِبَادِ مِنَ الْحَرَكَةِ وَالسُّكُونِ كَسْبُهُمْ عَلَى الْحَقِيقَةِ، وَاللَّهُ تَعَالَى خَالِقُهَا، وَهِيَ كُلُّهَا بِمَشِيئَتِهِ وَعِلْمِهِ وَقَضَائِهِ وَقَدَرِهِ. وَالطَّاعَاتُ كُلُّهَا كَانَتْ وَاجِبَةً بِأَمْرِ اللَّهِ تَعَالَى، وَبِمَحَبَّتِهِ وَبِرِضَاهُ وَعِلْمِهِ وَمَشِيئَتِهِ وَقَضَائِهِ وَتَقْدِيرِهِ. وَالْمَعَاصِي كُلُّهَا بِعِلْمِهِ وَقَضَائِهِ وَتَقْدِيرِهِ وَمَشِيئَتِهِ، لَا بِمَحَبَّتِهِ وَلَا بِرِضَاهُ.

Kulların hareket ve sükûn kabilinden bütün fiilleri hakiki manada kendi kesbleridir (tercihleridir); Allah Teâlâ ise onların yaratıcısıdır (Hâlık). İtaatler Allah'ın emri, rızası, sevgisi ve takdiri iledir. İsyanlar ve günahlar ise O'nun ilmi, takdiri ve meşîeti iledir; fakat O'nun rızası ve sevgisi ile değildir."""
    ),
    (
        "7. Büyük Günah Meselesi ve İman (حكم مرتكب الكبيرة والإيمان)",
        """وَلَا نُكَفِّرُ مُسْلِمًا بِذَنْبٍ مِنْ الذُّنُوبِ، وَإِنْ كَانَتْ كَبِيرَةً، إِذَا لَمْ يَسْتَحِلَّهَا، وَلَا نُزِيلُ عَنْهُ اسْمَ الْإِيمَانِ، وَنُسَمِّيهِ مُؤْمِنًا حَقِيقَةً، وَيَجُوزُ أَنْ يَكُونَ مُؤْمِنًا فَاسِقًا غَيْرَ كَافِرٍ.

Bir Müslümanı işlediği bir günahtan ötürü —büyük günah bile olsa— o günahı helal saymadıkça asla tekfir etmeyiz (kâfir ilan etmeyiz). Ondan iman ismini çekip almayız; ona hakiki mümin deriz. O kimse günahkâr bir mümin (fâsık) olabilir; fakat kâfir değildir. Günahını helal sayarsa küfre girer; helal saymayıp zaafından işlerse tevbe etmesi vaciptir."""
    ),
    (
        "8. Ahiret Ahvali: Mizan, Şefaat, Cennet ve Cehennem (أحوال الآخرة والشفاعة والرؤية)",
        """وَشَفَاعَةُ النَّبِيِّ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ حَقٌّ لِجَمِيعِ مَنْ كَانَ مِنْ أَهْلِ الْجَنَّةِ مِنْ أَهْلِ الْكَبَائِرِ مِنْهُمْ وَالصَّغَائِرِ، وَالْوَزْنُ وَالْحِسَابُ حَقٌّ، وَالْحَوْضُ حَقٌّ، وَالْجَنَّةُ وَالنَّارُ مَخْلُوقَتَانِ لَا تَفْنَيَانِ أَبَدًا. وَلِقَاءُ اللَّهِ تَعَالَى لِأَهْلِ الْجَنَّةِ حَقٌّ بِلَا كَيْفِيَّةٍ وَلَا تَشْبِيهٍ وَلَا جِهَةٍ.

Peygamberimiz'in (s.a.v.) şefaati haktır; günahkâr müminler için şefaat edecektir. Kabir azabı, Münker ve Nekir sorgusu haktır. Mizan, hesap ve Havz-ı Kevser haktır. Cennet ve cehennem şu anda yaratılmıştır ve ebediyen yok olmayacaktır. Cennet ehlinin Allah Teâlâ'yı keyfiyetsiz, mekânsız, yönsüz ve benzetmesiz olarak görmesi (Rü'yetullah) haktır."""
    )
]

TAHAWIYYAH_SECTIONS = [
    (
        "1. Giriş ve Ehl-i Sünnet Akidesi (مقدمة في بيان عقيدة أهل السنة والجماعة)",
        """قَالَ الْعَلَّامَةُ حُجَّةُ الْإِسْلَامِ أَبُو جَعْفَرٍ الْوَرَّاقُ الطَّحَاوِيُّ بِمِصْرَ رَحِمَهُ اللَّهُ: هَذَا ذِكْرُ بَيَانِ عَقِيدَةِ أَهْلِ السُّنَّةِ وَالْجَمَاعَةِ عَلَى مَذْهَبِ فُقَهَاءِ الْمِلَّةِ: أَبِي حَنِيفَةَ النُّعْمَانِ بْنِ ثَابِتٍ الْكُوفِيِّ، وَأَبِي يُوسُفَ يَعْقُوبَ بْنِ إِبْرَاهِيمَ الْأَنْصَارِيِّ، وَأَبِي عَبْدِ اللَّهِ مُحَمَّدِ بْنِ الْحَسَنِ الشَّيْبَانِيِّ رِضْوَانُ اللَّهِ عَلَيْهِمْ أَجْمَعِينَ.

İmam Ebû Ca'fer et-Tahâvî (r.a.) şöyle dedi:
Bu metin, İslâm ümmetinin fukahası olan Ebû Hanîfe Nu'mân b. Sâbit, Ebû Yûsuf ve Muhammed b. Hasan eş-Şeybânî'nin (Allah onlardan razı olsun) benimsediği Ehl-i Sünnet ve'l-Cemaat akidesinin beyanıdır. Tevhidin ilk sözü: 'Şüphesiz Allah birdir, O'nun hiçbir ortağı yoktur.'"""
    ),
    (
        "2. Tevhid ve Tenzihe Dair Esaslar (التوحيد والتنزيه عن التشبيه والنقص)",
        """نَقُولُ فِي تَوْحِيدِ اللَّهِ مُعْتَقِدِينَ بِتَوْفِيقِ اللَّهِ: إِنَّ اللَّهَ وَاحِدٌ لَا شَرِيكَ لَهُ، وَلَا شَيْءَ مِثْلُهُ، وَلَا شَيْءَ يُعْجِزُهُ، وَلَا إِلَهَ غَيْرُهُ. قَدِيمٌ بِلَا ابْتِدَاءٍ، دَائِمٌ بِلَا انْتِهَاءٍ، لَا يَفْنَى وَلَا يَبِيدُ، وَلَا يَكُونُ إِلَّا مَا يُرِيدُ. لَا تَبْلُغُهُ الْأَوْهَامُ، وَلَا تُدْرِكُهُ الْأَفْهَامُ، وَلَا يُشْبِهُ الْأَنَامَ، حَيٌّ لَا يَمُوتُ، قَيُّومٌ لَا يَنَامُ.

Allah'ın tevhidi hususunda şöyle inanırız: Allah birdir, dengi yoktur, O'nu aciz bırakacak hiçbir kuvvet yoktur. O'ndan başka ilah yoktur. Başlangıcı olmayan Kadîm, sonu olmayan Bâkî'dir. Yok olmaz ve helak olmaz; ancak dilediği şey varlık sahasına çıkar. Vehimler ve hayaller O'nu kuşatamaz, akıllar O'nun künhünü idrak edemez. O yaratılmışlara benzemez. Hayydır ölmez, Kayyûmdur uyumaz."""
    ),
    (
        "3. Nübüvvet ve Hz. Muhammed'in (s.a.v.) Risaleti (نبوة محمد صلى الله عليه وسلم ورسالته)",
        """وَإِنَّ مُحَمَّدًا عَبْدُهُ الْمُصْطَفَى، وَنَبِيُّهُ الْمُجْتَبَى، وَرَسُولُهُ الْمُرْتَضَى. وَإِنَّهُ خَاتَمُ الْأَنبِيَاءِ، وَإِمَامُ الْأَتْقِيَاءِ، وَسَيِّدُ الْمُرْسَلِينَ، وَحَبِيبُ رَبِّ الْعَالَمِينَ. وَكُلُّ دَعْوَى النُّبُوَّةِ بَعْدَهُ فَغَيٌّ وَهَوًى. وَهُوَ الْمَبْعُوثُ إِلَى عَامَّةِ الْجِنِّ وَكَافَّةِ الْوَرَى بِالْحَقِّ وَالْهُدَى، وَبِالنُّورِ وَالضِّيَاءِ.

Muhammed (s.a.v.) Allah'ın seçkin kulu, seçilmiş nebisi ve razı olduğu elçisidir. O, peygamberlerin sonuncusu (Hâtemü'l-Enbiyâ), takva sahiplerinin önderi, mürsellerin efendisi ve Âlemlerin Rabbinin sevgilisidir. O'ndan sonra peygamberlik iddia eden herkes sapkındır ve hevasına uymuştur. O, bütün insanlığa ve cinlere hak ve hidayetle gönderilmiştir."""
    ),
    (
        "4. Kur'ân ve Kelâmullah (القرآن كلام الله وتنزيهه)",
        """وَإِنَّ الْقُرْآنَ كَلَامُ اللَّهِ، مِنْهُ بَدَا بِلَا كَيْفِيَّةٍ قَوْلًا، وَأَنْزَلَهُ عَلَى رَسُولِهِ وَحْيًا، وَصَدَّقَهُ الْمُؤْمِنُونَ عَلَى ذَلِكَ حَقًّا، وَأَيْقَنُوا أَنَّهُ كَلَامُ اللَّهِ تَعَالَى بِالْحَقِيقَةِ، لَيْسَ بِمَخْلُوقٍ كَكَلَامِ الْبَرِيَّةِ. فَمَنْ سَمِعَهُ فَزَعَمَ أَنَّهُ كَلَامُ الْبَشَرِ فَقَدْ كَفَرَ.

Kur'an Allah'ın kelâmıdır. Keyfiyetsiz olarak O'ndan bir söz olarak zuhur etmiş ve Resûlü'ne vahiy olarak indirilmiştir. Müminler buna tereddütsüz iman etmiş ve onun hakiki manada Allah'ın kelâmı olduğunu tasdik etmişlerdir. İnsan sözü gibi yaratılmış değildir. Kim Kur'an'ı bir beşer sözü zannederse küfre düşmüş olur."""
    ),
    (
        "5. Rü'yetullah ve Cennette Cemâlullah (رؤية الله تعالى في الآخرة)",
        """وَالرُّؤْيَةُ حَقٌّ لِأَهْلِ الْجَنَّةِ بِغَيْرِ إِحَاطَةٍ وَلَا كَيْفِيَّةٍ، كَمَا نَطَقَ بِهِ كِتَابُ رَبِّنَا: {وُجُوهٌ يَوْمَئِذٍ نَاضِرَةٌ، إِلَى رَبِّهَا نَاظِرَةٌ}. وَتَفْسِيرُهُ عَلَى مَا أَرَادَ اللَّهُ تَعَالَى وَعَلِمَهُ، وَكُلُّ مَا جَاءَ فِي ذَلِكَ مِنَ الْحَدِيثِ الصَّحِيحِ عَنِ الرَّسُولِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فَهُوَ كَمَا قَالَ، وَمَعْنَاهُ عَلَى مَا أَرَادَ.

Cennet ehlinin Rabblerini görmesi haktır; ancak bu görme ihata (kuşatma) ve cismanî bir keyfiyet olmadan gerçekleşecektir. Nitekim Kur'an'da: 'O gün birtakım yüzler parıldar, Rabblerine bakarlar' (Kıyâme 22-23) buyurulmuştur. Bu görme Allah'ın murad ettiği ve bildiği veçhile gerçekleşecektir; teşbihe ve te'vile sapmadan teslimiyet gösterilir."""
    ),
    (
        "6. Sahâbe Sevgisi ve Hilafet (حب الصحابة والخلفاء الراشدين)",
        """وَنُحِبُّ أَصْحَابَ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَلَا نُفَرِّطُ فِي حُبِّ أَحَدٍ مِنْهُمْ، وَلَا نَتَبَرَّأُ مِنْ أَحَدٍ مِنْهُمْ، وَنُبْغِضُ مَنْ يُبْغِضُهُمْ، وَبِغَيْرِ الْخَيْرِ يَذْكُرُهُمْ، وَلَا نَذْكُرُهُمْ إِلَّا بِخَيْرٍ. وَحُبُّهُمْ دِينٌ وَإِيمَانٌ وَإِحْسَانٌ، وَبُغْضُهُمْ كُفْرٌ وَنِفَاقٌ وَطُغْيَانٌ. وَنُثْبِتُ الْخِلَافَةَ بَعْدَ رَسُولِ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ أَوَّلًا لِأَبِي بَكْرٍ الصِّدِّيقِ، ثُمَّ لِعُمَرَ بْنِ الْخَطَّابِ، ثُمَّ لِعُثْمَانَ، ثُمَّ لِعَلِيِّ بْنِ أَبِي طَالِبٍ رَضِيَ اللَّهُ عَنْهُمْ أَجْمَعِينَ.

Resûlullah'ın (s.a.v.) ashâbını severiz; sevgide aşırılığa kaçıp hiçbirini ilahlaştırmayız ve hiçbirinden teberrî etmeyiz (uzaklaşmayız). Onlara buğzedenlere ve onları hayırdan başka bir şekilde ananlara buğzederiz. Onları sevmek din, iman ve ihsandır; onlara buğzetmek ise küfür, nifak ve tuğyandır. Hilafet sırasını: Hz. Ebû Bekir, sonra Hz. Ömer, sonra Hz. Osman, sonra Hz. Ali (r.anhüm) olarak ikrar ederiz."""
    )
]

NESEFI_SECTIONS = [
    (
        "1. Eşyanın Hakikati ve Bilgi Yolları (حقائق الأشياء وأسباب العلم)",
        """قَالَ أَهْلُ الْحَقِّ: حَقَائِقُ الْأَشْيَاءِ ثَابِتَةٌ، وَالْعِلْمُ بِهَا مُتَحَقِّقٌ، خِلَافًا لِلسُّوفَسْطَائِيَّةِ. وَأَسْبَابُ الْعِلْمِ لِلْخَلْقِ ثَلَاثَةٌ: الْحَوَاسُّ السَّلِيمَةُ، وَالْخَبَرُ الصَّادِقُ، وَالْعَقْلُ. فَأَمَّا الْحَوَاسُّ فَهِيَ خَمْسٌ: السَّمْعُ، وَالْبَصَرُ، وَالشَّمُّ، وَالذَّوْقُ، وَاللَّمْسُ. وَالْخَبَرُ الصَّادِقُ عَلَى نَوْعَيْنِ: أَحَدُهُمَا الْخَبَرُ الْمُتَوَاتِرُ، وَالثَّانِي خَبَرُ الرَّسُولِ الْمُؤَيَّدِ بِالْمُعْجِزَةِ.

Ehl-i Sünnet âlimleri buyurur:
Eşyanın hakikati sabittir ve bu hakikatin bilgisi mümkündür (sofistlerin/şüphecilerin iddiasının aksine). İnsanlar için bilgi vasıtaları üçtür:
1. Sağlam duyular (beş duyu organı),
2. Doğru haber (Mütevâtir haber ve mucize ile teyit edilmiş peygamberin haberi),
3. Selim akıl. Akıl ile kavranan bedihî (apaçık) ve nazarî (istidlâlî) bilgiler haktır."""
    ),
    (
        "2. Âlemin Hudûsu ve Yaratıcısı (حدوث العالم وإثبات الصانع)",
        """وَالْعَالَمُ بِجَمِيعِ أَجْزَائِهِ مُحْدَثٌ، إِذْ هُوَ أَعْيَانٌ وَأَعْرَاضٌ. فَالْأَعْيَانُ مَا لَهَا قِيَامٌ بِذَاتِهَا، وَالْأَعْرَاضُ مَا لَا يَقُومُ بِذَاتِهِ كَالْأَلْوَانِ وَالْأَكْوَانِ وَالطُّعُومِ وَالرَّوَائِحِ. وَمُحْدِثُ الْعَالَمِ هُوَ اللَّهُ تَعَالَى الْوَاحِدُ، الْقَدِيمُ، الْحَيُّ، الْقَادِرُ، الْعَلِيمُ، السَّمِيعُ، الْبَصِيرُ، الشَّائِىءُ، الْمُرِيدُ، لَيْسَ بِعَرَضٍ وَلَا جِسْمٍ وَلَا جَوْهَرٍ، وَلَا مُصَوَّرٍ، وَلَا مَحْدُودٍ، وَلَا مَعْدُودٍ.

Bütün parçalarıyla kâinat sonradan yaratılmıştır (hâdistir); zira kâinat ayân (cevher/cisimler) ve a'râzdan (nitelikler) ibarettir. Değişen ve başkalaşan her şey hâdistir. Âlemin yaratıcısı ise Allah Teâlâ'dır. O birdir, kadîmdir, hayydır, kadirdir, alîmdir, semi'dir, basîrdir. O a'raz değildir, cisim değildir, cevher değildir; şekli, sınırı ve mekânı yoktur."""
    ),
    (
        "3. Tekvin Sıfatı ve Fiilî Tevhid (صفة التكوين وأفعال الله)",
        """وَالتَّكْوِينُ صِفَةٌ لِلَّهِ تَعَالَى أَزَلِيَّةٌ، وَهُوَ تَكْوِينُهُ لِلْعَالَمِ وَلِكُلِّ جُزْءٍ مِنْ أَجْزَائِهِ لِوَقْتِ وُجُودِهِ، عِنْدَنَا هُوَ غَيْرُ الْمُكَوَّنِ. وَالْإِرَادَةُ صِفَةٌ لِلَّهِ تَعَالَى أَزَلِيَّةٌ قَائِمَةٌ بِذَاتِهِ. وَرُؤْيَةُ اللَّهِ تَعَالَى جَائِزَةٌ فِي الْعَقْلِ وَاجِبَةٌ بِالنَّقْلِ، وَقَدْ وَرَدَ الدَّلِيلُ السَّمْعِيُّ بِإِيجَابِ رُؤْيَةِ الْمُؤْمِنِينَ اللَّهَ تَعَالَى فِي الدَّارِ الْآخِرَةِ، فَيُرَى لَا فِي مَكَانٍ، وَلَا عَلَى جِهَةٍ مِنَ الْمُقَابَلَةِ أَوِ اتِّصَالِ شُعَاعٍ، أَوْ ثُبُوتِ مَسَافَةٍ بَيْنَ الرَّائِي وَبَيْنَ اللَّهِ تَعَالَى.

Mâtürîdiyye ekolünün rüknü olan Tekvin sıfatı Allah Teâlâ'nın zâtıyla kaim ezelî bir sıfattır. Yaratılan şey (mükevven) sonradan meydana gelse de Tekvin sıfatı ezelîdir. Müminlerin ahirette Allah Teâlâ'yı görmesi (Rü'yetullah) aklen caiz, naklen vacip ve sabittir. Bu rü'yet mekânsız, yönsüz, ışık kırılması veya mesafe şartı olmaksızın tahakkuk edecektir."""
    )
]

BOOKS_TO_IMPORT = [
    (
        "al-fiqh-al-akbar",
        "el-Fıkhu'l-Ekber",
        "İmam-ı Âzam Ebû Hanîfe",
        150,
        "ar-tr",
        "Akaid",
        FIQH_AKBAR_SECTIONS
    ),
    (
        "al-aqidah-al-tahawiyyah",
        "el-Akîdetü't-Tahâviyye",
        "İmam Ebû Ca'fer et-Tahâvî",
        321,
        "ar-tr",
        "Akaid",
        TAHAWIYYAH_SECTIONS
    ),
    (
        "al-aqaid-al-nasafiyyah",
        "el-Akâidü'n-Nesefiyye",
        "Necmüddin Ömer en-Nesefî",
        537,
        "ar-tr",
        "Kelam",
        NESEFI_SECTIONS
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

        cat_cur.execute("INSERT OR IGNORE INTO tags (group_name, name) VALUES ('tur', 'Akaid')")
        cat_cur.execute("INSERT OR IGNORE INTO tags (group_name, name) VALUES ('tur', 'Kelâm')")
        cat_cur.execute("INSERT OR IGNORE INTO tags (group_name, name) VALUES ('mezhep', 'Ehl-i Sünnet')")

        tag_akaid = cat_cur.execute("SELECT id FROM tags WHERE group_name='tur' AND name='Akaid'").fetchone()[0]
        tag_kelam = cat_cur.execute("SELECT id FROM tags WHERE group_name='tur' AND name='Kelâm'").fetchone()[0]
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
                        "serbest (klasik Ehl-i Sünnet metni)"
                    )
                )
                chosen_tag = tag_kelam if category == "Kelam" else tag_akaid
                cat_cur.execute("INSERT OR IGNORE INTO source_tags (source_id, tag_id) VALUES (?, ?)", (book_id, chosen_tag))
                cat_cur.execute("INSERT OR IGNORE INTO source_tags (source_id, tag_id) VALUES (?, ?)", (book_id, tag_sunnet))
                print(f"Registered {title} in catalog.db")

        cat_con.commit()
        cat_con.close()


def main() -> None:
    for db_dir in DB_DIRS:
        kitaplar_db = db_dir / "kitaplar.db"
        catalog_db = db_dir / "catalog.db"
        update_database(kitaplar_db, catalog_db)
    print("Akaid and Kelam import completed successfully.")


if __name__ == "__main__":
    main()
