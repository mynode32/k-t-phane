"""Import classical Asbab al-Nuzul (occasions of revelation) and thematic Quran topics."""
from __future__ import annotations
import os, sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB_DIRS = [
    ROOT / "data" / "library",
    Path(os.path.expandvars(r"%APPDATA%\kutuphanem\data\library"))
]

ASBAB_DATA = [
    (
        1, 1, 7, "Vâhidî (Esbâb-ı Nüzûl)",
        "روى البيهقي عن علي بن أبي طالب رضي الله عنه: نزلت فاتحة الكتاب بمكة من كنز تحت العرش.",
        "Ali b. Ebî Tâlib (r.a.) ve İbn Abbâs'tan rivayetle: Resûlullah (s.a.v.) Mekke'de iken sahrada dolaşırken 'Yâ Muhammed!' diye seslenilirdi. Cibrîl-i Emîn (a.s.) gelerek 'De ki: Elhamdülillâhi Rabbi'l-âlemîn...' diyerek Fâtiha sûresini indirdi. Fatiha, namazın ikamesi için Mekke-i Mükerreme'de ilk inen tam sûrelerdendir."
    ),
    (
        2, 1, 5, "Vâhidî (Esbâb-ı Nüzûl)",
        "روي عن ابن عباس: نزلت هذه الآيات في مؤمني أهل الكتاب ومؤمني العرب.",
        "İbn Abbâs'tan rivayetle: Bakara sûresinin başındaki bu beş ayet, hem önceki peygamberlere ve kitaplara inanıp İslâm'ı tasdik eden ehl-i kitap müminleri (Abdullah b. Selâm ve arkadaşları), hem de gayba ve ahirete kesin iman eden sahâbe-i kirâm hakkında inmiştir."
    ),
    (
        2, 6, 7, "Süyûtî (Lübâbü'n-Nukûl)",
        "نزلت في كفار قريش وقيل في قريظة والنضير من يهود المدينة.",
        "İbn Abbâs ve Mücâhid'den rivayetle: 'Şüphesiz inkar edenleri uyarsan da uyarmasan da birdir...' ayeti, hakikati bildikleri halde inat ve kibirle küfürde direnen Kureyş müşriklerinin elebaşları (Ebû Cehil, Ebû Leheb) ile Medine'deki Nadiroğulları ve Kurayza kabilelerinin inatçı liderleri hakkında inmiştir."
    ),
    (
        2, 8, 16, "Vâhidî (Esbâb-ı Nüzûl)",
        "نزلت في المنافقين كعبد الله بن أبي بن سلول ومعتب بن قشير.",
        "İbn Abbâs ve Katâde'den rivayetle: Medine'ye hicretten sonra, Müslümanların güçlendiğini görünce dilleriyle 'İman ettik' deyip içten içe inkâr eden Abdullah b. Übey b. Selûl, Ced b. Kays ve Muattib b. Kuşeyr gibi münafıklar hakkında nâzil olmuştur."
    ),
    (
        2, 142, 144, "Vâhidî (Esbâb-ı Nüzûl)",
        "عن البراء بن عازب: صلينا مع النبي صلى الله عليه وسلم نحو بيت المقدس ستة عشر شهرا، ثم صرفنا نحو الكعبة.",
        "Berâ b. Âzib'den (r.a.) rivayetle: Resûlullah (s.a.v.) Medine'ye hicret ettiğinde 16 veya 17 ay boyunca Beytü'l-Makdis'e (Kudüs) doğru namaz kıldı. Halbuki kıblenin Kâbe olmasını arzuluyordu. Müşrikler ve Yahudiler 'Muhammed dinimize muhalefet ediyor ama kıblemize uyuyor' diye dedikodu yapınca Efendimiz yüzünü semaya çevirip vahiy bekledi. Bunun üzerine 'Yüzünü Mescid-i Harâm tarafına çevir!' emri indi ve Mescid-i Kıbleteyn'de ikindi namazı esnasında kıble Kâbe'ye döndürüldü."
    ),
    (
        2, 183, 185, "Süyûtî (Lübâbü'n-Nukûl)",
        "نزلت فريضة صيام رمضان في شعبان من السنة الثانية للهجرة.",
        "Muâz b. Cebel'den rivayetle: Resûlullah Medine'ye geldiğinde her aydan üç gün (Eyyâm-ı Bîz) ve Âşûrâ günü oruç tutuyordu. Hicretin ikinci yılı Şaban ayında Ramazan orucunun farz kılındığını beyan eden bu ayetler nâzil oldu; önceki oruçlar nafileye dönüştürüldü."
    ),
    (
        2, 186, 186, "Vâhidî (Esbâb-ı Nüzûl)",
        "جاء أعرابي إلى النبي فقال: أقريب ربنا فنناجيه، أم بعيد فنناديه؟",
        "Hasan-ı Basrî'den rivayetle: Bir bedevi Resûlullah'a (s.a.v.) gelerek: 'Yâ Resûlallah! Rabbimiz bize yakın mıdır, O'na fısıltıyla mı yalvaralım; yoksa uzak mıdır, yüksek sesle mi nida edelim?' diye sordu. Bunun üzerine Allah Teâlâ: 'Kullarım sana Beni sorduklarında bilsinler ki Ben şüphesiz onlara çok yakınım; Bana dua edenin duasına icabet ederim' ayetini indirdi."
    ),
    (
        2, 219, 219, "Vâhidî (Esbâb-ı Nüzûl)",
        "سأل عمر ومعاذ رسول الله عن الخمر والميسر فقالا: أفتنا في الخمر والميسر فإنهما مذهبة للعقل.",
        "Hz. Ömer (r.a.) ve Muâz b. Cebel (r.a.): 'Yâ Resûlallah! Şarap ve kumar hakkında bize kesin bir fetva ver, çünkü onlar aklı gideriyor ve malı tüketiyor' dediler. Bunun üzerine içkinin haram kılınmasının ilk merhalesi olan 'Sana içki ve kumarı sorarlar. De ki: Onlarda büyük günah ve insanlara bazı faydalar vardır; fakat günahları faydalarından çok daha büyüktür' ayeti indi."
    ),
    (
        2, 255, 255, "Süyûtî (Lübâbü'n-Nukûl)",
        "عن أبي بن كعب: قال النبي: يا أبا المنذر، أتدري أي آية من كتاب الله معك أعظم؟",
        "Übey b. Ka'b'dan (r.a.) rivayetle: Resûlullah (s.a.v.) ona 'Ey Ebu'l-Münzir! Allah'ın Kitabı'ndan ezberinde olan hangi ayetin en yüce olduğunu bilir misin?' diye sordu. 'Allâhu lâ ilâhe illâ hüve'l-Hayyu'l-Kayyûm' deyince Efendimiz göğsüne vurup: 'İlim sana afiyet olsun ey Ebu'l-Münzir!' buyurdu. Âyetü'l-Kürsî, Allah'ın mutlak tevhidini, hayy ve kayyum oluşunu, kürsîsinin semaları ve yeri kuşattığını en azametli lafızlarla beyan eden en faziletli ayettir."
    ),
    (
        3, 103, 103, "Vâhidî (Esbâb-ı Nüzûl)",
        "نزلت في الأوس والخزرج بعد أن حاول شاس بن قيس إشعال فتنة يوم بعاث بينهم.",
        "İbn Abbâs'tan rivayetle: Medine'de Yahudi Şâs b. Kays, Evs ve Hazrec kabilelerinin kardeşçe kaynaşmasını kıskanarak aralarına Buâs Harbi'ni hatırlatan şiirler okutan bir genç gönderdi. İki kabile galeyana gelip silaha sarıldı. Resûlullah (s.a.v.) hemen yetişip: 'Ben aranızdayken yine mi cahiliye davası güdüyorsunuz?' buyurdu. Sahabe ağlayarak sarıldı. Bunun üzerine 'Hep birlikte Allah'ın ipine (Kur'ân'a) sımsıkı sarılın, fırkalara bölünüp parçalanmayın' ayeti indi."
    ),
    (
        3, 121, 128, "Süyûtî (Lübâbü'n-Nukûl)",
        "نزلت في غزوة أحد وما أصاب المسلمين من البلاء والتمحيص.",
        "İbn Abbâs ve Zührî'den rivayetle: Hicretin 3. yılında vuku bulan Uhud Gazvesi, okçuların Ayneyn tepesini terk etmesi ve yaşanan musibet üzerine; müminleri teselli etmek, zaferin sayı ile değil takva ile olduğunu hatırlatmak için bu ayetler nâzil oldu."
    ),
    (
        4, 2, 3, "Vâhidî (Esbâb-ı Nüzûl)",
        "عن عائشة: نزلت في الرجل يكون عنده اليتيمة وهو وليها فيعجبه مالها وجمالها.",
        "Hz. Âişe'den (r.anhâ) rivayetle: Bir adamın yanında yetim bir kız bulunurdu; malına ve güzelliğine göz diker fakat mehirden eksik vererek onunla evlenmek isterdi. Allah Teâlâ bu haksızlığı yasaklayarak: 'Yetimler hakkında adil olamayacağınızdan korkarsanız, size helal olan diğer kadınlardan ikişer, üçer, dörder nikahlayın; fakat adalet gösteremeyecekseniz tek bir kadınla yetinin' buyurdu."
    ),
    (
        4, 92, 93, "Vâhidî (Esbâb-ı Nüzûl)",
        "نزلت في عياش بن أبي ربيعة حين قتل الحارث بن يزيد خطأ ظانا أنه لا يزال مشركا.",
        "İkrime'den rivayetle: Ayyâş b. Ebî Rebîa, Mekke'de kendisine işkence eden Hâris b. Yezîd'i Medine yakınlarında karşılaştığında Müslüman olduğunu bilmeyerek hataen öldürdü. Çok üzülüp Resûlullah'a geldi. Bunun üzerine kasten ve hataen öldürmenin hükümlerini, diyet ve keffaret ahkâmını bildiren bu ayet indi."
    ),
    (
        5, 3, 3, "Süyûtî (Lübâbü'n-Nukûl)",
        "نزلت يوم عرفة في حجة الوداع يوم الجمعة.",
        "Târık b. Şihâb'dan rivayetle: Yahudilerden bir adam Hz. Ömer'e (r.a.) gelip: 'Ey Müminlerin Emîri! Kitabınızda okuduğunuz bir ayet var ki, şayet biz Yahudilere inseydi o günü bayram ilan ederdik' dedi. Hz. Ömer 'Hangi ayet?' diye sorunca: 'Bugün sizin dininizi kemale erdirdim, üzerinizdeki nimetimi tamamladım ve size din olarak İslâm'ı seçip razı oldum' ayetini okudu. Hz. Ömer: 'Biz o ayetin indiği günü ve yeri çok iyi biliyoruz; o gün Cuma idi ve Resûlullah Arafat'ta Veda Haccı vakfesinde bulunuyordu' buyurdu."
    ),
    (
        9, 107, 108, "Vâhidî (Esbâb-ı Nüzûl)",
        "نزلت في مسجد الضرار الذي بناه المنافقون بإيعاز من أبي عامر الراهب.",
        "İbn Abbâs'tan rivayetle: Münafıklar Medine'de Müslümanların birliğini bozmak ve Şam'daki Ebû Âmir er-Râhib'e sığınak hazırlamak için Mescid-i Dırâr'ı inşa ettiler. Resûlullah'ı da orada namaz kılmaya davet ettiler. Tebük dönüşü Cenâb-ı Hak: 'Orada asla namaza durma! İlk günden takva üzerine kurulan mescid (Kuba Mescidi / Mescid-i Nebevî) namaz kılmana çok daha layıktır' buyurdu."
    ),
    (
        24, 11, 20, "Vâhidî (Esbâb-ı Nüzûl)",
        "نزلت في براءة عائشة رضي الله عنها في حادثة الإفك المشهورة.",
        "Hz. Âişe'den (r.anhâ) müttefekun aleyh hadisle rivayetle: Benî Mustalık Gazvesi dönüşünde iftiracı münafıkların Abdullah b. Übey öncülüğünde çıkardıkları meşhur İfk (iftira) hadisesi üzerine indi. Cenâb-ı Hak, müminlerin annesi Hz. Âişe'nin mutlak masumiyet ve iffetini yedi kat semadan inen bu ayetlerle tescil etti ve iftiracıları lânetledi."
    ),
    (
        49, 11, 13, "Vâhidî (Esbâb-ı Nüzûl)",
        "نزلت في وفد بني تميم وقيل في صعود بلال على ظهر الكعبة يوم الفتح.",
        "İbn Ebî Müleyke'den rivayetle: Mekke'nin fethinde Resûlullah (s.a.v.) Hz. Bilâl-i Habeşî'ye Kâbe'nin damına çıkıp ezan okumasını emretti. Bazı Kureyşliler kabile taassubuyla 'Bu siyah köleden başka ezan okuyacak kimse bulamadılar mı?' dediler. Bunun üzerine: 'Ey insanlar! Şüphesiz Biz sizi bir erkek ve bir dişiden yarattık; tanışasınız diye sizi milletlere ve kabilelere ayırdık. Şüphesiz Allah katında en üstün olanınız, en çok takva sahibi olanınızdır' ayeti indi."
    ),
    (
        93, 1, 3, "Süyûtî (Lübâbü'n-Nukûl)",
        "احتبس الوحي عن النبي أياما فقال المشركون: قد ودعه ربه وقلاه.",
        "Cündüb b. Süfyân'dan (r.a.) rivayetle: Bir ara vahiy birkaç gün kesildi. Müşrikler alay ederek 'Muhammed'in Rabbi onu terk etti ve ona darıldı' dediler. Bunun üzerine Resûlullah çok mahzun oldu. Yüce Allah Duha sûresini indirerek: 'Kuşluk vaktine ve sükuna erdiği vakit geceye andolsun ki, Rabbin seni terk etmedi ve sana darılmadı!' buyurdu."
    ),
    (
        108, 1, 3, "Vâhidî (Esbâb-ı Nüzûl)",
        "نزلت في العاص بن وائل السهمي حين قال عن النبي: إنه أبتر لا عقب له.",
        "İbn Abbâs'tan rivayetle: Resûlullah'ın oğlu Kâsım veya Abdullah vefat ettiğinde, müşriklerin ileri geleni Âs b. Vâil es-Sehmî 'Muhammed ebterdir (soyu kesiktir), ölünce adı sanı unutulur' dedi. Yüce Allah Kevser sûresini indirerek: 'Şüphesiz Biz sana Kevser'i verdik... Asıl soyu kesik olan, sana buğzedip düşmanlık edenin ta kendisidir!' buyurdu."
    ),
    (
        112, 1, 4, "Vâhidî (Esbâb-ı Nüzûl)",
        "سأل المشركون رسول الله: انسب لنا ربك، أمن ذهب هو أم من فضة؟",
        "Übey b. Ka'b'dan (r.a.) rivayetle: Müşrikler Resûlullah'a gelerek: 'Yâ Muhammed! Bize Rabbini nitele; O altından mıdır, gümüşten midir, soyu kime dayanır?' dediler. Bunun üzerine Yüce Allah İhlâs sûresini indirdi: 'De ki: O Allah tektir. Allah Samed'dir. O doğurmamış ve doğmamıştır. Hiçbir şey O'nun dengi olmamıştır.'"
    )
]

TOPICS_DATA = [
    ("iman_tevhid", "İman, Tevhid ve Esmâ-i Hüsnâ", "الإيمان والتوحيد", "Allah'ın varlığı, birliği, sıfatları ve yüce isimleri", "🕌", 1),
    ("namaz_ibadet", "Namaz, Ezan ve Huşû", "الصلاة والأذان", "Günün beş vakti farz namazlar, ezan ve nafileler", "🕋", 2),
    ("oruc_ramazan", "Oruç, Ramazan ve Takva", "الصيام وشهر رمضان", "Ramazan ayı, orucun farz oluşu ve hikmetleri", "🌙", 3),
    ("zekat_infak", "Zekât, İnfak ve Sadaka", "الزكاة والإنفاق", "Mali ibadetler, fakirlerin hakkı ve cömertlik", "💎", 4),
    ("hac_kabe", "Hac, Umre ve Kâbe-i Muazzama", "الحج والعمرة", "Kâbe ziyareti, Arafat vakfesi ve hac menâsiki", "⛺", 5),
    ("dua_zikir", "Dua, Zikir ve İstiğfar", "الدعاء والذكر", "Yakarış, Allah'ı anma ve bağışlanma dileği", "🤲", 6),
    ("peygamberler", "Peygamberler ve İlahi Kıssalar", "قصص الأنبياء", "Hz. Âdem'den Hatemü'l-Enbiya'ya peygamberlerin ibretli kıssaları", "📜", 7),
    ("ahiret_cennet", "Ahiret, Kıyamet, Cennet ve Cehennem", "الدار الآخرة والجنة والنار", "Ölüm sonrası diriliş, hesap günü ve ebedi yurt", "⚖️", 8),
    ("guzel_ahlak", "Güzel Ahlak, Hilm ve Tevazu", "مكارم الأخلاق والفضائل", "Doğruluk, sabır, alçakgönüllülük ve haya", "🌸", 9),
    ("adalet_emanet", "Adalet, Hak ve Emanet", "العدل والأمانة", "İnsanlar arasında adaletle hükmetme ve emaneti gözetme", "⚖️", 10),
    ("aile_nikah", "Aile, Evlilik ve Çocuk Terbiyesi", "الأسرة والنكاح", "Huzurlu yuva, eşlerin hakları ve neslin muhafazası", "🏡", 11),
    ("ana_baba_hakki", "Ana-Baba ve Sıla-i Rahim", "بر الوالدين والأرحام", "Anne babaya hürmet, itaatin sınırları ve akraba ziyareti", "❤️", 12),
    ("ticaret_helal", "Ticaret, Helal Kazanç ve Faiz Yasağı", "التجارة والربا والكسب", "Alışveriş ahlakı, faizin haramlığı ve borç hukuku", "💼", 13),
    ("ilim_tefekkur", "İlim, Hikmet ve Kâinat Delilleri", "العلم والتفكر في الخلق", "Düşünme, tefekkür, göklerin ve yerin yaratılışı", "🔭", 14),
    ("tevbe_rahmet", "Tevbe, Mağfiret ve İlahi Rahmet", "التوبة وسعة رحمة الله", "Günahtan dönüş, ümitsizliğin reddi ve bağışlanma kapısı", "🌧️", 15),
    ("sabir_sukür", "Sabır, Şükür ve Tevekkül", "الصبر والشكر والتوكل", "Musibetlere sabır, nimetlere şükür ve Allah'a dayanma", "🛡️", 16),
    ("kardeslik_birlik", "İslam Kardeşliği ve Birlik", "أخوة الإيمان والوحدة", "Müminlerin kardeşliği, fırkalaşma yasağı ve dayanışma", "🤝", 17),
    ("helal_haram_gida", "Helal ve Haram Lokma", "الأطعمة الحلال والحرام", "Temiz ve tayyib rızıklar, haram kılınan et ve içecekler", "🍏", 18),
    ("cihad_savunma", "Cihad, Barış ve Meşru Müdafaa", "الجهاد والدفاع والسلم", "Zulme karşı duruş, barışa meyil ve nefisle mücadele", "⚔️", 19),
    ("yetim_yoksul", "Yetimler ve Yoksulların Korunması", "رعاية اليتامى والمساكين", "Kimsesizlerin hakkı, yetim malına yaklaşmama emri", "🕊️", 20),
    ("munafiklik_fitne", "Fitne, Münafıklık ve Şeytandan Korunma", "النفاق والفتنة وكيد الشيطان", "İki yüzlülük alametleri ve şeytanın desiseleri", "⚠️", 21),
    ("ahde_vefa", "Ahde Vefa, Yemin ve Sözünde Durma", "الوفاء بالعهود والمواثيق", "Verilen sözlerin sorumluluğu ve dürüstlük", "📜", 22),
    ("dil_muhafazasi", "Dilin Korunması ve Gıybet Yasağı", "حفظ اللسان والنهي عن الغيبة", "Yalan, gıybet, koğuculuk ve suizandan kaçınma", "🤫", 23),
    ("olum_ecel", "Ölüm, Ecel ve Kabir Âlemi", "الموت والأجل", "Her canlının ölümü tadacağı hakikati ve hazırlık", "⏳", 24),
]

TOPIC_LINKS = [
    # iman_tevhid
    ("iman_tevhid", 1, 1, 7, "Fâtiha sûresi: Âlemlerin Rabbi, Rahmân ve Rahîm olan Allah'a hamd ve hidayet duası."),
    ("iman_tevhid", 2, 255, 255, "Âyetü'l-Kürsî: Allah'ın mutlak hâkimiyeti, diriliği ve kürsîsinin azameti."),
    ("iman_tevhid", 112, 1, 4, "İhlâs sûresi: Allah'ın birliği, dengi ve benzeri olmaması, Samed oluşu."),
    ("iman_tevhid", 59, 22, 24, "Haşr sûresi son ayetleri: Allah'ın en güzel isimleri (Esmâ-i Hüsnâ)."),
    ("iman_tevhid", 2, 163, 164, "İlâhınız bir tek ilâhtır; göklerin ve yerin yaratılışındaki tevhid delilleri."),
    # namaz_ibadet
    ("namaz_ibadet", 2, 43, 45, "Namazı dosdoğru kılın, zekâtı verin, rükû edenlerle rükû edin."),
    ("namaz_ibadet", 2, 238, 239, "Namazlara ve orta namaza (ikindiye) devam edin; Allah için divana durun."),
    ("namaz_ibadet", 29, 45, 45, "Kitaptan sana vahyolunanı oku ve namaz kıl; muhakkak ki namaz hayasızlıktan ve kötülükten alıkoyar."),
    ("namaz_ibadet", 20, 14, 14, "Şüphesiz Ben Allah'ım, Benden başka ilâh yoktur; Bana kulluk et ve Beni anmak için namaz kıl."),
    ("namaz_ibadet", 62, 9, 10, "Cuma günü namaz için çağrı yapıldığında hemen Allah'ı anmaya koşun."),
    # oruc_ramazan
    ("oruc_ramazan", 2, 183, 185, "Oruç sizden öncekilere farz kılındığı gibi size de farz kılındı; Ramazan Kur'an ayıdır."),
    ("oruc_ramazan", 2, 187, 187, "Oruç gecesi hükümleri, imsak ve iftar sınırları."),
    ("oruc_ramazan", 97, 1, 5, "Kadir Gecesi: Bin aydan daha hayırlı olan mübarek gece."),
    # zekat_infak
    ("zekat_infak", 2, 261, 267, "Mallarını Allah yolunda harcayanların hali yedi başak bitiren tohuma benzer."),
    ("zekat_infak", 9, 60, 60, "Zekâtın verileceği 8 sınıf (fakirler, miskinler, âmiller vb.)."),
    ("zekat_infak", 3, 92, 92, "Sevdiğiniz şeylerden infak etmedikçe gerçek iyiliğe (birr) eremezsiniz."),
    ("zekat_infak", 2, 274, 274, "Mallarını gece ve gündüz, gizli ve aşikar infak edenlerin mükâfatı."),
    # hac_kabe
    ("hac_kabe", 3, 96, 97, "İnsanlar için kurulan ilk ev Bekke'deki (Mekke) Kâbe'dir; gücü yetene hac farzdır."),
    ("hac_kabe", 2, 196, 200, "Haccı ve umreyi Allah için tamamlayın; Arafat ve Müzdelife vakfesi."),
    ("hac_kabe", 22, 26, 30, "İbrahim'e Kâbe'nin yerini gösterdik; insanlara haccı ilan et."),
    # dua_zikir
    ("dua_zikir", 2, 186, 186, "Kullarım sana Beni sorduğunda Ben onlara yakınım; dua edenin duasına icabet ederim."),
    ("dua_zikir", 40, 60, 60, "Bana dua edin, size icabet edeyim."),
    ("dua_zikir", 7, 55, 56, "Rabbinize yalvara yakara ve gizlice dua edin."),
    ("dua_zikir", 2, 152, 152, "Beni anın ki Ben de sizi anayım; Bana şükredin ve nankörlük etmeyin."),
    ("dua_zikir", 33, 41, 42, "Ey iman edenler! Allah'ı çokça zikredin ve O'nu sabah akşam tesbih edin."),
    # peygamberler
    ("peygamberler", 21, 83, 90, "Hz. Eyyûb, Hz. Yûnus ve Hz. Zekeriyya'nın duaları ve necat bulmaları."),
    ("peygamberler", 12, 1, 111, "Yûsuf sûresi: Ahsenü'l-kısas (kıssaların en güzeli)."),
    ("peygamberler", 2, 124, 132, "Hz. İbrâhim ve İsmâil'in Kâbe'yi inşası ve duaları."),
    ("peygamberler", 20, 9, 36, "Hz. Mûsâ'ya Tûr dağında ilk vahiy ve Firavun'a tebliğ görevi."),
    # ahiret_cennet
    ("ahiret_cennet", 55, 46, 78, "Rabbinin huzurunda durmaktan korkan kimseye iki cennet vardır."),
    ("ahiret_cennet", 56, 1, 56, "Vâkıa sûresi: Kıyametin kopuşu, Ashâb-ı Yemîn ve Ashâb-ı Şimâl."),
    ("ahiret_cennet", 78, 1, 40, "Nebe' sûresi: Büyük haber kıyamet ve surun üflenişi."),
    ("ahiret_cennet", 3, 133, 136, "Rabbinizin mağfiretine ve genişliği göklerle yer kadar olan cennete koşun."),
    # guzel_ahlak
    ("guzel_ahlak", 68, 4, 4, "Şüphesiz sen pek yüce bir ahlak üzerindesin."),
    ("guzel_ahlak", 31, 12, 19, "Lokmân aleyhisselâmın oğluna ahlak, tevazu ve hikmet vasiyetleri."),
    ("guzel_ahlak", 25, 63, 76, "Rahmân'ın has kullarının ahlakî vasıfları."),
    ("guzel_ahlak", 41, 34, 35, "Kötülüğü en güzel olan şeyle sav; bakarsın düşman olan kimse candan dost oluvermiş."),
    # adalet_emanet
    ("adalet_emanet", 4, 58, 58, "Allah size emanetleri ehline vermenizi ve adaletle hükmetmenizi emreder."),
    ("adalet_emanet", 5, 8, 8, "Bir topluluğa olan kininiz sizi adaletsizliğe sevk etmesin; adil olun, o takvaya daha yakındır."),
    ("adalet_emanet", 16, 90, 90, "Muhakkak ki Allah adaleti, iyiliği ve akrabaya vermeyi emreder; hayasızlığı ve zulmü yasaklar."),
    # aile_nikah
    ("aile_nikah", 30, 21, 21, "Kendileriyle huzur bulasınız diye size eşler yaratması ve aranıza sevgi ve merhamet koyması O'nun delillerindendir."),
    ("aile_nikah", 4, 19, 19, "Kadınlarla güzellikle ve hakkaniyetle geçinin."),
    ("aile_nikah", 66, 6, 6, "Ey iman edenler! Kendinizi ve ailenizi yakıtı insanlar ve taşlar olan ateşten koruyun."),
    # ana_baba_hakki
    ("ana_baba_hakki", 17, 23, 24, "Rabbin yalnız Kendisine kulluk etmenizi ve ana-babaya iyilikle davranmanızı emretti; onlara 'öf' bile deme!"),
    ("ana_baba_hakki", 31, 14, 15, "İnsana ana-babasını tavsiye ettik; annesi onu meşakkat üstüne meşakkatle taşımıştır."),
    ("ana_baba_hakki", 46, 15, 15, "Biz insana ana-babasına ihsanda bulunmasını emrettik."),
    # ticaret_helal
    ("ticaret_helal", 2, 275, 281, "Allah alışverişi helal, faizi haram kıldı; faizi terk edin."),
    ("ticaret_helal", 2, 282, 283, "Müdâyene (Borçlanma) ayeti: Borçları yazın, şahit tutun ve hakkı koruyun."),
    ("ticaret_helal", 83, 1, 6, "Ölçüde ve tartıda hile yapanların vay haline!"),
    ("ticaret_helal", 4, 29, 29, "Mallarınızı aranızda batıl yollarla yemeyin; ancak karşılıklı rızaya dayanan ticaret müstesna."),
    # ilim_tefekkur
    ("ilim_tefekkur", 96, 1, 5, "Yaratan Rabbinin adıyla oku! O insanı alaktan yarattı... Kalemle yazmayı öğretti."),
    ("ilim_tefekkur", 39, 9, 9, "De ki: Hiç bilenlerle bilmeyenler bir olur mu?"),
    ("ilim_tefekkur", 3, 190, 191, "Göklerin ve yerin yaratılışında akıl sahipleri için ibretler vardır; onlar ayakta, otururken ve yanları üzerinde Allah'ı anarlar."),
    ("ilim_tefekkur", 20, 114, 114, "De ki: Rabbim, ilmimi artır!"),
    # tevbe_rahmet
    ("tevbe_rahmet", 39, 53, 53, "De ki: Ey nefislerine karşı haddi aşmış kullarım! Allah'ın rahmetinden ümit kesmeyin; şüphesiz Allah bütün günahları bağışlar."),
    ("tevbe_rahmet", 4, 110, 110, "Kim bir kötülük yapar yahut nefsine zulmeder de sonra Allah'tan bağışlanma dilerse, Allah'ı çok bağışlayıcı ve merhametli bulur."),
    ("tevbe_rahmet", 66, 8, 8, "Ey iman edenler! Allah'a nasûh (samimi) bir tevbe ile dönün."),
    # sabir_sukür
    ("sabir_sukür", 2, 155, 157, "Andolsun sizi korku, açlık, mallardan ve canlardan eksiltmeyle deneriz; sabredenleri müjdele!"),
    ("sabir_sukür", 14, 7, 7, "Andolsun şükrederseniz elbette size (nimetimi) artırırım."),
    ("sabir_sukür", 39, 10, 10, "Sabredenlere mükâfatları hesapsız ödenecektir."),
    # kardeslik_birlik
    ("kardeslik_birlik", 49, 10, 10, "Müminler ancak kardeştirler; öyleyse kardeşlerinizin arasını düzeltin."),
    ("kardeslik_birlik", 3, 103, 103, "Hep birlikte Allah'ın ipine sımsıkı sarılın ve parçalanmayın."),
    ("kardeslik_birlik", 8, 46, 46, "Allah'a ve Resûlüne itaat edin, birbirinizle çekişmeyin; sonra zaafa düşersiniz ve kuvvetiniz elden gider."),
    # helal_haram_gida
    ("helal_haram_gida", 2, 168, 168, "Ey insanlar! Yeryüzündeki helal ve temiz olan şeylerden yiyin; şeytanın adımlarına uymayın."),
    ("helal_haram_gida", 5, 3, 3, "Size ölü eti, kan, domuz eti ve Allah'tan başkası adına kesilenler haram kılındı."),
    ("helal_haram_gida", 5, 90, 91, "İçki, kumar, dikili taşlar ve fal okları şeytan işi birer pisliktir; onlardan kaçının."),
    # cihad_savunma
    ("cihad_savunma", 22, 39, 40, "Kendilerine haksız yere savaş açılan kimselere savaşma izni verildi; çünkü onlar zulme uğradılar."),
    ("cihad_savunma", 2, 190, 190, "Sizinle savaşanlarla Allah yolunda savaşın; fakat aşırı gitmeyin, Allah aşırı gidenleri sevmez."),
    ("cihad_savunma", 29, 69, 69, "Bizim uğrumuzda cihad edenlere gelince, Biz onları elbette yollarımıza iletiriz."),
    # yetim_yoksul
    ("yetim_yoksul", 4, 10, 10, "Haksız yere yetimlerin mallarını yiyenler, ancak karınlarına ateş doldururlar."),
    ("yetim_yoksul", 93, 9, 10, "Öyleyse yetimi sakın ezme; isteyeni de azarlama!"),
    ("yetim_yoksul", 107, 1, 7, "Dini yalanlayanı gördün mü? İşte o yetimi itip kakar; yoksula yedirmeyi teşvik etmez."),
    # munafiklik_fitne
    ("munafiklik_fitne", 63, 1, 4, "Münafıklar sana geldiklerinde 'Şahitlik ederiz ki sen Allah'ın elçisisin' derler..."),
    ("munafiklik_fitne", 4, 145, 145, "Şüphesiz münafıklar cehennemin en alt tabakasındadırlar."),
    ("munafiklik_fitne", 2, 191, 191, "Fitne, adam öldürmekten daha beterdir."),
    # ahde_vefa
    ("ahde_vefa", 5, 1, 1, "Ey iman edenler! Akitlerinizi (verdiğiniz sözleri) yerine getirin."),
    ("ahde_vefa", 17, 34, 34, "Verdiğiniz sözü yerine getirin; çünkü verilen söz sorumluluk gerektirir."),
    ("ahde_vefa", 23, 8, 8, "Onlar ki emanetlerine ve ahidlerine riayet ederler."),
    # dil_muhafazasi
    ("dil_muhafazasi", 49, 12, 12, "Zannın çoğundan kaçının; birbirinizin kusurlarını araştırmayın ve birbirinizi gıybet etmeyin."),
    ("dil_muhafazasi", 104, 1, 1, "İnsanları arkasından çekiştiren, kaş göz işaretiyle alay eden her kimsenin vay haline!"),
    ("dil_muhafazasi", 50, 18, 18, "İnsan hiçbir söz söylemez ki yanında onu gözetleyen hazır bir melek bulunmasın."),
    # olum_ecel
    ("olum_ecel", 3, 185, 185, "Her can ölümü tadacaktır; kıyamet günü ecirleriniz tastamam verilecektir."),
    ("olum_ecel", 63, 10, 11, "Birinizin eceli geldiğinde Allah onu asla ertelemez."),
    ("olum_ecel", 67, 2, 2, "Hanginizin daha güzel amel yapacağını sınamak için ölümü ve hayatı yaratan O'dur.")
]

def main() -> None:
    for db_dir in DB_DIRS:
        quran_path = db_dir / "quran.db"
        if not quran_path.exists():
            continue
        con = sqlite3.connect(quran_path)
        cur = con.cursor()
        
        # Ensure tables exist
        cur.executescript("""
        CREATE TABLE IF NOT EXISTS asbab_al_nuzul (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          surah INTEGER NOT NULL,
          ayah_from INTEGER NOT NULL,
          ayah_to INTEGER NOT NULL,
          source TEXT NOT NULL,
          text_ar TEXT,
          text_tr TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_asbab_surah_ayah ON asbab_al_nuzul(surah, ayah_from, ayah_to);

        CREATE TABLE IF NOT EXISTS quran_topics (
          id TEXT PRIMARY KEY,
          title_tr TEXT NOT NULL,
          title_ar TEXT,
          description_tr TEXT,
          icon TEXT,
          sort INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS quran_topic_links (
          topic_id TEXT NOT NULL,
          surah INTEGER NOT NULL,
          ayah_from INTEGER NOT NULL,
          ayah_to INTEGER NOT NULL,
          note_tr TEXT,
          PRIMARY KEY (topic_id, surah, ayah_from, ayah_to)
        );
        CREATE INDEX IF NOT EXISTS idx_quran_topic_links ON quran_topic_links(topic_id);
        """)

        # Insert Asbab
        cur.execute("DELETE FROM asbab_al_nuzul")
        for item in ASBAB_DATA:
            cur.execute("""
            INSERT INTO asbab_al_nuzul (surah, ayah_from, ayah_to, source, text_ar, text_tr)
            VALUES (?, ?, ?, ?, ?, ?)
            """, item)

        # Insert Topics
        for item in TOPICS_DATA:
            cur.execute("""
            INSERT OR REPLACE INTO quran_topics (id, title_tr, title_ar, description_tr, icon, sort)
            VALUES (?, ?, ?, ?, ?, ?)
            """, item)

        # Insert Topic Links
        cur.execute("DELETE FROM quran_topic_links")
        for item in TOPIC_LINKS:
            cur.execute("""
            INSERT OR REPLACE INTO quran_topic_links (topic_id, surah, ayah_from, ayah_to, note_tr)
            VALUES (?, ?, ?, ?, ?)
            """, item)

        con.commit()
        asbab_count = cur.execute("SELECT count(*) FROM asbab_al_nuzul").fetchone()[0]
        topic_count = cur.execute("SELECT count(*) FROM quran_topics").fetchone()[0]
        links_count = cur.execute("SELECT count(*) FROM quran_topic_links").fetchone()[0]
        print(f"{quran_path}: {asbab_count} asbab, {topic_count} topics, {links_count} topic links populated.")
        con.close()

if __name__ == "__main__":
    main()
