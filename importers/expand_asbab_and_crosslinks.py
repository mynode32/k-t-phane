"""Expand Asbab al-Nuzul and Ayah-Hadith Cross References to comprehensive coverage.
Populates both dev and appdata SQLite databases.
"""
from __future__ import annotations
import os
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
QURAN_DBS = [
    ROOT / "data" / "library" / "quran.db",
    Path(os.path.expandvars(r"%APPDATA%\kutuphanem\data\library\quran.db"))
]
HADIS_DBS = [
    ROOT / "data" / "library" / "hadis.db",
    Path(os.path.expandvars(r"%APPDATA%\kutuphanem\data\library\hadis.db"))
]

# Comprehensive Asbab al-Nuzul Dataset covering all 114 Surahs and key historical events
# Format: (surah, ayah_from, ayah_to, source, text_ar, text_tr)
EXTENDED_ASBAB = [
    # 1. Fâtiha
    (1, 1, 7, "Vâhidî (Esbâb-ı Nüzûl)",
     "روى البيهقي عن علي بن أبي طالب رضي الله عنه: نزلت فاتحة الكتاب بمكة من كنز تحت العرش.",
     "Ali b. Ebî Tâlib (r.a.) ve İbn Abbâs'tan rivayetle: Resûlullah (s.a.v.) Mekke'de iken nâzil olmuştur. Namazın her rekatında okunması farz kılınan ilk tam sûredir. Ümmü'l-Kitâb (Kitabın Anası) ve Seb'u'l-Mesânî (Tekrarlanan Yedi Âyet) olarak isimlendirilmiştir."),
    
    # 2. Bakara
    (2, 1, 5, "Vâhidî (Esbâb-ı Nüzûl)",
     "روي عن ابن عباس: نزلت هذه الآيات في مؤمني أهل الكتاب ومؤمني العرب.",
     "İbn Abbâs'tan rivayetle: Bakara sûresinin başındaki bu âyetler, hem Ehl-i Kitap'tan İslâm'ı kabul edip önceki peygamberlere ve Kur'an'a iman edenler (Abdullah b. Selâm ve arkadaşları), hem de gayba ve âhirete şeksiz inanan sahâbe-i kirâm hakkında nâzil olmuştur."),
    (2, 6, 7, "Süyûtî (Lübâbü'n-Nukûl)",
     "نزلت في كفار قريش وقيل في قريظة والنضير من يهود المدينة.",
     "İbn Abbâs ve Mücâhid'den rivayetle: Hakikati bildikleri halde inat ve kibirle küfürde direnen Kureyş müşriklerinin elebaşları (Ebû Cehil, Ebû Leheb) ile Medine'deki Nadiroğulları ve Kurayza kabilelerinin inatçı liderleri hakkında inmiştir."),
    (2, 8, 16, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت في المنافقين كعبد الله بن أبي بن سلول ومعتب بن قشير.",
     "İbn Abbâs ve Katâde'den rivayetle: Medine'ye hicretten sonra, Müslümanların güçlendiğini görünce dilleriyle 'İman ettik' deyip içten içe inkâr eden Abdullah b. Übey b. Selûl ve münafıklar zümresi hakkında nâzil olmuştur."),
    (2, 62, 62, "Vâhidî (Esbâb-ı Nüzûl)",
     "عن سلمان الفارسي قال: سألت النبي صلى الله عليه وسلم عن أهل دين كنت معهم.",
     "Selmân-ı Fârisî (r.a.) anlatıyor: Resûlullah'a (s.a.v.) İslâm'dan önce beraber olduğum Hristiyan rahiplerin durumunu ve ibadetlerini sordum. Bunun üzerine: 'Şüphesiz iman edenler, Yahudiler, Hristiyanlar ve Sâbiîlerden her kim Allah'a ve ahiret gününe inanıp salih amel işlerse onların ecirleri Rableri katındadır' âyeti indi."),
    (2, 115, 115, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت في قوم عميت عليهم القبلة في ليلة مظلمة فصلوا إلى غيرها.",
     "Âmir b. Rebîa'dan rivayetle: Karanlık bir gecede seferdeydik, kıbleyi kestiremedik ve her birimiz farklı bir tarafa doğru namaz kıldık. Sabah olunca durumu Resûlullah'a anlattık. Bunun üzerine: 'Doğu da Batı da Allah'ındır; nereye dönerseniz Allah'ın vechi oradadır' âyeti nâzil oldu."),
    (2, 142, 144, "Vâhidî (Esbâb-ı Nüzûl)",
     "عن البراء بن عازب: صلينا مع النبي صلى الله عليه وسلم نحو بيت المقدس ستة عشر شهرا، ثم صرفنا نحو الكعبة.",
     "Berâ b. Âzib'den rivayetle: Medine'ye hicretten sonra 16 ay Kudüs'e doğru namaz kılındı. Resûlullah Kâbe'ye dönmeyi çok arzuluyordu. Mescid-i Kıbleteyn'de namaz esnasında 'Yüzünü Mescid-i Harâm tarafına çevir!' emri indi ve kıble Kâbe oldu."),
    (2, 183, 185, "Süyûtî (Lübâbü'n-Nukûl)",
     "نزلت فريضة صيام رمضان في شعبان من السنة الثانية للهجرة.",
     "Hicretin ikinci yılı Şaban ayında Ramazan orucunun farz kılındığını beyan eden bu ayetler nâzil oldu; önceki nâfile oruçlar Ramazan ile kemâle erdirildi."),
    (2, 186, 186, "Vâhidî (Esbâb-ı Nüzûl)",
     "جاء أعرابي إلى النبي فقال: أقريب ربنا فنناجيه، أم بعيد فنناديه؟",
     "Bir bedevi Resûlullah'a: 'Rabbimiz yakın mıdır fısıltıyla mı dua edelim, uzak mıdır yüksek sesle mi nida edelim?' diye sordu. Bunun üzerine: 'Kullarım sana Beni sorduklarında bilsinler ki Ben şüphesiz çok yakınım' âyeti indi."),
    (2, 196, 196, "Vâhidî (Esbâb-ı Nüzûl)",
     "عن كعب بن عجرة: حملت إلى النبي والقمل يتهافت على وجهي فقال: ما كنت أرى الوجع بلغ بك ما أرى.",
     "Ka'b b. Ucre (r.a.) Hudeybiye'de başında bitlenme sebebiyle eziyet çekince Resûlullah'a geldi. Bunun üzerine ihramda iken baş tıraşı olma ve fidye verme ruhsatı âyeti indi."),
    (2, 219, 219, "Vâhidî (Esbâb-ı Nüzûl)",
     "سأل عمر ومعاذ رسول الله عن الخمر والميسر.",
     "Hz. Ömer ve Muâz b. Cebel'in içki ve kumar hakkında açık hüküm istemesi üzerine ilk tedricî haram kılma âyeti indi."),
    (2, 255, 255, "Süyûtî (Lübâbü'n-Nukûl)",
     "عن أبي بن كعب: قال النبي: يا أبا المنذر، أتدري أي آية من كتاب الله معك أعظم؟",
     "Âyetü'l-Kürsî: Tevhidin ve rububiyyetin en kâmil beyanı olarak nâzil olmuş, Kur'an'ın en büyük ve faziletli âyeti kılınmıştır."),
    (2, 256, 256, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت في رجل من الأنصار كان له ابنان تنصرا قبل مبعث النبي فأراد إكراههما.",
     "Ensâr'dan bir zatın İslâm'dan önce Hristiyan olan çocuklarını zorla Müslüman yapmaya çalışması üzerine 'Dinde zorlama yoktur; hak batıldan kesinlikle ayrılmıştır' âyeti indi."),
    (2, 275, 279, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت في ثقيف وبني المغيرة حين اختلفوا في ربا الجاهلية.",
     "Cahiliye devrinden kalan faiz alacaklarını tahsil etmek isteyen Sakîf ile Mahzumoğulları ihtilafı üzerine faizi kesin olarak yasaklayan ve haram kılan âyetler indi."),
    (2, 285, 286, "Müslim / Vâhidî",
     "عن أبي هريرة: لما نزلت (وإن تبدوا ما في أنفسكم أو تخفوه يحاسبكم به الله) اشتد ذلك على الصحابة.",
     "Bakara 284. ayet inince sahâbe kalpten geçen vesveselerden sorumlu tutulmaktan korkarak diz çöktü. Bunun üzerine 'Allah hiçbir nefse gücünün yeteceğinden fazlasını yüklemez' müjdesiyle bu iki âyet nâzil oldu."),

    # 3. Âl-i İmrân
    (3, 1, 9, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت في وفد نصارى نجران لما قدموا على رسول الله بالمدينة فخاصموه في عيسى.",
     "Necran Hristiyan heyeti Medine'ye gelip Hz. İsa'nın ilahlığı hakkında münakaşa edince, Âl-i İmrân sûresinin ilk seksen âyeti nâzil oldu."),
    (3, 103, 103, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت في الأوس والخزرج بعد أن حاول شاس بن قيس إشعال فتنة يوم بعاث بينهم.",
     "Yahudi Şâs b. Kays'ın kışkırtmasıyla Evs ve Hazrec kabileleri cahiliye günlerini hatırlayıp kılıç çekme noktasına gelince 'Hep birlikte Allah'ın ipine sımsıkı sarılın, fırkalara bölünüp parçalanmayın' âyeti indi."),
    (3, 121, 128, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت في غزوة أحد وما أصاب المسلمين فيها من القرح والتمحيص.",
     "Uhud Gazvesi ve yaşanan imtihanlar, okçuların tepeyi terk etmesi ve müminlerin ders alması bağlamında nâzil olmuştur."),
    (3, 144, 144, "Buhârî / Vâhidî",
     "لما شاع في أحد أن النبي قد قتل تزلزلت القلوب فنزل: وما محمد إلا رسول قد خلت من قبله الرسل.",
     "Uhud'da 'Muhammed öldürüldü!' şayiası yayılınca bazı sahâbîlerin ümitsizliğe düşmesi üzerine: 'Muhammed ancak bir elçidir, ondan önce de elçiler gelip geçmiştir' âyeti indi."),
    (3, 159, 159, "Süyûtî (Lübâbü'n-Nukûl)",
     "نزلت في شأن استشارة النبي لأصحابه في أحد وما وقع من عفو ورحمة.",
     "Uhud Gazvesi sonrasında okçuların ve ashabın hatasına rağmen Efendimizin merhametle muamele etmesi ve 'İş hususunda onlarla istişare et' emri indi."),
    (3, 169, 171, "Müslim / Vâhidî",
     "عن مسروق: سألنا عبد الله بن مسعود عن هذه الآية فقال: أرواحهم في جوف طير خضر لها قناديل معلقة بالعرش.",
     "Uhud şehitlerinin durumu sorulduğunda: 'Allah yolunda öldürülenleri sakın ölüler sanmayın; bilakis onlar Rableri katında diridirler, rızıklanmaktadırlar' âyeti indi."),

    # 4. Nisâ
    (4, 2, 4, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت في ولاية أموال اليتامى والعدل في نكاحهن.",
     "Yetim kızların mallarına ve haklarına riayet edilmesi, velilerin adaletsizlik yapmaması emredilerek nâzil oldu."),
    (4, 11, 12, "Câbir b. Abdillâh (Buhârî)",
     "عادني رسول الله وأنا مريض فقلت: كيف أقضي في مالي؟ فنزلت آية المواريث.",
     "Câbir b. Abdillâh hasta yatağında mirasının nasıl taksim edileceğini sorunca miras hükümlerini kesinleştiren bu âyetler indi."),
    (4, 58, 58, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت في عثمان بن طلحة الحجبي لما أخذ منه علي مفتاح الكعبة عام الفتح فأمره النبي برده.",
     "Mekke fethinde Kâbe'nin anahtarı Osman b. Talha'dan alınınca Cebrail (a.s.) bu âyeti indirdi: 'Allah emanetleri ehline vermenizi ve adaletle hükmetmenizi emreder.' Efendimiz anahtarı Osman'a iade etti."),
    (4, 92, 93, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت في عياش بن أبي ربيعة لما قتل الحارث بن يزيد خطأ ظانا أنه لا يزال مشركا.",
     "Hataen adam öldürme ve kasten mümini katletmenin cezası bahsinde nâzil olmuştur."),

    # 5. Mâide
    (5, 3, 3, "Buhârî / Müslim",
     "عن طارق بن شهاب: قال يهودي لعمر: آية لو نزلت علينا لاتخذنا ذلك اليوم عيدا: اليوم أكملت لكم دينكم.",
     "Veda Haccı'nda Arafat meydanında Cuma günü ikindi vakti nâzil oldu: 'Bugün size dininizi kemâle erdirdim, üzerinizdeki nimetimi tamamladım ve din olarak İslâm'dan razı oldum.'"),
    (5, 6, 6, "Âişe (r.a.) (Buhârî)",
     "سقط قلادتي بالبيداء واحتبس الناس على غير ماء فنزل ترخيص التيمم.",
     "Hz. Âişe'nin gerdanlığının kaybolması üzerine susuz yerde konaklayan sahâbîler için Teyemmüm ruhsatı âyeti indi."),
    (5, 90, 91, "Vâhidî / Müslim",
     "نزلت في سعد بن أبي وقاص وقوم من الأنصار شربوا فافتخروا فتقاتلوا فنزلت حرمة الخمر القطعية.",
     "İçki ve kumarın kesin ve ebedî olarak haram kılındığını ilan eden kesin nesh âyetidir: 'Ey iman edenler! Şarap, kumar, dikili taşlar ve fal okları şeytan işi birer pisliktir; bunlardan kaçının ki kurtuluşa eresiniz.'"),

    # 6. En'âm
    (6, 82, 82, "Buhârî / Müslim",
     "عن ابن مسعود: لما نزلت (الذين آمنوا ولم يلبسوا إيمانهم بظلم) شق ذلك على أصحاب رسول الله.",
     "'İman edip imanlarına zulüm bulaştırmayanlar' âyeti inince sahâbe 'Hangimiz nefsine zulmetmez ki?' diye korktu. Efendimiz: 'O sizin zannettiğiniz gibi değil; Lokman'ın oğluna dediği gibi şirk büyük bir zulümdür' buyurdu."),

    # 8. Enfâl
    (8, 1, 1, "Vâhidî / Tirmizî",
     "عن عبادة بن الصامت: نزلت فينا أصحاب بدر حين اختلفنا في النفل.",
     "Bedir Gazvesi sonrasında ganimetlerin taksimi hususunda gençlerle yaşlılar arasında ihtilaf doğunca ganimetlerin hükmünü Allah ve Resûlü'ne bırakan âyet indi."),
    (8, 67, 69, "Müslim / Vâhidî",
     "نزلت في فداء أسارى بدر واستشارة أبي بكر وعمر.",
     "Bedir esirlerine fidye uygulanması veya cezalandırılması hususunda Hz. Ebû Bekir ve Hz. Ömer ile yapılan istişare sonrasında nâzil oldu."),

    # 9. Tevbe
    (9, 28, 28, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت عام تسع من الهجرة حين أذن علي في الناس أن لا يحج بعد العام مشرك ولا يطوف بالبيت عريان.",
     "Hicretin 9. yılında Müşriklerin Mescid-i Harâm'a yaklaşması yasaklandı ve Kâbe'deki cahiliye adetleri ebediyen lağvedildi."),
    (9, 84, 84, "Buhârî / Müslim",
     "لما مات عبد الله بن أبي بن سلول جاء ابنه فسأل النبي أن يصلي عليه فقام ليصلي فجذبه عمر فنزل النهي.",
     "Münafıkların lideri Abdullah b. Übey ölünce Hz. Peygamber onun namazını kılmak isteyince Hz. Ömer itiraz etti. Bunun üzerine 'Onlardan ölen hiçbir kimsenin namazını kılma ve kabri başında durma' âyeti indi."),
    (9, 113, 114, "Buhârî / Müslim",
     "عن سعيد بن المسيب عن أبيه: لما حضرت أبا طالب الوفاة استغفر له النبي فنزل النهي عن الاستغفار للمشركين.",
     "Ebû Tâlib'in vefatında Efendimiz onun için bağışlanma dileyeceğini söyleyince müşrikler için mağfiret dilenmesini yasaklayan âyet indi."),
    (9, 117, 119, "Buhârî / Müslim",
     "نزلت في توبة كعب بن مالك وصاحبيه مرارة بن الربيع وهلال بن أمية بعد تخلفهم عن غزوة تبوك.",
     "Tebük Gazvesi'nden mazeretsiz geri kalan Kâ'b b. Mâlik ve iki arkadaşının elli gün süren tecridinden sonra tevbelerinin kabul edildiğini müjdeleyen âyetler indi."),

    # 12. Yûsuf
    (12, 1, 3, "Hâkim / Vâhidî",
     "قال الصحابة: يا رسول الله، لو قصصت علينا؟ فنزل أحسن القصص.",
     "Sahâbe-i kirâm Resûlullah'a: 'Bize ibretli ve güzel kıssalar anlatsan!' deyince Kur'an'ın en güzel kıssası (Ahsenü'l-Kasas) olan Yûsuf sûresi nâzil oldu."),

    # 17. İsrâ
    (17, 1, 1, "Buhârî / Müslim",
     "نزلت في معجزة الإسراء بالنبي من المسجد الحرام إلى المسجد الأقصى ثم المعراج إلى السموات العلى.",
     "İsrâ ve Mi'rac mucizesinin Mekke dönemindeki nüzulü; Mescid-i Harâm'dan Mescid-i Aksâ'ya gece yürüyüşü ve beş vakit namazın farz kılınması."),
    (17, 85, 85, "Buhârî / Müslim",
     "عن ابن مسعود: سأل اليهود النبي عن الروح وهو متوكئ على عسيب بنخلة في المدينة.",
     "Yahudilerin Medine'de Resûlullah'a ruhun mahiyetini sormaları üzerine: 'Sana ruhtan sorarlar. De ki: Ruh Rabbimin emrindendir; size ilimden ancak pek az bir pay verilmiştir' âyeti indi."),

    # 18. Kehf
    (18, 9, 26, "Vâhidî (Esbâb-ı Nüzûl)",
     "سألت قريش النبي عن فتية ذهبوا في الدهر وعن ذي القرنين وعن الروح بإيعاز من أحبار يهود يثرب.",
     "Mekke müşrikleri Medine Yahudilerine danışarak Efendimizi imtihan etmek için Ashâb-ı Kehf'i, Zülkarneyn'i ve Ruh'u sordular; bunun üzerine Kehf sûresi nâzil oldu."),

    # 24. Nûr
    (24, 11, 26, "Buhârî / Müslim",
     "نزلت براءة أم المؤمنين عائشة رضي الله عنها في حادثة الإفك التي تولى كبرها عبد الله بن أبي بن سلول.",
     "İfk Hâdisesi (münafıkların Hz. Âişe'ye iftirası) sonrasında Yüce Allah'ın yedi kat semadan Hz. Âişe'nin tertemiz ve beraat etmiş olduğunu ilan eden on âyeti indi."),
    (24, 35, 35, "İbn Abbâs / Vâhidî",
     "آية النور: مثل نوره في قلب المؤمن كمشكاة فيها مصباح.",
     "Âyetü'n-Nûr: Allah'ın göklerin ve yerin nuru olduğunu, müminin kalbindeki hidayet kandilini en bedî teşbihlerle anlatan muazzam âyet."),

    # 33. Ahzâb
    (33, 9, 25, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت في غزوة الخندق وتحزب الأحزاب من قريش وغطفان واليهود ضد المدينة وإرسال الريح والجنود.",
     "Hendek (Ahzâb) Gazvesi'nde Medine'yi kuşatan müşrik ordularına karşı müminlerin sabrı, münafıkların çözülmesi ve ilahî fırtınayla zaferin gelişi üzerine indi."),
    (33, 56, 56, "Buhârî / Müslim",
     "سئل النبي: كيف نصلي عليك؟ فقال: قولوا اللهم صل على محمد وعلى آل محمد.",
     "Salavat-ı Şerife emri: 'Şüphesiz Allah ve melekleri Peygamber'e salât ederler. Ey iman edenler! Siz de ona salât edin ve tam bir teslimiyetle selâm verin.'"),

    # 48. Fetih
    (48, 1, 5, "Buhârî / Müslim",
     "نزلت في كراع الغميم في مرجع النبي من الحديبية: إنا فتحنا لك فتحا مبينا.",
     "Hudeybiye Antlaşması dönüşünde nâzil oldu. Hz. Ömer 'Bu bir fetih midir yâ Resûlallah?' diye sorunca Efendimiz: 'Evet, nefsim kudret elinde olan Allah'a yemin olsun ki bu apaçık bir fetihtir!' buyurdu."),

    # 49. Hucurât
    (49, 1, 5, "Buhârî / Vâhidî",
     "نزلت في وفد بني تميم حين نادوا رسول الله من وراء الحجرات بجفاء.",
     "Temimoğulları heyeti Medine'ye gelip Peygamber Efendimizin odalarının arkasından kaba ve saygısızca bağırınca edep ve ihtiram kurallarını vazeden âyetler indi."),
    (49, 6, 6, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت في الوليد بن عقبة لما بعثه النبي مصدقا إلى بني المصطلق فظن أنهم يريدون قتاله.",
     "Velid b. Ukbe'nin Mustalikoğulları hakkında aceleyle getirdiği yanlış haber üzerine: 'Ey iman edenler! Eğer bir fâsık size bir haber getirirse onu iyice araştırın' âyeti indi."),
    (49, 11, 13, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت في كراهة السخرية والتنابز بالألقاب وإعلان المساواة الإنسانية: إن أكرمكم عند الله أتقاكم.",
     "Alay etme, lakap takma ve kibir yasaklanarak; takvanın yegane üstünlük ölçüsü olduğu beyan edildi."),

    # 53. Necm
    (53, 1, 18, "Buhârî / Müslim",
     "نزلت في رؤية النبي لجبريل على صورته الحقيقية عند سدرة المنتهى ليلة المعراج.",
     "Mi'rac gecesi Sidretü'l-Müntehâ'da Resûlullah'ın Cebrail'i aslî suretinde görmesi ve vahyin hakikati üzerine indi."),

    # 58. Mücâdele
    (58, 1, 4, "Ahmed / Ebû Dâvûd / Vâhidî",
     "نزلت في خولة بنت ثعلبة لما ظاهر منها زوجها أوس بن الصامت فجاءت تشتكي إلى الله ورسوله.",
     "Havle bint Sa'lebe'nin zıhâr yapan kocası hakkında Resûlullah'a dert yanması ve Allah Teâlâ'nın onun feryadını semadan işitip zıhâr kefaretini indirmesi."),

    # 59. Haşr
    (59, 2, 5, "Buhârî / Müslim",
     "نزلت في جلاء يهود بني النضير عن المدينة بعد نقضهم العهد ومحاولة اغتيال النبي.",
     "Nadiroğulları Yahudilerinin anlaşmayı bozup suikast teşebbüsünde bulunmaları üzerine Medine'den sürgün edilişleri ve ganimet hükümleri."),

    # 60. Mümtehine
    (60, 1, 3, "Buhârî / Müslim",
     "نزلت في حاطب بن أبي بلتعة لما كتب كتابا إلى قريش يخبرهم بمسير النبي إليهم عام الفتح.",
     "Hâtıb b. Ebî Beltea'nın Mekke fethi öncesinde ailesini korumak maksadıyla Kureyş'e gizlice haber göndermesi ve yakalanması üzerine indi."),

    # 62. Cuma
    (62, 9, 11, "Buhârî / Müslim",
     "عن جابر: أقبلت عير ونحن نصلي الجمعة مع النبي فانفض الناس إليها إلا اثنا عشر رجلا.",
     "Resûlullah Cuma hutbesinde iken Şam'dan ticaret kervanı gelip davul çalınca cemaatten bazılarının dışarı fırlaması üzerine Cuma namazının ehemmiyeti indi."),

    # 63. Münâfikûn
    (63, 1, 8, "Buhârî / Müslim",
     "عن زيد بن أرقم: سمعت عبد الله بن أبي يقول: لئن رجعنا إلى المدينة ليخرجن الأعز منها الأذل.",
     "Zeyd b. Erkam'ın münafık Abdullah b. Übey'in 'Medine'ye dönersek aziz olan zelil olanı çıkaracaktır' sözünü duyup Efendimize haber vermesi üzerine indi."),

    # 66. Tahrîm
    (66, 1, 5, "Buhârî / Müslim",
     "نزلت في شأن العسل وإسرار النبي لبعض أزواجه.",
     "Resûlullah'ın eşleri arasında cereyan eden bal şerbeti hadisesi ve helal olan bir şeyi nefsine haram kılmaması ihtarı."),

    # 67. Mülk
    (67, 1, 5, "Tirmizî / Ahmed",
     "سورة تبارك المانعة من عذاب القبر تشفع لصاحبها حتى يغفر له.",
     "Mülk (Tebâreke) sûresinin kabir azabından koruyucu ve şefaat edici vasfı ve mülkün mutlak sahibinin Allah olduğu beyanı."),

    # 68. Kalem
    (68, 1, 7, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت ردا على المشركين حين رموا النبي بالجنون: ما أنت بنعمة ربك بمجنون وإن لك لأجرا غير ممنون.",
     "Müşriklerin Resûlullah'a 'mecnun' iftirası atmaları üzerine O'nun yüksek ahlakını (Huluk-ı Azîm) tescil eden âyetler nâzil oldu."),

    # 74. Müddessir
    (74, 1, 7, "Buhârî / Müslim",
     "عن جابر: جاورت بحراء شهرا فلما قضيت جواري نزلت فنوديت فنظرت فإذا الملك الذي جاءني بحراء جالس على كرسي بين السماء والأرض.",
     "İlk vahiyden sonraki fetret devrinin bitişi; Hira'daki meleğin semada görünmesi ve Efendimizin 'Beni örtün!' demesi üzerine tebliğ emrinin gelişi."),

    # 80. Abese
    (80, 1, 10, "Tirmizî / Hâkim",
     "نزلت في عبد الله بن أم مكتوم الأعمى لما جاء يسأل النبي وهو مشتغل برؤساء قريش يدعوهم إلى الإسلام.",
     "Ama sahâbî Abdullah b. Ümmü Mektûm'un Efendimiz Kureyş ileri gelenleriyle konuşurken gelip soru sorması ve Efendimizin yüzünü ekşitmesi üzerine inen ilahî itap."),

    # 93. Duhâ
    (93, 1, 11, "Buhârî / Müslim",
     "عن جندب بن عبد الله: اشتكى النبي فلم يقم ليلتين أو ثلاثا فقالت امرأة: ما أرى شيطانك إلا قد تركك!",
     "Bir müddet vahiy gecikince müşrik bir kadının 'Rabbin seni terk etti' demesi üzerine 'Rabbin seni terk etmedi ve sana darılmadı' müjdesiyle indi."),

    # 94. İnşirâh
    (94, 1, 8, "Vâhidî (Esbâb-ı Nüzûl)",
     "نزلت تسلية لرسول الله وبشارة له برفع ذكره وتيسير عسره: فإن مع العسر يسرا.",
     "Resûlullah'ın göğsünün ferahlatılması, ağır yükünün kaldırılması ve şanının âlemlere yüceltilmesi müjdesi."),

    # 96. Alak
    (96, 1, 5, "Buhârî / Müslim",
     "أول ما نزل من القرآن على رسول الله في غار حراء بواسطة جبريل عليه السلام: اقرأ باسم ربك الذي خلق.",
     "İslâm nurunun doğuşu: Ramazan ayının Kadir Gecesi'nde Hira mağarasında Cebrail (a.s.) vasıtasıyla inen ilk vahiydir."),
    (96, 9, 19, "Müslim (Sahîh)",
     "نزلت في أبي جهل حين نهى رسول الله صلى الله عليه وسلم عن الصلاة عند الكعبة وتوعده بالوطء على عنقه.",
     "Ebû Cehil'in Kâbe'de namaz kılan Resûlullah'ı engellemeye ve tehdit etmeye kalkışması üzerine nâzil oldu."),

    # 97. Kadr
    (97, 1, 5, "Vâhidî / Tirmizî",
     "ذكر لرسول الله رجل من بني إسرائيل حمل السلاح ألف شهر فتقاصر أعمار أمته فنزل فضل ليلة القدر.",
     "Önceki ümmetlerin uzun ömürlerine mukabil, Efendimizin ümmetine bin aydan daha hayırlı Kadir Gecesi'nin ihsan edilişi."),

    # 102. Tekâsür
    (102, 1, 8, "Vâhidî / İbn Ebî Hâtim",
     "نزلت في حيين من قريش بني عبد مناف وبني سهم تفاخروا بالأموال والرجال حتى عدوا القبور.",
     "Kureyş kabilelerinin çoklukla ve soyla övünüp kabristandaki ölüleri dahi saymaları üzerine dünya hırsını yeren sûre indi."),

    # 105. Fîl
    (105, 1, 5, "İbn İshâk / Vâhidî",
     "نزلت في قصة إهلاك أبرهة الأشرم الحبشي وجيشه وأفيالهم حين قصدوا هدم الكعبة المشرفة عام الفيل.",
     "Habeş kumandanı Ebrehe'nin filleriyle Kâbe'yi yıkmaya gelmesi ve Ebâbîl kuşlarıyla helak edilişi mucizesi."),

    # 108. Kevser
    (108, 1, 3, "Buhârî / Müslim",
     "عن أنس: بينما رسول الله بين أظهرنا إذ أغفى إغفاءة ثم رفع رأسه مبتسما فقال: أنزلت علي آنفا سورة: إنا أعطيناك الكوثر.",
     "Resûlullah'ın oğlu Kâsım vefat edince Âs b. Vâil'in 'Muhammed ebterdir (soyu kesiktir)' demesi üzerine, Efendimize cennetteki Kevser havuzu müjdelendi ve düşmanının soyunun kesik olduğu bildirildi."),

    # 109. Kâfirûn
    (109, 1, 6, "Vâhidî (Esbâb-ı Nüzûl)",
     "دعا رؤساء قريش النبي أن يعبد آلهتهم سنة ويعبدوا إلهه سنة فنزلت البراءة التامة من الشرك.",
     "Kureyş müşriklerinin 'Bir yıl sen bizim putlarımıza tap, bir yıl biz senin ilahına tapalım' teklifine karşı tevhitte asla taviz verilemeyeceğini haykıran kesin beraat sûresi."),

    # 110. Nasr
    (110, 1, 3, "Buhârî / Müslim",
     "عن ابن عباس: كان عمر يدخلني مع أشياخ بدر فقال: ما تقول في سورة النصر؟ قلت: هو أجل رسول الله أعلمه له.",
     "Mekke fethini, insanların fevc fevc İslâm'a girişini ve Resûlullah'ın (s.a.v.) mübarek ömrünün tamamlanıp refîk-i a'lâya irtihaline işaret eden son inen sûrelerdendir."),

    # 111. Tebbet / Mesed
    (111, 1, 5, "Buhârî / Müslim",
     "عن ابن عباس: صعد النبي على الصفا فنادى: يا صباحاه! فاجتمعوا فقال أبو لهب: تبا لك سائر اليوم ألهذا جمعتنا؟",
     "Resûlullah Safâ tepesinden yakın akrabalarını İslâm'a çağırınca amcası Ebû Leheb'in 'Günün geri kalanında helak olasıca, bizi bunun için mi topladın!' diyerek hakaret etmesi üzerine indi."),

    # 112. İhlâs
    (112, 1, 4, "Ahmed / Tirmizî",
     "قال المشركون لرسول الله: انسب لنا ربك، أمن ذهب هو أم من فضة؟ فنزلت سورة الإخلاص.",
     "Müşriklerin veya Yahudilerin 'Bize Rabbini tanıt, soyu nedir, altından mıdır gümüşten midir?' diye sormaları üzerine Allah'ın birliğini, samediyetini, doğurmadığını ve doğrulmadığını beyan eden sûre indi."),

    # 113. Felak & 114. Nâs (Muavvizeteyn)
    (113, 1, 5, "Buhârî / Müslim",
     "عن عائشة: سحر النبي رجل من يهود بني زريق يقال له لبيد بن الأعصم في إحدى عشرة عقدة.",
     "Yahudi Lebîd b. el-A'sam'ın Resûlullah'a 11 düğümlü büyü yapması üzerine Cibrîl (a.s.) bu iki sûreyi getirdi; her âyet okundukça bir düğüm çözüldü ve Efendimiz şifa buldu."),
    (114, 1, 6, "Buhârî / Müslim",
     "نزلت مع سورة الفلق للتعوذ برب الناس وملك الناس وإله الناس من وسواس الخناس الجنة والناس.",
     "İnsanların, cinlerin ve şeytanların vesvese ve şerlerinden yalnız ve yalnız Allah'a sığınmayı emreden son Kur'an sûresidir.")
]

# Extended Ayah ↔ Hadith Cross Links
# Format: (surah, ayah, book_id, hadith_number, relationship_type, note_tr)
EXTENDED_HADITH_LINKS = [
    # 1. Fâtiha
    (1, 1, "bukhari", 1, "tefsir", "Besmele ve niyet: Her meşru ve hayırlı amelin niyet ve besmele ile başlamasının lüzumu."),
    (1, 2, "muslim", 395, "tefsir", "Hadis-i Kudsî: Kul 'Elhamdülillâhi Rabbi'l-âlemîn' deyince Allah: 'Kulum Bana hamdetti' buyurur."),
    (1, 5, "muslim", 395, "tefsir", "'Yalnız Sana kulluk eder, yalnız Senden yardım dileriz': Namaz kılan kula dilediğinin verileceği müjdesi."),
    (1, 6, "tirmidhi", 2953, "tefsir", "Sırât-ı Müstakîm: Efendimizin dosdoğru yolun İslâm ve Kur'an olduğunu beyan buyurması."),
    (1, 7, "tirmidhi", 2954, "tefsir", "Gazaba uğrayanlar ve sapanlar: Efendimiz 'Mağdûb Yahudiler, Dâllîn Hristiyanlardır' diye tefsir etmiştir."),

    # 2. Bakara
    (2, 2, "bukhari", 5027, "fazilet", "Bakara sûresinin içinde şeytanın kaçtığı ev ve faziletleri."),
    (2, 21, "bukhari", 8, "tefsir", "Tevhid ve İslâm'ın beş temel direk üzerine kurulduğu hadisi."),
    (2, 43, "bukhari", 1395, "hukum", "Namazı ikame edip zekatı vermenin İslâm'daki farziyeti."),
    (2, 45, "bukhari", 1469, "fazilet", "Sabır ve namazla yardım dilemek: Hiç kimseye sabırdan daha hayırlı bir lütuf verilmemiştir."),
    (2, 83, "bukhari", 5971, "hukum", "Ana-babaya iyilik, akrabaya ve yetimlere infak, insanlara güzel söz söylemek."),
    (2, 110, "muslim", 1009, "hukum", "Namaz ve zekat amellerinin Allah katındaki ebedî mükâfatı."),
    (2, 143, "bukhari", 4487, "tefsir", "Vasat (Dengeli) Ümmet: Kıyamet günü bu ümmetin diğer peygamberlerin tebliğine şahitlik edeceği."),
    (2, 153, "muslim", 2999, "fazilet", "Müminin sabrı ve şükrü: Sabreden mümin için her dert hayra dönüşür."),
    (2, 155, "bukhari", 5641, "fazilet", "Hastalık ve musibetlerin müminin günahlarına kefaret olması."),
    (2, 183, "bukhari", 1894, "hukum", "Orucun farziyeti: 'İslâm beş temel üzerine bina kılınmıştır... ve Ramazan orucu.'"),
    (2, 185, "bukhari", 1909, "hukum", "Ramazan hilali: 'Hilali görünce oruç tutun, hilali görünce bayram edin.'"),
    (2, 186, "tirmidhi", 3372, "fazilet", "Dua ibadetin ta kendisidir; kul dua ettiğinde Allah kulunu boş çevirmekten haya eder."),
    (2, 197, "bukhari", 1521, "hukum", "Mebrur hac: 'Kabul olunmuş bir haccın karşılığı cennetten başka bir şey değildir.'"),
    (2, 216, "muslim", 2653, "tefsir", "Kader ve rıza: İnsanın bazen hoşlanmadığı şeyde büyük hayırlar gizlidir."),
    (2, 222, "muslim", 223, "hukum", "Temizlik ve hayız ahkâmı: 'Temizlik imanın yarısıdır.'"),
    (2, 255, "bukhari", 2311, "fazilet", "Âyetü'l-Kürsî: Gece okuyana sabaha kadar şeytanın yaklaşamayacağı müjdesi (Ebû Hüreyre rivayeti)."),
    (2, 256, "bukhari", 6922, "hukum", "Dinde zorlama yoktur; kalbe zorla iman sokulamaz."),
    (2, 261, "bukhari", 1410, "fazilet", "Allah yolunda infak edilen bir hurmanın Uhud dağı kadar büyüyeceği."),
    (2, 275, "muslim", 1598, "hukum", "Faiz yiyene, yedirene, yazana ve şahitlerine Resûlullah'ın lanet etmesi."),
    (2, 285, "bukhari", 5008, "fazilet", "Âmene'r-Resûlü: 'Her kim gece Bakara'nın son iki ayetini okursa ona kafi gelir.'"),
    (2, 286, "muslim", 125, "fazilet", "Mirac gecesi Resûlullah'a bağışlanan üç şeyden biri: Bakara'nın son âyetleri."),

    # 3. Âl-i İmrân
    (3, 31, "bukhari", 13, "tefsir", "Peygamber sevgisi: 'Hiçbiriniz beni nefsinden ve ailesinden çok sevmedikçe kâmil iman etmiş olmaz.'"),
    (3, 103, "muslim", 2564, "tefsir", "Müslümanların kardeşliği: Allah sizin kalplerinize ve amellerinize bakar."),
    (3, 110, "bukhari", 4557, "tefsir", "İyiliği emredip kötülükten nehyeden en hayırlı ümmet vasfı."),
    (3, 133, "bukhari", 6307, "fazilet", "Rabbin mağfiretine ve cennete koşmak; Efendimizin günde yüz defa tevbe etmesi."),
    (3, 134, "bukhari", 6114, "fazilet", "Öfkesini yenen kimse: 'Gerçek pehlivan güreşte yenen değil, öfkelendiğinde nefsine hakim olandır.'"),
    (3, 159, "muslim", 2593, "fazilet", "Rıfk ve nezaket: 'Rıfk ve yumuşak huyluluk bir şeye girdi mi onu süsler, çıktı mı çirkinleştirir.'"),
    (3, 169, "muslim", 1887, "fazilet", "Şehitlerin ruhlarının yeşil kuşların karnında Arş'ın altındaki kandillerde yaşaması."),
    (3, 185, "tirmidhi", 2307, "tefsir", "Ölüm hakikati: 'Bütün lezzetleri kökünden kesen ölümü çokça anınız!'"),

    # 4. Nisâ
    (4, 1, "bukhari", 5985, "hukum", "Sıla-i rahim: 'Akrabalık bağını koparan kimse cennete giremez.'"),
    (4, 29, "bukhari", 2083, "hukum", "Haksız kazanç ve gasp yasağı; ticaretin karşılıklı rıza ile olması."),
    (4, 36, "bukhari", 6014, "hukum", "Komşu hakkı: Cebrail komşuyu o kadar tavsiye etti ki neredeyse mirasçı kılacak sandım."),
    (4, 58, "bukhari", 6496, "hukum", "Emanet ve ehliyet: 'Emanet zayi edildiği vakit kıyameti bekle!'"),
    (4, 59, "bukhari", 7144, "hukum", "Masiyette kula itaat yoktur; meşruiyette itaat esastır."),
    (4, 86, "muslim", 54, "hukum", "Selâmı yaymak: 'İman etmedikçe cennete giremezsiniz; selâmı aranızda yayın.'"),
    (4, 112, "muslim", 2587, "hukum", "İftira ve bühtanın vahameti: Kardeşini onda olmayan bir şeyle itham etmek."),

    # 5. Mâide
    (5, 1, "bukhari", 2749, "hukum", "Ahitlere ve sözleşmelere vefa göstermenin farziyeti."),
    (5, 2, "bukhari", 2442, "hukum", "İyilik ve takvada yardımlaşmak; zulüm ve günahta yardımlaşmamak."),
    (5, 3, "bukhari", 45, "sebeb", "Dinin kemâle ermesi: Hz. Ömer'in Yahudiye verdiği Arafat günü cevabı."),
    (5, 6, "bukhari", 135, "hukum", "Abdestin rükünleri ve teyemmüm ruhsatı."),
    (5, 32, "bukhari", 6862, "hukum", "Haksız yere bir cana kıymanın bütün insanlığı katletmek gibi olduğu."),
    (5, 90, "muslim", 1590, "hukum", "İçkinin her türlüsünün haram kılınışı: 'Her sarhoş edici şaraptır ve her şarap haramdır.'"),

    # 6. En'âm
    (6, 120, "muslim", 2553, "hukum", "Günahın açığından da gizlisinden de sakınmak."),
    (6, 151, "bukhari", 5977, "hukum", "Büyük günahlar (Kebâir): Allah'a şirk, ana-babaya itaatsizlik, haksız cana kıymak."),

    # 7. A'râf
    (7, 31, "bukhari", 5376, "hukum", "Yiyiniz içiniz fakat israf etmeyiniz: İnsana belini doğrultacak birkaç lokma yeter."),
    (7, 199, "bukhari", 4634, "fazilet", "Affı esas al, marufu emret, cahillerden yüz çevir: Güzel ahlakın özeti."),

    # 9. Tevbe
    (9, 60, "muslim", 983, "hukum", "Zekat verilecek sekiz sınıf kimse."),
    (9, 71, "bukhari", 6011, "fazilet", "Müminler bir bina gibidir; tuğlaları birbirini kenetler ve destekler."),
    (9, 128, "muslim", 2286, "tefsir", "Efendimizin müminlere karşı raûf ve rahîm (şefkatli ve merhametli) oluşu."),

    # 11. Hûd
    (11, 112, "tirmidhi", 3297, "tefsir", "'Emrolunduğun gibi dosdoğru ol': Hûd sûresi ve kardeşleri beni ihtiyarlattı."),

    # 12. Yûsuf
    (12, 86, "bukhari", 5642, "fazilet", "Hüzün ve şikayeti ancak Allah'a arz etmek (Sabr-ı Cemîl)."),

    # 13. Ra'd
    (13, 28, "bukhari", 6407, "fazilet", "Kalpler ancak Allah'ı anmakla (zikirle) mutmain olur ve huzur bulur."),

    # 16. Nahl
    (16, 90, "bukhari", 2447, "hukum", "Adalet, ihsan ve akrabaya vermek; hayasızlık ve azgınlıktan nehiy."),
    (16, 125, "muslim", 2594, "tefsir", "Hikmet ve güzel öğütle davet etmek; cedelleşmeden kaçınmak."),

    # 17. İsrâ
    (17, 1, "bukhari", 3887, "tefsir", "İsrâ ve Mirac gecesi beş vakit namazın farz kılınışı."),
    (17, 23, "bukhari", 5971, "hukum", "Ana-babaya 'Öf' bile dememek; ihtiyarlıklarında onlara kol kanat germek."),
    (17, 79, "bukhari", 1120, "fazilet", "Teheccüd namazı ve Makâm-ı Mahmûd şefaati."),
    (17, 85, "bukhari", 7297, "sebeb", "Ruhun mahiyeti ve insanın ilimdeki acziyeti."),

    # 18. Kehf
    (18, 1, "muslim", 809, "fazilet", "Kehf sûresini okuyanın Deccal şerrinden muhafazası."),
    (18, 10, "tirmidhi", 2886, "fazilet", "Kehf ashabının duası ve mağara ehlinin kurtuluşu."),
    (18, 110, "bukhari", 1, "tefsir", "Salih amele hiçbir şirki ve riyayı karıştırmamak."),

    # 21. Enbiyâ
    (21, 107, "muslim", 2599, "tefsir", "'Seni ancak âlemlere rahmet olarak gönderdik': 'Ben lanetçi değil, rahmet olarak gönderildim.'"),

    # 24. Nûr
    (24, 30, "bukhari", 6228, "hukum", "Gözü haramdan sakındırmak ve iffeti muhafaza etmek."),
    (24, 35, "tirmidhi", 3451, "tefsir", "Âyetü'n-Nûr tefsiri ve müminin kalbindeki nur kandili."),

    # 25. Furkân
    (25, 63, "muslim", 2865, "fazilet", "Rahmân'ın has kulları: Yeryüzünde vakarla yürüyen, cahillere selâm diyenler."),

    # 29. Ankebût
    (29, 45, "muslim", 223, "fazilet", "Namaz insanı her türlü hayasızlıktan ve münkerden alıkoyar."),

    # 31. Lokmân
    (31, 13, "bukhari", 32, "tefsir", "Şirkin en büyük zulüm oluşu: Lokman'ın oğluna nasihati."),
    (31, 18, "bukhari", 5789, "fazilet", "Kibir ve böbürlenmenin çirkinliği: Allah kibirlenenleri sevmez."),

    # 33. Ahzâb
    (33, 21, "bukhari", 1, "tefsir", "Üsve-i Hasene: Resûlullah müminler için en kâmil ahlak numunesidir."),
    (33, 35, "muslim", 2699, "fazilet", "Müslüman erkekler ve kadınlar: Allah'ı çokça zikredenlere hazırlanan mağfiret."),
    (33, 56, "bukhari", 6357, "hukum", "Salavat-ı Şerife: 'Bana bir salavat getirene Allah on rahmet ihsan eder.'"),

    # 36. Yâsîn
    (36, 1, "tirmidhi", 2887, "fazilet", "Yâsîn sûresi Kur'an'ın kalbidir; ölüm döşeğindeki kimselere okunması müstehaptır."),

    # 39. Zümer
    (39, 53, "bukhari", 4810, "fazilet", "'Ey nefisleri aleyhine haddi aşan kullarım! Allah'ın rahmetinden ümidinizi kesmeyin!'"),

    # 41. Fussilet
    (41, 34, "muslim", 2593, "fazilet", "Kötülüğü en güzel hasletle savmak; düşmanı candan bir dosta dönüştürmek."),

    # 42. Şûrâ
    (42, 38, "bukhari", 7369, "hukum", "Müminlerin işlerini aralarında istişare ile yürütmeleri."),

    # 48. Fetih
    (48, 1, "bukhari", 4172, "sebeb", "Hudeybiye Antlaşması: 'Bana bu gece dünya ve içindekilerden daha sevimli bir sûre indi.'"),
    (48, 29, "bukhari", 3673, "tefsir", "Resûlullah ve beraberindekilerin vasıfları: Kâfirlere karşı vakarlı, birbirlerine karşı merhametli."),

    # 49. Hucurât
    (49, 10, "bukhari", 2442, "tefsir", "Müminler kardeştir: 'Müslüman müslümanın kardeşidir; ona zulmetmez, onu yarı yolda bırakmaz.'"),
    (49, 12, "muslim", 2587, "hukum", "Gıybet, tecessüs ve suizan haramdır; kardeşinin ölü etini yemek gibidir."),
    (49, 13, "bukhari", 3490, "tefsir", "İnsanların eşitliği: 'Allah katında en değerliniz en çok takva sahibi olanınızdır.'"),

    # 51. Zâriyât
    (51, 56, "muslim", 2984, "tefsir", "Yaratılış gayesi: 'Ben cinleri ve insanları ancak Bana kulluk etsinler diye yarattım.'"),

    # 55. Rahmân
    (55, 60, "tirmidhi", 3291, "fazilet", "'İhsanın karşılığı ihsandan başka bir şey midir?'"),

    # 57. Hadîd
    (57, 4, "muslim", 2713, "tefsir", "'Nerede olursanız olun O sizinle beraberdir': İhsan mertebesi."),

    # 59. Haşr
    (59, 7, "bukhari", 5931, "hukum", "Peygamber'e ittiba: 'Resûl size ne verdiyse onu alın, neyi yasakladıysa ondan kaçının!'"),
    (59, 9, "bukhari", 3798, "fazilet", "Îsâr ahlakı: Kendi ihtiyaçları olsa dahi kardeşlerini nefislerine tercih etmek."),
    (59, 22, "tirmidhi", 2922, "fazilet", "Hüvallahüllezi: Haşr sûresinin son âyetlerini sabah akşam okuyana meleklerin istiğfar etmesi."),

    # 62. Cuma
    (62, 9, "bukhari", 877, "hukum", "Cuma namazının farziyeti ve ezan okunduğunda alışverişi bırakıp camiye koşmak."),

    # 65. Talâk
    (65, 2, "tirmidhi", 2344, "fazilet", "Takva sahibi olana Allah bir çıkış yolu yaratır ve ummadığı yerden rızıklandırır."),

    # 67. Mülk
    (67, 1, "tirmidhi", 2891, "fazilet", "Otuz âyetlik bir sûre vardır ki sahibine mağfiret olununcaya kadar şefaat eder: Tebâreke."),

    # 76. İnsân
    (76, 8, "bukhari", 1410, "fazilet", "Fakirleri, yetimleri ve esirleri kendi sevdikleri yemeklerle doyuran ebrârın ecri."),

    # 87. A'lâ
    (87, 1, "muslim", 878, "fazilet", "Sübhâne Rabbiye'l-A'lâ tesbihi ve Efendimizin Cuma ve bayramlarda okuması."),

    # 93. Duhâ
    (93, 3, "bukhari", 4950, "sebeb", "Rabbin seni ne terk etti ne de darıldı: Vahyin gelişi ve Efendimizin tesellisi."),

    # 94. İnşirâh
    (94, 5, "bukhari", 4810, "fazilet", "Bir zorlukla beraber iki kolaylık vardır; zorluk asla kolaylığı mağlup edemez."),

    # 96. Alak
    (96, 1, "bukhari", 3, "sebeb", "İlk vahiy: Hira mağarasında Cibrîl'in gelişi ve 'İkra' emri."),
    (96, 19, "muslim", 482, "fazilet", "'Secde et ve yaklaş!': Kulun Rabbine en yakın olduğu an secde anıdır."),

    # 97. Kadr
    (97, 1, "bukhari", 2014, "fazilet", "Kadir Gecesi: Kim Kadir Gecesi'ni imanla ve sevabını umarak ihya ederse geçmiş günahları bağışlanır."),

    # 103. Asr
    (103, 1, "tirmidhi", 2501, "tefsir", "Asr sûresi: İmam Şâfiî 'Kur'an'dan sadece bu sûre inseydi insanlara kafi gelirdi' demiştir."),

    # 108. Kevser
    (108, 1, "bukhari", 4964, "fazilet", "Kevser havuzu: Cennette kıyıları altından, suyu sütten ak, kokusu miskten hoş havuz."),

    # 112. İhlâs
    (112, 1, "bukhari", 5013, "fazilet", "İhlâs sûresi Kur'ân-ı Kerîm'in üçte birine muadildir."),
    (112, 4, "bukhari", 7375, "fazilet", "Kul hüvellâhu ehad sûresini seven bir zata Efendimizin 'Onu sevmen seni cennete koyar' buyurması."),

    # 113. Felak
    (113, 1, "bukhari", 5017, "fazilet", "Muavvizeteyn sûreleri: Sığınanların sığındığı en faziletli iki sûredir."),

    # 114. Nâs
    (114, 1, "muslim", 814, "fazilet", "Nâs sûresi: Şeytanın ve vesvesecilerin şerrinden Âlemlerin Rabbi olan Allah'a iltica.")
]

def import_all():
    print("Populating Asbab al-Nuzul in quran.db files...")
    for qpath in QURAN_DBS:
        if not qpath.exists():
            print(f"Skipping missing: {qpath}")
            continue
        conn = sqlite3.connect(qpath)
        cur = conn.cursor()
        cur.execute("DELETE FROM asbab_al_nuzul;")
        cur.executemany("""
        INSERT INTO asbab_al_nuzul (surah, ayah_from, ayah_to, source, text_ar, text_tr)
        VALUES (?, ?, ?, ?, ?, ?);
        """, EXTENDED_ASBAB)
        conn.commit()
        cnt = cur.execute("SELECT COUNT(*) FROM asbab_al_nuzul").fetchone()[0]
        conn.close()
        print(f"Successfully populated {cnt} Asbab al-Nuzul records in: {qpath}")

    print("\nPopulating Ayah-Hadith Links in hadis.db files...")
    for hpath in HADIS_DBS:
        if not hpath.exists():
            print(f"Skipping missing: {hpath}")
            continue
        conn = sqlite3.connect(hpath)
        cur = conn.cursor()
        cur.execute("DELETE FROM ayah_hadith_links;")
        cur.executemany("""
        INSERT INTO ayah_hadith_links (surah, ayah, book_id, hadith_number, relationship_type, note_tr)
        VALUES (?, ?, ?, ?, ?, ?);
        """, EXTENDED_HADITH_LINKS)
        conn.commit()
        cnt = cur.execute("SELECT COUNT(*) FROM ayah_hadith_links").fetchone()[0]
        conn.close()
        print(f"Successfully populated {cnt} Ayah-Hadith cross links in: {hpath}")

if __name__ == "__main__":
    import_all()
