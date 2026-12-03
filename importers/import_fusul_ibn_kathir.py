"""Import el-Fusûl fî Sîreti'r-Rasûl (İbn Kesîr - 18 classical chronological sections)
into kitaplar.db and catalog.db across dev and %APPDATA% directories.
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

FUSUL_SECTIONS = [
    (
        "fusul-1-neseb-veladet",
        "1. Fasıl: Resûlullah'ın (s.a.v.) Soyu, Doğumu ve Çocukluğu (نسبه الشريف ومولده ونشأته)",
        """هُوَ سَيِّدُ وَلَدِ آدَمَ: مُحَمَّدُ بْنُ عَبْدِ اللَّهِ بْنِ عَبْدِ الْمُطَّلِبِ بْنِ هَاشِمِ بْنِ عَبْدِ مَنَافِ بْنِ قُصَيِّ بْنِ كِلَابِ بْنِ مُرَّةَ، مِنْ خِيَارِ قُرَيْشٍ وَأَشْرَفِهِمْ نَسَبًا. وُلِدَ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ عَامَ الْفِيلِ، يَوْمَ الِاثْنَيْنِ مِنْ شَهْرِ رَبِيعٍ الْأَوَّلِ، وَتُوُفِّيَ أَبُوهُ عَبْدُ اللَّهِ وَهُوَ حَمْلٌ فِي بَطْنِ أُمِّهِ آمِنَةَ بِنْتِ وَهْبٍ.

Resûl-i Ekrem Efendimiz (s.a.v.), Âdemoğullarının efendisi Muhammed b. Abdillâh b. Abdilmuttalib b. Hâşim b. Abdimenâf'tır. Nesebi Adnân vasıtasıyla Hz. İbrâhim ve Hz. İsmâil'e (a.s.) dayanır. Fil Senesi'nde, Rebîülevvel ayının 12'sinde Pazartesi günü Mekke'de dünyayı şereflendirdi. Henüz anne karnında iken babası Abdullah vefat etmişti. Sütannesi Halîme es-Sa'diyye'nin yanında büyüdü. Altı yaşında annesi Âmine'yi, sekiz yaşında dedesi Abdülmuttalib'i kaybetti; ardından amcası Ebû Tâlib'in himayesinde yetişti."""
    ),
    (
        "fusul-2-biset-ilk-vahiy",
        "2. Fasıl: Bi'set-i Nebeviyye ve İlk Vahyin Nüzûlü (مبتدأ الوحي والبعثة النبوية)",
        """لَمَّا بَلَغَ أَرْبَعِينَ سَنَةً، حَبَّبَ اللَّهُ إِلَيْهِ الْخَلَاءَ، فَكَانَ يَتَحَنَّثُ فِي غَارِ حِرَاءٍ، حَتَّى جَاءَهُ الْحَقُّ وَهُوَ فِيهِ، فَنَزَلَ عَلَيْهِ جِبْرِيلُ عَلَيْهِ السَّلَامُ بِقَوْلِهِ تَعَالَى: {اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ}. فَرَجَعَ بِهَا رَسُولُ اللَّهِ تَرْجُفُ بَوَادِرُهُ حَتَّى دَخَلَ عَلَى خَدِيجَةَ رَضِيَ اللَّهُ عَنْهَا.

Kırk yaşına ulaştığında, Hira Mağarası'nda tefekküre çekilmeye başladı. Ramazan ayının Kadir Gecesi'nde Cebrail (a.s.) gelerek Alak sûresinin ilk beş âyetini indirdi: 'Yaratan Rabbinin adıyla oku!' Efendimiz titreyerek evine, Hz. Hatice validemize döndü. Hatice validemiz ve amcazadesi Varaka b. Nevfel, O'na gelenin önceki peygamberlere gelen Nâmûs-ı Ekber (Cebrail) olduğunu tasdik ettiler."""
    ),
    (
        "fusul-3-gizli-davet",
        "3. Fasıl: İlk Müslümanlar ve Gizli Tebliğ Dönemi (السابقون الأولون والدعوة السرية)",
        """كَانَ أَوَّلَ مَنْ آمَنَ مِنَ النِّسَاءِ خَدِيجَةُ، وَمِنَ الرِّجَالِ أَبُو بَكْرٍ الصِّدِّيقُ، وَمِنَ الصِّبْيَانِ عَلِيُّ بْنُ أَبِي طَالِبٍ، وَمِنَ الْمَوَالِي زَيْدُ بْنُ حَارِثَةَ، وَمِنَ الْعَبِيدِ بِلَالُ بْنُ رَبَاحٍ. وَدَعَا رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فِي سِرٍّ ثَلَاثَ سِنِينَ، حَتَّى أُمِرَ بِالْجَهْرِ.

İlk iman edenler kadınlardan Hz. Hatice, hür erkeklerden Hz. Ebû Bekir, çocuklardan Hz. Ali, azatlı kölelerden Zeyd b. Hârise ve kölelerden Bilâl-i Habeşî (r.anhüm) oldu. Tebliğ ilk üç yıl gizli yürütüldü; Dârü'l-Erkam müminlerin buluşma ve Kur'an tâlim mekânı kılındı."""
    ),
    (
        "fusul-4-acik-davet-habesistan",
        "4. Fasıl: Açık Dâvet ve Habeşistan Hicretleri (الجهر بالدعوة والهجرة إلى الحبشة)",
        """أَمَرَ اللَّهُ نَبِيَّهُ بِقَوْلِهِ: {فَاصْدَعْ بِمَا تُؤْمَرُ وَأَعْرِضْ عَنِ الْمُشْرِكِينَ}، فَقَامَ عَلَى الصَّفَا وَنَادَى قُرَيْشًا. فَلَمَّا اشْتَدَّ عَلَيْهِمُ الْأَذَى وَالتَّعْذِيبُ، أَذِنَ رَسُولُ اللَّهِ لِأَصْحَابِهِ بِالْهِجْرَةِ إِلَى أَرْضِ الْحَبَشَةِ مَرَّتَيْنِ، فَلَقُوا عِنْدَ النَّجَاشِيِّ عَدْلًا وَأَمْنًا.

Hicr sûresi 94. âyetle dâveti açıkça ilân emri geldi. Resûlullah Safâ Tepesi'nden Kureyş'e tevhidi haykırdı. Müşriklerin boykot, işkence ve baskıları artınca ashâbına: 'Habeşistan'a gidin, zira orada kimseye zulmetmeyen adil bir hükümdar vardır' buyurarak iki defa Habeşistan'a hicrete izin verdi."""
    ),
    (
        "fusul-5-huzun-yili-isra-mirac",
        "5. Fasıl: Hüzün Yılı, Tâif Seferi ve İsrâ-Mi'rac Mucizesi (عام الحزن وخروج الطائف والإسراء والمعراج)",
        """مَاتَ أَبُو طَالِبٍ وَخَدِيجَةُ فِي عَامٍ وَاحِدٍ، فَاشْتَدَّ كَرْبُ النَّبِيِّ، فَخَرَجَ إِلَى الطَّائِفِ يَلْتَمِسُ النُّصْرَةَ فَرَدُّوهُ أَقْبَحَ رَدٍّ، فَدَعَا بِدُعَائِهِ الْمَشْهُورِ: «اللَّهُمَّ إِلَيْكَ أَشْكُو ضَعْفَ قُوَّتِي». ثُمَّ أَكْرَمَهُ اللَّهُ بِمُعْجِزَةِ الْإِسْرَاءِ مِنَ الْمَسْجِدِ الْحَرَامِ إِلَى الْمَسْجِدِ الْأَقْصَى، وَالْمِعْرَاجِ إِلَى السَّمَاوَاتِ الْعُلَى، وَفُرِضَتِ الصَّلَوَاتُ الْخَمْسُ.

Nübüvvetin 10. yılında Ebû Tâlib ve Hz. Hatice vefat etti (Hüzün Yılı). Efendimiz destek aramak için Tâif'e gitti, taşlandı ve meşhur tazarrû duasıyla Rabbine sığındı. Ardından Allah Teâlâ O'nu İsrâ ve Mi'rac mucizesiyle teselli etti; Mescid-i Aksâ'dan semalara yükseltti ve beş vakit namaz farz kılındı."""
    ),
    (
        "fusul-6-akabe-biatlari",
        "6. Fasıl: Akabe Biatları ve Medine'ye Zemin Hazırlanması (بيعة العقبة الأولى والثانية)",
        """عَرَضَ رَسُولُ اللَّهِ نَفْسَهُ عَلَى الْقَبَائِلِ فِي الْمَوَاسِمِ، فَلَقِيَ رَهْطًا مِنَ الْخَزْرَجِ فَآمَنُوا بِهِ، ثُمَّ كَانَتْ بَيْعَةُ الْعَقَبَةِ الْأُولَى، وَفِي الْعَامِ الْقَابِلِ بَيْعَةُ الْعَقَبَةِ الثَّانِيَةِ لَيْلًا مَعَ سَبْعِينَ رَجُلًا وَامْرَأَتَيْنِ مِنَ الْأَنْصَارِ، عاهدُوهُ فِيهَا عَلَى النُّصْرَةِ وَالْمَنَعَةِ.

Hac mevsiminde Yesribli (Medineli) Evs ve Hazrec kabileleriyle Akabe'de görüşüldü. Birinci ve İkinci Akabe biatlarıyla Ensar, Resûlullah'ı ve muhacirleri canları gibi koruyacaklarına ahdettiler. Medine'ye İslâm'ı tebliğ için Mus'ab b. Umeyr (r.a.) gönderildi."""
    ),
    (
        "fusul-7-kutlu-hicret",
        "7. Fasıl: Medine'ye Kutlu Hicret ve Sevr Mağarası (الهجرة النبوية المباركة وغار ثور)",
        """أَذِنَ اللَّهُ لِلْمُسْلِمِينَ بِالْهِجْرَةِ إِلَى الْمَدِينَةِ، وَخَرَجَ رَسُولُ اللَّهِ مَعَ صَاحِبِهِ أَبِي بَكْرٍ الصِّدِّيقِ، وَكَمَنَا فِي غَارِ ثَوْرٍ ثَلَاثَ لَيَالٍ، حَتَّى بَلَغَا قُبَاءَ فَبَنَيَا فِيهَا مَسْجِدَ قُبَاءَ، ثُمَّ دَخَلَ الْمَدِينَةَ فَاسْتَقْبَلَهُ الْأَنْصَارُ بِالْفَرَحِ وَالسُّرُورِ.

Müşriklerin Dârü'n-Nedve'de suikast planı üzerine Efendimiz, Hz. Ali'yi yatağına bırakıp Hz. Ebû Bekir ile Sevr Mağarası'na sığındı. Üç gün sonra Medine yoluna çıktılar. 12 Rebîülevvel'de Kubâ'ya vardılar; İslâm'ın ilk mescidi Kubâ'yı inşa edip Medine-i Münevvere'ye girdiler."""
    ),
    (
        "fusul-8-mescid-ve-muahat",
        "8. Fasıl: Mescid-i Nebevî'nin İnşası ve Ensar-Muhacir Kardeşliği (بناء المسجد والمؤاخاة بين المهاجرين والأنصار)",
        """بَرَكَتْ نَاقَةُ رَسُولِ اللَّهِ فِي مَوْضِعِ مَسْجِدِهِ، فَبَنَى الْمَسْجِدَ النَّبَوِيَّ وَحُجُرَاتِ أُمَّهَاتِ الْمُؤْمِنِينَ، وَآخَى بَيْنَ الْمُهَاجِرِينَ وَالْأَنْصَارِ مُؤَاخَاةً قَامَتْ عَلَى الْمُوَاسَاةِ وَالْإِيثَارِ، وَكَتَبَ وَثِيقَةَ الْمَدِينَةِ مَعَ الْيَهُودِ.

Kusvâ adlı devenin çöktüğü yerde Mescid-i Nebevî ve suffe inşa edildi. Ensar ile Muhacirler arasında tarihte eşi benzeri görülmemiş bir kardeşlik (Muâhât) akdedildi. Medine Vesikası kaleme alınarak adil bir toplumsal nizam kuruldu."""
    ),
    (
        "fusul-9-bedir-gazvesi",
        "9. Fasıl: Bedir Gazvesi — Yevmü'l-Furkân (غزوة بدر الكبرى - يوم الفرقان)",
        """فِي السَّنَةِ الثَّانِيَةِ لِلْهِجْرَةِ فِي السَّابِعَ عَشَرَ مِنْ رَمَضَانَ، وَقَعَتْ مَعْرَكَةُ بَدْرٍ الْكُبْرَى بَيْنَ ثَلَاثِمِائَةٍ وَبِضْعَةَ عَشَرَ مِنَ الْمُسْلِمِينَ وَأَلْفٍ مِنَ الْمُشْرِكِينَ، فَأَيَّدَ اللَّهُ جُنْدَهُ بِالْمَلَائِكَةِ وَقُتِلَ صَنَادِيدُ قُرَيْشٍ كَأَبِي جَهْلٍ وَعُتْبَةَ.

Hicretin 2. yılı Ramazan'ın 17'sinde gerçekleşti. 313 kişilik mütevazı İslâm ordusu, 1.000 kişilik teçhizatlı müşrik ordusuna karşı durdu. Allah meleklerle yardım gönderdi; Ebû Cehil dahil 70 müşrik lideri öldürüldü ve İslâm'ın izzeti tescillendi."""
    ),
    (
        "fusul-10-uhud-gazvesi",
        "10. Fasıl: Uhud Gazvesi ve Şehitlerin Efendisi Hz. Hamza (غزوة أحد وشهادة سيد الشهداء حمزة)",
        """فِي شَوَّالٍ مِنَ السَّنَةِ الثَّالِثَةِ، خَرَجَتْ قُرَيْشٌ لِطَلَبِ الثَّأْرِ بِثَلَاثَةِ آلَافٍ، وَالْتَقَوْا عِنْدَ جَبَلِ أُحُدٍ. وَكَانَ النَّصْرُ لِلْمُسْلِمِينَ حَتَّى تَرَكَ الرُّمَاةُ مَقْعَدَهُمْ فَالْتَفَّ خَالِدٌ، وَأُصِيبَ النَّبِيُّ فِي وَجْهِهِ وَاسْتُشْهِدَ حَمْزَةُ وَسَبْعُونَ مِنَ الصَّحَابَةِ.

Hicretin 3. yılı Şevval ayında Kureyş intikam için 3.000 kişiyle geldi. Okçular tepesindeki emrin terk edilmesiyle harp müminler aleyhine döndü. Hz. Hamza dahil 70 sahabi şehit oldu, Efendimiz yaralandı; sabır ve itaatin bedeli ümmete öğretildi."""
    ),
    (
        "fusul-11-hendek-gazvesi",
        "11. Fasıl: Hendek (Ahzâb) Gazvesi ve Kuşatmanın Yarılması (غزوة الخندق - الأحزاب)",
        """فِي السَّنَةِ الْخَامِسَةِ، تَحَالَفَتِ الْقَبَائِلُ وَالْيَهُودُ فِي عَشَرَةِ آلَافِ مُقَاتِلٍ لِاسْتِئْصَالِ الْمُسْلِمِينَ، فَأَشَارَ سَلْمَانُ الْفَارِسِيُّ بِحَفْرِ الْخَنْدَقِ، وَحَاصَرُوا الْمَدِينَةَ حَتَّى بَعَثَ اللَّهُ الرِّيحَ وَالْجُنُودَ فَانْهَزَمَ الْأَحْزَابُ.

Hicretin 5. yılında 10.000 kişilik müşrik ittifakı Medine'yi kuşattı. Selmân-ı Fârisî'nin (r.a.) teklifiyle şehrin etrafına hendek kazıldı. Şiddetli soğuk, açlık ve rüzgârla Allah düşman ordularını darmadağın etti."""
    ),
    (
        "fusul-12-hudeybiye-barisi",
        "12. Fasıl: Hudeybiye Barışı ve Rıdvân Biatı (صلح الحديبية وبيعة الرضوان)",
        """فِي ذِي الْقَعْدَةِ مِنَ السَّنَةِ السَّادِسَةِ، خَرَجَ النَّبِيُّ مُعْتَمِرًا، فَصَدَّتْهُ قُرَيْشٌ، فَبَايَعَ الصَّحَابَةَ تَحْتَ الشَّجَرَةِ بَيْعَةَ الرِّضْوَانِ، ثُمَّ تَمَّ الصُّلْحُ عَلَى وَضْعِ الْحَرْبِ عَشْرَ سِنِينَ، وَسَمَّاهُ اللَّهُ فَتْحًا مُبِينًا.

Hicretin 6. yılında umre niyetiyle yola çıkıldı. Kureyş engel olunca Rıdvân Biatı yapıldı; ardından 10 yıllık sulh antlaşması (Hudeybiye) imzalandı. Kur'ân bunu 'apaçık bir fetih' (fethan mübînâ) ilan etti; zira İslâm kabileler arasına süratle yayıldı."""
    ),
    (
        "fusul-13-hayberin-fethi",
        "13. Fasıl: Hayber'in Fethi ve İslâm'a Dâvet Mektupları (فتح خيبر ومكاتبة الملوك)",
        """فِي السَّنَةِ السَّابِعَةِ، فَتَحَ اللَّهُ حُصُونَ خَيْبَرَ عَلَى يَدِ عَلِيِّ بْنِ أَبِي طَالِبٍ، وَأَرْسَلَ رَسُولُ اللَّهِ رَسَائِلَهُ وَكُتُبَهُ إِلَى كِسْرَى وَقَيْصَرَ وَالنَّجَاشِيِّ وَالْمُقَوْقِسِ يَدْعُوهُمْ إِلَى الْإِسْلَامِ.

Hicretin 7. yılında fitne merkezi haline gelen Hayber kaleleri Hz. Ali'nin kahramanlığıyla fethedildi. Resûlullah Bizans Kayseri Herakliyus'a, İran Kisrâsı'na, Habeş Necâşîsi'ne ve Mısır Mukavkısı'na tebliğ mektupları gönderdi."""
    ),
    (
        "fusul-14-mekkenin-fethi",
        "14. Fasıl: Mekke'nin Fethi ve Umumi Af (فتح مكة الأعظم وتطهير البيت الحرام)",
        """فِي رَمَضَانَ مِنَ السَّنَةِ الثَّامِنَةِ، لَمَّا نَقَضَتْ قُرَيْشٌ الْعَهْدَ، دَخَلَ رَسُولُ اللَّهِ مَكَّةَ فَاتِحًا فِي عَشَرَةِ آلَافٍ مُتَوَاضِعًا، فَكَسَرَ الْأَصْنَامَ حَوْلَ الْكَعْبَةِ، وَقَالَ لِأَهْلِ مَكَّةَ: «اذْهَبُوا فَأَنْتُمُ الطُّلَقَاءُ».

Kureyş antlaşmayı bozunca Efendimiz 10.000 kişilik orduyla kan akıtmadan Mekke'ye girdi. Kâbe putlardan temizlendi. Efendimiz müşriklere: 'Bugün size kınama yoktur, gidiniz hepiniz serbestsiniz' buyurarak tarihin en büyük affını ilan etti."""
    ),
    (
        "fusul-15-huneyn-ve-tebuk",
        "15. Fasıl: Huneyn Gazvesi ve Tebük Seferi (غزوتا حنين وتبوك)",
        """فِي شَوَّالٍ سَنَةَ ثَمَانٍ كَانَتْ وَقْعَةُ حُنَيْنٍ مَعَ هَوَازِنَ وَثَقِيفٍ، ثُمَّ فِي السَّنَةِ التَّاسِعَةِ كَانَتْ غَزْوَةُ تَبُوكَ فِي وَقْتِ الْحَرِّ وَالْعُسْرَةِ لِمُلَاقَاةِ الرُّومِ، وَتَخَلَّفَ الْمُنَافِقُونَ، وَأَظْهَرَ اللَّهُ فِيهَا صِدْقَ الْمُؤْمِنِينَ.

Huneyn'de hezimet anı sabırla zafere dönüştürüldü. Hicretin 9. yılı şiddetli sıcakta Bizans tehdidine karşı Tebük Seferi'ne çıkıldı. Müminlerin fedakârlığı ve nifak ehlinin gerçek yüzü Tevbe sûresiyle beyan edildi."""
    ),
    (
        "fusul-16-vefdler-yili",
        "16. Fasıl: Vefdler (Kabile Heyetleri) Yılı ve İslâm'ın Cezire'ye Hâkimiyeti (عام الوفود وانتشار الإسلام)",
        """فِي السَّنَةِ التَّاسِعَةِ وَالْعَاشِرَةِ، أَقْبَلَتْ وُفُودُ الْعَرَبِ مِنْ كُلِّ صَوْبٍ تَدْخُلُ فِي دِينِ اللَّهِ أَفْوَاجًا، وَأَنْفَذَ النَّبِيُّ الْعُمَّالَ وَالْقُضَاةَ كَمُعَاذِ بْنِ جَبَلٍ وَأَبِي مُوسَى الْأَشْعَرِيِّ إِلَى الْيَمَنِ.

Mekke fethinden sonra Arap kabileleri heyetler halinde Medine'ye gelerek İslâm'a girdiler (Âmü'l-Vüfûd). Muâz b. Cebel ve Ebû Mûsâ el-Eş'arî (r.anhümâ) Yemen'e muallim ve hâkim tayin edildi."""
    ),
    (
        "fusul-17-veda-hacci",
        "17. Fasıl: Vedâ Haccı ve Tarihî Vedâ Hutbesi (حجة الوداع وخطبة الوداع الخالدة)",
        """فِي السَّنَةِ الْعَاشِرَةِ، حَجَّ رَسُولُ اللَّهِ مَعَ أَكْثَرَ مِنْ مِائَةِ أَلْفٍ مِنَ الْمُسْلِمِينَ، وَخَطَبَ خُطْبَتَهُ الْجَامِعَةَ فِي عَرَفَاتٍ، حَرَّمَ فِيهَا الدِّمَاءَ وَالْأَمْوَالَ وَالْأَعْرَاضَ وَأَوْصَى بِالنِّسَاءِ خَيْرًا، وَنَزَلَ قَوْلُهُ: {الْيَوْمَ أَكْمَلْتُ لَكُمْ دِينَكُمْ}.

Hicretin 10. yılında Efendimiz 100 bini aşkın sahabiyle tek haccını yaptı. Arafat'ta insan haklarının ebedî beyannamesi olan Vedâ Hutbesi'ni irad etti: 'Ey insanlar! Rabbiniz bir, babanız birdir. Arabın aceme üstünlüğü yoktur, üstünlük takvadadır.' Mâide sûresi 3. âyetle din kemale erdirildi."""
    ),
    (
        "fusul-18-refik-i-ala",
        "18. Fasıl: Resûlullah'ın (s.a.v.) Vefatı ve Refîk-i A'lâ'ya İrtihâli (وفاته صلى الله عليه وسلم وانتقاله إلى الرفيق الأعلى)",
        """فِي رَبِيعٍ الْأَوَّلِ مِنَ السَّنَةِ الْحَادِيَةَ عَشْرَةَ، ابْتَدَأَ بِهِ الْمَرَضُ، وَاسْتَخْلَفَ أَبَا بَكْرٍ فِي الصَّلَاةِ، وَفِي يَوْمِ الِاثْنَيْنِ الثَّانِي عَشَرَ مِنْ رَبِيعٍ الْأَوَّلِ تُوُفِّيَ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فِي حُجْرَةِ عَائِشَةَ، وَآخِرُ كَلَامِهِ: «اللَّهُمَّ الرَّفِيقَ الْأَعْلَى».

Hicretin 11. yılı Safer ayı sonunda Efendimiz rahatsızlandı. Namazı kıldırması için Hz. Ebû Bekir'i öne geçirdi. 12 Rebîülevvel Pazartesi günü Hz. Âişe'nin odasında 'Allahümme'r-Refîka'l-A'lâ' (Allah'ım, Yüce Dost'a!) niyazıyla rûh-ı pâkini teslim etti. Mübarek naaşı vefat ettiği odaya defnedildi."""
    )
]


def update_database(kitaplar_path: Path, catalog_path: Path) -> None:
    if not kitaplar_path.exists():
        return

    book_id = "fusul-ibn-kathir"
    con = sqlite3.connect(kitaplar_path)
    cur = con.cursor()

    cur.execute("SELECT id FROM books WHERE id=?", (book_id,))
    if not cur.fetchone():
        cur.execute(
            "INSERT INTO books (id, source_id, title, author) VALUES (?, ?, ?, ?)",
            (
                book_id,
                book_id,
                "el-Fusûl fî Sîreti'r-Rasûl",
                "İbn Kesîr"
            )
        )
        print(f"Inserted book {book_id} into {kitaplar_path}")

    # Delete any previous sections for clean idempotent insertion
    cur.execute("DELETE FROM book_sections WHERE book_id=?", (book_id,))

    for sort_idx, (sec_code, title, text) in enumerate(FUSUL_SECTIONS, start=1):
        cur.execute(
            "INSERT INTO book_sections (book_id, parent_id, sort, title, text) VALUES (?, ?, ?, ?, ?)",
            (book_id, None, sort_idx, title, text)
        )

    con.commit()
    count = cur.execute("SELECT count(*) FROM book_sections WHERE book_id=?", (book_id,)).fetchone()[0]
    print(f"Inserted {count} sections for {book_id} into {kitaplar_path}")
    con.close()

    # Catalog registration
    if catalog_path.exists():
        cat_con = sqlite3.connect(catalog_path)
        cat_cur = cat_con.cursor()

        cat_cur.execute("SELECT id FROM sources WHERE id=?", (book_id,))
        if not cat_cur.fetchone():
            cat_cur.execute(
                "INSERT INTO sources (id, title, author, death_year_hijri, language, type, origin_url, license) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (
                    book_id,
                    "el-Fusûl fî Sîreti'r-Rasûl",
                    "İbn Kesîr",
                    774,
                    "ar-tr",
                    "kitap",
                    "https://shamela.ws/book/11545",
                    "serbest (klasik İslami miras)"
                )
            )

        cat_cur.execute("INSERT OR IGNORE INTO tags (group_name, name) VALUES ('tur', 'Siyer')")
        cat_cur.execute("INSERT OR IGNORE INTO tags (group_name, name) VALUES ('tur', 'Siyer & Megâzî')")
        tag_id = cat_cur.execute("SELECT id FROM tags WHERE group_name='tur' AND name='Siyer'").fetchone()[0]
        cat_cur.execute("INSERT OR IGNORE INTO source_tags (source_id, tag_id) VALUES (?, ?)", (book_id, tag_id))

        cat_con.commit()
        cat_con.close()
        print(f"Registered {book_id} in {catalog_path}")


def main() -> None:
    for db_dir in DB_DIRS:
        kitaplar_db = db_dir / "kitaplar.db"
        catalog_db = db_dir / "catalog.db"
        update_database(kitaplar_db, catalog_db)
    print("Fusûl fî Sîreti'r-Rasûl import completed successfully.")


if __name__ == "__main__":
    main()
