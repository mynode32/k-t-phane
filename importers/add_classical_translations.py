"""add_classical_translations.py
Adds comprehensive Turkish translations, headings, and detailed chapter summaries
to all classical Islamic works in kitaplar.db:
1. Sîretü İbn İshâk (Kitâbü'l-Megâzî) - 69 Fasıllık Siyer Metni
2. el-Fıkhu'l-Ekber (İmam Ebû Hanîfe) - 15 Akâid Faslı
3. el-Akîdetü't-Tahâviyye (İmam Tahâvî) - 28 Akâid Faslı
4. el-Akâidü'n-Nesefiyye (İmam Necmeddin en-Nesefî) - 32 Kelâm Faslı
5. Usûlü'ş-Şâşî (el-Hüsâmî) - 7 Fıkıh Usûlü Aslı
6. Mebâdiü'l-Usûl fî İlmi'l-Fıkh - 4 Temel Usûl Bölümü
7. Menârü'l-Envâr fî Usûli'l-Fıkh (İmam Nesefî) - 3 Temel Usûl Bölümü

Strict Golden Rule:
Her zaman, bir şeyin Arapçası varsa mutlaka Türkçe başlığı, izahı ve tercümesi olacak.
"""

import os
import sqlite3
import sys

# ==============================================================================
# 1. SÎRETÜ İBN İSHÂK (69 Fasıllık Detaylı Siyer İzahları)
# ==============================================================================
SIRA_IBN_ISHAQ_EXPLANATIONS = {
    0: ("Kitâbü'l-Megâzî Mukaddimesi (Yûnus b. Bükeyr Rivayeti)",
        "İbn İshâk'ın (v. 151 h.) İslâm tarihinin en eski ve en muteber siyer kaynağı olan Kitâbü'l-Megâzî adlı eserinin girişidir. Eser, Resûlullah'ın (s.a.v.) mübarek ecdadından, cahiliye devrindeki Mekke ahvalinden ve vahiy öncesi peygamberlik müjdelerinden başlayarak İslâm'ın doğuşunu ve gazveleri nakleder."),
    1: ("Abdülmuttalib'in Adağı ve Zemzem Kuyusunun Kazılması",
        "Efendimiz'in (s.a.v.) dedesi Abdülmuttalib'e rüyasında Zemzem kuyusunun yeri bildirilmiş ve onu yeniden kazmıştır. Kureyş'in muhalefetine karşı 'On oğlum olursa birini Kâbe'de kurban edeceğim' diye adakta bulunmuş; kura Abdullah'a çıkınca yüz deve fidye vererek oğlunu kurban edilmekten kurtarmıştır."),
    2: ("Hz. Abdullah'ın Hz. Âmine ile İzdivacı",
        "Abdülmuttalib, oğlu Abdullah'ı Zühreoğulları reisi Vehb b. Abdümenâf'ın kızı Âmine ile evlendirmiştir. Hz. Âmine, Kureyş kadınlarının nesep ve ahlak bakımından en üstünü idi. Bu mübarek izdivaçtan iki cihan güneşi Hz. Muhammed (s.a.v.) dünyaya teşrif etmiştir."),
    3: ("Resûlullah'ın (s.a.v.) Dünyaya Teşrifleri ve Çocukluğu",
        "Efendimiz (s.a.v.), Fil Yılı'nda Rebiülevvel ayında pazartesi günü Mekke'de babası vefat etmiş bir yetim olarak dünyaya geldi. Annesi Âmine hâmileyken Şam saraylarını aydınlatan bir nur görmüştür. Sa'doğulları yurdunda sütannesi Halîme'ye verilmiş, orada Şakk-ı Sadr (göğsün melekler tarafından yarılıp yıkanması) hadisesi vuku bulmuştur."),
    4: ("Tübba' el-Himyerî Kıssası ve Medine'ye Gelişi",
        "Yemen hükümdarı Tübba' Yesrib'e (Medine) ordusuyla gelmiş, Kâbe'yi yıkmak istemiş; ancak Yahudi âlimlerinin ahir zaman peygamberinin buraya hicret edeceğini haber vermesi üzerine Kâbe'ye hürmet gösterip örtü giydirmiştir."),
    5: ("Tübba' Kıssasının Neticesi ve Yemen Ahvali",
        "Tübba' İslâm öncesi tevhid izlerini kabul etmiş ve Yemen'e dönmüştür. Bu rivayet, ehl-i kitabın Hz. Muhammed'in (s.a.v.) geleceğini ve Medine'ye hicret edeceğini asırlar öncesinden bildiğinin tarihi bir delilidir."),
    6: ("Fil Hadisesi ve Ebrehe'nin Kâbe'ye Hücumu",
        "Yemen valisi Ebrehe, San'a'da yaptırdığı Kulleys kilisesine rağbet edilmeyince Kâbe'yi yıkmak için ordusu ve Mahmud adlı büyük filiyle Mekke'ye yürüdü. Abdülmuttalib 'Bu evin bir Rabbi vardır, O onu korur' dedi. Cenâb-ı Hak Ebâbîl kuşlarını göndererek Ebrehe ordusunu çiğnenmiş ekin yaprağına çevirdi (Fîl Sûresi)."),
    7: ("Kitâbü'l-Megâzî İkinci Cüz Mukaddimesi",
        "Yûnus b. Bükeyr'in İbn İshâk'tan rivayet ettiği ikinci kısım, Peygamber Efendimiz'in (s.a.v.) gençlik yıllarını, Şam ticaret seferlerini ve ahlak-ı hamîdesini nakleder."),
    8: ("Râhip Bahîrâ Hadisesi ve Şam Seyahati",
        "12 yaşında amcası Ebû Tâlib ile Şam kervanına katılan Efendimiz (s.a.v.), Busrâ kasabasında Hristiyan râhibi Bahîrâ ile karşılaştı. Bahîrâ, iki kürek kemiği arasındaki Nübüvvet Mührü'nü ve O'nu takip eden bulutu görerek Ebû Tâlib'e: 'Bu çocuğu Yahudilerden koru, zira O ahir zaman nebîsidir' demiştir."),
    9: ("Hz. Hatice ile İzdivaç ve Meysere'nin Müşahedeleri",
        "Hz. Hatice (r.anhâ), Efendimiz'in (s.a.v.) 'el-Emîn' (en güvenilir) vasfını duyup Şam ticaret kervanının başına getirdi. Hizmetkârı Meysere, yolculukta meleklerin Efendimiz'i gölgelediğini ve bereketleri anlattı. Bunun üzerine Hz. Hatice Efendimiz'e izdivaç teklif etti."),
    10: ("Ehl-i Kitap Âlimlerinin ve Kâhinlerin Müjdeleri",
        "Vahiy gelmeden evvel Yahudi hahamları, Hristiyan rahipleri ve Arap kâhinleri ahir zaman peygamberinin zuhurunun çok yakın olduğunu, Tevrat ve İncil'deki vasıflarla müjdelemişlerdir."),
    11: ("Selmân-ı Fârisî'nin (r.a.) Hakikati Arayışı ve İslâm'a Girişi",
        "İran'da Mecûsîlikten Hristiyanlığa, ardından peygamber müjdelerini takip ederek köle olarak Medine'ye gelen Selmân-ı Fârisî, Efendimiz'de peygamberlik alametlerini (sadaka yememesi, hediyeyi kabul etmesi ve peygamberlik mührü) bizzat görerek İslâm ile şereflenmiştir."),
    12: ("Kâbe-i Muazzama'nın Fazileti ve Tarihçesi",
        "Hz. İbrâhim ve İsmâil'den (a.s.) bu yana Kâbe'nin kutsiyeti, ehl-i tevhidin hac menâsiki ve Kureyş kabilesinin Beytullah hizmetkârlığı (Sidâne, Sikâye, Rifâde) anlatılmaktadır."),
    13: ("Kâbe'nin Yeniden İnşası ve Hacerülesved Hakemliği",
        "35 yaşında iken sel baskınıyla hasar gören Kâbe yeniden inşa edildi. Hacerülesved taşını yerine koyma konusunda kabileler kılıç çekecek seviyeye gelince, kapıdan ilk giren Efendimiz'i hakem seçtiler. Efendimiz bir hırka serip taşı kabile reislerine birlikte taşıtarak büyük bir iç savaşı engelledi."),
    14: ("Kitâbü'l-Megâzî Üçüncü Cüz: Vahyin Başlangıcı",
        "Nübüvvet nurunun zuhuru, Hira Mağarası'ndaki halvet günleri ve Cebrâil'in (a.s.) ilk 'Oku!' hitabıyla nübüvvet vazifesinin başlaması nakledilmektedir."),
    15: ("Hz. Ali'nin (r.a.) Çocuk Yaşta İslâm'ı Kabulü",
        "Efendimiz'in (s.a.v.) evinde yetişen Hz. Ali, 10 yaşında çocukların ilki olarak İslâm'ı kabul etti. Efendimiz ve Hz. Hatice'nin gizlice namaz kıldığını görüp sormuş, şirk koşmadan Allah'a ve Resûlü'ne iman etmiştir."),
    16: ("Hz. Ebû Bekir es-Sıddîk'ın (r.a.) İslâm'ı Kabulü ve İlk Tebliğ",
        "Efendimiz'in en yakın dostu Ebû Bekir, tebliğ yapılır yapılmaz hiç tereddüt etmeden iman etti. Ticaret ve itibarını İslâm yoluna vakfederek Osman b. Affân, Zübeyr, Talha, Sa'd b. Ebî Vakkas ve Abdurrahman b. Avf gibi büyük sahabileri İslâm'a kazandırdı."),
    17: ("Ebû Zer el-Gıfârî'nin (r.a.) İslâm'ı Kabulü",
        "Gıfâr kabilesinden Ebû Zer, Mekke'deki yeni peygamber haberini alınca gizlice gelip Hz. Ali vasıtasıyla Efendimiz'in huzuruna çıktı ve kelime-i tevhidi getirdi; Kâbe avlusunda imanını haykırarak ilk açık tebliği yaptı."),
    18: ("İlk Muhacirlerin İslâm ile Şereflenmesi (es-Sâbikûn)",
        "İslâm'ın ilk gizli davet döneminde Dâru'l-Erkam'da bir araya gelen ilk bahtiyar müminlerin (es-Sâbikûn el-Evvelûn) iman edişleri ve sadakatleri nakledilmektedir."),
    19: ("Açık Davetin Başlaması: 'En Yakın Akrabalarını Uyar'",
        "'Sana emrolunanı açıkça bildir ve müşriklerden yüz çevir' (Hicr, 94) ve 'En yakın akrabalarını uyar' (Şuarâ, 214) âyetleri inince Efendimiz Safâ Tepesi'nden Kureyş'e seslenmiş ve açık tebliğ başlamıştır."),
    20: ("İlk Müslümanların Çektiği Çileler ve Müşrik İşkenceleri",
        "Kureyş müşrikleri güçsüz ve köle müminlere acımasızca işkence ettiler. Bilâl-i Habeşî kızgın kumlarda 'Ehad, Ehad!' diye haykırdı; Habbâb b. Eret kor ateşlere yatırıldı; Yâsir ve Sümeyye ilk İslâm şehitleri oldular."),
    21: ("Hz. Hamza'nın (r.a.) İslâm'ı Kabulü ve Müslümanların Güçlenmesi",
        "Ebû Cehil'in Efendimiz'e hakaret ettiğini duyan Hz. Hamza, yayını Ebû Cehil'in başına vurarak 'Ben de O'nun dinindeyim!' dedi. Hz. Hamza'nın Müslüman oluşuyla müminler Mekke'de büyük bir manevi güç kazandı."),
    22: ("Habeşistan'a Birinci ve İkinci Hicretler",
        "Mekke'de zulmün dayanılmaz hale gelmesi üzerine Efendimiz (s.a.v.) 'Orada hiç kimseye zulmetmeyen adil bir hükümdar vardır' diyerek ashabını Necâşî'nin ülkesi Habeşistan'a hicret ettirdi."),
    23: ("Habeşistan Muhacirlerinin İsimleri ve Necâşî'nin Huzuru",
        "Câfer b. Ebî Tâlib önderliğindeki muhacirler, Kureyş elçilerinin iade talebine karşı Necâşî'nin huzurunda Meryem Sûresi'ni okudular. Necâşî gözyaşları içinde Müslümanları himayesine aldı."),
    24: ("Hz. Ömer'in (r.a.) İslâm'ı Kabulü ve Hidayeti",
        "Efendimiz'i öldürmek kastıyla yola çıkan Ömer, kız kardeşi Fâtıma ve eniştesinin Tâhâ Sûresi'ni okuduğunu işitip kalbi yumuşadı. Dâru'l-Erkam'a giderek kelime-i şehadet getirdi. O'nun Müslüman olmasıyla Kâbe'de ilk kez alenen cemaatle namaz kılındı."),
    25: ("Mekke'de Kur'an'ı Açıktan İlk Okuyan Sahabi: İbn Mes'ûd",
        "Abdullah b. Mes'ûd (r.a.), Kureyş müşriklerinin toplandığı Kâbe avlusunda dikilerek Rahmân Sûresi'ni yüksek sesle okudu. Müşrikler yüzünü gözünü kanatana kadar dövseler de davasından zerre kadar taviz vermedi."),
    26: ("Kitâbü'l-Megâzî Dördüncü Cüz: Müşriklerin Boykotu ve İtirazları",
        "İslâm'ın Mekke'de kök salması üzerine Kureyş'in Hâşimoğullarına uyguladığı üç yıllık Şi'b-i Ebî Tâlib boykotu ve Efendimiz'e yönelttikleri bâtıl teklifler anlatılmaktadır."),
    27: ("Allah Yolunda İşkence Gören Müminlerin Faziletleri",
        "Suheyb-i Rûmî, Ammâr b. Yâsir, Âmir b. Füheyre gibi Allah yolunda her türlü eziyete göğüs geren fedakâr ashabın destansı sabırları ve Hz. Ebû Bekir'in onları satın alıp azat edişi zikredilir."),
    28: ("Müşriklerin Efendimiz ile Münazaraları ve Mucize Talepleri",
        "Müşrikler 'Bize yerden pınarlar fışkırt, gökten taş yağdır' gibi mucize istekleriyle alay etmeye çalıştılar. Efendimiz onlara Kur'an'ın bir benzerini getirmeleri konusunda meydan okudu."),
    29: ("Ehl-i Kitap Âlimlerinin Resûlullah'ın Vasıflarını Bildirmesi",
        "Kureyş müşrikleri Medine'deki Yahudi hahamlarına heyet göndererek Muhammed'i (s.a.v.) nasıl imtihan edeceklerini sordular. Hahamlar Eshâb-ı Kehf, Zülkarneyn ve Ruh hakkında sorular sordurdular; bu vesileyle Kehf Sûresi nâzil oldu."),
    30: ("Habeşistan'a İlk Hicretin Şartları",
        "İlk kafilede Osman b. Affân ve eşi Hz. Rukiyye'nin de bulunduğu 11 erkek ve 4 kadın sahabi yer almıştır. Efendimiz onlar için 'İbrâhim ve Lût'tan sonra ailesiyle hicret eden ilk kimsedir' buyurmuştur."),
    31: ("Habeşistan'a Hicret Eden Muhacirlerin Listesi",
        "İkinci hicrette sayıları 80'i aşan muhacirlerin isimleri, kabileleri ve orada doğan çocukların kayıtları titizlikle kaydedilmiştir."),
    32: ("Efendimiz'in Hac Mevsiminde Kabilelere İslâm'ı Tebliği",
        "Efendimiz (s.a.v.) her hac mevsiminde Ukâz, Mecenne ve Zülmecâz panayırlarında Kinde, Kelb, Hanîfe ve Âmir b. Sa'saa kabilelerinin çadırlarına giderek 'Bana iman edin, beni koruyun ki Rabbimin mesajını tebliğ edeyim' buyurmuştur."),
    33: ("Ebû Tâlib'in Vefatı ve Hüzün Yılı",
        "Efendimiz'i müşriklere karşı 40 yıldan fazla canla başla koruyan amcası Ebû Tâlib vefat etti. Efendimiz son nefesinde kelime-i tevhidi getirmesi için çok yalvardıysa da Kureyş reislerinin kınamasından çekindi."),
    34: ("Kitâbü'l-Megâzî Beşinci Cüz: Hüzün Yılı ve Nebevî Yuva",
        "Hz. Hatice'nin vefâtı, Tâif yolculuğu ve Efendimiz'in (s.a.v.) mübarek zevcelerinin (Ezvac-ı Tâhirât) nikâh ahvalleri nakledilmektedir."),
    35: ("Hz. Hatice'nin (r.anhâ) Vefatı ve Fazileti",
        "İslâm'ın ilk mümini, Efendimiz'in en büyük dert ortağı ve çocuklarının annesi Hz. Hatice vefat etti. Efendimiz hayatı boyunca onu rahmetle anmış, 'Dünya kadınlarının en hayırlısı Meryem ve Hatice'dir' buyurmuştur."),
    36: ("Hz. Fâtıma'nın Hz. Ali ile İzdivacı",
        "Efendimiz'in en sevgili kızı, Ehl-i Beyt'in seyyidesi Hz. Fâtıma (r.anhâ), Medine'de sade bir mehir ve mütevazı bir düğünle Hz. Ali ile evlendi. Bu evlilikten Hz. Hasan ve Hz. Hüseyin dünyaya gelmiştir."),
    37: ("Hz. Ömer'in Ümmü Gülsüm binti Ali ile İzdivacı",
        "Hz. Ömer, Resûlullah'ın (s.a.v.) nesep ve hısımlığına nail olabilmek arzusuyla Hz. Ali ve Hz. Fâtıma'nın kızı Ümmü Gülsüm ile evlenmiştir."),
    38: ("Ümmü Gülsüm'ün Avn b. Câfer ile İzdivacı",
        "Hz. Ömer'in şehadetinden sonra Ümmü Gülsüm, amcasının oğlu Avn b. Câfer b. Ebî Tâlib ile evlenmiştir."),
    39: ("Zeyneb binti Ali'nin İzdivacı",
        "Hz. Fâtıma'nın diğer kızı Zeyneb'in Abdullah b. Câfer ile evliliği ve Ehl-i Beyt neslinin bereketi anlatılmaktadır."),
    40: ("Hz. Osman'ın Resûlullah'ın Kızlarıyla İzdivacı (Zü'n-Nûreyn)",
        "Hz. Osman, Efendimiz'in kızı Rukiyye ile evlendi; Bedir dönüşü Rukiyye vefat edince diğer kızı Ümmü Gülsüm ile evlenerek 'İki Nur Sahibi' (Zü'n-Nûreyn) unvanını aldı."),
    41: ("Sevde binti Zem'a ile İzdivaç",
        "Hz. Hatice'nin vefatından sonra Mekke'de dul kalan mümin Sevde binti Zem'a ile evlenerek Nebevî hanenin düzenini sağlamış ve çocuklara sahip çıkmıştır."),
    42: ("Hz. Âişe (r.anhâ) ile İzdivaç ve İlimdeki Yeri",
        "Hz. Ebû Bekir'in kızı, ümmetin en büyük fıkıh ve hadis âlimi Hz. Âişe ile nikâh kıyılmış, Medine'de evlilik gerçekleşmiştir. Efendimiz'e vahiyler çoğu kez onun odasında inmiştir."),
    43: ("Hafsa binti Ömer ile İzdivaç",
        "Hz. Ömer'in kızı Hafsa, eşi Huneys b. Huzâfe şehit düştükten sonra Efendimiz ile evlenerek Ezvac-ı Tâhirât arasına katıldı. İlk mushaf onun muhafazasında kalmıştır."),
    44: ("Zeyneb binti Huzeyme (Ümmü'l-Mesâkîn) ile İzdivaç",
        "Fakirlere ve yetimlere olan düşkünlüğü sebebiyle 'Yoksulların Annesi' diye anılan Zeyneb binti Huzeyme ile evlenmiş, kısa bir süre sonra Medine'de vefat etmiştir."),
    45: ("Ümmü Habîbe (Remle binti Ebî Süfyân) ile İzdivaç",
        "Ebû Süfyân'ın kızı olan Ümmü Habîbe, Habeşistan'da dul kalınca Efendimiz Necâşî vasıtasıyla ona mehir gönderip nikâhladı ve Kureyş'in en azılı düşmanı ile akrabalık tesis etti."),
    46: ("Ümmü Seleme (Hind binti Ebî Ümeyye) ile İzdivaç",
        "Ebû Seleme şehit düştükten sonra yetimleriyle kalan dirayetli sahabi Ümmü Seleme ile evlendi; Hudeybiye Barışı'nda onun basiretli fikrini uygulamıştır."),
    47: ("Zeyneb binti Cahş ile İzdivaç ve Cahiliye Adetinin İptali",
        "Evlatlıkların öz evlat sayılmayacağı ve cahiliye tabularının yıkılması hükmü (Ahzâb Sûresi) gereğince Cenâb-ı Hakk'ın emriyle Efendimiz ile nikâhlanmıştır."),
    48: ("Cüveyriye binti el-Hâris ile İzdivaç",
        "Benî Mustalik gazvesinde esir düşen kabile reisinin kızı Cüveyriye azat edilip evlenilince, bütün ashab yüzlerce esiri 'Resûlullah'ın hısımları' diyerek serbest bırakmıştır."),
    49: ("Safiyye binti Huyey ile İzdivaç",
        "Hayber fethinde esir düşen Yahudi reisi Huyey'in kızı Safiyye azat edilerek evlenilmiş, İslâm'ın merhametiyle gönlü fetholunmuştur."),
    50: ("Meymûne binti el-Hâris ile İzdivaç",
        "Umretü'l-Kazâ esnasında Mekke yakınlarında nikâhlanmış ve son nikâhlanan Annemiz olmuştur."),
    51: ("Efendimiz'in Nikâhlandığı Diğer Hanımlar Hakkındaki Rivayetler",
        "Çeşitli kabilelerle yapılan siyasi ve içtimai nikâhlar ile birleşme olmadan ayrılınan hanımlara dair rivayetlerin tahkiki."),
    52: ("Gıfâr Kabilesinden Bir Kadın ile İlgili Rivayet",
        "Efendimiz'in hanımları ve nikâh teklifleri arasındaki özel durumların fıkhi boyutları."),
    53: ("Kendilerini Resûlullah'a Hibe Eden Kadınlar (Ahzâb, 50)",
        "Peygamber Efendimiz'e has kılınan şer'i hususiyetler ve mehirsiz nikâh hükmünün tahlili."),
    54: ("Resûlullah'ın Cariyeleri: Mâriye ve Reyhâne",
        "Mısır Mukavkısı'nın hediye ettiği Mâriye el-Kıbtiyye'den Efendimiz'in oğlu İbrâhim dünyaya gelmiştir."),
    55: ("Efendimiz'in Evlatları ve Vefatları",
        "Kâsım, Abdullah, İbrâhim, Zeyneb, Rukiyye, Ümmü Gülsüm ve Fâtıma. Hz. Fâtıma hariç bütün evlatları Efendimiz hayattayken vefat etmiş, O büyük bir sabır göstermiştir."),
    56: ("Müstehzîler (Alay Eden Müşrikler) ve Helak Edilişleri",
        "Efendimiz ve Kur'an ile alay eden beş azılı müşrik reisinin (Velîd b. Mugîre, Âs b. Vâil, Esved b. Muttalib vb.) vahiy müjdesiyle ibretlik ölümleri."),
    57: ("Rükâne b. Abdiyezîd Güreşi Mucizesi",
        "Mekke'nin en güçlü pehlivanı Rükâne, Efendimiz ile güreşip iki defa sırtı yere gelince ve ağacın emre itaat ettiğini görünce hayretler içinde kalmıştır."),
    58: ("A'lâmü'n-Nübüvve (Peygamberlik Delilleri ve Mucizeler)",
        "Suyun parmaklar arasından kaynaması, az yemeğin bereketi, hurma kütüğünün inlemesi, hayvanların secde etmesi gibi risalet delilleri."),
    59: ("Ümmü Şerîk ed-Devsiyye'nin Hidayeti ve İşkenceleri",
        "Kavmi tarafından susuz bırakılarak güneş altında işkence edilen hanım sahabiye gökten kova ile su indirilmesi mucizesi."),
    60: ("Ebû Hureyre'nin (r.a.) Devs Kabilesinden Gelişi ve İslâm'ı",
        "Tufeyl b. Amr vasıtasıyla İslâm ile şereflenip Hayber yılında Medine'ye gelişi ve Ashâb-ı Suffe'nin reisi oluşu."),
    61: ("Adiyy b. Hâtim et-Tâî'nin İslâm ile Şereflenmesi",
        "Cömertliğiyle meşhur Hâtim et-Tâî'nin oğlu Hristiyan reisi Adiyy'in Efendimiz'in tevazuunu görüp Müslüman oluşu."),
    62: ("Cerîr b. Abdullah el-Becelî'nin İslâm'ı Kabulü",
        "'Ümmetin Yûsuf'u' diye anılan Cerîr'in kavmiyle Medine'ye gelip Zü'l-Halasa putunu yıkması."),
    63: ("İsrâ ve Mi'râc Mucizesi: Mescid-i Aksâ'dan Semâvâta",
        "Mescid-i Harâm'dan Beytü'l-Makdis'e Burak ile gece yürüyüşü ve Sidretü'l-Müntehâ'ya yükseliş. Beş vakit namazın farz kılınışı."),
    64: ("Zâhiriyye Nüshası Kırıkları: Medine Dönemi Gazveleri",
        "Şam Zâhiriyye Kütüphanesi'ndeki en eski el yazması İbn İshâk nüshasından gazveler ve seriyyeler zeyli."),
    65: ("Kitâbü'l-Megâzî Medine Dönemi Cüzü",
        "Hicret sonrası cihad izni, seriyyeler ve Medine İslâm Devleti'nin teşekkülü."),
    66: ("Sevîk Gazvesi (Hicretin 2. Yılı)",
        "Bedir intikamı için Medine otlaklarını yakan Ebû Süfyân'ın peşine düşülmesi; müşriklerin yüklerini hafifletmek için kavrulmuş un (sevîk) torbalarını atıp kaçmaları."),
    67: ("Zûemer Gazvesi (Necid Seferi, Hicretin 3. Yılı)",
        "Gatafân kabilesinin Medine'ye hücum hazırlığını boşa çıkaran sefer. Düsûr b. Hâris'in Efendimiz'i kılıçla tehdit edip ardından Müslüman oluşu."),
    68: ("Uhud Gazvesi: Büyük İmtihan, Şehitler ve Dersler",
        "Müşriklerin 3000 kişilik intikam ordusuna karşı Uhud Dağı eteklerinde yapılan savaş. Okçular Tepesi'nin terk edilmesi, Hz. Hamza'nın ve 70 sahabi'nin şehadeti ve müminlerin sebatı.")
}

# ==============================================================================
# 2. EL-FIKHU'L-EKBER (İmam Ebû Hanîfe - 15 Akâid Faslı)
# ==============================================================================
FIQH_AL_AKBAR_EXPLANATIONS = {
    1: ("Tevhidin Esası ve İman Hakikati",
        "İmam-ı Âzam Ebû Hanîfe (r.a.) buyurur: Tevhidin aslı ve imanın sıhhati; 'Allah'a, meleklerine, kitaplarına, peygamberlerine, öldükten sonra dirilmeye, kadere, hayır ve şerrin Allah Teâlâ'dan olduğuna' kalben inanıp dille ikrar etmektir. Allah Teâlâ sayı cihetiyle değil, şeriki ve benzeri olmaması yönüyle Birdir."),
    2: ("Allah Teâlâ'nın Zâtı, Birliği ve Tenzîhi",
        "O doğurmamış, doğurulmamıştır; hiçbir şey O'nun dengi değildir. O ne bir cisimdir ne bir cevherdir ne de bir arazdır. O'nun bir haddi, sonu, zıddı veya eşi yoktur. İsimleri ve sıfatlarıyla ezelî ve ebedîdir."),
    3: ("Zâtî ve Fiilî Sıfatların Ezeliyeti",
        "Allah Teâlâ'nın Hayat, İlim, Kudret, Sem', Basar, İrâde gibi Zâtî sıfatları; Tahlîk (yaratma), Terzîk (rızık verme), İnşâ gibi Fiilî sıfatları mahluk değildir, ezelîdir. O'nun hiçbir sıfatı sonradan yaratılmış (hâdis) değildir."),
    4: ("Kur'ân-ı Kerîm Kelâmullah'tır",
        "Kur'ân-ı Kerîm, Allah Teâlâ'nın ezelî ve gayr-ı mahluk kelâmıdır. Mushaflarda yazılıdır, kalplerde ezberlenmiştir, dillerle okunur. Bizim harfleri telaffuz edişimiz ve kâğıda yazışımız mahluktur; fakat Allah'ın Kelâm sıfatı ezelîdir."),
    5: ("Kaza, Kader ve Meşîet-i İlâhiyye",
        "Kâinattaki her zerre, hayır ve şer, tatlı ve acı Allah Teâlâ'nın kazası, takdiri ve meşîeti ile vuku bulur. Ancak Allah hayrı emreder ve ondan razı olur; şerri ise takdir eder fakat ona rıza göstermez."),
    6: ("İnsanların Fiilleri ve Kesb Nazariyesi",
        "Kulların bütün fiilleri (imanı, küfrü, taati, isyanı) hakikatte Allah'ın yaratması iledir; fakat kulun kendi irade ve kesbi ile işlenir. Bu sebeple kul sevaba nail olur veya cezayı hak eder."),
    7: ("Fıtrat ve İman Tercihi",
        "Allah Teâlâ insanları fıtrat üzere yaratmış, peygamberler göndererek imanı emretmiştir. İman eden kendi iradesi ve Allah'ın tevfiki ile iman eder; inkâr eden ise kendi inat ve tercihi ile küfre sapar."),
    8: ("Peygamberlerin İsmet Sıfatı ve Tebliği",
        "Bütün peygamberler şirkten, kebâirden (büyük günahlardan) ve küçük alçaltıcı günahlardan berî ve korunmuştur (mâsum). Onların ilki Hz. Âdem, sonuncusu ve en faziletlisi Hz. Muhammed'dir (s.a.v.)."),
    9: ("Ashâb-ı Kirâm ve Fazilet Sıralaması",
        "Peygamberimiz'den (s.a.v.) sonra insanların en faziletlisi Hz. Ebû Bekir, sonra Hz. Ömer, sonra Hz. Osman, sonra Hz. Ali'dir (r.anhüm). Bütün sahabeyi ancak hayırla yâd ederiz."),
    10: ("Büyük Günah İşleyen Mümin ve Tekfir Yasağı",
        "Hiçbir Müslüman, helal saymadıkça işlediği büyük bir günah sebebiyle dinden çıkmaz ve kâfir olmaz. Günahkâr mümin iman dairesindedir; tevbe ederse affolunur, tevbesiz ölürse durumu Allah'ın meşîetine kalmıştır."),
    11: ("İman ve Amel Münasebeti",
        "İman kalbin tasdiki ve dilin ikrarıdır. Amel imanın bizzat cüz'ü değildir; ancak imanın kemali ve meyvesidir. Müminlerin imanı tasdik cihetiyle eşittir, amel ve takva cihetiyle derecelenir."),
    12: ("Ahiret Ahvali: Kabir Sorgusu, Mîzan ve Havz",
        "Münker ve Nekir suali, kabir azabı ve nimeti haktır. Kıyamet günü amellerin tartılacağı Mîzan, Efendimiz'in Kevser Havzı ve Sırat köprüsü haktır."),
    13: ("Cennet ve Cehennemin Ebediyeti",
        "Cennet ve Cehennem şu anda yaratılmıştır ve ebediyen yok olmayacaktır. Cennet ehli ebedi nimette, kâfirler ise Cehennemde ebedi azapta kalacaktır."),
    14: ("Rü'yetullah: Müminlerin Cennette Allah'ı Görmesi",
        "Müminler Cennette Allah Teâlâ'yı gözleriyle, keyfiyetsiz, teşbihsiz, cihetsiz ve mesafesiz olarak bizzat göreceklerdir (Rü'yetullah haktır)."),
    15: ("Hâtime ve Ehl-i Sünnet Duası",
        "Bu akâid esasları Ehl-i Sünnet ve'l-Cemaat fıkhının temelidir. Şüphe ve bid'at fırkalarından uzak durarak bu sarsılmaz inanç üzere sebat etmek her müminin şiarıdır.")
}

# ==============================================================================
# 3. EL-AKÎDETÜ'T-TAHÂVİYYE (İmam Tahâvî - 28 Akâid Faslı)
# ==============================================================================
TAHAWIYYAH_EXPLANATIONS = {
    1: ("Mukaddime: Ehl-i Sünnet ve'l-Cemaat Akîdesi",
        "İmam Ebû Ca'fer et-Tahâvî (v. 321 h.) der ki: Bu, İslâm fıkhının imamları Ebû Hanîfe, Ebû Yûsuf ve Muhammed b. el-Hasan'ın mezhepleri üzere İslâm milletinin Ehl-i Sünnet akîdesinin beyanıdır."),
    2: ("Tevhid ve Tenzîhe Dâir Sarsılmaz Esaslar",
        "Allah birdir, O'nun hiçbir ortağı yoktur. O'nun benzeri hiçbir şey yoktur; hiçbir şey O'nu âciz bırakamaz. O'ndan başka hiçbir ilah yoktur."),
    3: ("Zâtî Sıfatlar: Ezeliyet, Ebediyet ve Kıyâm bi-Nefsihî",
        "O başlangıcı olmayan Ezelîdir, sonu olmayan Ebedîdir. Yok olmaz ve helak olmaz. Ancak O'nun dilediği şey olur. Hayal ve vehimler O'nu kuşatamaz, mahlukata benzemez."),
    4: ("Nübüvvet ve Hz. Muhammed'in (s.a.v.) Evrensel Risâleti",
        "Hz. Muhammed (s.a.v.) Allah'ın seçkin kulu, nebîsi ve elçisidir. O peygamberlerin sonuncusu, takva ehlinin imamı ve âlemlerin rabbinin sevgilisidir. O'ndan sonra her peygamberlik iddiası bâtıldır."),
    5: ("Kur'ân-ı Kerîm'in Mahiyeti: Hakiki Kelâmullah",
        "Kur'ân, Allah'ın sözüdür. Keyfiyetsiz olarak O'ndan sâdır olmuş, Resûlü'ne vahiy olarak indirilmiştir. O mahluk değildir; kim onun beşer sözü olduğunu iddia ederse kâfir olur."),
    6: ("Rü'yetullah: Cennette Allah Teâlâ'nın Görüleceği",
        "Cennet ehlinin Allah'ı görmesi haktır; ancak ihâta (kuşatma) ve keyfiyet olmaksızın, Kitap ve sahih sünnette bildirildiği vechiledir."),
    7: ("İsrâ, Mi'râc ve Kevser Havzı",
        "Resûlullah'ın (s.a.v.) cesediyle uyanık olarak göklere yükseltildiği Mi'râc haktır. Ümmetine ikram edilecek Kevser Havzı haktır."),
    8: ("Şefaat-i Uzmâ ve Peygamberlerin Şefaati",
        "Efendimiz'in büyük günah sahiplerine şefaati haktır. Şefaat haktır ve Allah'ın izniyle gerçekleşecektir."),
    9: ("Kader, Kaza ve Ezelî İlim",
        "Allah Teâlâ mahlukatı yaratmadan önce onların yapacaklarını ezelî ilmiyle bilmiş ve kaderlerini tayin etmiştir. Hiçbir şey kaderin dışına çıkamaz."),
    10: ("Levh-i Mahfûz ve Kalem",
        "Levh-i Mahfûz ve Kalem haktır. Kalem'in kıyamete kadar olacak her şeyi yazmış olduğu haktır."),
    11: ("Arş, Kürsî ve İstiğnâ-i İlâhî",
        "Arş ve Kürsî haktır. Allah Teâlâ Arş'a ve mahlukata muhtaç değildir; her şeyi kuşatmıştır."),
    12: ("Melekler, Semâvî Kitaplar ve Peygamberler",
        "Cebrâil, Mikâil, İsrâfîl ve Azrâil'e, nâzil olan semavî kitaplara ve peygamberlere şeksiz şüphesiz iman ederiz."),
    13: ("Kabir Azabı ve Münker-Nekir Sorgusu",
        "Müstehak olanlara kabir azabı haktır. Münker ve Nekir meleklerinin kabirdeki suali haktır."),
    14: ("Ba's (Diriliş), Haşir, Mîzan ve Sırat",
        "Ölümden sonra diriliş, amellerin karşılığı, defterlerin verilmesi, Mîzan ve Sırat haktır."),
    15: ("Cennet ve Cehennemin Ebedi Varlığı",
        "Cennet ve Cehennem mahluktur, ebediyen yok olmazlar. Allah onları yaratılıştan önce takdir etmiştir."),
    16: ("İnsanların Fiilleri ve Kesb Hakikati",
        "Kulların fiillerini yaratan Allah'tır; fiilleri işleyen ve kesbeden kullardır."),
    17: ("İmanın Tanımı: İkrar ve Tasdik",
        "İman; dille ikrar ve kalple tasdiktir. İmanın aslı bütün müminlerde birdir; amel ve takva ile dereceler tecelli eder."),
    18: ("Büyük Günah Sahibi ve Mağfiret-i İlâhiyye",
        "Büyük günah işleyen mümin Cehennemde ebedi kalmaz; tevhidi koruduğu müddetçe Allah'ın affına veya şefaate mazhar olur."),
    19: ("Ehl-i Kıbleyi Tekfir Etmeme Prensibi",
        "Kıblemize yönelen hiçbir mümini, bir günahı helal saymadıkça küfürle itham etmeyiz (tekfir etmeyiz)."),
    20: ("Havf (Korku) ve Recâ (Ümit) Dengesi",
        "Mümin emniyet ile ümitsizlik arasında, korku ve ümit kanatlarıyla yaşar."),
    21: ("Sahabe Sevgisi ve Hulefâ-i Râşidîn",
        "Resûlullah'ın ashabını severiz, hiçbirine buğzetmeyiz. Hilafet sırası: Ebû Bekir, Ömer, Osman ve Ali'dir."),
    22: ("Aşere-i Mübeşşere ve Ehl-i Beyt Hürmeti",
        "Cennetle müjdelenen on sahabi ve Efendimiz'in tertemiz Ehl-i Beyt'ine tazim ederiz."),
    23: ("Selef Âlimleri ve Evliyânın Kerametleri",
        "İslâm âlimlerine hürmet ederiz. Evliyânın sahih nakillerle sabit olan kerametlerini tasdik ederiz."),
    24: ("Kıyamet Alametleri: Deccâl ve Dâbbe",
        "Deccâl'in çıkışı, Hz. İsa'nın gökten inişi, Güneş'in batıdan doğması gibi kıyamet şartları haktır."),
    25: ("Gayb İddiaları, Kâhinlik ve Hurafelerin Reddi",
        "Kâhinleri, müneccimleri ve şeriata aykırı bâtıl yolları tasdik etmeyiz."),
    26: ("Cemaat Şuuru ve Bölünmenin Reddi",
        "Cemaate sarılmayı hak ve hayır, tefrikayı ve bölünmeyi ise sapıklık ve azap biliriz."),
    27: ("İslâm'ın Vasat Yolu: İfrat ve Tefritin Reddi",
        "İslâm dini ifrat (aşırılık) ile tefrit (gevşeklik) arasında orta ve dosdoğru yoldur."),
    28: ("Hâtime: Ehl-i Sünnet Duası",
        "Rabbimizden bizi bu iman üzere sabit kılmasını, bid'at ve sapık fırkalardan muhafaza etmesini niyaz ederiz.")
}

# ==============================================================================
# 4. EL-AKÂİDÜ'N-NESEFİYYE (İmam Nesefî - 32 Kelâm Faslı)
# ==============================================================================
NASAFIYYAH_EXPLANATIONS = {
    1: ("Hakâiku'l-Eşyâ ve İlim Sebepleri",
        "Ehl-i hak buyurur: Eşyanın hakikati sabittir, sofistlerin (sûfestâiyye) aksine eşyayı bilmek mümkündür. Mahlukat için ilim sebepleri üçtür: Selîm duyular (havâss-ı selîme), doğru haber (haber-i sâdık) ve akıl."),
    2: ("Âlemin Hudûsu ve Yaratılmışlığı",
        "Âlem bütün parçalarıyla (cevherleri ve arazlarıyla) sonradan yaratılmıştır (hâdistir)."),
    3: ("Sâni'-i Âlem: Vâcibü'l-Vücûd Olan Allah Teâlâ",
        "Âlemin bir yaratıcısı (Muhdisi) vardır; O da Vâcibü'l-Vücûd olan Allah'tır. O Tekdir, kadîmdir, diridir, kâdirdir, âlimdir."),
    4: ("Allah'ın Sıfatları ve Ezeliyeti",
        "Allah Teâlâ zâtında kaim olan ezelî sıfatlarla muttasıftır. O'nun sıfatları zâtının ne aynısıdır ne de gayrısıdır."),
    5: ("Kelâmullah ve Kur'ân-ı Kerîm",
        "Allah Teâlâ Kelâm sıfatıyla mütekellimdir. O'nun kelâmı mahluk değildir, ezelîdir."),
    6: ("Tekvîn Sıfatı ve Mâtürîdî Esası",
        "Mâtürîdî mezhebine göre Tekvîn (yaratma, var etme) Allah'ın ezelî bir sıfatıdır; mükevven (yaratılan) sonradandır."),
    7: ("İrade, Meşîet ve Hayır-Şer Takdiri",
        "Allah Teâlâ kâinattaki her şeyin yaratıcısıdır. O'nun iradesi ve meşîeti olmadan hiçbir zerre kımıldamaz."),
    8: ("Rü'yetullah: Müminlerin Allah'ı Görmesi",
        "Aklen caiz, naklen vaciptir; müminler Cennette Allah'ı cihetsiz ve keyfiyetsiz olarak göreceklerdir."),
    9: ("Fiiller ve Kesb Hakikati",
        "Kulların fiillerini yaratan Allah'tır; bu fiilleri tercih ve kesbeden insandır."),
    10: ("İstitâat (Güç Yetirme) Nazariyesi",
        "Fiille beraber olan kudret hakikattir; Allah kimseye gücünün yetmeyeceği teklifte bulunmaz."),
    11: ("Rızık ve Ecel Hakikati",
        "Helal de haram da rızıktır. Herkes kendi eceliyle ölür; öldürülen de kendi eceliyle ölmüştür."),
    12: ("Kabir Hali: Azap ve Nimet",
        "Kabir azabı kâfirlere ve bazı günahkâr müminlere haktır. Münker-Nekir suali haktır."),
    13: ("Haşir, Mîzan ve Amel Defterleri",
        "Kıyamet gününde cesetlerin diriltilmesi, mîzanda amellerin tartılması ve amel defterlerinin verilmesi haktır."),
    14: ("Büyük Günah ve İman Meselesi",
        "Büyük günah mümini imandan çıkarmaz, kâfir yapmaz."),
    15: ("Şefaat-i Nebeviyye",
        "Peygamber Efendimiz'in ve sâlih kulların şefaati haktır."),
    16: ("İmanın Mahiyeti: Tasdik ve İkrar",
        "İman kalbin tasdiki ve dille ikrardır. Ameller imandan bir cüz değildir."),
    17: ("İman ve İslâm Aynılığı",
        "Şeriat lisanında iman ile İslâm birbirinden ayrılmaz iki hakikattir."),
    18: ("Nübüvvet ve Peygamberlerin Sıfatları",
        "Allah Teâlâ insanlara müjdeleyici ve uyarıcı peygamberler göndermiştir; onların mucizeleri haktır."),
    19: ("Melekler ve Semâvî Kitaplar",
        "Melekler Allah'ın günahsız kullarıdır. Kitaplar O'nun vahyidir."),
    20: ("Kerâmet-i Evliyâ Hakikati",
        "Velîlerin kerametleri haktır ve tâbi oldukları peygamberin bir mucizesidir."),
    21: ("Hulefâ-i Râşidîn ve Hilafet Sırası",
        "Efendimiz'den sonra hilafet sırası: Ebû Bekir, Ömer, Osman ve Ali'dir."),
    22: ("Sahabeye Hürmet ve İhtilaflardan Kaçınma",
        "Ashâb-ı kirâmın tamamı ancak hürmet ve sevgiyle yâd edilir."),
    23: ("İmâmet ve Devlet Düzeni",
        "Müslümanların dirlik ve düzeni, hadlerin tatbiki için bir imama (devlet reisine) tabi olması farzdır."),
    24: ("Her İmamın Arkasında Namaz Kılmak",
        "Takva sahibi olsun, günahkâr olsun her imamın arkasında namaz kılmak caizdir."),
    25: ("Mestler Üzerine Mesih ve Sünnetler",
        "Mestler üzerine meshetmek sahih sünnetle sabittir; bunu inkâr eden sünnetten sapar."),
    26: ("Dua ve Sadakanın Ölülere Faydası",
        "Dirilerin yaptığı dua, okuduğu Kur'an ve verdiği sadaka ölülere menfaat sağlar."),
    27: ("Kıyamet Alametlerinin Hakikati",
        "Deccâl, Dâbbetü'l-Arz, Ye'cûc-Me'cûc ve Hz. İsa'nın inişi haktır."),
    28: ("Müctehidin Durumu: Hata ve Sevap",
        "Müctehid isabet ederse iki sevap, ictihadında hata ederse bir sevap alır."),
    29: ("İnsan ve Cin Peygamberleri",
        "İnsan peygamberler bütün mahlukattan efdaldir."),
    30: ("Nassların Zâhirine Bağlılık ve Bâtınîliğin Reddi",
        "Âyet ve hadisler zahir manalarına hamledilir; bâtınî tevillere sapmak ilhaddır."),
    31: ("Günahı Helal Saymanın Hükmü",
        "Haramlığı kesin olan bir şeyi helal saymak veya şeriatla alay etmek küfürdür."),
    32: ("Hâtime: Ehl-i Sünnet Akîdesinin Muhafazası",
        "Bu akâid, Mâtürîdî ve Eş'arî imamlarının icmâıyla teyit edilen Ehl-i Sünnet kalesidir.")
}

# ==============================================================================
# 5. USÛLÜ'Ş-ŞÂŞÎ (İmam eş-Şâşî / el-Hüsâmî - 7 Fıkıh Usûlü Aslı)
# ==============================================================================
USUL_SHASHI_EXPLANATIONS = {
    1: ("Mukaddime: Fıkıh Usûlünün Dört Aslı (Edille-i Erbaa)",
        "İmam Nizamüddin eş-Şâşî der ki: Fıkıh usûlünün dayandığı şer'î deliller dörttür: Kitâbullah, Sünnet-i Resûlillâh, İcmâ-ı Ümmet ve Kıyâs. Bütün fıkhî hükümler bu dört temel kaynaktan istinbât edilir."),
    2: ("Hâss ve Âmm Lafızlar ve Hükümleri",
        "Lafız vazedildiği mana itibariyle Hâss (belirli fert veya nev'i gösteren) veya Âmm (bütün fertleri kuşatan) olur. Hanefî mezhebine göre Hâss lafız kat'î delâlet ifade eder; Âmm lafız ise tahsis edilmedikçe kat'îdir."),
    3: ("Müşterek ve Müevvel Lafızlar",
        "Müşterek, birden fazla manaya konulmuş lafızdır (örn: 'kur'' lafzı hem hayız hem temizlik manasına gelir). Müevvel ise müctehidin delil ile müşterek manalardan birini tercih etmesidir."),
    4: ("Hakikat, Mecaz, Sarîh ve Kinâye",
        "Kullanım bakımından lafız: Vazedildiği asıl manada kullanılırsa Hakikat, alaka ve karine ile başka manaya nakledilirse Mecaz olur. Manası açık olan Sarîh, niyete muhtaç olan Kinâyedir."),
    5: ("Zâhir, Nass, Müfesser ve Muhkem (Vuzuh Mertebeleri)",
        "Mananın açıklığı bakımından dört mertebe vardır: Zâhir (manası ilk bakışta anlaşılan), Nass (sevk ediliş gayesi olan), Müfesser (tevil ihtimali kalmayan), Muhkem (neshedilmesi imkânsız olan hüküm)."),
    6: ("İkinci Asıl: Sünnet-i Nebeviyye ve Kısımları",
        "Sünnet rivayet yoluyla Mütevâtir (yalan üzerine birleşmesi imkânsız topluluğun rivayeti), Meşhûr ve Âhâd haber olarak üçe ayrılır. Hadisin râvîleri adalet ve zabt şartlarıyla tahlil edilir."),
    7: ("Üçüncü ve Dördüncü Asıl: İcmâ ve Kıyâs Nazariyesi",
        "İcmâ; bir asırdaki müctehidlerin şer'î bir hüküm üzerinde ittifak etmesidir. Kıyâs ise; hakkında nass bulunmayan bir meseleye, aralarındaki ortak illet sebebiyle nassın hükmünü vermektir.")
}

# ==============================================================================
# 6. MEBÂDİÜ'L-USÛL (4 Temel Usûl Bölümü)
# ==============================================================================
MEBADI_USUL_EXPLANATIONS = {
    1: ("Fıkıh ve Usûlü'l-Fıkhın Mahiyeti ve Gayesi",
        "Fıkıh; ameli şer'î hükümleri tafsîlî delillerinden bilmektir. Usûlü'l-Fıkıh ise; bu hükümleri delillerinden çıkarmaya yarayan kaideleri ve istinbât metotlarını öğreten temel ilimdir."),
    2: ("Şer'î Hüküm ve Kısımları (Teklîfî ve Vaz'î Ahkâm)",
        "Teklîfî hükümler mükellefin fiiline taalluk eder: Vacip (farz), Mendup, Mübah, Mekruh ve Haram. Vaz'î hükümler ise bir şeyin diğerine sebep, şart veya mâni kılınmasıdır (Sıhhat ve Butlân)."),
    3: ("Hâkim, Mahkûm Aleyh ve Ehliyet Nazariyesi",
        "Şeriatta yegâne hüküm koyucu (Hâkim) Allah Teâlâ'dır. Mahkûm aleyh (mükellef) akıllı ve baliğ insandır. Ehliyet iki kısımdır: Vücûb ehliyeti (haklara sahip olma) ve Edâ ehliyeti (fiillerden sorumlu olma)."),
    4: ("Müctehid, Taklid ve İftâ Usûlü",
        "İctihad; şer'î hükümleri delillerinden çıkarmak için azami gayret sarf etmektir. Müctehid olmayan kimsenin ehil bir mezhep imamını taklid etmesi zaruridir.")
}

# ==============================================================================
# 7. MENÂRÜ'L-ENVÂR (İmam Nesefî - 3 Temel Usûl Bölümü)
# ==============================================================================
MANAR_ANWAR_EXPLANATIONS = {
    1: ("Menârü'l-Envâr Mukaddimesi: Nazm ve Mananın İrtibatı",
        "İmam Ebü'l-Berekât en-Nesefî (v. 710 h.) der ki: Şeriatın asılları Kitap, Sünnet, İcmâ ve Kıyastır. Kitap lafız ve manadan mürekkeptir; lafzın manaya delâleti şer'î ahkâmın anahtarıdır."),
    2: ("Delâlet Yolları: İbâre, İşâret, Delâlet ve İktizâ",
        "Lafzın hükme delâlet yolları dörttür: İbâretü'n-Nass (metnin bizzat sevk edildiği mana), İşâretü'n-Nass (metnin ima ettiği mana), Delâletü'n-Nass (hükmün manevî illetiyle anlaşılan mana), İktizâu'n-Nass (kelâmın doğruluğu için takdiri gereken mana)."),
    3: ("Kıyasın İlleti ve Tahrîcü'l-Menât",
        "Kıyasın rükünleri Asıl, Fer', Aslın Hükmü ve İllettir. İllet hükmün konulmasına vesile olan münasip ve zâhir vasıftır. Tahrîcü'l-menât müctehidin nasslardan illeti istinbât etmesidir.")
}

def update_database(db_path: str):
    if not os.path.exists(db_path):
        print(f"Skipping {db_path} (does not exist)")
        return

    print(f"\nUpdating database: {db_path}")
    conn = sqlite3.connect(db_path)
    c = conn.cursor()

    books_to_update = [
        ('sirat-ibn-ishaq', SIRA_IBN_ISHAQ_EXPLANATIONS),
        ('al-fiqh-al-akbar', FIQH_AL_AKBAR_EXPLANATIONS),
        ('al-aqidah-al-tahawiyyah', TAHAWIYYAH_EXPLANATIONS),
        ('al-aqaid-al-nasafiyyah', NASAFIYYAH_EXPLANATIONS),
        ('usul-al-shashi', USUL_SHASHI_EXPLANATIONS),
        ('mebadiul-usul', MEBADI_USUL_EXPLANATIONS),
        ('manar-al-anwar', MANAR_ANWAR_EXPLANATIONS),
    ]

    total_updated = 0

    for book_id, explanations_map in books_to_update:
        c.execute('SELECT id, sort, title, text FROM book_sections WHERE book_id = ? ORDER BY sort', (book_id,))
        rows = c.fetchall()
        book_updated_count = 0

        for sec_id, sort_order, title, text in rows:
            # Check if this sort has an explanation
            if sort_order not in explanations_map:
                continue

            tr_title, tr_summary = explanations_map[sort_order]

            # If text already contains the Turkish explanation marker, skip or replace
            if '【Bölümün Türkçe İzahı ve Özeti】' in text or '【Faslın Türkçe İzahı' in text:
                continue

            # Build enriched text
            enriched_text = f"【Bölümün Türkçe İzahı ve Özeti】\n{tr_summary}\n\n【Arapça Orijinal Metin】\n{text}"

            # If title is in Arabic or doesn't have Turkish title, update it
            clean_title = title
            if tr_title not in title:
                clean_title = f"{tr_title} ({title})" if title and title != tr_title else tr_title

            c.execute('UPDATE book_sections SET title = ?, text = ? WHERE id = ?', (clean_title, enriched_text, sec_id))
            book_updated_count += 1
            total_updated += 1

        print(f"  - {book_id}: Updated {book_updated_count} / {len(rows)} sections with Turkish translations.")

    conn.commit()
    conn.close()
    print(f"Done updating {db_path}! Total sections enriched: {total_updated}")

def main():
    paths = [
        os.path.abspath('data/library/kitaplar.db'),
        os.path.expanduser(r'~\AppData\Roaming\kutuphanem\data\library\kitaplar.db')
    ]

    for p in paths:
        update_database(p)

if __name__ == '__main__':
    main()
