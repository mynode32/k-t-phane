import type { SahabeProfile } from './sahabeTypes'

const CLASSICAL_CORE = [
  'İbn Hacer, el-İsâbe',
  'İbnü’l-Esîr, Üsdü’l-Gâbe',
  'Zehebî, Siyeru A‘lâmi’n-Nübelâ',
  'İbn Sa‘d, et-Tabakâtü’l-Kübrâ'
]

export const SAHABE_PART_2: SahabeProfile[] = [
  // --- HANIM SAHABELER (8) ---
  {
    id: 'hatice',
    name: 'Hz. Hatice bint Huveylid',
    nameAr: 'خديجة بنت خويلد',
    epithet: 'Hatîcetü’l-Kübrâ · Tâhire · Ümmü’l-Mü’minîn (İlk Müslüman)',
    category: 'hanim',
    tags: ['İlk Müslüman', 'Müminlerin Annesi', 'Vahiy Sığınağı', 'Hüzün Yılı', 'Ehl-i Beyt'],
    lifespan: 'M. 555 – Nübüvvetin 10. yılı / M. 619 (Mekke)',
    conversion: 'İlk vahiy gecesi (yeryüzünde ilk iman eden insan)',
    tribe: 'Kureyş — Benî Esed',
    oneLiner: 'Yeryüzünde İslam’a ilk iman eden insan; Hira’nın ilk anından boykot yıllarına dek serveti, aklı ve sarsılmaz sevgisiyle nübüvvetin ilk sığınağı olan Müminlerin Annesi.',
    quote: {
      text: 'Asla korkma! Vallahi Allah seni hiçbir zaman utandırmaz ve mahcup etmez. Çünkü sen akrabanı gözetir, doğruyu söyler, darda kalanın yükünü taşır, fakire kazandırır, misafire ikram eder ve hak yolundaki zorluklarda insanlara yardım edersin.',
      context: 'Hira Mağarası’ndan ilk vahyin ağırlığıyla dönen Resûlullah’ı (s.a.v.) teselli eden tarihî sözü'
    },
    sections: {
      lifeAndIslam:
        'Mekke’nin seçkin Benî Esed kolundan gelen Hz. Hatice, Cahiliye döneminde dahi iffeti, nezaketi ve ticari dirayeti sebebiyle “Tâhire” (tertemiz) ve “Seyyidetü Kureyş” unvanlarıyla anılırdı. Şam ve Yemen’e büyük ticaret kervanları gönderen basiretli bir iş kadınıydı. Muhammedü’l-Emîn’in eşsiz doğruluğunu ve bereketini bizzat Şam ticaret yolculuğunda görüp ona evlilik teklifinde bulundu; yirmi beş yıl süren bu izdivaçta Resûlullah’ın (s.a.v.) tek eşi oldu ve İbrâhim dışındaki bütün çocuklarının (Kâsım, Zeyneb, Rukıyye, Ümmü Külsûm, Fâtıma, Abdullah) annesi olma şerefine erdi.\n\nNübüvvetin ilk gecesinde Hira’dan heyecan ve ürperti içinde dönen Peygamber Efendimiz’i (s.a.v.) örtüp teskin eden, ahlâkî delillerle onu yüreklendiren ve ardından Tevrat-İncil bilgini amcasının oğlu Varaka b. Nevfel’e götüren bizzat Hz. Hatice oldu. Böylece insanlık tarihinde vahyi ilk tasdik eden ve Resûlullah (s.a.v.) ile cemaatle ilk namazı kılan kişi oldu.',
      historicalRole:
        'Mekke’de İslam’ın en çetin on yılında dışarıdan gelen bütün alay, hakaret ve baskılara karşı Hâne-i Saâdet’i bir huzur adasına dönüştürdü. Kureyş’in Müslümanlara karşı başlattığı üç yıllık acımasız Şi‘b-i Ebî Tâlib sosyal ve ekonomik boykotunda (M. 616–619) sahip olduğu bütün büyük serveti aç ve susuz kalan Müslümanlara harcadı; açlıktan ağaç yaprağı yenen bu ağır muhasaranın yıpratıcı etkisi sebebiyle boykot kalktıktan kısa süre sonra altmış beş yaşlarında vefat etti. Aynı yıl amcası Ebû Tâlib’i de kaybeden Resûlullah (s.a.v.) için o yıl İslam tarihine “Âmü’l-Hüzn” (Hüzün Yılı) olarak geçti.',
      scholarlyLegacy:
        'Hz. Hatice, Hicret’ten üç yıl önce vefat ettiği için doğrudan hadis rivayet etme dönemi oluşmamışsa da, ilk vahyin inişi (Bed’ü’l-Vahy) hadisesinin en temel şahidi ve aktarıcısıdır; Sahîh-i Buhârî’nin ilk bölümündeki meşhur vahiy anlatımı onun şahitliği ve hikmetli tesellisi etrafında şekillenir. Ayrıca İslam aile hukukunda ve kadın-erkek ortaklığında eşine hem fikrî hem iktisadî hem manevî destek veren örnek eş modelinin kurucu şahsiyetidir.',
      characterAndLegacy:
        'Cebrâil’in (a.s.) bizzat gelip “Ey Muhammed, Hatice’ye Rabbinden ve benden selam söyle; onu cennette içinde gürültü ve yorgunluk olmayan inciden bir köşkle müjdele!” dediği annemizdir. Resûlullah (s.a.v.) onun vefatından yıllar sonra bile ne zaman bir koyun kesilse etini Hz. Hatice’nin eski dostlarına gönderir, kız kardeşi Hâle’nin sesini duyunca heyecanlanır ve “Allah bana ondan daha hayırlısını vermedi; insanlar beni inkâr ederken o bana inandı, beni yalanlarken o tasdik etti, malıyla bana destek oldu” diyerek eşsiz bir vefa örneği sergilerdi.'
    },
    milestones: [
      { period: 'M. 595', title: '25 Yıllık Mutlu İzdivaç', detail: 'Muhammedü’l-Emîn ile evlenerek huzur ve vefa dolu Hâne-i Saâdet’i kurdu.' },
      { period: 'M. 610', title: 'Hira Gecesi ve İlk Müslüman', detail: 'İlk vahyi tasdik ederek yeryüzünde İslam’a ilk giren ve ilk namaz kılan insan oldu.' },
      { period: 'M. 616–619', title: 'Şi‘b-i Ebî Tâlib Boykotu', detail: 'Üç yıllık açlık kuşatmasında bütün servetini Müslümanlar için infak etti.' },
      { period: 'M. 619', title: 'Hüzün Yılı ve Vefatı', detail: 'Boykotun ardından Mekke’de vefat etti ve Cennetü’l-Muallâ’ya defnedildi.' }
    ],
    hadithSearchTerms: ['Hatice', 'Hz. Hatice', 'خديجة'],
    relatedIds: ['fatima', 'ali', 'ebu-bekir', 'aise', 'zeyd-bin-harise'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'hatice'
  },
  {
    id: 'aise',
    name: 'Hz. Âişe bint Ebî Bekir',
    nameAr: 'عائشة بنت أبي بكر',
    epithet: 'es-Sıddîka · Ümmü’l-Mü’minîn · Fakîhetü’l-Ümme (Ümmetin Büyük Hanım Müçtehidi)',
    category: 'hanim',
    tags: ['Müminlerin Annesi', 'Müksirûn (2210 Hadis)', 'Fıkıh & Fetva', 'Hadis Tenkidi', 'Medine Okulu'],
    lifespan: 'M. 614 – H. 58 / M. 678 (Medine)',
    conversion: 'İslam üzere doğup büyüdü',
    tribe: 'Kureyş — Benî Teym (Hz. Ebû Bekir’in kızı)',
    oneLiner: '2.210 hadis rivayeti, hadisleri Kur’an ilkeleriyle tenkit eden keskin fıkıh dehâsı ve 47 yıl süren Medine ilim halkasıyla İslam ilim tarihinin en büyük hanım otoritesi.',
    quote: {
      text: 'Biz Ashâb-ı Muhammed ne zaman bir hadiste veya fıkhî meselede müşküle düşsek, Hz. Âişe’ye sorar ve onun yanında mutlaka derin bir ilim ve çözüm bulurduk.',
      context: 'Büyük sahabe Ebû Mûsâ el-Eş‘arî’nin onun ilmî otoritesi hakkındaki şahitliği'
    },
    sections: {
      lifeAndIslam:
        'Hz. Ebû Bekir’in evinde İslam’ın içinde doğup büyüyen Hz. Âişe, küçük yaştan itibaren olağanüstü hafızası, Arap şiiri, nesep ve tıp bilgisiyle dikkat çekti. Hicret sonrası Mescid-i Nebevî’ye bitişik mütevazı odasında tam dokuz yıl boyunca Resûlullah’ın (s.a.v.) en yakınında yaşadı; vahyin iniş anlarına, gece ibadetlerine ve Peygamber ahlâkının ev içindeki en ince ayrıntılarına birinci elden şahit oldu.\n\nBenî Mustalık Gazvesi dönüşünde münafıkların çıkardığı İfk iftirasıyla ağır bir imtihan yaşadı; ancak bizzat Yüce Allah Nûr sûresinin 11–20. âyetlerini indirerek onun tertemiz iffetini kıyamete kadar tescil etti. Resûlullah (s.a.v.) son hastalığını onun odasında geçirdi ve başı onun göğsünde olduğu hâlde vefat ederek yine onun odasına defnedildi.',
      historicalRole:
        'Resûlullah’ın (s.a.v.) vefatında henüz on sekiz yaşlarındaydı ve ardından kırk yedi yıl boyunca Medine’de İslam dünyasının en büyük fetva, hadis ve tefsir merkezini yönetti. Hz. Ebû Bekir, Hz. Ömer ve Hz. Osman dönemlerinde devlet büyüklerinin danıştığı yüksek bir otorite oldu. Hicrî 36’da Hz. Osman’ın katillerinin cezalandırılması ve ıslah talebiyle Basra’ya gitmesi Cemel Vakası’na dönüştü; bu acı hadiseden sonra derin pişmanlık duyup ömrünün sonuna kadar kendini tamamen ilme ve ibadete adadı.',
      scholarlyLegacy:
        'Hz. Âişe, **2.210 hadis** rivayetiyle Müksirûn (en çok hadis aktaran yedi sahabe) arasında dördüncü sıradadır; özellikle aile hukuku, tahâret, kadın fıkhı, namaz ve Peygamber’in günlük sünneti konusunda ümmetin temel kaynağıdır. İmam Zührî “Bütün kadınların ilmi bir araya getirilse Hz. Âişe’nin ilmi ağır basar” demiştir.\n\nİslam ilim tarihinde onu benzersiz kılan bir başka yönü, **metin tenkidi (dirâyet)** metodunun öncüsü olmasıdır. Diğer sahabelerin eksik bağlamla aktardığı rivayetleri Kur’an âyetlerine ve Peygamber’in genel uygulamasına vurarak düzeltmiş; İmam Bedreddin ez-Zerkeşî bu ilmî tashihlerini *el-İcâbe* adlı müstakil bir kitapta toplamıştır. Yeğeni Urve b. Zübeyr, Kâsım b. Muhammed (Medine’nin yedi fakihinden ikisi) ve hanım âlime Amre bint Abdurrahman dâhil iki yüzü aşkın talebe yetiştirmiştir.',
      characterAndLegacy:
        'Dünya malına hiç değer vermeyen, olağanüstü cömert bir şahsiyetti; kendisine gönderilen yüz bin dirhemi oruçlu olduğu bir günde akşama kalmadan yoksullara dağıtmış, hizmetçisi “Keşke bir dirhemle iftarlık et alsaydık” deyince “Hatırlatsaydın alırdık” diyecek kadar kendisini unutmuştu. Hicrî 58 Ramazanında altmış beş yaşlarında Medine’de vefat etti; cenaze namazını Ebû Hureyre kıldırdı ve Bakî kabristanına defnedildi.'
    },
    milestones: [
      { period: 'H. 2 / M. 624', title: 'Hâne-i Saâdet’e Girişi', detail: 'Mescid-i Nebevî bitişiğindeki odasında dokuz yıl boyunca vahye ve sünnete şahit oldu.' },
      { period: 'H. 5 / M. 627', title: 'İfk İmtihanı ve Nûr Sûresi', detail: 'Nûr 24/11–20 âyetleriyle iffeti bizzat Kur’an tarafından tescil edildi.' },
      { period: 'H. 11 / M. 632', title: 'Hücre-i Saâdet’in Emanetçisi', detail: 'Resûlullah (s.a.v.) onun odasında vefat edip oraya defnedildi.' },
      { period: 'H. 11–58', title: '47 Yıllık Medine İlim ve Fetva Okulu', detail: '2.210 hadis rivayet etti, 200+ talebe yetiştirdi ve fıkıhta temel otorite oldu.' }
    ],
    hadithSearchTerms: ['Âişe', 'Aişe', 'عائشة'],
    relatedIds: ['ebu-bekir', 'esma-bint-ebi-bekir', 'ummu-seleme', 'hafsa', 'ebu-hureyre', 'hatice'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'aise'
  },
  {
    id: 'fatima',
    name: 'Hz. Fâtıma ez-Zehrâ',
    nameAr: 'فاطمة الزهراء',
    epithet: 'ez-Zehrâ · el-Betûl · Ümmü Ebîhâ · Cennet Hanımlarının Efendisi',
    category: 'hanim',
    tags: ['Ehl-i Beyt', 'Ümmü Ebîhâ', 'Zühd', 'Vefa', 'Hz. Hasan & Hüseyin'],
    lifespan: 'M. 605 – H. 11 / M. 632 (Medine)',
    conversion: 'Nübüvvetin ilk günlerinden itibaren Peygamber ocağında',
    tribe: 'Kureyş — Benî Hâşim (Resûlullah’ın en küçük kızı)',
    oneLiner: 'Resûlullah’ın (s.a.v.) “Benden bir parçadır” buyurduğu, ahlâkı ve yürüyüşüyle babasına en çok benzeyen, zühdü ve şefkatiyle ümmetin gözbebeği olan Ehl-i Beyt annesi.',
    quote: {
      text: 'Fâtıma benden bir parçadır; onu sevindiren beni sevindirmiş, onu üzen beni üzmüş olur.',
      context: 'Sahîh-i Buhârî ve Müslim’de geçen, Peygamber Efendimiz’in (s.a.v.) kızı hakkındaki meşhur hadisi'
    },
    sections: {
      lifeAndIslam:
        'Resûlullah’ın (s.a.v.) nübüvvetten hemen önce veya ilk yıllarında Mekke’de doğan en küçük kızıdır. Annesi Hz. Hatice’yi henüz çocuk yaşta kaybettikten sonra Mekke’nin en zor günlerinde babasına kol kanat gerdi: Kâbe’de namaz kılarken müşrikler Peygamber’in sırtına deve işkembesi koyduklarında küçük elleriyle koşup temizlediği ve şefkatle sarıldığı için “Ümmü Ebîhâ” (babasının annesi) unvanıyla anıldı.\n\nHicret sonrası Medine’de Hicrî 2. yılda Hz. Ali ile son derece sade bir merasimle evlendi; çeyizi bir kadife örtü, hurma lifi dolu bir yastık, bir su kırbası ve iki el değirmeninden ibaretti. Bu mütevazı yuvada Hz. Hasan, Hz. Hüseyin, Hz. Zeyneb ve Hz. Ümmü Külsûm dünyaya geldi; Peygamber Efendimiz’in (s.a.v.) mübarek soyu onun üzerinden devam etti.',
      historicalRole:
        'Uhud Savaşı’nda babasının yaralanan yüzünü yıkayıp hasır külüyle kanamasını durdurdu, Hendek ve Mekke Fethi günlerinde babasına yakın durdu. Resûlullah (s.a.v.) her yolculuğa çıkarken en son Hz. Fâtıma ile vedalaşır, seferden dönünce Mescid-i Nebevî’de iki rekât namaz kıldıktan sonra ilk onun evine uğrardı; o babasının huzuruna girdiğinde Peygamber Efendimiz ayağa kalkar, alnından öper ve kendi yerine oturturdu.\n\nResûlullah’ın (s.a.v.) son hastalığında kulağına iki sır fısıldaması meşhurdur: ilki yakında vefat edeceği haberiydi ki Fâtıma ağladı; ikincisi ise ehl-i beytinden kendisine ilk kavuşanın o olacağı ve cennet hanımlarının efendisi olduğu müjdesiydi ki Fâtıma tebessüm etti.',
      scholarlyLegacy:
        'Babasından sadece altı ay sonra vefat ettiği için rivayet ettiği hadis sayısı 18’dir; ancak özellikle İslam’da günlük zikir geleneğinin temel taşı olan **“Fâtıma Tesbihatı”** (her gece yatarken ve namazlardan sonra 33 Sübhânallah, 33 Elhamdülillah, 34 Allahu Ekber) bizzat onun ev işlerinin yorgunluğundan hizmetçi istemesi üzerine Peygamber Efendimiz’in öğrettiği manevi bir mirastır. Ayrıca Ahzâb 33 (Tathîr Âyeti) ve Âl-i İmrân 61 (Mübâhele) hadiselerinde Ehl-i Beyt’in merkezinde yer alır.',
      characterAndLegacy:
        'Hz. Âişe’nin tanıklığıyla konuşması, yürüyüşü, oturup kalkması ve vakarıyla Resûlullah’a (s.a.v.) en çok benzeyen insandı. El değirmeninde un öğütmekten elleri nasır tuttuğu, su taşımaktan omuzlarında iz kaldığı hâlde elindeki son lokmayı yoksula, yetime ve esire verecek kadar infak ehliydi (klasik tefsirler İnsân sûresi 8. âyetle bu ahlâkı ilişkilendirir). Hicrî 11 Ramazanında yirmi yedi yaşlarında Medine’de vefat etti; vasiyeti gereği gece vakti gizlice Bakî kabristanına defnedildi.'
    },
    milestones: [
      { period: 'M. 615–620', title: 'Mekke’de “Ümmü Ebîhâ”', detail: 'Çocuk yaşta müşrik eziyetlerine karşı babasının en yakın tesellisi oldu.' },
      { period: 'H. 2 / M. 624', title: 'Hz. Ali ile Mütevazı Yuva', detail: 'İslam’da kanaat, sevgi ve Ehl-i Beyt’in sembolü olan yuvayı kurdu.' },
      { period: 'H. 3 / M. 625', title: 'Uhud’da Babasını Tedavi Etmesi', detail: 'Savaş meydanına koşup Resûlullah’ın (s.a.v.) yaralarını sardı.' },
      { period: 'H. 11 / M. 632', title: 'Babasının Ardından Vefatı', detail: 'Resûlullah’ın (s.a.v.) müjdesiyle altı ay sonra ona ilk kavuşan aile ferdi oldu.' }
    ],
    hadithSearchTerms: ['Fâtıma', 'Fatıma', 'فاطمة'],
    relatedIds: ['hatice', 'ali', 'aise', 'ummu-seleme', 'hafsa'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'fatima'
  },
  {
    id: 'ummu-seleme',
    name: 'Hz. Ümmü Seleme',
    nameAr: 'أم سلمة هند بنت أبي أمية',
    epithet: 'Ümmü’l-Mü’minîn · Hudeybiye’nin Hikmetli Müşaviri',
    category: 'hanim',
    tags: ['Müminlerin Annesi', 'Hudeybiye İstişaresi', '378 Hadis', 'İlk Muhacir Hanım'],
    lifespan: 'M. 596 – H. 62 / M. 681 (Medine)',
    conversion: 'İlk Müslümanlardan (eşi Ebû Seleme ile)',
    tribe: 'Kureyş — Benî Mahzûm (Hind bint Ebî Ümeyye)',
    oneLiner: 'Hudeybiye’deki en kritik krizde verdiği dahiyane tavsiyeyle ümmeti rahatlatan, 378 hadis rivayet eden ve peygamber eşleri içinde en uzun yaşayan bilge annemiz.',
    quote: {
      text: 'Ey Allah’ın Resûlü! Dışarı çık, kimseye tek kelime söylemeden kurbanını kes ve tıraş ol; sahabeler seni bu hâlde görünce hemen aynısını yapacaklardır.',
      context: 'Hudeybiye Antlaşması sonrası ihramdan çıkmakta zorlanan sahabeler hakkında verdiği tarihî istişare'
    },
    sections: {
      lifeAndIslam:
        'Mekke’nin cömertliğiyle meşhur Zâdü’r-Rekb (yolcuların azığı) lakaplı Ebû Ümeyye’nin kızı olan Hind (Ümmü Seleme), eşi Ebû Seleme ile İslam’ın en erken günlerinde Müslüman oldu ve Habeşistan’a hicret etti. Medine hicreti sırasında tarihin en acıklı ayrılıklarından birini yaşadı: kendi kabilesi onu durdurdu, kocasının kabilesi küçük oğlu Seleme’yi kolundan çekip aldı, eşi ise tek başına Medine’ye gitmek zorunda kaldı.\n\nTam bir yıl her sabah Mekke’nin Ebtah vadisine çıkıp akşama kadar ağladı; sonunda akrabalarının kalbi yumuşayıp çocuğunu geri verdiler ve Ümmü Seleme kucağında çocuğuyla tek başına Medine yoluna çıktı (Osman b. Talha ona yol boyunca güvenle rehberlik etti). Eşi Ebû Seleme Uhud’da aldığı yarayla Hicrî 4’te şehit olunca “Allah’ım, musibetimin ecrini ver ve bana ondan daha hayırlısını nasip et” duasını okudu; birkaç ay sonra Resûlullah (s.a.v.) kendisiyle evlenip yetimlerini himayesine aldı.',
      historicalRole:
        'Keskin siyasi basireti ve derin sağduyusuyla Peygamber Efendimiz’in (s.a.v.) istişare ettiği seçkin bir şahsiyetti. Hicrî 6’da Hudeybiye Antlaşması imzalandığında şartları ağır bulan sahabeler derin bir hüzne kapılıp ihramdan çıkmakta ağırdan aldılar; Resûlullah (s.a.v.) çadırına girip durumu Ümmü Seleme’ye açtı. Onun “Söz yerine fiilen örneklik et” önerisiyle Peygamber hemen kurbanını kesip tıraş oldu ve bütün ordu bir anda birbirini ezecek şevkle ona uydu. Hayber, Mekke Fethi, Huneyn ve Veda Haccı’nda da Resûlullah’a (s.a.v.) eşlik etti.',
      scholarlyLegacy:
        'Hz. Âişe’den sonra en çok hadis rivayet eden hanım sahabedir (**378 hadis**, bunların 29’u Buhârî ve Müslim’de yer alır). Özellikle kadınların manevî eşitliğini vurgulayan Ahzâb 35. âyetinin (“Müslüman erkekler ve Müslüman kadınlar…”) onun “Ey Allah’ın Resûlü, neden Kur’an’da hep erkekler anılıyor da biz anılmıyoruz?” sorusu üzerine nazil olduğu nakledilir. İbn Abbâs, Saîd b. Müseyyeb ve Şa‘bî gibi büyük âlimler kendisinden ilim ve fetva almışlardır.',
      characterAndLegacy:
        'Kur’an’ı Resûlullah’ın (s.a.v.) okuyuşuna benzeyen tane tane, ağırbaşlı bir tertîl ile okurdu. Seksen beş yaşına yaklaşan uzun ömründe fitne dönemlerinde daima itidali ve birliği savundu; Kerbelâ faciasından kısa süre sonra Hicrî 62’de Müminlerin Anneleri arasında en son vefat eden annemiz olarak Bakî kabristanına defnedildi.'
    },
    milestones: [
      { period: 'H. 1 / M. 622', title: 'Bir Yıllık Ayrılık ve Tek Başına Hicret', detail: 'Ailesinden koparılmasına rağmen yılmayıp Medine’ye ulaşan ilk hanım muhacirlerden oldu.' },
      { period: 'H. 4 / M. 626', title: 'Hâne-i Saâdet’e Girişi', detail: 'Ebû Seleme’nin şehadeti sonrası ettiği duanın bereketiyle Resûlullah’la (s.a.v.) evlendi.' },
      { period: 'H. 6 / M. 628', title: 'Hudeybiye İstişaresi', detail: 'Tarihî önerisiyle sahabenin en hassas anında krizi çözdü.' },
      { period: 'H. 11–62', title: '50 Yıllık İlim ve İtidal Rehberliği', detail: '378 hadis aktardı ve Müminlerin Anneleri içinde en son vefat eden oldu.' }
    ],
    hadithSearchTerms: ['Ümmü Seleme', 'أم سلمة'],
    relatedIds: ['aise', 'hafsa', 'halid-bin-velid', 'fatima', 'hatice'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ummu-seleme'
  },
  {
    id: 'hafsa',
    name: 'Hz. Hafsa bint Ömer',
    nameAr: 'حفصة بنت عمر',
    epithet: 'Ümmü’l-Mü’minîn · Hârisetü’l-Mushaf (İlk Mushaf’ın Emanetçisi)',
    category: 'hanim',
    tags: ['Müminlerin Annesi', 'Kur’an’ın Korunması', 'Okuryazarlık', 'İbadet'],
    lifespan: 'M. 605 – H. 45 / M. 665 (Medine)',
    conversion: 'Babası Hz. Ömer’le birlikte Mekke döneminde',
    tribe: 'Kureyş — Benî Adî (Hz. Ömer’in kızı)',
    oneLiner: 'Mekke’nin nadir okuryazar hanımlarından biri; çok namaz kılıp oruç tutmasıyla Cebrâil’in (a.s.) övgüsüne eren ve ümmetin ilk resmî Mushaf’ını yıllarca güvenle muhafaza eden Müminlerin Annesi.',
    quote: {
      text: 'Hafsa çok oruç tutan, geceleri çok namaz kılan bir hanımdır ve cennette de senin eşindir.',
      context: 'Cebrâil’in (a.s.) Hz. Hafsa’nın ibadet ve takvasına şahitlik eden meşhur rivayeti'
    },
    sections: {
      lifeAndIslam:
        'Hz. Ömer’in büyük kızı olan Hz. Hafsa, Nübüvvet’ten beş yıl önce Mekke’de doğdu. İlk eşi Huneys b. Huzâfe ile birlikte önce Habeşistan’a, ardından Medine’ye hicret etti. Huneys’in Bedir’den sonra aldığı yaralar sebebiyle şehit düşmesi üzerine genç yaşta dul kaldı; babası Hz. Ömer kızını Hz. Osman ve Hz. Ebû Bekir’e teklif ettiyse de onların sessiz kalmasının ardından Resûlullah (s.a.v.) “Hafsa’yı Osman’dan daha hayırlısı alacak” buyurarak Hicrî 3’te bizzat onunla evlendi.\n\nO dönemde okuma-yazma bilen çok az sayıdaki hanımdan biriydi; Resûlullah (s.a.v.), meşhur hanım muallime Şifâ bint Abdullah’tan ona güzel yazı ve nemle rukyesi öğretmesini bizzat rica etti.',
      historicalRole:
        'İslam medeniyeti tarihindeki en hayati rolü **Kur’an-ı Kerîm’in korunmasındaki emanetçiliği**dir. Hz. Ebû Bekir döneminde Zeyd b. Sâbit eliyle iki kapak arasına alınan ümmetin ilk resmî Mushaf’ı önce Hz. Ebû Bekir’in, ardından Hz. Ömer’in yanında muhafaza edildi. Hz. Ömer şehit olurken bu paha biçilmez emaneti okuryazarlığı, hafızlığı ve güvenilirliği sebebiyle kızı Hz. Hafsa’ya teslim etti.\n\nHz. Osman döneminde Mushafların çoğaltılması (istinsah) kararı alındığında, heyet bizzat Hz. Hafsa’nın titizlikle sakladığı bu ana nüshayı ödünç alıp çoğalttı ve işlem bitince tekrar ona iade etti.',
      scholarlyLegacy:
        'Hz. Hafsa’dan 60 hadis rivayet edilmiştir; kardeşi Abdullah b. Ömer, yeğeni Hamza ve Sâlim b. Abdullah başta olmak üzere büyük fakihler ondan ibadet, oruç ve gece namazı konularında hadis aktarmışlardır. Tahrîm sûresinin ilk âyetlerinin nüzul sürecinde aile içi iletişim ve sır saklama adabına dair fıkhî hükümlerin şekillenmesine vesile olmuştur.',
      characterAndLegacy:
        'Babası Hz. Ömer’e benzeyen açık sözlü, keskin zekâlı ve hak bildiğini söylemekten çekinmeyen güçlü bir karaktere sahipti; buna karşılık gündüzlerini oruçla, gecelerini namaz ve Kur’an tilavetiyle geçiren derin bir abidedir. Hicrî 45 yılında altmış yaşlarında Medine’de vefat etti; cenazesini Medine valisi Mervân kıldırdı, kardeşi İbn Ömer ve yeğenleri tarafından Bakî’ye defnedildi.'
    },
    milestones: [
      { period: 'H. 3 / M. 625', title: 'Resûlullah (s.a.v.) ile Evliliği', detail: 'Hz. Ömer’in kızı olarak Müminlerin Annesi oldu ve okuryazarlığını geliştirdi.' },
      { period: 'H. 23 / M. 644', title: 'Ana Mushaf’ın Emanetçisi', detail: 'Hz. Ömer’in vasiyetiyle ümmetin ilk resmî Mushaf’ını koruma görevini üstlendi.' },
      { period: 'H. 25–30', title: 'Mushafların Çoğaltılmasına Kaynaklık', detail: 'Muhafaza ettiği ana Mushaf, Hz. Osman’ın istinsah heyetinin temel kaynağı oldu.' },
      { period: 'H. 45 / M. 665', title: 'Medine’de Vefatı', detail: 'İbadet ve ilimle geçen bir ömrün ardından Bakî kabristanına defnedildi.' }
    ],
    hadithSearchTerms: ['Hafsa', 'حفصة'],
    relatedIds: ['omer', 'abdullah-bin-omer', 'aise', 'osman', 'zeyd-bin-sabit'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'hafsa'
  },
  {
    id: 'sumeyye',
    name: 'Hz. Sümeyye bint Hubbât',
    nameAr: 'سمية بنت خباط',
    epithet: 'İslam’ın İlk Şehidi · Yâsir Ailesinin Direniş Annesi',
    category: 'hanim',
    tags: ['İlk Şehit', 'Sabır', 'Mekke İşkencesi', 'Yâsir Ailesi', 'Tevhid'],
    lifespan: 'M. ~550 – M. 615 (Mekke)',
    conversion: 'İlk 7 Müslümandan biri',
    tribe: 'Benî Mahzûm’un âzatlısı (Ammâr b. Yâsir’in annesi)',
    oneLiner: 'İslam tarihinde imanı uğruna canını veren ilk şehit; ileri yaşına ve korumasızlığına rağmen Ebû Cehil’in işkenceleri karşısında tek adım geri atmayan izzet sembolü.',
    quote: {
      text: 'Sabredin ey Yâsir ailesi! Şüphesiz sizin buluşma yeriniz cennettir.',
      context: 'Mekke’nin kızgın Ebtah kumlarında işkence görürlerken Resûlullah’ın (s.a.v.) verdiği ebedî müjde'
    },
    sections: {
      lifeAndIslam:
        'Aslen Benî Mahzûm’un ileri gelenlerinden Ebû Huzeyfe’nin cariyesi olan Sümeyye, Yemen’den Mekke’ye gelip onların himayesine giren Yâsir b. Âmir ile evlendi; oğulları Ammâr doğunca efendisi onu hürriyetine kavuşturdu. İslam daveti başladığında kabile koruması bulunmayan bu mütevazı aile hiç tereddüt etmeden iman etti ve İbn Mes‘ûd’un aktardığına göre Mekke’de İslam’ı açıktan ilan eden ilk yedi kişi arasında yer aldı.\n\nGüçlü kabilelere mensup Müslümanlara kolay kolay dokunamayan müşrikler, bütün öfkelerini Sümeyye, Yâsir ve Ammâr gibi himayesiz müminlerin üzerine boşalttılar.',
      historicalRole:
        'Öğle güneşinin kavurduğu Mekke taşlıklarında demir zırhlar giydirilerek saatlerce bırakılan Sümeyye, ileri yaşına ve zayıf bedenine rağmen küfür sözü söylemeyi ve putları övmeyi kesin bir izzetle reddetti. Resûlullah (s.a.v.) yanlarından geçip onlara cenneti müjdeledikçe imanları daha da bilendi. Sonunda Ebû Cehil öfkeye kapılıp elindeki mızrakla onu şehit etti; böylece İslam tarihinin **ilk şehidi** bir kadın oldu. Hemen ardından eşi Yâsir de aynı işkence meydanında can vererek ikinci şehit oldu.',
      scholarlyLegacy:
        'Siyer, tabakât ve tefsir kaynaklarında Yâsir ailesinin direnişi, özellikle Nahl 106 (ikrah/baskı altında ruhsat) ile azîmet (ölüm pahasına sebat) arasındaki fıkhî ve ahlâkî farkın en çarpıcı örneği olarak işlenir. Sümeyye ile Yâsir azîmeti seçerek şehit olmuş, oğulları Ammâr ise ruhsat hükmünün inmesine vesile olmuştur.',
      characterAndLegacy:
        'Bedir Savaşı’nda Ebû Cehil öldürüldüğünde Resûlullah (s.a.v.) Ammâr b. Yâsir’e dönüp “Allah annenin katilini öldürdü!” buyurarak bu büyük şehide olan vefasını gösterdi. İslam’ın ilk şehidinin kabile gücü olmayan yaşlı bir hanım olması, bu dinin güçle değil vicdan hürriyeti ve iman kararlılığıyla kök saldığının ebedî kanıtıdır.'
    },
    milestones: [
      { period: 'M. 610–612', title: 'İslam’ı Açıktan İlan Eden İlk Yedi Kişi', detail: 'Eşi Yâsir ve oğlu Ammâr ile birlikte Mekke’de tevhidi açıktan ilan etti.' },
      { period: 'M. 614–615', title: 'Ebtah Kumlarında Sabır İmtihanı', detail: 'Ağır işkencelere direnerek Resûlullah’ın (s.a.v.) cennet müjdesine mazhar oldu.' },
      { period: 'M. 615', title: 'İslam Tarihinin İlk Şehidi', detail: 'Ebû Cehil’in mızrağıyla şehit edilerek tarihe ilk şehit olarak geçti.' }
    ],
    hadithSearchTerms: ['Sümeyye', 'Ammâr', 'سمية'],
    relatedIds: ['ammar-bin-yasir', 'bilal-i-habesi', 'hatice', 'suheyb-i-rumi'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'sumeyye-bint-hubbat'
  },
  {
    id: 'nesibe-bint-kab',
    name: 'Hz. Nesîbe bint Kâ‘b (Ümmü Umâre)',
    nameAr: 'نسيبة بنت كعب (أم عمارة)',
    epithet: 'Uhud’un Hanım Kahramanı · İkinci Akabe’nin İki Hanımından Biri',
    category: 'hanim',
    tags: ['Ensar', 'Uhud Kahramanı', 'Akabe Biatı', 'Yemâme', 'Cesaret'],
    lifespan: 'M. ~580 – H. 13+ (Medine)',
    conversion: 'İkinci Akabe Biatı (Hicret’ten önce)',
    tribe: 'Hazrec — Benî Neccâr (Ensar)',
    oneLiner: 'Uhud’da saflar dağılınca su kırbasını bırakıp kılıç ve kalkanla Resûlullah’ı (s.a.v.) koruyan, on iki yara alıp Peygamber’den cennet komşuluğu duası kazanan eşsiz ensar hanımı.',
    quote: {
      text: 'Uhud günü sağıma baksam, soluma baksam onu önümde benim için çarpışırken gördüm!',
      context: 'Hz. Peygamber’in (s.a.v.) Ümmü Umâre’nin Uhud’daki kahramanlığı hakkındaki meşhur şahitliği'
    },
    sections: {
      lifeAndIslam:
        'Medineli Hazrec kabilesinin Benî Neccâr kolundan olan Nesîbe bint Kâ‘b (meşhur künyesiyle Ümmü Umâre), Hicret’ten önce Mekke’ye gelip İkinci Akabe Biatı’nda Resûlullah’a (s.a.v.) bizzat söz veren yetmiş beş kişilik heyetteki iki hanım sahabeden biriydi. Eşi Zeyd b. Âsım ve oğulları Habîb ile Abdullah’la birlikte İslam’a gönülden bağlı kahraman bir aile kurdu.',
      historicalRole:
        'Uhud Savaşı’na yaralılara su dağıtmak ve pansuman yapmak amacıyla çıkmıştı. Ancak okçular tepesinin terk edilmesiyle müşrikler Resûlullah’ın (s.a.v.) etrafını sarınca su kırbasını kenara koydu; eline bir kılıç ve kalkan alıp oğullarıyla birlikte Peygamber’e canlı siper oldu. İbn Kamîe adlı zırhlı müşrik Peygamber’e saldırınca onunla göğüs göğüse çarpıştı ve omzundan bir yıl boyunca iyileşmeyen derin bir kılıç yarası dâhil toplam on iki yara aldı. Resûlullah (s.a.v.) onun yaralandığını görünce oğluna “Annenin yarasını sar! Allah sizin ailenize bereket versin; senin annenin makamı filan ve filan yiğitten daha üstündür!” buyurdu.\n\nArdından Hudeybiye (Rıdvan Biatı), Hayber, Umretü’l-Kaza ve Huneyn gazvelerine de katıldı. Hz. Ebû Bekir döneminde yalancı peygamber Müseylime’ye elçi giden oğlu Habîb işkenceyle şehit edilince, ilerlemiş yaşına rağmen Yemâme Savaşı’na katıldı; on bir yara daha aldı ve bir kolunu kaybetti.',
      scholarlyLegacy:
        'Ümmü Umâre, hem İslam’da kadınların toplumsal ve tarihî sorumluluk sahasındaki yerinin canlı delili hem de Ahzâb 35. âyetinin (“Müslüman erkekler ve Müslüman kadınlar…”) iniş sebeplerinden biri olarak klasik tefsirlerde zikredilen önemli bir isimdir. Kendisinden doğrudan aktarılan birkaç hadis rivayeti ve Uhud şahitliği siyer kitaplarının (İbn Hişâm, Vâkıdî, İbn Sa‘d) temel pasajları arasındadır.',
      characterAndLegacy:
        'Uhud’da kanlar içindeyken Resûlullah’a (s.a.v.) “Ey Allah’ın Resûlü, Allah’a dua et de cennette sana komşu olalım!” demiş, Peygamber Efendimiz de “Allah’ım, onları cennette bana arkadaş kıl!” diye dua etmiştir; Ümmü Umâre bu duadan sonra “Artık dünyada başıma ne gelirse gelsin hiç aldırmam!” demiştir. Hz. Ebû Bekir ve Hz. Ömer halifelikleri boyunca onu bizzat ziyaret eder, Medine’ye gelen en kıymetli hediyeleri “Buna herkesten çok Ümmü Umâre layıktır” diyerek ona gönderirlerdi.'
    },
    milestones: [
      { period: 'M. 622', title: 'İkinci Akabe Biatı', detail: 'Medine’yi Resûlullah’a (s.a.v.) açan tarihî heyetteki iki hanım sahabeden biri oldu.' },
      { period: 'H. 3 / M. 625', title: 'Uhud Destanı ve Cennet Duası', detail: 'On iki yara alarak Resûlullah’ı (s.a.v.) korudu ve cennet komşuluğu duası aldı.' },
      { period: 'H. 6–8', title: 'Rıdvan Biatı, Hayber ve Huneyn', detail: 'Müslümanların en kritik seferlerinde ön saflarda hizmet etti.' },
      { period: 'H. 12 / M. 633', title: 'Yemâme Savaşı', detail: 'İleri yaşında Müseylime’ye karşı savaşıp bir kolunu Allah yolunda feda etti.' }
    ],
    hadithSearchTerms: ['Ümmü Umâre', 'Nesîbe', 'أم عمارة'],
    relatedIds: ['esma-bint-ebi-bekir', 'musab-bin-umeyr', 'ebu-ducane', 'halid-bin-velid', 'sumeyye'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'nesibe-bint-kab'
  },
  {
    id: 'esma-bint-ebi-bekir',
    name: 'Hz. Esmâ bint Ebî Bekir',
    nameAr: 'أسماء بنت أبي بكر',
    epithet: 'Zâtü’n-Nitâkayn (İki Kuşaklı · Hicret Kahramanı)',
    category: 'hanim',
    tags: ['Hicret Kahramanı', 'İlk Muhacir Annesi', 'Cesaret', '58 Hadis'],
    lifespan: 'M. 595 – H. 73 / M. 692 (Mekke)',
    conversion: 'İlk 18 Müslümandan biri',
    tribe: 'Kureyş — Benî Teym (Hz. Ebû Bekir’in büyük kızı)',
    oneLiner: 'Sevr Mağarası’na gece karanlığında erzak taşıyan “Zâtü’n-Nitâkayn”, Medine’de doğan ilk muhacir bebeğin annesi ve yüz yaşında bile zulme boyun eğmeyen izzet abidesi.',
    quote: {
      text: 'Koyun kesildikten sonra derisinin yüzülmesi ona acı vermez; eğer hak üzere olduğunu biliyorsan zilletle teslim olma, sabret oğlum!',
      context: 'Yüz yaşına yaklaşmış ve gözleri görmez hâldeyken oğlu Abdullah b. Zübeyr’e Haccâc kuşatması öncesi verdiği tarihî cesaret dersi'
    },
    sections: {
      lifeAndIslam:
        'Hz. Ebû Bekir’in büyük kızı, Hz. Âişe’nin ablası ve Zübeyr b. Avvâm’ın eşi olan Hz. Esmâ, İslam’a ilk giren on sekiz kişiden biriydi. Hicret gecesinde Resûlullah (s.a.v.) ve babası Sevr Mağarası’nda gizlenirken hazırladığı azık torbasını bağlayacak ip bulamayınca kendi kuşağını ortadan ikiye böldü; bunun üzerine Peygamber Efendimiz ona cennette iki kuşak müjdeleyerek “Zâtü’n-Nitâkayn” (iki kuşaklı) unvanını verdi.\n\nÜç gece boyunca karanlıkta sarp Sevr Dağı’na tırmanıp yemek ulaştırdı; Ebû Cehil evlerini basıp babasının yerini sorarak yüzüne şiddetli bir tokat attığında bile tek kelime sır vermedi. Babası bütün parasını hicrete götürünce endişelenen görme engelli dedesi Ebû Kuhâfe’yi, keseye taş doldurup üzerini bezle örterek “Bize çok mal bıraktı” diye teskin edecek kadar zeki ve dirayetliydi.',
      historicalRole:
        'Hamile hâlde Mekke’den Medine’ye hicret etti ve Kubâ’da oğlu Abdullah b. Zübeyr’i dünyaya getirdi. O günlerde Medine’deki bazı kimseler “Müslümanlara büyü yapıldı, artık çocukları olmayacak” söylentisi yaymıştı; Abdullah’ın doğumu bütün Medine’yi tekbirlerle coşturdu ve Resûlullah (s.a.v.) bebeğe ilk hurmayı (tahnîk) bizzat verdi. Medine’de yoksulluk günlerinde eşine destek olmak için kilometrelerce uzaktaki araziden başının üzerinde hurma çekirdekleri taşıyıp çalıştı.\n\nEşi Zübeyr b. Avvâm’la birlikte Yermük Savaşı’nda cephe gerisinde bulundu. İlerleyen yaşlarında büyük bir dirayetle evlatlarını yetiştirdi; oğlu Abdullah b. Zübeyr Hicaz’da halife ilan edilip Haccâc tarafından Mekke’de kuşatıldığında, yüz yaşına yaklaşmış kör bir anne olarak oğluna zulme boyun eğmeme öğüdü verdi ve şehadetinin ardından Haccâc’ın karşısına çıkıp yüzüne hakikati haykırdı.',
      scholarlyLegacy:
        'Hz. Esmâ, 58 hadis rivayet etmiştir; bunların 22’si Sahîh-i Buhârî ve Sahîh-i Müslim’de yer alır. Özellikle gayrimüslim annesi Kuteyle hediyelerle ziyaretine geldiğinde Resûlullah’a (s.a.v.) “Annemle ilgileneyim mi?” diye sorması üzerine Peygamber’in “Evet, annene iyilik ve sıla-i rahim yap!” buyurması (Mümtehine 60/8 âyetiyle bağlantılı olarak), İslam’da gayrimüslim akrabalara iyilik hukukunun temel delilidir. Ayrıca oğlu **Urve b. Zübeyr** (siyer ve fıkıh imamı) ile torunu Hişâm b. Urve, ondan doğrudan hadis ve siyer nakletmiştir.',
      characterAndLegacy:
        'Bütün ömrü boyunca tek bir dişi bile düşmeden, aklı ve hafızası dipdiri kalarak yüz yaşına kadar yaşadı. Cömertliğiyle tanınırdı; kızlarına ve torunlarına “Elinizde biriktirmeyin, infak edin ki Allah da size bereket versin” diye vasiyet ederdi. Oğlu Abdullah’ın şehadetinden sadece birkaç gün sonra Hicrî 73’te Mekke’de vefat etti.'
    },
    milestones: [
      { period: 'H. 1 / M. 622', title: 'Sevr Mağarası ve “Zâtü’n-Nitâkayn”', detail: 'Gece karanlığında mağaraya erzak taşıyıp Ebû Cehil’e karşı sır vermedi.' },
      { period: 'H. 1 / M. 622', title: 'İlk Muhacir Bebeğin Doğumu', detail: 'Kubâ’da Abdullah b. Zübeyr’i doğurarak Medine’ye büyük sevinç yaşattı.' },
      { period: 'H. 8 / M. 630', title: 'Gayrimüslim Anneye İyilik Hükmü', detail: 'Sorduğu soru üzerine sıla-i rahmin evrensel hükmünü ümmete miras bıraktı.' },
      { period: 'H. 73 / M. 692', title: 'Haccâc’a Karşı Tarihî Duruş ve Vefatı', detail: 'Yüz yaşında hakikati haykırdı ve oğlundan kısa süre sonra Mekke’de vefat etti.' }
    ],
    hadithSearchTerms: ['Esmâ bint Ebî Bekir', 'Esma', 'أسماء بنت أبي بكر'],
    relatedIds: ['ebu-bekir', 'aise', 'zubeyr-bin-avvam', 'nesibe-bint-kab'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'esma-bint-ebu-bekir'
  },

  // --- KOMUTANLAR & KAHRAMANLAR (İlk 2: Hâlid b. Velîd & Hz. Hamza) ---
  {
    id: 'halid-bin-velid',
    name: 'Hâlid b. Velîd',
    nameAr: 'خالد بن الوليد',
    epithet: 'Seyfullah (Allah’ın Kılıcı · Yenilgisiz Başkomutan)',
    category: 'komutan',
    tags: ['Seyfullah', 'Mûte', 'Mekke Fethi', 'Yemâme', 'Irak & Şam Fetihleri', 'Yermük'],
    lifespan: 'M. 592 – H. 21 / M. 642 (Humus / Suriye)',
    conversion: 'Hicretin 8. yılı başı (Safer ayı — Amr b. Âs ve Osman b. Talha ile)',
    tribe: 'Kureyş — Benî Mahzûm',
    oneLiner: 'Hayatı boyunca girdiği hiçbir meydan savaşını kaybetmeyen, Mûte’de “Seyfullah” unvanını alan, Irak ve Şam fetihlerinin mimarı ve nefis terbiyesiyle de örnek olan büyük askerî deha.',
    quote: {
      text: 'Şu kadar savaşa girdim; bedenimde kılıç, ok ya da mızrak yarası olmayan tek bir karış yer yok. Şimdi ise deve gibi yatağımda ölüyorum; korkakların gözü uyku görmesin!',
      context: 'Hicrî 21’de Humus’ta vefat döşeğinde şehit olamamanın hüznüyle söylediği ölümsüz sözü'
    },
    sections: {
      lifeAndIslam:
        'Mekke’nin askerî liderliğiyle meşhur Benî Mahzûm kolunun reisi Velîd b. Mugîre’nin oğlu olan Hâlid, çocukluğundan itibaren binicilik, kılıç ve savaş stratejisi içinde yetişti. Müslüman olmadan önce Uhud’da Kureyş süvarilerini yöneterek okçular tepesinin terk edilmesinden yararlanmış, Hendek ve Hudeybiye’de de Kureyş’in öncü süvari komutanlığını yapmıştı.\n\nAncak Hudeybiye sonrası Kureyş’in artık hakikate karşı duramayacağını ve İslam’ın galip geleceğini keskin aklıyla idrak etti. Kardeşi Velîd’in bıraktığı mektubun da tesiriyle Hicrî 8. yılın başında kendi iradesiyle yola çıktı; yolda Amr b. Âs ve Kâbe anahtarcısı Osman b. Talha ile buluşup Medine’ye ulaştı. Resûlullah (s.a.v.) onu “Senin gibi bir aklın sonunda sadece hayra ulaşacağını zaten biliyordum” diyerek kucakladı ve geçmiş günahlarının bağışlanması için dua etti.',
      historicalRole:
        'Müslüman oluşundan sadece birkaç ay sonra katıldığı **Mûte Savaşı**’nda (H. 8) üç bin kişilik İslam ordusu yüz bin kişilik Bizans-Gassânî kuvvetiyle karşılaştı. Sırayla Zeyd b. Hârise, Ca‘fer b. Ebî Tâlib ve Abdullah b. Revâha şehit düşünce askerler sancağı Hâlid’e verdi. Elinde dokuz kılıç kırılan Hâlid, gece karanlığında sağ-sol kanatlar ile öncü-artçı birliklerin yerini ve sancaklarını değiştirerek düşmana yeni takviye gelmiş izlenimi verdi ve orduyu imhadan kurtarıp Medine’ye getirdi; o gün bizzat Resûlullah (s.a.v.) tarafından **“Seyfullah” (Allah’ın Kılıcı)** ilan edildi.\n\nMekke Fethi’nde sağ kanat komutanı, Huneyn ve Tebük’te öncü komutan olarak görev aldı; Dûmetülcendel hâkimi Ükeydir’i esir alıp barışa bağladı. Hz. Ebû Bekir’in hilafetinde Ridde harplerinin (Büzâha ve kanlı Yemâme Savaşı) kilit komutanı oldu. Ardından Irak’a geçip Zâtüsselâsil (Kâzıme), Velîce, Ülleys, Hîre ve Enbâr zaferleriyle Sâsânî sınırını yardı. Hz. Ebû Bekir’in acil emriyle sadece on sekiz günde susuz Semâve Çölü’nü (develere su içirip yolda keserek) aşan efsanevi çöl yürüyüşüyle Şam cephesine yetişti; Ecnâdeyn, Dımaşk ve nihayet Hicrî 15’te Bizans’ın Suriye’deki hâkimiyetini kesin olarak bitiren **Yermük Meydan Muharebesi**’ni dahiyane süvari manevralarıyla kazandı.',
      scholarlyLegacy:
        'Hâlid b. Velîd, askerî sahada bir ömür geçirdiği için kendisinden 18 hadis rivayet edilmiştir (İbn Abbâs, Kays b. Ebî Hâzim ve Câbir b. Semüre aracılığıyla). Buna karşılık İslam savaş hukuku, strateji (harp hilesi, lojistik, hızlı manevra) ve emre itaat disiplini konusunda klasik tarih ve siyer literatürünün (Taberî, İbn Kesîr, Vâkıdî, Zehebî) en kapsamlı incelenen komutanıdır. Ayrıca Resûlullah’ın (s.a.v.) Veda Haccı’nda tıraş olan saç tellerini teberrüken miğferinin içinde taşıması, sahabenin peygamber sevgisine dair klasik rivayetlerde sıkça zikredilir.',
      characterAndLegacy:
        'Hâlid’in askerî dehası kadar hayranlık uyandıran yönü nefis terbiyesidir. Şam cephesinin zafer sarhoşluğunda halkın zaferleri Allah’tan değil Hâlid’in şahsından bilmeye başlamasından endişe eden Hz. Ömer, onu başkomutanlıktan alıp yerine Ebû Ubeyde b. Cerrâh’ı atadı. Bu haber tam savaşın ortasında ulaştığında Hâlid en ufak bir küskünlük göstermeden sancağı devredip bir nefer gibi Ebû Ubeyde’nin emrinde savaşmaya devam etti ve “Ben Ömer için değil, Ömer’in Rabbi için savaşıyorum!” dedi.\n\nÖmrü boyunca girdiği yüzden fazla çarpışmada tek bir yenilgi tatmayan Hâlid, Hicrî 21’de Humus’ta vefat ettiğinde bütün mal varlığı atı, silahları ve bir hizmetçisinden ibaretti; bunları da Allah yolunda vakfetmişti. Haberi alan Hz. Ömer “Artık kadınlar Hâlid gibisini doğuramaz” diyerek derin üzüntüsünü dile getirdi.'
    },
    milestones: [
      { period: 'H. 8 / M. 629', title: 'İslam’a Girişi ve Mûte’de “Seyfullah”', detail: 'Kendi iradesiyle Müslüman oldu; birkaç ay sonra Mûte’de 3.000 kişilik orduyu kurtarıp “Allah’ın Kılıcı” unvanını aldı.' },
      { period: 'H. 8 / M. 630', title: 'Mekke Fethi ve Huneyn', detail: 'İslam ordusunun sağ kanat ve öncü süvari komutanı olarak görev yaptı.' },
      { period: 'H. 11–12', title: 'Ridde Harpleri ve Yemâme Zaferi', detail: 'Müseylime fitnesini bastırarak Arap yarımadasının birliğini sağladı.' },
      { period: 'H. 12–13', title: 'Irak Fetihleri ve Efsanevi Çöl Yürüyüşü', detail: 'Hîre ve Enbâr’ı fethetti; ardından 18 günde susuz Semâve Çölü’nü aşarak Şam’a yetişti.' },
      { period: 'H. 15 / M. 636', title: 'Yermük Meydan Zaferi', detail: 'Bizans ordusuna karşı İslam tarihinin en büyük meydan zaferlerinden birini kazandı.' },
      { period: 'H. 21 / M. 642', title: 'Humus’ta Vefatı', detail: 'Geride sadece atını ve silahlarını bırakarak Humus’ta vefat etti.' }
    ],
    hadithSearchTerms: ['Hâlid b. Velîd', 'Halid bin Velid', 'خالد بن الوليد'],
    relatedIds: ['ebu-bekir', 'omer', 'ebu-ubeyde', 'amr-bin-as', 'cafer-bin-ebi-talib', 'zeyd-bin-harise'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'halid-b-velid'
  },
  {
    id: 'hamza',
    name: 'Hz. Hamza b. Abdülmuttalib',
    nameAr: 'حمزة بن عبد المطلب',
    epithet: 'Seyyidü’ş-Şühedâ · Esedullah (Şehitlerin Efendisi · Allah’ın Aslanı)',
    category: 'komutan',
    tags: ['Şehitlerin Efendisi', 'Esedullah', 'İlk Sancaktar', 'Bedir', 'Uhud'],
    lifespan: 'M. 569 – H. 3 / M. 625 (Uhud / Medine)',
    conversion: 'Nübüvvetin 6. yılı (Hz. Ömer’den kısa süre önce)',
    tribe: 'Kureyş — Benî Hâşim (Resûlullah’ın amcası ve süt kardeşi)',
    oneLiner: 'Resûlullah’ın (s.a.v.) amcası ve süt kardeşi; Kâbe’de İslam’ı ilan ederek Mekke’de Müslümanlara güçlü bir kalkan olan, ilk sancaktar, Bedir’in aslanı ve Uhud’un “Şehitlerin Efendisi”.',
    quote: {
      text: 'Şehitlerin efendisi Hamza b. Abdülmuttalib’dir.',
      context: 'Hz. Peygamber’in (s.a.v.) amcasının şehadeti ve yüksek makamı hakkındaki sahih hadis-i şerifi'
    },
    sections: {
      lifeAndIslam:
        'Resûlullah’tan (s.a.v.) iki veya dört yaş büyük olan Hz. Hamza, hem amcası hem de Süveybe’den süt kardeşiydi. Kureyş’in en güçlü, en vakur genci ve cesur avcısı olarak bütün Mekke’nin çekindiği bir heybete sahipti.\n\nNübüvvetin altıncı yılında bir av dönüşü Kâbe’yi tavaf etmek üzereyken Abdullah b. Cüd‘ân’ın azatlısı ona koşup “Ebû Cehil’in Safâ’da yeğenin Muhammed’e neler yaptığını, nasıl hakaret ettiğini bir görseydin!” dedi. Öfkeyle Kâbe’ye yürüyüp meclisin ortasında yayıyla Ebû Cehil’in başını yardı ve “İşte ben de onun dinindeyim, onun söylediklerini söylüyorum; gücün yetiyorsa bana karşılık ver!” diye haykırdı. Başta hamiyet ve aile onuruyla atılan bu adım, o gece yaşadığı derin tefekkür ve Resûlullah’la (s.a.v.) görüşmesinin ardından sarsılmaz bir imana dönüştü.',
      historicalRole:
        'Hz. Hamza’nın —ve hemen ardından Hz. Ömer’in— İslam’a girmesiyle Mekke’de dengeler değişti; müşrikler artık Müslümanlara eskisi gibi pervasızca saldıramaz oldular. Medine’ye hicret edince Resûlullah (s.a.v.) onu Zeyd b. Hârise ile kardeş yaptı ve Hicrî 1. yıl Ramazan ayında İslam tarihinin **ilk beyaz sancağını** bağlayarak Sîfülbahr Seriyyesi’ne komutan tayin etti.\n\nBedir Savaşı’nın açılışındaki birebir çarpışmada (mübareze) Şeybe b. Rebîa’yı saf dışı bırakıp iki elinde kılıçla düşman saflarını yardı; göğsüne taktığı devekuşu tüyüyle savaş meydanında hemen tanınan “Allah’ın Aslanı” oldu. Hicrî 3’te Uhud Savaşı’nda da otuzdan fazla müşrik savaşçıyı saf dışı bırakarak destan yazarken, Cübeyr b. Mut‘im’in özgürlük vadettiği Habeşli mızrakçı Vahşî’nin pusu kurarak uzaktan attığı mızrakla şehit edildi.',
      scholarlyLegacy:
        'Hicretin henüz üçüncü yılında şehit düştüğü için rivayet literatüründe doğrudan râvi olarak değil, **siyer, megâzî ve menâkıb** kaynaklarının başkahramanı olarak yer alır. Uhud’da naaşına yapılan müsle (vücuduna zarar verilmesi) hadisesi üzerine Nahl sûresi 126–128. âyetler (“Eğer ceza verecekseniz size yapılanın misliyle verin; ama sabrederseniz şüphesiz sabredenler için bu daha hayırlıdır”) nazil olmuş ve İslam savaş hukukunda **müsle kesin olarak yasaklanmıştır**.',
      characterAndLegacy:
        'Resûlullah (s.a.v.) Uhud’da amcasının naaşını gördüğünde hayatının en derin acılarından birini yaşadı; “Hiçbir musibet beni senin kadar sarsmadı!” diyerek hırkasını üzerine örttü ve diğer Uhud şehitlerini de getirterek yetmiş iki kez cenaze namazı kıldı (her grup şehitle birlikte Hz. Hamza’nın namazını tekrarladı). Kız kardeşi Hz. Safiyye’nin büyük metaneti ve Resûlullah’ın (s.a.v.) her yıl Uhud şehitlerini ziyaret edip selam vermesiyle Hz. Hamza’nın kabri asırlardır Müslümanların en aziz ziyaretgâhlarından biri olmuştur.'
    },
    milestones: [
      { period: 'M. 616', title: 'Kâbe’de İslam’ı İlan Etmesi', detail: 'Ebû Cehil’in karşısına dikilip Mekke’de Müslümanlara büyük moral ve himaye sağladı.' },
      { period: 'H. 1 / M. 623', title: 'İslam’ın İlk Sancaktarı', detail: 'Sîfülbahr Seriyyesi’nde Resûlullah’ın (s.a.v.) bağladığı ilk sancağı taşıdı.' },
      { period: 'H. 2 / M. 624', title: 'Bedir Zaferi', detail: 'Savaşın açılış mübarezesini kazanıp iki kılıçla düşman saflarını yardı.' },
      { period: 'H. 3 / M. 625', title: 'Uhud’da Şehadeti ve “Seyyidü’ş-Şühedâ”', detail: 'Kahramanca çarpışırken Vahşî’nin mızrağıyla şehit oldu ve “Şehitlerin Efendisi” ilan edildi.' }
    ],
    hadithSearchTerms: ['Hamza', 'Hz. Hamza', 'حمزة بن عبد المطلب'],
    relatedIds: ['ali', 'musab-bin-umeyr', 'ebu-ducane', 'omer', 'zeyd-bin-harise'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'hamza'
  }
]
