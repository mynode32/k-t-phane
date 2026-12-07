import type { SahabeProfile } from './sahabeTypes'

const CLASSICAL_CORE = [
  'İbn Hacer, el-İsâbe',
  'İbnü’l-Esîr, Üsdü’l-Gâbe',
  'Zehebî, Siyeru A‘lâmi’n-Nübelâ',
  'İbn Sa‘d, et-Tabakâtü’l-Kübrâ'
]

export const SAHABE_PART_4: SahabeProfile[] = [
  // --- İLİM, KUR'AN & HADİS ÖNCÜLERİ (Devam: 3) ---
  {
    id: 'ebu-hureyre',
    name: 'Ebû Hureyre',
    nameAr: 'أبو هريرة',
    epithet: 'Râviyetü’l-İslâm (En Çok Hadis Rivayet Eden Sahabe · Suffe’nin İmamı)',
    category: 'ilim',
    tags: ['Müksirûn (5374 Hadis)', 'Suffe Ehli', 'Hafıza Mucizesi', '800+ Talebe', 'Şefkat'],
    lifespan: 'M. ~602 – H. 58 / M. 678 (Medine)',
    conversion: 'Hicretin 7. yılı (Hayber Fethi sırasında)',
    tribe: 'Devs Kabilesi (Yemen — Abdurrahman b. Sahr)',
    oneLiner: 'Resûlullah’ın (s.a.v.) yanında geçirdiği dört yılı tam zamanlı ilme ve Suffe’ye adayarak 5.374 hadisle sünnet hafızasının en büyük taşıyıcısı olan dev râvi.',
    quote: {
      text: 'İnsanlar “Ebû Hureyre çok hadis rivayet ediyor” diyorlar. Oysa muhacir kardeşlerim çarşılarda ticaretle, ensar kardeşlerim bahçelerde tarımla meşgulken ben sadece karın tokluğuna Resûlullah’ın (s.a.v.) yanından hiç ayrılmadım; onların bulunmadığı meclislerde bulundum, unuttuklarını ezberledim.',
      context: 'Kısa sürede neden en çok hadis ezberlediğini açıklayan Sahîh-i Buhârî rivayeti'
    },
    sections: {
      lifeAndIslam:
        'Aslen Yemen’in Devs kabilesinden olup İslam’dan önceki adı Abdüşems iken Resûlullah (s.a.v.) tarafından “Abdurrahman b. Sahr” diye isimlendirildi. Çocukluğunda koyun güderken kolunun yeninde küçük bir kediyi besleyip sevdiği için “kedicik babası” anlamına gelen şefkatli **Ebû Hureyre** künyesiyle meşhur oldu.\n\nKabilesinin reisi Tufeyl b. Amr’ın davetiyle Müslüman olup Hicretin 7. yılında Hayber Fethi esnasında Medine’ye ulaştı. Evlenip ticaretle uğraşmak yerine Mescid-i Nebevî’nin gölgeliğindeki **Suffe**’ye (İslam tarihinin ilk yatılı ilim yurduna) yerleşti; kimi zaman açlıktan karnına taş bağlayıp bayılacak derecede yokluk çektiği hâlde Peygamber’in sohbetinden bir an bile ayrılmadı.',
      historicalRole:
        'Resûlullah’ın (s.a.v.) sohbetinde geçirdiği dört yılı (H. 7–11) adeta canlı bir ses kayıt cihazı titizliğiyle değerlendirdi. Bir gün “Yâ Resûlallah, senden pek çok şey işitiyorum ama sonra unutuyorum” diye yakınınca Peygamber Efendimiz ridasını yere yaymasını istedi, mübarek elleriyle bir şey avuçlayıp içine koyar gibi yaptı ve “Bunu göğsüne bastır!” buyurdu; Ebû Hureyre “O günden sonra işittiğim hiçbir şeyi bir daha unutmadım!” demiştir.\n\nHz. Ömer döneminde bir süre Bahreyn valiliği, Emevîler döneminde ise kısa süre Medine vali vekilliği yaptı; ancak asıl ömrünü elli yıl boyunca Medine’de hadis ve fıkıh tedrisine adadı.',
      scholarlyLegacy:
        'Bakî b. Mahled’in Müsned’indeki sayıma göre **5.374 hadis** (mükerrerler çıkarıldığında yaklaşık 1.250–1.500 civarında müstakil metin) rivayet ederek İslam tarihinin en çok hadis aktaran sahabesi olmuştur; Sahîh-i Buhârî’de 446, Sahîh-i Müslim’de 326 hadisi yer alır.\n\nİmam Buhârî’nin tespitine göre kendisinden sahabe ve tabiînden **800’ü aşkın âlim** (İbn Abbâs, İbn Ömer, Enes b. Mâlik, Saîd b. Müseyyeb, Hemmâm b. Münebbih, Ebû Seleme vb.) hadis almıştır. Talebesi Hemmâm b. Münebbih’in doğrudan ondan yazıya geçirdiği 138 hadislik **es-Sahîfetü’s-Sahîha**, günümüze eksiksiz ulaşan en eski yazılı hadis belgesidir ve Ahmed b. Hanbel’in Müsned’indeki metinlerle harfiyen örtüşmektedir.',
      characterAndLegacy:
        'Annesine olan vefası dillere destandır: Müslüman olmadığı günlerde annesi İslam hakkında kırıcı bir söz söyleyince ağlayarak Resûlullah’a (s.a.v.) koştu ve annesinin hidayeti için dua istedi; eve döndüğünde annesinin kapıyı açıp kelime-i şehadet getirdiğini görünce sevinçten ağladı. O günden sonra evinden her çıkışında ve dönüşünde annesinin kapısında durup “Küçükken beni terbiye ettiğin gibi Allah sana merhamet etsin anneciğim!” diye dua etmeden geçmezdi. Evinde geceyi üçe bölerek kendisi, eşi ve hizmetçisi sırayla sabaha kadar gece namazı ve ilimle meşgul olurlardı.'
    },
    milestones: [
      { period: 'H. 7 / M. 628', title: 'Hayber’de Medine’ye Geliş ve Suffe', detail: 'Dünyevî işleri bırakıp dört yıl boyunca tam zamanlı hadis talebesi oldu.' },
      { period: 'H. 7–11', title: 'Peygamber’in Hafıza Duası', detail: 'Ridasını göğsüne bastırdığı günden sonra işittiği hadisleri hiç unutmadı.' },
      { period: 'H. 21–23', title: 'Bahreyn Valiliği', detail: 'Hz. Ömer tarafından Bahreyn’e idareci tayin edilip adaletle görev yaptı.' },
      { period: 'H. 11–58', title: '800+ Talebeye Hadis Mirası ve Vefatı', detail: '5.374 hadisi ümmete aktardı ve Medine’de Bakî kabristanına defnedildi.' }
    ],
    hadithSearchTerms: ['Ebû Hüreyre', 'Ebû Hureyre', 'Ebu Hureyre', 'أبو هريرة'],
    relatedIds: ['aise', 'enes-bin-malik', 'abdullah-bin-omer', 'abdullah-bin-abbas', 'cafer-bin-ebi-talib'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ebu-hureyre'
  },
  {
    id: 'enes-bin-malik',
    name: 'Enes b. Mâlik',
    nameAr: 'أنس بن مالك',
    epithet: 'Hâdimü’n-Nebî (Resûlullah’ın 10 Yıllık Hizmetkârı · Basra’nın Son Sahabesi)',
    category: 'ilim',
    tags: ['Ensar', 'Müksirûn (2286 Hadis)', 'Genç Sahabe', 'Peygamber Ahlâkı', 'Basra'],
    lifespan: 'M. 612 – H. 93 / M. 712 (Basra)',
    conversion: '10 yaşında (Hicret’te annesi Ümmü Süleym tarafından takdim edildi)',
    tribe: 'Hazrec — Benî Neccâr (Ensar)',
    oneLiner: 'On yaşından yirmi yaşına dek tam on yıl Resûlullah’a (s.a.v.) hizmet ederek O’nun günlük şefkatini, zarafetini ve 2.286 hadisi yüz yıla yakın ömrüyle ümmete aktaran büyük sahabe.',
    quote: {
      text: 'Resûlullah’a (s.a.v.) tam on yıl hizmet ettim. Vallahi bana bir tek kez olsun “öf!” demedi; yaptığım bir iş için “bunu niye yaptın?”, yapmadığım bir iş için “bunu niye yapmadın?” diye azarlamadı.',
      context: 'Peygamber Efendimiz’in (s.a.v.) çocuklara, gençlere ve çalışanlara gösterdiği eşsiz zarafetin en meşhur şahitliği'
    },
    sections: {
      lifeAndIslam:
        'Resûlullah’ın (s.a.v.) anne tarafından dayıları sayılan Benî Neccâr kabilesindendi. Hicret’te herkes Peygamber’e hediye sunarken, annesi Ümmü Süleym henüz on yaşındaki Enes’in elinden tutup “Ey Allah’ın Resûlü, ensardan herkes sana bir şey hediye etti; benimse şu küçük Enes’ten başka verecek bir şeyim yok, sana hizmet etsin ve ona dua buyur!” diyerek emanet etti.\n\nPeygamber Efendimiz (s.a.v.) o gün Enes’e **“Allah’ım, onun malını ve evladını çoğalt, ömrünü uzun eyle ve kendisini bağışla!”** diye dua etti. Enes, okuma-yazma bilen zeki bir çocuk olarak on yıl boyunca Hâne-i Saâdet’in ve Mescid-i Nebevî’nin en mahrem şahidi oldu.',
      historicalRole:
        'Henüz çocukken Bedir’de hizmet amacıyla orduya eşlik etti; büyüyünce Hudeybiye, Hayber, Mekke Fethi, Huneyn, Tâif ve Veda Haccı’na katıldı. Hz. Ebû Bekir’in hilafetinde Hz. Ömer’in tavsiyesiyle Bahreyn’e zekât memuru gönderildi (Hz. Ebû Bekir’in ona yazdığı zekât nisapları belgesi Sahîh-i Buhârî’de aynen mevcuttur).\n\nHz. Ömer döneminde fıkıh ve hadis öğretmek üzere yeni kurulan **Basra** şehrine yerleşti ve yetmiş yılı aşkın bir süre orada İslam dünyasının en bereketli hadis halkalarından birini yönetti; aynı zamanda İran’daki Tüster şehrinin fethine katıldı.',
      scholarlyLegacy:
        'Enes b. Mâlik, **2.286 hadis** rivayet ederek Ebû Hureyre ve İbn Ömer’den sonra Müksirûn listesinin üçüncü sırasındadır (168 hadisi hem Buhârî hem Müslim’de yer alır). Peygamber Efendimiz’in (s.a.v.) gülümsemesini, çocuklarla şakalaşmasını (“Ey Ebû Umeyr, serçecik ne yaptı?”), hastaları ziyaretini, dua ve ibadet adabını bugüne en canlı hâliyle ulaştıran birinci el kaynaktır.\n\nHasan-ı Basrî, Muhammed b. Sîrîn, İmam Zührî, Katâde ve Sâbit el-Bünânî gibi tabiîn çağının dev imamları doğrudan onun öğrencileriydi; kendisi talebelerine “İlmi yazarak kayıt altına alın!” diyerek hadis yazımını bizzat teşvik etmiştir.',
      characterAndLegacy:
        'Resûlullah’ın (s.a.v.) çocukken ettiği dua hayatında tek tek tahakkuk etti: Basra’daki bahçesi yılda iki kez meyve verir, seksen–yüzü aşkın evlat ve torunu çevresini sarardı; yüz üç yaşına kadar yaşayıp **Basra’da vefat eden son sahabe** oldu (H. 93). İbadette namazı Resûlullah’a (s.a.v.) en çok benzeyen sahabe olarak bilinir; ölürken Resûlullah’tan (s.a.v.) hatıra kalan birkaç saç teli ile küçük asasının kendisiyle birlikte kabre konulmasını vasiyet etmiştir.'
    },
    milestones: [
      { period: 'H. 1 / M. 622', title: '10 Yaşında “Hâdimü’n-Nebî”', detail: 'Annesi Ümmü Süleym tarafından Resûlullah’a (s.a.v.) emanet edildi ve özel bereket duası aldı.' },
      { period: 'H. 1–11', title: 'On Yıllık Kesintisiz Tanıklık', detail: 'Peygamber’in ev içi ahlâkına, nezaketine ve tüm büyük seferlere şahit oldu.' },
      { period: 'H. 12 / M. 633', title: 'Bahreyn Zekât Görevi', detail: 'Hz. Ebû Bekir’in meşhur zekât nisapları belgesini ümmete aktardı.' },
      { period: 'H. 17–93', title: '75 Yıllık Basra İlim Okulu ve Vefatı', detail: '2.286 hadisle Hasan-ı Basrî ve İbn Sîrîn gibi devleri yetiştirdi; Basra’nın son sahabesi oldu.' }
    ],
    hadithSearchTerms: ['Enes b. Mâlik', 'Enes bin Malik', 'أنس بن مالك'],
    relatedIds: ['ebu-hureyre', 'aise', 'abdullah-bin-omer', 'zeyd-bin-sabit', 'ebu-eyyub'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'enes-b-malik'
  },
  {
    id: 'abdullah-bin-omer',
    name: 'Abdullah b. Ömer',
    nameAr: 'عبد الله بن عمر',
    epithet: 'Sünnete En Titiz Bağlı Sahabe · Medine’nin 60 Yıllık Müftüsü',
    category: 'ilim',
    tags: ['Müksirûn (2630 Hadis)', 'Altın Silsile', 'Sünnete İttiba', 'Medine Fıkhı', 'Zühd'],
    lifespan: 'M. 613 – H. 73 / M. 693 (Mekke)',
    conversion: 'Çocuk yaşta babası Hz. Ömer’le birlikte Mekke’de',
    tribe: 'Kureyş — Benî Adî (Hz. Ömer’in oğlu, Hz. Hafsa’nın kardeşi)',
    oneLiner: '2.630 hadis rivayetiyle ikinci sıradaki büyük râvi; “Altın Silsile” ile Medine fıkhının temeli olan, Resûlullah’ın (s.a.v.) her adımını aşkla takip eden ve fitneden uzak duran takva abidesi.',
    quote: {
      text: 'Dünyada sanki bir garip yahut bir yolcu gibi ol!',
      context: 'Hz. Peygamber’in (s.a.v.) omuzlarından tutarak İbn Ömer’e verdiği ve bütün hayat felsefesini belirleyen meşhur hadis'
    },
    sections: {
      lifeAndIslam:
        'Hz. Ömer’in oğlu ve Hz. Hafsa’nın kardeşi olarak Mekke’de doğdu; henüz çocuk yaşta babasıyla Müslüman olup Medine’ye hicret etti. Bedir ve Uhud’da on dört yaşından küçük bulunduğu için geri çevrildi, ilk kez on beş yaşındayken **Hendek Savaşı**’na kabul edildi ve ardından Hudeybiye (Rıdvan Biatı), Hayber, Mekke Fethi, Huneyn ve Tebük’ün tamamında savaştı.\n\nGençliğinde gördüğü bir rüyayı ablası Hz. Hafsa aracılığıyla Resûlullah’a (s.a.v.) tabir ettirdiğinde, Peygamber Efendimiz “Abdullah ne güzel insandır; keşke geceleri de namaz kılsa!” buyurdu. İbn Ömer o sözü duyduğu günden vefatına kadar gece uykusunu azaltıp teheccüd namazını ömrü boyunca hiç terk etmedi.',
      historicalRole:
        'Babası Hz. Ömer’in hilafetinde ve sonrasında Yermük, Mısır, İfrîkıye ve Taberistan fetihlerine katıldı. Babası şehit olurken şûrâ heyetine onu sadece istişare üyesi olarak koymuş ve “Ömer ailesinden bir kişi (ben) bu yük için yeter, Abdullah halife seçilmesin!” diye şart koşmuştu.\n\nDaha sonraki çalkantılı siyasi krizlerde (Hz. Osman’ın şehadeti sonrası, Tahkîm ve Yezîd sonrası dönemlerde) kendisine ısrarla halifelik teklif edildiği hâlde, “Bir tek Müslümanın kanının dökülmesine sebep olacaksa dünyayı bana verseler istemem!” diyerek siyasetten ve iç savaşlardan bütünüyle uzak durdu; tam **altmış yıl** boyunca Medine’de ümmetin birleştirici ilim ve fetva makamı oldu.',
      scholarlyLegacy:
        'Abdullah b. Ömer, **2.630 hadis** ile Ebû Hureyre’den sonra en çok hadis rivayet eden ikinci sahabedir (168 hadisi müttefekun aleyhtir). Hadis rivayetinde kelime ve harf titizliği o kadar yüksekti ki bir tek harfi bile eksik veya fazla söylemekten tir tir titrerdi.\n\nİmam Buhârî’nin “En sahih isnad zinciri (**Silsiletü’z-Zeheb / Altın Silsile**) **Mâlik ← Nâfi‘ ← İbn Ömer**’dir” dediği rivayet kanalı, **İmam Mâlik’in el-Muvatta’sının** ve Mâlikî/Medine fıkıh okulunun ana omurgasıdır. Oğlu Sâlim ve âzatlısı Nâfi‘ vasıtasıyla özellikle hac menâsiki, namaz, zekât ve muâmelât fıkhında dev bir miras bıraktı.',
      characterAndLegacy:
        'Resûlullah’a (s.a.v.) sevgisi ve sünnete bağlılığı sahabe arasında efsaneviydi: Peygamber Efendimiz’in Mekke yolunda gölgelendiği ağacı kurumasın diye bizzat sular, devesini çöktürdüğü yerde çöktürür, namaz kıldığı taşın yanında namaz kılardı. Ömrü boyunca yaklaşık **bin köleyi** hürriyetine kavuşturdu; eline yüklü bağış geldiğinde akşama varmadan hepsini dağıtır, ertesi gün devesine yem alacak parası kalmazdı. Hicrî 73 yılında seksen dört yaşlarında Mekke’de hac dönüşü vefat etti.'
    },
    milestones: [
      { period: 'H. 5 / M. 627', title: '15 Yaşında Hendek ve Rıdvan Biatı', detail: 'İlk gazvesine kabul edildi ve sonraki tüm seferlerde yer aldı.' },
      { period: 'H. 15–30', title: 'Şam, Mısır ve Kuzey Afrika Fetihleri', detail: 'Cihad cephelerinde yer alıp ardından Medine ilim hayatına odaklandı.' },
      { period: 'H. 23–73', title: '60 Yıllık Medine Fetva Makamı', detail: '2.630 hadis aktardı ve “Altın Silsile” ile hadis ve fıkıh tarihine damga vurdu.' },
      { period: 'H. 73 / M. 693', title: 'Mekke’de Vefatı', detail: 'Sünnet sevgisi ve fitneden uzak duruşuyla örnek bir ömrü tamamladı.' }
    ],
    hadithSearchTerms: ['İbn Ömer', 'Abdullah b. Ömer', 'عبد الله بن عمر'],
    relatedIds: ['omer', 'hafsa', 'ebu-hureyre', 'abdullah-bin-abbas', 'enes-bin-malik'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'abdullah-b-omer'
  },

  // --- İLKLER, FEDAKÂRLIK & İSLAM'IN SEMBOLLERİ (7) ---
  {
    id: 'bilal-i-habesi',
    name: 'Bilâl-i Habeşî',
    nameAr: 'بلال بن رباح',
    epithet: 'Müezzinü’r-Resûl (İslam’ın İlk Müezzini · Tevhid ve Özgürlük Sembolü)',
    category: 'ilkler',
    tags: ['İlk Müezzin', 'Tevhid Direnişi', 'Mekke Fethi', 'Eşitlik', '44 Hadis'],
    lifespan: 'M. 581 – H. 20 / M. 641 (Şam / Dımaşk)',
    conversion: 'İlk 7 Müslümandan biri',
    tribe: 'Habeş asıllı (Bilâl b. Rebâh — Hz. Ebû Bekir’in âzatlısı)',
    oneLiner: 'Mekke sıcağında göğsüne konulan kayanın altında “Ehad! Ehad!” diye direnen, İslam’ın ilk müezzini ve Mekke Fethi günü Kâbe’nin damında ilk ezanı okuyarak ırkçılığı tarihe gömen sahabe.',
    quote: {
      text: 'Ehad! Ehad! (Allah birdir, Allah birdir!)',
      context: 'Ümeyye b. Halef’in öğle güneşindeki ağır işkencesi altında göğsünde kaya varken haykırdığı tevhid zikri'
    },
    sections: {
      lifeAndIslam:
        'Habeş asıllı bir anne (Hamâme) ve babadan (Rebâh) Mekke’de doğan Bilâl, Cumah kabilesinin reisi Ümeyye b. Halef’in kölesiydi. İslam’ı açıktan ilan eden ilk yedi mümin arasında yer aldı. Efendisi Ümeyye onu öğle sıcağında sırt üstü kızgın kumlara yatırır, göğsüne birkaç adamın zor kaldırdığı büyük bir kaya koydurur, boynuna ip geçirip sokak çocuklarına sürükletirdi; Bilâl ise dudaklarından Lât ve Uzzâ adını çıkarmayı reddedip sadece “Ehad, Ehad!” derdi.\n\nBu vahşete şahit olan Hz. Ebû Bekir, Ümeyye’nin istediği fahiş bedeli (beş veya dokuz ukıyye altın ya da güçlü bir köle takası) hiç düşünmeden ödeyip Bilâl’i hürriyetine kavuşturdu. Hz. Ömer ömrü boyunca bu olayı anarken “Ebû Bekir efendimizdir (seyyidimizdir), efendimiz Bilâl’i de o âzat etmiştir” diyerek Bilâl’e “efendimiz” diye hitap ederdi.',
      historicalRole:
        'Medine’ye hicret ettikten sonra Abdullah b. Zeyd ve Hz. Ömer’in gördüğü ezan rüyası vahiyce onaylanınca Resûlullah (s.a.v.) “Kalk ey Bilâl, senin sesin daha gür ve güzeldir!” diyerek onu **İslam tarihinin ilk müezzini** tayin etti. Tam on yıl boyunca Mescid-i Nebevî’de ezan okudu; ayrıca Resûlullah’ın (s.a.v.) hazinedarlığını (beytülmâl ve harcamalar) ve bayramlarda sütre (anaze) taşıma görevini yürüttü.\n\nBedir Savaşı’nda kendisine yıllarca işkence eden eski efendisi Ümeyye b. Halef’le karşılaştı; Uhud, Hendek ve tüm gazvelerde savaştı. Tarihin en sembolik anlarından biri **Mekke Fethi** günü yaşandı: Resûlullah (s.a.v.) bir zamanlar zincirle sürüklendiği şehirde Bilâl’i bizzat Kâbe’nin damına çıkardı ve Kureyş’in kibirli eşrafının şaşkın bakışları altında ilk fetih ezanını okuttu.',
      scholarlyLegacy:
        'Bilâl-i Habeşî’den **44 hadis** rivayet edilmiştir (ezan hükümleri, mesih, namaz vakitleri ve Kâbe içinde namaz kılma üzerine). Resûlullah’ın (s.a.v.) bir sabah ona “Ey Bilâl, İslam’da yaptığın en ümitli amelin nedir? Zira bu gece cennette önümde senin nalınlarının sesini işittim!” diye sorması üzerine Bilâl’in “Her abdest aldığımda mutlaka iki rekât namaz (tahiyyetü’l-vudû) kılmayı hiç bırakmadım” cevabı, fıkıh ve zühd kitaplarında **abdest şükür namazı sünnetinin** temel delilidir.',
      characterAndLegacy:
        'Resûlullah’ın (s.a.v.) vefatı Bilâl’i derinden sarstı; ezan okurken “Eşhedü enne Muhammeden Resûlullah” cümlesine gelince boğazı düğümlenip hıçkırıklara boğulduğu için Medine’de kalamadı ve Şam cephesine giderek cihada katıldı. Yıllar sonra Hz. Ömer Kudüs’ü teslim alıp Şam’a geldiğinde sahabelerin ısrarıyla Bilâl’den son bir kez ezan okumasını rica etti; Bilâl o yanık sesiyle ezanı okuyunca başta Hz. Ömer olmak üzere Resûlullah’ı (s.a.v.) hatırlayan bütün sahabeler yerlere kapanıp ağladılar. Hicrî 20’de altmış yaşlarında Şam’da vefat etti; vefat anında eşinin “Vah başımıza gelen!” feryadına “Hayır, ne güzel sevinç! Yarın sevgililere, Muhammed’e (s.a.v.) ve ashabına kavuşacağım!” diyerek tebessümle ruhunu teslim etti.'
    },
    milestones: [
      { period: 'M. 612–615', title: '“Ehad! Ehad!” Direnişi ve Özgürlük', detail: 'Ağır işkencelere direndi ve Hz. Ebû Bekir tarafından satın alınıp âzat edildi.' },
      { period: 'H. 1 / M. 622', title: 'Yeryüzünün İlk Ezanı', detail: 'Gür ve yanık sesiyle İslam tarihinin ilk müezzini oldu.' },
      { period: 'H. 8 / M. 630', title: 'Kâbe Damında Fetih Ezanı', detail: 'Mekke Fethi’nde Kâbe’nin üzerinde ezan okuyarak ırk ve sınıf üstünlüğünü yıktı.' },
      { period: 'H. 16 / M. 637', title: 'Kudüs ve Şam’da Son Ezan', detail: 'Hz. Ömer’in ricasıyla okuduğu ezan tüm sahabeyi gözyaşlarına boğdu.' },
      { period: 'H. 20 / M. 641', title: 'Dımaşk’ta Vefatı', detail: '“Yarın sevgililere kavuşacağım” sözüyle Şam’da vefat etti.' }
    ],
    hadithSearchTerms: ['Bilâl', 'Bilal', 'بلال بن رباح'],
    relatedIds: ['ebu-bekir', 'omer', 'sumeyye', 'ammar-bin-yasir', 'selman-i-farisi', 'usame-bin-zeyd'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'bilal-i-habesi'
  },
  {
    id: 'selman-i-farisi',
    name: 'Selmân-ı Fârisî',
    nameAr: 'سلمان الفارسي',
    epithet: 'Hakikat Yolcusu · Hendek Stratejisti · “Selmân Ehl-i Beyt’imizdendir”',
    category: 'ilkler',
    tags: ['Hakikat Arayışı', 'Hendek Savaşı', 'Ehl-i Beyt Övgüsü', 'Medâin Valisi', '60 Hadis'],
    lifespan: 'İsfahan – H. 36 / M. 656 (Medâin / Irak)',
    conversion: 'Hicretin 1. yılı (Medine’de)',
    tribe: 'Fars asıllı (İsfahan / Cey köyü — Rûzbeh)',
    oneLiner: 'Hakikati bulmak için İran’dan Şam’a, Musul’dan Medine’ye uzanan çileli bir yolculuk yapan, Hendek fikriyle Medine’yi kurtaran ve “Ehl-i Beyt’imizdendir” taltifine eren bilge.',
    quote: {
      text: 'Selmân bizdendir, Ehl-i Beyt’imizdendir!',
      context: 'Hendek kazılırken muhacirlerin ve ensarın “Selmân bizdendir” diye yarışması üzerine Resûlullah’ın (s.a.v.) taltifi'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Rûzbeh olan Selmân, İsfahan yakınlarındaki Cey köyünün varlıklı Mecûsî reisinin çok sevilen oğluydu; babası onu dışarı bile çıkarmayacak kadar korurdu. Bir gün tarlaya giderken bir kiliseden gelen dua seslerini duyunca babasının dininin hakikat olmadığını sezdi ve ailesinin kendisini zincirlemesine rağmen kaçıp hakikat arayışına çıktı.\n\nÖnce Şam’da, ardından Musul’da, Nusaybin’de ve Anadolu’daki Ammûriye’de sâlih Hristiyan âlimlere yıllarca hizmet etti. Son hocası ölüm döşeğindeyken ona “Artık yeryüzünde doğru üzere kimse kalmadı; ancak Hz. İbrahim’in diniyle gelecek son peygamberin zamanı yaklaştı. İki kara taşlık arasında hurmalık bir yere hicret edecek; sadaka yemez, hediye kabul eder, iki omzu arasında nübüvvet mührü vardır” dedi. Arabistan’a geçerken rehberlik eden tüccarlar ona ihanet edip köle diye Medine’ye sattılar; ancak Hicret’le Kubâ’ya gelen Resûlullah’ta (s.a.v.) o üç işareti tek tek test edip görünce hıçkırarak ayaklarına kapandı ve Müslüman oldu.',
      historicalRole:
        'Köle olduğu için Bedir ve Uhud’a katılamayınca Resûlullah (s.a.v.) efendisiyle özgürlük anlaşması (mükâtebe) yaptırdı; üç yüz hurma fidanını bizzat Peygamber Efendimiz ve sahabeler elleriyle dikip kalan altını da temin ederek Selmân’ı özgürlüğüne kavuşturdular.\n\nHicretin 5. yılında on bin kişilik Ahzâb koalisyonu Medine’ye yürüyünce, Selmân İran savaş kültüründen bildiği **hendek kazma** savunma fikrini önerdi. Arapların ilk kez gördüğü bu dahiyane stratejiyle Medine kuşatması kırıldı; kendisi de tek başına on kişinin gücünde kazma salladığı için muhacirler ve ensar onu sahiplenmek için yarıştılar. Hulefâ-yi Râşidîn döneminde Irak fetihlerine ve Medâin’in alınmasına bizzat katıldı; Hz. Ömer tarafından kadim Sâsânî başkenti **Medâin’e vali** tayin edildi.',
      scholarlyLegacy:
        'Selmân-ı Fârisî’den **60 hadis** rivayet edilmiştir (İbn Abbâs, Enes b. Mâlik, Ebû Osman en-Nehdî aracılığıyla). İslam kültür ve fıkıh tarihinde çok özel iki izi vardır: (1) Farsça konuşan yeni Müslümanların ricasıyla **Fâtiha sûresini ilk kez başka bir dile (Farsçaya) tercüme eden** sahabe olarak tanınır (İmam Serahsî *el-Mebsût*’ta namazda tercüme meselesini tartışırken bunu nakleder). (2) Hz. Ali’nin “O, önceki ve sonraki ilmi kavramış, dibine ulaşılmaz bir denizdir” övgüsüne mazhar olan hikmet ve irfan okulunun öncülerindendir.',
      characterAndLegacy:
        'Koskoca Sâsânî başkenti Medâin’in valisi olduğu hâlde yıllık beş bin dirhemlik maaşının tek kuruşuna dokunmaz, tamamını fakirlere dağıtır ve kendi geçimini hurma yapraklarından örüp sattığı sepetlerle sağlardı; bir gün sırtında saman çuvalı taşırken onu hamal sanıp yükünü yükleyen yabancı, onun vali olduğunu öğrenince utançtan ne yapacağını şaşırmış, Selmân ise “Niyet ettim, evine kadar taşıyacağım!” diyerek tevazunun zirvesini göstermiştir. Kardeş ilan edildiği Ebü’d-Derdâ’ya “Rabbinin sende hakkı var, nefsinin sende hakkı var, ailenin sende hakkı var; her hak sahibine hakkını ver!” diyerek İslam’ın dengeli hayat ilkesini (Sahîh-i Buhârî) öğreten de odur.'
    },
    milestones: [
      { period: 'Hicret Öncesi', title: 'İsfahan’dan Medine’ye Hakikat Yolculuğu', detail: 'Şam, Musul, Nusaybin ve Ammûriye’de yıllarca ilim ve son peygamberi aradı.' },
      { period: 'H. 1 / M. 622', title: 'Üç İşaret ve Hürriyet', detail: 'Resûlullah’ta (s.a.v.) aradığı alâmetleri gördü; sahabelerin diktiği 300 hurma fidanıyla özgür oldu.' },
      { period: 'H. 5 / M. 627', title: 'Hendek Stratejisi ve Ehl-i Beyt Övgüsü', detail: 'Önerdiği hendek fikriyle Medine’yi kurtardı ve “Selmân bizdendir” taltifini aldı.' },
      { period: 'H. 16–36', title: 'Medâin Valiliği ve Zühd Örneği', detail: 'Sepet örerek geçinen efsanevi bir vali olarak Medâin’de vefat etti.' }
    ],
    hadithSearchTerms: ['Selmân', 'Selman', 'سلمان الفارسي'],
    relatedIds: ['bilal-i-habesi', 'suheyb-i-rumi', 'ebu-zer', 'omer', 'ali'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'selman-i-farisi'
  },
  {
    id: 'musab-bin-umeyr',
    name: 'Mus‘ab b. Umeyr',
    nameAr: 'مصعب بن عمير',
    epithet: 'İslam’ın İlk Öğretmeni · Medine’nin Manevî Fatihi · Uhud Sancaktarı',
    category: 'ilkler',
    tags: ['Genç Sahabe', 'İlk Muallim', 'Akabe', 'Medine’nin Fethi', 'Uhud Sancaktarı'],
    lifespan: 'M. ~585 – H. 3 / M. 625 (Uhud / Medine)',
    conversion: 'Dârülerkam’ın ilk günleri',
    tribe: 'Kureyş — Benî Abdüddâr',
    oneLiner: 'Mekke’nin en zarif ve zengin genciyken bütün lüksünü iman uğruna terk eden, kılıçsız sadece Kur’an ve nezaketle Medine’yi İslam’a açan ilk öğretmen ve Uhud’un şehit sancaktarı.',
    quote: {
      text: 'Bir zamanlar Mekke’de Mus‘ab’dan daha güzel giyinen, daha zarif ve nimetler içinde yaşayan bir genç görmemiştim; şimdi ise sadece şu tek hırkası var.',
      context: 'Hz. Peygamber’in (s.a.v.) Mus‘ab’ın yoksul elbisesini görünce gözleri yaşararak söylediği söz'
    },
    sections: {
      lifeAndIslam:
        'Kureyş’in Kâbe sancaktarlığını yürüten Benî Abdüddâr kolunun en zengin ailelerinden birinin göz bebeğiydi. Annesi Hunâs ona Yemen’den özel dokuma elbiseler getirtir, en nadir kokuları sürerdi; Mekke sokaklarından geçtiğinde kokusundan herkes Mus‘ab’ın geçtiğini bilirdi.\n\nDârülerkam’da Resûlullah’ın (s.a.v.) sohbetini dinleyip gizlice Müslüman oldu. Durumu öğrenen annesi onu evin bir odasına hapsetti, bütün servet ve imkânlarını kesti; ancak Mus‘ab annesine büyük bir nezaketle “Anneciğim, yüz canın olsa birer birer çıksa yine bu dinden dönmem” diyerek imanında direndi ve bir fırsatını bulup Habeşistan’a hicret etti. Geri döndüğünde üzerinde deriden yamalanmış kaba bir aba vardı.',
      historicalRole:
        'Birinci Akabe Biatı’ndan (M. 621) sonra Medineli on iki Müslüman kendilerine Kur’an ve İslam’ı öğretecek bir muallim isteyince Resûlullah (s.a.v.) genç, vakur, güzel konuşan ve insan psikolojisini bilen Mus‘ab’ı seçti; böylece o **İslam tarihinin ilk resmî öğretmeni ve elçisi** oldu.\n\nMedine’de Es‘ad b. Zürâre’nin evini merkez edindi; öfkeyle elinde mızrakla kendisini kovmaya gelen Evs kabilesinin iki büyük lideri Üseyd b. Hudayr ile Sa‘d b. Muâz’a “Önce oturup bir dinle; beğenirsen kabul edersin, beğenmezsen biz gideriz!” diyerek Kur’an okudu. İki liderin o gün Müslüman olmasıyla bir yıl içinde Medine’de İslam’ın girmediği tek bir ev kalmadı ve İkinci Akabe Biatı’nda yetmiş beş kişilik heyeti Mekke’ye götürerek Hicret’in kapısını açtı. Bedir’de ve Uhud’da muhacirlerin sancağını taşıdı.',
      scholarlyLegacy:
        'Mus‘ab b. Umeyr, siyer ve davet metodolojisinde **“hikmet, güzel öğüt ve yumuşak üslupla fetih”** ilkesinin sembolüdür; İslam tarihinde büyük bir şehrin (Medine’nin) tek damla kan dökülmeden sadece Kur’an tilaveti ve nezaketle fethedilmesi onun eseridir. Ayrıca Medine’de Hicret’ten önce ilk Cuma namazını kıldıran isim olarak da klasik fıkıh ve siyer kaynaklarında zikredilir.',
      characterAndLegacy:
        'Uhud Savaşı’nda Resûlullah’a (s.a.v.) benzeyen simasıyla düşmanın hedefi hâline geldi; İbn Kamîe önce sağ kolunu kesti, sancağı sol eline alıp Âl-i İmrân 144. âyeti okudu (“Muhammed ancak bir peygamberdir…”). Sol kolu da kesilince sancağı pazularıyla göğsüne basıp mızrak darbesiyle şehit oldu. Naaşı defnedilirken kefen bulunamadı: tek hırkasını başına çekseler ayakları, ayaklarına çekseler başı açık kalıyordu; Resûlullah (s.a.v.) “Başını örtün, ayaklarına izhir otu koyun” buyurdu ve Ahzâb 23. âyetini (“Müminlerden öyle yiğitler vardır ki Allah’a verdikleri sözde sadık kaldılar”) okuyup gözyaşı döktü.'
    },
    milestones: [
      { period: 'M. 614–615', title: 'Serveti Bırakıp İmanı Seçmesi', detail: 'Mekke’nin en lüks hayatını terk edip Habeşistan’a hicret etti.' },
      { period: 'M. 621–622', title: 'İslam’ın İlk Öğretmeni (Medine)', detail: 'Üseyd b. Hudayr ve Sa‘d b. Muâz’ın hidayetine vesile olarak Medine’yi Hicret’e hazırladı.' },
      { period: 'H. 2 / M. 624', title: 'Bedir Sancaktarlığı', detail: 'İslam ordusunun beyaz sancağını Bedir meydanında taşıdı.' },
      { period: 'H. 3 / M. 625', title: 'Uhud Destanı ve Şehadeti', detail: 'İki kolunu feda ederek sancağı düşürmeden şehit oldu; yoksul kefeni sahabeye ömür boyu ibret oldu.' }
    ],
    hadithSearchTerms: ['Mus‘ab b. Umeyr', 'Musab bin Umeyr', 'مصعب بن عمير'],
    relatedIds: ['abdurrahman-bin-avf', 'hamza', 'nesibe-bint-kab', 'ebu-eyyub', 'ebu-ducane'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'musab-b-umeyr'
  },
  {
    id: 'ammar-bin-yasir',
    name: 'Ammâr b. Yâsir',
    nameAr: 'عمار بن ياسر',
    epithet: 'İlk Mescidin İnşaatçısı · “İliklerine Kadar İmanla Dolu Sahabe”',
    category: 'ilkler',
    tags: ['İlk 7 Müslüman', 'Yâsir Ailesi', 'Mescid-i Nebevî', 'Nahl 106', '62 Hadis'],
    lifespan: 'M. ~567 – H. 37 / M. 657 (Sıffîn)',
    conversion: 'İlk 7 Müslümandan biri (Suheyb-i Rûmî ile aynı gün)',
    tribe: 'Ans Kabilesi (Yemen — Benî Mahzûm’un halîfi)',
    oneLiner: 'Anne-babasının şehadetine şahit olan, Nahl 106 âyetiyle ikrah ruhsatına vesile olan, Mescid-i Nebevî inşaatında tek başına ikişer kerpiç taşıyan büyük ilkler sahabesi.',
    quote: {
      text: 'Kalbi imanla dopdolu olduğu hâlde baskı altında kalan hariç... (Eğer tekrar o işkenceye dönerlerse sen de aynı şekilde canını kurtar ey Ammâr!)',
      context: 'Ağır işkence altında kalbi imanla dolu iken diliyle kurtuluş arayan Ammâr hakkında Nahl 16/106 âyetinin inmesi'
    },
    sections: {
      lifeAndIslam:
        'Yemen asıllı Yâsir ile İslam’ın ilk şehidi Hz. Sümeyye’nin oğlu olarak Mekke’de doğdu. Dârülerkam kapısında Suheyb-i Rûmî ile karşılaşıp aynı gün birlikte içeri girdiler ve İslam’ı açıktan ilan eden ilk yedi mümin arasına katıldılar.\n\nAnnesi ve babası gözlerinin önünde işkenceyle şehit edildikten sonra kendisi de su altında boğulma ve kızgın taşlarla yakılma işkencelerine maruz kaldı. Dayanamayacak noktada diliyle müşriklerin istediğini söyleyip kurtuldu; ardından “Helak oldum yâ Resûlallah!” diye ağlayarak Peygamber’e koştu. Resûlullah (s.a.v.) “Kalbini nasıl buluyorsun?” diye sorunca “İmanla dopdolu ve mutmain!” dedi; bunun üzerine **Nahl sûresi 106. âyet** inerek kalbi iman üzere olanın ölüm baskısı (ikrah) altında ruhsat kullanabileceği hükmünü getirdi.',
      historicalRole:
        'Medine’ye hicret edince hem Kubâ Mescidi’nin hem de Mescid-i Nebevî’nin inşasında herkes birer kerpiç taşırken o “Biri kendim, biri Resûlullah için” diyerek ikişer kerpiç taşıdı. Peygamber Efendimiz mübarek elleriyle onun tozlu başını silip **“Yazık Ammâr’a! Onu azgın bir topluluk öldürecek; o onları cennete çağırırken onlar onu ateşe çağıracak!”** buyurdu.\n\nBedir, Uhud, Hendek, Hudeybiye ve tüm gazvelere eksiksiz katıldı. Yemâme Savaşı’nda Müslümanlar bir an gerileyince bir kayanın üzerine çıkıp “Ey Müslümanlar, cennetten mi kaçıyorsunuz? İşte ben Ammâr b. Yâsir, bana gelin!” diye haykırarak orduyu topladı ve o çarpışmada bir kulağını kaybetti. Hz. Ömer döneminde Hicrî 21’de Kûfe valiliğine tayin edildi.',
      scholarlyLegacy:
        'Ammâr b. Yâsir’den **62 hadis** rivayet edilmiştir. İslam fıkhında iki büyük temel hüküm doğrudan onun yaşadığı hadiselerle sabit olmuştur: (1) **İkrah (ölüm tehdidi) fıkhı** (Nahl 106), (2) Seferde su bulamayıp cünüp olduğunda toprağa yuvarlanarak teyemmüm etmeye çalışması üzerine Resûlullah’ın (s.a.v.) iki elini yere vurup yüzünü ve ellerini meshederek **teyemmümün uygulamalı tarifini** ona öğretmesi (Sahîh-i Buhârî ve Müslim).',
      characterAndLegacy:
        'Resûlullah (s.a.v.) onun hakkında “Ammâr tepeden tırnağa, iliklerine kadar imanla doludur” ve “İki seçenek arasında bırakıldığında daima en doğru olanı seçer” buyurmuştur. Doksan yaşını aşkın hâlde Sıffîn’de Hz. Ali’nin safında çarpışırken şehit düştü; son nefesinde bir tas süt isteyip “Resûlullah (s.a.v.) bana dünyada içeceğin son şey süt olacak demişti” diyerek gülümsedi. Peygamber’in otuz beş yıl önce Mescid-i Nebevî inşaatında verdiği haberin harfiyen gerçekleşmesi, klasik hadis ve kelâm kitaplarında nübüvvetin en güçlü delillerinden sayılır.'
    },
    milestones: [
      { period: 'M. 612–615', title: 'Yâsir Ailesi İmtihanı ve Nahl 106', detail: 'Ağır işkenceler sonrası kalbindeki iman bizzat Kur’an âyetiyle tasdik edildi.' },
      { period: 'H. 1 / M. 622', title: 'Mescid-i Nebevî İnşası ve Nübüvvet Haberi', detail: 'İkişer kerpiç taşırken Resûlullah’ın (s.a.v.) meşhur şehadet ihbarına mazhar oldu.' },
      { period: 'H. 12 / M. 633', title: 'Yemâme Kahramanlığı', detail: 'Bir kulağını kaybederek dağılan safları yeniden zafer için birleştirdi.' },
      { period: 'H. 21 / M. 642', title: 'Kûfe Valiliği', detail: 'Hz. Ömer tarafından İbn Mes‘ûd ile birlikte Kûfe’ye idareci tayin edildi.' },
      { period: 'H. 37 / M. 657', title: 'Sıffîn’de 90+ Yaşında Şehadeti', detail: 'Resûlullah’ın (s.a.v.) otuz beş yıl önceki sözü birebir gerçekleşerek şehit oldu.' }
    ],
    hadithSearchTerms: ['Ammâr b. Yâsir', 'Ammar bin Yasir', 'عمار بن ياسر'],
    relatedIds: ['sumeyye', 'suheyb-i-rumi', 'bilal-i-habesi', 'ali', 'abdullah-bin-mesud'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ammar-b-yasir'
  },
  {
    id: 'suheyb-i-rumi',
    name: 'Suheyb-i Rûmî',
    nameAr: 'صهيب الرومي',
    epithet: 'Kârlı Ticaretin Sahibi (Rabiha’l-Bey‘ Ebâ Yahyâ) · Şûrâ Günlerinin İmamı',
    category: 'ilkler',
    tags: ['İlk Müslüman', 'Hicret Fedakârlığı', 'Okçuluk', 'Bakara 207', '30 Hadis'],
    lifespan: 'M. ~587 – H. 38 / M. 659 (Medine)',
    conversion: 'İlk Müslümanlardan (Ammâr b. Yâsir ile aynı gün)',
    tribe: 'Nemir b. Kâsıt (Suheyb b. Sinân — Bizans’ta büyüdüğü için “Rûmî” denildi)',
    oneLiner: 'Medine’ye hicret etmek için Mekke’deki bütün servetini müşriklere bırakıp çıkan, Peygamber’in “Alışverişin kârlı çıktı ey Ebû Yahyâ!” müjdesine eren ve Hz. Ömer’in vasiyetiyle ümmete imamlık eden sahabe.',
    quote: {
      text: 'Alışverişin kârlı çıktı ey Ebû Yahyâ! Alışverişin gerçekten kârlı çıktı!',
      context: 'Bütün malını Mekke’de bırakıp imanıyla Medine’ye ulaşan Suheyb’i karşılayan Resûlullah’ın (s.a.v.) üç kez tekrarladığı müjde'
    },
    sections: {
      lifeAndIslam:
        'Aslen Irak-Dicle havzasındaki Arap Nemir b. Kâsıt kabilesinden olan Suheyb b. Sinân, babasının Sâsânîler adına valilik yaptığı Übülle şehrinden çocuk yaşta Bizans baskınında esir alınarak Anadolu’da büyüdü; bu yüzden Arapçasında hafif bir Rum aksanı kaldı ve tarihe “Suheyb-i Rûmî” diye geçti.\n\nDaha sonra Mekke’ye getirilip Abdullah b. Cüd‘ân tarafından satın alındı ve zekâsı sayesinde özgürlüğüne kavuşup ticarette büyük bir servet biriktirdi. Dârülerkam kapısında Ammâr b. Yâsir’le karşılaşıp aynı gün Resûlullah’a (s.a.v.) biat etti ve ilk otuz küsur Müslüman arasında yer aldı.',
      historicalRole:
        'Medine’ye hicret etmek için yola çıktığında Kureyşli müşrikler peşine düşüp önünü kestiler: “Bize fakir ve garip geldin, burada servet sahibi oldun; şimdi malını alıp gidemezsin!” Keskin bir okçu olan Suheyb sadağından oklarını çıkarıp “Bilirsiniz en iyi ok atanınız benim; oklarım bitmeden bana yaklaşamazsınız. Ama isterseniz malımın yerini göstereyim, yolumu açın!” dedi.\n\nMüşrikler razı olunca yılların emeği olan bütün servetini bırakıp tek kuruşsuz Medine’ye yürüdü. O henüz Kubâ’ya ulaşmadan Cebrâil (a.s.) hadiseyi haber vermiş ve rivayetlere göre **Bakara sûresi 207. âyet** (“İnsanlardan öylesi vardır ki Allah’ın rızasını kazanmak uğruna canını/varlığını feda eder”) inmişti. Bedir, Uhud, Hendek ve sonraki tüm gazvelere eksiksiz katıldı.',
      scholarlyLegacy:
        'Suheyb-i Rûmî’den **30 civarında hadis** rivayet edilmiştir; bunların ikisi Sahîh-i Müslim’de İslam ahlâk ve inancının en çok okunan hadisleri arasındadır: (1) **“Müminin hâli ne hoştur! Her işi kendisi için hayırdır; genişliğe ererse şükreder hayır olur, darlığa düşerse sabreder yine hayır olur”** hadisi, (2) **Ashâb-ı Uhdûd (Burûc sûresi)** kıssasını bütün incelikleriyle anlatan uzun hadis.',
      characterAndLegacy:
        'Resûlullah (s.a.v.) “Öncüler dörttür: Ben Arapların öncüsüyüm, Suheyb Rumların (Anadolu diyarının) öncüsüdür, Selmân Farsların öncüsüdür, Bilâl Habeşlerin öncüsüdür” buyurarak İslam’ın evrenselliğini ilan etmişti. Hz. Ömer hançerlendiğinde altılı şûrâ yeni halifeyi seçene kadar **üç gün boyunca Mescid-i Nebevî’de ümmete imamlık ve devlet vekâleti** yapması için bütün büyük sahabeler arasından Suheyb’i seçti; bu onun ne kadar tarafsız, güvenilir ve sevilen bir şahsiyet olduğunun en açık göstergesidir.'
    },
    milestones: [
      { period: 'M. 614', title: 'Dârülerkam’da İlk Müslümanlar Safında', detail: 'Ammâr b. Yâsir ile aynı gün İslam’a girdi ve ağır baskılara direndi.' },
      { period: 'H. 1 / M. 622', title: '“Kârlı Alışveriş” Hicreti (Bakara 207)', detail: 'Bütün servetini Mekke’de bırakıp imanını seçerek Peygamber’in övgüsüne mazhar oldu.' },
      { period: 'H. 2–10', title: 'Bedir’den Tebük’e Tüm Gazveler', detail: 'Keskin okçuluğuyla Resûlullah’ın (s.a.v.) yanında bütün seferlere katıldı.' },
      { period: 'H. 23 / M. 644', title: 'Şûrâ Günlerinin Güvenilir İmamı', detail: 'Hz. Ömer’in vasiyetiyle halife seçilene kadar üç gün ümmete imamlık etti.' }
    ],
    hadithSearchTerms: ['Suheyb', 'صهيب الرومي'],
    relatedIds: ['ammar-bin-yasir', 'bilal-i-habesi', 'selman-i-farisi', 'omer', 'ebu-zer'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'suheyb-b-sinan'
  },
  {
    id: 'ebu-zer',
    name: 'Ebû Zer el-Gıfârî',
    nameAr: 'أبو ذر الغفاري',
    epithet: 'Doğru Sözlülüğün ve Sosyal Adaletin Vicdanı · İlk İslam Selamını Veren Sahabe',
    category: 'ilkler',
    tags: ['İlk 5 Müslüman', 'Doğruluk', 'Sosyal Adalet', 'Zühd', '281 Hadis'],
    lifespan: 'Gıfâr – H. 32 / M. 652 (Rebeze)',
    conversion: 'İlk 4–5 Müslümandan biri',
    tribe: 'Benî Gıfâr (Cündeb b. Cünâde)',
    oneLiner: 'Resûlullah’ı (s.a.v.) ilk kez “es-Selâmü aleyke yâ Resûlallah” diye selamlayan, “Göğün gölgelediği en doğru sözlü” övgüsüne eren ve dünyevileşmeye karşı yükselen zühd vicdanı.',
    quote: {
      text: 'Gökyüzü Ebû Zer’den daha doğru sözlü birini gölgelememiş, yeryüzü de ondan daha sadık birini taşımamıştır.',
      context: 'Tirmizî ve İbn Mâce’de geçen, Peygamber Efendimiz’in (s.a.v.) Ebû Zer hakkındaki meşhur şehadeti'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Cündeb b. Cünâde olan Ebû Zer, Mekke-Şam ticaret yolu üzerindeki Gıfâr kabilesindendi. İslam’dan üç yıl önce bile putlara tapmayı aklen reddedip Allah’ın dilediği yöne dönerek tek başına namaz kılan bir tevhid arayıcısıydı. Mekke’de yeni bir peygamber çıktığını duyunca önce kardeşi Üneys’i gönderdi, ardından bizzat yola çıkıp günlerce sadece zemzem suyuyla beslenerek Kâbe’de bekledi.\n\nHz. Ali’nin rehberliğiyle gizlice Resûlullah’ın (s.a.v.) huzuruna çıkıp tarihte ilk kez **“es-Selâmü aleyke yâ Resûlallah”** selamını verdi ve İslam’ın dördüncü veya beşinci mümini oldu. Hemen ertesi gün Kâbe’nin ortasına yürüyüp kelime-i şehadeti yüksek sesle haykırdı; müşrikler onu dövüp bayılttıkları hâlde ertesi gün yeniden Kâbe’ye gelip aynı cesaretle imanını ilan etti.',
      historicalRole:
        'Resûlullah’ın (s.a.v.) emriyle kabilesine döndü; hem kendi kabilesi Gıfâr’ın yarısının hem de komşu Eslem kabilesinin İslam’a girmesine vesile oldu — Hendek sonrası Medine’ye geldiklerinde iki kabile topluca Müslüman olup Peygamber’in “Allah Gıfâr’ı bağışlasın, Eslem’i esenliğe erdirsin!” duasına nail oldu.\n\nTebük Seferi’nde (H. 9) zayıf devesi yolda kalınca sırtına eşyasını vurup kavurucu çölde günlerce yürüyerek orduya yetişti; onu ufukta tek başına yürürken gören Resûlullah (s.a.v.) **“Allah Ebû Zer’e merhamet etsin! Tek başına yürür, tek başına ölür ve tek başına diriltilir!”** buyurdu. Mekke Fethi’nde ve Şam fetihlerinde yer aldı.',
      scholarlyLegacy:
        'Ebû Zer’den **281 hadis** rivayet edilmiştir (12’si müttefekun aleyhtir). Bunların içinde İslam ahlâk ve irfanının en parlak kudsî hadisi yer alır: **“Ey kullarım! Ben zulmü kendime haram kıldım ve sizin aranızda da haram kıldım; sakın birbirinize zulmetmeyin!”** (Sahîh-i Müslim). Ayrıca “Kardeşinin yüzüne tebessüm etmen sadakadır”, “Acı da olsa hakkı söyle” ve “Nerede olursan ol Allah’tan sakın, kötülüğün ardından hemen onu silecek bir iyilik yap ve insanlara güzel ahlâkla davran” (Tirmizî) hadislerinin râvisidir.',
      characterAndLegacy:
        'Hz. Osman döneminde fetihlerin getirdiği büyük zenginleşme karşısında Şam’da yöneticileri ve varlıklı kesimleri **Tevbe 9/34** (“Altın ve gümüşü yığıp Allah yolunda harcamayanlar…”) âyetiyle sert biçimde uyardı; “Evinde akşam yiyeceği olmayan bir insanın kılıcını çekip sokağa çıkmamasına şaşarım!” diyerek sosyal adalet bilincini diri tuttu. Gerginlik büyümesin diye Hz. Osman’ın izniyle Medine yakınındaki **Rebeze** çölüne çekildi. Hicrî 32’de orada sadece eşi ve hizmetçisi yanındayken tek başına vefat etti; tam o sırada Irak’tan gelen Abdullah b. Mes‘ûd kafilesi çıkagelip gözyaşlarıyla cenazesini defnetti ve Resûlullah’ın (s.a.v.) Tebük’teki “Tek başına ölür” ihbarı aynen gerçekleşti.'
    },
    milestones: [
      { period: 'M. 611', title: 'İlk 5 Müslümandan Biri ve İlk İslam Selamı', detail: 'Kâbe’de açıktan kelime-i şehadeti haykırdı ve Gıfâr-Eslem kabilelerini İslam’a kazandırdı.' },
      { period: 'H. 5–8', title: 'Medine’ye Hicret ve Mekke Fethi', detail: 'Kabilesiyle Medine’ye gelip Peygamber’in en yakın sohbet arkadaşı oldu.' },
      { period: 'H. 9 / M. 630', title: 'Tebük Çöl Yürüyüşü', detail: 'Sırtında yüküyle çölde yürüyerek orduya yetişip Resûlullah’ın (s.a.v.) tarihî duasını aldı.' },
      { period: 'H. 30–32', title: 'Şam’da Sosyal Adalet Uyarısı ve Rebeze', detail: 'Dünyevileşmeye karşı çıkıp Rebeze’ye çekildi; orada tek başına vefat etti.' }
    ],
    hadithSearchTerms: ['Ebû Zer', 'Ebu Zer', 'أبو ذر الغفاري'],
    relatedIds: ['selman-i-farisi', 'bilal-i-habesi', 'abdullah-bin-mesud', 'ali', 'suheyb-i-rumi'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ebu-zer-el-gifari'
  },
  {
    id: 'ebu-eyyub',
    name: 'Ebû Eyyûb el-Ensârî',
    nameAr: 'أبو أيوب الأنصاري',
    epithet: 'Mihmandâr-ı Nebî (Peygamber’in Ev Sahibi · İstanbul’un Aziz Konuğu)',
    category: 'ilkler',
    tags: ['Ensar', 'Hicret Ev Sahibi', 'İstanbul', 'Eyüpsultan', '155 Hadis'],
    lifespan: 'Medine – H. 52 / M. 672 (İstanbul surları önü)',
    conversion: 'İkinci Akabe Biatı',
    tribe: 'Hazrec — Benî Neccâr (Hâlid b. Zeyd el-Ensârî)',
    oneLiner: 'Hicret’te Resûlullah’ı (s.a.v.) yedi ay evinde ağırlayan Mihmandâr-ı Nebî; seksen yaşını aşmış hâlde İstanbul seferine katılıp bugün Eyüpsultan’da medfun bulunan ulu sahabe.',
    quote: {
      text: 'Ben Resûlullah’ın (s.a.v.) başının üzerinde yürümekten hayâ ederim; alt katta ben oturayım, sen üst kata çık yâ Resûlallah!',
      context: 'İki katlı evinde ağırladığı Peygamber Efendimiz’e (s.a.v.) gösterdiği eşsiz edep ve hürmet'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Hâlid b. Zeyd olan Ebû Eyyûb, Medineli Hazrec kabilesinin Benî Neccâr kolundandı ve İkinci Akabe Biatı’yla Müslüman oldu. Hicret günü Resûlullah (s.a.v.) Medine’ye girdiğinde bütün ensar evlerinin önünde devesi Kusvâ’nın yularına sarılıp “Buyurun yâ Resûlallah!” diye yarışıyordu; Peygamber Efendimiz “Deveyi serbest bırakın, zira o memurdur” buyurdu. Kusvâ yürüyüp tam Ebû Eyyûb’un evinin önündeki boş arsaya (bugünkü Mescid-i Nebevî yeri) çöktü.\n\nMescid-i Nebevî ve Hâne-i Saâdet odaları inşa edilinceye kadar tam **yedi ay** boyunca Resûlullah’ı (s.a.v.) iki katlı evinde ağırlayarak tarihe **“Mihmandâr-ı Nebî”** unvanıyla geçti. Bir gece üst kattayken su testisi kırılınca tek damla su Resûlullah’ın (s.a.v.) üzerine damlamasın diye yegâne yorganlarıyla yerdeki suyu sildiler; ertesi sabah ısrarla üst kata Peygamber Efendimiz’i çıkardılar. Her yemekten artan tabakta Resûlullah’ın (s.a.v.) parmak izinin değdiği yerden bereket umarak yerlerdi.',
      historicalRole:
        'Bedir, Uhud, Hendek, Hudeybiye, Hayber, Mekke Fethi ve Huneyn başta olmak üzere Resûlullah’la (s.a.v.) bütün gazvelere eksiksiz katıldı. Hayber sonrası Safiyye bint Huyey’le evlilik gecesinde bütün gece kılıcıyla Peygamber’in çadırı önünde nöbet tutmasıyla vefasını gösterdi. Hz. Ali’nin hilafetinde Medine vekilliği ve süvari komutanlığı yaptı; ardından Mısır’a ve Şam’a ilim ve cihad yolculuklarına çıktı.\n\nSeksen yaşını aşmış hâlde **Tevbe 9/41** (“Hafif de olsanız ağır da olsanız seferber olun”) âyetini ve İstanbul’un fethini müjdeleyen hadisi rehber edinerek Hicrî 52’de **İstanbul’un fethi için çıkan orduya** katıldı. Kuşatma sırasında hastalanınca komutan Yezîd b. Muâviye’ye “Beni düşman topraklarının en ileri noktasına, İstanbul surlarının dibine defnedin!” diye vasiyet edip vefat etti.',
      scholarlyLegacy:
        'Ebû Eyyûb el-Ensârî’den **155 hadis** rivayet edilmiştir (7’si müttefekun aleyhtir). Özellikle “Ramazan orucunu tutup ardından Şevval ayından altı gün oruç tutan bütün yılı oruçlu geçirmiş gibidir” (Sahîh-i Müslim) hadisi, “Bir Müslümanın din kardeşine üç günden fazla küs durması helâl değildir” hadisi ve komşuluk-helâl kazanç edebine dair rivayetler onun mirasıdır. İlim için tek bir hadisi kaynağından teyit etmek uğruna yaşlı hâlinde Medine’den Mısır’a (Ukbe b. Âmir’e) kadar deve sırtında yolculuk yapıp hadisi doğrulatır doğrulatmaz geri dönmesi, hadis tarihinde **er-Rıhle fî Talebi’l-İlm** (ilim yolculuğu) geleneğinin en parlak örneğidir.',
      characterAndLegacy:
        'Vefatının ardından İstanbul surları yakınına defnedilen kabri Bizans döneminde dahi saygıyla hatırlandı; 1453’te İstanbul fethedildiğinde Fatih Sultan Mehmed’in hocası Akşemseddin tarafından kabri keşfedilip üzerine türbe ve cami inşa edildi. Osmanlı padişahlarının kılıç kuşanma törenlerine ev sahipliği yapan Eyüpsultan, sekiz yüz yıl sonra bile Medine ile İstanbul’u birbirine bağlayan ebedî bir gönül köprüsüdür.'
    },
    milestones: [
      { period: 'H. 1 / M. 622', title: 'Mihmandâr-ı Nebî (7 Ay Ev Sahipliği)', detail: 'Kusvâ’nın kapısına çökmesiyle Resûlullah’ı (s.a.v.) evinde ağırlama şerefine erdi.' },
      { period: 'H. 2–10', title: 'Tüm Gazvelerde Resûlullah’ın Yanında', detail: 'Bedir’den Tebük’e kadar hiçbir gazveden geri kalmadı.' },
      { period: 'H. 40’lar', title: 'Tek Bir Hadis İçin Mısır Yolculuğu', detail: 'Bir hadisi bizzat şahidinden teyit etmek için Medine’den Mısır’a kadar yolculuk yaptı.' },
      { period: 'H. 52 / M. 672', title: 'İstanbul Seferi ve Eyüpsultan', detail: '80+ yaşında İstanbul kuşatmasına katılıp surlar dibinde ebedî istirahate çekildi.' }
    ],
    hadithSearchTerms: ['Ebû Eyyûb', 'Ebu Eyyub', 'أبو أيوب الأنصاري'],
    relatedIds: ['musab-bin-umeyr', 'enes-bin-malik', 'zeyd-bin-sabit', 'ubey-bin-kab'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ebu-eyyub-el-ensari'
  }
]
