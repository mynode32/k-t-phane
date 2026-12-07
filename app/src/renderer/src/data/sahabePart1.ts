import type { SahabeProfile } from './sahabeTypes'

const CLASSICAL_CORE = [
  'İbn Hacer, el-İsâbe',
  'İbnü’l-Esîr, Üsdü’l-Gâbe',
  'Zehebî, Siyeru A‘lâmi’n-Nübelâ',
  'İbn Sa‘d, et-Tabakâtü’l-Kübrâ'
]

export const SAHABE_PART_1: SahabeProfile[] = [
  // --- HULEFÂ-Yİ RÂŞİDÎN (4) ---
  {
    id: 'ebu-bekir',
    name: 'Hz. Ebû Bekir es-Sıddîk',
    nameAr: 'أبو بكر الصديق',
    epithet: 'es-Sıddîk · Atîk · İlk Halife ve Hicret Yoldaşı',
    category: 'hulefa',
    tags: ['Dört Halife', 'Aşere-i Mübeşşere', 'İlk Müslüman', 'Hicret', 'Kur’an’ın Cem’i', 'Ridde Harpleri'],
    lifespan: 'M. 573 – H. 13 / M. 634 (Medine)',
    conversion: 'Nübüvvetin ilk günleri (ilk iman eden hür yetişkin erkek)',
    tribe: 'Kureyş — Benî Teym (Abdullah b. Ebî Kuhâfe Osman)',
    oneLiner: 'Resûlullah’ın (s.a.v.) en yakın dostu ve ilk halife; İslam’ın en bunalımlı anında ümmeti ayakta tutan, ridde fitnesini bastıran ve Kur’an-ı Kerîm’i ilk kez Mushaf hâline getiren büyük önder.',
    quote: {
      text: 'Size en hayırlınız olmadığım hâlde halife seçildim. Doğru yaparsam bana yardım edin, eğrilirsem beni doğrultun. Ben Allah’a ve Resûlü’ne itaat ettiğim sürece bana itaat edin; onlara isyan edersem bana itaat borcunuz yoktur.',
      context: 'Hicrî 11 yılında Mescid-i Nebevî’de irad ettiği tarihî ilk hilafet hutbesinden'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Abdullah b. Osman b. Âmir olan Hz. Ebû Bekir, Fil Vakası’ndan yaklaşık iki yıl sonra Mekke’de doğdu. Cahiliye döneminde dahi içkiyi ağzına sürmeyen, putlara secde etmeyen, Kureyş’in diyet ve tazminat (eşnâk) işlerini yürüten son derece itibarlı bir kumaş tüccarıydı. Arap kabilelerinin soy bilgisini (ensâb) ve tarihini en iyi bilen şahsiyetlerden biri olarak Mekke meclislerinde sözüne güvenilirdi.\n\nİslam davetini duyduğunda en ufak bir tereddüt dahi göstermeden iman etti; Resûlullah (s.a.v.) bu eşsiz teslimiyet için “İslam’a davet ettiğim herkeste bir duraksama oldu, yalnız Ebû Bekir müstesna” buyurdu. Müslüman olur olmaz çevresindeki dürüst gençlere daveti götürdü; Hz. Osman, Zübeyr b. Avvâm, Abdurrahman b. Avf, Sa‘d b. Ebî Vakkâs ve Talha b. Ubeydullah gibi Aşere-i Mübeşşere’nin yarısı doğrudan onun vesilesiyle hidayete erdi. Kırk bin dirhemlik servetinin büyük kısmını Bilâl-i Habeşî, Âmir b. Füheyre ve Zinnîre gibi işkence altındaki yedi köleyi satın alıp âzat etmek için harcadı. İsrâ ve Mi‘rac mucizesini müşrikler alaya alırken “O söylediyse kesinlikle doğrudur” diyerek anında tasdik etmesi üzerine “es-Sıddîk” unvanıyla ölümsüzleşti.',
      historicalRole:
        'Hicret izni çıktığında Sevr Mağarası’nda üç gün boyunca Resûlullah’a (s.a.v.) yoldaşlık etti; Kur’an-ı Kerîm (Tevbe 9/40) onu “ikinin ikincisi” ve “arkadaşına üzülme, Allah bizimledir” hitabıyla ebedîleştirdi. Medine döneminde Bedir’de gölgelikte Resûlullah’ın (s.a.v.) yanında nöbet tuttu, Uhud, Hendek, Hudeybiye, Mekke Fethi ve Huneyn dâhil bütün gazvelerde ön safta yer aldı. Hicretin 9. yılında ilk İslam hac emîri tayin edildi; Peygamber Efendimiz’in (s.a.v.) son hastalığında Mescid-i Nebevî’de cemaate imamlık etme şerefi bizzat ona verildi.\n\nResûlullah’ın (s.a.v.) vefatı ardından sahabe derin bir şok yaşarken Hz. Ebû Bekir metanetle minbere çıkıp “Kim Muhammed’e tapıyorsa bilsin ki o vefat etmiştir; kim Allah’a tapıyorsa bilsin ki Allah diridir, ölmez” diyerek Âl-i İmrân 144. âyeti okudu ve krizi çözdü. İki yıl üç aylık kısa hilafetinde olağanüstü bir devlet dirayeti sergiledi: Önce Peygamber’in son emri olan Üsâme b. Zeyd ordusunu bizzat yaya uğurlayarak sefere çıkardı. Ardından Arabistan yarımadasını saran irtidat (ridde), yalancı peygamberler ve zekât vermeme isyanlarına karşı “Namaz ile zekâtın arasını ayıranla savaşırım” diyerek on bir kol ordu çıkardı ve yarımadanın birliğini yeniden sağladı. Hemen ardından Irak (Hâlid b. Velîd) ve Şam (Ebû Ubeyde, Yezîd, Şürahbîl, Amr b. Âs) fetihlerini başlattı.',
      scholarlyLegacy:
        'Hz. Ebû Bekir’in İslam medeniyetine en büyük ilmî armağanı Kur’an-ı Kerîm’in cem‘ edilmesidir. Yemâme Savaşı’nda yetmişi aşkın kurrâ sahabenin şehit düşmesi üzerine Hz. Ömer’in teklifini kabul ederek Zeyd b. Sâbit başkanlığında titiz bir heyet kurdu; hem yazılı belgeler hem iki şahit ve hafıza doğrulamasıyla Kur’an-ı Kerîm’i ilk kez iki kapak arasında (Mushaf) toplattı.\n\nResûlullah’ın (s.a.v.) vefatından sadece iki yıl sonra dünyadan ayrıldığı ve devlet işleriyle yoğun meşgul olduğu için kendisinden 142 hadis rivayet edilmiştir; ancak bu hadislerin birçoğu iman, namaz, zekât nisapları ve hukuk alanında temel delil niteliğindedir. Hz. Ömer’in şahadetiyle fıkhî meselelerde ince kavrayış sahibi, Kur’an âyetlerinin bağlamını ve Peygamber’in maksadını en iyi sezen sahabe olarak tanınırdı; rivayet kabulünde ise şahit isteyerek hadis tenkit metodunun ilk adımını atmıştır.',
      characterAndLegacy:
        'Tabiatı itibarıyla son derece rikkatli, ince ruhlu ve Kur’an okurken gözyaşlarına hâkim olamayan bir mümin olmasına karşın, hak ve devlet bütünlüğü söz konusu olduğunda sahabenin en kararlı önderiydi. Halife seçildiğinin ertesi günü ailesinin geçimini sağlamak için sırtında kumaşlarla çarşıya çıkmaya yeltenmiş, sahabenin ısrarıyla kendisine beytülmâlden mütevazı bir geçimlik bağlanmıştır.\n\nVefatına yakın kızı Hz. Âişe’ye halifeliği boyunca beytülmâlden aldığı maaşın karşılığını kendi arazisinden iade etmesini vasiyet etti; geride bir deve, bir su kırbası ve eski bir kadife örtüden başka devlet malı bırakmadı. Hz. Ömer bu manzarayı görünce “Ey Ebû Bekir, senden sonra geleceklere çok ağır bir yük bıraktın!” diyerek gözyaşı döktü. Hicrî 13’te vefat edip vasiyeti gereği Resûlullah’ın (s.a.v.) hemen yanı başına defnedildi.'
    },
    milestones: [
      { period: 'M. 610', title: 'İlk İman ve Köleleri Hürriyete Kavuşturması', detail: 'Tereddütsüz Müslüman oldu; Bilâl-i Habeşî dâhil yedi köleyi servetiyle âzat etti ve beş Aşere-i Mübeşşere sahabesinin hidayetine vesile oldu.' },
      { period: 'H. 1 / M. 622', title: 'Sevr Mağarası ve Medine Hicreti', detail: 'Resûlullah’ın (s.a.v.) hicretindeki tek yol arkadaşı oldu; Kur’an’da (Tevbe 9/40) övüldü.' },
      { period: 'H. 9 / M. 631', title: 'İlk Hac Emîrliği ve Tebük İnfakı', detail: 'Tebük’te bütün malını Allah yoluna infak etti ve İslam tarihinin ilk hac emîri tayin edildi.' },
      { period: 'H. 11 / M. 632', title: 'Hilafet ve Ridde Fitnesinin Bastırılması', detail: 'Peygamber’in vefatı sonrası ümmeti toparladı, Üsâme ordusunu yolladı ve yarımadanın birliğini kurtardı.' },
      { period: 'H. 12 / M. 633', title: 'Kur’an-ı Kerîm’in İlk Kez Mushaf Yapılması', detail: 'Yemâme sonrası Zeyd b. Sâbit eliyle Kur’an’ı iki kapak arasında toplatarak kıyamete kadar korunmasını sağladı.' },
      { period: 'H. 13 / M. 634', title: 'Irak-Şam Fetihleri ve Vefatı', detail: 'Fetih ordularını sevk edip Hz. Ömer’i istişareyle halef bıraktı ve Resûlullah’ın (s.a.v.) yanına defnedildi.' }
    ],
    hadithSearchTerms: ['Ebû Bekir', 'Ebu Bekir', 'أبو بكر'],
    relatedIds: ['omer', 'aise', 'esma-bint-ebi-bekir', 'halid-bin-velid', 'bilal-i-habesi', 'zeyd-bin-sabit'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ebu-bekir'
  },
  {
    id: 'omer',
    name: 'Hz. Ömer b. Hattâb',
    nameAr: 'عمر بن الخطاب',
    epithet: 'el-Fârûk · Emîrü’l-Mü’minîn (Adaletin ve Kurumsallaşmanın Önderi)',
    category: 'hulefa',
    tags: ['Dört Halife', 'Aşere-i Mübeşşere', 'Adalet', 'Kudüs Fethi', 'Devlet Teşkilatı', 'Muvâfakât'],
    lifespan: 'M. 584 – H. 23 / M. 644 (Medine)',
    conversion: 'Nübüvvetin 6. yılı (M. 616 — 40. Müslüman)',
    tribe: 'Kureyş — Benî Adî',
    oneLiner: 'İkinci halife; keskin adaleti, kurumsal devlet mimarisi, fıkhî ictihadları ve Şam, Irak, İran, Mısır ile Kudüs fetihleriyle İslam medeniyetinin temellerini atan büyük devlet adamı.',
    quote: {
      text: 'Fırat kıyısında bir deve veya koyun helak olsa, Allah’ın kıyamet günü “Ey Ömer, neden ona yol düzeltmedin?” diye sormasından korkarım.',
      context: 'Kamu yöneticisinin sorumluluk bilincini özetleyen meşhur sözü'
    },
    sections: {
      lifeAndIslam:
        'Hattâb b. Nüfeyl’in oğlu olan Hz. Ömer, Mekke’de okuryazar az sayıdaki kişiden biriydi; güçlü hitabeti, güreşçiliği ve cesareti sebebiyle Kureyş’in diğer kabilelerle yürüttüğü elçilik ve hakemlik (sifâret) görevini üstlenmişti. İslam’ın ilk yıllarında yeni dine sert şekilde karşı çıkarken Resûlullah (s.a.v.) “Allah’ım, İslam’ı iki Ömer’den (Ömer b. Hattâb veya Amr b. Hişâm) en sevdiğinle güçlendir!” diye dua etti.\n\nNübüvvetin altıncı yılında kılıcını kuşanıp Dârülerkam’a doğru yürürken kız kardeşi Fâtıma ile eniştesi Saîd b. Zeyd’in Müslüman olduğunu öğrendi. Evlerine gidip Habbâb b. Eret’in okuduğu Tâhâ sûresinin ilk âyetlerini (20/1–8) dinleyince kalbi sarsıldı ve doğrudan Resûlullah’ın (s.a.v.) huzuruna giderek iman etti. İbn Mes‘ûd’un ifadesiyle “Ömer’in Müslüman oluşu bir fetihti”: Müslümanlar ilk kez saf hâlinde Kâbe’ye yürüyüp açıktan namaz kıldılar; hak ile bâtılı ayıran bu duruşu sebebiyle “el-Fârûk” unvanını aldı.',
      historicalRole:
        'Medine’ye gizlenmeden, Kâbe’yi tavaf edip müşriklere meydan okuyarak hicret etti. Bedir, Uhud, Hendek, Hudeybiye, Hayber, Mekke Fethi ve Huneyn’in tamamında Resûlullah’ın (s.a.v.) en yakın müşaviri olarak bulundu. Hz. Ebû Bekir’in hilafetinde başkadılık ve başdanışmanlık yaptı; özellikle Yemâme sonrasında Kur’an-ı Kerîm’in cem‘ edilmesi fikrini ortaya atıp takip etti.\n\nHicrî 13’te halife seçilip ilk kez “Emîrü’l-Mü’minîn” unvanını aldı. On yıllık hilafetinde Bizans ve Sâsânî gibi iki süper gücü aşan büyük fetihlerle Suriye, Filistin, Irak, İran ve Mısır İslam coğrafyasına katıldı. Hicrî 16’da Kudüs’ü bizzat teslim aldı; şehre mütevazı elbisesiyle girip Patrik Sophronios’a gayrimüslimlerin can, mal ve mabed dokunulmazlığını güvenceye alan tarihî Kudüs Emannâmesi’ni verdi. Devlet yönetiminde devrim niteliğinde kurumlar tesis etti: Hicrî takvimi yürürlüğe koydu, beytülmâl (devlet hazinesi), dîvan (askerî maaş ve nüfus sicilleri), bağımsız kadılık, posta-haberleşme, gece asayiş teşkilatı ve Kûfe, Basra, Fustat gibi planlı ordugâh şehirler kurdu.',
      scholarlyLegacy:
        'Klasik fıkıh ve tefsir kaynaklarında Hz. Ömer, Kur’an’ın maksatlarını (makâsıdü’ş-şerîa) en derinden kavrayan büyük bir müçtehit olarak anılır. Makâm-ı İbrahim’in namazgâh edinilmesi, içkinin kesin haram kılınması, hicâb âyeti ve Bedir esirleri gibi pek çok konuda onun dile getirdiği hikmetli görüşler, hemen ardından inen vahiy tarafından teyit edilmiştir (Muvâfakât-ı Ömer).\n\n537 hadis rivayet etmiş, özellikle “Ameller niyetlere göredir” hadisini ümmete aktarmıştır. Kûfe kadısı Ebû Mûsâ el-Eş‘arî’ye gönderdiği meşhur “Yargı Mektubu”, İslam hukuk muhakemesi ve delil teorisinin temel anayasası kabul edilir. Kıtlık (Remâde) yılında zaruret fıkhını uygulaması ve fethedilen Irak sevâd arazisini askerlere dağıtmayıp gelecek nesillerin kamusal vakfı olarak bırakması, İslam hukuk düşüncesinde çığır açmıştır.',
      characterAndLegacy:
        'Valilerini tayin ederken mal varlıklarının dökümünü alır, görevden ayrılırken artış varsa hazineye devrederdi; kendi oğullarına ve akrabalarına ise halktan daha sıkı davranırdı. Geceleri Medine sokaklarını dolaşıp aç çocuklarını oyalamak için tencerede taş kaynatan annenin evine sırtında un çuvalı taşıması, İslam adalet kültürünün en canlı sahnesidir.\n\nHicrî 23 yılının Zilhicce ayında Mescid-i Nebevî’de sabah namazını kıldırırken Ebû Lü’lüe’nin hançerli suikastına uğradı. Yaralı hâlde yerine tek bir kişi dayatmak yerine Aşere-i Mübeşşere’den altı kişilik bir şûrâ heyeti kurdu, Hz. Âişe’den izin isteyerek Resûlullah (s.a.v.) ve Hz. Ebû Bekir’in yanına defnedildi.'
    },
    milestones: [
      { period: 'M. 616', title: 'Tâhâ Sûresi ile Hidayet ve “el-Fârûk”', detail: '40. Müslüman olarak İslam’a girdi; Müslümanlar ilk kez Kâbe’de açıktan namaz kıldı.' },
      { period: 'H. 1 / M. 622', title: 'Açıktan Medine Hicreti', detail: 'Müşriklere meydan okuyarak hicret etti ve Medine devletinin kuruluşunda yer aldı.' },
      { period: 'H. 13 / M. 634', title: 'İkinci Halife ve Devlet Teşkilatı', detail: 'Dîvan, beytülmâl, hicrî takvim, bağımsız yargı ve yeni şehirler (Kûfe, Basra, Fustat) kurdu.' },
      { period: 'H. 15–16', title: 'Yermük, Kadisiye ve Kudüs’ün Teslimi', detail: 'İki büyük cephede zaferler kazanıldı; Kudüs’ü bizzat teslim alıp tarihî emannâmeyi verdi.' },
      { period: 'H. 18 / M. 639', title: 'Remâde Kıtlığı ve Sosyal Dayanışma', detail: 'Kıtlık yılında halk doymadan yağ ve et yemeyeceğine yemin edip eyaletlerden yardım örgütledi.' },
      { period: 'H. 23 / M. 644', title: 'Şûrâ Heyeti ve Şehadeti', detail: 'Sabah namazında suikasta uğradı, altılı şûrâyı belirleyip Mescid-i Nebevî’ye defnedildi.' }
    ],
    hadithSearchTerms: ['Ömer', 'Hz. Ömer', 'عمر بن الخطاب'],
    relatedIds: ['ebu-bekir', 'osman', 'ali', 'abdullah-bin-omer', 'hafsa', 'ebu-ubeyde', 'said-bin-zeyd'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'omer'
  },
  {
    id: 'osman',
    name: 'Hz. Osman b. Affân',
    nameAr: 'عثمان بن عفان',
    epithet: 'Zinnûreyn (İki Nur Sahibi · Kur’an ve Hayâ Halifesi)',
    category: 'hulefa',
    tags: ['Dört Halife', 'Aşere-i Mübeşşere', 'Mushaf İstinsahı', 'İslam Donanması', 'Hayâ', 'Cömertlik'],
    lifespan: 'M. 577 – H. 35 / M. 656 (Medine)',
    conversion: 'İlk Müslümanlardan (Hz. Ebû Bekir’in davetiyle)',
    tribe: 'Kureyş — Benî Ümeyye',
    oneLiner: 'Üçüncü halife; sınırsız infakı, meleklerin bile hayâ ettiği zarafeti, ilk İslam donanmasını kurması ve Mushafları çoğaltarak kıyamete dek kıraat birliğini sağlamasıyla tanınır.',
    quote: {
      text: 'Kalplerimiz gerçekten arınmış olsaydı, Rabbimizin kelâmı Kur’an’ı okumaya asla doymazdık.',
      context: 'Gece namazlarında Kur’an tilavetine olan düşkünlüğünü anlatan meşhur sözü'
    },
    sections: {
      lifeAndIslam:
        'Cahiliye döneminde dahi içki, kumar ve putperestlikten uzak duran, güzel yazı yazabilen nezaketli ve varlıklı bir Kureyş tüccarıydı. Hz. Ebû Bekir’in davetiyle İslam’ın en erken günlerinde Müslüman oldu; amcası Hakem b. Ebü’l-Âs onu iplerle bağlayıp hapsettiyse de “Ölsem de bu dinden dönmem” diyerek sebat etti.\n\nPeygamber Efendimiz’in (s.a.v.) kızı Hz. Rukıyye ile evlenerek ilk Habeşistan hicretine katıldı; Bedir gününde hasta eşi Hz. Rukıyye’ye bakmak üzere Resûlullah’ın (s.a.v.) emriyle Medine’de bırakıldığı hâlde kendisine Bedir gazisi payı ve ecri verildi. Hz. Rukıyye’nin vefatının ardından Resûlullah (s.a.v.) diğer kızı Hz. Ümmü Külsûm’ü de onunla evlendirdiği için tarihte başka hiç kimseye nasip olmayan “Zinnûreyn” (İki Nur Sahibi) unvanını aldı.',
      historicalRole:
        'Medine’de Müslümanlar su sıkıntısı çekerken Rûme Kuyusu’nu büyük bir bedelle satın alıp ümmete vakfetti; Mescid-i Nebevî genişletilirken bitişik arsayı bağışladı. Hicretin 9. yılında kıtlık ve sıcak altında çıkılan Tebük Seferi’nde (Ceyşü’l-Usre) ordunun üçte birini —dokuz yüz elli deve, elli at ve bin dinar altınla— tek başına donatınca Resûlullah (s.a.v.) “Bugünden sonra Osman ne yapsa ona zarar vermez!” buyurdu. Hudeybiye’de Mekke’ye elçi gönderildi, şehit edildiği şayiası çıkınca meşhur Rıdvan Biatı onun adına alındı.\n\nHicrî 23’te Abdurrahman b. Avf’ın yürüttüğü şûrâ istişaresiyle üçüncü halife seçildi. On iki yıllık hilafetinin ilk yarısında İslam coğrafyası Kafkasya, Horasan, Taberistan, Kuzey Afrika (İfrîkıye) ve Akdeniz’e ulaştı; Şam valisi Muâviye’ye izin vererek ilk İslam donanmasını kurdurdu ve Kıbrıs ile Zâtüssavârî deniz zaferleri kazanıldı. Medine ve Mekke’deki haremleri genişletip liman olarak Cidde’yi tesis etti.',
      scholarlyLegacy:
        'Hz. Osman’ın İslam tarihindeki en kalıcı ilmî ve dinî hizmeti, **Kur’an-ı Kerîm’in çoğaltılması (istinsah)** projesidir. Ermenistan ve Azerbaycan seferlerinde farklı bölgelerden gelen Müslümanların kıraat farkları sebebiyle tartışmaya başladığını gören Huzeyfe b. Yemân’ın uyarısı üzerine derhâl harekete geçti. Hz. Hafsa’nın koruduğu ilk resmî Mushaf’ı esas alarak Zeyd b. Sâbit başkanlığındaki dört kişilik Kureyş-Ensar heyetiyle standart Mushaflar yazdırdı ve bunları birer kurrâ öğretmen eşliğinde Mekke, Şam, Kûfe, Basra gibi ana merkezlere gönderdi. Bugün yeryüzündeki tüm Mushaflar bu tarihî “İmam Mushaf” geleneğine dayanır.\n\nKendisinden 146 hadis rivayet edilmiştir; bilhassa abdestin uygulamalı tarifini gösteren hadis ile “Sizin en hayırlınız Kur’an’ı öğrenen ve öğretendir” hadisinin râvisidir. Cuma günü şehrin büyümesiyle birlikte ezanın mescidin dışında (Zevrâ çarşısında) ilk kez okutulması (iç ezan/dış ezan uygulaması) da onun fıkhî ictihadıdır.',
      characterAndLegacy:
        'Son derece yumuşak huylu, misafirperver ve hayâ sahibiydi; Resûlullah (s.a.v.) “Kendisinden meleklerin bile hayâ ettiği kimseden ben nasıl hayâ etmeyeyim?” buyurmuştu. Gece boyunca tek rekâtta Kur’an’ın büyük kısmını okuyacak kadar ibadete düşkün, eline geçen nimetleri gizlice fakirlere dağıtan zarif bir şahsiyetti.\n\nHilafetinin son yıllarında fetihlerin doğurduğu hızlı toplumsal değişim ve eyaletlerden gelen kışkırtmalarla Medine’de evi kırk gün kuşatıldı. Yüzlerce sahabe ve sahabe çocuğu (Hz. Hasan, Hz. Hüseyin, İbn Ömer, İbn Zübeyr) kapısında kılıç çekmeye hazırken, “Resûlullah’ın (s.a.v.) şehrinde benim yüzümden tek damla Müslüman kanı dökülmesine razı olmam” diyerek savunmayı yasakladı; oruçlu hâlde Kur’an okurken (Bakara 137 âyetinin üzerine kanı damlayarak) seksen yaşını aşmışken şehit edildi.'
    },
    milestones: [
      { period: 'M. 615', title: 'İlk Habeşistan Hicreti', detail: 'Eşi Hz. Rukıyye ile birlikte İslam tarihinin ilk hicret kafilesinde yer aldı.' },
      { period: 'H. 6 / M. 628', title: 'Hudeybiye Elçiliği ve Rıdvan Biatı', detail: 'Kureyş’e elçi gönderildi; adına alınan Rıdvan Biatı Kur’an’da (Fetih 48/18) övüldü.' },
      { period: 'H. 9 / M. 630', title: 'Tebük Ordusunun Donatılması', detail: 'Zorluk ordusunun büyük kısmını şahsî servetiyle donatarak Peygamber’in eşsiz övgüsünü aldı.' },
      { period: 'H. 25–30', title: 'Mushafların Çoğaltılması (İstinsah)', detail: 'Kıraat birliğini sağlamak için standart Mushafları hazırlatıp İslam beldelerine gönderdi.' },
      { period: 'H. 28–34', title: 'İlk İslam Donanması ve Deniz Zaferleri', detail: 'Kıbrıs seferi ve Zâtüssavârî zaferiyle Doğu Akdeniz’de İslam deniz gücü kuruldu.' },
      { period: 'H. 35 / M. 656', title: 'Kuşatma ve Kur’an Başında Şehadeti', detail: 'Müslüman kanı dökülmesine izin vermeyerek evinde Kur’an okurken şehit edildi.' }
    ],
    hadithSearchTerms: ['Osman', 'Hz. Osman', 'عثمان بن عفان'],
    relatedIds: ['ebu-bekir', 'omer', 'ali', 'zeyd-bin-sabit', 'abdurrahman-bin-avf', 'hafsa'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'osman'
  },
  {
    id: 'ali',
    name: 'Hz. Ali b. Ebî Tâlib',
    nameAr: 'علي بن أبي طالب',
    epithet: 'Esedullah · Ebû Türâb · Haydar-ı Kerrâr · İlim Şehrinin Kapısı',
    category: 'hulefa',
    tags: ['Dört Halife', 'Aşere-i Mübeşşere', 'Ehl-i Beyt', 'Hayber Fatihi', 'Fıkıh & Yargı', 'Belâgat'],
    lifespan: 'M. 600 – H. 40 / M. 661 (Kûfe)',
    conversion: 'Nübüvvetin ilk günleri (ilk iman eden çocuk, ~10 yaşında)',
    tribe: 'Kureyş — Benî Hâşim (Resûlullah’ın amcaoğlu ve damadı)',
    oneLiner: 'Dördüncü halife; Peygamber terbiyesinde büyüyen, cesareti, derin fıkıh ve yargı dehâsı, eşsiz belâgati ve zühdüyle İslam ilim ve irfan geleneğinin kutup şahsiyeti.',
    quote: {
      text: 'İlim maldan hayırlıdır; çünkü ilim seni korur, sen ise malı korursun. Mal harcadıkça eksilir, ilim ise paylaştıkça artar. Mal sahipleri ölür gider, ilim sahipleri ise zaman durdukça yaşar.',
      context: 'Talebesi Kümeyl b. Ziyâd’a yaptığı meşhur hikmet vasiyetinden'
    },
    sections: {
      lifeAndIslam:
        'Resûlullah’ın (s.a.v.) amcası Ebû Tâlib’in en küçük oğlu olan Hz. Ali, Mekke’de kıtlık yaşanınca amcasının yükünü hafifletmek isteyen Peygamber Efendimiz’in (s.a.v.) hanesine alındı ve beş yaşından itibaren bizzat nübüvvet terbiyesiyle büyüdü. İlk vahiy geldiğinde henüz on yaşlarında olmasına rağmen putlara hiç tapmamış tertemiz bir fıtratla iman ederek çocukların ilki oldu (bu yüzden klasik kitaplarda “kerremallahu vecheh” tazimiyle anılır).\n\nHicret gecesi Kureyş’in seçilmiş gençleri Resûlullah’ın (s.a.v.) evini kuşattığında, suikast tehlikesini göze alıp yeşil hırkaya bürünerek Peygamber’in yatağına yattı; ardından üç gün Mekke’de kalıp Resûlullah’a (s.a.v.) bırakılan tüm emanetleri sahiplerine eksiksiz teslim ettikten sonra Medine’ye yürüdü. Hicretin 2. yılında Resûlullah’ın (s.a.v.) sevgili kızı Hz. Fâtıma ile evlendi ve Peygamber nesli onların çocukları Hz. Hasan ile Hz. Hüseyin üzerinden devam etti.',
      historicalRole:
        'Medine’de Tebük (orada Medine’ye vekil bırakılmıştı) dışındaki tüm gazvelerde sancaktarlık ve ön safta kahramanlık gösterdi: Bedir’de açılış mübarezesini kazandı, Uhud’da on altı yara almasına rağmen Resûlullah’ı (s.a.v.) korudu, Hendek’te ünlü savaşçı Amr b. Abdüved’i yendi, Hudeybiye Antlaşması’nı bizzat kaleme aldı. Hicretin 7. yılında günlerce düşmeyen Hayber Kalesi’ni Peygamber’in “Sancağı yarın Allah ve Resûlü’nü seven, Allah ve Resûlü’nün de sevdiği birine vereceğim” müjdesiyle fethetti. Veda Haccı dönüşünde Gadîr-i Hum’da Peygamber’in özel sevgisine ve dostluk çağrısına mazhar oldu.\n\nİlk üç halife döneminde Medine’nin başmüşaviri ve hukuk otoritesi olarak ümmet birliğine destek verdi; Hz. Ömer sık sık “Ali olmasaydı Ömer helak olurdu” diyerek onun yargı isabetini överdi. Hz. Osman’ın şehadetiyle başlayan ağır bunalım ortamında Hicrî 35’te hilafeti devraldı; merkezi Kûfe’ye taşıyarak adaleti ve devlet bütünlüğünü ayakta tutmaya çalıştı. Cemel, Sıffîn ve Nehrevan gibi son derece acı iç çatışmalarda bile düşmanına karşı İslam savaş hukukunun en yüksek ahlâk kurallarını (yaralıya dokunmama, kaçanı takip etmeme, ganimet almama) uyguladı.',
      scholarlyLegacy:
        'Hz. Ali, sahabe içinde **kaza (yargı), fıkıh, tefsir, kelâm ve Arap dili** alanlarında kurucu bir otoritedir. Resûlullah (s.a.v.) onu Yemen’e kadı olarak gönderirken elini göğsüne koyup “Allah’ım, onun kalbine hidayet ver ve dilini doğru kıl” diye dua etmiştir; bizzat Hz. Ali “O günden sonra iki kişi arasında hüküm verirken hiç tereddüt etmedim” der. 586 hadis rivayet etmiştir.\n\nArap dilinin bozulmaya başlaması üzerine Ebü’l-Esved ed-Düelî’ye isim-fiil-harf tasnifini yazdırarak **nahiv (Arapça gramer)** ilminin ilk temelini atan şahsiyettir. İbn Abbâs’ın tefsir ilminin büyük bölümü, Kûfe fıkıh geleneği ve irfan/tasavvur mirası doğrudan onun meclisine dayanır; Mısır valisi Mâlik el-Eşter’e yazdığı meşhur devlet yönetimi ahidnâmesi, bugün dahi İslam siyaset ahlâkının zirve metinlerinden biridir.',
      characterAndLegacy:
        'Halife iken çarşıdan kendi hurmasını taşıyıp yamalı elbise giyen, devlet hazinesindeki son dirhemi dağıttıktan sonra şükür namazı kılan derin bir zühd örneğiydi. Hem savaş meydanında yenilmez bir yiğit hem de bir yetimin başını okşarken gözyaşı döken şefkatli bir gönül insanıydı. Hicrî 40 yılının Ramazan ayında Kûfe Camii’nde sabah namazına girerken Hâricî Abdurrahman b. Mülcem’in zehirli kılıç darbesiyle yaralandı; son nefesinde dahi katiline işkence edilmemesini ve sadece adil kısas uygulanmasını vasiyet ederek şehit oldu.'
    },
    milestones: [
      { period: 'M. 610', title: 'Çocukların İlki Olarak İmanı', detail: 'Henüz on yaşlarında, Peygamber terbiyesinde yetişerek ilk iman eden çocuk oldu.' },
      { period: 'H. 1 / M. 622', title: 'Hicret Gecesi Fedakârlığı', detail: 'Suikast riskine rağmen Resûlullah’ın (s.a.v.) yatağında yatıp emanetleri sahiplerine iade etti.' },
      { period: 'H. 2 / M. 624', title: 'Bedir Kahramanlığı & Hz. Fâtıma ile Evlilik', detail: 'Bedir’in baş kahramanlarından oldu ve Ehl-i Beyt yuvasını kurdu.' },
      { period: 'H. 7 / M. 628', title: 'Hayber Kalesi’nin Fethi', detail: 'Peygamber’in özel müjdesiyle sancağı alıp Hayber’i fethetti.' },
      { period: 'H. 10 / M. 631', title: 'Yemen Kadılığı ve Tebliği', detail: 'Yemen’de adaletle hükmedip Hemdân kabilesinin topluca Müslüman olmasına vesile oldu.' },
      { period: 'H. 35–40', title: 'Hilafeti ve Kûfe’de Şehadeti', detail: 'Çetin fitne yıllarında hilafet yürüttü; Ramazan ayında sabah namazında şehit edildi.' }
    ],
    hadithSearchTerms: ['Hz. Ali', 'Ali b. Ebî Tâlib', 'علي بن أبي طالب'],
    relatedIds: ['fatima', 'omer', 'ebu-bekir', 'cafer-bin-ebi-talib', 'abdullah-bin-abbas', 'ammar-bin-yasir'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ali'
  },

  // --- AŞERE-İ MÜBEŞŞERE'NİN DİĞER 6 SAHABESİ (6) ---
  {
    id: 'talha-bin-ubeydullah',
    name: 'Talha b. Ubeydullah',
    nameAr: 'طلحة بن عبيد الله',
    epithet: 'el-Feyyâz · Talhatü’l-Hayr · Yeryüzünde Yürüyen Şehit',
    category: 'asere',
    tags: ['Aşere-i Mübeşşere', 'Uhud Siperi', 'Cömertlik', 'Şûrâ'],
    lifespan: 'M. 594 – H. 36 / M. 656 (Basra)',
    conversion: 'İlk 8 Müslümandan biri (Hz. Ebû Bekir vasıtasıyla)',
    tribe: 'Kureyş — Benî Teym',
    oneLiner: 'Uhud’da Resûlullah’ı (s.a.v.) korumak için gövdesini kalkan yapıp yetmişe yakın yara alan, “Yaşayan Şehit” övgüsüne mazhar son derece cömert Aşere-i Mübeşşere sahabesi.',
    quote: {
      text: 'Yeryüzünde yürüyen bir şehide bakmak isteyen, Talha b. Ubeydullah’a baksın.',
      context: 'Hz. Peygamber’in (s.a.v.) Uhud’daki fedakârlığı üzerine Ahzâb 23. âyet ışığında buyurduğu övgü'
    },
    sections: {
      lifeAndIslam:
        'Hz. Ebû Bekir ile aynı kabile olan Benî Teym’den gelen Talha, genç yaşında ticaret için gittiği Busra panayırında bir rahibin “Harem bölgesinde son peygamberin çıkış vakti geldi” dediğini duydu. Mekke’ye dönünce Hz. Ebû Bekir’le görüşüp tereddütsüz Müslüman oldu ve İslam’a ilk giren sekiz kişiden biri oldu.\n\nMüslüman olunca kardeşi Osman b. Ubeydullah ve Kureyş’in zorbalarından Nevfel b. Huveylid, onu Hz. Ebû Bekir’le aynı ipe bağlayıp işkence ettiler (bu sebeple ikisine “el-Karîneyen / İki Bağlı Dost” denildi). Ancak hiçbir baskı onu yolundan döndüremedi; ticaret kervanıyla Şam’dan dönerken yolda hicret etmekte olan Resûlullah (s.a.v.) ve Hz. Ebû Bekir’e rastlayıp onlara temiz beyaz elbiseler hediye etti.',
      historicalRole:
        'Bedir Savaşı sırasında Resûlullah’ın (s.a.v.) emriyle Saîd b. Zeyd ile birlikte Şam yolunda Kureyş kervanını gözetleme (istihbarat) görevinde bulunduğu için fiilen çarpışmaya yetişemedi; ancak Peygamber Efendimiz ona Bedir ehlinden tam pay ve ecir verdi.\n\nİslam tarihine altın harflerle kazınan asıl destanını Uhud gününde yazdı. Okçular tepesinin boşalmasıyla düşman Peygamber’in üzerine çullanınca, Talha bedenini canlı kalkan yaparak tek başına saldırıları göğüsledi; bir kılıç darbesini avucuyla karşılayınca eli ömür boyu felç kaldı, bedeninde ok, kılıç ve mızrak darbelerinden yetmişe yakın yara açıldı. Hz. Ebû Bekir o günü her andığında “Uhud günü baştan sona Talha’nın günüydü!” derdi. Ardından Hendek, Hudeybiye, Hayber, Mekke Fethi ve Huneyn’in tamamına katıldı; Hz. Ömer’in oluşturduğu altılı hilafet şûrâsında yer aldı.',
      scholarlyLegacy:
        'Bizzat Resûlullah’tan (s.a.v.) 38 hadis rivayet etmiştir; bunların en meşhuru, bedevî bir sahabenin “Bana farz olan nedir?” sorusu üzerine Peygamber’in namaz, oruç ve zekâtı sayıp “Sözünde durursa kurtuldu” buyurduğu temel İslam hadisidir. Fıkıh ve miras paylaşımında istişare edilen büyük sahabelerdendi; oğlu Muhammed es-Seccâd ve Mûsâ b. Talha vasıtasıyla rivayetleri sonraki nesillere aktarıldı.',
      characterAndLegacy:
        'Serveti elinde tutamayan olağanüstü bir cömertliğe sahipti; bu yüzden Peygamber Efendimiz ona Uhud’da “Talhatü’l-Hayr”, Zâtü’l-Uşeyre’de “Talhatü’l-Cûd”, Huneyn’de ise “Talhatü’l-Feyyâz” lakaplarını verdi. Eline yüz binlerce dirhem geçtiğinde gece uyuyamaz, eşi Ümmü Külsûm’ün hatırlatmasıyla bütün parayı fakirlere ve borçlulara dağıtmadan rahat edemezdi. Kendi kabilesi Benî Teym’de ne bir bekâr ne bir borçlu bırakırdı. Hicrî 36’da Cemel Vakası’nda barış arayışı sürerken atılan bir okla yaralanıp şehit oldu; Hz. Ali naaşının başına gelip yüzündeki tozları silerek “Keşke bu günden yirmi yıl önce ölseydim!” diye gözyaşı döktü.'
    },
    milestones: [
      { period: 'M. 610', title: 'İlk 8 Müslümandan Biri', detail: 'Busra’daki rahip işaretinin ardından Hz. Ebû Bekir vasıtasıyla İslam’a girdi.' },
      { period: 'H. 2 / M. 624', title: 'Bedir Öncesi Keşif Görevi', detail: 'Saîd b. Zeyd ile Şam yolunda gözetleme görevini yürüttü ve Bedir ehlinden sayıldı.' },
      { period: 'H. 3 / M. 625', title: 'Uhud Destanı ve “Yaşayan Şehit”', detail: 'Yetmişe yakın yara ve felç kalan eli pahasına Resûlullah’ı (s.a.v.) korudu.' },
      { period: 'H. 23 / M. 644', title: 'Altılı Hilafet Şûrâsı', detail: 'Hz. Ömer’in halife seçimi için görevlendirdiği altı seçkin sahabeden biri oldu.' },
      { period: 'H. 36 / M. 656', title: 'Cemel Vakası ve Şehadeti', detail: 'Aşere-i Mübeşşere’nin büyük yiğidi olarak Basra’da şehit oldu.' }
    ],
    hadithSearchTerms: ['Talha', 'طلحة بن عبيد الله'],
    relatedIds: ['zubeyr-bin-avvam', 'ebu-bekir', 'omer', 'sad-bin-ebi-vakkas', 'said-bin-zeyd'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'talha-b-ubeydullah'
  },
  {
    id: 'zubeyr-bin-avvam',
    name: 'Zübeyr b. Avvâm',
    nameAr: 'الزبير بن العوام',
    epithet: 'Havârî-yi Resûlullah · İslam’da İlk Kılıç Çeken Sahabe',
    category: 'asere',
    tags: ['Aşere-i Mübeşşere', 'İlk Kılıç Çeken', 'Havarî', 'Yermük', 'Mısır Fethi'],
    lifespan: 'M. 594 – H. 36 / M. 656 (Basra / Vâdissibâ)',
    conversion: 'İlk 5 Müslümandan biri (henüz 15–16 yaşında)',
    tribe: 'Kureyş — Benî Esed',
    oneLiner: 'İslam yolunda ilk kılıç çeken delikanlı, Resûlullah’ın (s.a.v.) “Benim havarim” dediği kahraman ve Yermük ile Mısır fetihlerinin öncü komutanı.',
    quote: {
      text: 'Her peygamberin bir havarisi (özel yardımcısı) vardır; benim havarim de Zübeyr b. Avvâm’dır.',
      context: 'Hendek kuşatmasında Benî Kurayza’dan haber getirmek üzere üç kez gönüllü öne çıktığında Resûlullah’ın (s.a.v.) buyurduğu hadis'
    },
    sections: {
      lifeAndIslam:
        'Resûlullah’ın (s.a.v.) halası Safiyye bint Abdülmuttalib’in oğlu ve Hz. Hatice’nin yeğeni olan Zübeyr, çocukluğundan itibaren annesi tarafından cesur ve dayanıklı bir yiğit olarak yetiştirildi. Henüz on beş-on altı yaşlarındayken Hz. Ebû Bekir’in davetiyle İslam’a giren ilk beş kişiden biri oldu. Amcası Nevfel onu hasıra sarıp tavana asarak alttan ateş dumanıyla boğmaya çalıştığında “Vallahi asla küfre dönmem!” diye direndi.\n\nBir gün Mekke’de “Muhammed yakalandı veya öldürüldü” söylentisi yayılınca, henüz genç bir delikanlı olan Zübeyr kılıcını çekip koşarak Mekke sokaklarını geçti ve Resûlullah’ın (s.a.v.) yanına ulaştı. Peygamber Efendimiz bu sahneyi görünce onun ve kılıcı için dua etti; böylece Zübeyr tarihe “Allah yolunda ilk kılıç çeken insan” olarak geçti.',
      historicalRole:
        'Habeşistan’a iki kez, ardından Medine’ye hicret etti; burada Hz. Ebû Bekir’in büyük kızı Esmâ bint Ebî Bekir ile evlendi. Bedir Savaşı’nda başına sarı sarık bağlayıp düşman saflarını yaran atlı komutan oldu; rivayetlere göre o gün melekler de sarı sarıkla inmişti. Uhud, Hendek, Hayber ve Mekke Fethi’nde (sol kanat ve sancak görevinde) en zorlu görevleri üstlendi.\n\nHulefâ-yi Râşidîn döneminde Yermük Meydan Muharebesi’nde Bizans ordusunun merkez saflarını tek başına iki kez yarıp geçerek askerlere müthiş moral verdi; omzunda çocukluğundan beri parmak girecek derinlikte kılıç yaraları taşırdı. Hicrî 20’de Amr b. Âs Mısır’da takviye isteyince Hz. Ömer “Sana her biri bin kişiye bedel dört kişi gönderiyorum” diyerek Zübeyr’i yolladı; Zübeyr merdiven dayayıp Babilon Kalesi’nin surlarına ilk tırmanan kişi olarak Mısır’ın fethini kesinleştirdi.',
      scholarlyLegacy:
        'Zübeyr b. Avvâm, Resûlullah’a (s.a.v.) çok yakın olmasına rağmen “Kim benim adıma bilerek yalan uydurursa cehennemdeki yerine hazırlansın” hadisinden duyduğu büyük sorumluluk sebebiyle hadis rivayetinde son derece ihtiyatlı davranmış ve 38 hadis aktarmıştır. Buna karşılık İslam ilim tarihine iki dev miras bırakmıştır: Medine’nin yedi büyük fakihinden ve siyer ilminin kurucularından olan oğlu **Urve b. Zübeyr** ile Hicaz’ın büyük lideri **Abdullah b. Zübeyr**.',
      characterAndLegacy:
        'Halk arasında dürüstlüğü o kadar meşhurdu ki insanlar mallarını koruması için ona bırakırdı; Zübeyr ise emanet kaybolursa tazmin etmek zorunda kalmak için “Bunu emanet değil, borç olarak alayım ki güvende olsun” derdi. Vefatında biriken büyük borç-emanet yükünü oğlu Abdullah tek bir kişinin hakkı kalmadan arazileri satarak ödedi. Cemel Vakası’nda Hz. Ali kendisine Peygamber’in eski bir uyarısını hatırlatınca hemen savaştan çekildi; Medine’ye dönerken namaz kıldığı esnada pusuya düşürülerek şehit edildi.'
    },
    milestones: [
      { period: 'M. 611', title: 'İslam Yolunda İlk Kılıç', detail: 'Henüz 16 yaşında Resûlullah’ı (s.a.v.) korumak için Mekke’de ilk kez kılıç çekti.' },
      { period: 'H. 2 / M. 624', title: 'Bedir’in Sarı Sarıklı Süvarisi', detail: 'Bedir’de ordunun sağ kanat süvari komutanı olarak büyük kahramanlık gösterdi.' },
      { period: 'H. 5 / M. 627', title: 'Hendek’te “Havarî” Unvanı', detail: 'Zorlu kuşatmada tek başına keşif yaparak Peygamber’in “Benim havarim” övgüsünü kazandı.' },
      { period: 'H. 15 / M. 636', title: 'Yermük Zaferi', detail: 'Bizans saflarını yarıp geçerek Şam cephesinin en kritik meydan muharebesinde öne çıktı.' },
      { period: 'H. 20 / M. 641', title: 'Mısır Babilon Kalesi’nin Fethi', detail: 'Surlara ilk tırmanan kahraman olarak Mısır’ın İslam’a açılmasında kilit rol oynadı.' }
    ],
    hadithSearchTerms: ['Zübeyr', 'الزبير بن العوام'],
    relatedIds: ['talha-bin-ubeydullah', 'esma-bint-ebi-bekir', 'amr-bin-as', 'ali', 'ebu-bekir'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'zubeyr-b-avvam'
  },
  {
    id: 'abdurrahman-bin-avf',
    name: 'Abdurrahman b. Avf',
    nameAr: 'عبد الرحمن بن عوف',
    epithet: 'İslam İktisat Ahlâkının Önderi · İnfak ve Şûrâ Kahramanı',
    category: 'asere',
    tags: ['Aşere-i Mübeşşere', 'Ticaret Ahlâkı', 'İnfak', 'Muâhât', 'Şûrâ Hakemliği'],
    lifespan: 'M. 580 – H. 32 / M. 652 (Medine)',
    conversion: 'İlk 8 Müslümandan biri (Dârülerkam öncesi)',
    tribe: 'Kureyş — Benî Zühre',
    oneLiner: '“Bana çarşının yolunu gösterin” diyerek helâl ticaretin ve özgüvenin sembolü olan, yüzlerce develik kervanları fakirlere bağışlayan ve Hz. Osman’ın şûrâ seçimini yöneten büyük sahabe.',
    quote: {
      text: 'Allah malını ve aileni sana mübarek kılsın kardeşim; sen bana sadece Medine çarşısının yolunu göster.',
      context: 'Hicret sonrası ensar kardeşi Sa‘d b. Rebî‘nin malının yarısını paylaşma teklifine verdiği tarihî cevap'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Abdüamr iken Müslüman olunca Resûlullah (s.a.v.) tarafından “Abdurrahman” diye isimlendirildi. Hz. Ebû Bekir’in davetiyle İslam’a ilk giren sekiz kişiden biri oldu; Mekke’de işkenceler yoğunlaşınca iki kez Habeşistan’a, ardından Medine’ye hicret etti.\n\nMedine’ye bütün servetini Mekke’de bırakıp geldiğinde Peygamber Efendimiz onu ensarın en zenginlerinden Sa‘d b. Rebî‘ ile kardeş (muâhât) ilan etti. Sa‘d malının yarısını ona vermek istediğinde Abdurrahman, başkasının sırtından geçinmeyi reddedip sadece çarşının yerini sordu; elindeki az bir sermayeyle yağ ve peynir ticaretine başlayıp dürüstlüğü ve Resûlullah’ın (s.a.v.) bereket duası sayesinde kısa sürede Medine’nin en güçlü tüccarı hâline geldi.',
      historicalRole:
        'Bedir, Uhud, Hendek ve tüm gazvelere eksiksiz katıldı; Uhud’da ağzından ve bacağından yirmiden fazla yara aldı, bu yaralardan biri sebebiyle ömrü boyunca hafif aksayarak yürüdü. Hicretin 6. yılında Dûmetülcendel Seriyyesi’ne komutan tayin edildi; Resûlullah (s.a.v.) sarığını bizzat eliyle sarıp gönderdi ve Abdurrahman üç günlük hikmetli tebliğle kan dökmeden bölgenin lideri Esbağ b. Amr ve kabilesinin İslam’a girmesini sağladı. Tebük Seferi’nde Resûlullah’ın (s.a.v.) arkasında namaz kıldığı iki sahabeden (diğeri Hz. Ebû Bekir) biri olma şerefine erdi.\n\nHz. Ömer yaralanınca kurduğu altılı hilafet şûrâsında büyük bir olgunluk gösterdi: “Aranızdan kim adaylıktan çekilirse seçme işini ona bırakalım” dediğinde kimse ses çıkarmayınca kendi hakkından feragat etti. Üç gün üç gece uyumadan Medine’deki bütün sahabelerle, hatta evlerdeki hanımlarla ve yolcularla tek tek istişare ederek kamuoyu eğilimini tespit etti ve Hz. Osman’ın sulh içinde seçilmesini sağladı.',
      scholarlyLegacy:
        'Resûlullah’tan (s.a.v.) 65 hadis rivayet etmiştir; bunların en meşhurlarından biri salgın hastalık (taun/veba) çıktığında karantina ilkesini ortaya koyan “Bir yerde veba olduğunu duyarsanız oraya girmeyin, bulunduğunuz yerde çıkarsa oradan kaçmayın” hadisidir — Hz. Ömer Şam yolculuğunda Serğ mevkiinde tam bu hadisle amel ederek orduyu geri çevirmiştir. Ayrıca ticaret hukuku, muâmelât ve zekât konularında Medine’de sözü dinlenen müftülerdendi.',
      characterAndLegacy:
        'Serveti büyüdükçe korkusu ve infakı da büyüdü: bir keresinde yedi yüz develik ticaret kervanı Medine’ye girdiğinde, Hz. Âişe’nin Peygamber’den aktardığı bir uyarıyı işitince bütün kervanı yüküyle ve palanlarıyla birlikte Allah yolunda tasadduk etti. Bir başka seferde arazisini kırk bin dinara satıp tamamını fakirlere, Benî Zühre’ye ve Müminlerin Anneleri’ne dağıttı.\n\nVefatına yakın önüne iftar yemeği konulduğunda “Mus‘ab b. Umeyr benden hayırlıydı, kefenlenecek bezi bile yetmedi; korkarım bizim iyiliklerimizin karşılığı dünyada peşin verildi!” diyerek hıçkırıklarla ağlayıp sofradan kalktı. Vasiyetinde hayattaki her Bedir gazisine dörder yüz dinar altın bırakarak eşsiz bir vefa örneği sergiledi.'
    },
    milestones: [
      { period: 'M. 610', title: 'İlk 8 Müslümandan Biri', detail: 'Dârülerkam’dan önce İslam’a girdi; iki kez Habeşistan’a hicret etti.' },
      { period: 'H. 1 / M. 622', title: 'Medine Çarşısı ve Helâl Kazanç Örneği', detail: 'Kardeşlik teklifinde kimseden mal almayıp kendi emeğiyle büyük ticaret kurdu.' },
      { period: 'H. 6 / M. 627', title: 'Dûmetülcendel Seriyyesi', detail: 'Hikmetli davetiyle bölgenin İslam’a girmesini sağladı.' },
      { period: 'H. 9 / M. 630', title: 'Tebük’te Peygamber’in İmamı Olması', detail: 'Tebük yolunda sabah namazında cemaate imamlık ederken Resûlullah (s.a.v.) gelip ona uydu.' },
      { period: 'H. 23 / M. 644', title: 'Altılı Şûrâ Hakemliği', detail: 'Kendi adaylığından vazgeçip 3 gün halkla istişare ederek hilafet krizini önledi.' }
    ],
    hadithSearchTerms: ['Abdurrahman b. Avf', 'Abdurrahman bin Avf', 'عبد الرحمن بن عوف'],
    relatedIds: ['osman', 'omer', 'musab-bin-umeyr', 'sad-bin-ebi-vakkas', 'talha-bin-ubeydullah'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'abdurrahman-b-avf'
  },
  {
    id: 'sad-bin-ebi-vakkas',
    name: 'Sa‘d b. Ebî Vakkâs',
    nameAr: 'سعد بن أبي وقاص',
    epithet: 'İslam’da İlk Ok Atan Sahabe · Kadisiye ve Irak Fatihi',
    category: 'asere',
    tags: ['Aşere-i Mübeşşere', 'İlk Ok Atan', 'Kadisiye Zaferi', 'Kûfe Kurucusu', 'Müstecâbü’d-Da‘ve'],
    lifespan: 'M. 595 – H. 55 / M. 675 (Akîk / Medine)',
    conversion: 'İlk Müslümanlardan (17 yaşında)',
    tribe: 'Kureyş — Benî Zühre (Hz. Âmine’nin amcazadesi — Resûlullah’ın dayısı)',
    oneLiner: 'İslam yolunda ilk ok atan yiğit, Uhud’da Peygamber’in “Anam babam sana feda olsun, at!” iltifatına eren keskin nişancı ve Kadisiye zaferiyle Irak’ı fethedip Kûfe’yi kuran başkomutan.',
    quote: {
      text: 'At ey Sa‘d! Anam babam sana feda olsun!',
      context: 'Hz. Peygamber’in (s.a.v.) Uhud’da Sa‘d’a oklarını bizzat uzatırken buyurduğu, başka hiçbir sahabeye birlikte söylenmeyen eşsiz iltifat'
    },
    sections: {
      lifeAndIslam:
        'Resûlullah’ın (s.a.v.) annesi Hz. Âmine ile aynı koldan (Benî Zühre) geldiği için Peygamber Efendimiz onu “İşte benim dayım; kimin böyle dayısı varsa göstersin!” diye taltif ederdi. Henüz on yedi yaşındayken gördüğü bir rüyanın ardından Hz. Ebû Bekir’le buluşarak Müslüman oldu; bazı rivayetlere göre İslam’a giren üçüncü veya yedinci kişidir.\n\nOğluna aşırı düşkün olan annesi Hamne, Sa‘d’ı dininden döndürmek için “Muhammed’i inkâr edene kadar yemek yemeyeceğim, güneşten gölgeye geçmeyeceğim” diyerek günlerce açlık grevine girdi. Sa‘d annesine son derece nazik davranmakla birlikte “Anneciğim, yüz canın olsa ve teker teker çıksa yine bu dinden dönmem; ister ye ister yeme!” dedi. Klasik tefsirlere göre Ankebût 8 ve Lokman 15. âyetler (şirke zorlasalar bile anne-babaya dünyada iyilikle muamele edilmesi) bu hadise üzerine nazil oldu.',
      historicalRole:
        'Hicretin 1. yılında Ubeyde b. Hâris komutasındaki Râbiğ Seriyyesi’nde düşmana ilk oku atarak İslam tarihinde ilk ok atan sahabe oldu. Bedir’de yiğitçe çarpıştı; Uhud’da Resûlullah’ın (s.a.v.) yanından ayrılmayıp keskin oklarıyla düşmanı uzaklaştırdı ve Peygamber’in “Allah’ım, Sa‘d’ın okunu isabetli, duasını makbul kıl!” duasına mazhar oldu.\n\nAskerî tarihindeki en büyük destanı Hz. Ömer döneminde yazdı: Hicrî 15’te Irak cephesine başkomutan tayin edildi. Şiddetli çıban ve siyatik rahatsızlığı yüzünden ata binemediği hâlde komuta köşkünden orduyu ustaca yöneterek dört gün süren tarihî **Kadisiye Meydan Muharebesi**’nde Rüstem komutasındaki Sâsânî İmparatorluğu ordusunu kesin yenilgiye uğrattı. Ardından Dicle’yi atlarla geçerek Sâsânî başkenti Medâin’i (Kisrâ’nın Ak Sarayı’nı) fethetti ve Hicrî 17’de İslam ilim ve kültürünün kalbi olacak **Kûfe** şehrini kurdu.',
      scholarlyLegacy:
        'Sa‘d b. Ebî Vakkâs’tan 270 hadis rivayet edilmiştir. İslam miras hukukunun en temel kurallarından biri olan “Vasiyet malın en fazla üçte biriyle sınırlıdır” hükmü, Veda Haccı’nda ağır hastalanan Sa‘d’ın Resûlullah’a (s.a.v.) bütün malını bağışlamak istemesi üzerine Peygamber’in “Üçte biri, o bile çoktur; mirasçılarını zengin bırakman, insanlara muhtaç bırakmandan hayırlıdır” buyurmasıyla sabit olmuştur.\n\nAyrıca onun kurduğu Kûfe şehri, kısa süre sonra İbn Mes‘ûd ve Hz. Ali’nin meclisleriyle Irak fıkıh okulunun (Hanefî mezhebinin) doğduğu merkez hâline gelmiştir.',
      characterAndLegacy:
        'Duası makbul (müstecâbü’d-da‘ve) bir sahabe olarak tanınırdı; Resûlullah (s.a.v.) kendisine “Duasının kabul olmasını isteyen helâl lokma yesin” tavsiyesinde bulunmuştu. Hz. Osman’ın şehadeti sonrası çıkan iç fitnelerde taraf tutmayı kesinlikle reddetti; oğlunun “İnsanlar liderlik için yarışıyor, sen burada develerle mi oturuyorsun?” sitemine “Sus! Ben Resûlullah’tan (s.a.v.) ‘Allah takva sahibi, gönlü zengin ve şöhretten uzak kulunu sever’ hadisini işittim” cevabını verdi. Hicrî 55’te vefat ederek Aşere-i Mübeşşere’den dünyadan en son ayrılan sahabe oldu.'
    },
    milestones: [
      { period: 'M. 610', title: '17 Yaşında İman ve Lokman 15 İmtihanı', detail: 'Annesinin açlık baskısına rağmen hem saygısını hem tevhid inancını korudu.' },
      { period: 'H. 1 / M. 623', title: 'İslam’da İlk Ok Atan Sahabe', detail: 'Râbiğ Seriyyesi’nde düşmana ilk oku atarak tarihe geçti.' },
      { period: 'H. 3 / M. 625', title: 'Uhud’da Peygamber Övgüsü', detail: 'Resûlullah’ın (s.a.v.) “Anam babam feda olsun” dediği eşsiz okçu oldu.' },
      { period: 'H. 15–16', title: 'Kadisiye Zaferi ve Medâin’in Fethi', detail: 'Sâsânî imparatorluğunu çökerterek Irak’ı İslam topraklarına kattı.' },
      { period: 'H. 17 / M. 638', title: 'Kûfe Şehrinin Kuruluşu', detail: 'İslam ilim tarihinin en büyük merkezlerinden Kûfe’yi tesis edip valiliğini yürüttü.' },
      { period: 'H. 55 / M. 675', title: 'Aşere-i Mübeşşere’nin Son Vefatı', detail: 'Bedir’de giydiği yün cübbesiyle kefenlenmesini vasiyet ederek Medine’de vefat etti.' }
    ],
    hadithSearchTerms: ['Sa‘d b. Ebî Vakkâs', 'Sad bin Ebi Vakkas', 'سعد بن أبي وقاص'],
    relatedIds: ['omer', 'abdurrahman-bin-avf', 'talha-bin-ubeydullah', 'halid-bin-velid', 'abdullah-bin-mesud'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'sad-b-ebi-vakkas'
  },
  {
    id: 'said-bin-zeyd',
    name: 'Saîd b. Zeyd',
    nameAr: 'سعيد بن زيد',
    epithet: 'Hanîf Bir Babanın Oğlu · Hz. Ömer’in Hidayet Evinin Sahibi',
    category: 'asere',
    tags: ['Aşere-i Mübeşşere', 'İlk Müslüman', 'Hanîf Mirası', 'Yermük', 'Dımaşk'],
    lifespan: 'M. 593 – H. 51 / M. 671 (Akîk / Medine)',
    conversion: 'İlk Müslümanlardan (Dârülerkam öncesi)',
    tribe: 'Kureyş — Benî Adî (Hz. Ömer’in amcaoğlu ve eniştesi)',
    oneLiner: 'İslam’dan önce tevhidi arayan hanîf Zeyd b. Amr’ın oğlu, Hz. Ömer’in hidayet evinin kahramanı ve Aşere-i Mübeşşere hadisinin mütevazı râvisi.',
    quote: {
      text: 'Vallahi benim Resûlullah (s.a.v.) ile birlikte yüzümün tozlandığı tek bir savaş, sizden birinin Hz. Nûh’un ömrü kadar yaşayıp yapacağı bütün amellerden daha hayırlıdır.',
      context: 'Sahabe neslinin faziletini ve Resûlullah’a (s.a.v.) bağlılığını savunduğu meşhur sözü'
    },
    sections: {
      lifeAndIslam:
        'Babası Zeyd b. Amr b. Nüfeyl, İslam’dan önceki Cahiliye karanlığında putlara tapmayı, putlar adına kesilen etleri yemeyi ve kız çocuklarını diri diri gömmeyi açıkça reddeden, Hz. İbrahim’in tevhid dinini arayan dört meşhur hanîften biriydi. Resûlullah (s.a.v.) onun için “Zeyd kıyamet günü tek başına bir ümmet olarak diriltilecektir” buyurmuştu.\n\nBu tertemiz mirasta yetişen Saîd, eşi Fâtıma bint Hattâb (Hz. Ömer’in kız kardeşi) ile birlikte Dârülerkam döneminden bile önce Müslüman oldu. Evleri, Habbâb b. Eret’in gelip gizlice Kur’an öğrettiği bereketli bir irfan yuvası hâline geldi.',
      historicalRole:
        'Nübüvvetin altıncı yılında öfkeyle kapılarına dayanan Hz. Ömer’in darbelerine karşı eşi Fâtıma ile birlikte gösterdikleri vakur direniş, Hz. Ömer’in Tâhâ sûresini dinleyip Müslüman olmasının doğrudan vesilesi oldu. Bedir öncesinde Talha ile birlikte Şam ticaret yolunu gözetleme görevinde bulunduğu için Resûlullah (s.a.v.) tarafından Bedir ehlinden sayılıp ganimetten pay aldı; Uhud, Hendek, Hudeybiye, Hayber, Mekke Fethi ve Tebük’ün tamamında savaştı.\n\nHz. Ebû Bekir ve Hz. Ömer dönemlerinde Şam fetihlerinde piyade ve süvari birliklerine komuta etti. Dımaşk’ın fethinden sonra Ebû Ubeyde tarafından şehrin ilk valisi tayin edildi; ancak kendisi makamda kalmak yerine cephede cihada devam etmeyi isteyerek Yermük Meydan Muharebesi’ne katıldı ve büyük yararlık gösterdi.',
      scholarlyLegacy:
        'Klasik hadis kitaplarında (Tirmizî, Ebû Dâvûd, İbn Mâce, Ahmed b. Hanbel) 48 hadis rivayet etmiştir. Bu rivayetlerin en meşhuru, cennetle müjdelenen on sahabeyi tek tek sayan **Aşere-i Mübeşşere hadisi**dir; tevazuu sebebiyle önce dokuz sahabeyi saymış, dinleyenlerin “Onuncu kim?” diye ısrar etmesi üzerine “Onuncu da benim” demiştir. Ayrıca arazi gaspının ahiretteki ağır cezasını bildiren meşhur hadisi bizzat kendi başına gelen bir iftira davasında delil olarak aktarmıştır.',
      characterAndLegacy:
        'Duası makbul sahabelerdendi; Medine’de Ervâ bint Üveys adlı bir kadın, Saîd’in kendi arazisinden bir parça gasp ettiği iftirasını atınca Saîd “Allah’ım, eğer yalan söylüyorsa gözlerini kör et ve kendi arazisinde onu helak et!” diye dua etti ve rivayetlere göre bu dua aynen tahakkuk etti. Hayatının son yıllarını Akîk vadisinde ibadet ve ilimle geçirdi; Hicrî 51’de vefat ettiğinde cenazesini Sa‘d b. Ebî Vakkâs yıkayıp İbn Ömer defnetti.'
    },
    milestones: [
      { period: 'M. 610–612', title: 'Hanîf Ocağından İlk Müslümanlığa', detail: 'Eşi Fâtıma ile birlikte Mekke’nin en erken iman eden ailelerinden oldu.' },
      { period: 'M. 616', title: 'Hz. Ömer’in Hidayet Evi', detail: 'Evlerinde okunan Tâhâ sûresi Hz. Ömer’in İslam’a girişinin dönüm noktası oldu.' },
      { period: 'H. 2 / M. 624', title: 'Bedir Öncesi İstihbarat Görevi', detail: 'Talha ile Şam yolunda gözetleme görevini yürüttü ve Bedir ehlinden sayıldı.' },
      { period: 'H. 14–15', title: 'Dımaşk’ın İlk Valiliği ve Yermük', detail: 'Dımaşk valiliğini bırakıp cepheye dönerek Yermük Zaferi’nde savaştı.' },
      { period: 'H. 51 / M. 671', title: 'Medine’de Vefatı', detail: 'Aşere-i Mübeşşere’nin mütevazı şahidi olarak Bakî kabristanına defnedildi.' }
    ],
    hadithSearchTerms: ['Saîd b. Zeyd', 'Said bin Zeyd', 'سعيد بن زيد'],
    relatedIds: ['omer', 'talha-bin-ubeydullah', 'ebu-ubeyde', 'sad-bin-ebi-vakkas', 'halid-bin-velid'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'said-b-zeyd'
  },
  {
    id: 'ebu-ubeyde',
    name: 'Ebû Ubeyde b. Cerrâh',
    nameAr: 'أبو عبيدة بن الجراح',
    epithet: 'Emînü’l-Ümme (Bu Ümmetin En Güvenilir İnsanı · Şam Fatihi)',
    category: 'asere',
    tags: ['Aşere-i Mübeşşere', 'Emînü’l-Ümme', 'Şam Başkomutanı', 'Tevazu', 'Amvâs'],
    lifespan: 'M. 583 – H. 18 / M. 639 (Ürdün / Amvâs)',
    conversion: 'İlk Müslümanlardan (Hz. Ebû Bekir vasıtasıyla, Dârülerkam öncesi)',
    tribe: 'Kureyş — Benî Fihr (Âmir b. Abdullah b. Cerrâh)',
    oneLiner: 'Resûlullah’ın (s.a.v.) “Her ümmetin bir emîni vardır, bu ümmetin emîni Ebû Ubeyde’dir” dediği, Şam fetihlerinin başkomutanı ve dünyanın değiştiremediği tevazu abidesi.',
    quote: {
      text: 'Dünya hepimizi az çok değiştirdi ama seni hiç değiştiremedi ey Ebû Ubeyde!',
      context: 'Hz. Ömer’in, Şam başkomutanı ve valisi Ebû Ubeyde’nin sadece kılıç, kalkan ve eyerden ibaret boş evini görünce gözyaşlarıyla söylediği söz'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Âmir b. Abdullah olan Ebû Ubeyde, Mekke’de okuryazar az sayıdaki seçkin gençten biriydi. Hz. Ebû Bekir’in davetiyle Dârülerkam’dan önce İslam’a girdi; ikinci Habeşistan hicretine ve ardından Medine hicretine katıldı.\n\nBedir’de iman ile soy bağının sınandığı son derece ağır bir imtihandan geçti; klasik tefsirciler Mücâdele sûresi 22. âyetin (“Allah’a ve ahiret gününe iman eden bir topluluğun Allah ve Resûlü’ne düşmanlık edenlerle dostluk kurduğunu göremezsin”) onun bu sebatı üzerine indiğini nakleder. Uhud Savaşı’nda Resûlullah’ın (s.a.v.) mübarek yanağına batan iki miğfer halkasını eliyle çekerse canı yanar düşüncesiyle dişleriyle kavrayıp çıkarırken iki ön dişini feda etti; sahabeler “İnsanlar içinde dişsizliği Ebû Ubeyde kadar yakışan kimse görülmedi” derlerdi.',
      historicalRole:
        'Zâtüsselâsil ve Sîfülbahr (Habat) seriyyelerinde aralarında Hz. Ebû Bekir ve Hz. Ömer’in de bulunduğu birliklere komuta etti; Sîfülbahr seferinde erzak tükenip ağaç yaprakları yerlerken kıyıya vuran dev anber balığıyla ordunun kurtulması Sahîh-i Buhârî’de meşhurdur. Necran Hristiyanları anlaşmazlıklarını çözecek ve İslam’ı öğretecek “gerçekten güvenilir bir adam” isteyince Resûlullah (s.a.v.) bizzat onu seçip “Bu ümmetin emîni” unvanını ilan etti.\n\nSakîfe gününde Hz. Ebû Bekir, hilafete layık gördüğü iki kişiden biri olarak Hz. Ömer’le birlikte onun elini tutmuştu. Hz. Ebû Bekir’in hilafetinde beytülmâl sorumlusu ve ardından Şam cephesi komutanı oldu. Hz. Ömer tarafından bütün Şam ordularının başkomutanlığına getirildiğinde, Hâlid b. Velîd ile tarihe örnek olacak bir kardeşlik ve istişare uyumu sergiledi; Dımaşk, Humus, Hama, Lazkiye, Halep, Antakya ve Kudüs’ün fethini tamamladı.',
      scholarlyLegacy:
        'Kendisinden 14–15 civarında hadis rivayet edilmiş olmakla birlikte, Ebû Ubeyde’nin İslam hukuk ve yönetim tarihindeki en büyük mirası **devlet emaneti, istişare ahlâkı ve fetih hukuku**dur. Dımaşk ve Humus’ta gayrimüslim halkı Bizans saldırısından koruyamayacak bir askerî çekilme ihtimali doğduğunda, aldığı cizye vergilerini “Sizi koruma şartıyla almıştık, koruyamayacaksak bu mal bize helâl değildir” diyerek kuruşu kuruşuna iade etmesi, insanlık hukuk tarihinin en çarpıcı adalet örneklerinden biridir.',
      characterAndLegacy:
        'Şam’ın tamamını yöneten başkomutan ve genel vali olduğu hâlde, askerleriyle aynı sade yemeği yer, kırık bir çanakta su içer ve evinde hiçbir lüks bulundurmazdı. Hicrî 18’de Şam ve Ürdün’de patlak veren büyük **Amvâs veba salgınında** Hz. Ömer onu kurtarmak için “Sana ihtiyacım var, hemen Medine’ye gel” diye mektup yazdı. Ebû Ubeyde maksadı anlayınca “Ey Emîrü’l-Mü’minîn, ben Müslüman ordusunun başındayım; onların başından ayrılıp kendi canımı kurtaramam” diye cevap verdi ve hastalığa yakalanarak elli sekiz yaşında şehit oldu. Hz. Ömer onun için “Eğer Ebû Ubeyde sağ olsaydı, benden sonra mutlaka onu halife bırakırdım” demiştir.'
    },
    milestones: [
      { period: 'M. 611', title: 'İlk Müslümanlar Safında', detail: 'Dârülerkam öncesi İslam’a girdi ve Habeşistan ile Medine hicretlerine katıldı.' },
      { period: 'H. 3 / M. 625', title: 'Uhud’da Dişlerini Feda Etmesi', detail: 'Resûlullah’ın (s.a.v.) yüzündeki miğfer halkalarını dişleriyle çıkarıp iki ön dişini kaybetti.' },
      { period: 'H. 10 / M. 631', title: '“Emînü’l-Ümme” Unvanı ve Necran', detail: 'Ümmetin en güveniliri sıfatıyla Necran’a hakem ve öğretmen gönderildi.' },
      { period: 'H. 13–17', title: 'Şam Başkomutanlığı ve Fetihler', detail: 'Hâlid b. Velîd ile omuz omuza Dımaşk, Humus, Halep ve Kudüs’ü fethetti.' },
      { period: 'H. 18 / M. 639', title: 'Amvâs Veba Salgınında Şehadeti', detail: 'Ordusunu bırakıp kaçmayı reddederek Ürdün vadisinde vefat etti.' }
    ],
    hadithSearchTerms: ['Ebû Ubeyde', 'Ebu Ubeyde', 'أبو عبيدة بن الجراح'],
    relatedIds: ['halid-bin-velid', 'omer', 'ebu-bekir', 'muaz-bin-cebel', 'said-bin-zeyd'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ebu-ubeyde-b-cerrah'
  }
]
