import type { SahabeProfile } from './sahabeTypes'

const CLASSICAL_CORE = [
  'İbn Hacer, el-İsâbe',
  'İbnü’l-Esîr, Üsdü’l-Gâbe',
  'Zehebî, Siyeru A‘lâmi’n-Nübelâ',
  'İbn Sa‘d, et-Tabakâtü’l-Kübrâ'
]

export const SAHABE_PART_9: SahabeProfile[] = [
  {
    id: 'mikdad-bin-esved',
    name: 'Hz. Mikdâd b. Esved',
    nameAr: 'المقداد بن الأسود',
    epithet: 'İlk İslam Süvarisi · Bedir’in Kararlı Sesi',
    category: 'komutan',
    tags: ['İlk Müslümanlar', 'Habeşistan Hicreti', 'Bedir', 'Süvari', 'Mısır Fethi'],
    lifespan: 'M. 589 – H. 33 / M. 653 (Medine yakınları Cürf)',
    conversion: 'İlk yedi Müslümandan biri (Mekke dönemi)',
    tribe: 'Behrâ (Kudâa) — Kureyş’ten Esved b. Abdüyeğûs’un evlatlığı ve halîfi',
    oneLiner: 'İslam’ı ilk ilan eden yedi sahabeden biri ve Bedir’de “Biz sana İsrâiloğulları’nın Mûsâ’ya dediği gibi demeyiz” sözüyle tarihe geçen ilk İslam süvarisi.',
    quote: {
      text: 'Yâ Resûlallah! Allah sana neyi emrettiyse ona yürü, biz seninle beraberiz. Vallahi İsrâiloğulları’nın Mûsâ’ya “Sen ve Rabbin gidin savaşın, biz burada oturuyoruz” dedikleri gibi demeyiz; aksine sağında, solunda, önünde ve arkanda seninle birlikte savaşırız!',
      context: 'Bedir Savaşı öncesinde yapılan istişare meclisinde Resûlullah’ın (s.a.v.) yüzünü güldüren meşhur konuşması'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Mikdâd b. Amr el-Behrânî olup Kinde kabilesiyle antlaşma yaptığı için el-Kindî, Mekke’de kendisini evlat edinen Esved b. Abdüyeğûs’a nispetle de İbnü’l-Esved olarak şöhret bulmuştur. Evlat edinme âyeti (Ahzâb 33/5) nâzil olduktan sonra babasına nispetle Mikdâd b. Amr diye anılsa da tarih kitaplarında meşhur künyesiyle yer almıştır. İslam’ın en erken günlerinde iman ederek dinini açıktan ilan eden ilk yedi sahabeden biri olmuş, bu sebeple Mekke’de müşriklerin baskı ve eziyetlerine göğüs germiştir.\n\nİkinci Habeşistan hicretine katılarak dinini muhafaza etmiş, bir süre sonra Mekke’ye dönmüştür. Medine’ye hicret edebilmek için Utbe b. Gazvân ile birlikte Kureyş’in gönderdiği bir keşif birliğine katılmış, Müslüman birliğiyle karşılaşınca saf değiştirip İslam ordusuna iltihak ederek Medine’ye ulaşmıştır. Peygamber Efendimiz (s.a.v.) onu amcası Zübeyr b. Abdülmuttalib’in kızı Dubâa ile evlendirerek İslam’da nesep değil takva üstünlüğünü fiilen göstermiştir.',
      historicalRole:
        'Bedir Savaşı öncesinde Kureyş ordusuyla karşılaşma ihtimali doğunca Resûlullah (s.a.v.) ashâbıyla istişare ettiğinde Muhâcirler adına ilk söz alan Hz. Mikdâd’ın gür ve sarsılmaz çıkışı, Peygamber Efendimiz’in (s.a.v.) yüzünde büyük bir sevinç uyandırdı. Abdullah b. Mes‘ûd, “O gün Mikdâd’ın yerinde olmayı dünyadaki her şeye tercih ederdim” diyerek bu tarihî anın kıymetini dile getirmiştir. Bedir’de İslam ordusunun savaş meydanına at üzerinde çıkan ilk ve en meşhur süvarisi olarak (“Fârisü Resûlillâh”) üstün yararlık gösterdi.\n\nUhud, Hendek, Hayber, Mekke Fethi ve Huneyn dâhil bütün gazvelere katıldı; bilhassa Zâtükarad gazvesinde okçuluğu ve süvariliğiyle öne çıktı. Hz. Ömer döneminde Amr b. Âs’a destek amacıyla Mısır fethine gönderilen ve her biri “bin kişiye bedel” sayılan dört büyük komutandan biri oldu. Hz. Osman zamanında Kıbrıs ve İfrîkıye seferlerinde görev aldı, ayrıca Humus ve çevresinde idarî sorumluluklar üstlendi.',
      scholarlyLegacy:
        'Hz. Mikdâd, Resûlullah’tan (s.a.v.) kırk iki hadis rivayet etmiştir; bunların bir kısmı Buhârî ve Müslim’de yer alır. Özellikle savaş meydanında canını kurtarmak için kelime-i şehâdet getiren bir kimsenin öldürülemeyeceğine dair Peygamber Efendimiz’e (s.a.v.) sorduğu fıkhî soru, İslam devletler hukuku ve ceza fıkhında temel bir kaide oluşturmuştur. Ayrıca el emeğiyle geçinmenin fazileti ve fitne zamanında sükûneti korumanın önemi hakkındaki rivayetleri meşhurdur.\n\nKur’an kıraatine olan bağlılığıyla da tanınan Hz. Mikdâd, Şam ve Humus bölgesinde Übey b. Kâ‘b kıraatini öğreten ilk sahabelerdendir; Hz. Osman’ın Mushafları çoğaltma sürecinde Şam ehlinin kıraat geleneğinde önemli bir referans noktası teşkil etmiştir. Kendisinden Hz. Ali, İbn Abbâs, Enes b. Mâlik ve Cübeyr b. Nüfeyr gibi önde gelen sahabe ve tâbiîn âlimleri rivayette bulunmuştur.',
      characterAndLegacy:
        'Resûlullah’ın (s.a.v.) “Allah bana dört kişiyi sevmemi emretti ve kendisinin de onları sevdiğini bildirdi” buyurarak Ali, Ebû Zer ve Selmân ile birlikte adını andığı seçkin dört sahabeden biridir. Kişisel ilişkilerinde son derece açık sözlü, dalkavukluktan nefret eden bir mizaca sahipti; bir mecliste devlet adamını yüzüne karşı aşırı öven bir adamın yüzüne toprak serperek “Resûlullah bize meddahların yüzüne toprak serpmemizi emretti” hadisini fiilen tatbik etmiştir.\n\nEmîrlik görevlerinin insan nefsini nasıl etkilediğini bizzat tecrübe ettikten sonra bir daha idarî makam talep etmemeye yemin etmiş, ömrünün son yıllarını Medine yakınlarındaki Cürf’te sade bir hayat sürerek geçirmiştir. Hicrî 33 yılında yetmiş yaş civarında vefat edince cenaze namazını bizzat Hz. Osman kıldırmış ve Cennetü’l-Bakî‘a defnedilmiştir.'
    },
    milestones: [
      { period: 'M. 610–615', title: 'İlk İman ve Habeşistan Hicreti', detail: 'İslam’ı açıktan ilan eden ilk yedi sahabeden biri oldu ve Habeşistan’a hicret etti.' },
      { period: 'H. 2 / M. 624', title: 'Bedir İstişaresi ve İlk Süvarilik', detail: 'Bedir öncesi tarihî konuşmasıyla Resûlullah’ı (s.a.v.) sevindirdi ve meydanda at üzerinde çarpıştı.' },
      { period: 'H. 6 / M. 627', title: 'Zâtükarad Gazvesi', detail: 'Medine’nin develerini kaçıran baskıncıları takip eden süvari birliğinde ön safta yer aldı.' },
      { period: 'H. 20 / M. 641', title: 'Mısır Fethine Destek Komutanlığı', detail: 'Hz. Ömer tarafından Amr b. Âs’a “bin kişiye bedel” dört komutandan biri olarak gönderildi.' },
      { period: 'H. 33 / M. 653', title: 'Vefatı', detail: 'Cürf’te vefat etti; cenaze namazını Hz. Osman kıldırdı ve Bakî‘ Kabristanı’na defnedildi.' }
    ],
    hadithSearchTerms: ['Mikdâd', 'Mikdad b. Esved', 'المقداد بن الأسود'],
    relatedIds: ['ammar-bin-yasir', 'ebu-zer', 'selman-i-farisi', 'amr-bin-as', 'zubeyr-bin-avvam'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'mikdad-b-esved'
  },
  {
    id: 'hanzala-bin-ebi-amir',
    name: 'Hz. Hanzala b. Ebî Âmir',
    nameAr: 'حنظلة بن أبي عامر',
    epithet: 'Gasîlü’l-Melâike (Meleklerin Yıkadığı Şehit)',
    category: 'komutan',
    tags: ['Ensar', 'Uhud Şehidi', 'Gasîlü’l-Melâike', 'Fedakârlık', 'Evs'],
    lifespan: 'M. 600 civarı – H. 3 / M. 625 (Uhud)',
    conversion: 'Hicret öncesi Medine’de genç yaşta',
    tribe: 'Ensar — Evs (Benî Amr b. Avf)',
    oneLiner: 'Uhud sabahı yeni evlendiği gecenin ardından cihad çağrısını duyunca yıkanmaya dahi vakit ayırmadan cepheye koşan ve şehit olunca melekler tarafından yıkandığı müjdelenen genç sahabî.',
    quote: {
      text: 'Arkadaşınız Hanzala’yı şu an melekler yıkıyor!',
      context: 'Uhud şehadetinin ardından Resûlullah’ın (s.a.v.) sahabeye bildirdiği meşhur müjde'
    },
    sections: {
      lifeAndIslam:
        'Medine’nin Evs kabilesine mensup olan Hz. Hanzala, İslam öncesi dönemde Medine’de “er-Râhib” lakabıyla tanınan ancak Resûlullah’a (s.a.v.) şiddetle düşmanlık besleyip Mekke’ye kaçan Ebû Âmir el-Fâsık’ın oğludur. Babasının İslam’a karşı yürüttüğü bütün muhalefete rağmen Hanzala genç yaşta hakikate teslim olmuş, imanındaki ihlas ve sağlamlıkla Ensar gençleri arasında temayüz etmiştir.\n\nHicrî 3. yılın Şevval ayında Uhud Savaşı’nın hemen arifesinde, Abdullah b. Übey’in kızı Cemîle ile evlenmişti. Gerdek gecesi için Resûlullah’tan (s.a.v.) o gece Medine’de kalmak üzere izin aldı; niyeti sabah namazını kılıp derhâl İslam ordusuna katılmaktı. Aile bağları ile dinin çağrısı arasında kaldığı o kritik anda iman ve sadakatini her şeyin üstünde tuttu.',
      historicalRole:
        'Sabah vakti Medine sokaklarında cihad çağrısı yankılanıp ordunun Uhud’a hareket ettiği duyulunca, Hz. Hanzala gusül abdesti almaya dahi vakit harcamadan silahını kuşanıp cepheye koştu. Savaş başladığında müşrik ordusunun başkomutanı Ebû Süfyân b. Harb’in üzerine atıldı; atının bacaklarını keserek Ebû Süfyân’ı yere düşürdü ve tam işini bitirmek üzereyken müşriklerden Şeddâd b. Esved’in arkadan sapladığı mızrakla şehit düştü.\n\nBabası Ebû Âmir o gün müşrik safında yer alıyordu; oğlunun şehit düştüğünü görünce müşriklerin diğer şehitlere yaptığı müsle (vücut bütünlüğünü bozma) işkencesini engelleyip Hanzala’nın naaşına dokunulmamasına çabaladı. Çarpışmaların ardından Resûlullah (s.a.v.) sahabeye “Arkadaşınız Hanzala’yı melekler yıkıyor, ailesine sorun bakalım hâli neydi?” buyurdu. Eşi Cemîle’den geceki durumu öğrenilince, meleklerin onu gökle yer arasında gümüş bir leğende yağmur suyuyla yıkadığı hakikati ümmete mal oldu.',
      scholarlyLegacy:
        'Hz. Hanzala genç yaşta şehit düştüğü için doğrudan hadis rivayeti bulunmamakla birlikte, onun Uhud’daki şehadeti ve “Gasîlü’l-Melâike” olayı İslam fıkhında ve siyer literatüründe önemli bir delil teşkil etmiştir. Fıkıh âlimleri, savaş meydanında cünüp olarak şehit düşen kimsenin yıkanıp yıkanmayacağı meselesini tartışırken Hz. Hanzala hadisesini temel referanslardan biri olarak değerlendirmişlerdir.\n\nİmam Ebû Hanîfe, şehitlerin normalde yıkanmayacağını ancak cünüp olarak şehit düşenlerin yıkanacağını savunurken bu kıssayı esas almış; diğer cumhur ulema ise meleklerin yıkamasını Hanzala’ya mahsus bir keramet sayarak şehidin yıkanmaması hükmünü umumî kabul etmiştir. Böylece onun tek bir sabahlık fedakârlığı fıkıh mezheplerinin istidlal dünyasında asırlarca canlı kalmıştır.',
      characterAndLegacy:
        'Hz. Hanzala’nın en bariz vasfı, Allah’ın davetine icabette gösterdiği tereddütsüz acelecilik ve nebevî muhabbettir. Evlilik gibi insan hayatının en tatlı ve meşru sevincini, Resûlullah’ı (s.a.v.) meydanda yalnız bırakmama şuuru uğruna bir anda geride bırakabilmiştir. Bu sebeple Evs kabilesi asırlar boyu Hazrec’e karşı iftihar ederken “Aramızda meleklerin yıkadığı Hanzala var!” sözünü en büyük şeref vesilesi saymıştır.\n\nŞehadetinin ardından geride bıraktığı eşi Cemîle’den doğan oğlu Abdullah b. Hanzala, Medine’nin önde gelen tâbiîn ve sahabe çocuklarından biri olmuş, Hicrî 63’te Harre Vakası’nda Medinelilerin önderliğini üstlenmiştir. Hz. Hanzala’nın kabri Uhud Şehitliği’nde olup İslam tarihinde gençliğin, adanmışlığın ve samimiyetin sembolü olarak yâd edilmektedir.'
    },
    milestones: [
      { period: 'M. 621–622', title: 'Babasının Muhalefetine Rağmen İman', detail: 'İslam düşmanı babası Ebû Âmir’in tavrına rağmen Medine’de gönülden Müslüman oldu.' },
      { period: 'H. 3 / M. 625 (Gece)', title: 'Evliliği ve Uhud Arifesi', detail: 'Cemîle bint Abdullah ile evlendi; sabah cihad çağrısını duyunca yıkanmadan cepheye koştu.' },
      { period: 'H. 3 / M. 625 (Sabah)', title: 'Ebû Süfyân ile Mücadele ve Şehadet', detail: 'Müşrik komutanı Ebû Süfyân’ı yere düşürdü; Şeddâd b. Esved’in darbesiyle şehit oldu.' },
      { period: 'H. 3 / M. 625 (Sonrası)', title: 'Gasîlü’l-Melâike Müjdesi', detail: 'Resûlullah (s.a.v.) onun melekler tarafından yıkandığını sahabeye haber verdi.' }
    ],
    hadithSearchTerms: ['Hanzala', 'Gasîlü’l-Melâike', 'حنظلة بن أبي عامر'],
    relatedIds: ['hamza', 'enes-bin-nadr', 'ebu-ducane', 'nesibe-bint-kab', 'musab-bin-umeyr'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'hanzala-b-ebi-amir'
  },
  {
    id: 'enes-bin-nadr',
    name: 'Hz. Enes b. Nadr',
    nameAr: 'أنس بن النضر',
    epithet: 'Uhud’da Cennetin Kokusunu Alan Şehit',
    category: 'komutan',
    tags: ['Ensar', 'Uhud Şehidi', 'Ahzâb 23', 'Cesaret', 'Hazrec'],
    lifespan: 'M. 590 civarı – H. 3 / M. 625 (Uhud)',
    conversion: 'Hicret öncesi Medine’de',
    tribe: 'Ensar — Hazrec (Benî Neccâr)',
    oneLiner: 'Bedir’i kaçırdığı için derin pişmanlık duyup Uhud’da “Muhammed öldürüldüyse siz de onun uğruna ölün!” diyerek çarpışan ve hakkında Ahzâb 23. âyetin nâzil olduğu kahraman sahabî.',
    quote: {
      text: 'Cennetin kokusu ne güzel! Vallahi ben Uhud’un ötesinden cennetin kokusunu alıyorum!',
      context: 'Uhud’da dağılma anında Sa‘d b. Muâz’a hitaben söylediği ve ardından şehadete yürüdüğü meşhur sözü'
    },
    sections: {
      lifeAndIslam:
        'Resûlullah’ın (s.a.v.) hizmetkârı Hz. Enes b. Mâlik’in amcası olan Enes b. Nadr, Medine’nin Hazrec kabilesine bağlı Benî Neccâr kolundandır. İslam Medine’ye ulaştığında erken dönemde iman etmiş, özü sözü doğru, vakur ve yiğit bir Ensar mensubu olarak tanınmıştır. Hicrî 2. yılda gerçekleşen Bedir Savaşı’na çeşitli mazeretler sebebiyle katılamamış, bu durum içinde derin bir hasret ve üzüntü bırakmıştır.\n\nBedir’den sonra Resûlullah’ın (s.a.v.) huzuruna gelerek “Yâ Resûlallah! Müşriklerle yaptığın ilk savaşta bulunamadım; eğer Allah bana onlarla bir başka çarpışmada bulunmayı nasip ederse neler yapacağımı görecektir!” diyerek samimi bir ahitte bulunmuştur. Bu sözü, bir yıl sonra Uhud meydanında eksiksiz biçimde yerine getirecektir.',
      historicalRole:
        'Uhud Savaşı’nda okçuların tepeden ayrılmasıyla İslam ordusunda büyük bir kargaşa yaşanıp “Muhammed öldürüldü!” şayiası yayılınca, bazı müminler kederden silahlarını bırakıp oturmuşlardı. Hz. Enes b. Nadr onların yanından geçerken “Ne oturuyorsunuz?” diye sordu. “Resûlullah öldürüldü” cevabını alınca iman tarihine altın harflerle kazınan şu çıkışı yaptı: “O hâlde ondan sonra yaşayıp ne yapacaksınız? Kalkın ve onun uğrunda öldüğü dava için siz de ölün!”\n\nArdından müşrik saflarına doğru atılırken Sa‘d b. Muâz ile karşılaştı ve “Ey Sa‘d, Uhud’un eteklerinden cennetin kokusunu alıyorum!” diyerek en yoğun çatışma hattına daldı. Eşsiz bir kahramanlıkla çarpıştıktan sonra şehit düştü. Savaş sonunda mübarek bedeninde seksen küsur kılıç, mızrak ve ok yarası tespit edildi; yüzü ve vücudu tanınmaz hâle geldiği için onu ancak kız kardeşi Rubeyyi‘ bint Nadr parmak uçlarındaki işaretten teşhis edebildi.',
      scholarlyLegacy:
        'Hz. Enes b. Nadr’ın bu sarsılmaz ahde vefası üzerine Kur’an-ı Kerîm’de “Müminler içinde Allah’a verdikleri sözde duran nice erler vardır; kimi adağını yerine getirip şehit oldu, kimi de beklemektedir; onlar sözlerini asla değiştirmemişlerdir” (Ahzâb 33/23) âyeti nâzil olmuştur. Yeğeni Enes b. Mâlik, sahabenin bu âyetin bizzat amcası ve onun gibi Uhud’da sebat edenler hakkında indiğini kabul ettiğini Sahîh-i Buhârî’de rivayet eder.\n\nAyrıca Hz. Enes b. Nadr’ın adı İslam ceza hukukunda kısas ve af bahsinde de zikredilir. Kız kardeşi Rubeyyi‘ bir cariyenin dişini kırdığında Resûlullah (s.a.v.) kısas hükmünü verince Enes b. Nadr “Yâ Resûlallah, Rubeyyi‘in dişi mi kırılacak? Hayır, seni hak ile gönderene yemin olsun ki kırılmayacak!” diyerek Allah’a hüsn-i zan ve ümit beslemiş; tam o sırada karşı taraf kısastan vazgeçip affedince Resûlullah (s.a.v.) “Allah’ın öyle kulları vardır ki O’nun adına yemin etseler, Allah onları yalancı çıkarmaz” buyurmuştur.',
      characterAndLegacy:
        'Hz. Enes b. Nadr, müminin davasına olan bağlılığının şahıslarla sınırlı kalmayıp tevhid hakikatine dayandığını Uhud’un en karanlık anında hatırlatan öncüdür. Dağılma ve panik anlarında toplumu yeniden ayağa kaldıran o tek cümlesi, İslam tarihinin kriz psikolojisi ve liderlik örnekleri arasında müstesna bir yere sahiptir.\n\nMütevazı, gösterişten uzak ama sözünün eri bir karakter olarak yaşadı ve sözünü kanıyla mühürledi. Yeğeni Enes b. Mâlik’e bizzat kendi adını vermiş olması, aile içinde ve bütün ümmet hafızasında onun hatırasının ne denli aziz tutulduğunu gösterir. Uhud Şehitliği’nde yatan mübarek bedeninin hikâyesi, ihlâs ve sadakatin en duru timsali olmayı sürdürmektedir.'
    },
    milestones: [
      { period: 'H. 2 / M. 624', title: 'Bedir Hasreti ve Allah’a Ahit', detail: 'Bedir’i kaçırdığı için üzüldü ve bir sonraki savaşta üstün fedakârlık göstereceğine söz verdi.' },
      { period: 'H. 3 / M. 625', title: 'Uhud’da Moral ve Diriliş Çağrısı', detail: 'Resûlullah’ın (s.a.v.) şehit edildiği şayiasına karşı “Onun öldüğü dava uğruna ölün!” diyerek safları toparladı.' },
      { period: 'H. 3 / M. 625', title: 'Seksen Küsur Yara ile Şehadet', detail: 'Uhud’un eteklerinden cennet kokusu aldığını söyleyerek ileri atıldı ve şehit düştü.' },
      { period: 'H. 5 / M. 627', title: 'Ahzâb 23. Âyet ile Ölümsüzleşmesi', detail: 'Allah’a verdiği sözde duran müminleri öven âyetin nüzulüne vesile olan örnek şahsiyet oldu.' }
    ],
    hadithSearchTerms: ['Enes b. Nadr', 'Enes bin Nadr', 'أنس بن النضر'],
    relatedIds: ['enes-bin-malik', 'hamza', 'hanzala-bin-ebi-amir', 'ebu-ducane', 'musab-bin-umeyr'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'enes-b-nadr'
  },
  {
    id: 'asim-bin-sabit',
    name: 'Hz. Âsım b. Sâbit',
    nameAr: 'عاصم بن ثابت',
    epithet: 'Hamîyü’d-Debr (Arıların Koruduğu Şehit)',
    category: 'komutan',
    tags: ['Ensar', 'Bedir', 'Uhud', 'Recî‘ Vakası', 'Okçu', 'Keramet'],
    lifespan: 'M. 590 civarı – H. 4 / M. 625 (Recî‘)',
    conversion: 'Akabe ve hicret öncesi Medine dönemi',
    tribe: 'Ensar — Evs (Benî Amr b. Avf)',
    oneLiner: 'Bedir ve Uhud’un seçkin okçusu; Recî‘ baskınında müşriklerin himayesini reddederek şehit düşen ve Allah’ın arı sürüleri göndererek mübarek naaşını koruduğu kahraman komutan.',
    quote: {
      text: 'Ben asla bir müşrikin himayesine girmem! Allah’ım, Peygamberine durumumuzu haber ver!',
      context: 'Recî‘ suyunda kuşatıldıklarında teslim olmayı reddedip çarpışmaya başlarken yaptığı dua'
    },
    sections: {
      lifeAndIslam:
        'Medine’nin Evs kabilesinden olan Hz. Âsım b. Sâbit el-Eklah, İslam’ı erken dönemde kabul eden, cesareti, isabetli okçuluğu ve şairliğiyle tanınan bir Ensar yiğidiydi. Hz. Ömer’in oğlu Âsım’ın annesi Cemîle’nin babası, dolayısıyla meşhur halife Ömer b. Abdülazîz’in de büyük dedesidir. Medine’ye hicretin ardından Resûlullah (s.a.v.) onu Muhâcirlerden Abdullah b. Cahş ile kardeş (muâhât) kılmıştır.\n\nAllah yolunda hiçbir müşrike dokunmamaya ve hiçbir müşrikin de kendisine dokunmamasına yemin edecek derecede tevhid onuruna ve iffetine düşkün bir mümin olarak bilinirdi. Bedir Savaşı öncesinde Resûlullah’ın (s.a.v.) savaş düzeni ve ok atış mesafesi üzerine sorduğu soruya verdiği teknik ve isabetli cevap, Peygamber Efendimiz’in (s.a.v.) takdirini kazanmış ve bizzat “Savaş Âsım’ın dediği gibi yapılır” övgüsüne mazhar olmuştur.',
      historicalRole:
        'Bedir Savaşı’nda ön saflarda çarpıştı; Uhud Savaşı’nda ise Resûlullah’ın (s.a.v.) etrafında ölümüne sebat eden sayılı sahabelerden biri oldu. Uhud’da Kureyş’in sancaktarlarından Talha b. Ebî Talha’nın iki oğlu Müsâfi‘ ve Hâris’i oklarıyla etkisiz hâle getirdi. Bunun üzerine onların annesi Sülâfe bint Sa‘d, Âsım’ın kafatasını getirene yüz deve ödül vereceğine ve onun kafatasından şarap içeceğine yemin etti.\n\nHicrî 4. yılda Adal ve Kâre kabileleri İslam’ı öğrenmek bahanesiyle muallim isteyince Resûlullah (s.a.v.), Hz. Âsım b. Sâbit başkanlığında on (veya altı) kişilik bir irşad heyetini gönderdi. Heyet, Hüzeyl kabilesine ait Recî‘ suyuna vardığında Lihyânoğulları tarafından iki yüz okçuyla pusuya düşürüldü. Müşrikler can güvenliği sözü vererek teslim olmalarını istediğinde Hz. Âsım “Bir müşrikin emanına asla girmem!” diyerek arkadaşlarıyla birlikte bir tepeye çekildi, okları bitinceye dek kahramanca çarpıştı ve yedi arkadaşıyla birlikte şehit düştü.',
      scholarlyLegacy:
        'Hz. Âsım b. Sâbit’in Recî‘’de kuşatma altındayken okuduğu recez şiirleri ve savaş taktiğine dair Bedir’de sergilediği askerî muhakeme, klasik siyer ve megâzî eserlerinin temel metinleri arasında yer alır. İbn İshâk ve Vâkıdî gibi ilk dönem tarihçileri onun okçuluk stratejisini —düşman iki yüz arşın mesafedeyken ok atmak, yaklaşınca mızrak ve ardından kılıç kullanmak— İslam harp sanatının erken bir kaidesi olarak naklederler.\n\nOnun teslimiyeti reddedip şehadeti seçmesi, aynı heyette bulunan Hubeyb b. Adî’nin ise eman kabul edip esir düşmesi, fıkıh ve siyer âlimlerinin “azimet ve ruhsat” kavramlarını izah ederken başvurdukları en çarpıcı örnektir. Her iki sahabenin de İslam hukuku ve ahlâkı açısından meşru ama farklı derecelerdeki duruşu, dinin zor şartlar altındaki esnekliğini ve yüceliğini göstermektedir.',
      characterAndLegacy:
        'Hz. Âsım şehit düştükten sonra müşrikler, Sülâfe’ye satıp yüz deve ödülü almak amacıyla başını kesmek için naaşına yaklaştılar. Ancak tam o anda Allah Teâlâ bulut gibi yoğun bir yaban arısı (debr) sürüsü gönderdi; arılar Âsım’ın mübarek bedenini tamamen sararak kimsenin yaklaşmasına izin vermedi. Müşrikler “Gece olunca arılar dağılır, o zaman alırız” diyerek bekledilerse de gece şiddetli bir sel geldi ve Hz. Âsım’ın naaşını alıp götürdü.\n\nBöylece Allah Teâlâ, hayatında hiçbir müşrikin kendisine dokunmaması için yemin eden salih kulunun bedenini vefatından sonra da korudu. Bu eşsiz keramet sebebiyle İslam tarihinde “Hamîyü’d-Debr” (arıların koruduğu şehit) lakabıyla ölümsüzleşti. Hz. Ömer bu hâdiseyi duyduğunda “Allah, mümin kulunu hayatında koruduğu gibi ölümünden sonra da muhafaza eder” diyerek hayranlığını dile getirmiştir.'
    },
    milestones: [
      { period: 'H. 2 / M. 624', title: 'Bedir Savaşı ve Harp Taktiği', detail: 'Savaş nizamı hakkındaki isabetli görüşü Resûlullah (s.a.v.) tarafından onaylandı ve meydanda üstün yararlık gösterdi.' },
      { period: 'H. 3 / M. 625', title: 'Uhud’da Sebat ve Okçuluk', detail: 'Peygamber Efendimiz’i (s.a.v.) savunan seçkin halkada yer aldı ve Kureyş’in önde gelen sancaktarlarını saf dışı bıraktı.' },
      { period: 'H. 4 / M. 625', title: 'Recî‘ İrşad Heyeti Komutanlığı', detail: 'Resûlullah (s.a.v.) tarafından Adal ve Kâre kabilelerine İslam’ı öğretmek üzere gönderilen birliğe emîr tayin edildi.' },
      { period: 'H. 4 / M. 625', title: 'Recî‘ Şehadeti ve Arı Kerameti', detail: 'Müşriklerin himayesini reddederek şehit düştü; Allah naaşını arı sürüleri ve sel ile korudu.' }
    ],
    hadithSearchTerms: ['Âsım b. Sâbit', 'Asım bin Sabit', 'عاصم بن ثابت'],
    relatedIds: ['hubeyb-bin-adi', 'omer', 'hamza', 'ebu-ducane', 'hanzala-bin-ebi-amir'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'asim-b-sabit'
  },
  {
    id: 'hubeyb-bin-adi',
    name: 'Hz. Hubeyb b. Adî',
    nameAr: 'خبيب بن عدي',
    epithet: 'İdam Sehpasında İki Rekât Namaz Çığırını Açan Şehit',
    category: 'ilkler',
    tags: ['Ensar', 'Bedir', 'Recî‘ Vakası', 'Şehadet', 'İki Rekât Namaz', 'Keramet'],
    lifespan: 'M. 590 civarı – H. 4 / M. 625 (Mekke, Ten‘îm)',
    conversion: 'Hicret öncesi Medine’de',
    tribe: 'Ensar — Evs (Benî Cahcebâ)',
    oneLiner: 'Recî‘ baskınında esir alınıp Mekke’de idam edilmeden önce iki rekât namaz kılarak İslam’da güzel bir sünnet başlatan ve darağacında dahi Resûlullah’a (s.a.v.) eşsiz muhabbetini haykıran şehit.',
    quote: {
      text: 'Müslüman olarak öldürüldükten sonra, Allah yolunda hangi yanım üzerine düşeceğime hiç aldırmam!',
      context: 'Mekke’de Ten‘îm mevkiinde darağacına çıkarılırken okuduğu meşhur şiirinden'
    },
    sections: {
      lifeAndIslam:
        'Medine’nin Evs kabilesine mensup olan Hz. Hubeyb b. Adî, hicret öncesinde İslam’ı kabul eden, halîm, vefakâr ve ibadete düşkün bir Ensar sahabîsiydi. Bedir Savaşı’na katılarak ön saflarda çarpıştı ve bu savaşta Kureyş’in ileri gelenlerinden Hâris b. Âmir’i öldürdü. Uhud’da da İslam sancağı altında yer alarak sadakatini pekiştirdi.\n\nHicrî 4. yılda Resûlullah’ın (s.a.v.) İslam’ı öğretmek üzere gönderdiği Recî‘ heyetinde Âsım b. Sâbit’in emri altında görev aldı. Lihyânoğulları’nın hain pususu sırasında Hz. Âsım ve arkadaşları çarpışarak şehit düşerken, Hz. Hubeyb ve Zeyd b. Desine müşriklerin verdiği can güvenliği sözüne binaen teslim oldular; ancak müşrikler ahitlerini bozup ikisini de bağlayarak Mekke’ye götürüp Kureyşlilere sattılar.',
      historicalRole:
        'Hz. Hubeyb’i, Bedir’de öldürdüğü Hâris b. Âmir’in oğulları intikam almak amacıyla satın aldılar ve haram aylar çıkıncaya kadar hapsettiler. Esaret günlerinde zincire vurulu hâlde tutulduğu evde Allah’ın ikramıyla mevsimi olmadığı hâlde elinde taze üzüm salkımı yerken görüldü; bu keramete bizzat evin hanımı Mâviye (veya Hâris’in kızı) şahitlik etti ve onun ne denli hayırlı bir esir olduğunu ömür boyu anlattı.\n\nHaram aylar çıkınca müşrikler onu Harem sınırları dışındaki Ten‘îm mevkiine götürüp darağacına astılar. Öldürülmeden hemen önce “Bana izin verin iki rekât namaz kılayım” dedi ve namazını kısa tutarak “Eğer ölümden korktuğumu sanmayacak olsaydınız namazı uzatırdım” buyurdu. Ardından kendisine “Şu an senin yerinde Muhammed’in olmasını, senin de ailenin yanında bulunmanı ister miydin?” diye sorulunca, “Vallahi ben ailemin yanında sağ salim otururken Resûlullah’ın (s.a.v.) ayağına tek bir dikenin bile batmasına razı olmam!” sözüyle iman ve muhabbetin zirvesini ilan etti.',
      scholarlyLegacy:
        'Hz. Hubeyb b. Adî, ölüm anından önce iki rekât namaz kılma sünnetini (sünnet-i hasene) İslam tarihinde ilk kez uygulayan sahabîdir; İmam Buhârî, Sahîh’inde onun bu fiiline özel bir vurgu yapar ve pek çok fıkıh âlimi bu uygulamayı ölüm cezasına çarptırılan veya şehadete yürüyen mümin için müstehap bir gelenek olarak kaydetmiştir.\n\nAyrıca esaret altında kendisine verilen usturayla evin küçük çocuğuna zarar vermeden yalnızca temizliğini yapıp çocuğu annesine güvenle teslim etmesi, İslam savaş ve esaret ahlâkının —masumlara ve çocuklara asla el uzatılmaması ilkesinin— en canlı delillerinden biri olarak siyer ve hukuk kitaplarına geçmiştir. Darağacında okuduğu “Ve lestü übâlî hîne uktelü müslimen…” matla‘lı kasidesi, Arap edebiyatı ve İslam şehadet literatürünün en çok ezberlenen metinlerindendir.',
      characterAndLegacy:
        'Esir tutulduğu evin hanımının “Hayatımda Hubeyb’den daha hayırlı bir esir görmedim” şeklindeki şahadeti, onun en zorlu şartlarda dahi nebevî terbiyeyi ve nezaketi nasıl koruduğunu ortaya koyar. İdam sehpasına bağlandığında yüzünü kıbleye çevirmek istemiş, müşrikler onu aksi yöne döndürdüklerinde Allah’ın kudretiyle yüzünün tekrar Kâbe’ye yöneldiği rivayet edilmiştir.\n\nŞehit edilirken “Allah’ım! Burada selâmımı Resûlullah’a ulaştıracak kimse yok, ona benden selâm ulaştır” diye dua etmiş; aynı saatte Medine’de Mescid-i Nebevî’de oturan Peygamber Efendimiz (s.a.v.) “Ve aleyhisselâm! Kureyş Hubeyb’i şehit etti” buyurmuştur. Ardından Resûlullah’ın (s.a.v.) görevlendirdiği Amr b. Ümeyye ed-Damrî gizlice Mekke’ye girip onun mübarek naaşını darağacından indirerek müşriklerin elinden kurtarmıştır.'
    },
    milestones: [
      { period: 'H. 2 / M. 624', title: 'Bedir Gazvesi', detail: 'İslam’ın ilk büyük zaferinde ön safta çarpıştı ve Hâris b. Âmir’i saf dışı bıraktı.' },
      { period: 'H. 4 / M. 625', title: 'Recî‘ Vakası ve Mekke’de Esaret', detail: 'İrşad heyetinde pusuya düşürülüp Kureyş’e satıldı; esaretinde üzüm kerametiyle müşrikleri hayrete düşürdü.' },
      { period: 'H. 4 / M. 625', title: 'İki Rekât Namaz ve Ten‘îm Şehadeti', detail: 'Ölüm öncesi iki rekât namaz kılma geleneğini başlattı; “Muhammed’in ayağına diken batmasına razı olmam” diyerek şehit oldu.' },
      { period: 'H. 4 / M. 625', title: 'Naaşının Kurtarılması', detail: 'Resûlullah’ın (s.a.v.) gönderdiği Amr b. Ümeyye ed-Damrî, gece vakti naaşını darağacından indirdi.' }
    ],
    hadithSearchTerms: ['Hubeyb b. Adî', 'Hubeyb', 'خبيب بن عدي'],
    relatedIds: ['asim-bin-sabit', 'amr-bin-umeyye', 'sumeyye', 'bilal-i-habesi', 'hamza'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'hubeyb-b-adi'
  },
  {
    id: 'bera-bin-malik',
    name: 'Hz. Berâ b. Mâlik',
    nameAr: 'البراء بن مالك',
    epithet: 'Yemâme ve Tüster’in Korkusuz Fedaisi',
    category: 'komutan',
    tags: ['Ensar', 'Uhud', 'Yemâme', 'Tüster Şehidi', 'Duası Makbul', 'Cesaret'],
    lifespan: 'M. 595 civarı – H. 20 / M. 641 (Tüster, İran)',
    conversion: 'Hicret öncesi Medine’de genç yaşta',
    tribe: 'Ensar — Hazrec (Benî Neccâr)',
    oneLiner: 'Enes b. Mâlik’in öz kardeşi; Yemâme’de Müseylime’nin surla çevrili bahçesine kalkanlar üzerinde atlayıp kapıyı açarak zaferi getiren ve duası geri çevrilmeyen büyük kahraman.',
    quote: {
      text: 'Ey Müslümanlar! Beni bir kalkanın üzerine koyup mızraklarınızla bahçenin içine atın; ya kapıyı size açarım ya da şehit olurum!',
      context: 'Yemâme Savaşı’nda Hadîkatü’l-Mevt (Ölüm Bahçesi) surları önünde zaferi getiren tarihî çıkışı'
    },
    sections: {
      lifeAndIslam:
        'Resûlullah’ın (s.a.v.) on yıl hizmetinde bulunan Hz. Enes b. Mâlik’in öz kardeşi olan Berâ b. Mâlik, Medine’nin Benî Neccâr kolundandır. Annesi, İslam tarihinin seçkin hanım sahabelerinden Ümmü Süleym bint Milhân’dır. Küçük yaşta İslam’la şereflenmiş, nebevî terbiyenin gölgesinde yetişmiştir.\n\nBedir Savaşı’na yaşı küçük olduğu için katılamamış, ancak Uhud’dan itibaren Hendek, Rıdvan Biatı, Hayber, Mekke Fethi ve Huneyn dâhil bütün büyük gazvelerde ön saflarda çarpışmıştır. Görünüşü son derece mütevazı, saçı başı dağınık ve dünyalığa hiç iltifat etmeyen bu genç sahabî, savaş meydanına çıktığında eşine az rastlanır bir cesaret sergilerdi.',
      historicalRole:
        'Hz. Berâ’nın adı özellikle Hz. Ebû Bekir dönemindeki Yemâme Savaşı ile ölümsüzleşmiştir. Yalancı peygamber Müseylimetü’l-Kezzâb’ın ordusu yenilip yüksek duvarlarla çevrili büyük bir bahçeye (Hadîkatü’r-Rahmân / Hadîkatü’l-Mevt) sığınıp kapıları kilitleyince İslam ordusu içeri girmekte zorlandı. Tam o kritik anda Hz. Berâ, kendisini bir kalkanın üzerine koyup mızraklarla surun üzerinden içeri atmalarını istedi. Tek başına binlerce mürtedin arasına düştü, seksenin üzerinde yara almasına rağmen yılmadan kapıya ulaşıp sürgüyü açtı ve İslam ordusunun içeri girerek kesin zafer kazanmasını sağladı.\n\nYemâme’den sonra bir ay boyunca bizzat Hâlid b. Velîd’in ilgisiyle tedavi görüp iyileşti. Ardından Hz. Ömer dönemindeki Irak ve İran fetihlerine katıldı; Kadisiye, Medâin ve Celûlâ cephelerinde yüzü aşkın teke tek mübarezeyi kazanarak destan yazdı. Hicrî 20 yılında İran’daki Tüster kuşatmasında Ebû Mûsâ el-Eş‘arî’nin ordusunda yer aldı; şiddetli çatışmalar sırasında kardeşi Enes’in kollarında Allah’a dua edip şehadet şerbetini içti.',
      scholarlyLegacy:
        'Hz. Berâ b. Mâlik, Resûlullah’ın (s.a.v.) “Nice üstü başı tozlu, kapılardan çevrilen kimseler vardır ki Allah’a yemin etseler Allah onları mutlaka doğrular; Berâ b. Mâlik onlardandır” (Tirmizî; Müslim şerhleri) buyurduğu müstesna sahabelerdendir. Bu hadis, İslam tasavvuf ve ahlâk literatüründe dış görünüşün değil kalbî ihlâsın ve Allah katındaki değerin ölçüt olduğuna dair en temel delillerden biri olarak okunur.\n\nÖte yandan Hz. Ömer’in komutanlarına “Berâ b. Mâlik’i orduların başına komutan yapmayın; zira o gözü pekliği yüzünden askerleri helake sürükleyebilir” şeklindeki tembihi, İslam devlet ve harp idaresinde ferdi kahramanlık ile kumandanlık tedbirinin nasıl ayrıştırıldığını gösteren tarihî bir yönetim ilkesi olarak kaynaklarda zikredilir.',
      characterAndLegacy:
        'Savaş dışındaki zamanlarda son derece sakin, sesi güzel ve Kur’an’ı hüzünlü bir edayla okuyan mütevazı bir mümin olan Hz. Berâ, düşmanla karşılaştığında adeta bambaşka bir heybete bürünürdü. Tüster kuşatması çetinleşip Müslümanlar bunalınca askerler Resûlullah’ın (s.a.v.) onun hakkındaki müjdesini hatırlayarak “Ey Berâ! Rabbin üzerine yemin et de bize yardım etsin!” diye ricada bulundular.\n\nHz. Berâ ellerini açıp “Allah’ım, Senden düşmanın omuzlarını bize teslim etmeni ve bana da şehadeti nasip etmeni niyaz ediyorum!” diye dua etti. O gün Tüster fethedildi, Sâsânî komutanı Hürmüzân esir alındı ve Hz. Berâ da tam dilediği gibi şehit düşerek Rabbine kavuştu. Hayatı boyunca dünya makamlarına ve ganimetlere zerre kadar meyletmeden, yalnızca Allah’ın rızasını ve şehadeti arayan bir fedaî olarak hafızalara kazındı.'
    },
    milestones: [
      { period: 'H. 3–8 / M. 625–630', title: 'Uhud’dan Huneyn’e Nebevî Gazveler', detail: 'Rıdvan Biatı’nda bulundu; Uhud, Hendek, Hayber ve Huneyn’de ön safta çarpıştı.' },
      { period: 'H. 12 / M. 633', title: 'Yemâme’de “Ölüm Bahçesi” Kahramanlığı', detail: 'Kalkan üzerinde surdan içeri atlayıp seksen yara pahasına kapıyı açarak zaferi getirdi.' },
      { period: 'H. 14–16', title: 'Irak ve İran Fetihleri', detail: 'Kadisiye ve çevresindeki muharebelerde yüzü aşkın mübareze kazanarak Sâsânî saflarını yardı.' },
      { period: 'H. 20 / M. 641', title: 'Tüster Zaferi ve Şehadeti', detail: 'Müslümanların isteğiyle zafer ve şehadet için dua etti; Tüster’in fethi günü şehit düştü.' }
    ],
    hadithSearchTerms: ['Berâ b. Mâlik', 'Bera bin Malik', 'البراء بن مالك'],
    relatedIds: ['enes-bin-malik', 'enes-bin-nadr', 'halid-bin-velid', 'kaka-bin-amr', 'numan-bin-mukarrin'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'bera-b-malik'
  },
  {
    id: 'ikrime-bin-ebi-cehil',
    name: 'Hz. İkrime b. Ebî Cehil',
    nameAr: 'عكرمة بن أبي جهل',
    epithet: 'Yermük’te Ölümüne Biat Eden Dönüşüm Sembolü',
    category: 'komutan',
    tags: ['Mekke Fethi', 'Ridde Harpleri', 'Yermük Şehidi', 'Hidayet', 'Kureyş'],
    lifespan: 'M. 590 civarı – H. 13 / M. 634 (Ecnâdeyn veya Yermük)',
    conversion: 'Mekke Fethi sonrası (H. 8 / M. 630)',
    tribe: 'Kureyş — Benî Mahzûm',
    oneLiner: 'İslam’ın en azılı düşmanı Ebû Cehil’in oğlu iken Mekke Fethi’nde hidayete erip bütün geçmişini telafi eden, ridde harplerinde ve Yermük’te ölümüne biat ederek şehit düşen büyük komutan.',
    quote: {
      text: 'Yâ Resûlallah! Allah yolundan alıkoymak için ne kadar mal harcadıysam iki katını Allah yolunda harcayacağım; ne kadar savaştıysam iki katı kadar Allah yolunda savaşacağım!',
      context: 'Mekke Fethi sonrasında Müslüman olurken Resûlullah’a (s.a.v.) verdiği ve şehadetiyle tuttuğu söz'
    },
    sections: {
      lifeAndIslam:
        'Kureyş’in Mahzûm kolunun reisi ve İslam’ın en şiddetli muhalifi Ebû Cehil’in (Amr b. Hişâm) oğlu olan Hz. İkrime, Cahiliye döneminde Kureyş’in en seçkin süvarilerinden biriydi. Babasının Bedir’de öldürülmesinin ardından Kureyş’in İslam’a karşı kinini devralmış; Uhud’da süvari kanadına komuta etmiş, Hendek’te atıyla hendeği aşmaya çalışmış ve Mekke Fethi gününde bile Hâlid b. Velîd birliğine direnmişti.\n\nMekke fethedilip hakkında ölüm emri verilince canını kurtarmak için Yemen’e doğru kaçıp bir gemiye bindi. Ancak eşi Ümmü Hakîm bint Hâris Müslüman olup Resûlullah’tan (s.a.v.) İkrime için eman aldı ve onu aramak üzere yola çıktı. Bu sırada denizde şiddetli bir fırtınaya yakalanan İkrime, gemidekilerin “Şu an putlar fayda vermez, sadece tek Allah’a dua edin!” dediklerini duyunca kalbinde hidayet kıvılcımı yandı ve kurtulursa Resûlullah’a (s.a.v.) teslim olmaya ahdetti. Eşinin eman haberiyle Mekke’ye döndüğünde Resûlullah (s.a.v.) ashâbına “İkrime mümin ve muhacir olarak geliyor; babasına sövüp onu incitmeyin!” diyerek büyük bir nezaket gösterdi.',
      historicalRole:
        'Müslüman olduktan sonra geçmiş yıllarının keffaretini ödemek için olağanüstü bir gayretle çalıştı. Resûlullah (s.a.v.) vefatından önce onu Hevâzin kabilesine zekât âmili olarak görevlendirdi. Hz. Ebû Bekir halife olduğunda patlak veren Ridde Harpleri’nde on bir ordu komutanından biri tayin edildi; önce Yemâme’ye, ardından Umman, Mehre, Hadramut ve Yemen bölgelerindeki irtidat hareketlerini bastırmaya sevk edildi ve bütün güney Arabistan’ın yeniden İslam idaresine bağlanmasında kilit rol oynadı.\n\nRidde savaşlarının ardından Hz. Ebû Bekir’in emriyle Yemen’den getirdiği birliklerle Şam cephesine koştu. Bizans’a karşı verilen büyük Yermük (bazı rivayetlere göre Ecnâdeyn) savaşında İslam safları sarsılmaya başlayınca kılıcının kınını kırarak “Ben Resûlullah’a (s.a.v.) karşı defalarca savaştım, bugün mü kaçacağım! Kim ölümüne biat ediyor?” diye haykırdı. Amcası Hâris b. Hişâm ve Dırâr b. Ezver dâhil dört yüz yiğit ona biat etti; Bizans merkez hattına yaptıkları sarsıcı hücumla cepheyi kurtardılar ve Hz. İkrime ağır yaralar alarak şehit düştü.',
      scholarlyLegacy:
        'Hz. İkrime b. Ebî Cehil’in hidayet hikâyesi, Kur’an-ı Kerîm’deki “Gemiye bindikleri zaman dini yalnız Allah’a has kılarak O’na yalvarırlar” (Ankebût 29/65) âyetinin canlı bir tefsiri olarak klasik tefsir ve siyer kitaplarında nakledilir. Resûlullah’ın (s.a.v.) onun gelişinden önce sahabeyi “Ölüye sövmek diriyi incitir” diyerek uyarması, İslam ahlâkında şahsî sorumluluk ve hidayet bulan kimsenin gönlünü koruma ilkesinin temel delilidir.\n\nHicrî 8. yıldan 13. yıla kadar süren kısa ama son derece yoğun İslam hayatında sahada ve cephelerde görev yaptığı için doğrudan hadis rivayeti sınırlıdır; ancak özellikle fıkhî ve ahlâkî bağlamda “tevhid uğruna geçmişi tamamen terk etme” ve “îsâr” (kendi canı pahasına kardeşini tercih etme) ahlâkının en meşhur örneği olarak kaynaklara geçmiştir.',
      characterAndLegacy:
        'İslam’a girdikten sonra Kur’an-ı Kerîm’e karşı tarif edilmez bir saygı ve muhabbet beslerdi; Mushaf’ı eline alıp yüzüne sürer ve “Rabbimin kitabı, Rabbimin kelâmı!” diyerek gözyaşı dökerdi. Mekke’de en sert muhalifken, Medine’den Şam’a uzanan yolda İslam’ın en fedakâr savunucusuna dönüşmesi, imanın insan karakterini nasıl yücelttiğinin en parlak kanıtıdır.\n\nYermük meydanında can çekişirken yanına su getirildiğinde, yanı başında yaralı yatan Hâris b. Hişâm’ı görüp suyu ona uzattırdı; Hâris de Ayyâş b. Ebî Rebîa’ya işaret etti. Su son kişiye ulaştığında o şehit olmuştu; geri döndüklerinde Hâris ve İkrime de bir yudum su içemeden şehadet şerbetini içmişlerdi. Hâlid b. Velîd bu tablo karşısında gözyaşlarını tutamamıştır.'
    },
    milestones: [
      { period: 'H. 8 / M. 630', title: 'Denizdeki Fırtına ve Hidayet', detail: 'Mekke Fethi’nden kaçarken denizde fırtınaya yakalanıp tevhide yöneldi; eşinin emanıyla Resûlullah’a (s.a.v.) gelip Müslüman oldu.' },
      { period: 'H. 10 / M. 632', title: 'Hevâzin Zekât Âmilliği', detail: 'Resûlullah (s.a.v.) tarafından Hevâzin kabilesinin zekâtlarını toplamakla görevlendirildi.' },
      { period: 'H. 11–12', title: 'Ridde Harpleri ve Güney Arabistan Seferi', detail: 'Hz. Ebû Bekir’in tayin ettiği komutan olarak Umman, Mehre ve Yemen’de İslam birliğini yeniden sağladı.' },
      { period: 'H. 13 / M. 634', title: 'Ölümüne Biat ve Şehadeti', detail: 'Yermük/Ecnâdeyn’de dört yüz fedaiyle cepheyi tuttu; su îsârı sahnesiyle tarihe geçerek şehit oldu.' }
    ],
    hadithSearchTerms: ['İkrime b. Ebî Cehil', 'İkrime', 'عكرمة بن أبي جهل'],
    relatedIds: ['halid-bin-velid', 'ebu-bekir', 'suheyl-bin-amr', 'amr-bin-as', 'ebu-ubeyde'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ikrime-b-ebi-cehil'
  },
  {
    id: 'suheyl-bin-amr',
    name: 'Hz. Süheyl b. Amr',
    nameAr: 'سهيل بن عمرو',
    epithet: 'Hatîbü Kureyş · Mekke’yi İrtidattan Koruyan Bilge',
    category: 'ilkler',
    tags: ['Kureyş', 'Hudeybiye', 'Mekke Fethi', 'Hitabet', 'Ridde Harpleri', 'Şam'],
    lifespan: 'M. 575 civarı – H. 18 / M. 639 (Amvâs, Şam)',
    conversion: 'Mekke Fethi günü (H. 8 / M. 630)',
    tribe: 'Kureyş — Benî Âmir b. Lüey',
    oneLiner: 'Kureyş’in en beliğ hatibi ve Hudeybiye Antlaşması’nın Kureyş müzakerecisi; Mekke Fethi’nde Müslüman olduktan sonra Resûlullah’ın (s.a.v.) vefatında Mekke’yi irtidattan kurtaran tarihî konuşmayı yapan büyük sahabî.',
    quote: {
      text: 'Ey Kureyşliler! İslam’a en son girenler oldunuz, sakın ondan ilk dönenler olmayın! Vallahi Allah bu dini mutlaka tamamlayacaktır!',
      context: 'Resûlullah’ın (s.a.v.) vefatı haber alınınca Mekke’de baş gösteren çalkantıyı bastıran meşhur hutbesinden'
    },
    sections: {
      lifeAndIslam:
        'Kureyş’in Benî Âmir kolunun reisi olan Hz. Süheyl b. Amr, Cahiliye döneminde üstün hitabeti, akıllı diplomasisi ve cömertliği sebebiyle “Hatîbü Kureyş” unvanıyla anılırdı. Bedir Savaşı’nda müşrik safında esir düşmüş; Hz. Ömer onun Müslümanlar aleyhine yaptığı etkili konuşmaları hatırlatarak ön dişlerinin sökülmesini teklif ettiğinde Resûlullah (s.a.v.) “Hayır Ömer, belki bir gün seni sevindirecek bir yerde durup konuşur!” buyurarak buna izin vermemiştir.\n\nHicrî 6. yılda Hudeybiye Antlaşması’nda Kureyş’i temsil eden baş müzakereci olarak görev yaptı; antlaşma metnindeki “Bismillâhirrahmânirrahîm” ve “Resûlullah” ifadelerine itiraz etmesiyle sahabeyi zorladı. Oğulları Abdullah ve Ebû Cendel’in erken dönemde Müslüman olması onu uzun süre öfkelendirdiyse de Mekke Fethi gününde Resûlullah’ın (s.a.v.) genel affı ve eşsiz hilmi karşısında kalbi yumuşayarak oğlu Abdullah’ın aracılığıyla Müslüman oldu.',
      historicalRole:
        'Müslüman olduktan sonra Huneyn Savaşı’na katıldı ve Resûlullah’ın (s.a.v.) kendisine verdiği ganimetlerle gönlü iyice ısındı. Ancak onun İslam tarihindeki en büyük hizmeti, Peygamber Efendimiz’in (s.a.v.) vefatının hemen ardından yaşandı. Vefat haberi Mekke’ye ulaşınca şehirde büyük bir panik ve irtidat eğilimi baş gösterdi, Mekke valisi Attâb b. Esîd dahi gizlenmek zorunda kaldı. Tam bu kritik eşikte Hz. Süheyl, Kâbe’nin kapısında ayağa kalkarak Hz. Ebû Bekir’in Medine’de yaptığı tarihî konuşmanın adeta bir benzerini Mekke’de irad etti.\n\n“Kim Muhammed’e tapıyorsa bilsin ki o vefat etti, kim Allah’a tapıyorsa Allah diridir!” diyerek Kureyş’i teskin etti, zekâtlarını ödemeye ve İslam’da sebat etmeye çağırdı. Böylece Mekke’nin irtidat fitnesine sürüklenmesini tek başına engelledi ve Hz. Ömer, yıllar önce Resûlullah’ın (s.a.v.) Bedir esirleri sırasında buyurduğu “Belki bir gün seni sevindirecek bir yerde durur” mucizesinin bizzat tahakkuk ettiğini görerek şükretti.',
      scholarlyLegacy:
        'Hz. Süheyl b. Amr, İslam diplomasi tarihinde Hudeybiye Antlaşması’nın karşı taraf müzakerecisi olarak fıkıh ve siyer derslerinin ayrılmaz bir simasıdır. Müslüman olduktan sonra ise bu güçlü hitabet ve ikna kabiliyetini bütünüyle İslam’ın hizmetine vakfetmiştir. Kaynaklarda ondan sınırlı sayıda hadis rivayet edilmiş olmakla birlikte, özellikle tevhid, zekâtın farziyeti ve devlet otoritesine bağlılık konusundaki Mekke hutbesi erken dönem İslam siyaset düşüncesinin kıymetli metinlerindendir.\n\nAyrıca Hz. Ömer’in hilafetinde Kureyş’in ileri gelenleri (Ebû Süfyân, Hâris b. Hişâm ve Süheyl) halifenin kapısında bekletilip Bilâl, Suheyb ve Ammâr gibi ilk Müslümanlar öncelikli olarak içeri alındığında diğerleri öfkelenirken, Hz. Süheyl’in “Öfkelenmeyin, onlar davet edildiğinde koştular, biz ise geç kaldık; şimdi telafi zamanıdır, haydi cihada!” şeklindeki basiretli sözü İslam’da öncelik (sâbıka) fıkhının en olgun ifadelerinden biridir.',
      characterAndLegacy:
        'Mekke Fethi’nden sonra öylesine derin bir tövbe ve ibadet hayatına yöneldi ki, “Müşriklere karşı ne kadar gayret gösterdiysem Allah yolunda da o kadar gayret göstereceğim” diyerek çokça namaz kılar, oruç tutar, sadaka verir ve Kur’an okurken hıçkırarak ağlardı. Kendisine verilen dünyevî fırsatları ve ticareti bir kenara bırakıp bütün ailesiyle birlikte Şam cephesine hicret etti.\n\nYermük Savaşı’nda bölük komutanı olarak üstün cesaret gösterdi. Bir daha Mekke’ye dönmeyip ömrünü ribât ve cihad topraklarında geçirmeyi seçti; Hicrî 18 yılında Şam bölgesini kasıp kavuran Amvâs tâununda (veba salgını) ailesinin pek çok ferdiyle birlikte vefat ederek şehadet mertebesine ulaştı.'
    },
    milestones: [
      { period: 'H. 2 / M. 624', title: 'Bedir Esareti ve Nebevî Müjde', detail: 'Bedir’de esir düştü; Resûlullah (s.a.v.) ileride ümmeti sevindirecek bir duruş sergileyeceğini haber verdi.' },
      { period: 'H. 6 / M. 628', title: 'Hudeybiye Antlaşması Müzakereleri', detail: 'Kureyş’in baş temsilcisi olarak antlaşma maddelerini müzakere etti.' },
      { period: 'H. 8 / M. 630', title: 'Mekke Fethi ve İslam’a Girişi', detail: 'Genel af sonrasında Müslüman oldu ve Huneyn Savaşı’na katıldı.' },
      { period: 'H. 11 / M. 632', title: 'Mekke’yi İrtidattan Kurtaran Hutbe', detail: 'Resûlullah’ın (s.a.v.) vefatı sonrası Kâbe önünde yaptığı konuşmayla Mekke’nin İslam’da sebatını sağladı.' },
      { period: 'H. 15–18', title: 'Yermük Cihadı ve Amvâs’ta Vefatı', detail: 'Bütün ailesiyle Şam cephesine hicret etti, Yermük’te savaştı ve Amvâs tâununda vefat etti.' }
    ],
    hadithSearchTerms: ['Süheyl b. Amr', 'Süheyl bin Amr', 'سهيل بن عمرو'],
    relatedIds: ['omer', 'ikrime-bin-ebi-cehil', 'ebu-bekir', 'ebu-ubeyde', 'bilal-i-habesi'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'suheyl-b-amr'
  },
  {
    id: 'kaka-bin-amr',
    name: 'Hz. Ka‘kā‘ b. Amr',
    nameAr: 'القعقاع بن عمرو التميمي',
    epithet: 'Sesi Bin Askere Bedel Komutan · Kadisiye’nin Kahramanı',
    category: 'komutan',
    tags: ['Temîm', 'Irak Fetihleri', 'Kadisiye', 'Yermük', 'Nihâvend', 'Komutan'],
    lifespan: 'M. 595 civarı – H. 40 / M. 660 sonrası (Kûfe)',
    conversion: 'Heyetler Yılı civarı (H. 9 / M. 630)',
    tribe: 'Benî Temîm',
    oneLiner: 'Hz. Ebû Bekir’in “Ka‘kā‘ gibi birinin bulunduğu ordu yenilmez” ve “Sesi orduda bin kişiden hayırlıdır” diyerek övdüğü, Şam ve Irak fetihlerinin destansı süvari komutanı.',
    quote: {
      text: 'Ka‘kā‘ gibi bir yiğidin bulunduğu ordu asla mağlup olmaz; onun savaş meydanındaki tek bir sesi, bin askerden daha etkilidir!',
      context: 'Hz. Ebû Bekir’in Hâlid b. Velîd’e destek olarak gönderdiği Ka‘kā‘ hakkındaki tarihî takdiri'
    },
    sections: {
      lifeAndIslam:
        'Arap yarımadasının en büyük kabilelerinden Benî Temîm’e mensup olan Hz. Ka‘kā‘ b. Amr et-Temîmî, Hicrî 9. yılda (Heyetler Yılı) kabilesiyle birlikte Medine’ye gelerek Müslüman oldu ve Resûlullah’ın (s.a.v.) sohbetine nail oldu. Güçlü fiziği, keskin zekâsı, savaş meydanındaki yüksek hitabet ve şiir kabiliyetiyle kısa sürede sahabe neslinin en seçkin askerî dehalarından biri hâline geldi.\n\nResûlullah’ın (s.a.v.) vefatının ardından patlak veren Ridde Harpleri’nde kabilesi içinde irtidat edenlere karşı kararlı bir duruş sergiledi; Hâlid b. Velîd’in ordusunda Büzâha ve Yemâme muharebelerinde ön safta çarpışarak Hz. Ebû Bekir’in büyük güvenini kazandı.',
      historicalRole:
        'Hz. Ka‘kā‘, Irak’ın ilk fetih hareketlerinde Hâlid b. Velîd’in en güvendiği sağ kolu oldu; Zâtüsselâsil, Hîre ve Enbâr fetihlerinde öncü birliklere komuta etti. Hâlid b. Velîd’in meşhur çöl yürüyüşüyle Şam cephesine geçerek Dımaşk’ın fethine ve Yermük Savaşı’na katıldı. Ancak onun adını İslam askerî tarihine altın harflerle yazdıran hadise, Hicrî 15’teki Kadisiye Savaşı oldu.\n\nSa‘d b. Ebî Vakkâs komutasındaki Irak ordusu Sâsânîlerin filleri ve ağır zırhlı birlikleri karşısında iki gün boyunca zorlanırken, Hz. Ömer’in emriyle Şam’dan bin kişilik öncü birliğiyle yetişen Ka‘kā‘, birliklerini yüzlük gruplar hâlinde peş peşe alana sokarak düşmanda devasa bir takviye ordusu geldiği psikolojisini oluşturdu. Sâsânî komutanlarını teke tek mübarezede mağlup etti, fillerin üzerine hücum edilmesini sağlayan parlak taktiklerle üçüncü gün (Yevmü İmâs) ve Leyletü’l-Herîr gecesinde İran ordusunu bozguna uğrattı. Ardından Medâin, Celûlâ ve Nihâvend fetihlerinin tamamında kilit komutanlık görevleri üstlendi.',
      scholarlyLegacy:
        'Hz. Ka‘kā‘ b. Amr’ın Kadisiye ve Celûlâ’daki manevraları —özellikle psikolojik üstünlük kurmak için birlikleri dalgalar hâlinde cepheye sürmesi ve düşmanın fil birliklerine karşı develeri örtülerle gizleyip karşı taarruz geliştirmesi— klasik İslam harp tarihi kitaplarında (Taberî, İbnü’l-Esîr) ders niteliğinde nakledilir.\n\nSavaş meydanlarında söylediği hamâsî şiirler, dönemin askerî edebiyatının ve tarihî tanıklığının en canlı belgeleri arasındadır. Ayrıca Hz. Ali döneminde yaşanan Cemel Vakası öncesinde iki taraf arasında barış sağlamak için Hz. Ali’nin elçisi olarak Hz. Âişe, Talha ve Zübeyr ile yürüttüğü son derece hikmetli ve uzlaşmacı diplomasi, onun yalnızca bir kılıç ehli değil aynı zamanda basiretli bir devlet adamı olduğunu kanıtlar.',
      characterAndLegacy:
        'Korkusuzluğuna rağmen strateji ve disiplinden asla sapmayan Hz. Ka‘kā‘, zor anlarda ordunun maneviyatını tek bir hamle ve gür bir tekbirle ayağa kaldırabilen karizmatik bir liderdi. Müslüman kanının dökülmemesi için Cemel öncesinde gösterdiği samimi barış çabası, sahabe arasındaki fitne dönemlerinde ümmet birliğini önceleyen olgun karakterini yansıtır.\n\nÖmrünün son yıllarını kuruluşuna ve imarına katkıda bulunduğu Kûfe’de geçirdi. Bir rivayete göre Hicrî 40’lı yıllarda Kûfe’de vefat etmiş, geride İslam’ın en büyük fetih meydanlarında yankılanan bir cesaret ve sadakat mirası bırakmıştır.'
    },
    milestones: [
      { period: 'H. 9 / M. 630', title: 'İslam’a Girişi', detail: 'Benî Temîm heyetiyle birlikte Müslüman olup Resûlullah’ın (s.a.v.) sohbetine erişti.' },
      { period: 'H. 11–13', title: 'Ridde Harpleri, Irak ve Yermük', detail: 'Hâlid b. Velîd komutasında Hîre, Dımaşk ve Yermük zaferlerinde öncü süvari komutanlığı yaptı.' },
      { period: 'H. 15 / M. 636', title: 'Kadisiye’de Zaferi Getiren Müdahale', detail: 'Şam’dan yetişip psikolojik ve taktik dehasıyla Sâsânî ordusunun kırılmasını sağladı.' },
      { period: 'H. 21 / M. 642', title: 'Nihâvend (Fethu’l-Fütûh) Zaferi', detail: 'İran’ın kapılarını kesin olarak açan Nihâvend Savaşı’nda öncü komutan olarak büyük rol oynadı.' },
      { period: 'H. 36 / M. 656', title: 'Cemel Öncesi Sulh Elçiliği', detail: 'Hz. Ali adına uzlaşma elçisi olarak iki taraf arasında barış zemini oluşturmaya çalıştı.' }
    ],
    hadithSearchTerms: ['Ka‘kā‘ b. Amr', 'Kaka bin Amr', 'القعقاع بن عمرو'],
    relatedIds: ['halid-bin-velid', 'sad-bin-ebi-vakkas', 'numan-bin-mukarrin', 'bera-bin-malik', 'ali'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'kaka-b-amr'
  },
  {
    id: 'numan-bin-mukarrin',
    name: 'Hz. Nu‘mân b. Mukarrin',
    nameAr: 'النعمان بن مقرن المزني',
    epithet: 'Nihâvend (Fethu’l-Fütûh) Başkomutanı ve Şehidi',
    category: 'komutan',
    tags: ['Müzeyne', 'Hendek', 'Mekke Fethi', 'Kadisiye', 'Nihâvend Şehidi', 'Başkomutan'],
    lifespan: 'M. 585 civarı – H. 21 / M. 642 (Nihâvend, İran)',
    conversion: 'Hicrî 5. yıl (Müzeyne heyetiyle, 400 kişi)',
    tribe: 'Müzeyne',
    oneLiner: 'Müzeyne kabilesinin lideri ve altı kardeşiyle birlikte İslam’a giren büyük sahabî; Sâsânî imparatorluğunun direncini kesin olarak kıran Nihâvend (Fethu’l-Fütûh) savaşının başkomutanı ve şehidi.',
    quote: {
      text: 'Allah’ım! Bugün dinini aziz kıl, kullarına yardım et ve Nu‘mân’ı bu zaferin ilk şehidi eyle!',
      context: 'Nihâvend Savaşı başlamadan hemen önce ordusunun önünde yaptığı ve kabul olunan meşhur duası'
    },
    sections: {
      lifeAndIslam:
        'Medine ile Mekke arasındaki bölgede yaşayan Müzeyne kabilesinin seçkin reisi olan Hz. Nu‘mân b. Mukarrin, Hicrî 5. yılda (Hendek öncesinde) altı kardeşi ve kabilesinden dört yüz kişiyle birlikte Medine’ye gelerek Müslüman oldu. Tek bir haneden yedi kardeşin hep birlikte hicret edip Resûlullah’a (s.a.v.) biat etmesi sahabe tarihinde nadir görülen bir şeref vesilesi oldu ve Resûlullah (s.a.v.) onların gelişine ziyadesiyle sevindi.\n\nKur’an-ı Kerîm’deki “Bedevîlerden Allah’a ve ahiret gününe iman eden, harcadığını Allah katında yakınlığa ve Peygamber’in dualarına vesile sayanlar da vardır” (Tevbe 9/99) âyetinin Hz. Nu‘mân ve Müzeyne kabilesi hakkında nâzil olduğu rivayet edilir. Hendek’ten itibaren bütün gazvelere katılmış, Mekke Fethi gününde Müzeyne kabilesinin sancağını bizzat taşımıştır.',
      historicalRole:
        'Hz. Ebû Bekir döneminde Ridde Harpleri’ne katılarak Medine’nin savunmasında ve Zülkıssa harekâtında üstün yararlık gösterdi. Hz. Ömer’in hilafetinde Irak cephesine sevk edildi; Kadisiye Savaşı öncesinde Sa‘d b. Ebî Vakkâs tarafından Sâsânî hükümdarı III. Yezdicerd’e gönderilen elçilik heyetinin sözcülüğünü yaptı. İran sarayında sergilediği vakur, beliğ ve tevhid merkezli konuşma, Sâsânî devlet adamlarını derinden etkiledi.\n\nHicrî 21 yılında Sâsânîler son bir büyük hamleyle Nihâvend’de yüz elli bin kişilik devasa bir ordu toplayınca Hz. Ömer, bu kritik savaşın başkomutanlığına Hz. Nu‘mân b. Mukarrin’i tayin etti. O sırada Keskere valisi olan Nu‘mân, idarî görevden ziyade cihad meydanını arzuladığını bildirerek derhâl ordunun başına geçti. Üç gün süren çetin Nihâvend muharebesinde, Sâsânîleri hendeklerinden çıkarmak için Ka‘kā‘ b. Amr ile birlikte dahiyane bir sahte çekilme taktiği uyguladı. Cuma günü zeval vaktinde —Resûlullah’ın (s.a.v.) savaş sünnetine uyarak— üçüncü tekbirle genel taarruzu başlattı; İslam ordusu “Fethu’l-Fütûh” (Fetihler Fethi) denilen kesin zaferi kazanırken kendisi de beyaz atının üzerinde ok isabetiyle şehit düştü.',
      scholarlyLegacy:
        'Hz. Nu‘mân b. Mukarrin’den Resûlullah’ın (s.a.v.) savaş sünnetine dair çok kıymetli hadisler rivayet edilmiştir; bilhassa Peygamber Efendimiz’in (s.a.v.) sabahın erken saatlerinde savaş başlamazsa güneş tepe noktasından meyledip rüzgâr esmeye ve Allah’ın yardımı inmeye başladığı öğle vaktine kadar beklediği rivayeti Buhârî, Ebû Dâvûd ve Tirmizî’de onun kanalıyla nakledilir.\n\nAyrıca Yezdicerd’in sarayında yaptığı diplomatik konuşma, İslam’ın Cahiliye karanlığından çıkardığı toplumun yeni dünya tasavvurunu, adalet ve merhamet çağrısını özetleyen tarihî bir metin olarak İslam tarihi ve siyaset düşüncesi kaynaklarında önemli bir yer tutar.',
      characterAndLegacy:
        'Hz. Nu‘mân, yalnızca cesur bir başkomutan değil, aynı zamanda ince ruhlu, disiplinli ve ordusunun maneviyatını kendi canından üstün tutan bir liderdi. Nihâvend’de ağır yaralanıp yere düştüğünde kardeşi Ma‘kıl yanına koşunca “Beni bırak, üzerimi ört ve kimseye söyleme; savaş bitmeden askerlerin morali bozulmasın!” diyerek sancağın Huzeyfe b. Yemân’a devredilmesini sağladı.\n\nZafer ve şehadet haberi Medine’ye ulaştığında Hz. Ömer minberde gözyaşlarına boğulmuş, “Nu‘mân b. Mukarrin’in şehadeti bana çok ağır geldi” diyerek elleriyle yüzünü kapatıp ağlamıştır. Sâsânî imparatorluğunun bir daha toparlanamayacak şekilde yıkıldığı Nihâvend zaferi, onun basireti, takvası ve kabul olunan şehadet duasıyla İslam tarihinin dönüm noktalarından biri olmuştur.'
    },
    milestones: [
      { period: 'H. 5 / M. 627', title: 'Müzeyne Heyetiyle İslam’a Girişi', detail: 'Altı kardeşi ve dört yüz kabile mensubuyla Medine’ye gelip Müslüman oldu; Hendek’te yer aldı.' },
      { period: 'H. 8 / M. 630', title: 'Mekke Fethi Sancaktarlığı', detail: 'Fetih ordusunda Müzeyne kabilesinin sancağını bizzat taşıdı.' },
      { period: 'H. 15 / M. 636', title: 'Yezdicerd’e Elçilik ve Kadisiye', detail: 'Sâsânî hükümdarının huzurunda İslam’ı vakurla tebliğ eden elçilik heyetine sözcülük yaptı.' },
      { period: 'H. 21 / M. 642', title: 'Nihâvend Zaferi ve Şehadeti', detail: 'Fethu’l-Fütûh başkomutanı olarak Sâsânî gücünü kesin biçimde kırdı ve duasında dilediği gibi şehit oldu.' }
    ],
    hadithSearchTerms: ['Nu‘mân b. Mukarrin', 'Numan bin Mukarrin', 'النعمان بن مقرن'],
    relatedIds: ['omer', 'sad-bin-ebi-vakkas', 'kaka-bin-amr', 'bera-bin-malik', 'halid-bin-velid'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'numan-b-mukarrin'
  }
]
