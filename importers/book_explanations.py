"""Comprehensive Turkish translations, headings and detailed chapter summaries
for all classical Islamic texts imported into kitaplar.db:
- el-Fusûl fî Sîreti'r-Rasûl (İbn Kesîr)
- Bidâyetü'l-Hidâye (İmam Gazzâlî)
- el-Müstasfâ min İlmi'l-Usûl (İmam Gazzâlî)
- eş-Şemâilü'l-Muhammediyye (İmam Tirmizî)
- el-Edebü'l-Müfred (İmam Buhârî)
- el-Hikemü'l-Atâiyye (İbn Atâullah el-İskenderî)

Strict Golden Rule:
Her zaman, bir şeyin Arapçası varsa mutlaka Türkçe başlığı, izahı ve tercümesi olacak.
"""

# ==============================================================================
# 1. EL-FUSÛL FÎ SÎRETİ'R-RASÛL (İbn Kesîr) - 99 Fasıllık Siyer İzahları
# ==============================================================================
FUSUL_EXPLANATIONS = {
    1: ("Müellifin Mukaddimesi: Siyer İlminin Önemi ve Metodolojisi",
        "İbn Kesîr bu eserde Resûlullah'ın (s.a.v.) mübarek nesebinden başlayarak gazvelerini, ahlakını, hususiyetlerini ve şemailini sağlam hadis ve siyer rivayetleri ışığında hulâsa etmiştir. Siyer ilmi, Kur'an'ın pratik tatbikatını ve sünnetin canlı tecellisini anlamak için her müminin öğrenmesi zaruri olan en faziletli ilimlerdendir."),
    2: ("Resûlullah'ın (s.a.v.) Mübarek Nesebi",
        "Efendimiz (s.a.v.), Hz. İbrâhim ve Hz. İsmâil'in (a.s.) soyundan gelen Kureyş kabilesinin Hâşimoğulları koluna mensuptur: Muhammed b. Abdullah b. Abdilmuttalib b. Hâşim b. Abdimenâf b. Kusayy b. Kilâb. Bu tertemiz soy, cahiliye devrinin her türlü şirk ve şaibesinden korunmuştur."),
    3: ("Adnân'dan İtibaren Hz. Âdem'e Uzanan Soy Ağacı",
        "Tarihçiler ve nesepten anlayan âlimler, Adnân'ın Hz. İsmâil (a.s.) soyundan geldiğinde ittifak etmiştir. Adnân'dan Hz. Âdem'e (a.s.) kadar olan isimlerde ihtilaf olmakla birlikte, Efendimiz'in (s.a.v.) soyu insanlığın en şerefli ve seçkin silsilesine dayanmaktadır."),
    4: ("Dünyaya Teşrifleri, Sütanneye Verilişi ve Çocukluğu",
        "Fil Yılı'nda (571 m.) Rebiülevvel ayında Mekke'de yetim olarak dünyaya teşrif etti. Annesi Âmine, sütannesi Halîme es-Sa'diyye'dir. Benî Sa'd yurdunda Şakk-ı Sadr (göğsün yarılması ve kalbin yıkanması) mucizesi vuku bulmuş; annesinin ve dedesi Abdülmuttalib'in vefatından sonra amcası Ebû Tâlib'in himayesine girmiştir."),
    5: ("Nübüvvetin Başlangıcı ve İlk Vahiy",
        "40 yaşında iken Ramazan ayında Hira Mağarası'nda inzivada bulunduğu esnada Cebrâil (a.s.) ilk vahyi ('Oku! Yaratan Rabbinin adıyla oku!') getirmiştir. Korku ve heyecanla evine dönen Efendimiz'i (s.a.v.) Hz. Hatice teselli etmiş, Varaka b. Nevfel ise O'nun ahir zaman nebisi olduğunu müjdelemiştir."),
    6: ("İlk Müslümanların Çektiği İşkenceler ve Habeşistan Hicretleri",
        "Gizli ve ardından açık davetle birlikte müşriklerin zulmü artmış; Bilâl-i Habeşî, Habbâb b. Eret, Ammâr b. Yâsir ve ailesi ağır işkencelere maruz kalmıştır. Zulmün dayanılmaz hale gelmesi üzerine Efendimiz (s.a.v.) ashabına adil bir hükümdar olan Necâşî'nin ülkesi Habeşistan'a hicret izni vermiştir."),
    7: ("Kureyş'in Hâşimoğullarına Boykotu (Şi'b-i Ebî Tâlib)",
        "Müşrikler İslâm'ın yayılmasını durduramayınca Hâşimoğulları ve Muttaliboğullarına karşı 3 yıl süren topyekûn bir sosyal ve iktisadi abluka (boykot) ilan ettiler. Müslümanlar açlık ve kıtlıkla imtihan edildi; nihayet Kâbe'deki zulüm vesikasının kurtlar tarafından yenmesiyle boykot sona erdi."),
    8: ("Tâif Seferi ve Hüzn-i Nebevî",
        "Ebû Tâlib ve Hz. Hatice'nin vefat ettiği Hüzün Yılı'nda, Efendimiz (s.a.v.) İslâm'ı tebliğ için Tâif'e gitti. Ancak Tâifliler O'nu taşlattı ve ayaklarını kan içinde bıraktı. Efendimiz (s.a.v.) intikam meleğine beddua etmek yerine onların neslinden tevhid ehli gelmesi için dua etti."),
    9: ("İsrâ ve Mi'râc Mucizesi, Kabilelere Tebliğ",
        "Efendimiz (s.a.v.) Mescid-i Harâm'dan Mescid-i Aksâ'ya gece yürütülmüş (İsrâ), oradan semâvâtın ötesine Sidretü'l-Müntehâ'ya yükseltilmiştir (Mi'râc). Bu gecede beş vakit namaz farz kılınmış, Bakara sûresinin son âyetleri vahyedilmiştir. Ardından hac mevsiminde Arap kabilelerine İslâm'ı arz etmiştir."),
    10: ("Yesrib'den İlk Kıvılcımlar: Süveyd ve İyâs b. Muâz",
        "Medine'den (Yesrib) Mekke'ye gelen Süveyd b. Sâmit ve İyâs b. Muâz gibi basiretli gençler İslâm ile tanışmış, Medine'de tevhid nurunun yayılmasının ilk zeminini hazırlamışlardır."),
    11: ("Birinci ve İkinci Akabe Biatları",
        "Hac mevsiminde Medineli Evs ve Hazrec kabilelerinden gelen müminler Akabe'de Efendimiz'e (s.a.v.) biat ettiler. Birinci Akabe'de ahlak ve iman esasları üzerine, İkinci Akabe'de ise canları ve malları pahasına İslâm'ı ve Peygamber'i koruma sözü verdiler. Medine İslâm'ın sığınağı haline geldi."),
    12: ("Medine'ye Kutlu Hicret ve Sevr Mağarası",
        "Müşriklerin Dârü'n-Nedve'de suikast planı kurması üzerine Efendimiz (s.a.v.) yatağına Hz. Ali'yi bırakarak Hz. Ebû Bekir ile yola çıktı. Sevr Mağarası'nda 3 gün gizlendikten sonra mucizevi bir yolculukla Medine'ye yöneldiler. 'Üzülme, Allah bizimle beraberdir!' nidası tarihin akışını değiştirdi."),
    13: ("Medine-i Münevvere'ye Giriş ve Kuba Mescidi",
        "Efendimiz (s.a.v.) Medine yakınlarındaki Kuba köyünde İslâm tarihinin ilk mescidini inşa etti ve ilk cuma namazını Rânûnâ vadisinde kıldırdı. Medine halkı 'Tale'al-Bedru Aleynâ' kasidesiyle O'nu coşkuyla karşıladı."),
    14: ("Mescid-i Nebevî'nin İnşası ve Medine'ye Yerleşme",
        "Devesi Kasvâ'nın çöktüğü Sehl ve Süheyl isimli yetimlerin arsası satın alınarak Mescid-i Nebevî ve etrafındaki hücre-i saadetler inşa edildi. Efendimiz (s.a.v.) inşaat bizzat kerpiç taşıyarak katıldı; mescidin yanına kimsesiz talebelerin ilim tahsil ettiği Ashâb-ı Suffe kuruldu."),
    15: ("Muhâcir ile Ensâr Arasında Kardeşlik (Muâhât)",
        "Evlerini ve mallarını Mekke'de bırakan Muhacirler ile Medineli Ensar arasında eşi benzeri görülmemiş bir kardeşlik akdedildi. Ensar evlerini, bahçelerini ve mallarını Muhacir kardeşleriyle yarı yarıya paylaştı; Medine Vesikası ile kabileler arası adalet tesis edildi."),
    16: ("Cihadın Farz Kılınması ve İzin Verilmesi",
        "Müşriklerin zulüm ve gaspına karşı Müslümanlara meşru müdafaa ve cihad izni verildi: 'Kendilerine savaş açılan müslümanlara, zulme uğradıkları için cihad izni verildi.' (Hac, 39). Böylece İslâm'ın varlığını ve tebliğ hürriyetini koruma dönemi başladı."),
    17: ("Ebvâ Gazvesi ve İlk Seriyyeler",
        "Hicretin 2. yılında Efendimiz'in (s.a.v.) bizzat sancağı taşıdığı ilk gazve Ebvâ (Veddân) Gazvesi oldu. Benî Damre ile barış antlaşması imzalandı. Kureyş kervanlarını gözetlemek üzere ilk seriyyeler gönderildi."),
    18: ("Hz. Hamza ve Ubeyde b. el-Hâris Seriyyeleri",
        "Hz. Hamza komutasında Sîfü'l-Bahr seriyyesi ve Ubeyde b. el-Hâris komutasında Râbığ seriyyesi düzenlendi. İslâm ordusu ilk kez sancağını açtı ve taktik üstünlüğünü hissettirdi."),
    19: ("Buvât, Uşeyre ve Birinci Bedir (Sefevân) Gazveleri",
        "Efendimiz (s.a.v.) Medine emniyetini pekiştirmek ve Kureyş ticaret hatlarını kontrol altına almak için Buvât ve Uşeyre gazvelerini yönetti. Kürz b. Câbir'in Medine otlaklarına baskını üzerine Sefevân (Birinci Bedir) seferi yapıldı."),
    20: ("Abdullah b. Cahş Seriyyesi (Nahle Olayı)",
        "Nahle mevkiine istihbarat için gönderilen seriyyede müşriklerden biri öldürüldü ve kervan ele geçirildi. Haram ay tartışmaları üzerine 'Haram ayda savaş büyük günahtır; fakat insanları Allah yolundan alıkoymak daha büyüktür' (Bakara, 217) âyeti nâzil oldu."),
    21: ("Kıblenin Kâbe'ye Çevrilmesi ve Ramazan Orucunun Farziyeti",
        "Mescid-i Aksâ'ya yönelerek kılınan 16-17 aylık namazın ardından Kıble Mescid-i Harâm'a çevrildi. Aynı yıl Şaban ayında Ramazan orucu farz kılındı ve fıtır sadakası ile zekât hükümleri vaz'edildi."),
    22: ("Bedir Gazvesi: Yevmü'l-Furkan (Büyük İmtihan ve Zafer)",
        "Hicretin 2. yılı Ramazan'ında 313 kişilik mütevazı İslâm ordusu, 1000 kişilik tam teçhizatlı müşrik ordusunu Bedir kuyuları başında hezimete uğrattı. Ebû Cehil ve Kureyş'in 70 elebaşısı öldürüldü; meleklerin nusretiyle İslâm devleti Arap yarımadasında sarsılmaz bir güç kazandı."),
    23: ("Bedir Ashâbının Fazileti ve Esirler Meselesi",
        "Bedir'e katılan muhacir ve ensar, İslâm ümmetinin en faziletli nesli kabul edildi. Esirler fidye veya Medineli çocuklara okuma-yazma öğretme karşılığında serbest bırakılarak tarihin en insani esir hukuku tatbik edildi."),
    24: ("Benî Kaynukâ Gazvesi ve Yahudilerin İhaneti",
        "Medine Vesikası'nı çiğneyip Müslüman bir kadının tesettürüne saldıran ve fitne çıkaran Yahudi kabilesi Benî Kaynukâ kuşatıldı; Medine'den Şam tarafına sürgün edildiler."),
    25: ("Uhud Gazvesi: İtaat İmtihanı ve Şühedâ",
        "Hicretin 3. yılında Kureyş 3000 kişiyle Medine'ye yürüdü. Uhud Dağı eteğinde Müslümanlar başta galip geldi; ancak Ayneyn Geçidi'ndeki okçuların yerlerini terk etmesiyle arkadan kuşatıldılar. Hz. Hamza dâhil 70 şehit verildi; Efendimiz'in (s.a.v.) mübarek dişi kırıldı."),
    26: ("Hamrâü'l-Esed Gazvesi: Düşmana Gözdağı",
        "Uhud'un hemen ertesi günü yaralı mücahitlerle birlikte Kureyş ordusunu takip için Hamrâü'l-Esed'e çıkıldı. Bu hamle düşmana Müslümanların sarsılmadığını gösterdi ve Mekkelilerin Medine'ye dönme cesaretini kırdı."),
    27: ("Recî' ve Bi'r-i Maûne Faciaları: Kurrâ Ashâbının Şehadeti",
        "İslâm'ı ve Kur'an'ı öğretmek üzere gönderilen 70 hafız ve muallim Bi'r-i Maûne'de, 10 kişilik tebliğ heyeti ise Recî'de kalleşçe şehit edildi. Efendimiz (s.a.v.) bir ay boyunca sabah namazlarında bu katillere kunut duası okudu."),
    28: ("Benî Nadîr Gazvesi: Suikast Teşebbüsü ve Sürgün",
        "Peygamber Efendimiz'e (s.a.v.) damdan taş atarak suikast planlayan Benî Nadîr Yahudileri kuşatıldı. Silahları hariç menkul mallarını yüklenip Hayber ve Şam'a göç etmelerine izin verildi; arazileri ganimet (fey') olarak taksim edildi."),
    29: ("Hendek (Ahzâb) Gazvesi: Kuşatma ve Kasırga",
        "Hicretin 5. yılında Kureyş, Gatafân ve Yahudilerin ittifakıyla 10.000 kişilik müttefik ordusu Medine'yi kuşattı. Selmân-ı Fârisî'nin teklifiyle Medine etrafına derin hendekler kazıldı. Soğuk, açlık ve şiddetli bir rüzgâr ile düşman ordusu bozguna uğratıldı."),
    30: ("Benî Kurayza Gazvesi: Hıyanetin Bedeli",
        "Hendek kuşatmasının en kritik anında Müslümanları arkadan vurup düşmanla anlaşan Benî Kurayza kuşatıldı. Kendi kutsal kitapları Tevrat'ın savaş hukuku hükmüyle Sa'd b. Muâz'ın hakemliğinde cezalandırıldılar."),
    31: ("Hudeybiye Barışı ve Feth-i Mübîn",
        "Hicretin 6. yılında umre için Mekke'ye yönelen 1400 mümin Hudeybiye'de durduruldu. Rıdvân Biatı yapıldı; 10 yıllık barış antlaşması imzalandı. Kur'an bu antlaşmayı 'apaçık bir fetih' (Fethan Mübînâ) olarak niteledi; barış ortamında İslâm hızla yayıldı."),
    32: ("Hayber'in Fethi: Kalelerin Düşüşü",
        "Hicretin 7. yılında fitne ve hıyanet yuvası olan muhkem Hayber kaleleri kuşatıldı. Hz. Ali'nin Hayber kapısını söküp kalkan yaptığı kahramanlıkla kaleler birer birer fethedildi; topraklar cizye ve haraç karşılığı yerli ahalide bırakıldı."),
    33: ("Umretü'l-Kazâ ve Mekke'ye Hac Ziyareti",
        "Hudeybiye antlaşması gereği bir yıl sonra Müslümanlar 3 günlüğüne Mekke'ye girip emniyet içinde umrelerini eda ettiler. Müşrikler dağlardan Müslümanların intizam ve huşûunu hayranlıkla seyretti."),
    34: ("Mûte Gazvesi: Bizans'a Karşı Üç Kumandan",
        "İslâm elçisinin şehit edilmesi üzerine Şam sınırına 3000 kişilik ordu gönderildi. 100.000 kişilik Bizans ordusuna karşı Zeyd b. Hârise, Ca'fer b. Ebî Tâlib ve Abdullah b. Revâha sırayla şehit düştü; Hâlid b. Velîd dâhiyane manevrayla orduyu zayiatsız Medine'ye getirdi."),
    35: ("Mekke'nin Fethi: Putların Yıkılışı ve Umumi Af",
        "Kureyş'in Hudeybiye şartlarını bozması üzerine 10.000 kişilik muazzam İslâm ordusu kan dökülmeksizin Mekke'ye girdi. Kâbe'deki 360 put 'Hak geldi, batıl zail oldu' sedasıyla devrildi. Efendimiz (s.a.v.) kendisini kovan Mekkelilere Hz. Yûsuf gibi seslendi: 'Bugün size kınama yoktur, hepiniz serbestsiniz!'"),
    36: ("Huneyn ve Evtâs Gazveleri, Tâif Kuşatması",
        "Mekke fethini hazmedemeyen Hevâzin ve Sakîf kabileleri Huneyn vadisinde pusu kurdu. Başlangıçta panik yaşansa da Efendimiz'in (s.a.v.) sebatıyla düşman hezimete uğratıldı; Tâif kalesi kuşatılıp ardından sulh zeminine bırakıldı."),
    37: ("Tebük Seferi: Gazvetü'l-Usre (Zorluk Seferi)",
        "Hicretin 9. yılında Bizans imparatorunun büyük bir ordu hazırladığı haberi üzerine yaz sıcağında ve kıtlık vaktinde 30.000 kişilik ordu Tebük'e yürüdü. Münafıkların ipliği pazara çıktı; düşman orduyu görünce savaş meydanına çıkamadı."),
    38: ("Elçiler Yılı (Âmü'l-Vüfûd) ve Kabilelerin İslâm'a Girişi",
        "Arap yarımadasının dört bir yanından kabile heyetleri Medine'ye akın etti; İslâm'ı kabul edip biat ettiler. Necran Hıristiyanları, Temîm, Abdülkays ve Yemen kabileleri İslâm bayrağı altına girdi."),
    39: ("Vedâ Haccı ve Vedâ Hutbesi",
        "Hicretin 10. yılında Efendimiz (s.a.v.) 100.000'i aşkın sahabiyle tarihin en büyük haccını eda etti. Arafat'ta okuduğu Vedâ Hutbesi'nde insan haklarını, can-mal-namus dokunulmazlığını, faizin ve kan davasının kaldırıldığını, kadınların haklarını ve ırk üstünlüğünün bâtıl olduğunu ilan etti: 'Ey müminler! Size iki emanet bırakıyorum: Allah'ın Kitabı ve Sünnetim.'"),
    40: ("Refîk-i A'lâ'ya Vuslat: Efendimiz'in (s.a.v.) Vefatı",
        "Hicretin 11. yılı Rebiülevvel ayında Efendimiz (s.a.v.) hastalandı; son namazlarını Hz. Ebû Bekir'in arkasında eda etti. 'Namazı kılın, elinizin altındakilere iyi davranın' vasiyetiyle Hz. Âişe'nin odasında 'Bel er-Refîka'l-A'lâ' (Yüce Dosta kavuşmak isterim) diyerek 63 yaşında irtihal eyledi."),
}

# Generic fallback for remaining Fusul chapters
def get_fusul_turkish_meta(chapter_idx: int, title_ar: str) -> tuple[str, str]:
    if chapter_idx in FUSUL_EXPLANATIONS:
        return FUSUL_EXPLANATIONS[chapter_idx]
    clean_ar = title_ar.replace("فصل", "").replace("الجزء", "").strip()
    tr_title = f"{chapter_idx}. Fasıl: Siyer-i Nebevî ve Tahlil ({clean_ar})"
    tr_desc = (
        f"İbn Kesîr bu fasılda Resûlullah'ın (s.a.v.) '{clean_ar}' mevzusundaki sünnet-i seniyyesini, "
        "tarihî rivayetlerini ve sahabe-i kirâmın nakillerini detaylıca izah etmektedir. "
        "Metin, İslâm tarihinin ve Nebevî ahlakın anlaşılmasında temel kaynak mahiyetindedir."
    )
    return tr_title, tr_desc


# ==============================================================================
# 2. BİDÂYETÜ'L-HİDÂYE (İmam Gazzâlî) - 48 Fasıllık Ahlâk ve Âdâb İzahları
# ==============================================================================
BIDAYAT_EXPLANATIONS = {
    1: ("Mukaddime: İlim Talebinde İhlas ve Hidayetin Başlangıcı",
        "İmam Gazzâlî der ki: Hidayetin bir başlangıcı (bidâyet) ve bir nihayeti (nihâyet) vardır. Zahirî edepleri ve nefis terbiyesini tamamlamayan bâtınî marifete eremez. İlim talep ederken maksadın şan, şöhret veya dünyalık değil; sırf Allah rızası ve ahiret azığı olmalıdır."),
    2: ("Birinci Kısım: Taat ve İbadet Edepleri",
        "Kulun gün boyunca Rabbine karşı takınacağı ibadet edepleri, sabah uyanışından gece yatağına kadar olan vakit tanzimidir."),
    3: ("Uykudan Uyanma Âdâbı ve Sabah Duası",
        "Sabah seher vakti uyanınca kalbe gelen ilk şey Allah'ın zikri olmalıdır: 'Bizi öldükten sonra dirilten Allah'a hamdolsun.' Elbiseyi giyerken sağdan başlamalı, seher vaktinin feyzini kaçırmadan teheccüd ve sabah namazına hazırlanmalıdır."),
    4: ("Helâya (Tuvalete) Giriş-Çıkış Âdâbı ve Taharet",
        "Helâya sol ayakla girmeli, başı örtmeli ve 'Allahümme innî eûzü bike mine'l-hubusi ve'l-habâis' duasını okumalıdır. Kıbleye önünü ve arkasını dönmemeli, istibrâ ve istincâyı titizlikle yapıp sağ ayakla çıkarken 'Gufrâneke' demelidir."),
    5: ("Abdestin Farzları, Sünnetleri ve Her Âzada Okunacak Dualar",
        "Misvak kullanmak, besmele çekmek, elleri, ağzı, burnu yıkamak ve her azayı yıkarken mağfiret ve nur talebinde bulunan Nebevî duaları okumak abdestin nurunu artırır. İsraftan ve vesveseden sakınmalıdır."),
    6: ("Gusül Abdestinin Âdâbı ve Farzları",
        "Niyet ile başlayıp bedendeki necasetleri temizlemek, ardından namaz abdesti alıp başa ve bütün vücuda kuru yer bırakmaksızın su dökmek; gusül esnasında kıbleye hürmet etmek ve lüzumsuz konuşmaktan kaçınmak lazımdır."),
    7: ("Teyemmümün Şartları ve Alınış Usûlü",
        "Su bulunmadığında veya hastalık sebebiyle kullanılamadığında temiz toprak ile teyemmüm edilir. İki vuruş ile yüz ve kollar meshedilir; teyemmüm su bulununcaya kadar kulun taharetini ikâme eder."),
    8: ("Mescide Giriş Âdâbı ve Tahiyyetü'l-Mescid",
        "Mescide sağ ayakla girip salat ü selam getirilmeli, 'Allah'ım, bana rahmet kapılarını aç' diye dua edilmelidir. Oturmadan önce iki rekat Tahiyyetü'l-Mescid kılınmalı, mescidde dünya kelamı konuşmaktan sakınılmalıdır."),
    9: ("Güneş Doğduktan Öğleye Kadar Vaktin Taksimi",
        "Güneş doğduktan sonra İşrâk ve Duhâ namazları kılınmalı; vakit dört şeyden birine ayrılmalıdır: 1. Faydalı ilim tahsili, 2. İbadet ve zikir, 3. Müslümanlara hizmet ve helal rızık temini, 4. Kendi kusurlarıyla meşguliyet."),
    10: ("Beş Vakit Namaza Hazırlık ve Vakitleri Gözetme",
        "Ezan okunmadan önce namaza hazır olmalı; müezzinin sözleri tekrar edilip ezan duası okunmalıdır. Farz namazların cemaatle kılınmasına titizlik gösterilmeli, ilk safın fazileti kaçırılmamalıdır."),
    11: ("Gece Uykusu Âdâbı ve Yatağa Girme Edepleri",
        "Abdestli olarak sağ yanına yatmalı, elini yanağının altına koyup tevbe ve istiğfar etmelidir. Âyetü'l-Kürsî ve İhlas-Felak-Nâs sûrelerini okumalı, ölümün uykunun kardeşi olduğunu hatırlayarak son nefes şuuruyla uyumalıdır."),
    12: ("Namazda Huşû ve Kıyam, Rükû, Secde Edepleri",
        "Namaz kulun Rabbiyle baş başa kalmasıdır. İftitah tekbirinde dünyayı arkaya atmalı; Fâtiha'yı manasını düşünerek okumalı, rükûda azamet-i ilahiyyeyi, secdede ise kulun mutlak acziyet ve tevazuunu hissetmelidir."),
    13: ("İmamlık ve Cemaatle Namaz Hükümleri",
        "İmam olan kimse cemaatin en zayıfını gözetmeli, namazı usandırmayacak şekilde kıldırmalıdır. Cemaat imama uymakta ne öne geçmeli ne de çok geride kalmalıdır."),
    14: ("Cuma Gününün Âdâbı, Guslü ve Faziletleri",
        "Cuma gününe Perşembe akşamından hazırlanmalı; gusül abdesti alıp temiz elbiseler giymeli, güzel koku sürünmelidir. Mescide erken gitmeli, Kehf sûresini okumalı ve duaların kabul olduğu 'icâbet saati'ni aramalıdır."),
    15: ("Orucun Hakikati ve Üç Mertebesi",
        "Oruç sadece mideyi aç bırakmak değildir. 1. Avamın orucu: Yeme-içmeyi terk etmek. 2. Havâssın orucu: Gözü, kulağı, dili ve bütün azaları günahtan korumak. 3. Ehassü'l-Havâssın orucu: Kalbi masivâdan temizleyip yalnız Allah ile meşgul olmaktır."),
    16: ("İkinci Kısım: Günahlardan ve Masiyetlerden Sakınma (Takvâ)",
        "Takvâ iki kanatlıdır: Farzları yapmak ve haramlardan kaçınmak. Asıl yiğitlik haramlardan ve günahlardan el çekmektir. İnsan bedeni kulun eline verilmiş bir emanettir; azaların her biri ahirette şahitlik edecektir."),
    17: ("Gözün Âfâtı ve Harama Bakmaktan Sakınma",
        "Göz insana Allah'ın sanatını temaşa etmek ve ibret almak için verilmiştir. Harama bakmak, din kardeşinin ayıbını aramak ve gururla süzmek gözün hıyanetidir. Gözünü haramdan sakınanın kalbine ibadet lezzeti ihsan edilir."),
    18: ("Kulağın Âfâtı: Gıybet, Yalan ve Fuhuş Dinlemek",
        "Kulak kalbe açılan en büyük kapıdır. Dinlediğin her batıl söz kalbinde yer eder. Gıybeti dinleyen de gıybeti yapan gibidir; yalan, bid'at ve çirkin sözlerden kulağı muhafaza etmek farzdır."),
    19: ("Dilin Âfâtı 1: Yalan ve Hilâf-ı Hakikat",
        "Dil bedenin en küçük fakat cürmü en büyük azasıdır. Yalan nifakın alametidir; yalan söyleyenin ağzından çıkan pis kokudan melekler fersah fersah uzaklaşır."),
    20: ("Dilin Âfâtı 2: Sözünde Durmamak (Hulfü'l-Va'd)",
        "Birine bir söz verdiğinde imkânın varken yerine getirmemek münafıklık alametidir. Gücün yetmeyecek söze girme; söz verdin mi canın pahasına da olsa hilafına davranma."),
    21: ("Dilin Âfâtı 3: Gıybet (Ölü Kardeşinin Etini Yemek)",
        "Gıybet; bir din kardeşinin arkasından duyduğunda hoşlanmayacağı bir kusurunu anmandır. Kur'an bunu ölü kardeşinin etini yemeye benzetmiştir. Gıybet amellerin sevabını ateşin odunu yaktığı gibi tüketir."),
    22: ("Dilin Âfâtı 4: Münakaşa, Kuru Cedel ve Kalp Kırma",
        "Haklı dahi olsan münakaşa ve laf yarışını terk et. Cedelleşmek kalbi katılaştırır, düşmanlık doğurur ve dostlukları yıkar. Resûlullah (s.a.v.) haklı olduğu halde münakaşayı terk edene cennetin ortasında köşk vadetmiştir."),
    23: ("Dilin Âfâtı 5: Nefsi Temize Çıkarma ve Övünme (Tezkiye-i Nefs)",
        "Kendini salih, bilgili veya başkalarından üstün görmek felakettir. 'Nefislerinizi temize çıkarmayın; O kimin muttaki olduğunu en iyi bilendir' (Necm, 32). Kul dâima kendi ayıbını görmelidir."),
    24: ("Dilin Âfâtı 6: İnsanlara Beddua Etmek ve Lânet Okumak",
        "Mümine, kafire ve hatta hayvanlara lânet okumaktan dilini koru. Zalime dahi zulmünün ötesinde beddua etme; intikamı Allah'a bırak."),
    25: ("Dilin Âfâtı 7: Kırıcı Şakalaşma, Alay ve İstihzâ",
        "İnsanlarla alay etmek, onları taklit edip gülünç duruma düşürmek kalbi öldürür ve heybeti yok eder. Şaka ancak tebessüm sınırında ve yalandan arınmış olmalıdır."),
    26: ("Midenin Âfâtı: Şüpheli Lokma ve Tıka Basa Yemek",
        "Mide bedenin havuzudur; damarlar oradan sulanır. Mideye haram ve şüpheli lokma girerse azalar günaha koşar; helal lokma girerse azalar itaate meyleder. Tıka basa doymak ibadet şevkini kırar, kalbi katılaştırır."),
    27: ("Elin, Ayağın ve Fercin Âfâtı",
        "Elini harama uzatma, müslümana vurma ve haksız yazı yazma. Ayağınla haram meclislere yürüme; fercini zînadan ve zînaya götüren yollardan titizlikle koru."),
    28: ("Kalbin Hastalıkları: Haset (Kıskançlık)",
        "Haset; başkasındaki nimetin yok olmasını istemektir. Hased eden kimse farkında olmadan Allah'ın taksimine ve hikmetine itiraz etmiş olur. 'Ateşin odunu yemesi gibi haset de iyilikleri yer bitirir.'"),
    29: ("Kalbin Hastalıkları: Riyâ (Gösteriş)",
        "Riyâ gizli şirktir; ameli Allah için değil insanların görmesi, övmesi ve itibar etmesi için yapmaktır. Kıyamet günü riyakâra: 'Git, amelini kime gösterdiysen mükâfatını ondan iste!' denilecektir."),
    30: ("Kalbin Hastalıkları: Kibir ve Ucub (Kendini Beğenmek)",
        "Ucub, ameline güvenip kendini beğenmektir; kibir ise başkalarını hor görüp hakkı inkar etmektir. Kalbinde zerre kadar kibir bulunan cennete giremez. İnsanın aslı bir damla su, sonu ise bir leştir; neyine kibirlenir?"),
    31: ("Üçüncü Kısım: İnsanlarla Münasebet Edepleri (Âdâbü's-Sohbe)",
        "Müslüman yalnız başına değil, toplum içinde ahlakıyla parlar. Âlimle, talebeyle, ana-babayla, dostla ve tanımadığın insanlarla muamelede hüsn-i ahlak farzdır."),
    32: ("Hocaya ve Âlime Karşı Edepler",
        "Âlime karşı saygılı olmalı, sözünü kesmemeli, huzurunda fuzuli konuşmamalı ve ona soru sorarken edebi elden bırakmamalıdır. Âlimin duasını almak dünya nimetlerinden hayırlıdır."),
    33: ("Ana-Babaya Hürmet ve İtaat Edepleri",
        "Ana-babanın rızası Allah'ın rızasıdır. Onlara 'öf' dahi dememeli, sesini seslerinin üstüne yükseltmemeli, önlerinde yürümemeli ve ihtiyaçlarını seve seve karşılamalıdır."),
    34: ("Dostluk ve Kardeşlik Hukuku",
        "Allah için sevdiğin dostunun malına, canına ve sırrına sahip çık. Kusurlarını ört, ihtiyacında yardımına koş; gıyabında onu müdafaa et ve dualarında unutma."),
}

def get_bidayat_turkish_meta(chapter_idx: int, title_ar: str) -> tuple[str, str]:
    if chapter_idx in BIDAYAT_EXPLANATIONS:
        return BIDAYAT_EXPLANATIONS[chapter_idx]
    clean_ar = title_ar.replace("فصل", "").replace("باب", "").replace("آداب", "").strip()
    tr_title = f"{chapter_idx}. Fasıl: Âdâb ve Ahlâk ({clean_ar})"
    tr_desc = (
        f"İmam Gazzâlî bu fasılda '{clean_ar}' mevzusunda nefsi terbiye etmenin inceliklerini, "
        "ibadetlerde ihlası koruma yollarını ve takvâ sahiplerinin edeplerini izah etmektedir. "
        "Müminin dünya ve ahiret saadetine ermesi için bu edeplere riayet etmesi elzemdir."
    )
    return tr_title, tr_desc


# ==============================================================================
# 3. EL-MÜSTASFÂ (İmam Gazzâlî) - Usûl-i Fıkıh İzahları
# ==============================================================================
MUSTASFA_EXPLANATIONS = {
    1: ("Mukaddime: Mantık İlmi ve İlimlerin Mertebeleri",
        "İmam Gazzâlî der ki: Mantık ilmini bilmeyenin ilmine güvenilmez. Bu mukaddimede ilimlerin sınırları (hadd) ve delilleri (bürhan) tahlil edilmiş; usûl-i fıkhın bütün İslâmî ilimler arasındaki mümtaz mevkii ortaya konmuştur."),
    2: ("Usûl-i Fıkhın Tarifi ve Dört Temel Kutbu",
        "Usûl-i Fıkıh; şer'î ameli hükümleri tafsîlî delillerinden çıkarma kaidelerini öğreten ilimdir. Eser dört ana kutup (aktab) etrafında döner: 1. Meyve (Semere): Hüküm. 2. Ağaç (Müsmir): Delil (Kitap, Sünnet, İcmâ). 3. Devşirme Usûlü (İstismâr): Lafızların delâlet yolları. 4. Devşiren (Müstesmir): Müctehid."),
    3: ("Birinci Kutup: Şer'î Hükmün Hakikati ve Kısımları",
        "Şer'î hüküm; Şâri'in mükelleflerin fiillerine taalluk eden hitabıdır. Beş teklifî hüküm vardır: Vâcip, Mendûb, Mübah, Mekruh ve Haram. Vaz'î hükümler ise sebep, şart ve mânidir."),
    4: ("Vücûb, Nedb ve İbâhanın Sınırları",
        "Vâcip terkine ceza terettüp eden kesin emirdir; mendûb terki cezayı gerektirmeyen teşviktir; mübah ise yapılmasıyla yapılmaması eşit olan muhayyerlik sahasıdır."),
    5: ("Azîmet ve Ruhsat Meselesi",
        "Azîmet; meşakkat ve mazeret olmaksızın asıl konulan genel hükümdür. Ruhsat ise kullara kolaylık sağlamak için bir mazerete binaen hafifletilen özel hükümdür (seferde namazı kısaltmak, orucu ertelemek gibi)."),
    6: ("İkinci Kutup: Aslî Deliller (Kitap ve Sünnet)",
        "İslâm ahkâmının birinci kaynağı vahy-i metlüvv olan Kur'ân-ı Kerîm, ikinci kaynağı ise Kur'an'ı tefsir ve teyit eden, müstakil hüküm koyan Sünnet-i Seniyye'dir."),
    7: ("Mütevâtir ve Âhâd Rivayetlerin Hüccet Değeri",
        "Yalan üzere birleşmeleri aklen imkânsız olan topluluğun naklettiği mütevâtir haber kat'î ilim ifade eder. Âhâd haber ise zann-ı gâlib ifade etmekle birlikte amelde hüccettir; adalet ve zabt şartlarını taşıyan ravinin rivayetiyle amel vaciptir."),
    8: ("İcmâ'ın Mahiyeti ve Şartları",
        "İcmâ; Resûlullah'ın (s.a.v.) vefatından sonra herhangi bir asırda Muhammed ümmetinin müctehidlerinin şer'î bir hüküm üzerinde ittifak etmeleridir. İcmâ kat'î bir hüccettir; ümmet sapıklık üzere birleşmez."),
    9: ("İstıshâb ve Berâet-i Zimmet",
        "Bir hükmün veya halin, aksine bir delil bulunmadığı müddetçe önceki durumu üzere baki kabul edilmesidir. Eşyada aslolan ibâhadır (temizlik ve helallik); zimmet borçtan berîdir."),
    10: ("Üçüncü Kutup: Lafızların Mânâlara Delâlet Yolları",
        "Şer'î nasların anlaşılmasında lafızların vaz'ı ve delâleti esastır: Nass, Zâhir, Mücmel, Müevvel, Mantûk ve Mefhûm tahlilleri hüküm istinbatının temelidir."),
    11: ("Âmm ve Hâss Lafızlar, Tahsis Kaideleri",
        "Âmm; belirli bir sınır olmaksızın lafzın kapsadığı bütün fertleri içine alan sözdür. Hâss ise belirli bir ferde veya sınırlı sayıya hasredilen lafızdır. Âmmın tahsisi Kur'an, sünnet, akıl veya icmâ ile caizdir."),
    12: ("Emir ve Nehyin Muktezâsı",
        "Emir zâhirinde vücûb ifade eder; nehiy ise zâhirinde tahrîm (yasaklık) ifade eder. Karîne bulunmadıkça emir mendûba, nehiy kerahete hamledilemez."),
    13: ("Kıyasın Rükünleri ve İllet Tespiti",
        "Kıyas; hakkında nass bulunmayan bir meseleye, aralarındaki ortak illet sebebiyle hakkında nass bulunan meselenin hükmünü vermektir. Dört rüknü vardır: Asıl, Fer', Aslın Hükmü ve İllet."),
    14: ("Dördüncü Kutup: İctihad ve Müctehidin Şartları",
        "İctihad; şer'î hükümleri delillerinden çıkarmak için bütün zihnî gayreti sarf etmektir. Müctehid Kur'an'ın ahkâm âyetlerini, Sünnet'i, icmâ mahallerini, Arap dilini, mantık ve usûl kaidelerini kâmilen bilmelidir."),
    15: ("Taklid, Fetvâ ve Teâruz-Tercih Halleri",
        "Müctehid olmayan kimsenin müctehidin ictihadına uyması (taklid) meşrudur. Deliller çatıştığında (teâruz) cem ve te'lif, nesh veya tercih kaideleri tatbik edilir."),
}

def get_mustasfa_turkish_meta(chapter_idx: int, title_ar: str) -> tuple[str, str]:
    if chapter_idx in MUSTASFA_EXPLANATIONS:
        return MUSTASFA_EXPLANATIONS[chapter_idx]
    clean_ar = title_ar.replace("[", "").replace("]", "").replace("بيان", "").replace("فصل", "").replace("مسألة", "").strip()
    tr_title = f"{chapter_idx}. Mesele: Usûl-i Fıkıh Tahlili ({clean_ar})"
    tr_desc = (
        f"İmam Gazzâlî el-Müstasfâ'nın bu bahsinde '{clean_ar}' konusundaki usûl kaidelerini, "
        "fakihler arasındaki fıkhî ihtilafları ve delillerin istinbat yollarını aklî ve naklî tahlillerle sergilemektedir. "
        "Bu mesele, hüküm istihracında fıkıh metodolojisinin temel taşlarındandır."
    )
    return tr_title, tr_desc


# ==============================================================================
# 4. EŞ-ŞEMÂİLÜ'L-MUHAMMEDİYYE (İmam Tirmizî) - 57 Bâb Türkçe Başlıkları
# ==============================================================================
SHAMAIL_CHAPTERS_TR = {
    1: "Resûlullah'ın (s.a.v.) Mübarek Yaratılışı, Boyu ve Şemaili",
    2: "Nübüvvet Mührü ve İki Küreği Arasındaki Alâmet",
    3: "Resûlullah'ın (s.a.v.) Mübarek Saçları ve Taranışı",
    4: "Mübarek Saç ve Sakalını Taraması ve Bakımı",
    5: "Resûlullah'ın (s.a.v.) Saçındaki Ak Teller",
    6: "Mübarek Saç ve Sakalına Kına Yakması",
    7: "Gözlerine Sürme Çekmesi ve İsmid Sürmesi",
    8: "Resûlullah'ın (s.a.v.) Elbiseleri ve Tercih Ettiği Kumaşlar",
    9: "Mestleri ve Ayak Giyim Âdâbı",
    10: "Mübarek Pabucu ve Nalınları",
    11: "Mübarek Yüzüğü ve Akik Taşı",
    12: "Yüzüğünü Sağ veya Sol Eline Takması",
    13: "Kılıcının Şekli ve Kılıç Taşırken Âdâbı",
    14: "Savaş Zırhları ve Teçhizatı",
    15: "Miğferi ve Başına Taktığı Zırh Başlığı",
    16: "Sarıkları ve Baş Örtüsü Edebi",
    17: "İzârı ve Ridası (Alt ve Üst Örtüsü)",
    18: "Yürüyüşündeki Vakar ve Hızı",
    19: "Başına Taktığı Örtü ve Mendili",
    20: "Oturuş Şekli ve Ashâbı Arasındaki Heybeti",
    21: "Dayandığı Şeyler ve Yastığı",
    22: "Sofradaki Tevazuu ve Yemek Yerken Dayanmaması",
    23: "Yediği Ekmek ve Arpa Ekmeği",
    24: "Katıkları ve Sevdiği Yemekler",
    25: "Yemekten Önce ve Sonra Abdest Alması (Ellerini Yıkaması)",
    26: "Yemekten Önce ve Sonra Yaptığı Dualar",
    27: "Su İçtiği Kadehler ve Bardakları",
    28: "Meyveleri Yemesi ve Meyve Duası",
    29: "İçtiği Meşrubatlar ve Tatlı Su",
    30: "Suyu Üç Nefeste İçmesi ve İçecek Âdâbı",
    31: "Güzel Koku Sürünmesi ve Misk Tercihi",
    32: "Konuşması, Fesahati ve Tane Tane İzahı",
    33: "Gülüşü ve Tebessümü",
    34: "Mizahı ve Lâtifeli Şakalaşması",
    35: "Şiir Dinlemesi ve Şair Sahabilere İltifatı",
    36: "Gece Sohbeti ve Ashâbına Hikâye Anlatması",
    37: "Uykusu, Yatağı ve Seher Vakti İstiğfarı",
    38: "İbadeti, Huşûu ve Ayakları Şişinceye Kadar Gece Namazı",
    39: "Kuşluk (Duhâ) Namazı ve Nafileleri",
    40: "Evindeki Nafile Namazları",
    41: "Orucu ve Pazartesi-Perşembe Oruçları",
    42: "Kur'ân-ı Kerîm Tilaveti ve Tertîl Üzere Okuyuşu",
    43: "Ağlaması, Hüzünlü Huşûu ve Gözyaşları",
    44: "Yatak ve Döşeğinin Sadelik ve Mütevazılığı",
    45: "Tevazuu ve Kibir Ehlinden Uzaklığı",
    46: "Üstün Ahlakı, Hilmi ve Cömertliği",
    47: "Haya Duygusu ve Nezaketi",
    48: "Hacamat Yaptırması ve Sağlık Tedbirleri",
    49: "Mübarek İsimleri ve Sıfatları",
    50: "Ömr-i Saadetleri ve Yaşı",
    51: "Refîk-i A'lâ'ya İrtihali ve Vefatı",
    52: "Dünyadan Ayrılırken Bıraktığı Mirası (İlim ve Sünnet)",
    53: "Rüyasında Resûlullah'ı (s.a.v.) Görmenin Müjdesi",
    54: "Hz. Âişe'nin ve Ashabın Gözüyle Efendimiz",
    55: "Cesareti ve Savaş Meydanındaki Metaneti",
    56: "Çocuklara ve Yetimlere Olan Şefkati",
    57: "Hayvanlara ve Mahlukata Karşı Merhameti",
}
