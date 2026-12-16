import type { SahabeProfile } from './sahabeTypes'

const CLASSICAL_CORE = [
  'İbn Hacer, el-İsâbe',
  'İbnü’l-Esîr, Üsdü’l-Gâbe',
  'Zehebî, Siyeru A‘lâmi’n-Nübelâ',
  'İbn Sa‘d, et-Tabakâtü’l-Kübrâ'
]

export const SAHABE_PART_10: SahabeProfile[] = [
  {
    id: 'surahbil-bin-hasene',
    name: 'Hz. Şürahbîl b. Hasene',
    nameAr: 'شرحبيل بن حسنة',
    epithet: 'Ürdün Fâtihi · Şam Fetihlerinin Dört Başkomutanından Biri',
    category: 'komutan',
    tags: ['Habeşistan Hicreti', 'Vahiy Kâtibi', 'Şam Fetihleri', 'Ürdün', 'Yermük'],
    lifespan: 'M. 573 civarı – H. 18 / M. 639 (Amvâs, Şam)',
    conversion: 'İlk Müslümanlardan (Mekke dönemi)',
    tribe: 'Kinde — Kureyş’in Benî Zühre kolunun halîfi (annesi Hasene’ye nispetle anılır)',
    oneLiner: 'Habeşistan muhacirlerinden ve vahiy kâtiplerinden; Hz. Ebû Bekir’in Şam fethine gönderdiği dört başkomutandan biri olup Ürdün bölgesini İslam coğrafyasına katan büyük fatih.',
    quote: {
      text: 'Ey Müslümanlar! Siz ancak Allah’ın vaadine ve yardımına dayanarak savaşıyorsunuz; sabredin, zira zafer sabırla beraberdir!',
      context: 'Ürdün ve Şam cephelerindeki muharebelerde ordusuna hitabından'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Şürahbîl b. Abdullah el-Kindî olup, annesi Hasene’nin şöhreti sebebiyle tarih kaynaklarında Şürahbîl b. Hasene olarak anılır. Kureyş’in Benî Zühre kabilesiyle antlaşmalı (halîf) olarak Mekke’de büyüdü ve İslam’ın en erken günlerinde Müslüman oldu. Mekke’deki müşrik baskıları artınca ikinci Habeşistan hicretine katılarak dinini koruma uğruna vatanından ayrıldı.\n\nHabeşistan’dan Medine’ye döndükten sonra Resûlullah’ın (s.a.v.) yakın halkasında yer aldı; okuryazar olması sebebiyle vahiy kâtipliği ve diplomatik yazışma görevlerinde bulundu. Peygamber Efendimiz (s.a.v.) onu Mısır Mukavkısı’na veya bölgedeki bazı idarecilere elçi olarak da göndermiştir. Hem kalem hem kılıç ehli olarak temayüz etmesi, ileride büyük orduların sevk ve idaresini üstlenmesine zemin hazırladı.',
      historicalRole:
        'Hz. Ebû Bekir döneminde Ridde Harpleri’nde Hâlid b. Velîd’in ordusunda Yemâme’de ön safta çarpıştı. Ridde fitnesi bastırılıp Şam fetihleri başlatıldığında Hz. Ebû Bekir’in tayin ettiği dört ana ordu komutanından (Ebû Ubeyde, Yezîd b. Ebî Süfyân, Şürahbîl b. Hasene ve Amr b. Âs) biri oldu ve kendisine özellikle Ürdün cephesi tevdi edildi.\n\nBusrâ’nın fethinde, Ecnâdeyn, Fihl (Beysân), Taberiye ve Yermük zaferlerinde başrol oynadı; Ürdün’ün neredeyse tamamını —Taberiye, Beysân, Akkâ ve Sûr gibi stratejik şehirleri— anlaşma veya fetih yoluyla İslam topraklarına kattı. Hz. Ömer döneminde bir ara Şam idaresinin tek merkezde toplanması maksadıyla görevden alınıp yerine Muâviye tayin edilince Hz. Şürahbîl, “Ey Emîrü’l-Mü’minîn, beni bir kusurumdan dolayı mı azlettin?” diye sordu. Hz. Ömer ise minberden halka “Şürahbîl’i hiçbir kusuru veya yetersizliği sebebiyle değil, idarî bir düzenleme gereği görevden aldım; o bizim en kıymetli komutanlarımızdandır” diyerek hakkını teslim etti.',
      scholarlyLegacy:
        'Hz. Şürahbîl, hem erken dönem vahiy kâtiplerinden olması hem de Şam fetihlerinin hukukî ve idarî tatbikatını bizzat yürütmesi bakımından İslam hukuk tarihinde önemli bir yere sahiptir. Ürdün şehirleriyle (özellikle Taberiye ve Fihl halkıyla) yaptığı sulh antlaşmaları, gayrimüslim tebaanın can, mal, kilise ve din hürriyetini güvence altına alan zimmet hukukunun temel örnekleri arasında Belâzürî’nin *Fütûhu’l-Büldân*’ında nakledilir.\n\nKendisinden az sayıda hadis rivayet edilmiş olup bilhassa Hz. Ömer’in ona gösterdiği güven ve azil sırasındaki şeffaf devlet ahlâkı, İslam kamu hukuku ve idare geleneğinde yöneticinin hesap verebilirliği ve liyakat ilkesi bağlamında sıklıkla zikredilir.',
      characterAndLegacy:
        'Son derece ağırbaşlı, disiplinli, makama değil davaya bağlı bir komutan olarak tanınırdı. Valilikten alındığında en ufak bir küskünlük veya hizipçilik göstermeden Hz. Ömer’e tam itaatini sürdürmesi ve cihad meydanında kalmaya devam etmesi, sahabe ahlâkının ne denli yüksek olduğunu gösterir.\n\nHicrî 18 yılında Şam’ı saran Amvâs tâununda (veba salgını) Ebû Ubeyde b. Cerrâh ve Muâz b. Cebel gibi yakın silah arkadaşlarıyla aynı dönemde, altmış yedi yaşlarındayken vefat ederek şehadet mertebesine ulaştı. Bugün Ürdün vadisinde kendisine nispet edilen makam, bölgenin ilk fatihi olarak hatırasını yaşatmaktadır.'
    },
    milestones: [
      { period: 'M. 615', title: 'İlk İman ve Habeşistan Hicreti', detail: 'Mekke’de erken dönemde Müslüman oldu ve ikinci Habeşistan hicretine katıldı.' },
      { period: 'H. 7–10', title: 'Vahiy Kâtipliği ve Elçilik', detail: 'Medine’de Resûlullah’ın (s.a.v.) yazışma ve diplomasi hizmetlerinde görev aldı.' },
      { period: 'H. 12–13', title: 'Yemâme ve Şam Ordusu Başkomutanlığı', detail: 'Hz. Ebû Bekir tarafından Şam fethine sevk edilen dört ana komutandan biri tayin edildi.' },
      { period: 'H. 13–15', title: 'Ürdün Fethi ve Yermük Zaferi', detail: 'Busrâ, Fihl, Taberiye ve Yermük’te Bizans ordularını yenerek Ürdün’ü fethetti.' },
      { period: 'H. 18 / M. 639', title: 'Amvâs Tâununda Şehadeti', detail: 'Fethettiği topraklarda veba salgınında vefat ederek şehitler kervanına katıldı.' }
    ],
    hadithSearchTerms: ['Şürahbîl b. Hasene', 'Şürahbil', 'شرحبيل بن حسنة'],
    relatedIds: ['ebu-ubeyde', 'yezid-bin-ebi-sufyan', 'amr-bin-as', 'halid-bin-velid', 'muaz-bin-cebel'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'surahbil-b-hasene'
  },
  {
    id: 'yezid-bin-ebi-sufyan',
    name: 'Hz. Yezîd b. Ebî Süfyân',
    nameAr: 'يزيد بن أبي سفيان',
    epithet: 'Yezîdü’l-Hayr · İlk Şam Valisi ve Dımaşk Fâtihi',
    category: 'komutan',
    tags: ['Mekke Fethi', 'Huneyn', 'Şam Fetihleri', 'Dımaşk', 'Vali'],
    lifespan: 'M. 590 civarı – H. 18 / M. 639 (Dımaşk)',
    conversion: 'Mekke Fethi günü (H. 8 / M. 630)',
    tribe: 'Kureyş — Benî Ümeyye',
    oneLiner: 'Fazileti ve hayırseverliği sebebiyle “Yezîdü’l-Hayr” diye anılan, Hz. Ebû Bekir’in Şam’a gönderdiği ilk komutan, Dımaşk’ın fâtihi ve Hz. Ömer döneminin ilk Şam valisi.',
    quote: {
      text: 'Ey Yezîd! Senin akrabaların var; sakın onları başkalarına tercih edip haksızlık yapma. Resûlullah (s.a.v.) “Müslümanların işinden bir şey üstlenip de kayırmacılık yapan kimseye Allah lanet eder” buyurmuştur.',
      context: 'Hz. Ebû Bekir’in onu Şam ordusunun başında yaya uğurlarken yaptığı ve İslam savaş hukukunun anayasası sayılan tarihî vasiyetinden'
    },
    sections: {
      lifeAndIslam:
        'Ebû Süfyân b. Harb’in büyük oğlu ve Muâviye b. Ebî Süfyân’ın ağabeyi olan Hz. Yezîd, Kureyş’in Benî Ümeyye koluna mensuptur. Hicrî 8. yılda Mekke Fethi günü babası ve kardeşiyle birlikte Müslüman oldu. İslam’a girdikten sonra gösterdiği samimiyet, edep, cömertlik ve hayırseverlik sebebiyle sahabe ve tâbiîn tarafından “Yezîdü’l-Hayr” (Hayırlı Yezîd) lakabıyla anıldı.\n\nHuneyn Savaşı’na katılarak ön saflarda çarpıştı; Resûlullah (s.a.v.) ganimetten ona müellefe-i kulûb kapsamında yüz deve ve kırk okka gümüş ihsan ederek gönlünü taltif etti. Kısa süre sonra imanındaki sağlamlık ve devlet adamlığı kabiliyetiyle Resûlullah (s.a.v.) tarafından Teymâ bölgesi zekât âmilliğine tayin edildi.',
      historicalRole:
        'Hz. Ebû Bekir halife olduğunda Şam fethi için hazırladığı dört ordunun ilkini Hz. Yezîd b. Ebî Süfyân’ın komutasına verdi. Halife bizzat Medine dışına kadar Yezîd’in atının yanında yaya yürüyerek onu uğurladı ve İslam devletler hukukunun en meşhur belgesi sayılan “On Emir Vasiyeti”ni (kadınlara, çocuklara, yaşlılara, din adamlarına, ağaçlara ve ekili tarlalara dokunmama) ona tevdi etti. Yezîd, Şam topraklarında Bizans’a karşı ilk galibiyeti Vâdîaraba muharebesinde kazandı.\n\nArdından Dımaşk’ın fethinde güney kapısı (Bâbüssağîr) kuşatmasını yönetti; Ecnâdeyn, Fihl ve Yermük savaşlarında kilit kanat komutanlığı yaptı. Fetihten sonra Hz. Ömer tarafından Dımaşk valiliğine getirildi; Hicrî 18’de Ebû Ubeyde b. Cerrâh ve Muâz b. Cebel’in Amvâs tâununda vefat etmesi üzerine bütün Şam bölgesinin genel valisi tayin edildi. Kayseriye ve sahil şehirlerinin fethini yönetti, ancak görevinin üzerinden çok geçmeden kendisi de aynı veba salgınında vefat etti.',
      scholarlyLegacy:
        'Hz. Yezîd b. Ebî Süfyân’ın adı, İslam savaş ve insan hakları hukukunda Hz. Ebû Bekir’in kendisine verdiği tarihî talimatname ile ölümsüzleşmiştir. İmam Mâlik’in *el-Muvatta’*sında ve klasik fıkıh kitaplarının siyer-cihad bölümlerinde bu on maddelik savaş ahlâkı beyannamesi doğrudan Hz. Yezîd rivayeti üzerinden nakledilir.\n\nAyrıca Şam valiliği sırasında bölgede yeni Müslüman olan halklara Kur’an ve fıkıh öğretilmesi için Hz. Ömer’den özel olarak âlim talep etmiş; bunun üzerine Halife, Muâz b. Cebel, Ubâde b. Sâmit ve Ebü’d-Derdâ gibi büyük fakih sahabeleri Şam’a göndermiştir. Böylece Dımaşk’ta asırlarca sürecek olan Şam ilim ve kıraat mektebinin ilk kurumsal temelini atmıştır.',
      characterAndLegacy:
        'Son derece vakur, adil, alçakgönüllü ve liyakat sahibi bir yöneticiydi. Hz. Ömer Şam’ı ziyaret ettiğinde Yezîd’in valilik hayatındaki tevazuu ve halkın ona duyduğu muhabbetten son derece memnun kalmıştı. Kardeşi Muâviye’den farklı olarak daha erken yaşta ve fitne dönemlerinden çok önce, tamamen fetih ve ilim hizmetleriyle dolu temiz bir sicille dünyadan ayrıldı.\n\nHicrî 18 yılının sonlarına doğru Amvâs tâununda Dımaşk’ta vefat ettiğinde yerine kardeşi Muâviye b. Ebî Süfyân’ı vekil bıraktı. İslam tarihçileri, Hz. Yezîd’i Ümeyyeoğulları içinde ahlâkı, takvası ve adaleti en yüksek şahsiyetlerden biri olarak ittifakla övmüşlerdir.'
    },
    milestones: [
      { period: 'H. 8 / M. 630', title: 'Mekke Fethi ve Huneyn', detail: 'Mekke’nin fethiyle Müslüman oldu; Huneyn’de çarpıştı ve “Yezîdü’l-Hayr” unvanını kazandı.' },
      { period: 'H. 12–13', title: 'Şam Ordusu İlk Komutanlığı ve On Emir Vasiyeti', detail: 'Hz. Ebû Bekir tarafından yaya uğurlanarak Şam’a gönderilen ilk komutan oldu ve Vâdîaraba zaferini kazandı.' },
      { period: 'H. 14–15', title: 'Dımaşk Fethi ve Yermük Zaferi', detail: 'Dımaşk kuşatmasını ve Yermük muharebesini başarıyla yürüttü; Dımaşk valisi tayin edildi.' },
      { period: 'H. 17–18', title: 'Şam Genel Valiliği ve İlim Teşkilatı', detail: 'Şam’da Kur’an ve fıkıh eğitimi için sahabe âlimlerini davet etti; Amvâs tâununda vefat etti.' }
    ],
    hadithSearchTerms: ['Yezîd b. Ebî Süfyân', 'Yezid bin Ebi Süfyan', 'يزيد بن أبي سفيان'],
    relatedIds: ['ebu-bekir', 'omer', 'ebu-ubeyde', 'surahbil-bin-hasene', 'halid-bin-velid'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'yezid-b-ebi-sufyan'
  },
  {
    id: 'dihye-el-kelbi',
    name: 'Hz. Dıhye b. Halîfe el-Kelbî',
    nameAr: 'دحية بن خليفة الكلبي',
    epithet: 'Bizans Elçisi · Cebrâîl’in (a.s.) Sûretine Büründüğü Sahabî',
    category: 'ilkler',
    tags: ['Elçi', 'Bizans', 'Herakleios', 'Cebrâîl', 'Yermük', 'Şam'],
    lifespan: 'M. 585 civarı – H. 50 / M. 670 civarı (Dımaşk, Mezze)',
    conversion: 'Bedir ile Uhud arası (erken Medine dönemi)',
    tribe: 'Kelb (Kudâa)',
    oneLiner: 'Resûlullah’ın (s.a.v.) Bizans İmparatoru Herakleios’a İslam’a davet mektubunu götüren zarif ve beliğ elçisi; Cebrâîl’in (a.s.) sık sık onun sûretinde görünmesiyle meşhur sahabî.',
    quote: {
      text: 'Cebrâîl’i (a.s.) gördüğümde ona en çok benzeyen kişi Dıhye el-Kelbî idi.',
      context: 'Resûlullah’ın (s.a.v.) Cebrâîl’in insan sûretindeki tecellisini tasvir eden sahîh hadisi (Müslim)'
    },
    sections: {
      lifeAndIslam:
        'Kudâa’ya bağlı Kelb kabilesinin önde gelenlerinden olan Hz. Dıhye b. Halîfe, Bedir Savaşı’ndan kısa süre sonra Müslüman oldu ve Uhud’dan itibaren bütün gazvelerde Resûlullah’ın (s.a.v.) yanında yer aldı. Sahabe arasında yüz güzelliği, endamı, zarafeti ve etkileyici konuşma kabiliyetiyle meşhurdu; öyle ki Şam’dan Medine’ye kervanla geldiğinde beldenin ahalisi onun gelişini heyecanla karşılardı.\n\nKur’an-ı Kerîm’de Cuma namazı kılınırken dışarıdan gelen ticaret kervanına yönelenleri ikaz eden âyetin (Cum‘a 62/11), Hz. Dıhye’nin Şam’dan getirdiği büyük kervanın Medine’ye girdiği gün nâzil olduğu rivayet edilir. Ticaretle Şam ve Bizans coğrafyasını yakından tanıması, onu İslam diplomasisi için biçilmiş kaftan hâline getirmiştir.',
      historicalRole:
        'Hz. Dıhye’nin İslam tarihindeki en meşhur görevi, Hudeybiye Antlaşması sonrasında (H. 6–7) Resûlullah’ın (s.a.v.) komşu hükümdarlara gönderdiği İslam’a davet mektuplarından en kritik olanını —Bizans İmparatoru Herakleios’a yazılan mektubu— ulaştırmasıdır. Önce Busrâ valisine, onun aracılığıyla da Kudüs’te (veya Humus’ta) bulunan Herakleios’a ulaşan Dıhye, imparatorun huzurunda nebevî vakarı ve diplomasi zarafetiyle İslam’ı temsil etti.\n\nBu görüşmenin ardından Herakleios, o sırada Gazze’de ticaret yapan Ebû Süfyân’ı huzuruna çağırarak Resûlullah (s.a.v.) hakkında meşhur sorgulamayı yapmış ve Peygamber Efendimiz’in (s.a.v.) hak peygamber olduğunu itiraf etmekle birlikte saltanat endişesiyle iman etmekten geri durmuştur. Hz. Dıhye, Hz. Ebû Bekir ve Hz. Ömer dönemlerindeki Şam fetihlerine de bizzat katıldı; Yermük Savaşı’nda bölük komutanı olarak görev yaptı ve Dımaşk’ın fethinden sonra bu bölgeye yerleşti.',
      scholarlyLegacy:
        'Hz. Dıhye el-Kelbî’nin adı hadis ve akâid literatüründe özellikle vahiy meleği Cebrâîl’in (a.s.) insan sûretine bürünmesi (temessül) bahsinde geçer. Sahîh-i Buhârî ve Sahîh-i Müslim’de yer alan rivayetlere göre Hz. Cebrâîl, Benî Kurayza seferi öncesinde ve başka zamanlarda sahabeye sık sık Hz. Dıhye sûretinde görünmüş, Hz. Ümmü Seleme gibi sahabeler onu Dıhye zannetmişlerdir.\n\nAyrıca Herakleios’a götürdüğü davet mektubu (Buhârî’nin *Bed’ü’l-Vahy* bölümünün başında yer alan uzun rivayet), İslam davet metodolojisi, diplomatik üslup ve Ehlikitap ile iletişim fıkhının en temel kaynağıdır. Kendisinden az sayıda hadis rivayet edilmiş; özellikle Ramazan’da yolculuk hâlinde oruç tutma ve açma ruhsatına dair Şam’da yaptığı tatbikat fıkıh kitaplarında delil olarak tartışılmıştır.',
      characterAndLegacy:
        'Hem fizîkî güzelliği hem de nezaket, cömertlik ve hitabet zarafetiyle sahabe toplumunun seçkin simalarından biriydi. Resûlullah (s.a.v.) onun dış temsil kabiliyetine ve güvenilirliğine öylesine itimat ederdi ki, dönemin en büyük süper gücü olan Bizans’ın imparatoruna onu elçi seçmiştir.\n\nDımaşk’ın fethinden sonra şehrin hemen dışındaki Mezze köyüne yerleşmiş, Muâviye b. Ebî Süfyân’ın hilafeti dönemine kadar (H. 50 civarı) burada sade, vakur ve ibadetle dolu bir ömür sürerek vefat etmiştir.'
    },
    milestones: [
      { period: 'H. 2–3 / M. 624–625', title: 'İslam’a Girişi ve Uhud', detail: 'Bedir’den sonra Müslüman oldu; Uhud’dan itibaren bütün gazvelere katıldı.' },
      { period: 'H. 5 / M. 627', title: 'Cebrâîl’in (a.s.) Sûretinde Görünmesi', detail: 'Hendek sonrası Benî Kurayza sürecinde Cebrâîl’in (a.s.) onun sûretinde gelmesiyle şöhret buldu.' },
      { period: 'H. 6–7 / M. 628', title: 'Bizans İmparatoru Herakleios’a Elçilik', detail: 'Resûlullah’ın (s.a.v.) İslam’a davet mektubunu Herakleios’a ulaştırarak İslam diplomasisinin öncüsü oldu.' },
      { period: 'H. 15 / M. 636', title: 'Yermük Komutanlığı ve Şam’a Yerleşmesi', detail: 'Yermük’te bölük komutanlığı yaptı; fetihten sonra Dımaşk yakınlarındaki Mezze’ye yerleşip orada vefat etti.' }
    ],
    hadithSearchTerms: ['Dıhye el-Kelbî', 'Dıhye', 'دحية الكلبي'],
    relatedIds: ['ummu-seleme', 'amr-bin-umeyye', 'ebu-ubeyde', 'yezid-bin-ebi-sufyan', 'halid-bin-velid'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'dihye-b-halife'
  },
  {
    id: 'amr-bin-umeyye',
    name: 'Hz. Amr b. Ümeyye ed-Damrî',
    nameAr: 'عمرو بن أمية الضمري',
    epithet: 'Nebevî İstihbarat ve Diplomasi Öncüsü · Habeşistan Elçisi',
    category: 'komutan',
    tags: ['Diplomasi', 'Habeşistan Elçisi', 'Bi’rimaûne', 'İstihbarat', 'Fedai'],
    lifespan: 'M. 585 civarı – H. 55 / M. 675 civarı (Medine)',
    conversion: 'Uhud Savaşı sonrası (H. 3 / M. 625)',
    tribe: 'Kinâne — Benî Damre',
    oneLiner: 'Cahiliye’nin en cesur ve zeki adamlarından iken Müslüman olup Resûlullah’ın (s.a.v.) en kritik diplomatik, istihbarî ve gizli görevlerini üstlenen, Necâşî’ye gönderilen seçkin elçi.',
    quote: {
      text: 'Resûlullah’ı (s.a.v.) mestleri ve sarığı üzerine meshederken gördüm.',
      context: 'Fıkıh mezheplerinde mest üzerine mesh konusunda temel delil sayılan sahîh rivayetinden (Buhârî)'
    },
    sections: {
      lifeAndIslam:
        'Kinâne kabilesinin Benî Damre kolundan olan Hz. Amr b. Ümeyye, Cahiliye döneminde cesareti, çevikliği, keskin zekâsı ve zor durumlardan ustalıkla sıyrılmasıyla tanınan ünlü bir savaşçıydı. Bedir ve Uhud’da müşrik safında yer aldıktan sonra hakikati kavrayarak Uhud’un hemen ardından Medine’ye gelip Müslüman oldu.\n\nİslam’a girmesiyle birlikte bütün o tecrübe, cesaret ve keskin ferasetini Resûlullah’ın (s.a.v.) hizmetine vakfetti. Peygamber Efendimiz (s.a.v.) onun soğukkanlılığını ve gizli görevlerdeki üstün kabiliyetini takdir ederek en zorlu özel vazifeleri ona tevdi etti.',
      historicalRole:
        'Hicrî 4. yılda yetmiş kurrâ sahabenin şehit edildiği Bi’rimaûne faciasında sağ kurtulan tek kişi olarak bu elim haberi Medine’ye ulaştırdı. Aynı yıl içinde Resûlullah’ın (s.a.v.) emriyle gizlice Mekke’ye girerek Ten‘îm’de darağacında asılı duran Hz. Hubeyb b. Adî’nin mübarek naaşını müşrik nöbetçilerin arasından gece vakti indirip kurtardı; bu harekât İslam tarihinin ilk özel kurtarma operasyonlarından biri olarak kayda geçti.\n\nHicrî 6–7. yılda Resûlullah’ın (s.a.v.) en güvendiği diplomatik elçi olarak Habeşistan hükümdarı Necâşî Ashame’ye iki mektupla gönderildi: Birincisinde Necâşî’yi İslam’a davet ediyor, ikincisinde ise Habeşistan’daki muhacirlerin (Ca‘fer b. Ebî Tâlib ve arkadaşlarının) Medine’ye gönderilmesini ve Ümmü Habîbe bint Ebî Süfyân’ın nikâhının kıyılmasını istiyordu. Hz. Amr bu görevlerin tamamını büyük bir başarıyla yerine getirdi; Necâşî Müslüman oldu, nikâh kıyıldı ve muhacirler iki gemiyle salimen Medine’ye ulaştırıldı.',
      scholarlyLegacy:
        'Hz. Amr b. Ümeyye ed-Damrî’den yaklaşık yirmi hadis rivayet edilmiştir; bunların bir kısmı Buhârî ve Müslim’de yer alır. Özellikle Resûlullah’ın (s.a.v.) mestler ve sarık üzerine meshettiğine, ayrıca koyun kolu yedikten sonra yeniden abdest almadan namaz kıldığına dair rivayetleri, tahâret fıkhında (ateşin dokunduğu yiyeceklerin abdesti bozup bozmadığı meselesinde) temel deliller arasındadır.\n\nAyrıca aile geçimi için yapılan harcamaların sadaka sevabı kazandıracağına dair rivayeti, İslam iktisat ve aile ahlâkı açısından sıkça zikredilir. Kendisinden oğulları Ca‘fer ve Fadl ile Zühri’nin hocalarından Ebû Seleme b. Abdurrahman gibi önde gelen tâbiîn âlimleri hadis nakletmiştir.',
      characterAndLegacy:
        'Mekke’de Kureyş’in en ağır kıtlık yaşadığı dönemde Resûlullah (s.a.v.) onun eliyle Mekke fakirlerine beş yüz dinar yardım gönderdiğinde, düşman şehirde bu emaneti büyük bir maharetle yerine ulaştırması onun hem cesaretini hem de nebevî merhametin taşıyıcısı olduğunu gösterir. Tehlikeli anlarda dahi mizah duygusunu ve sükûnetini kaybetmeyen, pratik zekâsı yüksek bir şahsiyetti.\n\nMedine’de uzun ve bereketli bir ömür sürdü; Muâviye b. Ebî Süfyân’ın hilafetinin sonlarına doğru (H. 55–60 civarı) Medine’de vefat etti. İslam tarihinde cesaretin akıl, diplomasi ve sadakatle birleştiği seçkin bir sahabî olarak yâd edilir.'
    },
    milestones: [
      { period: 'H. 3 / M. 625', title: 'İslam’a Girişi', detail: 'Uhud Savaşı’ndan hemen sonra Medine’ye gelerek Müslüman oldu.' },
      { period: 'H. 4 / M. 625', title: 'Bi’rimaûne ve Hz. Hubeyb’in Naaşını Kurtarması', detail: 'Bi’rimaûne’den kurtulup haberi ulaştırdı; gizlice Mekke’ye girerek Hz. Hubeyb’in naaşını darağacından indirdi.' },
      { period: 'H. 6–7 / M. 628', title: 'Habeşistan Elçiliği ve Büyük Diplomasi Başarısı', detail: 'Necâşî’ye davet mektubunu götürdü; Ümmü Habîbe’nin nikâhı ve muhacirlerin dönüşünü başarıyla sağladı.' },
      { period: 'H. 55–60', title: 'Medine’de Vefatı', detail: 'Fıkıh ve hadis mirası bırakarak Medine’de vefat etti.' }
    ],
    hadithSearchTerms: ['Amr b. Ümeyye', 'Amr bin Ümeyye', 'عمرو بن أمية الضمري'],
    relatedIds: ['hubeyb-bin-adi', 'cafer-bin-ebi-talib', 'dihye-el-kelbi', 'asim-bin-sabit', 'ebu-bekir'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'amr-b-umeyye'
  },
  {
    id: 'seleme-bin-ekva',
    name: 'Hz. Seleme b. Ekva‘',
    nameAr: 'سلمة بن الأكوع',
    epithet: 'Zâtükarad’ın Eşsiz Piyadesi · Okçu ve Hızlı Koşucu',
    category: 'komutan',
    tags: ['Rıdvan Biatı', 'Zâtükarad', 'Okçu', 'Piyade', 'Hadis Râvisi'],
    lifespan: 'M. 605 civarı – H. 74 / M. 693 (Medine)',
    conversion: 'Hicrî 6. yıl öncesi (genç yaşta)',
    tribe: 'Eslem',
    oneLiner: 'Atlıları yaya olarak yakalayacak kadar hızlı koşan, tek başına baskıncıları püskürtünce Resûlullah’ın (s.a.v.) “Bugün piyadelerimizin en hayırlısı Seleme’dir” diye övdüğü büyük okçu ve hadis râvisi.',
    quote: {
      text: 'Bugün süvarilerimizin en hayırlısı Ebû Katâde, piyadelerimizin en hayırlısı ise Seleme b. Ekva‘dır!',
      context: 'Zâtükarad (Gābe) Gazvesi’nde gösterdiği olağanüstü kahramanlık üzerine Resûlullah’ın (s.a.v.) iltifatı (Müslim)'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Seleme b. Amr b. Ekva‘ el-Eslemî olup dedesi Ekva‘a nispetle şöhret bulmuştur. Eslem kabilesine mensup olan Hz. Seleme, genç yaşta Müslüman olup Medine’ye hicret etti. Olağanüstü atletik kabiliyeti, atlılarla yarışacak derecedeki koşu hızı ve hedefini şaşmayan okçuluğuyla sahabe arasında eşsiz bir yere sahipti.\n\nHicrî 6. yıldaki Hudeybiye seferi sırasında Rıdvan Biatı’nda Resûlullah’a (s.a.v.) bizzat üç kez —ilk başta, ortada ve sonda— ölümüne biat etme şerefine erişti. Peygamber Efendimiz (s.a.v.) ile yedi gazveye, ayrıca Zeyd b. Hârise ve Hz. Ebû Bekir komutasındaki yedi seriyyeye katılarak toplam on dört askerî harekâtta bulundu.',
      historicalRole:
        'Hz. Seleme’nin adını tarihe kazıyan en meşhur olay, Hicrî 6. yılda (veya Hayber’den hemen önce) yaşanan Zâtükarad (Gābe) Gazvesi’dir. Gatafânlı baskıncılar Medine merasındaki Resûlullah’a (s.a.v.) ait sağmal develeri gasp edip çobanı şehit edince, olayı ilk fark eden Hz. Seleme yaya olarak derhâl peşlerine düştü. Medine’ye haber uçurduktan sonra saatlerce atlı düşmanı yaya takip etti; yüksek tepelere çıkıp seri ok atışlarıyla ve “Ben İbnü’l-Ekva‘ım!” haykırışıyla baskıncıları şaşkına çevirip tek başına bütün develeri ve düşmanın otuz küsur mızrak ve örtüsünü geri aldı.\n\nResûlullah (s.a.v.) süvari birliğiyle yetiştiğinde Hz. Seleme’nin başarısını takdir ederek ona hem piyade hem de süvari payı (iki hisse) verdi ve dönüşte devesinin terkisine bindirdi. Hayber, Mekke Fethi, Huneyn ve Tebük gazvelerinde de ön saflarda çarpıştı; sonraki yıllarda Kuzey Afrika (İfrîkıye) fetihlerine katıldı.',
      scholarlyLegacy:
        'Hz. Seleme b. Ekva‘, İslam hadis literatüründe yetmiş yedi hadis rivayet eden güvenilir bir râvidir; bu hadislerden on altısı *Müttefekun aleyh* (hem Buhârî hem Müslim) olup bilhassa Zâtükarad gazvesini bütün canlılığıyla aktaran uzun rivayeti (Sahîh-i Müslim) megâzî tarihinin en kıymetli görgü tanıklıklarından biridir.\n\nOğlu İyâs b. Seleme ile kölesi Yezîd b. Ebî Ubeyd onun rivayetlerini en sağlam isnadlarla sonraki nesillere aktarmışlardır. İmam Buhârî’nin en kısa ve en yüksek senedli rivayetleri olan *Sülâsiyyâtü’l-Buhârî*’nin yirmi iki hadisinden on biri doğrudan Yezîd b. Ebî Ubeyd — Hz. Seleme b. Ekva‘ tarikiyle gelmektedir; bu yönüyle hadis usulü ve sened tarihinde müstesna bir konuma sahiptir.',
      characterAndLegacy:
        'Son derece cömert, ibadete düşkün ve fitnelerden uzak duran bir şahsiyetti. Kendisinden bir şey istendiğinde asla geri çevirmez, özellikle “Allah yüzü hürmetine” bir talepte bulunulduğunda elindekini hemen verirdi. Hz. Osman’ın şehadetinden sonra Müslümanlar arasında baş gösteren iç karışıklıklara katılmamak için Medine yakınlarındaki Rebeze’ye çekildi; ancak bunu yapmadan önce Resûlullah’tan (s.a.v.) bedevî hayatına dönme konusunda önceden aldığı özel izne dayandı.\n\nVefatından birkaç gün önce Medine’ye döndü ve Hicrî 74 yılında seksen yaşlarında burada vefat etti. Hem Zâtükarad’daki eşsiz kahramanlığı hem de Buhârî’nin sülâsiyyâtındaki altın halkasıyla ümmetin hafızasında daima canlı kalmıştır.'
    },
    milestones: [
      { period: 'H. 6 / M. 628', title: 'Rıdvan Biatı’nda Üç Kez Biat', detail: 'Hudeybiye’de ağacın altında Resûlullah’a (s.a.v.) üç ayrı safhada biat etme şerefine erişti.' },
      { period: 'H. 6–7', title: 'Zâtükarad (Gābe) Destanı', detail: 'Atlı baskıncıları yaya takip edip develeri tek başına kurtardı ve “en hayırlı piyade” övgüsünü aldı.' },
      { period: 'H. 7–9', title: 'Hayber, Mekke Fethi ve Huneyn', detail: 'Resûlullah (s.a.v.) ile yedi gazvede ve yedi seriyyede ön saflarda çarpıştı.' },
      { period: 'H. 35 sonrası', title: 'Fitneden Uzaklaşarak Rebeze’ye Çekilmesi', detail: 'İç çatışmalara karışmamak için izinli olarak Rebeze’ye yerleşti.' },
      { period: 'H. 74 / M. 693', title: 'Medine’de Vefatı', detail: 'Vefatından hemen önce Medine’ye döndü; Buhârî’nin sülâsiyyâtının ana râvisi olarak tarihe geçti.' }
    ],
    hadithSearchTerms: ['Seleme b. Ekva‘', 'Seleme bin Ekva', 'سلمة بن الأكوع'],
    relatedIds: ['ebu-katade', 'mikdad-bin-esved', 'zeyd-bin-harise', 'osman', 'ebu-zer'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'seleme-b-ekva'
  },
  {
    id: 'adi-bin-hatim',
    name: 'Hz. Adî b. Hâtim et-Tâî',
    nameAr: 'عدي بن حاتم الطائي',
    epithet: 'Cömertlik Sembolü Hâtim’in Oğlu · Nebevî Müjdenin Şahidi',
    category: 'ilkler',
    tags: ['Tay', 'Cömertlik', 'Ridde Harpleri', 'Irak Fetihleri', 'Hadis Râvisi'],
    lifespan: 'M. 565 civarı – H. 68 / M. 687 (Kûfe)',
    conversion: 'Hicrî 9. yıl (Şa‘ban ayı)',
    tribe: 'Tay (Reisi)',
    oneLiner: 'Arapların cömertlik timsali Hâtim et-Tâî’nin oğlu ve Tay kabilesinin reisi; Resûlullah’ın (s.a.v.) kendisine müjdelediği Kisrâ hazinelerinin fethine ve tam emniyet günlerine bizzat şahitlik eden büyük sahabî.',
    quote: {
      text: 'Vallahi Resûlullah’ın (s.a.v.) haber verdiği üç şeyden ikisini gözlerimle gördüm: Hîre’den tek başına yola çıkan kadın Allah’tan başka kimseden korkmadan Kâbe’yi tavaf etti ve ben Kisrâ’nın beyaz köşkünün hazinelerini fethedenlerin arasındaydım!',
      context: 'Hidayet günü Peygamber Efendimiz’in (s.a.v.) verdiği mucizevî gelecek müjdesinin gerçekleştiğini anlattığı sahîh rivayet (Buhârî)'
    },
    sections: {
      lifeAndIslam:
        'Cahiliye Arapları arasında sınırsız cömertliğiyle darbımesel hâline gelmiş olan Hâtim et-Tâî’nin oğlu Hz. Adî, babasının vefatının ardından büyük Tay kabilesinin reisi oldu. Hristiyan (Rekûsî) bir inanca sahip olan Adî, Hicrî 9. yılda Hz. Ali komutasındaki bir seriyye Tay yurduna ulaşınca Şam’a kaçtı; ancak esir alınan kız kardeşi Seffâne’ye Resûlullah’ın (s.a.v.) babası Hâtim’in ahlâkî faziletlerine hürmeten gösterdiği eşsiz nezaket ve serbest bırakma muamelesi onun bütün ön yargılarını yıktı.\n\nKız kardeşinin ısrarıyla boynunda gümüş haçıyla Medine’ye gelip Mescid-i Nebevî’de Resûlullah (s.a.v.) ile görüştü. Peygamber Efendimiz’in (s.a.v.) onu evine davet edip altındaki tek deri minderi kendisine ikram ederek bizzat kuru toprağa oturması, Adî’nin “Bu kesinlikle bir kral değil, hak bir peygamberdir!” demesini sağladı. Ardından Resûlullah (s.a.v.) ona İslam’ın yakın gelecekte bütün yarımadaya emniyet getireceğini ve Kisrâ hazinelerinin Müslümanlara açılacağını müjdeleyince tereddütsüz Müslüman oldu.',
      historicalRole:
        'Müslüman olduktan sonra Tay kabilesinin İslam’a girmesinde ve sabit kalmasında belirleyici rol oynadı. Resûlullah’ın (s.a.v.) vefatıyla patlak veren Ridde Harpleri’nde kabilesinin büyük kısmını irtidattan korudu ve Hâlid b. Velîd’in ordusuyla iş birliği yaparak zekâtlarını ilk kez bizzat Hz. Ebû Bekir’e teslim eden heyetin başında yer aldı. Bu sadakati, Medine’de büyük bir sevinç ve güven oluşturdu.\n\nHz. Ömer dönemindeki Irak ve İran fetihlerine kabilesiyle birlikte aktif olarak katıldı; Hîre, Köprü, Büveyb, Kadisiye ve Medâin fetihlerinde ön saflarda çarpıştı. Medâin’de Sâsânîlerin meşhur beyaz sarayı ve hazineleri ele geçirildiğinde bizzat orada bulunarak Resûlullah’ın (s.a.v.) yıllar önce kendisine verdiği müjdenin canlı şahidi oldu. Kûfe’nin kuruluşuyla birlikte oraya yerleşti ve Hz. Ali döneminde Cemel ile Sıffîn’de Hz. Ali’nin yanında yer aldı.',
      scholarlyLegacy:
        'Hz. Adî b. Hâtim, hadis kaynaklarında altmış altı hadis rivayet etmiştir; bunların dokuzu Buhârî ve Müslim’de müşterektir. Özellikle avcılık ve eğitilmiş köpek/ok ile avlanan hayvanların helallik şartları (Mâide 5/4) hakkındaki ayrıntılı soruları ve Resûlullah’tan (s.a.v.) naklettiği cevaplar, İslam av fıkhının (Sayd ve Zebâih) temel kaynağını oluşturur.\n\nAyrıca Kur’an’daki “Onlar hahamlarını ve rahiplerini Allah’tan başka rabler edindiler” (Tevbe 9/31) âyetini işittiğinde “Yâ Resûlallah, biz onlara tapmıyorduk!” diye sorması üzerine Resûlullah’ın (s.a.v.) “Allah’ın helal kıldığını haram, haram kıldığını helal saydıklarında onlara uymuyor muydunuz? İşte onlara ibadet budur!” şeklindeki tarihî açıklaması, tefsir ve akâid ilminin en temel nakillerindendir.',
      characterAndLegacy:
        'Babasından tevarüs ettiği cömertliği İslam ahlâkıyla taçlandırmış, “Yarım hurma ile de olsa cehennem ateşinden korunun” hadisinin hem râvisi hem de ömür boyu uygulayıcısı olmuştur. Namaz vakti girmeden abdestini alıp bekler, “Namaz vakti girdiğinde beni mutlaka hazırlıklı ve şevkli bulur” derdi; ayrıca yiyecek kırıntılarını karıncalar için toprağa ufalayarak “Onlar bizim komşularımızdır, üzerimizde hakları vardır” diyecek kadar merhametliydi.\n\nYüz yirmi yaş civarında uzun ve bereketli bir ömür sürdükten sonra Hicrî 68 yılında Kûfe’de vefat etti. Geride nebevî mucizelerin şahitliğini, zengin bir fıkıh mirasını ve eşsiz bir cömertlik örneğini bıraktı.'
    },
    milestones: [
      { period: 'H. 9 / M. 630', title: 'Medine’de Hidayet ve Nebevî Müjde', detail: 'Kız kardeşinin gördüğü ikram üzerine Medine’ye gelip Müslüman oldu; Kisrâ hazinelerinin fethi müjdesini duydu.' },
      { period: 'H. 11 / M. 632', title: 'Ridde Harpleri’nde Tay Kabilesinin Sebatı', detail: 'Kabilesini irtidattan koruyup zekâtlarını ilk getiren önder olarak Hz. Ebû Bekir’e destek verdi.' },
      { period: 'H. 14–16', title: 'Kadisiye ve Medâin’de Müjdenin Gerçekleşmesi', detail: 'Irak fetihlerinde çarpıştı ve Kisrâ’nın hazinelerinin Müslümanların eline geçişine bizzat şahit oldu.' },
      { period: 'H. 68 / M. 687', title: 'Kûfe’de Vefatı', detail: 'Yüz yaşını aşmış hâlde, geride 66 hadislik kıymetli bir ilim mirası bırakarak vefat etti.' }
    ],
    hadithSearchTerms: ['Adî b. Hâtim', 'Adi bin Hatim', 'عدي بن حاتم'],
    relatedIds: ['ali', 'ebu-bekir', 'sad-bin-ebi-vakkas', 'cerir-bin-abdullah', 'hakim-bin-hizam'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'adi-b-hatim'
  },
  {
    id: 'cerir-bin-abdullah',
    name: 'Hz. Cerîr b. Abdullah el-Becelî',
    nameAr: 'جرير بن عبدالله البجلي',
    epithet: 'Ümmetin Yûsuf’u · Becîle Reisi ve Zülhalesa Fâtihi',
    category: 'ilkler',
    tags: ['Becîle', 'Zülhalesa', 'Kadisiye', 'Hadis Râvisi', 'Ahlâk'],
    lifespan: 'M. 585 civarı – H. 51 / M. 671 (Karkîsiyâ)',
    conversion: 'Hicrî 10. yıl (Vefatından 40 gün veya birkaç ay önce)',
    tribe: 'Becîle (Reisi)',
    oneLiner: 'Hz. Ömer’in güzelliği ve vakarı sebebiyle “Bu ümmetin Yûsuf’u” diye andığı Becîle kabilesi reisi; Yemen’deki Zülhalesa puthanesini yıkan, Irak fetihlerinde komutanlık yapan büyük sahabî.',
    quote: {
      text: 'Müslüman olduğum günden beri Resûlullah (s.a.v.) huzuruna girmeme hiç engel koymadı ve beni her gördüğünde mutlaka tebessüm etti.',
      context: 'Peygamber Efendimiz’in (s.a.v.) kendisine gösterdiği muhabbeti anlatan meşhur rivayeti (Buhârî, Müslim)'
    },
    sections: {
      lifeAndIslam:
        'Yemen kökenli Becîle kabilesinin soylu reisi olan Hz. Cerîr b. Abdullah, Hicrî 10. yılda —Resûlullah’ın (s.a.v.) vefatından kısa süre önce— yüz elli kişilik kabilesiyle birlikte Medine’ye gelerek Müslüman oldu. O daha mescide girmeden önce Resûlullah (s.a.v.) ashâbına “Şu kapıdan Yemen’in en hayırlılarından, yüzünde melek dokunuşu bulunan bir zat girecek!” buyurarak onun gelişini müjdelemişti.\n\nSon derece yakışıklı, uzun boylu, vakur ve güler yüzlü bir şahsiyetti; bu sebeple Hz. Ömer onun için “Cerîr bu ümmetin Yûsuf’udur” demiştir. İslam’a girerken Resûlullah’a (s.a.v.) namaz kılmak, zekât vermek ve “her Müslümana hayırhahlık (nasihat) etmek” üzere biat etti; bu son ilkeyi ömrünün sonuna dek ticaretinde ve hayatının her alanında titizlikle uyguladı.',
      historicalRole:
        'Resûlullah (s.a.v.), Yemen’de “Kâbe-i Yemâniye” diye anılan ve putperestlerin hac merkezi olan Zülhalesa tapınağını yıkmakla Hz. Cerîr’i görevlendirdi. At üzerinde durmakta zorlandığını söyleyince Peygamber Efendimiz (s.a.v.) mübarek elini göğsüne koyup “Allah’ım, onu sabit kıl ve hidayete erdiren rehberlerden eyle!” diye dua etti; o günden sonra bir daha hiç attan düşmedi ve yüz elli süvariyle gidip Zülhalesa’yı tamamen ortadan kaldırdı.\n\nHz. Ebû Bekir dönemindeki Ridde Harpleri’nde Yemen’in istikrarını sağladı. Hz. Ömer’in hilafetinde dağınık hâldeki Becîle kabilesini tek sancak altında toplayarak Irak cephesine sevk edildi; Büveyb, Kadisiye, Medâin, Celûlâ ve Hulvân fetihlerinde büyük yararlıklar gösterdi. Hz. Osman tarafından Hemedan valiliğine tayin edildi; Hz. Ali döneminde ise Muâviye’ye barış ve biat çağrısı götüren elçi olarak görev yaptı, ardından fitneden uzak durmak için Karkîsiyâ’ya çekildi.',
      scholarlyLegacy:
        'Hz. Cerîr b. Abdullah, Resûlullah’ın (s.a.v.) yanında kısa süre bulunmasına rağmen keskin hafızası ve ilmî dikkati sayesinde yüz hadis rivayet etmiş, bunların sekizi Buhârî ve Müslim’de müşterek olarak yer almıştır. Özellikle ahirette müminlerin Allah’ı dolunay gibi açıkça göreceklerini (rü’yetullah) bildiren meşhur hadis, “İslam’da güzel bir çığır açan (sünnet-i hasene)” hadisi ve “İnsanlara merhamet etmeyene Allah da merhamet etmez” hadisi onun rivayet ettiği temel metinlerdendir.\n\nAyrıca Mâide sûresinin nüzulünden sonra Resûlullah’ı (s.a.v.) mestler üzerine meshederken gördüğünü nakletmesi, fıkıh âlimlerinin mest üzerine meshin neshedilmediğine dair en güçlü delili olmuştur. Kûfe’de Şa‘bî, Kays b. Ebî Hâzim ve İbrâhim en-Nehaî’nin hocaları kendisinden yoğun biçimde rivayette bulunmuşlardır.',
      characterAndLegacy:
        'Resûlullah’a (s.a.v.) verdiği “her Müslümana hayırhahlık” sözüne öylesine sadıktı ki, bir defasında kölesi kendisi adına üç yüz dirheme çok kaliteli bir at satın aldığında satıcıya gidip “Bu at üç yüz dirhemden çok daha değerlidir!” diyerek fiyatı bizzat kendisi sekiz yüz dirheme kadar çıkarıp ödemiştir. İslam ticaret ahlâkında eşine az rastlanan bu dürüstlük, klasik ahlâk kitaplarında asırlarca örnek gösterilmiştir.\n\nİç karışıklıklar çıktığında elini Müslüman kanına bulaştırmamak için Fırat kıyısındaki Karkîsiyâ’ya çekilerek ibadetle meşgul oldu ve Hicrî 51 (veya 54) yılında burada vefat etti.'
    },
    milestones: [
      { period: 'H. 10 / M. 632', title: 'İslam’a Girişi ve Nebevî Dua', detail: 'Becîle kabilesiyle Müslüman oldu; Resûlullah’ın (s.a.v.) duasıyla süvarilikte üstün başarı kazandı.' },
      { period: 'H. 10 / M. 632', title: 'Zülhalesa Puthanesinin Yıkılması', detail: 'Yemen’deki en büyük putperest merkezlerinden Zülhalesa’yı ortadan kaldırarak tevhidi hâkim kıldı.' },
      { period: 'H. 13–16', title: 'Büveyb, Kadisiye ve Irak Fetihleri', detail: 'Becîle birliğinin komutanı olarak Sâsânîlere karşı büyük zaferlerde ön safta yer aldı.' },
      { period: 'H. 24–36', title: 'Hemedan Valiliği ve Sulh Elçiliği', detail: 'Hz. Osman döneminde valilik, Hz. Ali döneminde ise uzlaşma elçiliği görevlerini üstlendi.' },
      { period: 'H. 51 / M. 671', title: 'Karkîsiyâ’da Vefatı', detail: 'Fitneden uzak bir hayat sürerek vefat etti; geride 100 hadislik kıymetli bir ilim mirası bıraktı.' }
    ],
    hadithSearchTerms: ['Cerîr b. Abdullah', 'Cerir bin Abdullah', 'جرير بن عبدالله البجلي'],
    relatedIds: ['omer', 'sad-bin-ebi-vakkas', 'adi-bin-hatim', 'ali', 'osman'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'cerir-b-abdullah'
  },
  {
    id: 'ebu-katade',
    name: 'Hz. Ebû Katâde el-Ensârî',
    nameAr: 'أبو قتادة الأنصاري',
    epithet: 'Fârisü Resûlillâh (Resûlullah’ın Süvarisi)',
    category: 'komutan',
    tags: ['Ensar', 'Uhud', 'Zâtükarad', 'Süvari', 'Hadis Râvisi'],
    lifespan: 'M. 604 civarı – H. 54 / M. 674 (Medine veya Kûfe)',
    conversion: 'Hicret dönemi (Medine’de genç yaşta)',
    tribe: 'Ensar — Hazrec (Benî Seleme)',
    oneLiner: 'Zâtükarad’daki eşsiz süvari harekâtı üzerine Resûlullah’ın (s.a.v.) “Bugün süvarilerimizin en hayırlısı Ebû Katâde’dir” diye övdüğü, yüz yetmiş hadis rivayet eden büyük kahraman ve fakih sahabî.',
    quote: {
      text: 'Allah’ım, onun saçına ve bedenine bereket ver!',
      context: 'Zâtükarad’da düşman komutanını etkisiz hâle getirdikten sonra Resûlullah’ın (s.a.v.) yüzünü meshedip yaptığı ve yetmiş yaşında bile genç görünmesini sağlayan duası'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Hâris b. Rib‘î (bazı rivayetlerde Nû‘mân veya Amr) olan Hz. Ebû Katâde, Medine’nin Hazrec kabilesine bağlı Benî Seleme kolundandır. Erken Medine döneminde genç yaşta Müslüman olmuş, binicilikteki ustalığı ve savaş meydanındaki çevikliği sebebiyle “Fârisü Resûlillâh” (Resûlullah’ın Süvarisi) lakabıyla şöhret bulmuştur.\n\nBedir Savaşı’na katılıp katılmadığı konusunda farklı rivayetler bulunmakla birlikte, Uhud’dan itibaren Hendek, Zâtükarad, Hudeybiye, Hayber, Mekke Fethi, Huneyn ve Tebük dâhil bütün büyük gazvelerde ön safta yer almıştır. Resûlullah (s.a.v.) ona son derece güvenir, onu Hadire ve Batn-ı İdam gibi stratejik seriyyelere bizzat komutan tayin ederdi.',
      historicalRole:
        'Zâtükarad (Gābe) Gazvesi’nde Medine develerini kaçıran baskıncıların reisi Abdurrahman b. Uyeyne’yi tek başına takip edip etkisiz hâle getirince Resûlullah (s.a.v.) “Bugün süvarilerimizin en hayırlısı Ebû Katâde, piyadelerimizin en hayırlısı Seleme b. Ekva‘dır!” buyurdu. Huneyn Savaşı’nda da müşrik bir savaşçıyı öldürüp selebini (üzerindeki zırh ve silahlarını) hak ettiği hadise, savaş ganimeti fıkhının en meşhur örneğini oluşturdu.\n\nGece yolculuklarında Resûlullah (s.a.v.) devesi üzerinde uyuklayıp yana eğildiğinde onu bizzat koluyla tutup destekleyen yakın muhafızlarından biriydi. Hulefâ-yi Râşidîn döneminde de aktif görevler aldı; özellikle Hz. Ömer dönemindeki fetihlerde bulundu, Hz. Ali’nin hilafetinde bir süre Mekke valiliği yaptı ve Cemel, Sıffîn ile Nehrevan’da Hz. Ali’nin safında yer aldı.',
      scholarlyLegacy:
        'Hz. Ebû Katâde, hem güçlü bir süvari komutanı hem de yüz yetmiş hadis rivayet eden velûd bir hadis râvisidir; bunların yirmi biri Buhârî ve Müslim’de müşterektir. İbadet ve muâmelât fıkhında temel delil sayılan pek çok meşhur hadis onun kanalıyla ümmete ulaşmıştır: Mescide girince oturmadan önce iki rekât *tahiyyetü’l-mescid* namazı kılınması, Arefe ve Âşûrâ oruçlarının fazileti, kedinin artığının temiz olması (tahâret), savaşta öldürülen düşmanın selebinin (üzerindeki teçhizatın) öldüren askere ait olması ve uyku sebebiyle kaçırılan namazın uyanır uyanmaz kaza edilmesi bu rivayetlerin başlıcalarıdır.\n\nOğlu Abdullah, Enes b. Mâlik, Câbir b. Abdullah ve Saîd b. Müseyyeb gibi önde gelen sahabe ve tâbiîn âlimleri ondan hadis nakletmiştir.',
      characterAndLegacy:
        'Resûlullah’ın (s.a.v.) “Allah’ım saçına ve bedenine bereket ver” duası bereketiyle yetmiş yaşlarında vefat ettiğinde dahi adeta on beş yaşındaki bir delikanlı gibi dinç, saçları ağarmamış ve yüzü nurlu olduğu nakledilir. Hem savaş meydanında korkusuz bir süvari hem de günlük hayatta ince ruhlu, namaz ve oruç sünnetlerine titizlikle bağlı bir âbid olarak yaşadı.\n\nHicrî 54 yılında Medine’de (bazı rivayetlere göre H. 38 veya 40’ta Kûfe’de) vefat etti; Kûfe’de vefat ettiği rivayetine göre cenaze namazını bizzat Hz. Ali kıldırıp yedi tekbir almıştır. İslam tarihinde cesaretle ilmi şahsında birleştiren seçkin Ensar simalarındandır.'
    },
    milestones: [
      { period: 'H. 3–5 / M. 625–627', title: 'Uhud ve Hendek Gazveleri', detail: 'Genç yaşta Ensar süvarisi olarak Medine savunmasında ön saflarda çarpıştı.' },
      { period: 'H. 6–7', title: 'Zâtükarad Kahramanlığı ve “Fârisü Resûlillâh”', detail: 'Baskıncı liderini etkisiz hâle getirerek “en hayırlı süvari” övgüsünü ve nebevî duayı aldı.' },
      { period: 'H. 8 / M. 629–630', title: 'Seriyye Komutanlıkları ve Huneyn', detail: 'Hadire ve Batn-ı İdam seriyyelerine komuta etti; Huneyn’de seleb fıkhına konu olan kahramanlığı sergiledi.' },
      { period: 'H. 54 / M. 674', title: 'Vefatı ve 170 Hadislik İlim Mirası', detail: 'Tahiyyetü’l-mescid ve oruç fıkhının temel hadislerini ümmete bırakarak vefat etti.' }
    ],
    hadithSearchTerms: ['Ebû Katâde', 'Ebu Katade', 'أبو قتادة الأنصاري'],
    relatedIds: ['seleme-bin-ekva', 'enes-bin-malik', 'ebu-talha-el-ensari', 'ali', 'ebu-ducane'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ebu-katade'
  },
  {
    id: 'ebu-talha-el-ensari',
    name: 'Hz. Ebû Talha el-Ensârî',
    nameAr: 'أبو طلحة الأنصاري',
    epithet: 'Uhud’da Resûlullah’a Göğsünü Siper Eden · Beyruhâ’nın Cömert Sahibi',
    category: 'ilkler',
    tags: ['Akabe Biatı', 'Bedir', 'Uhud', 'İnfak', 'Okçu', 'Ensar'],
    lifespan: 'M. 585 civarı – H. 34 / M. 654 (Medine veya deniz seferi)',
    conversion: 'İkinci Akabe Biatı öncesi (Ümmü Süleym ile evliliği vesilesiyle)',
    tribe: 'Ensar — Hazrec (Benî Neccâr)',
    oneLiner: 'Mehri İslam olan evliliğiyle tanınan, Uhud’da göğsünü Resûlullah’a (s.a.v.) siper ederek oklara karşı kalkan olan ve en sevdiği Beyruhâ bahçesini Âl-i İmrân 92. âyet inince derhâl infak eden büyük Ensar önderi.',
    quote: {
      text: 'Yâ Resûlallah! Başını kaldırma, sana bir ok isabet etmesin! Benim göğsüm senin göğsüne siperdir, anam babam sana feda olsun!',
      context: 'Uhud Savaşı’nda Resûlullah’ın (s.a.v.) önünde durup müşrik oklarına tek başına göğüs gererken söylediği söz (Buhârî)'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Zeyd b. Sehl el-Ensârî olan Hz. Ebû Talha, Medine’nin Benî Neccâr kolunun en zengin ve itibarlı şahsiyetlerindendi. İslam’a giriş hikâyesi sahabe tarihinin en zarif kıssalarından biridir: Müslüman olan Ümmü Süleym bint Milhân’a evlilik teklif ettiğinde, Ümmü Süleym “Senin gibi bir adam geri çevrilmez ama sen müşriksin; eğer Müslüman olursan benim mehrim senin İslam’ındır, başka bir şey istemem!” dedi. Hz. Ebû Talha derhâl iman etti; böylece tarihte mehri İslam olan en bereketli yuva kuruldu ve Enes b. Mâlik’in üvey babası oldu.\n\nİkinci Akabe Biatı’na katılarak on iki nakîbden (temsilciden) biri seçildi. Bedir, Uhud, Hendek, Rıdvan Biatı, Hayber, Mekke Fethi ve Huneyn dâhil bütün gazvelerde Resûlullah’ın (s.a.v.) yanı başında yer aldı.',
      historicalRole:
        'Hz. Ebû Talha, Ensar’ın en mahir okçusuydu. Uhud Savaşı’nda saflar dağıldığında Resûlullah’ın (s.a.v.) hemen önüne dikildi; o gün elinde iki veya üç yay kırılıncaya kadar ok attı. Peygamber Efendimiz (s.a.v.) müşriklerin durumunu görmek için başını biraz kaldırdığında Ebû Talha kendi göğsünü ileri sürerek “Anam babam sana feda olsun, başını kaldırma!” diyerek okları kendi vücuduyla karşıladı. Resûlullah (s.a.v.) onun sesindeki heybet için “Orduda Ebû Talha’nın sesi bin kişiden (veya bir bölükten) daha hayırlıdır!” buyurdu.\n\nHuneyn Savaşı’nda tek başına yirmi müşriki etkisiz hâle getirdi. Medine’nin en değerli mülkü olan ve Mescid-i Nebevî’nin hemen karşısında bulunan tatlı sulu Beyruhâ hurmalığının sahibiydi. “Sevdiğiniz şeylerden Allah yolunda harcamadıkça iyiliğe (birr) asla eremezsiniz” (Âl-i İmrân 3/92) âyeti nâzil olunca tereddüt etmeden huzura gelip “Yâ Resûlallah! En sevdiğim malım Beyruhâ’dır; onu Allah rızası için tasadduk ediyorum!” diyerek bütün bahçeyi vakfetti; Resûlullah (s.a.v.) bu infakı “Ne kârlı bir ticaret!” sözüyle övdü.',
      scholarlyLegacy:
        'Hz. Ebû Talha’dan doksan iki hadis rivayet edilmiştir; bunların bir kısmı Buhârî ve Müslim’de yer alır. Özellikle içinde köpek veya canlı sûreti bulunan eve rahmet meleklerinin girmeyeceğine dair hadis, selâmın yayılması ve Bedir’de öldürülen müşriklerin Kaleb kuyusundan Resûlullah’ın (s.a.v.) hitabını işittiklerine dair rivayet onun kanalıyla nakledilir.\n\nÖte yandan Beyruhâ bahçesini tasadduk ettiğinde Resûlullah’ın (s.a.v.) “Onu akrabalarına dağıtmanı uygun görürüm” buyurması, İslam vakıf ve sadaka hukukunda “akrabaya yapılan infakın hem sadaka hem sıla-i rahim sevabı taşıdığı” ilkesinin temel delili olmuştur. Ayrıca Hz. Ömer’in vefatı öncesinde altılı şûrâ heyeti yeni halifeyi seçerken toplantı güvenliğini elli Ensar yiğidiyle birlikte bizzat Hz. Ebû Talha üstlenmiştir.',
      characterAndLegacy:
        'Resûlullah’ın (s.a.v.) vefatından sonra —gazve günleri hariç— neredeyse her gün oruç tutan, kırk yıl boyunca savm-ı visâle yakın bir zühd ve ibadet hayatı yaşayan büyük bir âbiddi. Evinde misafire ve fakire karşı gösterdiği îsâr (kendi çocuklarını aç yatırıp ışığı söndürerek sofradaki tek yemeği misafire yedirmesi) üzerine Haşr sûresinin 9. âyetinin (“Kendileri ihtiyaç içinde olsalar bile başkalarını kendi nefislerine tercih ederler”) onun ve eşinin şanında nâzil olduğu Sahîh-i Buhârî’de zikredilir.\n\nYaşlılık döneminde dahi Tevbe sûresinin “Gerek hafif gerek ağırlıklı olarak cihada çıkın” (9/41) âyetini okuyup “Rabbimiz yaşlı-genç demeden bizi çağırıyor!” diyerek deniz seferine katıldı. Hicrî 34 yılında (yaklaşık yetmiş yaşında) bu deniz seferinde vefat etti; yedi gün boyunca gemide bekletilen mübarek naaşı hiç bozulmadan bir adaya ulaşınca oraya defnedildi (bir diğer rivayete göre Medine’de vefat edip cenazesini Hz. Osman kıldırdı).'
    },
    milestones: [
      { period: 'M. 621–622', title: 'Mehri İslam Olan Evlilik ve II. Akabe', detail: 'Ümmü Süleym vesilesiyle Müslüman oldu ve İkinci Akabe Biatı’nda on iki nakîbden biri seçildi.' },
      { period: 'H. 3 / M. 625', title: 'Uhud’da Resûlullah’a (s.a.v.) Siper Olması', detail: 'Ok yağmuru altında kendi göğsünü Peygamber Efendimiz’e (s.a.v.) kalkan yaparak destan yazdı.' },
      { period: 'H. 3 sonrası', title: 'Beyruhâ Bahçesinin İnfakı', detail: 'Âl-i İmrân 92. âyeti iner inmez en sevdiği hurmalığı Allah yolunda tasadduk etti.' },
      { period: 'H. 23 / M. 644', title: 'Altılı Şûrâ Güvenliği', detail: 'Hz. Ömer’in vasiyetiyle halife seçimini yapan şûrâ heyetinin güvenliğini bizzat sağladı.' },
      { period: 'H. 34 / M. 654', title: 'Deniz Seferinde Vefatı', detail: 'İleri yaşına rağmen katıldığı deniz seferinde vefat etti; naaşı yedi gün boyunca bozulmadan korundu.' }
    ],
    hadithSearchTerms: ['Ebû Talha', 'Ebu Talha el-Ensari', 'أبو طلحة الأنصاري'],
    relatedIds: ['enes-bin-malik', 'bera-bin-malik', 'ebu-ducane', 'omer', 'osman'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ebu-talha-el-ensari'
  },
  {
    id: 'hakim-bin-hizam',
    name: 'Hz. Hâkim b. Hizâm',
    nameAr: 'حكيم بن حزام',
    epithet: 'Kâbe İçinde Doğan Tek Sahabî · Cömertlik ve İstiğnâ Sembolü',
    category: 'ilkler',
    tags: ['Kâbe Doğumlu', 'Mekke Fethi', 'Kureyş', 'Cömertlik', 'Hadis Râvisi'],
    lifespan: 'M. 556 civarı – H. 54 / M. 674 (Medine)',
    conversion: 'Mekke Fethi günü (H. 8 / M. 630)',
    tribe: 'Kureyş — Benî Esed (Hz. Hatice’nin yeğeni)',
    oneLiner: 'Tarihte Kâbe-i Muazzama’nın içinde doğan tek insan ve Hz. Hatice’nin yeğeni; altmış yıl Cahiliye’de, altmış yıl İslam’da yaşayıp muazzam cömertliği ve el açmama onuruyla tanınan büyük sahabî.',
    quote: {
      text: 'Vallahi seni hak ile gönderen Allah’a yemin olsun ki, senden sonra dünyadan ayrılıncaya kadar kimseden hiçbir şey eksiltmeyeceğim (kimseden hiçbir şey istemeyeceğim)!',
      context: 'Huneyn sonrası Resûlullah’ın (s.a.v.) “Mal tatlıdır; kim onu gönül tokluğuyla alırsa bereketlenir” nasihati üzerine ettiği ve ömür boyu tuttuğu yemin (Buhârî, Müslim)'
    },
    sections: {
      lifeAndIslam:
        'Müminlerin annesi Hz. Hatice’nin kardeşinin oğlu ve Zübeyr b. Avvâm’ın amcasının oğlu olan Hz. Hâkim b. Hizâm, Fil Vakası’ndan on üç yıl önce annesi Kâbe’nin içinde ziyarette bulunurken doğum sancısı tutması üzerine bizzat Kâbe’nin içinde dünyaya geldi; İslam kaynakları onun dışında Kâbe içinde doğan başka kimse bulunmadığını kaydeder. Cahiliye döneminde Kureyş’in hacılara yardım (rifâde) görevini yürüten, Dârünnedve’nin yöneticisi, son derece varlıklı, soylu ve cömert bir tüccardı.\n\nResûlullah (s.a.v.) ile nübüvvetten önce çok yakın bir dostluğu vardı; hatta Zeyd b. Hârise’yi Şam pazarından satın alıp halası Hz. Hatice’ye hediye eden kişi oydu. Müslüman olmadan önce dahi Şi‘b-i Ebî Tâlib boykotu sırasında gizlice gece vakti buğday yüklü develer göndererek Müslümanların açlıktan kırılmasını önlemeye çalıştı. Hicrî 8. yılda Mekke Fethi günü Müslüman oldu ve Resûlullah (s.a.v.) onun evini de “Kim Hâkim b. Hizâm’ın evine girerse emniyettedir!” buyurarak güvenlik sığınağı ilan etti.',
      historicalRole:
        'Müslüman olduktan sonra Huneyn Savaşı’na katıldı; Resûlullah (s.a.v.) ganimetten ona önce yüz deve, isteyince yüz deve daha, tekrar isteyince yüz deve daha verdi. Ardından Peygamber Efendimiz (s.a.v.) “Ey Hâkim! Bu mal yeşil ve tatlıdır; kim onu gönül tokluğuyla alırsa kendisine bereketli kılınır, kim de hırsla alırsa bereketi gider. Veren el alan elden hayırlıdır!” buyurdu. Bu nebevî ders Hz. Hâkim’in bütün hayatını değiştirdi: O andan itibaren vefat edinceye dek hiç kimseden —hatta Hz. Ebû Bekir ve Hz. Ömer’in beytülmâlden kendisine ayırdığı resmî maaş (atâ) dâhil— tek bir kuruş bile kabul etmedi.\n\nHicret edip Medine’ye yerleşti; Kureyş’in soy bilgisi (ensâb) ve tarihini en iyi bilen bilge olarak Hulefâ-yi Râşidîn’in danışma halkasında itibar gördü. Cahiliye döneminde yüz köle âzat edip yüz deve tasadduk ettiği gibi, İslam’a girdikten sonra da bu iyiliklerinin sevabının yazılacağını Resûlullah’tan (s.a.v.) müjde olarak aldı ve Müslümanlığında da ayrıca yüz köle âzat edip Arafat’ta yüz deve kurban ederek muazzam bir cömertlik sergiledi.',
      scholarlyLegacy:
        'Hz. Hâkim b. Hizâm, kırk civarında hadis rivayet etmiştir; ancak bu kırk hadisin neredeyse tamamı İslam iktisat, ticaret ve ahlâk fıkhının en temel sütunlarını oluşturur. Alışverişte tarafların dürüst davranıp malın kusurunu açıklaması hâlinde ticaretin bereketleneceğini bildiren *hıyâr-ı meclis* hadisi, “Yanında olmayan (sahip olmadığın) şeyi satma!” hadisi ve “Veren el alan elden üstündür” hadisi doğrudan onun rivayet ettiği meşhur sahîh metinlerdir.\n\nAyrıca Cahiliye’de yaptığı iyiliklerin İslam’a girdikten sonra kendisine fayda verip vermeyeceğini sorduğunda Resûlullah’ın (s.a.v.) “Sen geçmişte yaptığın bütün hayırlarla birlikte Müslüman oldun!” buyurması, İslam akâid ve fıkhında hidayet öncesi yapılan iyiliklerin hükmüne dair temel delil olmuştur.',
      characterAndLegacy:
        'Altmış yıl Cahiliye’de, altmış yıl da İslam’da olmak üzere yüz yirmi yıllık uzun bir ömür sürdü. Geçmişinde Bedir’de kurtulduğu günü hatırlayarak “Beni Bedir gününde (küfür üzere ölmekten) kurtaran Allah’a yemin olsun!” diye yemin eder, İslam’la şereflenmiş olmanın şükrünü daima taze tutardı.\n\nDevlet hazinesinden hakkı olan maaşı dahi almamakta direnince Hz. Ömer minbere çıkıp “Ey Müslümanlar, şahit olun ki ben Hâkim’e hakkını veriyorum ama o almayı reddediyor!” diyerek onun istiğnâ ve onurunu ümmete ilan etmiştir. Hicrî 54 yılında Medine’de vefat ettiğinde geride hem ticaret fıkhının altın ilkelerini hem de gözü tok cömertliğin eşsiz bir örneğini bıraktı.'
    },
    milestones: [
      { period: 'M. 556 civarı', title: 'Kâbe-i Muazzama İçinde Doğumu', detail: 'Tarihte Kâbe’nin içinde dünyaya gelen tek insan olarak doğdu; Kureyş’in seçkin lideri oldu.' },
      { period: 'M. 617–619', title: 'Boykot Yıllarında Gizli Yardım', detail: 'Henüz Müslüman olmadan Şi‘b-i Ebî Tâlib’deki Müslümanlara gizlice yiyecek kervanları ulaştırdı.' },
      { period: 'H. 8 / M. 630', title: 'Mekke Fethi ve Emniyet Evi', detail: 'Fetih günü Müslüman oldu; evi Resûlullah (s.a.v.) tarafından emniyet mekânı ilan edildi.' },
      { period: 'H. 8 / M. 630', title: 'Huneyn Dersi ve Ömür Boyu İstiğnâ Yemini', detail: '“Veren el alan elden hayırlıdır” hadisi üzerine kimseden hiçbir şey almamaya yemin etti.' },
      { period: 'H. 54 / M. 674', title: 'Medine’de Vefatı', detail: '120 yaşında, ticaret fıkhının en temel hadislerini miras bırakarak vefat etti.' }
    ],
    hadithSearchTerms: ['Hâkim b. Hizâm', 'Hakim bin Hizam', 'حكيم بن حزام'],
    relatedIds: ['hatice', 'zubeyr-bin-avvam', 'zeyd-bin-harise', 'omer', 'adi-bin-hatim'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'hakim-b-hizam'
  }
]
