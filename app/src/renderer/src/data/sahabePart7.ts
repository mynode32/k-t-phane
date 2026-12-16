import type { SahabeProfile } from './sahabeTypes'

const CLASSICAL_CORE = [
  'İbn Hacer, el-İsâbe',
  'İbnü’l-Esîr, Üsdü’l-Gâbe',
  'Zehebî, Siyeru A‘lâmi’n-Nübelâ',
  'İbn Sa‘d, et-Tabakâtü’l-Kübrâ'
]

export const SAHABE_PART_7: SahabeProfile[] = [
  {
    id: 'ebu-musa-el-esari',
    name: 'Hz. Ebû Mûsâ el-Eş‘arî',
    nameAr: 'أبو موسى الأشعري',
    epithet: 'Kıraati Dâvûdî · Irak ve Yemen’in Fakih Kadısı',
    category: 'ilim',
    tags: ['Kur’an Kıraati', 'Yargı & Kadılık', 'Basra & Kûfe Valisi', 'Fıkıh', 'Eş‘arîler', 'Sıffîn Hakemi'],
    lifespan: 'M. 602 – H. 44 / M. 665 (Kûfe veya Mekke)',
    conversion: 'Mekke dönemi (sonrasında Yemen’e dönüp Hayber yılında Medine’ye hicret etti)',
    tribe: 'Kahtân — Yemen Eş‘ar kabilesi (Abdullah b. Kays b. Süleym)',
    oneLiner: 'Eşsiz Kur’an tilavetiyle Resûlullah’ın (s.a.v.) “Kendisine Hz. Dâvûd’un mizmârlarından biri verilmiş” övgüsüne mazhar olan, Basra ve Kûfe’nin kurucu valisi ve büyük fakih sahâbî.',
    quote: {
      text: 'Kur’an’ı koruyup gözetin; nefsim kudret elinde olan Allah’a yemin ederim ki o, bağından boşanan devenin kaçmasından daha hızlı kaçar.',
      context: 'Kur’an hıfzının sürekliliğine dair talebelerine naklettiği nebevî uyarı'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Abdullah b. Kays b. Süleym olan Hz. Ebû Mûsâ el-Eş‘arî, Yemen’in Zebîd bölgesinde doğdu. Genç yaşta Mekke’ye gelip İslam’ı kabul etti; ardından kabilesini davet etmek üzere Yemen’e döndü ve elli kadar Eş‘arî ile birlikte gemiyle yola çıkarak önce Habeşistan’a, oradan da Ca‘fer b. Ebî Tâlib kafilesiyle Hicrî 7 yılında Hayber’in fethi esnasında Medine’ye ulaştı. Resûlullah (s.a.v.) bu kafileyi büyük bir sevinçle karşılayıp onlara hem Hayber ganimetinden pay verdi hem de “Siz iki defa hicret ettiniz” müjdesini bahşetti.\n\nEş‘arîlerin zor zamanlarda ellerindeki bütün azığı bir örtü üzerine döküp eşitçe paylaşma ahlâkı bizzat Peygamber Efendimiz (s.a.v.) tarafından övülerek “Eş‘arîler bendendir, ben de onlardanım” buyruldu. Kısa sürede Resûlullah’ın (s.a.v.) en güvendiği ilim ve idare adamlarından biri hâline gelen Ebû Mûsâ, Huneyn sonrası Evtâs seriyyesinde amcası Ebû Âmir şehit düşünce sancağı devralıp zaferi kazandı; ardından Yemen’in Zebîd ve Aden bölgelerine muallim ve kadı olarak gönderildi.',
      historicalRole:
        'Hz. Ömer hilafetinde Basra valiliğine getirilen Ebû Mûsâ, şehrin askerî ve idarî düzenini kurdu; Ahvaz, Tüster, İsfahan ve Hûzistan fetihlerini başarıyla yönetti. Tüster Kalesi’nin fethi sırasında Sâsânî komutanı Hürmüzân’ı teslim alarak Medine’ye gönderdi. Hz. Osman döneminde Kûfe halkının özel talebiyle Kûfe valiliğine atandı ve bu önemli ilim merkezinde adaletli bir yönetim sergiledi.\n\nHz. Ali ile Muâviye arasında patlak veren iç çatışmalarda Müslüman kanı dökülmesine kesinlikle karşı çıkarak tarafsız kaldı ve Kûfe halkını fitneden uzak durmaya çağırdı. Sıffîn Savaşı sonrasında Hz. Ali tarafının hakemi olarak seçildi; Dûmetülcendel’de Amr b. Âs ile yapılan tahkîm görüşmelerinin ardından siyasi çekişmelerden tamamen çekilerek ömrünün son yıllarını ibadet ve ilme adadı.',
      scholarlyLegacy:
        'Sahabe arasında Kur’an-ı Kerîm’i en güzel ve en tesirli sesle okuyan isim olarak temayüz etti. Bir gece mescidde tilavetini dinleyen Resûlullah (s.a.v.) ertesi gün “Dün gece senin kıraatini dinlediğimi bir görseydin! Gerçekten sana Dâvûd âlinin mizmârlarından (güzel nağmelerinden) biri verilmiştir” buyurdu. Hz. Ömer de sohbet meclislerinde ona sık sık “Ey Ebû Mûsâ, bize Rabbimizi hatırlat!” diyerek Kur’an okuturdu. Kendi tertibiyle bilinen meşhur bir şahsî Mushaf’ı vardı ve Basra kıraat ekolünün ilk kurucusu kabul edildi.\n\nFıkıh ve yargı (kaza) ilminde sahabenin dört büyük otoritesinden biri (Ömer, Ali, Zeyd ve Ebû Mûsâ) sayıldı. Hz. Ömer’in ona gönderdiği meşhur yargı mektubu, İslam muhakeme hukukunun temel metni hâline geldi. Kendisinden 360 hadis rivayet edilmiş, bunların 49’u Buhârî ve Müslim’de müştereken yer almıştır. Oğulları Ebû Bürde ile İbrâhim’in yanı sıra Enes b. Mâlik, Târık b. Şihâb ve Said b. Müseyyeb gibi büyük âlimler ondan ilim aldı.',
      characterAndLegacy:
        'Son derece mütevazı, hayâ sahibi ve zühd ehli bir şahsiyetti; karanlık bir odada yıkanırken bile hayâsından dolayı eğilip doğrulmazdı. Zengin eyaletlerin valiliğini uzun yıllar yürütmesine rağmen şahsî hayatında sade bir yaşam sürdü, özellikle sıcak günlerde çokça oruç tutarak nefsini terbiye etti.\n\nİslam hukukunda sulh, adalet ve fitneden sakınma ilkelerinin sembol ismi oldu. Vefatına yakın “Kabrime ağıt yakacak kadınlar getirmeyin” diyerek sünnete bağlılığını son nefesinde dahi korudu. Hicrî 44 (veya 42) yılında altmış üç yaşlarında vefat etti; geride hem Basra-Kûfe kıraat ve fıkıh mirasını hem de torunları üzerinden İslam kelâmına yön verecek Eş‘arî neslini bıraktı.'
    },
    milestones: [
      { period: 'H. 7 / M. 628', title: 'Hayber’de Medine’ye Ulaşması', detail: 'Yemen’den gelen Eş‘arî kafilesiyle Resûlullah’a (s.a.v.) kavuşup iki hicret sevabıyla müjdelendi.' },
      { period: 'H. 8–10', title: 'Evtâs Zaferi ve Yemen Kadılığı', detail: 'Evtâs seriyyesini zafere taşıdı; ardından Muâz b. Cebel ile birlikte Yemen’e kadı ve muallim tayin edildi.' },
      { period: 'H. 17–29', title: 'Basra Valiliği ve İran Fetihleri', detail: 'Basra’yı imar etti; Tüster ve İsfahan başta olmak üzere Hûzistan bölgesini fethetti.' },
      { period: 'H. 34–37', title: 'Kûfe Valiliği ve Tahkîm Süreci', detail: 'Kûfe’de adaletle valilik yaptı; Sıffîn sonrası hakemlik görevini üstlenip ardından inzivaya çekildi.' },
      { period: 'H. 44 / M. 665', title: 'Vefatı', detail: 'İlim, kıraat ve yargı alanında derin bir miras bırakarak dünyadan ayrıldı.' }
    ],
    hadithSearchTerms: ['Ebû Mûsâ el-Eş‘arî', 'Ebu Musa', 'أبو موسى الأشعري'],
    relatedIds: ['omer', 'muaz-bin-cebel', 'cafer-bin-ebi-talib', 'amr-bin-as', 'ali'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ebu-musa-el-esari'
  },
  {
    id: 'ebu-said-el-hudri',
    name: 'Hz. Ebû Saîd el-Hudrî',
    nameAr: 'أبو سعيد الخدري',
    epithet: 'Müksirûn Muhaddis · Medine’nin Genç Fakihi ve Müftüsü',
    category: 'ilim',
    tags: ['Müksirûn', 'Hadis', 'Medine Fıkhı', 'Ensar', 'Hendek', 'Bey‘atürrıdvân'],
    lifespan: 'M. 613 – H. 74 / M. 693 (Medine)',
    conversion: 'Çocuk yaşta (Medine’de Müslüman bir Ensar ailesinde doğdu)',
    tribe: 'Ensar — Hazrec, Benî Hudre (Sa‘d b. Mâlik b. Sinân)',
    oneLiner: '1.170 hadis rivayetiyle Müksirûn arasında yer alan, Uhud’da şehit düşen babasının ardından genç yaşta Medine’nin önde gelen müftüsü ve hadis üstadı hâline gelen Ensar sahâbîsi.',
    quote: {
      text: 'Kim bir kötülük görürse onu eliyle değiştirsin; buna gücü yetmezse diliyle değiştirsin; buna da gücü yetmezse kalbiyle buğzetsin ki bu imanın en zayıf derecesidir.',
      context: 'Ümmete aktardığı ve İslam ahlâkının temel düsturlarından olan meşhur hadis-i şerif'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Sa‘d b. Mâlik b. Sinân el-Hudrî olan Hz. Ebû Saîd, hicretten yaklaşık on yıl önce Medine’de doğdu. Babası Mâlik b. Sinân, Ensar’ın erken Müslümanlarındandı ve Uhud Savaşı’nda Resûlullah’ın (s.a.v.) mübarek yüzündeki kanı emerek temizledikten sonra şehit düştü. Henüz on üç yaşında olan Ebû Saîd de Uhud’a katılmak istedi; babası onu Peygamber Efendimiz’e (s.a.v.) götürüp kemiklerinin iri olduğunu gösterdiyse de yaşı küçük bulunarak geri çevrildi.\n\nBabasının şehadetinin ardından ailesinin geçim yükü genç Ebû Saîd’in omuzlarına kaldı. Şiddetli bir yoksulluk çektikleri günlerde annesinin tavsiyesiyle yardım istemek üzere Resûlullah’ın (s.a.v.) mescidine gitti; tam o sırada Efendimiz’in (s.a.v.) “Kim iffetli davranıp dilenmekten sakınırsa Allah onu iffetli kılar; kim de başkalarına muhtaç olmamaya çalışırsa Allah onu zenginleştirir” buyurduğunu işitince hiçbir şey istemeden geri döndü. Bu tevekkülün ardından Allah Teâlâ onun rızkına bereket verdi ve Ensar içinde hâli vakti yerinde kimselerden oldu.',
      historicalRole:
        'Yaşı büyüdükten sonra Hendek Savaşı’ndan başlayarak Bey‘atürrıdvân, Hayber, Mekke Fethi, Huneyn ve Tebük dâhil Resûlullah (s.a.v.) ile birlikte on iki gazveye katıldı. Hudeybiye’de Rıdvan Ağacı altında biat eden seçkin sahâbîler arasında yer aldı.\n\nHulefâ-yi Râşidîn döneminde ve Emevîlerin ilk yıllarında Medine’de ikamet ederek şehrin dinî ve ilmî rehberliğini yürüttü. Harre Vakası’nda (H. 63) yaşlılığına rağmen Medine’nin hürmetini savundu; evine giren askerlere kendini tanıtınca saygıyla geri çekildiler. Emevî valisi Mervân b. Hakem’in bayram namazında hutbeyi namazdan önceye alma uygulamasına açıkça itiraz ederek sünneti koruma cesaretini bizzat gösterdi.',
      scholarlyLegacy:
        'Hz. Ebû Saîd el-Hudrî, sahabe içinde en çok hadis rivayet eden yedi kişiden (Müksirûn) biri olup **1.170 hadis** nakletmiştir; bunların 43’ü Buhârî ve Müslim’de müşterek, 16’sı yalnız Buhârî’de, 52’si yalnız Müslim’dedir. İbadetler, zekât nisapları, faiz (ribâ) yasakları, fiten-melâhim ve ahlâk konularındaki rivayetleri İslam hukukunun temel dayanaklarındandır.\n\nGenç yaşta olmasına rağmen Medine’de fetva veren en seçkin fakih sahâbîler arasında sayıldı. Hadislerin Kur’an’la karışmaması için başlangıçta yazımına ihtiyatla yaklaştı, bununla birlikte talebelerinin hadisleri ezberlemesine ve müzakere etmesine büyük özen gösterdi. İbn Ömer, Câbir b. Abdullah, Enes b. Mâlik gibi sahâbîlerin yanı sıra Said b. Müseyyeb, Atâ b. Ebî Rebâh ve Ebü’n-Nadr gibi büyük tâbiîn imamları onun rahle-i tedrisinden geçti.',
      characterAndLegacy:
        'Sünnete titizlikle bağlılığı, iffeti ve hakikati çekinmeden dile getiren cesur mizacıyla tanınırdı. İlim meclislerine gelen gençlere “Merhaba, Resûlullah’ın (s.a.v.) vasiyet ettiği gençler!” diye hitap eder, Peygamber Efendimiz’in (s.a.v.) kendilerine ilim talebelerine karşı yumuşak ve yardımcı olmalarını vasiyet ettiğini hatırlatırdı.\n\nSade yaşayışı, misafirperverliği ve hadis rivayetindeki hassasiyetiyle Medine ilim geleneğinin temel sütunlarından biri oldu. Seksen yaşını aşmış hâlde Hicrî 74 (bazı rivayetlere göre 64) yılında Medine’de vefat etti ve Cennetü’l-Bakî‘a defnedildi.'
    },
    milestones: [
      { period: 'H. 3 / M. 625', title: 'Uhud ve Babasının Şehadeti', detail: 'Yaşı küçük olduğu için Uhud’dan geri çevrildi; babası Mâlik b. Sinân’ın şehadetiyle ailesinin sorumluluğunu üstlendi.' },
      { period: 'H. 5–6', title: 'Hendek Gazvesi ve Rıdvan Biatı', detail: 'İlk kez Hendek’te savaşa katıldı, ardından Hudeybiye’de Rıdvan Biatı’nda yer aldı.' },
      { period: 'H. 11–60', title: 'Medine Müftülüğü ve Hadis Tedrisi', detail: 'Yarım asra yakın süre Mescid-i Nebevî’de hadis ve fıkıh dersleri vererek yüzlerce tâbiîn yetiştirdi.' },
      { period: 'H. 63 / M. 683', title: 'Harre Vakası', detail: 'Medine’nin ağır imtihan günlerinde şehrin manevi önderlerinden biri olarak vakur duruş sergiledi.' },
      { period: 'H. 74 / M. 693', title: 'Medine’de Vefatı', detail: '1.170 hadislik dev bir ilmî miras bırakarak Cennetü’l-Bakî‘a defnedildi.' }
    ],
    hadithSearchTerms: ['Ebû Saîd el-Hudrî', 'Ebu Said', 'أبو سعيد الخدري'],
    relatedIds: ['cabir-bin-abdullah', 'abdullah-bin-omer', 'ebu-hureyre', 'enes-bin-malik', 'sehl-bin-sad'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ebu-said-el-hudri'
  },
  {
    id: 'cabir-bin-abdullah',
    name: 'Hz. Câbir b. Abdullah',
    nameAr: 'جابر بن عبد الله',
    epithet: 'Müksirûn · Medine Mescidi’nin Büyük Üstadı ve İkinci Akabe’nin En Genç Sahâbîsi',
    category: 'ilim',
    tags: ['Müksirûn', 'Akabe Biatı', 'Hadis', 'Veda Haccı Râvisi', 'Ensar', 'Rıhle'],
    lifespan: 'M. 607 – H. 78 / M. 697 (Medine)',
    conversion: 'İkinci Akabe Biatı (M. 622 — babasıyla birlikte, ~15 yaşında)',
    tribe: 'Ensar — Hazrec, Benî Seleme (Câbir b. Abdullah b. Amr el-Ensârî)',
    oneLiner: '1.540 hadis rivayetiyle Müksirûn’un en büyük isimlerinden biri; Veda Haccı’nın en tafsilatlı râvisi, Mescid-i Nebevî’de kendi ilim halkasını kuran ve bir hadis için Mısır’a kadar yolculuk yapan büyük muhaddis.',
    quote: {
      text: 'Bir hadisin tek bir kelimesini işitmeden ölmekten korktum; bu yüzden bir deve satın alıp bir aylık yolu aşarak Mısır’a, Abdullah b. Üneys’e ulaştım.',
      context: 'İlim uğruna yaptığı tarihî rıhle yolculuğunu anlatan meşhur ifadesi'
    },
    sections: {
      lifeAndIslam:
        'Hicretten yaklaşık on beş yıl önce Medine’de doğan Hz. Câbir, Hazrec’in Benî Seleme kolundandı. Babası Abdullah b. Amr b. Harâm ile birlikte İkinci Akabe Biatı’na katılarak bu şerefe nail olan en genç sahâbî oldu. Babası, Bedir ve Uhud gazvelerine katılırken geride kalan dokuz kız kardeşine bakması için Câbir’i Medine’de bıraktı; Uhud’da babasının şehit düşmesi üzerine hem ağır bir borç yükünü hem de kalabalık ailesinin geçimini genç yaşta üstlendi.\n\nResûlullah (s.a.v.) yetim kalan Câbir’e özel bir şefkat gösterdi: Babasının hurma bahçesinin mahsulünü bizzat bereketlendirerek Yahudi alacaklıların bütün borçlarını ödetti, ayrıca kız kardeşlerine annelik edebilmesi için dul bir hanımla evlenmesini takdir edip ona yirmi beş defa istiğfar ve dua etti. Hendek günü evindeki bir avuç arpa ve küçük bir oğlakla hazırladığı yemeğe Resûlullah’ın (s.a.v.) duasıyla bin kişilik ordunun doyması, siyerin en meşhur bereket mucizelerinden biri olarak onun hâtırasıyla ölümsüzleşti.',
      historicalRole:
        'Babasının şehadetinden sonra Hamrâülesed gazvesiyle başlayan süreçte Resûlullah (s.a.v.) ile birlikte on dokuz gazveye bizzat katıldı; Bey‘atürrıdvân, Hayber, Mekke Fethi, Huneyn ve Tebük’te ön saflarda yer aldı. Zâtürrikâ‘ dönüşünde zayıf devesini Peygamber Efendimiz’in (s.a.v.) satın alıp Medine’ye varınca hem bedelini ödeyerek hem de deveyi kendisine hediye etmesi, aralarındaki sıcak gönül bağını gösterir.\n\nHulefâ-yi Râşidîn döneminde Şam ve Mısır seferlerine katıldı; Sıffîn’de Hz. Ali’nin safında yer aldı. Ömrünün ilerleyen yıllarında Medine’de kalarak ilim ve irşad hizmeti yürüttü. Emevî valisi Haccâc b. Yûsuf’un Medine’de sahâbîlere yönelik baskılarına karşı vakur duruşunu korudu ve uzun ömrü sayesinde sahabe kuşağının Medine’deki son büyük temsilcilerinden biri oldu.',
      scholarlyLegacy:
        'Hz. Câbir, **1.540 hadis** rivayetiyle Müksirûn listesinin altıncı sırasında yer alır; bu rivayetlerin 58’i Buhârî ve Müslim’de müşterek, 26’sı yalnız Buhârî’de, 126’sı yalnız Müslim’dedir. Resûlullah’ın (s.a.v.) Veda Haccı’nı başından sonuna bütün menâsikiyle nakleden en kapsamlı hadis (“Câbir’in Hac Hadisi”) İslam hac fıkhının temel kaynağıdır.\n\nMescid-i Nebevî’de kendi adıyla anılan düzenli bir ders halkası kurdu; fetva, tefsir, megâzî ve hadis alanında Medine’nin en çok başvurulan mercii hâline geldi. Resûlullah’tan (s.a.v.) doğrudan işitmediği bir kısas hadisini ilk elden almak için Medine’den Mısır’a kadar bir aylık deve yolculuğu yaparak İslam ilim tarihinde **er-rıhle fî talebi’l-ilm** (ilim yolculuğu) geleneğinin en parlak örneğini verdi. Muhammed el-Bâkır, Atâ b. Ebî Rebâh, Amr b. Dînâr, Mücâhid ve Hasan-ı Basrî gibi büyük imamlar ondan rivayette bulundu.',
      characterAndLegacy:
        'Sabırlı, cömert, vefalı ve son derece yumuşak huylu bir insandı. Resûlullah’a (s.a.v.) duyduğu derin muhabbet sebebiyle O’nun söz ve fiillerini büyük bir titizlikle muhafaza etti; sahabe arasında menâsik ve muamelât inceliklerini en canlı biçimde aktaran isim oldu.\n\nÖmrünün sonlarına doğru gözlerini kaybetmesine rağmen mesciddeki ilim meclisini terk etmedi. Hicrî 78 yılında doksan dört yaşlarında Medine’de vefat etti; cenaze namazını Medine valisi Ebân b. Osman kıldırdı ve Cennetü’l-Bakî‘a defnedildi.'
    },
    milestones: [
      { period: 'M. 622', title: 'İkinci Akabe Biatı', detail: 'Babası Abdullah b. Amr ile birlikte Akabe’de biat eden en genç sahâbî oldu.' },
      { period: 'H. 3 / M. 625', title: 'Uhud Sonrası Aile Sorumluluğu', detail: 'Babasının şehadeti üzerine dokuz kız kardeşinin bakımını üstlendi; Resûlullah’ın (s.a.v.) özel duasına mazhar oldu.' },
      { period: 'H. 5 / M. 627', title: 'Hendek Ziyafeti ve 19 Gazve', detail: 'Hendek’teki bereket mucizesine ev sahipliği yaptı ve Peygamber ile on dokuz gazveye katıldı.' },
      { period: 'H. 10 / M. 632', title: 'Veda Haccı’nın Büyük Râvisi', detail: 'Hac menâsikinin tamamını kayda geçirerek İslam fıkhına eşsiz bir kaynak kazandırdı.' },
      { period: 'H. 78 / M. 697', title: 'Medine’de Vefatı', detail: 'Doksan dört yaşında, 1.540 hadislik muazzam bir mirasla Cennetü’l-Bakî‘a defnedildi.' }
    ],
    hadithSearchTerms: ['Câbir b. Abdullah', 'Cabir bin Abdullah', 'جابر بن عبد الله'],
    relatedIds: ['ebu-said-el-hudri', 'abdullah-bin-omer', 'enes-bin-malik', 'ebu-hureyre', 'sehl-bin-sad'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'cabir-b-abdullah'
  },
  {
    id: 'abdullah-bin-amr',
    name: 'Hz. Abdullah b. Amr b. Âs',
    nameAr: 'عبد الله بن عمرو بن العاص',
    epithet: 'es-Sahîfetü’s-Sâdıka Müellifi · Hadisleri Yazıyla Kaydeden İlk Büyük Âlim',
    category: 'ilim',
    tags: ['Hadis Yazımı', 'Sahîfe-i Sâdıka', 'İbadet & Zühd', 'Mısır', 'Fıkıh', 'İlim'],
    lifespan: 'M. 612 – H. 65 / M. 684 (Mısır veya Şam)',
    conversion: 'H. 7 (babası Amr b. Âs’tan önce Müslüman oldu)',
    tribe: 'Kureyş — Benî Sehm (Abdullah b. Amr b. el-Âs)',
    oneLiner: 'Resûlullah’ın (s.a.v.) açık izniyle hadisleri doğrudan yazıya geçirip “es-Sahîfetü’s-Sâdıka” mecmuasını oluşturan, gece gündüz ibadete ve ilme adanmış büyük muhaddis sahâbî.',
    quote: {
      text: 'Yâ Resûlallah! Senden işittiğim her şeyi yazayım mı? — “Evet, yaz! Nefsim kudret elinde olan Allah’a yemin ederim ki bu ağızdan haktan başka bir şey çıkmaz.”',
      context: 'Hadis yazımına dair Resûlullah’tan (s.a.v.) aldığı tarihî izin'
    },
    sections: {
      lifeAndIslam:
        'Meşhur komutan ve devlet adamı Amr b. Âs’ın oğlu olan Hz. Abdullah, hicretten yaklaşık on yıl önce Mekke’de doğdu; babasıyla aralarında yalnızca on iki yaş kadar fark vardı. Asıl adı Âs iken Müslüman olunca Resûlullah (s.a.v.) tarafından “Abdullah” olarak değiştirildi. Babasından önce Hicrî 7 yılında iman ederek Medine’ye hicret etti ve genç yaşta güçlü bir okuryazarlık, Süryanice bilgisi ve derin ilim aşkıyla temayüz etti.\n\nİbadete olan aşırı düşkünlüğü sebebiyle gündüzleri aralıksız oruç tutup geceleri hiç uyumadan Kur’an hatmetmeye çalışınca, babasının durumu bildirmesi üzerine Resûlullah (s.a.v.) ona itidal dersi verdi: “Senin üzerinde bedeninin hakkı, gözünün hakkı, eşinin hakkı ve misafirinin hakkı vardır” buyurarak Kur’an’ı en erken üç günde (veya ayda bir) hatmetmesini ve en faziletli oruç olan Hz. Dâvûd orucunu (bir gün tutup bir gün tutmama) tavsiye etti.',
      historicalRole:
        'Mekke’nin fethi, Huneyn ve Tebük gazvelerinde yer aldı; Hulefâ-yi Râşidîn döneminde Şam ve Mısır fetihlerine katıldı, Yermük Savaşı’nda babasının sancağını taşıdı. Yermük’te ele geçirilen eski kitapları inceleyerek Ehl-i kitap tarihi hakkında da geniş bilgi edindi.\n\nSıffîn Savaşı’na babasının ısrarı üzerine istemeyerek katıldı ancak eline silah alıp tek bir Müslümana dahi ok veya kılıç sallamadı; Ammâr b. Yâsir şehit edilince Resûlullah’ın (s.a.v.) “Ammâr’ı azgın bir topluluk öldürecek” hadisini yüksek sesle hatırlattı. Hayatının sonuna dek Sıffîn’de bulunmuş olmaktan derin pişmanlık duydu. Babasının vefatının ardından kısa süre Mısır valiliği yaptı, sonrasında siyasetten çekilerek Mısır ve Şam’da ilim neşriyle meşgul oldu.',
      scholarlyLegacy:
        'Hz. Abdullah b. Amr’ın İslam ilim tarihindeki en büyük hizmeti, hadis-i şerifleri bizzat Resûlullah’ın (s.a.v.) huzurunda düzenli biçimde yazıya geçirmesidir. Kureyş’ten bazılarının “Resûlullah da insandır, öfke ve rıza hâlinde konuşur; her söylediğini yazma” demesi üzerine durumu Peygamber Efendimiz’e (s.a.v.) sordu; Efendimiz mübarek ağzını işaret ederek “Yaz! Ondan haktan başka bir şey çıkmaz” buyurdu. Böylece yaklaşık bin hadis içeren meşhur **es-Sahîfetü’s-Sâdıka**’yı kaleme aldı. Ebû Hüreyre bile “Abdullah b. Amr hariç benden çok hadis bilen yoktur; çünkü o yazıyor, ben yazmıyordum” diyerek onun öncülüğünü ikrar etmiştir.\n\nKendisinden **700 hadis** rivayet edilmiştir (7’si müttefekun aleyh, 8’i yalnız Buhârî’de, 20’si yalnız Müslim’de). Mısır’da ikamet ettiği için Medine merkezli rivayetlere kıyasla daha az sayıda hadisi dolaşıma girmiş olmakla birlikte, Sahîfe-i Sâdıka torunu Amr b. Şuayb tarikiyle Ahmed b. Hanbel’in *Müsned*’ine ve sünen kitaplarına intikal ederek hadis tarihinin en erken yazılı belgesi oldu.',
      characterAndLegacy:
        'Derin bir takva, zühd ve gözyaşı insanıydı; Kur’an okurken huşudan ağlamaktan gözleri zayıflamıştı. İbadetteki azmi ömrünün sonuna kadar eksilmedi, ihtiyarlayınca Resûlullah’ın (s.a.v.) kendisine verdiği ruhsatı kabul etmediği için hafifçe hayıflanır ama Peygamber’e verdiği sözü bozmamak adına ibadet düzenini sürdürürdü.\n\nAhlâkî inceliği, fitneden kaçınması ve yazılı hadis geleneğinin temelini atmasıyla İslam medeniyetinde müstesna bir yer edindi. Hicrî 65 yılında yetmiş iki yaşlarında Mısır’da (bazı rivayetlere göre Tâif veya Şam’da) vefat etti.'
    },
    milestones: [
      { period: 'H. 7 / M. 628', title: 'İslam’ı Kabulü ve Medine Hicreti', detail: 'Babasından önce Müslüman olup Medine’ye geldi; Resûlullah (s.a.v.) adını Abdullah koydu.' },
      { period: 'H. 7–11', title: 'es-Sahîfetü’s-Sâdıka’nın Yazımı', detail: 'Peygamber Efendimiz’in (s.a.v.) özel izniyle hadisleri doğrudan yazıya geçirerek ilk büyük hadis mecmuasını oluşturdu.' },
      { period: 'H. 15 / M. 636', title: 'Yermük Savaşı ve Şam-Mısır Fetihleri', detail: 'Yermük’te sancaktarlık yaptı, ardından Mısır’ın fethinde ve iskânında görev aldı.' },
      { period: 'H. 37 / M. 657', title: 'Sıffîn’de Kılıç Çekmemesi', detail: 'Müslüman kanına el sürmeyerek fitneye karşı sahabe duyarlılığını korudu.' },
      { period: 'H. 65 / M. 684', title: 'Vefatı', detail: 'Mısır ilim okulunun kurucu sahâbîlerinden biri olarak yetmiş iki yaşında vefat etti.' }
    ],
    hadithSearchTerms: ['Abdullah b. Amr', 'Abdullah bin Amr', 'عبد الله بن عمرو بن العاص'],
    relatedIds: ['amr-bin-as', 'ebu-hureyre', 'abdullah-bin-omer', 'abdullah-bin-abbas', 'ammar-bin-yasir'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'abdullah-b-amr-b-as'
  },
  {
    id: 'huzeyfe-bin-yeman',
    name: 'Hz. Huzeyfe b. Yemân',
    nameAr: 'حذيفة بن اليمان',
    epithet: 'Sâhibü’s-Sırr · Resûlullah’ın Sırdaşı ve Fiten Hadislerinin Büyük Râvisi',
    category: 'ilim',
    tags: ['Sırdaş', 'Fiten Hadisleri', 'Mushaf İstinsahı', 'Nihâvend', 'Medâin Valisi', 'Hendek'],
    lifespan: 'M. 590 – H. 36 / M. 656 (Medâin)',
    conversion: 'Hicret öncesi (babası Huseyl ile birlikte Mekke’de Müslüman oldu)',
    tribe: 'Abs kabilesi (Ensar’ın Benî Abdüleşhel kolunun müttefiki)',
    oneLiner: 'Resûlullah’ın (s.a.v.) münafıkların isimlerini ve gelecek fitneleri kendisine emanet ettiği büyük sırdaş; Nihâvend fatihlerinden ve Hz. Osman’ı Mushafları çoğaltmaya yönlendiren basiret sahibi sahâbî.',
    quote: {
      text: 'İnsanlar Resûlullah’a (s.a.v.) hep hayırdan sorarlardı; ben ise bana gelip çatmasından korktuğum için hep şerden (fitnelerden) sorardım.',
      context: 'Fiten ve âhir zaman hadislerini neden bu kadar titizlikle öğrendiğini açıklayan meşhur sözü'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Huzeyfe b. Huseyl (Hisl) olan ve babasının lakabıyla “İbnü’l-Yemân” diye tanınan Hz. Huzeyfe, Gatafân’ın Abs kabilesindendi. Babası kan davası sebebiyle Medine’ye gelip Evs’in Benî Abdüleşhel koluyla anlaşma yaptığı için Huzeyfe de Ensar arasında doğup büyüdü. Hicretten önce babasıyla birlikte Mekke’ye gidip Müslüman oldu.\n\nBedir Savaşı’na katılmak üzere Medine’ye doğru yola çıktıklarında Kureyş müşrikleri onları yakalayıp Müslümanlarla birlikte savaşmamaları şartıyla serbest bıraktı; Resûlullah (s.a.v.) “Verdiğiniz sözde durun, onlara karşı Allah’tan yardım dileriz” buyurarak ahde vefa ilkesini öğretti ve Bedir’e katılmalarına izin vermedi. Uhud’da ise ön safta savaştı; bu savaşta babası Huseyl yanlışlıkla Müslümanlar tarafından şehit edilince Huzeyfe “Allah sizi bağışlasın!” diyerek babasının diyetini de Müslümanlara sadaka olarak bağışladı.',
      historicalRole:
        'Hendek Savaşı’nın en soğuk ve karanlık gecesinde düşman ordusunun durumunu öğrenmek üzere Resûlullah (s.a.v.) tarafından Kureyş karargâhına keşif görevine gönderildi; büyük bir soğukkanlılık ve cesaretle Ebû Süfyân’ın meclisine kadar sızıp ordunun dağılmak üzere olduğu bilgisini getirdi. Tebük dönüşünde Resûlullah’a (s.a.v.) suikast girişiminde bulunan münafıkların kimlikleri yalnızca ona bildirildi; bu yüzden “Sâhibü sırri Resûlillâh” (Peygamber’in sırdaşı) unvanıyla anıldı.\n\nHz. Ömer döneminde Irak ve İran fetihlerinde kilit rol oynadı; Kûfe şehrinin kuruluş yerini Selmân-ı Fârisî ile birlikte belirledi. Hicrî 21’de gerçekleşen büyük Nihâvend Savaşı’nda Nu‘mân b. Mukarrin şehit düşünce sancağı devralıp Sâsânî ordusunu kesin yenilgiye uğrattı, ardından Hemedân, Rey ve Dînever’i fethetti. Hz. Ömer tarafından Medâin valiliğine atandı ve bu görevini Hz. Osman döneminde de sürdürdü.',
      scholarlyLegacy:
        'Hz. Huzeyfe’nin İslam medeniyetine en hayati katkısı, **Kur’an-ı Kerîm’in çoğaltılması (istinsah)** sürecini tetiklemesidir. Ermenistan ve Azerbaycan seferinde Şamlı ve Iraklı askerlerin kıraat farkları yüzünden birbirlerini tekfir edecek noktaya geldiklerini görünce derhâl Medine’ye koşup Hz. Osman’a “Ey Emîrü’l-Mü’minîn! Yahudi ve Hıristiyanların kitaplarında ihtilafa düştükleri gibi bu ümmet de Kitâb’ında ihtilafa düşmeden yetiş!” dedi. Bu tarihî uyarı, standart Mushafların hazırlanmasına vesile oldu.\n\nFiten, melâhim, kıyamet alâmetleri ve kalplerin nifaktan korunması konusunda sahabenin en derin bilgi sahibi ismiydi; kendisinden **225 hadis** rivayet edilmiştir (12’si müttefekun aleyh, 8’i yalnız Buhârî’de, 17’si yalnız Müslim’de). Hz. Ömer dahi kendi nefsinde nifak emaresi olup olmadığını ondan sorar, Huzeyfe’nin katılmadığı cenaze namazlarına katılmakta tereddüt ederdi.',
      characterAndLegacy:
        'Sır tutma ahlâkı, siyasi basireti ve derin zühdüyle sahabe arasında müstesna bir yere sahipti. Medâin valisi iken şehre eski bir eşeğin üzerinde, elinde kuru ekmek ve tuzla girmesi, bölge halkını derinden etkilemişti. Devlet malına karşı son derece titiz davranır, idarecileri dünya malının fitnesine karşı sık sık uyarırdı.\n\nHz. Osman’ın şehadetinden kırk gün kadar sonra Hicrî 36 yılında Medâin’de vefat etti. Son nefesinde kefeninin sade olmasını vasiyet ederek “Eğer Allah katında hayırlı isem bana daha güzeli verilir; değilsem bu da soyulup alınır” dedi. Kabri bugün Bağdat yakınlarındaki Medâin’de (Selmân-ı Pâk) ziyaret edilmektedir.'
    },
    milestones: [
      { period: 'H. 3 / M. 625', title: 'Uhud’da Büyük Af ve Metanet', detail: 'Yanlışlıkla şehit edilen babasının diyetini Müslümanlara bağışlayarak eşsiz bir kardeşlik örneği sergiledi.' },
      { period: 'H. 5 / M. 627', title: 'Hendek Gecesi Keşif Görevi', detail: 'Resûlullah’ın (s.a.v.) emriyle düşman karargâhına sızıp Kureyş’in çekilme kararını öğrendi.' },
      { period: 'H. 9 / M. 630', title: 'Resûlullah’ın Sırdaşı Olması', detail: 'Tebük dönüşü münafıkların listesi ve fiten bilgisi kendisine emanet edildi.' },
      { period: 'H. 21 / M. 642', title: 'Nihâvend Zaferi ve Medâin Valiliği', detail: 'Fethu’l-Fütûh sayılan Nihâvend’de komutanlığı devralıp zaferi kazandı; Medâin valisi oldu.' },
      { period: 'H. 25–36', title: 'Mushaf İstinsahı Uyarısı ve Vefatı', detail: 'Hz. Osman’ı kıraat birliği için uyardı; Hicrî 36’da Medâin’de vefat etti.' }
    ],
    hadithSearchTerms: ['Huzeyfe b. Yemân', 'Huzeyfe', 'حذيفة بن اليمان'],
    relatedIds: ['osman', 'omer', 'selman-i-farisi', 'zeyd-bin-sabit', 'ali'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'huzeyfe-b-yeman'
  },
  {
    id: 'ebud-derda',
    name: 'Hz. Ebü’d-Derdâ',
    nameAr: 'أبو الدرداء',
    epithet: 'Hakîmü’l-Ümme · Şam’ın Kur’an Muallimi ve İlk Kadısı',
    category: 'ilim',
    tags: ['Hikmet & Zühd', 'Kur’an Hıfzı', 'Şam Kadısı', 'Fıkıh', 'Ensar', 'Kıraat'],
    lifespan: 'M. 580 – H. 32 / M. 652 (Şam)',
    conversion: 'H. 2 (Bedir Savaşı’ndan hemen sonra Medine’de)',
    tribe: 'Ensar — Hazrec, Benî Hâris (Uveymir b. Mâlik el-Ensârî)',
    oneLiner: '“Ümmetin hakîmi” unvanıyla anılan, Kur’an-ı Kerîm’i Resûlullah (s.a.v.) hayattayken tamamen ezberleyen, Şam’ın ilk kadısı ve Emeviyye Camii’ndeki dev kıraat halkalarının kurucu üstadı.',
    quote: {
      text: 'Bir saat tefekkür etmek, bütün gece nafile ibadetle kalkmaktan daha hayırlıdır. İlim ancak öğrenmekle, hilim ise yumuşaklık göstermeye çalışmakla elde edilir.',
      context: 'Hikmet ve tefekkür anlayışını özetleyen meşhur sözlerinden'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Uveymir b. Mâlik (veya Âmir) olan Hz. Ebü’d-Derdâ, Medine’nin ticaretle meşgul itibarlı Ensar şahsiyetlerindendi. Kabilesi içinde İslam’a girişi biraz gecikmiş, Bedir Savaşı’na kadar evindeki putuna bağlı kalmıştı. Yakın dostu Abdullah b. Revâha ile Muhammed b. Mesleme bir gün evine girip putunu kırınca, Ebü’d-Derdâ derin bir tefekküre daldı ve “Eğer bunda bir hayır olsaydı kendini korurdu!” diyerek hemen Resûlullah’ın (s.a.v.) huzuruna gidip Müslüman oldu.\n\nİman ettikten sonra bir süre ticaretle ibadeti birlikte yürütmeye çalıştı, ancak kalbinin tam huzur bulmadığını görünce ticareti bırakıp kendini tamamen ilme, Kur’an’a ve zühde adadı. Resûlullah (s.a.v.) onu Selmân-ı Fârisî ile kardeş ilân etti; Selmân’ın onu ziyaret ederek aşırı ibadet yüzünden eşini ihmal etmemesi yönündeki “Rabbinin senin üzerinde hakkı var, nefsinin hakkı var, ailenin hakkı var; her hak sahibine hakkını ver” uyarısı bizzat Peygamber Efendimiz (s.a.v.) tarafından “Selmân doğru söyledi” sözüyle tasdik edildi.',
      historicalRole:
        'Uhud Savaşı’nda büyük bir kahramanlık gösterdi; dağılan saflar arasında Resûlullah’ı (s.a.v.) koruyan seçkin mücahitler arasında yer alınca Efendimiz (s.a.v.) onun için “Uveymir ne güzel süvaridir!” buyurdu. Ardından Hendek ve sonraki bütün gazvelere katıldı.\n\nHz. Ömer hilafetinde Şam valisi Yezîd b. Ebî Süfyân’ın bölge halkına Kur’an ve fıkıh öğretecek âlim istemesi üzerine Muâz b. Cebel ve Ubâde b. Sâmit ile birlikte Şam’a gönderildi. Önce Humus’ta, ardından Dımaşk’ta (Şam) yerleşti ve Hz. Ömer tarafından Şam’ın ilk kadısı tayin edildi. Şam halkının refah ve lükse kapılmasından endişe ederek sürekli zühd, adalet ve ahiret bilinci telkin etti.',
      scholarlyLegacy:
        'Hz. Ebü’d-Derdâ, Resûlullah (s.a.v.) hayattayken Kur’an-ı Kerîm’i baştan sona ezberleyip cem‘ eden birkaç seçkin sahâbîden biridir. Şam’da kurduğu Kur’an tedris halkası İslam eğitim tarihinin en muazzam kurumlarından biri oldu: Sabah namazından sonra Dımaşk Camii’nde **1.600’ü aşkın talebe** onar kişilik gruplara ayrılır, her grubun başına bir kâri tayin edilir, Ebü’d-Derdâ ise hepsini tek tek kontrol ederek kıraatlerini düzeltirdi. Şam kıraat imamı İbn Âmir, bu köklü okulun yetiştirdiği en büyük isimdir.\n\nSahabe arasında derin hikmetli sözleri sebebiyle **“Hakîmü’l-Ümme”** lakabıyla anıldı. Kendisinden **179 hadis** rivayet edilmiştir. Eşi Ümmü’d-Derdâ (Hüceyme) de Şam’ın en büyük kadın fakih ve muhaddislerinden biri olarak onun ilim mirasını yarım asır daha yaşattı.',
      characterAndLegacy:
        'Şefkatli, merhametli ve derin tefekkür sahibi bir gönül insanıydı. Günah işleyen birini gördüğünde ona sövüp hakaret edenlere engel olur, “Kuyuya düşmüş bir kardeşinizi görseniz çıkarır mıydınız? Öyleyse kardeşinize sövmeyin, sizi ondan koruyan Allah’a hamdedin!” diyerek nebevî davet ahlâkını öğretirdi. Her gece yetmiş kadar din kardeşine ismiyle dua ettiği nakledilir.\n\nYargı görevinde son derece hassastı; iki kişi arasında hüküm verip ayrıldıklarında hâlâ “Gelip davayı bir daha anlatın” diyecek kadar adalette titizdi. Hicrî 32 yılında (Hz. Osman’ın hilafetinin son yıllarında) Şam’da vefat etti ve Bâbüssagîr Kabristanı’na defnedildi.'
    },
    milestones: [
      { period: 'H. 2 / M. 624', title: 'İslam’ı Kabulü ve Târik-i Dünya Zühdü', detail: 'Abdullah b. Revâha’nın vesilesiyle hidayete erdi; ticareti bırakıp kendini ilim ve ibadete adadı.' },
      { period: 'H. 3 / M. 625', title: 'Uhud Kahramanlığı', detail: 'Uhud’da gösterdiği sebat üzerine Resûlullah’ın (s.a.v.) “Ne güzel süvari!” övgüsünü aldı.' },
      { period: 'H. 17 / M. 638', title: 'Şam’a İlim Heyetiyle Gönderilmesi', detail: 'Hz. Ömer tarafından Şam’a muallim ve ilk kadı olarak görevlendirildi.' },
      { period: 'H. 18–32', title: 'Dımaşk Büyük Kur’an Okulu', detail: '1.600’den fazla talebenin katıldığı sistemli kıraat ve fıkıh halkalarını yönetti.' },
      { period: 'H. 32 / M. 652', title: 'Şam’da Vefatı', detail: 'Şam kıraat ve hikmet geleneğinin kurucusu olarak Bâbüssagîr’e defnedildi.' }
    ],
    hadithSearchTerms: ['Ebü’d-Derdâ', 'Ebud-Derda', 'أبو الدرداء'],
    relatedIds: ['selman-i-farisi', 'abdullah-bin-revaha', 'muaz-bin-cebel', 'omer', 'ubey-bin-kab'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ebud-derda'
  },
  {
    id: 'imran-bin-husayn',
    name: 'Hz. İmrân b. Husayn',
    nameAr: 'عمران بن حصين',
    epithet: 'Basra’nın Fakih ve Zâhid Kadısı · Meleklerin Selamına Mazhar Sahâbî',
    category: 'ilim',
    tags: ['Basra Fıkhı', 'Kadılık', 'Zühd & Sabır', 'Fitneden Uzak', 'Hadis', 'Huzâa'],
    lifespan: 'M. 600 – H. 52 / M. 672 (Basra)',
    conversion: 'H. 7 (Hayber yılı, Ebû Hüreyre ile birlikte)',
    tribe: 'Huzâa kabilesi (İmrân b. Husayn b. Ubeyd el-Huzâî)',
    oneLiner: 'Hz. Ömer’in Basra halkına fıkıh öğretmek üzere gönderdiği büyük âlim ve kadı; otuz yıllık ağır hastalığına rağmen sabrı, takvası ve fitne zamanlarında tarafsız duruşuyla tanınan sahâbî.',
    quote: {
      text: 'Hayâ ancak ve ancak hayır getirir; hayânın tamamı hayırdır.',
      context: 'Talebelerine sık sık tekrar ettiği ve İslam ahlâkının özünü yansıtan meşhur hadis rivayeti'
    },
    sections: {
      lifeAndIslam:
        'Huzâa kabilesinin ileri gelenlerinden olan Hz. İmrân b. Husayn, Hicrî 7 yılında Hayber’in fethi esnasında Ebû Hüreyre ile birlikte Müslüman oldu. Babası Husayn b. Ubeyd de onun ardından Resûlullah’ın (s.a.v.) huzuruna gelip “Yerde ve gökte kaç ilâha tapıyorsun?” sorusu üzerine tevhidi kavrayarak iman etti. Resûlullah’a (s.a.v.) biat ettikten sonra “O gün sağ elimle Resûlullah’a biat ettim; o günden beri bu elimle hiçbir çirkin şeye dokunmadım” diyerek biatının manevi temizliğini ömür boyu korudu.\n\nMekke’nin fethi sırasında kabilesi Huzâa’nın sancağını taşıdı ve sonraki gazvelerde Resûlullah’ın (s.a.v.) yanında bulundu. Sakin tabiatı, keskin fıkhî kavrayışı ve derin takvasıyla kısa sürede sahabenin seçkin ilim halkasına dâhil oldu.',
      historicalRole:
        'Hz. Ömer halife olduğunda yeni kurulan Basra şehrinin halkına İslam fıkhını ve sünneti öğretmek üzere Hz. İmrân b. Husayn’ı özel olarak görevlendirdi. Basra’da uzun yıllar hem başmüftü hem de kadı olarak hizmet verdi; Hasan-ı Basrî’nin ifadesiyle “Basra’ya gelen sahâbîlerin en faziletlisi” kabul edildi.\n\nHz. Osman’ın şehadetinden sonra patlak veren Cemel ve Sıffîn çatışmalarında kesin bir tarafsızlık benimsedi; Müslümanların birbirine kılıç çekmesinin fitne olduğunu ilan ederek Basra halkını bu çatışmalardan uzak durmaya çağırdı. “Bir dağ başında keçi güdüp ölünceye kadar kimseye kılıç çekmemek, bu fitneye karışmaktan benim için daha hayırlıdır” diyerek sahabe içindeki itidal çizgisini temsil etti.',
      scholarlyLegacy:
        'Basra fıkıh ve hadis mektebinin kurucu simalarından biri olan Hz. İmrân b. Husayn’dan **180 hadis** rivayet edilmiştir; bunların 9’u Buhârî ve Müslim’de müşterek, 4’ü yalnız Buhârî’de, 9’u yalnız Müslim’dedir. Özellikle hastanın namazı, teyemmüm, şefaat, hayâ, kader ve ibadet ruhsatlarına dair rivayetleri fıkıh kitaplarının temel delilleri arasındadır.\n\nHasan-ı Basrî, Muhammed b. Sîrîn, Mutarrif b. Abdullah, Ebû Recâ el-Utâridî ve Zührî’nin hocaları gibi Basra’nın en büyük tâbiîn âlimleri ondan ders aldı. Kur’an’ın sünnetle açıklanması gerektiğine dair keskin vurgusu meşhurdur; bir kimsenin “Bize sadece Kur’an’dan bahset” demesi üzerine “Öğle namazının dört rekât olduğunu veya zekât oranlarını Kur’an’da tek başına bulabilir misin? İşte bunları sünnet beyan eder” diyerek hadisin teşrîî değerini veciz biçimde ortaya koymuştur.',
      characterAndLegacy:
        'Ömrünün son otuz yılını istiskâ (karında su toplanması) denilen son derece ağır bir hastalıkla sırtüstü yatarak geçirdi; buna rağmen dilinden hamd, şükür ve tebessüm hiç eksik olmadı. Kendisine acıyan ziyaretçilere “Bana acımayın; Allah’ın sevdiği şey benim de sevdiğim şeydir” diye karşılık verirdi. Kaynaklarda sabrı ve zühdü sebebiyle meleklerin kendisine selam verdiği, dağlama tedavisi yaptırdığında bu selamın kesildiği, tedaviyi bırakınca yeniden duyduğu meşhur bir menkıbe olarak nakledilir.\n\nSon derece vakur, mütevazı ve ahiret endişesi taşıyan bir mümin olarak Hicrî 52 yılında Basra’da vefat etti; vasiyeti gereği cenazesinin ardından ağıt yakılmaması ve kabrinin sade yapılması sağlandı.'
    },
    milestones: [
      { period: 'H. 7 / M. 628', title: 'İslam’ı Kabulü ve Biat Sadakati', detail: 'Hayber yılında Müslüman oldu ve Resûlullah’a (s.a.v.) biat ettiği sağ elini ömür boyu temiz tuttu.' },
      { period: 'H. 8 / M. 630', title: 'Mekke Fethinde Huzâa Sancaktarlığı', detail: 'Mekke’nin fethinde kabilesinin sancağını taşıyarak ön safta yer aldı.' },
      { period: 'H. 17–30', title: 'Basra Muallimliği ve Kadılığı', detail: 'Hz. Ömer tarafından Basra’ya fıkıh hocası ve kadı olarak gönderildi; Basra ilim okulunun temellerini attı.' },
      { period: 'H. 36–37', title: 'Fitne Döneminde İtidal Duruşu', detail: 'Cemel ve Sıffîn olaylarında Müslüman kanı dökülmesine karşı çıkarak tarafsız kaldı.' },
      { period: 'H. 52 / M. 672', title: 'Basra’da Vefatı', detail: 'Otuz yıllık ağır hastalığına eşsiz bir sabırla göğüs gerdikten sonra Basra’da vefat etti.' }
    ],
    hadithSearchTerms: ['İmrân b. Husayn', 'Imran bin Husayn', 'عمران بن حصين'],
    relatedIds: ['ebu-musa-el-esari', 'ebu-hureyre', 'omer', 'enes-bin-malik', 'semure-bin-cundeb'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'imran-b-husayn'
  },
  {
    id: 'bera-bin-azib',
    name: 'Hz. Berâ b. Âzib',
    nameAr: 'البراء بن عازب',
    epithet: 'Kûfe’nin Büyük Muhaddisi · Hendek’ten Rey Fethine Kahraman Ensar Sahâbîsi',
    category: 'ilim',
    tags: ['Hadis', 'Kûfe Ekolü', 'Ensar', 'Rey Fatihi', 'Kıble Tahvili', 'Kabir Suali'],
    lifespan: 'M. 610 – H. 71 / M. 690 (Kûfe)',
    conversion: 'Çocuk yaşta (Medine’de babası Âzib ile birlikte Müslüman oldu)',
    tribe: 'Ensar — Evs, Benî Hârise (Ebû Umâre el-Berâ b. Âzib)',
    oneLiner: 'Çocuk yaşta İslam’la şereflenip on beş gazvede Resûlullah’ın (s.a.v.) yanında savaşan, Rey ve Kazvin fetihlerini gerçekleştiren ve Kûfe hadis geleneğine 305 sahih rivayet kazandıran büyük Ensar sahâbîsi.',
    quote: {
      text: 'Resûlullah (s.a.v.) bize yedi şeyi emretti: Hastayı ziyaret etmek, cenazeyi uğurlamak, aksırana hayır dua etmek, zayıfa yardım etmek, mazluma destek olmak, selamı yaymak ve yemin edeni tasdik etmek.',
      context: 'Toplumsal ahlâkı özetleyen ve Buhârî ile Müslim’de yer alan meşhur hadis rivayeti'
    },
    sections: {
      lifeAndIslam:
        'Hicretten yaklaşık on iki yıl önce Medine’de doğan Hz. Berâ b. Âzib, Evs kabilesinin Benî Hârise kolundandı. Babası Âzib de sahâbî idi ve aile erken dönemde İslam’ı kabul etmişti. Resûlullah (s.a.v.) Medine’ye hicret ettiğinde henüz on iki yaşlarında olan Berâ, o gün Medine halkının yaşadığı tarifsiz sevinci “Medine halkının Resûlullah’ın gelişine sevindiği kadar hiçbir şeye sevindiğini görmedim” sözüyle tarihe kaydetti.\n\nBedir Savaşı’na katılmak istedi ancak yaşı küçük bulunduğu için İbn Ömer ile birlikte geri çevrildi. İlk olarak Uhud (veya bir diğer rivayete göre Hendek) gazvesinde orduya kabul edildi; o günden itibaren Resûlullah (s.a.v.) ile birlikte on beş gazvede bizzat savaştı. Kıblenin Kudüs’ten Kâbe’ye çevrilmesine bizzat şahit oldu ve on altı-on yedi ay boyunca Kudüs’e yönelerek namaz kıldıklarını anlattı.',
      historicalRole:
        'Hudeybiye’de Rıdvan Biatı’nda bulundu; Huneyn Savaşı’nda saflar dağılırken Resûlullah’ın (s.a.v.) etrafında sebat eden az sayıdaki kahramandan biri oldu. Hicrî 10 yılında Hâlid b. Velîd ve ardından Hz. Ali ile birlikte Yemen tebliğ seferine katıldı.\n\nHulefâ-yi Râşidîn döneminde Irak ve İran fetihlerinde büyük askerî başarılar gösterdi. Hz. Ömer ve Hz. Osman dönemlerinde İran cephesinde komutanlık yaparak Hicrî 24 yılında stratejik öneme sahip **Rey** şehrini (bugünkü Tahran yakınları) ve **Kazvin**’i fethetti; ayrıca Tüster ve Zencân fetihlerinde önemli görevler üstlendi. Sonrasında Kûfe’ye yerleşti; Cemel, Sıffîn ve Nehrevan’da Hz. Ali’nin yanında yer aldı.',
      scholarlyLegacy:
        'Kûfe’ye yerleşmesiyle birlikte şehrin en itibarlı hadis ve fıkıh otoritelerinden biri hâline geldi. Kendisinden **305 hadis** rivayet edilmiştir; bunların 22’si Buhârî ve Müslim’de müşterek, 15’i yalnız Buhârî’de, 6’sı yalnız Müslim’dedir. Namazın rükünlerindeki ta‘dîl-i erkân, uyku öncesi dualar, kabir suali ve mümin ile kâfirin ruhunun kabzedilmesi hakkındaki meşhur uzun hadis doğrudan onun rivayetidir.\n\nKûfe’nin büyük tâbiîn âlimlerinden Ebû İshâk es-Sebîî, Şa‘bî, Adî b. Sâbit ve Abdurrahman b. Ebî Leylâ onun en önde gelen talebeleri oldu. Ayrıca Kur’an’ın bazı âyetlerinin nüzûl sebeplerini ve kıble değişikliğinin tarihî arka planını canlı şahitliğiyle tefsir literatürüne aktardı.',
      characterAndLegacy:
        'Hem savaş meydanında yiğit bir komutan hem de mescidde mütevazı bir hadis üstadıydı. Resûlullah’ın (s.a.v.) şemâilini en canlı tarif eden sahâbîlerden biri olup “Resûlullah orta boylu, geniş omuzlu idi; kırmızı çizgili elbisesi içinde ondan daha güzel hiçbir şey görmedim” sözü şemâil kitaplarının baş tacıdır.\n\nÖmrünün sonlarına doğru gözlerini kaybetmesine rağmen ilim öğretmeyi ve ibadeti bırakmadı. Mus‘ab b. Zübeyr’in Irak valiliği sırasında Hicrî 71 (veya 72) yılında seksen yaşını aşmışken Kûfe’de vefat etti.'
    },
    milestones: [
      { period: 'H. 1 / M. 622', title: 'Hicrete ve Kıble Tahviline Şahitlik', detail: 'Genç yaşta Resûlullah’ı (s.a.v.) Medine’de karşıladı ve kıblenin Kâbe’ye dönüşüne şahit oldu.' },
      { period: 'H. 5–9', title: 'On Beş Gazve ve Huneyn Sebatı', detail: 'Hendek, Hudeybiye, Hayber, Mekke Fethi ve Huneyn dâhil on beş gazvede ön safta savaştı.' },
      { period: 'H. 10 / M. 631', title: 'Yemen Tebliğ Seferi', detail: 'Hz. Ali ile birlikte Yemen’e giderek İslam davetinin yayılmasına katkı sundu.' },
      { period: 'H. 24 / M. 645', title: 'Rey ve Kazvin’in Fethi', detail: 'İran cephesinde komutanlık yaparak Rey ve Kazvin şehirlerini fethetti.' },
      { period: 'H. 71 / M. 690', title: 'Kûfe’de Vefatı', detail: 'Kûfe hadis okuluna 305 hadis bırakarak seksen yaşlarında vefat etti.' }
    ],
    hadithSearchTerms: ['Berâ b. Âzib', 'Bera bin Azib', 'البراء بن عازب'],
    relatedIds: ['abdullah-bin-omer', 'ali', 'zeyd-bin-sabit', 'cabir-bin-abdullah', 'ebu-musa-el-esari'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'bera-b-azib'
  },
  {
    id: 'sehl-bin-sad',
    name: 'Hz. Sehl b. Sa‘d es-Sâidî',
    nameAr: 'سهل بن سعد الساعدي',
    epithet: 'Medine’de Vefat Eden Son Sahâbî · Uzun Ömürlü İlim Şahidi',
    category: 'ilim',
    tags: ['Son Sahâbî (Medine)', 'Hadis', 'Ensar', 'Mescid-i Nebevî', 'Fıkıh', 'Zühd'],
    lifespan: 'M. 617 – H. 91 / M. 710 (Medine)',
    conversion: 'Çocuk yaşta (Medine’de Müslüman Ensar ailesinde doğdu)',
    tribe: 'Ensar — Hazrec, Benî Sâide (Ebü’l-Abbâs Sehl b. Sa‘d b. Mâlik)',
    oneLiner: 'Yüz yıla yaklaşan bereketli ömrüyle Medine’de vefat eden son sahâbî; Mescid-i Nebevî’nin ilk minberinden liân âyetine kadar pek çok hadiseyi bizzat görüp 188 hadisle gelecek nesillere aktaran büyük râvi.',
    quote: {
      text: 'Kim iki çenesi arasındaki (dili) ile iki bacağı arasındaki (iffeti) konusunda bana garanti verirse, ben de ona cenneti garanti ederim.',
      context: 'Sahîh-i Buhârî’de yer alan ve dil ile iffetin korunmasını öğütleyen meşhur hadis rivayeti'
    },
    sections: {
      lifeAndIslam:
        'Hicretten yaklaşık beş yıl önce Medine’de doğan Hz. Sehl b. Sa‘d, Hazrec’in Benî Sâide kolundandı. İlk adı “Hüzün” (sert, zorlu) iken Resûlullah (s.a.v.) güzel isim verme sünneti gereği onun adını “Sehl” (kolay, yumuşak) olarak değiştirdi. Babası Sa‘d b. Mâlik de sahâbî idi. Peygamber Efendimiz (s.a.v.) vefat ettiğinde Sehl henüz on beş yaşlarındaydı; buna rağmen güçlü hafızası ve sürekli Mescid-i Nebevî’de bulunması sayesinde pek çok nebevî hadiseye bizzat şahitlik etti.\n\nResûlullah’ın (s.a.v.) Benî Sâide gölgeliğinde (Sakîfe) oturup sahâbîlerle sohbet ettiği günlerde Sehl b. Sa‘d bizzat O’na su ikram etme şerefine nail oldu; o meşhur su kabını yıllar boyu teberrüken sakladı ve kendisinden sonraki nesillere gösterdi. Mescid-i Nebevî’deki üç basamaklı ilk minberin hangi ağaçtan ve kimin marangoz kölesi tarafından yapıldığını bile en ince ayrıntısıyla aktaran isim odur.',
      historicalRole:
        'Hulefâ-yi Râşidîn ve Emevîler dönemlerinin tamamını Medine’de geçirdi; siyasi çatışmalardan ve fitnelerden uzak durarak şehrin ilmî ve manevi hafızasını korudu. Emevî halifeleri ve Medine valileri dahi Mescid-i Nebevî’nin tarihî düzeni, sünnet uygulamaları ve fıkhî meseleler hakkında ona danışırlardı.\n\nHicrî 70’li yıllardan itibaren Medine’deki sahâbîlerin neredeyse tamamı vefat edince, Sehl b. Sa‘d İslam dünyasının dört bir yanından gelen ilim talebelerinin “Peygamber’i gözüyle görmüş son Medineli şahit” olarak ziyaret ettiği bir kutup hâline geldi. Ömrünün son yıllarında Medine’ye gelen İmam Zührî ve Ebû Hâzim gibi büyük tâbiîn âlimleri ondan âlî isnadlı hadisler dinlediler.',
      scholarlyLegacy:
        'Hz. Sehl b. Sa‘d’dan **188 hadis** rivayet edilmiştir; bunların 28’i Buhârî ve Müslim’de müşterek, 11’i yalnız Buhârî’de, 9’u yalnız Müslim’dedir. Özellikle **liân** (eşlerin yeminleşerek ayrılması) hükmünün uygulanışı, Hayber günü Hz. Ali’ye sancağın verilişi, yetime kol kanat germenin fazileti, oruçluların cennetteki **Reyyân** kapısı ve “Dünya Allah katında sivrisineğin kanadı kadar değere sahip olsaydı...” hadisi onun en meşhur rivayetlerindendir.\n\nOğlu Abbâs b. Sehl’in yanı sıra Ebû Hüreyre ve Saîd b. Müseyyeb gibi isimler bile ondan rivayette bulunmuş; İmam Mâlik *el-Muvatta*’sında, Buhârî ve Müslim ise *Sahîh*’lerinde onun rivayetlerine geniş yer vermiştir.',
      characterAndLegacy:
        'Adının manasına uygun şekilde son derece yumuşak huylu, mütevazı, sabırlı ve güler yüzlü bir şahsiyetti. Gençlerin ve ilim talebelerinin sorularını büyük bir nezaketle cevaplar, Resûlullah’ın (s.a.v.) sade yaşayışını —ekmeklerinin kepeksiz undan yapılmadığını, sade bir sofrada yaşadıklarını— anlatarak sonraki nesilleri dünya tutkusuna karşı uyarırdı.\n\nHicrî 91 (bazı rivayetlere göre 88) yılında doksan altı veya yüz yaşlarında Medine’de vefat etti. İttifakla **Medine’de vefat eden son sahâbî** olarak tarihe geçti ve Cennetü’l-Bakî‘a defnedildi.'
    },
    milestones: [
      { period: 'H. 1–11', title: 'Peygamber’in İsim Değiştirmesi ve Şahitlik', detail: 'Resûlullah (s.a.v.) adını Sehl koydu; Sakîfe’de Efendimiz’e su ikram etme şerefine erdi.' },
      { period: 'H. 8–9', title: 'Mescid-i Nebevî Minberi ve Liân Hadisesi', detail: 'İlk minberin yapılışına ve Kur’an’daki liân hükmünün uygulamasına bizzat şahit oldu.' },
      { period: 'H. 40–90', title: 'Medine’nin Canlı Sünnet Hafızası', detail: 'Yarım asır boyunca tâbiîn nesline ve İmam Zührî gibi âlimlere doğrudan hadis aktardı.' },
      { period: 'H. 91 / M. 710', title: 'Medine’de Vefat Eden Son Sahâbî', detail: 'Yüz yaşına yakın bir ömrün ardından Medine’nin son sahâbîsi olarak Cennetü’l-Bakî‘a defnedildi.' }
    ],
    hadithSearchTerms: ['Sehl b. Sa‘d', 'Sehl bin Sad', 'سهل بن سعد الساعدي'],
    relatedIds: ['cabir-bin-abdullah', 'ebu-said-el-hudri', 'enes-bin-malik', 'abdullah-bin-omer', 'ali'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'sehl-b-sad'
  },
  {
    id: 'semure-bin-cundeb',
    name: 'Hz. Semüre b. Cündeb',
    nameAr: 'سمرة بن جندب',
    epithet: 'Basra ve Kûfe’nin Hadis Hâfızı · Genç Yaşta Uhud Kahramanı',
    category: 'ilim',
    tags: ['Hadis', 'Basra', 'Kûfe', 'Fıkıh', 'Uhud', 'Yazılı Hadis'],
    lifespan: 'M. 611 – H. 59 / M. 679 (Basra)',
    conversion: 'Çocuk yaşta (annesiyle birlikte Medine’ye gelerek Müslüman oldu)',
    tribe: 'Fezâre kabilesi (Semüre b. Cündeb b. Hilâl el-Fezârî)',
    oneLiner: 'Uhud’da yaşı küçük bulununca güreşte akranını yenerek savaşa katılma izni alan, sonraki yıllarda Basra ve Kûfe’de ilim ve idare görevi yürütüp çocuklarına yazılı bir hadis mecmuası bırakan muhaddis sahâbî.',
    quote: {
      text: 'Allah’a en sevimli sözler dörttür: Sübhânallah, elhamdülillâh, lâ ilâhe illallah ve Allahüekber. Hangisinden başlarsan başla sana zarar vermez.',
      context: 'Müslim’de yer alan ve zikrin faziletini bildiren meşhur hadis rivayeti'
    },
    sections: {
      lifeAndIslam:
        'Gatafân’ın Fezâre koluna mensup olan Hz. Semüre b. Cündeb, babasının vefatının ardından annesinin Ensar’dan Mürî b. Sinân ile evlenmesi üzerine küçük yaşta Medine’ye geldi ve burada İslam’la şereflendi. Henüz on dört-on beş yaşlarında iken Uhud Savaşı’na katılmak için Resûlullah’a (s.a.v.) başvurdu; yaşı küçük bulunup geri çevrilince, kendisi gibi genç olan Râfi‘ b. Hadîc’in iyi ok attığı için kabul edildiğini görerek “Yâ Resûlallah! Ben Râfi‘i güreşte yenerim!” dedi. Peygamber Efendimiz (s.a.v.) ikisini güreştirdi ve Semüre galip gelince Uhud’a katılmasına izin verildi.\n\nBu hadiseden sonra Hendek, Hudeybiye, Hayber, Mekke Fethi, Huneyn ve Tebük dâhil bütün gazvelerde Resûlullah’ın (s.a.v.) yanında bulundu. Çocukluktan itibaren mescidde ve üvey babasının yanında Kur’an ve hadis tahsiline yoğunlaştı; güçlü hafızası sayesinde bilhassa uzun hadisleri eksiksiz ezberlemesiyle tanındı.',
      historicalRole:
        'Hulefâ-yi Râşidîn döneminde Irak cephesindeki fetihlere katıldı ve Basra’nın kuruluşunun ardından buraya yerleşti. Emevîler döneminde Irak valisi Ziyâd b. Ebîh, Kûfe ile Basra arasında altı aylık dönemlerle gidip gelirken kendisinin bulunmadığı şehirde Semüre b. Cündeb’i vekil (nâib) olarak bırakırdı.\n\nZiyâd’ın vefatından sonra bir süre daha Basra idaresini yürüten Semüre, Hâricî isyanlarına karşı sert tedbirler alması sebebiyle bazı tarihçiler tarafından tenkit edilmiş, ancak Muâviye tarafından görevden alındıktan sonra tamamen ilim ve ibadete yönelmiştir.',
      scholarlyLegacy:
        'Hz. Semüre b. Cündeb, Basra hadis okulunun önemli râvilerinden olup kendisinden **123 hadis** rivayet edilmiştir (1’i müttefekun aleyh, 3’ü yalnız Buhârî’de, 11’i yalnız Müslim’de). Sahîh-i Buhârî’de yer alan ve Resûlullah’ın (s.a.v.) sabah namazından sonra sahâbîlere gördüğü uzun rüyayı (ahiret azabı ve mükâfat sahnelerini) anlattığı meşhur **Rüya Hadisi** onun en bilinen rivayetidir.\n\nHadislerin muhafazasında yazılı kayda önem vererek çocuklarına hitaben geniş bir hadis risalesi (**nüsha**) kaleme almıştır. İbn Sîrîn bu risale için “Semüre’nin oğullarına bıraktığı mektupta pek çok ilim vardır” diyerek değerini vurgulamıştır. Hasan-ı Basrî, Muhammed b. Sîrîn, Ebû Kılâbe ve Şa‘bî gibi büyük tâbiîn imamları ondan hadis nakletmiştir; özellikle akîka, cenaze, alışveriş ve zikir hadisleri fıkıh kitaplarında sıkça delil gösterilir.',
      characterAndLegacy:
        'Güçlü hafızası, mescidlerdeki hitabeti ve hadislerin lafzını korumadaki dikkatiyle tanınırdı. Resûlullah’ın (s.a.v.) sünnetini özellikle Basra’nın yeni Müslüman olmuş halkına öğretmek için büyük gayret sarf etti; “Kim benden yalan olduğunu bile bile bir hadis rivayet ederse o da yalancılardan biridir” uyarısını ilk aktaran sahâbîlerden biri olarak hadis tenkidinin temelini güçlendirdi.\n\nÖmrünün son dönemlerini Basra’da geçirdi ve Hicrî 59 (veya 58) yılında yaklaşık altmış sekiz yaşlarında burada vefat etti.'
    },
    milestones: [
      { period: 'H. 3 / M. 625', title: 'Uhud’da Güreşle Alınan İzin', detail: 'Râfi‘ b. Hadîc’i güreşte yenerek on beş yaşında Uhud Savaşı’na katılma şerefini kazandı.' },
      { period: 'H. 5–9', title: 'Gazveler ve Nebevî Terbiye', detail: 'Hendek’ten Tebük’e kadar bütün gazvelerde yer aldı; rüya ve ahkâm hadislerini ezberledi.' },
      { period: 'H. 17–45', title: 'Basra’ya Yerleşmesi ve Hadis Tedrisi', detail: 'Basra ilim halkalarında Hasan-ı Basrî ve İbn Sîrîn gibi âlimlere hadis öğretti.' },
      { period: 'H. 45–54', title: 'Basra ve Kûfe Vali Vekilliği', detail: 'Irak eyaletinde idarî sorumluluklar üstlendi ve yazılı hadis risalesini kaleme aldı.' },
      { period: 'H. 59 / M. 679', title: 'Basra’da Vefatı', detail: 'Basra hadis geleneğine 123 hadislik önemli bir miras bırakarak vefat etti.' }
    ],
    hadithSearchTerms: ['Semüre b. Cündeb', 'Semure bin Cundeb', 'سمرة بن جندب'],
    relatedIds: ['imran-bin-husayn', 'ebu-musa-el-esari', 'enes-bin-malik', 'abdullah-bin-amr', 'muaviye-bin-ebi-sufyan'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'semure-b-cundeb'
  }
]
