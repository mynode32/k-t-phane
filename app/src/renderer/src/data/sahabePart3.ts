import type { SahabeProfile } from './sahabeTypes'

const CLASSICAL_CORE = [
  'İbn Hacer, el-İsâbe',
  'İbnü’l-Esîr, Üsdü’l-Gâbe',
  'Zehebî, Siyeru A‘lâmi’n-Nübelâ',
  'İbn Sa‘d, et-Tabakâtü’l-Kübrâ'
]

export const SAHABE_PART_3: SahabeProfile[] = [
  // --- KOMUTANLAR & KAHRAMANLAR (Devam: 5) ---
  {
    id: 'cafer-bin-ebi-talib',
    name: 'Ca‘fer b. Ebî Tâlib',
    nameAr: 'جعفر بن أبي طالب',
    epithet: 'Ca‘fer-i Tayyâr · Zü’l-Cenâhayn · Ebü’l-Mesâkîn',
    category: 'komutan',
    tags: ['Habeşistan Sözcüsü', 'Mûte Şehidi', 'Fakirlerin Babası', 'Ehl-i Beyt'],
    lifespan: 'M. 590 – H. 8 / M. 629 (Mûte / Ürdün)',
    conversion: 'İlk Müslümanlardan (Dârülerkam öncesi)',
    tribe: 'Kureyş — Benî Hâşim (Hz. Ali’nin ağabeyi, Resûlullah’ın amcaoğlu)',
    oneLiner: 'Habeşistan Necâşîsi huzurunda İslam’ı tarihî bir belâgatle savunan, yoksulların babası ve Mûte’de sancağı düşürmemek için iki kolunu feda eden “Tayyâr” kahraman.',
    quote: {
      text: 'Ey hükümdar! Biz cahiliye içinde yaşayan, putlara tapan, ölü eti yiyen, komşuluk hakkını çiğneyen ve güçlünün zayıfı ezdiği bir toplumduk; ta ki Allah bize doğruluğunu, emanetini ve iffetini bildiğimiz bir peygamber gönderinceye kadar.',
      context: 'Habeşistan Necâşîsi Ashame’nin sarayında Kureyş elçilerine karşı yaptığı tarihî savunmadan'
    },
    sections: {
      lifeAndIslam:
        'Hz. Ali’den on yaş büyük ağabeyi olan Ca‘fer b. Ebî Tâlib, Mekke’de kıtlık yıllarında amcası Hz. Abbâs’ın himayesinde yetişti. İslam’ın en erken günlerinde eşi Esmâ bint Umeys ile birlikte Müslüman oldu; o gün babası Ebû Tâlib onu Resûlullah’ın (s.a.v.) solunda namaz kılarken görünce “Amcaoğlunun kanadını destekle!” demişti.\n\nMekke’de işkenceler dayanılmaz hâle gelince İkinci Habeşistan Hicreti kafilesinin sözcüsü ve lideri olarak seksen küsur Müslümanla yola çıktı. Kureyş, Müslümanları geri getirmek için diplomatik dehasıyla tanınan Amr b. Âs’ı hediyelerle Necâşî’nin sarayına yolladığında, Ca‘fer müthiş bir vakar ve belâgatle İslam’ın ahlâk devrimini anlattı; ardından Meryem sûresinin Hz. Îsâ ve Hz. Meryem’i anlatan ilk âyetlerini okuyunca Necâşî ve piskoposlar gözyaşlarına boğuldu ve Kureyş elçileri eli boş döndü.',
      historicalRole:
        'Tam on üç yıl boyunca Habeşistan’da ilk İslam diasporasını ayakta tuttu; Necâşî’nin İslam’a kalbinin ısınmasında başrol oynadı. Hicrî 7’de Hayber Kalesi’nin fethedildiği gün Medine’ye ulaştı; Resûlullah (s.a.v.) koşup iki gözünün arasından öptü ve “Hayber’in fethine mi yoksa Ca‘fer’in gelişine mi daha çok sevineceğimi bilemiyorum!” buyurdu.\n\nMedine’ye dönüşünden sadece bir yıl sonra Hicrî 8’de Bizans sınırındaki **Mûte Savaşı**’na ikinci komutan olarak çıktı. Birinci komutan Zeyd b. Hârise şehit olunca atından inip sancağı eline aldı; önce sağ kolu kesildi, sancağı sol eline aldı; sol kolu da kesilince sancağı pazularıyla göğsüne bastırıp düşürmeden elliden fazla ön yara alarak şehit oldu. Resûlullah (s.a.v.) Medine’de minberden gözleri yaşlı hâlde Mûte’yi anbean haber verdi ve Allah’ın Ca‘fer’e kesilen iki kolu yerine cennette uçacağı iki kanat verdiğini müjdeledi.',
      scholarlyLegacy:
        'Ca‘fer’in Habeşistan sarayında yaptığı konuşma, İslam davet metodolojisi ve dinler arası diplomatik diyalog literatürünün (İbn İshâk, İbn Hişâm, İbn Sa‘d) en temel metnidir. Ayrıca Resûlullah’ın (s.a.v.) Hayber’den dönüşünde ona hediye olarak öğrettiği **Tesbih Namazı** rivayeti (Ebû Dâvûd, Tirmizî) fıkıh ve nafile ibadet kitaplarında onun adıyla anılır. Oğlu Abdullah b. Ca‘fer de İslam tarihinin cömertliğiyle meşhur büyük sahabe gençlerinden biri oldu.',
      characterAndLegacy:
        'Resûlullah (s.a.v.) ona “Sen hem suretinle hem ahlâkınla bana en çok benzeyen insansın” buyurmuştu. Ebû Hureyre’nin şahitliğiyle, Suffe’deki yoksul ilim talebelerini en çok gözeten, evinde yemek kalmasa bile boş tencereyi veya yağ tulumunu getirip sıyırarak açlarla paylaşan şefkatli gönlü sebebiyle **“Ebü’l-Mesâkîn” (Fakirlerin Babası)** diye anılırdı. Şehadet haberi geldiğinde Peygamber Efendimiz “Ca‘fer’in ailesi için yemek yapın, zira onları meşgul eden büyük bir acı başlarına geldi” buyurdu; bu söz İslam toplumunda **taziye evine yemek götürme sünnetinin** başlangıcı oldu.'
    },
    milestones: [
      { period: 'M. 614–615', title: 'Habeşistan Hicreti ve Necâşî Konuşması', detail: 'Meryem sûresini okuyarak Kureyş’in iade planını bozdu ve muhacirlere on üç yıllık güvenli yurt sağladı.' },
      { period: 'H. 7 / M. 628', title: 'Hayber Günü Medine’ye Kavuşma', detail: 'Resûlullah’ın (s.a.v.) “Hayber’e mi Ca‘fer’e mi sevineyim?” taltifiyle karşılandı.' },
      { period: 'H. 8 / M. 629', title: 'Mûte’de Şehadeti ve “Tayyâr” Müjdesi', detail: 'İki kolu kesilmesine rağmen sancağı bırakmadı ve “Zü’l-Cenâhayn” (iki kanatlı) unvanını aldı.' }
    ],
    hadithSearchTerms: ['Ca‘fer', 'Cafer', 'جعفر بن أبي طالب'],
    relatedIds: ['ali', 'zeyd-bin-harise', 'halid-bin-velid', 'amr-bin-as', 'ebu-hureyre'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'cafer-b-ebu-talib'
  },
  {
    id: 'zeyd-bin-harise',
    name: 'Zeyd b. Hârise',
    nameAr: 'زيد بن حارثة',
    epithet: 'Hıbbu Resûlullah (Peygamber’in Sevgilisi) · Kur’an’da İsmi Geçen Tek Sahabe',
    category: 'komutan',
    tags: ['Kur’an’da İsmi Geçen', 'Sevgili Dost', 'Tâif Yoldaşı', 'Mûte Başkomutanı'],
    lifespan: 'M. 581 – H. 8 / M. 629 (Mûte / Ürdün)',
    conversion: 'İlk 4 Müslümandan biri (âzatlı kölelerin ilki)',
    tribe: 'Kelb Kabilesi (Kudâa)',
    oneLiner: 'Kur’an-ı Kerîm’de açıkça ismi zikredilen tek sahabe (Ahzâb 33/37), Resûlullah’ı (s.a.v.) öz ailesine tercih eden vefa abidesi ve Mûte’nin ilk başkomutanı.',
    quote: {
      text: 'Ben senin yanında kalmaya hiç kimseyi tercih etmem; sen bana hem anne hem baba yerindesin.',
      context: 'Kendisini bulup götürmek için Mekke’ye gelen öz babası Hârise’ye karşı Resûlullah’ı (s.a.v.) seçtiğinde'
    },
    sections: {
      lifeAndIslam:
        'Aslen hür bir Arap kabilesi olan Kelb’e mensupken sekiz yaşlarında annesiyle akraba ziyaretine giderken uğradığı baskında esir düştü ve Ukâz panayırında satıldı. Hz. Hatice’nin yeğeni Hakîm b. Hizâm tarafından alınıp Hz. Hatice’ye, onun tarafından da Resûlullah’a (s.a.v.) hediye edildi. Yıllar sonra babası Hârise ve amcası Kâ‘b izini sürüp fidye ödeyerek onu almaya geldiklerinde, Resûlullah (s.a.v.) hiçbir fidye istemeden Zeyd’i muhayyer bıraktı; Zeyd ise Peygamber’in eşsiz şefkatini görüp özgürlüğü ve öz ailesini bırakarak O’nun yanında kalmayı seçti.\n\nBu vefa karşısında Resûlullah (s.a.v.) onu Kâbe’nin avlusuna çıkarıp “Şahit olun, Zeyd artık hürdür” diyerek âzat etti. İlk vahiy geldiğinde Hz. Hatice, Hz. Ali ve Hz. Ebû Bekir’le birlikte ilk dört Müslüman arasına girdi.',
      historicalRole:
        'Hüzün Yılı’nda Resûlullah (s.a.v.) Tâif’e davete çıktığında yanındaki tek yol arkadaşı Zeyd’di; Tâif halkı taş yağdırdığında başını ve bedenini Peygamber’e kalkan yapıp ağır yaralar aldı. Medine’de Bedir, Uhud, Hendek, Hudeybiye ve Hayber’e katıldı; Resûlullah (s.a.v.) onu tam dokuz ayrı seriyyeye komutan tayin etti — Hz. Âişe “Resûlullah (s.a.v.) Zeyd’i hangi birliğe gönderse mutlaka komutan yapardı; sağ kalsaydı halef bırakabilirdi” demiştir.\n\nHicrî 8’de Bizans sınırındaki **Mûte Savaşı**’nda aralarında Ca‘fer ve Hâlid b. Velîd’in de bulunduğu üç bin kişilik ordunun ilk başkomutanı olarak tayin edildi; mızrak darbeleri altında sancağı son nefesine kadar elinden bırakmadan şehit oldu.',
      scholarlyLegacy:
        'Zeyd b. Hârise, **Kur’an-ı Kerîm’de açıkça özel ismi geçen tek sahabe**dir (**Ahzâb 33/37**). Cahiliye döneminde evlatlıklar öz evlat gibi görülüp kendi babalarının soyadları siliniyordu; Ahzâb 4–5 ve 37. âyetlerle evlatlıkların öz babalarının adıyla çağrılması (“Zeyd b. Hârise”) ve evlatlık hukukunun nesep bağını değiştirmediği ilkesi bizzat Zeyd’in hayatı üzerinden İslam aile hukukuna kalıcı olarak yerleşti. Ayrıca Hz. Peygamber’in dadısı Ümmü Eymen’le evliliğinden genç komutan **Üsâme b. Zeyd** dünyaya geldi.',
      characterAndLegacy:
        'Bir zamanlar köle pazarında satılan bir çocuğun, İslam’ın insan onuru ve liyakat ölçüsü sayesinde Kureyş’in en asil liderlerinin başına başkomutan yapılması ve Resûlullah’ın (s.a.v.) “Hıbbu Resûlullah” (Peygamber’in sevgilisi) unvanını taşıması, İslam tarihindeki en güçlü eşitlik mesajıdır. Şehadet haberi geldiğinde kızı ağlayarak Resûlullah’ın (s.a.v.) kucağına koşmuş, Peygamber Efendimiz de hıçkırarak ağlayıp “Bu, dostun dostuna duyduğu hasrettir” buyurmuştur.'
    },
    milestones: [
      { period: 'M. 600’ler', title: 'Özgürlük ve Vefa Seçimi', detail: 'Öz babasına karşı Resûlullah’ı (s.a.v.) seçti ve Kâbe’de âzat edildi.' },
      { period: 'M. 610', title: 'İlk Dört Müslümandan Biri', detail: 'Vahyin ilk günlerinde iman eden âzatlıların ilki oldu.' },
      { period: 'M. 620', title: 'Tâif Yolculuğunda Canlı Kalkan', detail: 'Taş yağmuruna karşı Resûlullah’ı (s.a.v.) koruyarak başından ağır yaralandı.' },
      { period: 'H. 5 / M. 627', title: 'Ahzâb Sûresi 37. Âyet', detail: 'Adı bizzat Kur’an-ı Kerîm’e geçerek evlatlık hukukunun belirlenmesine vesile oldu.' },
      { period: 'H. 8 / M. 629', title: 'Mûte Başkomutanlığı ve Şehadeti', detail: 'Dokuz seriyye komutanlığının ardından Mûte’de ilk komutan olarak şehit düştü.' }
    ],
    hadithSearchTerms: ['Zeyd b. Hârise', 'Zeyd bin Harise', 'زيد بن حارثة'],
    relatedIds: ['usame-bin-zeyd', 'cafer-bin-ebi-talib', 'halid-bin-velid', 'hatice', 'hamza'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'zeyd-b-harise'
  },
  {
    id: 'usame-bin-zeyd',
    name: 'Üsâme b. Zeyd',
    nameAr: 'أسامة بن زيد',
    epithet: 'el-Hıbbu’bnü’l-Hıbb (Sevgilinin Sevgili Oğlu · 18 Yaşındaki Başkomutan)',
    category: 'komutan',
    tags: ['Genç Sahabe', '18 Yaşında Başkomutan', 'Liyakat', 'Mekke Fethi', '128 Hadis'],
    lifespan: 'M. 614 – H. 54 / M. 674 (Medine / Cürf)',
    conversion: 'İslam’ın içinde doğup büyüdü',
    tribe: 'Kelb Kabilesi (Zeyd b. Hârise ve Ümmü Eymen’in oğlu)',
    oneLiner: 'Henüz 18 yaşındayken Hz. Ebû Bekir ve Hz. Ömer’in de yer aldığı Şam ordusuna Resûlullah (s.a.v.) tarafından başkomutan tayin edilen gençlik ve liyakat sembolü.',
    quote: {
      text: 'Onun komutanlığına dil uzatıyorsanız, daha önce babasının komutanlığına da dil uzatmıştınız. Allah’a yemin olsun ki o komutanlığa kesinlikle layıktır ve bana insanların en sevgililerindendir.',
      context: 'Hz. Peygamber’in (s.a.v.) vefatından birkaç gün önce hasta hâlde minbere çıkıp Üsâme’nin komutanlığını savunduğu tarihî hutbesinden'
    },
    sections: {
      lifeAndIslam:
        'Resûlullah’ın (s.a.v.) çok sevdiği Zeyd b. Hârise ile Peygamber Efendimiz’e annelik eden dadısı Ümmü Eymen’in oğlu olarak Mekke’de doğdu. Hâne-i Saâdet’te büyüdü; Peygamber Efendimiz bir dizine torunu Hz. Hasan’ı, diğer dizine Üsâme’yi oturtup “Allah’ım, ikisine de rahmet et; zira ben ikisini de çok seviyorum!” diye dua ederdi. Mekke Fethi günü Resûlullah (s.a.v.) şehre girerken devesinin terkisine Üsâme’yi almış, Kâbe’nin içine de Bilâl-i Habeşî ve Osman b. Talha ile birlikte onu sokmuştur.',
      historicalRole:
        'Huneyn Savaşı’nda saflar bir an dağılınca Resûlullah’ın (s.a.v.) yanında sebat eden sekiz-on kişilik çekirdek grupta yer aldı. Hayatındaki en büyük tarihî dönüm noktası Hicrî 11. yılın Safer ayında yaşandı: Resûlullah (s.a.v.), babasının şehit düştüğü Bizans sınırına (Belkâ) gidecek orduya henüz **on sekiz yaşındaki** Üsâme’yi başkomutan atadı; ordunun içinde ilk muhacirler ve Hz. Ömer gibi ulu sahabeler vardı.\n\nYaşının küçüklüğüne dair fısıltılar çıkınca Resûlullah (s.a.v.) ateşli hastalığına rağmen minbere çıkıp gençliğin ve liyakatin statüden üstün olduğunu ilan etti. Peygamber’in vefatı üzerine bazı sahabeler orduyu ertelemeyi teklif ettiyse de Hz. Ebû Bekir “Resûlullah’ın bağladığı sancağı asla çözmem!” diyerek Üsâme ata binmişken kendisi yaya yürüyüp onu uğurladı. Üsâme seferi kırk günde tek bir kayıp vermeden tam başarıyla tamamladı ve Arabistan’daki isyancılara İslam devletinin ayakta olduğunu gösterdi.',
      scholarlyLegacy:
        'Üsâme b. Zeyd’den **128 hadis** rivayet edilmiştir (15’i müttefekun aleyhtir). Bu hadislerin en meşhurlarından ikisi İslam hukuku ve ahlâkı açısından temel ilkeler taşır: (1) Savaşta kelime-i şehadet getiren bir kişiyi “korkudan söyledi” zannıyla öldürdüğünde Resûlullah’ın (s.a.v.) “Kalbini yarıp baktın mı? Kıyamet günü Lâ ilâhe illallah gelince ne yapacaksın?” diye onu şiddetle ikaz etmesi — bu olay İslam hukukunda **zâhire göre hükmetme ve tekfir yasağının** temel delilidir. (2) Mahzûmlu soylu bir kadının hırsızlık cezasında aracılık yapmak isteyince Peygamber’in “Kızım Fâtıma bile çalsa elini keserdim” buyurarak **kanun önünde mutlak eşitliği** ilan etmesidir.',
      characterAndLegacy:
        'Hz. Ömer halife olduğunda dîvan maaşlarını belirlerken Üsâme’ye kendi oğlu Abdullah b. Ömer’den daha fazla maaş bağladı ve “Çünkü Resûlullah (s.a.v.) Üsâme’yi senden, babasını da babandan daha çok severdi” dedi. Hz. Osman’ın şehadeti sonrası çıkan iç çatışmalarda Peygamber’in “Lâ ilâhe illallah diyene kılıç çekme” uyarısına sadık kalıp tarafsız kaldı ve Vâdilkurâ’ya çekilerek ibadetle meşgul oldu; Hicrî 54’te Medine’de vefat etti.'
    },
    milestones: [
      { period: 'H. 8 / M. 630', title: 'Mekke Fethi ve Huneyn Sebatı', detail: 'Resûlullah’ın (s.a.v.) terkisinde Mekke’ye girip Kâbe’de namaz kıldı, Huneyn’de safı terk etmedi.' },
      { period: 'H. 11 / M. 632', title: '18 Yaşında Başkomutanlık', detail: 'Hz. Ömer’in de yer aldığı Bizans seferine başkomutan atandı ve seferi zaferle tamamladı.' },
      { period: 'H. 13–23', title: 'Hz. Ömer Döneminde İtibar', detail: 'Peygamber sevgisinin hatırası olarak dîvanda en üst dereceden hürmet gördü.' },
      { period: 'H. 54 / M. 674', title: 'Medine’de Vefatı', detail: 'Fitneden uzak, 128 hadislik miras bırakarak altmış yaşlarında vefat etti.' }
    ],
    hadithSearchTerms: ['Üsâme b. Zeyd', 'Üsame', 'أسامة بن زيد'],
    relatedIds: ['zeyd-bin-harise', 'ebu-bekir', 'omer', 'bilal-i-habesi', 'abdullah-bin-omer'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'usame-b-zeyd'
  },
  {
    id: 'amr-bin-as',
    name: 'Amr b. Âs',
    nameAr: 'عمرو بن العاص',
    epithet: 'Dâhiyetü’l-Arab (Arapların Siyaset Dehası) · Mısır Fatihi',
    category: 'komutan',
    tags: ['Mısır Fatihi', 'Diplomasi', 'Fustat', 'Umman Elçisi', 'Siyaset Dehası'],
    lifespan: 'M. 580 – H. 43 / M. 664 (Fustat / Mısır)',
    conversion: 'Hicretin 8. yılı başı (Hâlid b. Velîd ve Osman b. Talha ile)',
    tribe: 'Kureyş — Benî Sehm',
    oneLiner: 'Arapların en keskin diplomat ve stratejistlerinden biri; Umman’ın İslam’a girmesini sağlayan, Mısır’ı fethedip Fustat şehrini ve Afrika’nın ilk büyük camiini kuran büyük komutan.',
    quote: {
      text: 'Ey Amr, bilmez misin ki İslam kendisinden önceki bütün günahları, hicret kendisinden öncekileri, hac da kendisinden öncekileri silip süpürür!',
      context: 'Amr b. Âs biat ederken geçmiş günahlarının affını şart koşunca Resûlullah’ın (s.a.v.) verdiği müjde'
    },
    sections: {
      lifeAndIslam:
        'Hitabeti, ikna kabiliyeti ve keskin siyasi zekâsıyla Cahiliye devrinde Kureyş’in dış ilişkilerini yürüten seçkin bir diplomat ve tüccardı. Habeşistan Necâşîsi Ashame ile yakın dostluğu vardı; ancak Kureyş adına Müslüman muhacirleri geri istemeye gittiğinde Necâşî’nin Hz. Peygamber’in hak peygamber olduğuna dair kesin şahitliği kalbinde derin bir iz bıraktı.\n\nHendek sonrası Kureyş’in artık yenildiğini görüp Hicrî 8. yılın başında kendi iradesiyle yola çıktı; yolda Hâlid b. Velîd ve Osman b. Talha ile buluşup Medine’ye vardı. Resûlullah’a (s.a.v.) elini uzattıktan sonra “Geçmiş günahlarımın affedilmesi şartıyla biat ediyorum” deyince Peygamber Efendimiz İslam’ın bütün geçmişi sildiğini müjdeledi.',
      historicalRole:
        'Müslüman olduktan sadece birkaç ay sonra Resûlullah (s.a.v.) onu aralarında Hz. Ebû Bekir, Hz. Ömer ve Ebû Ubeyde’nin de bulunduğu **Zâtüsselâsil Seriyyesi**’ne başkomutan tayin etti. Ardından Umman’a elçi ve vali gönderildi; hikmetli diplomasisiyle Umman hükümdarları Ceyfer ve Abd’ın ve tüm bölgenin barışla Müslüman olmasını sağladı.\n\nHz. Ebû Bekir ve Hz. Ömer dönemlerinde Filistin cephesinde Ecnâdeyn ve Yermük zaferlerine katıldı; Gazze, Nablus ve Kudüs çevresini fethetti. Asıl büyük eseri **Mısır’ın fethi**dir (H. 19–21): Hz. Ömer’i ikna edip dört bin kişilik öncü kuvvetle Mısır’a girdi, Zübeyr b. Avvâm’ın takviyesiyle Babilon Kalesi’ni ve İskenderiye’yi fethetti. Nil kıyısında bugünkü Kahire’nin temeli olan **Fustat** şehrini ve Afrika’nın ilk büyük camii olan Amr b. Âs Camii’ni inşa etti; Nil ile Kızıldeniz arasındaki kadim Emîrü’l-Mü’minîn Kanalı’nı açtırarak Mısır’dan Medine’ye gemilerle tahıl sevkiyatını başlattı.',
      scholarlyLegacy:
        'Amr b. Âs’tan 39 hadis rivayet edilmiştir (Sahîh-i Müslim, Ebû Dâvûd ve Müsned’de). Zâtüsselâsil seferinde soğuk bir gecede cünüp olduğunda hastalanma endişesiyle gusül yerine **teyemmüm** alıp cemaate namaz kıldırması ve Nisâ 29 (“Kendinizi tehlikeye atıp öldürmeyin”) âyetini delil göstermesi, Resûlullah (s.a.v.) tarafından tebessümle onaylanmış ve fıkıh kitaplarında zaruret/teyemmüm ictihadının en meşhur delili olmuştur. Ayrıca oğlu **Abdullah b. Amr b. Âs**, Peygamber’in izniyle hadisleri bizzat yazıya geçiren (*es-Sahîfetü’s-Sâdıka*) ilk büyük hadis âlimlerinden biridir.',
      characterAndLegacy:
        'Kriz anlarındaki soğukkanlılığı ve idari zekâsıyla “Arapların dört büyük dâhisinden biri” sayıldı; Mısır’da Bizans baskısı altında ezilen Kıptî Hristiyanlara din özgürlüğü ve vergi adaleti tanıyarak halkın güvenini kazandı. Siyasi hayatındaki Sıffîn ve Hakem Olayı gibi çalkantılı süreçlere rağmen vefat döşeğinde derin bir Allah korkusu ve tevbeyle ağlayarak “Hayatım üç aşamadan geçti: En çok korktuğum günler İslam öncesiydi; en çok huzur bulduğum günler Resûlullah’ın (s.a.v.) yanındayken idi; şimdi ise ahirete giderken halim ne olacak bilmiyorum!” demesi, Zehebî ve Müslim’de ibretle nakledilir.'
    },
    milestones: [
      { period: 'H. 8 / M. 629', title: 'İslam’a Giriş ve Zâtüsselâsil', detail: 'Hâlid b. Velîd ile Müslüman olup kısa sürede ordu komutanı tayin edildi.' },
      { period: 'H. 8–11', title: 'Umman’ın İslam’a Kazandırılması', detail: 'Hikmetli elçiliğiyle Umman halkının barış içinde Müslüman olmasını sağladı.' },
      { period: 'H. 13–15', title: 'Filistin Fetihleri ve Yermük', detail: 'Ecnâdeyn ve Yermük meydan savaşlarında kilit komutanlık yaptı.' },
      { period: 'H. 19–21', title: 'Mısır’ın Fethi ve Fustat Şehri', detail: 'Mısır’ı fethedip Fustat’ı, Amr Camii’ni ve Nil-Kızıldeniz su yolunu kurdu.' },
      { period: 'H. 43 / M. 664', title: 'Mısır’da Vefatı', detail: 'Ramazan bayramı gecesi Fustat’ta vefat edip Mukattam eteklerine defnedildi.' }
    ],
    hadithSearchTerms: ['Amr b. Âs', 'Amr bin As', 'عمرو بن العاص'],
    relatedIds: ['halid-bin-velid', 'zubeyr-bin-avvam', 'omer', 'cafer-bin-ebi-talib'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'amr-b-as'
  },
  {
    id: 'ebu-ducane',
    name: 'Ebû Dücâne (Simâk b. Hareşe)',
    nameAr: 'أبو دجانة سماك بن خرشة',
    epithet: 'Kırmızı Sarıklı Yiğit · Peygamber Kılıcının Hakkını Veren Sahabe',
    category: 'komutan',
    tags: ['Ensar', 'Uhud Destanı', 'Yemâme', 'Gönül Temizliği', 'Cesaret'],
    lifespan: 'Medine – H. 12 / M. 633 (Yemâme)',
    conversion: 'Medine döneminde (Hicret öncesi/sırası)',
    tribe: 'Hazrec — Benî Sâide (Ensar)',
    oneLiner: 'Uhud’da Resûlullah’ın (s.a.v.) “Bu kılıcın hakkını kim verir?” çağrısına talip olan, sırtını oklara siper edip Peygamber’i koruyan ve kalbinde hiçbir Müslümana kin taşımayan ensar yiğidi.',
    quote: {
      text: 'Benim Allah katında en çok güvendiğim iki amelim vardır: Beni ilgilendirmeyen boş işlerde konuşmam ve kalbimde hiçbir Müslümana karşı zerre kadar kin veya haset beslemem.',
      context: 'Hasta yatağında yüzünün nurla parladığını gören ziyaretçilere verdiği meşhur cevap'
    },
    sections: {
      lifeAndIslam:
        'Medineli Hazrec kabilesinin Benî Sâide kolundan gelen Simâk b. Hareşe, meşhur künyesi Ebû Dücâne ile tanındı. Hicret’te Resûlullah (s.a.v.) onu Utbe b. Gazvân ile kardeş yaptı. Savaş meydanına çıkarken başına “ölüm sarığı” diye bilinen kırmızı bir bez bağlar ve vakur bir yürüyüşle düşman saflarına yürürdü; Resûlullah (s.a.v.) onun bu yürüyüşünü görünce “Bu, Allah’ın şu savaş meydanı dışında asla sevmediği bir yürüyüştür” buyurdu.',
      historicalRole:
        'Bedir Savaşı’nda ön saflarda yer aldı. Asıl ölümsüz destanını **Uhud Savaşı**’nda (H. 3) yazdı: Savaş öncesi Resûlullah (s.a.v.) elindeki kılıcı kaldırıp “Bunun hakkını vermek üzere kim alır?” diye sordu. Hz. Ömer ve Zübeyr gibi büyük yiğitler talip olduysa da Peygamber vermedi; Ebû Dücâne “Hakkı nedir yâ Resûlallah?” diye sordu. “Eğilinceye kadar düşmana vurmaktır!” cevabını alınca kılıcı teslim aldı ve müşrik saflarını baştan sona yardı. Hatta düşman kadınlarını kışkırtan Hind bint Utbe’nin karşısına çıkıp kılıcını kaldırmışken “Resûlullah’ın (s.a.v.) kılıcını bir kadına yakıştıramam” diyerek kılıcını indirdi.\n\nSavaş tersine döndüğünde ise Resûlullah’ın (s.a.v.) üzerine eğilip sırtını canlı kalkan yaptı; sırtına onlarca ok saplanmasına rağmen tek bir kez kımıldamadan Peygamber’i korudu. Hicrî 12’de **Yemâme Savaşı**’nda Müseylime’nin “Ölüm Bahçesi” denilen yüksek surlarını aşmak için arkadaşlarına “Beni kalkanların üzerine koyup içeri atın!” dedi; aşağı düşünce bacağı kırıldığı hâlde kapıya kadar çarpışıp sürgüyü açtı, İslam ordusunu içeri aldı ve orada şehit oldu.',
      scholarlyLegacy:
        'Ebû Dücâne, siyer ve megâzî literatüründe (İbn Hişâm, Vâkıdî, İbn Sa‘d, Sahîh-i Müslim) **savaş ahlâkı (sivillere/kadınlara dokunmama), emre sadakat ve gönül temizliği (selîm kalp)** bahislerinin sembol ismidir. Sahîh-i Müslim’deki “Uhud kılıcı” rivayeti onun cesaretini ve Resûlullah’a (s.a.v.) bağlılığını doğrudan Enes b. Mâlik kanalıyla ölümsüzleştirmiştir.',
      characterAndLegacy:
        'Dışarıdan bakıldığında savaş meydanlarının en gözü pek aslanı olan Ebû Dücâne, iç dünyasında kimsenin gıybetini etmeyen, boş sözden sakınan ve gönlünde hiçbir Müslümana kin tutmayan dupduru bir kalbe sahipti. Hem Uhud’da hem Yemâme’de gösterdiği fedakârlıkla ensarın yüz akı olarak tarihe geçti.'
    },
    milestones: [
      { period: 'H. 2 / M. 624', title: 'Bedir Gazvesi', detail: 'Kırmızı sarığıyla İslam ordusunun öncü savaşçıları arasında yer aldı.' },
      { period: 'H. 3 / M. 625', title: 'Uhud’da Peygamber Kılıcı ve Canlı Siper', detail: 'Kılıcın hakkını verip düşman saflarını yardı; ardından sırtını oklara siper ederek Peygamber’i korudu.' },
      { period: 'H. 12 / M. 633', title: 'Yemâme Sur Destanı ve Şehadeti', detail: 'Kırık bacakla bahçe kapısını içeriden açarak zaferin kilidini kırdı ve şehit oldu.' }
    ],
    hadithSearchTerms: ['Ebû Dücâne', 'Ebu Dücane', 'أبو دجانة'],
    relatedIds: ['hamza', 'nesibe-bint-kab', 'halid-bin-velid', 'musab-bin-umeyr', 'enes-bin-malik'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ebu-ducane'
  },

  // --- İLİM, KUR'AN & HADİS ÖNCÜLERİ (İlk 5: İbn Mes'ûd, İbn Abbâs, Zeyd b. Sâbit, Übey b. Kâ'b, Muâz b. Cebel) ---
  {
    id: 'abdullah-bin-mesud',
    name: 'Abdullah b. Mes‘ûd',
    nameAr: 'عبد الله بن مسعود',
    epithet: 'Kâbe’de Açıktan İlk Kur’an Okuyan · Kûfe Fıkıh Mektebinin Kurucusu',
    category: 'ilim',
    tags: ['Kur’an Hâfızı', 'Kûfe Fıkhı', 'Hanefî Ekolünün Kökü', '848 Hadis', 'İlk 6 Müslüman'],
    lifespan: 'M. ~595 – H. 32 / M. 653 (Medine)',
    conversion: 'İlk 6 Müslümandan biri',
    tribe: 'Hüzeyl Kabilesi (Benî Zühre’nin halîfi)',
    oneLiner: 'Kâbe’de müşriklerin yüzüne karşı ilk kez açıktan Kur’an okuyan, 70 sûreyi doğrudan Resûlullah’ın (s.a.v.) dilinden alan ve ileride Hanefî fıkhını doğuracak Kûfe ilim okulunu kuran büyük fakih.',
    quote: {
      text: 'Kendisinden başka ilah olmayan Allah’a yemin ederim ki, Allah’ın Kitabı’ndan inen hiçbir sûre yoktur ki nerede indiğini bilmeyeyim; hiçbir âyet yoktur ki kimin hakkında indiğini bilmeyeyim. Allah’ın Kitabı’nı benden daha iyi bilen birine deve sırtında ulaşabileceğimi bilsem hemen ona giderdim.',
      context: 'Kur’an ilimlerine olan derin vukufunu ve ilim aşkını dile getirdiği Sahîh-i Buhârî rivayeti'
    },
    sections: {
      lifeAndIslam:
        'Mekke’de Ukbe b. Ebî Muayt’ın koyunlarını güden zayıf yapılı, mütevazı bir gençken bir gün merada Resûlullah (s.a.v.) ve Hz. Ebû Bekir’le karşılaştı. Peygamber Efendimiz’in sütsüz bir oğlağın memesine dokunup dua etmesiyle süt dolması mucizesine şahit olunca “Bana bu kelâmdan öğret!” dedi; Resûlullah da başını okşayıp “Sen öğretilmiş (zekî) bir gençsin” buyurdu ve böylece İslam’ın **altıncı mümini** oldu.\n\nSahabeler bir gün “Kureyş henüz açıktan Kur’an dinlemedi, bunu kim yapar?” diye konuştuklarında, arkasında güçlü kabilesi olmamasına rağmen İbn Mes‘ûd öne çıktı. Makâm-ı İbrahim’in yanında yüksek ve yanık sesiyle Rahmân sûresini okumaya başladı; müşrikler üzerine çullanıp yüzünü kan revan içinde bıraktıkları hâlde okumayı bırakmadı ve dönüp “İsterseniz yarın sabah yine gider okurum!” dedi.',
      historicalRole:
        'Habeşistan’a iki kez, ardından Medine’ye hicret etti; Resûlullah’ın (s.a.v.) en yakın hizmetkârı (nalınlarını, misvakını ve abdest suyunu taşıyan sırdaşı) olduğu için dışarıdan gelenler onu Ehl-i Beyt’ten sanırdı. Bedir Savaşı’nda Ebû Cehil’i saf dışı bıraktı; Uhud, Hendek, Hudeybiye ve tüm gazvelere katıldı.\n\nHz. Ömer halife olduğunda Kûfe halkına meşhur mektubunu yazarak onu Kûfe’ye başmuallim ve hazine sorumlusu olarak yolladı: “Size Ammâr’ı vali, Abdullah b. Mes‘ûd’u muallim ve vezir gönderiyorum. Abdullah’ı kendime tercih edip size yolladım; ondan ilim alın!” Kûfe’de yaklaşık on yıl boyunca kurduğu muazzam ders halkasında Kur’an, tefsir ve rey/ictihad fıkhının temellerini attı.',
      scholarlyLegacy:
        'İbn Mes‘ûd, **Kur’an kıraati, tefsir, hadis ve özellikle fıkıh** alanında ümmetin kurucu imamlarından biridir. Resûlullah (s.a.v.) “Kur’an’ı dört kişiden öğrenin: Abdullah b. Mes‘ûd, Sâlim, Muâz ve Übey” buyurarak adını ilk sırada zikretmiş; bir gün kendisinden Nisâ sûresini dinlerken 41. âyete gelince gözlerinden yaşlar boşanıp “Şimdi yeter!” demiştir.\n\n**848 hadis** rivayet etmiştir. İslam fıkıh tarihinde yeri benzersizdir: Kûfe’de yetiştirdiği Alkame b. Kays, Esved b. Yezîd, Mesrûk ve Şüreyh → İbrâhim en-Nehaî → Hammâd b. Ebî Süleyman → **İmam-ı Âzam Ebû Hanîfe** zinciriyle **Hanefî mezhebinin** ana omurgasını doğrudan onun fıkıh metodu (nasların illetini ve hikmetini kavrayan rey fıkhı) oluşturmuştur.',
      characterAndLegacy:
        'Bir gün misvak dalı koparmak için erâk ağacına tırmandığında rüzgâr elbisesini açınca ince bacaklarına gülenlere Resûlullah (s.a.v.) “Niçin gülüyorsunuz? Nefsim kudret elinde olan Allah’a yemin ederim ki, kıyamet günü mîzanda Abdullah’ın o iki bacağı Uhud Dağı’ndan daha ağır basacaktır!” buyurdu. Hz. Osman’ın son yıllarında Medine’ye döndü; hasta yatağında “Kızlarına bir şey bırakmadın, sana hazineden maaş bağlayayım” diyen Hz. Osman’a “Onlara her gece Vâkıa sûresini okumayı öğrettim; o sûreyi okuyan yoksulluk görmez” cevabını verdi ve Hicrî 32’de vefat edip Bakî’ye defnedildi.'
    },
    milestones: [
      { period: 'M. 610–612', title: 'İlk 6 Müslüman & Kâbe’de İlk Açıktan Kıraat', detail: 'Müşriklerin arasında Rahmân sûresini okuyarak ilk alenî Kur’an tebliğini gerçekleştirdi.' },
      { period: 'H. 2 / M. 624', title: 'Bedir ve Peygamber’e Yakın Hizmet', detail: 'Resûlullah’ın (s.a.v.) sırdaşı ve Kur’an’ın en yakın hafızlarından oldu.' },
      { period: 'H. 21–30', title: 'Kûfe Fıkıh ve Tefsir Mektebi', detail: 'Hz. Ömer tarafından Kûfe’ye muallim gönderilip Hanefî fıkhının ilmî temelini attı.' },
      { period: 'H. 32 / M. 653', title: 'Medine’de Vefatı', detail: '848 hadis ve koca bir fıkıh ekolü bırakarak altmış küsur yaşında vefat etti.' }
    ],
    hadithSearchTerms: ['İbn Mes‘ûd', 'İbn Mesud', 'Abdullah b. Mes‘ûd', 'عبد الله بن مسعود'],
    relatedIds: ['ubey-bin-kab', 'zeyd-bin-sabit', 'omer', 'muaz-bin-cebel', 'sad-bin-ebi-vakkas'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'abdullah-b-mesud'
  },
  {
    id: 'abdullah-bin-abbas',
    name: 'Abdullah b. Abbâs',
    nameAr: 'عبد الله بن عباس',
    epithet: 'Tercümânü’l-Kur’ân · Habrü’l-Ümme · el-Bahr (İlim Okyanusu)',
    category: 'ilim',
    tags: ['Tefsir Kurucusu', 'Müksirûn (1660 Hadis)', 'Genç Âlim', 'Ehl-i Beyt', 'Mekke Okulu'],
    lifespan: 'M. 619 – H. 68 / M. 687 (Tâif)',
    conversion: 'Şi‘b-i Ebî Tâlib boykotu sırasında Müslüman ailede doğdu',
    tribe: 'Kureyş — Benî Hâşim (Resûlullah’ın amcaoğlu)',
    oneLiner: 'Resûlullah’ın (s.a.v.) “Allah’ım onu dinde fakih kıl ve tevili öğret” duasına eren, Kur’an tefsirinin kurucu otoritesi, 1.660 hadis râvisi ve “Ümmetin Okyanusu”.',
    quote: {
      text: 'Ben bu ilme çok soran bir dil, iyice kavrayan bir kalp ve ilim uğruna yorulmayan bir bedenle ulaştım.',
      context: 'Genç yaşta böylesine engin bir ilme nasıl kavuştuğu sorulduğunda verdiği meşhur metodoloji dersi'
    },
    sections: {
      lifeAndIslam:
        'Resûlullah’ın (s.a.v.) amcası Hz. Abbâs’ın oğlu olan Abdullah, Hicret’ten üç yıl önce Şi‘b-i Ebî Tâlib boykotu esnasında dünyaya geldi; doğduğunda kucağına alan Peygamber Efendimiz (s.a.v.) ağzına ilk hurmayı (tahnîk) verip dua etti. Resûlullah (s.a.v.) vefat ettiğinde henüz on üç yaşlarındaydı, ancak teyzesi Hz. Meymûne’nin evinde sık sık kalarak Peygamber’in gece ibadetlerini yakından izledi.\n\nBir gece Resûlullah (s.a.v.) abdest almak için kalktığında su kabının önceden hazırlanmış olduğunu görüp kimin koyduğunu sordu; “İbn Abbâs” denilince onu bağrına basıp **“Allah’ım, onu dinde derin anlayış sahibi (fakih) kıl ve ona Kur’an’ın tevilini (derin yorumunu) öğret!”** diye dua etti.',
      historicalRole:
        'Resûlullah’ın (s.a.v.) vefatından sonra ensardan bir arkadaşına “Gel büyük sahabeler hayattayken onlardan ilim toplayalım” dedi; arkadaşı “İnsanlar büyük sahabeler varken sana mı soracak?” deyip vazgeçince İbn Abbâs tek başına yola koyuldu. Bir sahabenin evine gittiğinde onu öğle uykusunda bulursa kapısını çalıp rahatsız etmez, ridasını eşiğe serip güneş ve rüzgâr altında uyanmasını beklerdi; sahabe onu görünce “Ey Resûlullah’ın amcaoğlu, haber verseydin ben sana gelirdim” dediğinde “Hayır, ilme gidilir, ilim ayağa çağrılmaz!” cevabını verirdi.\n\nHenüz delikanlıyken Hz. Ömer onu Bedir gazilerinin yer aldığı yüksek şûrâ meclisine aldı. Bazıları yaşının küçüklüğünü yadırgayınca Hz. Ömer hepsine Nasr sûresinin manasını sordu; herkes zahirî zaferi anlatırken İbn Abbâs bunun Resûlullah’ın (s.a.v.) ecelinin yaklaştığına işaret olduğunu söyleyince Hz. Ömer “Ben de ancak senin bildiğini biliyorum!” diyerek onu tasdik etti. Hz. Ali döneminde Basra valiliği yaptı ve Nehrevan öncesi Hâricîlerle yaptığı tarihî münazarada sağlam Kur’an delilleriyle iki bin ila dört bin kişinin fitneden dönmesini sağladı.',
      scholarlyLegacy:
        'İbn Abbâs, **tefsir ilminin tartışmasız kurucu otoritesi**dir; elimizdeki Taberî, İbn Kesîr ve Kurtubî gibi tüm büyük tefsirlerde en çok nakil yapılan sahabe odur. Kur’an’daki nadir Arapça kelimeleri (garîbü’l-Kur’ân) Cahiliye Arap şiirinden şahitler getirerek açıklama (istişhâd) metodunu sistemleştirmiştir.\n\n**1.660 hadis** rivayet ederek Müksirûn arasında beşinci sırada yer alır. Kurduğu **Mekke Tefsir ve Fıkıh Mektebi**’nde Mücâhid b. Cebr, Saîd b. Cübeyr, İkrime, Atâ b. Ebî Rebâh ve Tâvûs b. Keysân gibi dev tabiîn imamlarını yetiştirdi. Derslerini branşlara ayırmıştı: bir gün tefsir, bir gün fıkıh, bir gün siyer-megâzî, bir gün Arap şiiri ve edebiyatı okutarak tarihin ilk sistematik akademik müfredatlarından birini uyguladı.',
      characterAndLegacy:
        'Ömrünün son yıllarında gözlerini kaybettiyse de ilim meclisini hiç kapatmadı; “Allah gözlerimden nuru alsa da dilimde ve kalbimde nur vardır” diyerek tefsir ve fetva vermeye devam etti. Hicrî 68 yılında Tâif’te yetmiş yaşlarında vefat etti; cenaze namazını kıldıran Muhammed b. Hanefiyye “Bugün bu ümmetin en büyük âlimi (Rabbânîsi) vefat etti!” diyerek Fecr sûresinin son âyetlerini (27–30) okudu.'
    },
    milestones: [
      { period: 'H. 8–11', title: 'Peygamber’in “Fıkıh ve Tevil” Duası', detail: 'Çocuk yaşta Resûlullah’ın (s.a.v.) özel ilim ve tefsir duasına nail oldu.' },
      { period: 'H. 13–23', title: 'Hz. Ömer’in Bedir Meclisi ve Nasr Sûresi', detail: 'Genç yaşında büyük sahabelerin meclisinde tefsir dehasıyla herkesi hayran bıraktı.' },
      { period: 'H. 37–38', title: 'Hâricîlerle İlmî Münazara', detail: 'Basra valiliği sırasında binlerce Hâricî’yi Kur’an delilleriyle ikna edip barışa döndürdü.' },
      { period: 'H. 40–68', title: 'Mekke Tefsir Okulu ve Tâif’te Vefatı', detail: 'Branşlı ders halkalarıyla tabiîn müfessirlerini yetiştirdi ve 1.660 hadis miras bıraktı.' }
    ],
    hadithSearchTerms: ['İbn Abbâs', 'İbn Abbas', 'عبد الله بن عباس'],
    relatedIds: ['ali', 'omer', 'zeyd-bin-sabit', 'abdullah-bin-omer', 'abdullah-bin-mesud'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'abdullah-b-abbas'
  },
  {
    id: 'zeyd-bin-sabit',
    name: 'Zeyd b. Sâbit',
    nameAr: 'زيد بن ثابت',
    epithet: 'Baş Vahiy Kâtibi · Mushaf Heyeti Başkanı · Ferâiz (Miras Hukuku) İmamı',
    category: 'ilim',
    tags: ['Vahiy Kâtibi', 'Kur’an’ın Cem’i', 'Mushaf İstinsahı', 'Yabancı Dil', 'Ferâiz', 'Ensar'],
    lifespan: 'M. 611 – H. 45 / M. 665 (Medine)',
    conversion: '11 yaşında (Hicret’te Medine’de)',
    tribe: 'Hazrec — Benî Neccâr (Ensar)',
    oneLiner: 'On bir yaşında 17 sûre ezberleyip vahiy kâtibi olan, iki haftada İbranice/Süryanice öğrenen ve hem Hz. Ebû Bekir hem Hz. Osman dönemindeki Mushaf heyetlerine başkanlık eden dâhi sahabe.',
    quote: {
      text: 'Allah’a yemin ederim ki bana dağlardan bir dağı yerinden taşımamı teklif etselerdi, Kur’an’ı toplama konusunda bana yüklenen bu sorumluluktan daha ağır gelmezdi!',
      context: 'Hz. Ebû Bekir’in Mushaf’ı cem‘ etme görevini tevdi ettiği andaki ilmî sorumluluk bilinci'
    },
    sections: {
      lifeAndIslam:
        'Medineli Hazrec kabilesinin Benî Neccâr kolundan olan Zeyd, babasını henüz altı yaşındayken Buâs savaşında kaybetti. Resûlullah (s.a.v.) Medine’ye hicret ettiğinde on bir yaşındaydı; ailesi onu Peygamber’in huzuruna getirip “Bu çocuk sizden inen on yedi sûreyi eksiksiz ezberledi ve okuma-yazma bilir” deyince Resûlullah (s.a.v.) dinleyip hayran kaldı.\n\nBedir ve Uhud’da yaşı küçük olduğu için geri çevrildi, ilk kez Hendek Savaşı’na on beş yaşında katıldı; ancak daha çocuk yaşta zekâsı ve kalemiyle Mescid-i Nebevî’nin en kritik görevlerinden biri olan **baş vahiy kâtipliğine** yükseldi. Resûlullah (s.a.v.) “Yahudilerin yazışmalarına güvenmiyorum, bana onların dilini öğren” buyurunca, sadece **on beş–on yedi gün** içinde İbranice/Süryanice okuyup yazmayı öğrendi ve Peygamber’in dış yazışmalarını ve tercümanlığını yürüttü.',
      historicalRole:
        'Resûlullah (s.a.v.) vefatından önceki son Ramazan’da Cebrâil (a.s.) ile Kur’an’ı iki kez baştan sona mukabele ederken (Arza-i Ahîre) bizzat hazır bulundu. Bu sebeple Yemâme Savaşı sonrası Kur’an’ın toplanması gündeme gelince Hz. Ebû Bekir ve Hz. Ömer tereddütsüz onu seçtiler: “Sen genç, akıllı, hakkında hiçbir töhmet bulunmayan ve Resûlullah’a vahiy yazmış bir kimsesin; Kur’an’ı araştır ve topla!”\n\nZeyd kendisi tam hafız olmasına rağmen tek başına hafızasıyla yetinmedi; her âyet için hem Resûlullah’ın (s.a.v.) huzurunda yazılmış bir belge hem de iki güvenilir şahit şartı koyarak insanlık tarihinin en sıkı metin tahkikiyle ilk Mushaf’ı oluşturdu. On beş yıl sonra Hz. Osman dönemindeki çoğaltma (istinsah) komisyonuna da yine o başkanlık ederek bugünkü Mushaf’ın bütün İslam dünyasında birliğini sağladı. Ayrıca Hz. Ömer ve Hz. Osman hacca veya sefere çıktıklarında Medine’de yerlerine vekil olarak onu bırakırlardı.',
      scholarlyLegacy:
        'Kur’an ilimlerindeki benzersiz makamının yanı sıra Resûlullah’ın (s.a.v.) **“Ümmetimin ferâiz (miras hukuku) ilmini en iyi bileni Zeyd b. Sâbit’tir”** övgüsüne mazhar olmuştur. İslam miras hukuku (fıkhın en matematiksel dalı) bugün Şâfiî, Mâlikî ve Hanbelî ekollerinde büyük ölçüde Zeyd’in ictihadları üzerine kuruludur.\n\n92 hadis rivayet etmiş, Medine’de başkadılık ve başmüftülük yapmıştır. İbn Abbâs gibi bir ilim okyanusu bile onun bineğinin dizginini tutup “Âlimlerimize böyle saygı göstermekle emrolunduk” demiş; Zeyd de eğilip İbn Abbâs’ın elini öperek “Biz de Peygamber’in Ehl-i Beyti’ne böyle hürmetle emrolunduk” karşılığını vermiştir.',
      characterAndLegacy:
        'Genç yaşta büyük sorumluluklar yüklenip ilim, dil becerisi ve titizliğiyle İslam medeniyetinin yazılı hafızasını güvence altına alan Zeyd b. Sâbit, Hicrî 45 yılında elli altı yaşlarında Medine’de vefat etti. İbn Abbâs kabrinin başında “İlim böyle gömülür gider; bugün pek çok ilim toprağa verildi!” diyerek ağladı; Ebû Hureyre de “Bugün bu ümmetin büyük âlimi vefat etti” diyerek taziyede bulundu.'
    },
    milestones: [
      { period: 'H. 1–4', title: '11 Yaşında Hafız, Vahiy Kâtibi ve Dil Dehası', detail: 'İki haftada İbranice/Süryanice öğrenip Peygamber’in baş vahiy kâtibi oldu.' },
      { period: 'H. 10 / M. 632', title: 'Arza-i Ahîre (Son Mukabele) Şahitliği', detail: 'Resûlullah’ın (s.a.v.) Cebrâil ile son Kur’an arzına bizzat tanıklık etti.' },
      { period: 'H. 12 / M. 633', title: 'Kur’an’ın Cem‘ Edilmesi Heyet Başkanı', detail: 'Çift şahit ve yazılı belge disipliniyle ilk resmî Mushaf’ı derledi.' },
      { period: 'H. 25–30', title: 'Mushafların Çoğaltılması (İstinsah)', detail: 'Hz. Osman’ın çoğaltma komisyonuna başkanlık ederek ümmette kıraat birliğini sağladı.' },
      { period: 'H. 45 / M. 665', title: 'Medine’de Vefatı', detail: 'Kur’an ve ferâiz ilminin efsane ismi olarak ardında dev bir ilim mirası bıraktı.' }
    ],
    hadithSearchTerms: ['Zeyd b. Sâbit', 'Zeyd bin Sabit', 'زيد بن ثابت'],
    relatedIds: ['ebu-bekir', 'osman', 'hafsa', 'ubey-bin-kab', 'abdullah-bin-abbas', 'omer'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'zeyd-b-sabit'
  },
  {
    id: 'ubey-bin-kab',
    name: 'Übey b. Kâ‘b',
    nameAr: 'أبي بن كعب',
    epithet: 'Seyyidü’l-Kurrâ (Kur’an Okuyucularının Efendisi) · İlk Ensar Vahiy Kâtibi',
    category: 'ilim',
    tags: ['Ensar', 'Vahiy Kâtibi', 'Seyyidü’l-Kurrâ', 'Âyetü’l-Kürsî', 'Teravih İmamı'],
    lifespan: 'Medine – H. 30 / M. 650 (Medine)',
    conversion: 'İkinci Akabe Biatı (Hicret’ten önce)',
    tribe: 'Hazrec — Benî Neccâr (Ensar)',
    oneLiner: 'Yüce Allah’ın bizzat adını anarak Resûlullah’a (s.a.v.) “Ona Beyyine sûresini oku” buyurduğu, ensarın ilk vahiy kâtibi ve “Kıraat Âlimlerinin Efendisi”.',
    quote: {
      text: 'Ey Übey! Allah bana sana Beyyine sûresini okumamı emretti. — Übey heyecanla sordu: “Allah gerçekten benim adımı mı andı yâ Resûlallah?” — “Evet!” Bunun üzerine Übey sevinçten gözyaşlarına boğuldu.',
      context: 'Sahîh-i Buhârî ve Sahîh-i Müslim’de geçen eşsiz fazilet rivayeti'
    },
    sections: {
      lifeAndIslam:
        'Medine’de İslam’dan önce de okuma-yazma bilen ve önceki ilahî kitaplara vâkıf olan nadir ensar âlimlerindendi; bu yüzden künyesi “Ebü’l-Münzir” ve Hz. Ömer’in verdiği tazim unvanıyla “Ebü’t-Tufeyl / Seyyidü’l-Müslimîn” diye anılırdı. İkinci Akabe Biatı’nda Müslüman oldu; Hicret’ten sonra Medine’de Resûlullah’ın (s.a.v.) vahyini kaleme alan ilk ensar kâtibi oldu.',
      historicalRole:
        'Bedir, Uhud, Hendek ve tüm gazvelere eksiksiz katıldı. Resûlullah (s.a.v.) hayattayken fetva verebilen altı seçkin sahabeden biriydi (diğerleri Ömer, Osman, Ali, İbn Mes‘ûd ve Zeyd b. Sâbit). Hz. Ömer halife olduğunda önemli fıkhî ve tarihî meselelerde ona danışır, Ramazan ayında halkın dağınık hâlde kıldığı teravih namazını tek cemaatte toplayınca Mescid-i Nebevî’nin ilk teravih imamlığını ona emanet ederdi.\n\nKur’an’ın Hz. Ebû Bekir ve Hz. Osman dönemlerindeki cem‘ ve istinsah çalışmalarında kıraat danışmanı ve dikte edici olarak kritik görev üstlendi.',
      scholarlyLegacy:
        'Resûlullah (s.a.v.) **“Ümmetimin Kur’an’ı en güzel okuyanı (akra’u ümmetî) Übey b. Kâ‘b’dır”** buyurmuştur. Bir gün Peygamber Efendimiz kendisine “Allah’ın Kitabı’ndaki en büyük âyet hangisidir?” diye sorunca Übey tereddütsüz “Âyetü’l-Kürsî” cevabını vermiş; Resûlullah da elini onun göğsüne koyup **“İlim sana mübarek ve afiyet olsun ey Ebü’l-Münzir!”** diye dua etmiştir.\n\n164 hadis rivayet etmiştir; bilhassa Hz. Mûsâ ile Hızır kıssasını (Kehf sûresi) anlatan uzun Sahîh-i Buhârî hadisi doğrudan İbn Abbâs’ın ondan dinlediği rivayettir. Kıraat ilminde İbn Abbâs, Ebû Hureyre, Abdullah b. Sâib ve Ebü’l-Âliye gibi büyük imamlar onun rahle-i tedrisinden geçmiştir; klasik tefsirlerde **Medine Tefsir Okulu’nun kurucusu** kabul edilir.',
      characterAndLegacy:
        'Kur’an’ı her sekiz gecede bir hatmeder, dinlediği her âyetin üzerinde derin tefekkür ederdi. Huzurunda devlet büyükleri bile edeple oturur, o da kimsenin makamına bakmadan hakikati nezaketle ama açıkça söylerdi; bir keresinde Hz. Ömer’le bir arazide ihtilaf edip Zeyd b. Sâbit’i hakem yaptıklarında halifeye özel oturma yeri verilmesine itiraz ederek yargı eşitliğini bizzat hatırlatmıştır.'
    },
    milestones: [
      { period: 'M. 622', title: 'İkinci Akabe Biatı ve İlk Ensar Vahiy Kâtibi', detail: 'Medine’de vahyi ilk yazan ensar sahabesi oldu.' },
      { period: 'Medine Dönemi', title: 'Beyyine Sûresi ve Âyetü’l-Kürsî Şerefi', detail: 'Adının Allah tarafından anılması ve Resûlullah’ın (s.a.v.) ilim duasıyla sahabe içinde seçkinleşti.' },
      { period: 'H. 14 / M. 635', title: 'İlk Cemaatle Teravih İmamı', detail: 'Hz. Ömer tarafından Mescid-i Nebevî’de teravih imamlığına tayin edildi.' },
      { period: 'H. 30 / M. 650', title: 'Medine’de Vefatı', detail: 'Medine tefsir ve kıraat okulunun kurucusu olarak ardında büyük hafızlar bıraktı.' }
    ],
    hadithSearchTerms: ['Übey b. Kâ‘b', 'Übey bin Kab', 'أبي بن كعب'],
    relatedIds: ['zeyd-bin-sabit', 'abdullah-bin-mesud', 'omer', 'muaz-bin-cebel', 'abdullah-bin-abbas'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ubey-b-kab'
  },
  {
    id: 'muaz-bin-cebel',
    name: 'Muâz b. Cebel',
    nameAr: 'معاذ بن جبل',
    epithet: 'Helâl ve Haramı En İyi Bilen Sahabe · Yemen Muallimi ve İctihad Öncüsü',
    category: 'ilim',
    tags: ['Ensar', 'Fıkıh & İctihad', 'Yemen Kadısı', 'Genç Âlim', '157 Hadis'],
    lifespan: 'M. 603 – H. 18 / M. 639 (Ürdün / Amvâs)',
    conversion: '18 yaşında (İkinci Akabe Biatı)',
    tribe: 'Hazrec — Benî Seleme (Ensar)',
    oneLiner: 'Henüz yirmili yaşlarında Yemen’e kadı ve muallim gönderilen, “Kitap ve Sünnet’te bulamazsam ictihad ederim” cevabıyla İslam fıkıh usulüne yön veren genç deha.',
    quote: {
      text: 'Ey Muâz! Vallahi ben seni gerçekten seviyorum. Her namazın ardından “Allah’ım, seni zikretmek, sana şükretmek ve sana güzelce kulluk etmek için bana yardım et” duasını sakın bırakma.',
      context: 'Hz. Peygamber’in (s.a.v.) Muâz’ın elini tutarak yaptığı meşhur sevgi ve zikir tavsiyesi'
    },
    sections: {
      lifeAndIslam:
        'On sekiz yaşında İkinci Akabe Biatı’nda Müslüman olan Muâz b. Cebel, parlak zekâsı, güzel yüzü, nezaketi ve cömertliğiyle Medine gençlerinin en seçkin simalarındandı. Müslüman olur olmaz arkadaşlarıyla birlikte kavminin putlarını kırarak tevhid bilincini yaydı. Bedir, Uhud, Hendek ve tüm gazvelere eksiksiz katıldı.\n\nResûlullah (s.a.v.) onu “Ümmetimin helâl ve haramı en iyi bileni Muâz b. Cebel’dir” ve “Kıyamet günü âlimlerin bir ok atımı önünde yürüyecektir” sözleriyle taltif etti; ayrıca Kur’an’ın kendilerinden öğrenilmesini emrettiği dört büyük sahabeden biri olarak adını saydı.',
      historicalRole:
        'Mekke Fethi’nin ardından Resûlullah (s.a.v.) Medine’ye dönerken, yeni Müslüman olan Mekkelilere Kur’an ve İslam fıkhını öğretmek üzere yirmi altı yaşındaki Muâz’ı Mekke’de ilk muallim olarak bıraktı.\n\nHicretin 9. yılında Yemen’e vali, kadı ve zekât müfettişi olarak gönderildi. Resûlullah (s.a.v.) onu Medine dışına kadar bizzat yaya yürüyerek uğurladı (Muâz binek üstündeydi) ve “Ey Muâz, belki bu yıldan sonra beni bir daha göremeyeceksin; belki şu mescidime ve kabrime uğrarsın” buyurunca Muâz hıçkırarak ağladı. Hz. Ebû Bekir’in hilafetinde Medine’ye döndü; Hz. Ömer döneminde ise Şam halkına Kur’an ve fıkıh öğretmek üzere Şam’a gönderildi ve Ebû Ubeyde’nin vefatından sonra kısa süre Şam ordularına komutanlık etti.',
      scholarlyLegacy:
        'Muâz b. Cebel’in Yemen’e giderken Resûlullah (s.a.v.) ile yaptığı meşhur diyalog, **İslam fıkıh usulünün (usûlü’l-fıkh) temel anayasası**dır: “Ne ile hükmedeceksin?” — “Allah’ın Kitabı ile.” — “Orada bulamazsan?” — “Resûlullah’ın Sünneti ile.” — “Orada da bulamazsan?” — **“Kendi re’yimle ictihad eder, gayretten geri durmam!”** Bunun üzerine Resûlullah göğsüne vurup “Resûlullah’ın elçisini Resûlullah’ın razı olacağı şeye muvaffak kılan Allah’a hamdolsun!” buyurdu.\n\n**157 hadis** rivayet etmiştir; bunların en meşhuru, tebliğde tedricîlik (önce tevhid, sonra namaz, sonra zekât) ve mazlumun bedduasından sakınma ilkesini öğreten “Yemen Talimatnamesi” hadisi ile “Kolaylaştırın, zorlaştırmayın; müjdeleyin, nefret ettirmeyin” ilkesidir.',
      characterAndLegacy:
        'Öyle cömertti ki borçlulara ve muhtaçlara yardım etmekten kendi malı tükenmişti. Gece namazlarında derin bir huşû ile ağlar, “Ey Rabbim, gözler uyudu, yıldızlar battı; Sen ise Hayy ve Kayyûm’sun” diye yakarırdı. Hicrî 18’de Amvâs veba salgınında henüz otuz üç–otuz altı yaşlarındayken vefat etti; Hz. Ömer onun ardından “Kadınlar bir daha Muâz gibisini doğurmaktan âcizdir; Muâz olmasaydı Ömer helak olurdu!” demiştir.'
    },
    milestones: [
      { period: 'M. 622', title: '18 Yaşında İkinci Akabe Biatı', detail: 'Medine’nin en zeki ve sevilen genç sahabelerinden biri olarak İslam’a girdi.' },
      { period: 'H. 8 / M. 630', title: 'Mekke Fethi Sonrası İlk Muallim', detail: 'Yeni Müslüman olan Mekkelilere Kur’an ve fıkıh öğretmekle görevlendirildi.' },
      { period: 'H. 9 / M. 630', title: 'Yemen Kadılığı ve İctihad Anayasası', detail: 'Kitap-Sünnet-İctihad metodunu ortaya koyan tarihî görevine uğurlandı.' },
      { period: 'H. 18 / M. 639', title: 'Şam Tedrisi ve Genç Yaşta Vefatı', detail: 'Şam’da binlerce kişiye Kur’an ve fıkıh öğrettikten sonra Amvâs’ta vefat etti.' }
    ],
    hadithSearchTerms: ['Muâz b. Cebel', 'Muaz bin Cebel', 'معاذ بن جبل'],
    relatedIds: ['ebu-ubeyde', 'abdullah-bin-mesud', 'ubey-bin-kab', 'omer', 'zeyd-bin-sabit'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'muaz-b-cebel'
  }
]
