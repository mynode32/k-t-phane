import type { MecelleArticle } from './types'

export const MECELLE_PART_1: MecelleArticle[] = [
  {
    no: 1,
    category: 'mukaddime',
    arabic: 'الْفِقْهُ: الْعِلْمُ بِالْمَسَائِلِ الشَّرْعِيَّةِ الْعَمَلِيَّةِ',
    translit: 'el-Fıkhu: el-İlmu bi’l-mesâili’ş-şer’iyyeti’l-ameliyye',
    ottoman: 'İlm-i fıkıh, mesâil-i şer’iyye-i ameliyyeyi bilmektir.',
    turkish: 'Fıkıh ilmi, insanın fiil ve davranışlarıyla ilgili şer’î (hukukî ve dinî) meseleleri bilmektir.',
    evidence: 'Tevbe 9/122 ("Dinde derin kavrayış / tefakkuh sahibi olmak") ve Buhârî, İlim 10 ("Allah kime hayır dilerse onu dinde fakîh kılar").',
    commentary:
      'Mecelle’nin giriş maddesi olan Madde 1, fıkıh ilmini tanımlar ve iki ana şubeye ayırır: İbâdât (ahiret ahkâmı) ve Muâmelât (dünya hayatına dair münâkehât, muâmelât ve ukûbât). Ali Haydar Efendi, fıkhın yalnızca teorik bilgi değil, pratik hayata yön veren amelî hükümleri kavramak olduğunu vurgular.',
    examples: {
      classic: 'Namazın rükünlerini bilmek ibâdât fıkhına; alım-satım (bey’), kira (icâre) ve kefalet hükümlerini bilmek muâmelât fıkhına girer.',
      modern: 'Bir sözleşmenin geçerlilik şartlarını, ticari borçların ödenme usulünü veya miras paylaşımını hukukî kurallara göre tespit etmek amelî fıkhın kapsamındadır.'
    },
    exception: 'İnanç esasları (akaid/kelâm) ve kalbî ahlâk disiplinleri doğrudan amelî fıkıh kanunlaştırmasının dışında tutulur.',
    related: [2, 14, 39]
  },
  {
    no: 2,
    category: 'niyet',
    arabic: 'الْأُمُورُ بِمَقَاصِدِهَا',
    translit: 'el-Umûru bi-makâsıdihâ',
    ottoman: 'Bir işten maksat ne ise hüküm ona göredir.',
    turkish: 'Bir iş ve davranışta amaç (niyet) ne ise hukukî ve dinî sonuç da ona göre belirlenir.',
    evidence: 'Sahîh-i Buhârî, Bed’ü’l-Vahy 1; Müslim, İmâre 155 ("Ameller ancak niyetlere göredir; herkese ancak niyet ettiği şey vardır").',
    commentary:
      'İslam hukukunun beş büyük küllî kâidesinden (Kavâid-i Hamse) birincisidir. Şeklen aynı görünen iki fiil, failin niyet ve maksadına göre tamamen farklı hükümler doğurur. Ahmed ez-Zerkâ, bu kâidenin hem ibadetlerde (farz-nâfile ayrımı) hem de muâmelâtta (emanet-gasp ayrımı, kinayeli sözlerin yorumu) temel ölçü olduğunu belirtir.',
    examples: {
      classic: 'Yerde bulduğu malı (lukata) sahibine geri vermek niyetiyle alan kişi "emîn" sayılır ve kusuru yoksa tazmin etmez; kendine mal etmek niyetiyle alan ise "gâsıb" sayılır ve telef olursa öder.',
      modern: 'Bir arkadaşının hesabına "borç" niyetiyle gönderilen para geri istenebilirken, "hediye/bağış" niyetiyle gönderilen para hibe hükmündedir.'
    },
    exception: 'Sözün açık ve kesin (sarîh) olduğu yerlerde gizli niyet beyanın önüne geçmez; ayrıca başkasının hakkına zarar veren fiillerde "iyi niyetliydim" savunması tazminatı kaldırmaz.',
    related: [3, 12, 60]
  },
  {
    no: 3,
    category: 'niyet',
    arabic: 'الْعِبْرَةُ فِي الْعُقُودِ لِلْمَقَاصِدِ وَالْمَعَانِي لَا لِلْأَلْفَاظِ وَالْمَبَانِي',
    translit: 'el-İbretu fi’l-ukûdi li’l-makâsıdi ve’l-meânî lâ li’l-elfâzi ve’l-mebânî',
    ottoman: 'Ukûdda itibar makâsıd ve meânîyedir; elfâz ve mebânîye değildir.',
    turkish: 'Sözleşmelerde kelimelerin dış kalıbına değil, tarafların gerçek maksat ve manasına itibar edilir.',
    evidence: 'Madde 2’nin akitler hukukundaki doğrudan uygulamasıdır; İslam hukukunda şekilcilik değil gerçek irade (rızâ) esastır (Nisâ 4/29).',
    commentary:
      'Madde 2 ile en çok karıştırılan kâidedir. Madde 2 tüm fiil ve ibadetleri kapsayan genel prensiptir; Madde 3 ise özellikle sözleşmelerde (akitlerde) tarafların kullandığı isimlendirme ile gerçek işlemin çatışması hâlini çözer. Bir sözleşmeye yanlış veya hileli bir ad konulsa bile hukuk, işlemin özüne bakarak hüküm verir.',
    examples: {
      classic: 'Bir kimse malını "şu kadar bedel karşılığında sana hibe ettim" dese, lafız "hibe" olsa da bedel şart koşulduğu için bu işlem hibe değil satım (bey’) akdi sayılır.',
      modern: 'Gerçekte faizli kredi veya kira olan bir sözleşmeye başlık olarak "danışmanlık protokolü" yazılması onun gerçek hukukî niteliğini değiştirmez; hâkim sözleşmenin özüne göre karar verir.'
    },
    exception: 'Vefâen satış (bey’ bi’l-vefâ) gibi özel hükümlerde ve evlilik (nikâh) gibi lafza sıkı bağlı akitlerde belirli sarîh ifadeler aranır.',
    related: [2, 12, 61, 62]
  },
  {
    no: 4,
    category: 'yakin',
    arabic: 'الْيَقِينُ لَا يَزُولُ بِالشَّكِّ',
    translit: 'el-Yakînu lâ yezûlü bi’ş-şekk',
    ottoman: 'Şek ile yakîn zâil olmaz.',
    turkish: 'Kesin olarak bilinen bir gerçek, sonradan ortaya çıkan şüphe ile ortadan kalkmaz.',
    evidence: 'Sahîh-i Müslim, Hayz 99 ("Biriniz karnında bir hareket hissedip abdesti bozuldu mu diye şüphe ederse, ses işitmedikçe veya koku duymadıkça mescitten çıkmasın").',
    commentary:
      'İslam hukukunun beş büyük kâidesinden ikincisidir. Yakîn, kesin bilgi ve sağlam delille sabit olan durumdur; şek ise tereddüttür. Güçlü olan (yakîn), zayıf olanla (şek) yıkılamaz. Bu kâide hem ibadetlerde vesveseyi keser hem de yargıda hukuk güvenliğini (masumiyet ve borçsuzluk karinesini) korur.',
    examples: {
      classic: 'Abdest aldığını kesin bilen kimse sonradan bozulup bozulmadığından şüphe ederse abdestli sayılır. Tersi durumda abdestsiz olduğunu bilip alıp almadığından şüphe ederse abdestsiz sayılır.',
      modern: 'Tapuda mülkiyeti kesin olarak bir kişiye ait görünen taşınmaz, karşı tarafın delilsiz "bana sattı galiba" iddiasıyla el değiştirmez.'
    },
    exception: 'Kesin bilgiye zıt yeni bir kesin delil (beyyine) veya ikrar ortaya çıkarsa önceki durum artık şüpheyle değil, yeni yakînle değişmiş olur.',
    related: [5, 6, 7, 8, 9, 10, 11]
  },
  {
    no: 5,
    category: 'yakin',
    arabic: 'الْأَصْلُ بَقَاءُ مَا كَانَ عَلَى مَا كَانَ',
    translit: 'el-Aslu bekâu mâ kâne alâ mâ kân',
    ottoman: 'Bir şeyin bulunduğu hal üzere kalması asıldır.',
    turkish: 'Bir durumun aksine delil bulunmadıkça mevcut hâlini koruduğu kabul edilir (İstıshâb).',
    evidence: 'Madde 4’ün (yakîn-şek) doğrudan fer’idir; fıkıh usulünde "istıshâb-ı hâl" deliline dayanır.',
    commentary:
      'Geçmişte varlığı kesin olarak sabit olan bir durumun, değiştiğine dair delil gelmedikçe hâlen devam ettiği varsayılır. Ali Haydar Efendi bu kâideyi özellikle kayıp kişi (mefkûd), vekâletin devamı ve alacak-borç ilişkilerinde temel dayanak olarak açıklar.',
    examples: {
      classic: 'Kaybolup kendisinden haber alınamayan (mefkûd) kişinin ölümüne hükmedilinceye kadar hayatta olduğu kabul edilir; malı mirasçılara paylaşılmaz.',
      modern: 'Geçerli bir kira sözleşmesinin feshedildiğine dair delil yoksa sözleşmenin yürürlükte kalmaya devam ettiği kabul edilir.'
    },
    exception: 'Değişikliği ispatlayan resmî belge, şahitlik veya ikrar sunulduğunda eski hâlin devamı karinesi sona erer.',
    related: [4, 6, 7, 10]
  },
  {
    no: 6,
    category: 'yakin',
    arabic: 'الْقَدِيمُ يُتْرَكُ عَلَى قِدَمِهِ',
    translit: 'el-Kadîmu yütraku alâ kıdemihî',
    ottoman: 'Kadîm, kıdemi üzere terk olunur.',
    turkish: 'Başlangıcı bilinmeyecek kadar eskiden beri meşrû biçimde süregelen hak ve düzen olduğu gibi bırakılır.',
    evidence: 'İstikrar ve hakların korunması ilkesi; Madde 5’in kadîm haklar alanındaki özel uygulamasıdır.',
    commentary:
      'Mecelle’de "kadîm", başlangıcını bilen kimsenin kalmadığı eski durum demektir. Eskiden beri var olan bir geçit hakkı, su yolu veya pencere hakkı, aksine hukukî bir engel yoksa meşrû bir sebebe dayanıyor kabul edilir ve bozulmaz.',
    examples: {
      classic: 'Bir tarlanın eskiden beri komşu araziden geçen sulama arkı veya geçit hakkı, komşu tarafından keyfî olarak kapatılamaz.',
      modern: 'On yıllardır kullanılan kadîm köy yolu veya ortak su kaynağı üzerindeki kullanım hakkı, sonradan gelen arsa sahibi tarafından tek taraflı engellenemez.'
    },
    exception: 'Madde 7 gereğince, eğer bu eski durum açık ve ağır bir zarar (zarar-ı fâhiş) üretiyorsa eski oluşu onu meşrû kılmaz; zarar giderilir.',
    related: [5, 7, 20]
  },
  {
    no: 7,
    category: 'yakin',
    arabic: 'الضَّرَرُ لَا يَكُونُ قَدِيمًا',
    translit: 'ed-Dararu lâ yekûnu kadîmen',
    ottoman: 'Zarar kadîm olmaz.',
    turkish: 'Haksız ve zararlı bir durum ne kadar eski olursa olsun hak kazanmaz, meşrû hâle gelmez.',
    evidence: 'Hadis-i şerif: "Lâ darara velâ dırâr" (Zarar vermek de zarara zararla karşılık vermek de yoktur) — Madde 6’nın sınırını çizer.',
    commentary:
      'Madde 6 ile birlikte okunmalıdır. Meşrû bir hakkın eski olması onu korur; ancak başkasının canına, malına veya kamuya açıkça zarar veren bir uygulama yüz yıllık bile olsa "eskiden beri böyleydi" denilerek sürdürülemez.',
    examples: {
      classic: 'Bir evin pis su gideri eskiden beri umumi yola veya komşunun kuyusuna akıyorsa, bu durum ne kadar eski olursa olsun derhâl kaldırılır.',
      modern: 'Yıllardır dereye kimyasal atık bırakan bir fabrika, "biz 30 yıldır buradayız" diyerek çevreye zarar vermeye devam edemez.'
    },
    exception: 'İnsanların kendi rızasıyla ve meşrû sınırlar içinde katlandığı hafif, örfen olağan durumlar zarar-ı fâhiş sayılmaz.',
    related: [6, 19, 20]
  },
  {
    no: 8,
    category: 'yakin',
    arabic: 'الْأَصْلُ بَرَاءَةُ الذِّمَّةِ',
    translit: 'el-Aslu berâetü’z-zimme',
    ottoman: 'Berâet-i zimmet asıldır.',
    turkish: 'İnsanın borçsuz ve suçsuz olması asıldır (Masumiyet ve borçsuzluk karinesi).',
    evidence: 'Sahîh-i Buhârî, Rehn 6; Tirmizî, Ahkâm 12 ("Delil getirmek davacıya, yemin ise inkâr eden davalıya düşer").',
    commentary:
      'Modern hukuktaki "masumiyet karinesi" ve "borçsuzluk karinesi"nin İslam hukukundaki kristal ifadesidir. Bir kimsenin borçlu, tazminat yükümlüsü veya suçlu olduğu ispat edilmedikçe zimmeti (sorumluluğu) temiz kabul edilir. İspat yükü daima iddia edene düşer.',
    examples: {
      classic: 'Bir kişi başkasının malını telef ettiğinde malın değeri konusunda ihtilaf çıkarsa, mal sahibi fazlasını ispatlayamadıkça tazmin edecek kişinin beyanı (az olan miktar) esas alınır.',
      modern: 'Bir alacak davasında alacaklı, karşı tarafın borçlu olduğunu sözleşme/dekont ile ispatlayamazsa davalı borçsuz sayılır.'
    },
    exception: 'Kişinin kendi ikrarı, kesin şahitlik/belge veya kanunî karine borcu sabit kıldığında berâet-i zimmet ortadan kalkar.',
    related: [4, 9, 76, 77]
  },
  {
    no: 9,
    category: 'yakin',
    arabic: 'الْأَصْلُ فِي الصِّفَاتِ الْعَارِضَةِ الْعَدَمُ',
    translit: 'el-Aslu fi’s-sıfâti’l-ârıdati’l-adem',
    ottoman: 'Sıfât-ı ârızada asl olan ademdir.',
    turkish: 'Sonradan ortaya çıkan (ârızî) niteliklerde asıl olan, onların yokluğudur.',
    evidence: 'Madde 4 ve Madde 8’in sıfatlar alanındaki uzantısıdır; varlık sonradan oluştuğu için ispat gerektirir.',
    commentary:
      'Eşya ve işlemlerde "asli sıfat" (sağlamlık, selâmet, bekâret, akıl sağlığı) ile "ârızî sıfat" (kusur/ayıp, kâr, kefalet, şart) ayrımı yapılır. Sonradan eklenen bir özelliğin varlığını iddia eden taraf bunu ispatlamak zorundadır.',
    examples: {
      classic: 'Mudârebe (emek-sermaye) ortaklığında kâr edilip edilmediğinde anlaşmazlık çıkarsa, kâr ârızî bir sıfat olduğundan asıl olan kârın yokluğudur; sermaye sahibi kâr edildiğini ispatlamalıdır.',
      modern: 'Satın alınan bir cihazın teslim sırasında zaten arızalı (ayıplı) olduğunu iddia eden taraf, ayıp ârızî sıfat olduğu için bunu ispatlar (tüketici lehine yasal süre karineleri saklıdır).'
    },
    exception: 'Sağlamlık ve akıl sağlığı gibi asli sıfatlarda tam tersi olarak "varlık" asıldır; onların yokluğunu iddia eden ispat eder.',
    related: [4, 8, 10, 11]
  },
  {
    no: 10,
    category: 'yakin',
    arabic: 'مَا ثَبَتَ بِزَمَانٍ يُحْكَمُ بِبَقَائِهِ مَا لَمْ يُوجَدْ دَلِيلٌ عَلَى خِلَافِهِ',
    translit: 'Mâ sebete bi-zemânin yuhkemu bi-bekâihî mâ lem yûced delîlün alâ hilâfihî',
    ottoman: 'Bir zamanda sabit olan şeyin hilâfına delil olmadıkça bekâsına hükmolunur.',
    turkish: 'Geçmişte belirli bir zamanda var olduğu kanıtlanan şeyin, değiştiğine dair delil yoksa devam ettiği kabul edilir.',
    evidence: 'İstıshâb prensibinin yargısal ispat kuralıdır; Madde 5’i tamamlar.',
    commentary:
      'Madde 5 genel bir kural koyarken Madde 10 bunu mahkeme ve ispat diline tercüme eder: Bir kimsenin mülkiyeti, borcu veya vekâleti belirli bir tarihte belgelenmişse, sonraki bir tarihte sona erdiği ispatlanmadıkça devam ediyor sayılır.',
    examples: {
      classic: 'Bir arazinin geçmişte bir şahsa ait olduğu sabit olduktan sonra, satıldığı veya bağışlandığı ispatlanmadıkça mülkiyetin onda devam ettiğine hükmedilir.',
      modern: 'Noterden verilmiş bir vekâletnamenin azledildiğine (iptal edildiğine) dair kayıt yoksa geçerliliğini koruduğu kabul edilir.'
    },
    exception: 'Süreli akitlerde (ör. 1 yıllık kira) sürenin dolması başlı başına bir değişim delilidir.',
    related: [4, 5, 11]
  },
  {
    no: 11,
    category: 'yakin',
    arabic: 'الْأَصْلُ إِضَافَةُ الْحَادِثِ إِلَى أَقْرَبِ أَوْقَاتِهِ',
    translit: 'el-Aslu idâfetü’l-hâdisi ilâ akrabi evkâtihî',
    ottoman: 'Bir emr-i hâdisin akreb-i evkâtına izâfeti asıldır.',
    turkish: 'Sonradan meydana gelen bir olayın zamanı tartışmalıysa, en yakın zamana ait olduğu kabul edilir.',
    evidence: 'Yakîn prensibinin zaman tayinindeki uygulamasıdır (en yakın zamanda varlığı kesindir, daha öncesi şüphelidir).',
    commentary:
      'Bir olayın ne zaman gerçekleştiği konusunda iki farklı tarih ileri sürülürse, daha eski tarihi iddia eden taraf fazladan bir zaman dilimi iddia ettiği için bunu ispat etmek zorundadır; ispat yoksa olay en yakın zamanda gerçekleşmiş sayılır.',
    examples: {
      classic: 'Bir kimse abdestini bozan bir iz (ör. necaset) görse ve ne zaman bulaştığını bilmese, en yakın vakte nispet edilir; önceki kıldığı namazları iâde etmez.',
      modern: 'Teslim alındıktan haftalar sonra ortaya çıkan fiziksel hasarın, teslimden önce oluştuğu ispatlanmadıkça en yakın zamanda (alıcı elindeyken) meydana geldiği kabul edilir.'
    },
    exception: 'Bilirkişi raporu veya açık karine olayın daha eski bir tarihte gerçekleştiğini gösteriyorsa o tarih esas alınır.',
    related: [4, 9, 10]
  },
  {
    no: 12,
    category: 'yakin',
    arabic: 'الْأَصْلُ فِي الْكَلَامِ الْحَقِيقَةُ',
    translit: 'el-Aslu fi’l-kelâmi’l-hakîkatü',
    ottoman: 'Kelâmda asl olan manâ-yı hakîkîdir.',
    turkish: 'Bir sözde asıl olan, kelimenin gerçek (sözlük/hukukî) anlamıdır; delil olmadan mecaza gidilmez.',
    evidence: 'Usûl-i fıkıh ve dilbilim ittifakı; sözün iletişimi ancak aslî manasıyla korunabilir.',
    commentary:
      'Bir sözleşmede, vasiyette veya vakıf senedinde geçen kelimeler önce gerçek anlamıyla yorumlanır. Ancak gerçek anlamın kastedilmesi imkânsız veya örfen terk edilmişse (Madde 61) mecaz anlama geçilir.',
    examples: {
      classic: 'Bir kimse malını "evlâdıma" vakfetse, hakiki mana öz çocuklarıdır; öz çocukları varken torunlar kendiliğinden dâhil edilmez.',
      modern: 'Bir sözleşmede "teslim tarihi" ifadesi, aksine özel bir tanım yapılmadıkça malın fiilen alıcıya verildiği gerçek günü ifade eder.'
    },
    exception: 'Hakiki mana imkânsız hâle geldiğinde (Madde 61) veya örf mecazı galip kıldığında mecaza itibar edilir.',
    related: [2, 3, 13, 60, 61]
  },
  {
    no: 13,
    category: 'yakin',
    arabic: 'لَا عِبْرَةَ لِلدَّلَالَةِ فِي مُقَابَلَةِ التَّصْرِيحِ',
    translit: 'Lâ ibrete li’d-delâleti fî mukâbeleti’t-tasrîh',
    ottoman: 'Tasrîh mukâbelesinde delâlete itibar yoktur.',
    turkish: 'Açık beyanın bulunduğu yerde, örtülü işarete veya zımni anlama itibar edilmez.',
    evidence: 'Açık irade (sarâhat), zayıf olan örtülü işaretten (delâlet) üstündür.',
    commentary:
      'Bir konuda kişi açıkça konuşmamışsa örf ve durumun gereğine (delâlete) bakılır. Fakat kişi iradesini açıkça beyan etmişse, artık durumdan çıkarılan varsayım geçersiz kalır.',
    examples: {
      classic: 'Bir eve misafir olan kişi, ev sahibinin masaya koyduğu bardağı delâleten kullanabilir; ama ev sahibi "bu bardağa dokunma" diye açıkça söylerse artık delâlet düşer.',
      modern: 'İşyerinde telefonun genel kullanıma açık görünmesi zımni izin sayılabilir; ancak yönetmelikte "kişisel görüşme yasaktır" yazılıysa açık yasak geçerlidir.'
    },
    exception: 'Açık beyan hukuka/şer’î emre aykırı ve geçersizse zaten hüküm doğurmaz.',
    related: [12, 67]
  },
  {
    no: 14,
    category: 'yakin',
    arabic: 'لَا مَسَاغَ لِلِاجْتِهَادِ فِي مَوْرِدِ النَّصِّ',
    translit: 'Lâ mesâğa li’l-ictihâdi fî mevridi’n-nass',
    ottoman: 'Mevrid-i nassda ictihada mesâğ yoktur.',
    turkish: 'Kur’an ve Sünnet’te açık ve kesin hükmün (nass) bulunduğu konuda içtihat yapılamaz.',
    evidence: 'Ahzâb 33/36 ("Allah ve Resûlü bir işe hüküm verdiği zaman mü’minlerin seçme hakkı yoktur").',
    commentary:
      'İçtihat, hakkında açık ve kesin nass bulunmayan veya yoruma açık (zannî) olan meselelerde yapılır. Sübutu ve delâleti kesin olan bir nass varken, akıl yürütme veya maslahat iddiasıyla onun zıddına hüküm verilemez.',
    examples: {
      classic: 'Miras payları, namaz vakitleri, faizin ve içkinin haramlığı kesin nass ile sabit olduğundan içtihatla değiştirilemez.',
      modern: 'Açık ve emredici bir kanun hükmünün bulunduğu yerde, hâkim şahsî yorumuna dayanarak kanunun açık metnine aykırı karar veremez.'
    },
    exception: 'Nassın sübutu veya delâleti yoruma açıksa (mücmel, müşterek, âmm-hâss), bu takdirde nassı anlamak için içtihat yapılır.',
    related: [1, 16, 39]
  },
  {
    no: 15,
    category: 'yakin',
    arabic: 'مَا ثَبَتَ عَلَى خِلَافِ الْقِيَاسِ فَغَيْرُهُ عَلَيْهِ لَا يُقَاسُ',
    translit: 'Mâ sebete alâ hilâfi’l-kıyâsi fe-gayruhû aleyhi lâ yukâs',
    ottoman: 'Alâ hilâfi’l-kıyâs sabit olan şey sâire makîsün aleyh olmaz.',
    turkish: 'Genel kurala istisna olarak (kıyasa aykırı) konulan bir hüküm genişletilip başka konulara kıyaslanamaz.',
    evidence: 'Hanefî fıkıh usulünün istihsan ve istisna sınırlama ilkesidir.',
    commentary:
      'Hukukta genel kuralın dışına çıkılarak zaruret veya özel nass sebebiyle tanınan istisnalar dar yorumlanır. İstisna üzerine yeni istisnalar inşa edilirse genel hukuk sistemi bozulur.',
    examples: {
      classic: 'Selem (peşin para ile vadeli ürün satışı) ve istisnâ’ (sipariş) akitleri, yok olan malın satışı yasağına istisna olarak câiz kılınmıştır; buna kıyasla tüm belirsiz (gararlı) satışlar câiz sayılamaz.',
      modern: 'Afet dönemine özel getirilen vergi veya süre istisnası, normal zamanlardaki başka yükümlülüklere kıyaslanarak genişletilemez.'
    },
    exception: 'İstisnanın illeti bizzat nass tarafından genelleştirilmişse kıyas değil nassın kapsamı uygulanır.',
    related: [14, 22, 23]
  },
  {
    no: 16,
    category: 'yakin',
    arabic: 'الِاجْتِهَادُ لَا يُنْقَضُ بِمِثْلِهِ',
    translit: 'el-İctihâdu lâ yunkadu bi-mislihî',
    ottoman: 'İctihad ile ictihad nakzolunmaz.',
    turkish: 'Bir içtihatla verilmiş kesinleşmiş karar, aynı kuvvetteki başka bir içtihatla bozulamaz.',
    evidence: 'Hz. Ömer’in (r.a.) meşhur sözü: "O günkü hükmümüz o günkü içtihadımıza, bugünkü hükmümüz bugünkü içtihadımıza göredir" (Müştereke meselesi).',
    commentary:
      'Hukukta kararlılık ve kesin hüküm (kaziyye-i muhkeme) güvenliğini sağlar. Bir hâkim meşrû bir içtihada dayanarak hüküm verdikten sonra başka bir hâkim (veya kendisi sonradan) farklı bir içtihada ulaşsa bile geçmişteki hüküm iptal edilmez; yeni içtihat sadece gelecek olaylara uygulanır.',
    examples: {
      classic: 'Kıbleyi araştırıp içtihadıyla bir yöne namaz kılan kişi, bir sonraki vakitte farklı bir yöne kanaat getirirse önceki namazını iâde etmez.',
      modern: 'Yargıtay’ın içtihat değişikliği yapması, önceki içtihada göre kesinleşmiş eski mahkeme kararlarını otomatik olarak geçersiz kılmaz.'
    },
    exception: 'Önceki karar açık bir nassa (Kur’an, mütevatir Sünnet veya icmâya) aykırı verilmişse o karar içtihat değil hata sayılır ve bozulur.',
    related: [14, 39]
  },
  {
    no: 17,
    category: 'mesakkat',
    arabic: 'الْمَشَقَّةُ تَجْلِبُ التَّيْسِيرَ',
    translit: 'el-Meşakkatü teclibü’t-teysîr',
    ottoman: 'Meşakkat teysîri celbeder.',
    turkish: 'Zorluk ve darlık, kolaylık ve ruhsatı beraberinde getirir.',
    evidence: 'Bakara 2/185 ("Allah sizin için kolaylık diler, zorluk dilemez"); Hac 22/78 ("Dinde size hiçbir güçlük yüklemedi").',
    commentary:
      'İslam hukukunun beş büyük küllî kâidesinden üçüncüsüdür. Olağanüstü güçlük hâllerinde (hastalık, sefer, ikrah, unutma, umûmü’l-belvâ) şeriat mükellefi bunaltmaz, ruhsat kapısını açar. Tüm kolaylaştırma hükümleri bu kâidenin meyvesidir.',
    examples: {
      classic: 'Yolcunun namazı kısaltması, hastanın oturarak namaz kılması, su bulamayanın teyemmüm yapması, oruç tutamayan hastanın kazaya bırakması.',
      modern: 'Mücbir sebep (deprem, ağır hastalık) hâlinde borç ödeme sürelerinin uzatılması veya sözleşme şartlarının uyarlanması.'
    },
    exception: 'İbadet ve hukukî yükümlülüklerin tabiatında bulunan normal, katlanılabilir gayret (ör. yazın oruç tutmak, sabah namazına kalkmak) ruhsat sebebi sayılan meşakkat değildir.',
    related: [18, 21, 22, 23, 24]
  },
  {
    no: 18,
    category: 'mesakkat',
    arabic: 'إِذَا ضَاقَ الْأَمْرُ اتَّسَعَ',
    translit: 'İzâ dâka’l-emru ittesea',
    ottoman: 'Bir iş dîk oldukta müttesi’ olur.',
    turkish: 'Bir iş daralıp zorlaştığında çözüm alanı genişler (ruhsat açılır); genişleyince tekrar asıl kurala dönülür.',
    evidence: 'İmam Şâfiî ve Hanefî usûlcülerin müşterek ifadesi; Madde 17’nin dinamik formülüdür.',
    commentary:
      'Zorluk arttıkça hukukun esnekliği artar. Bu kâidenin ikizi de şudur: "Bir iş genişlediğinde daralır" (İzâ ittesea dâka) — yani zorluk ortadan kalkınca geçici ruhsat biter ve normal kural geri gelir.',
    examples: {
      classic: 'Borçlunun borcunu tek seferde ödemesi imkânsız hâle gelirse taksitlendirme veya mühlet tanınır; durumu düzelince normal ödeme yükümlülüğü devam eder.',
      modern: 'Olağanüstü hâlde uzaktan/dijital yöntemlerle yapılan işlemlerin geçerli sayılması, normalleşince yeniden standart prosedüre dönülmesi.'
    },
    exception: 'Genişleme (ruhsat) kesinlikle zaruret miktarını aşamaz (Madde 22).',
    related: [17, 21, 22, 23]
  },
  {
    no: 19,
    category: 'zarar',
    arabic: 'لَا ضَرَرَ وَلَا ضِرَارَ',
    translit: 'Lâ darara velâ dırâr',
    ottoman: 'Zarar ve mukâbele bi’z-zarar yoktur.',
    turkish: 'Başkasına zarar vermek de, zarara zararla karşılık vermek (intikam almak) de yasaktır.',
    evidence: 'Hadis-i şerif: İbn Mâce, Ahkâm 17; Muvatta, Akdiye 31 (İslam hukukunun en meşhur cevâmiu’l-kelim hadislerindendir).',
    commentary:
      'Doğrudan Peygamber Efendimiz’in (s.a.v.) lafzıyla Mecelle’ye girmiş bir kâidedir. "Darar" ilk olarak başkasını zarara uğratmak, "dırâr" ise zarara misilleme olarak karşı tarafa zarar vermektir. Kişi kendi hakkını bizzat zarar vererek değil, meşrû yargı ve tazmin yoluyla alır.',
    examples: {
      classic: 'Komşusunun hayvanı kendi tarlasına zarar veren kişi, misilleme olarak komşusunun hayvanını yaralayamaz; tazminat talep eder.',
      modern: 'Aracına çarpıp kaçan kişinin arabasını bulup çizmek "mukâbele bi’z-zarar" olup yasaktır; hukukî yoldan tazminat istenir.'
    },
    exception: 'Meşrû müdafaa (nefsi veya malı o anki saldırıdan ölçülü biçimde koruma) ve devletin meşrû cezalandırması bu yasağın dışındadır.',
    related: [20, 25, 26, 27, 28, 30]
  },
  {
    no: 20,
    category: 'zarar',
    arabic: 'الضَّرَرُ يُزَالُ',
    translit: 'ed-Dararu yüzâl',
    ottoman: 'Zarar izâle olunur.',
    turkish: 'Meydana gelen her türlü zarar ortadan kaldırılır ve telâfi edilir.',
    evidence: 'Madde 19’daki "Lâ darara velâ dırâr" hadisi ve Bakara 2/231 ("Onlara zarar vermek için tutmayın").',
    commentary:
      'İslam hukukunun beş büyük küllî kâidesinden dördüncüsüdür. Madde 19 zararın oluşmasını baştan yasaklar; Madde 20 ise buna rağmen zarar oluşmuşsa onun mutlaka giderileceğini (tazminat, ayıp muhayyerliği, haksız fiilin durdurulması, hacir) hükme bağlar. Şuf’a (önalım) hakkı, ayıplı malın iadesi ve tazminat hukukunun tamamı bu kâideye dayanır.',
    examples: {
      classic: 'Satın alınan malda gizli bir kusur (ayıp) çıkarsa alıcının zararını gidermek için malı iade etme (red bi’l-ayb) hakkı doğar; yıkılmak üzere olan duvar komşuya zarar vermesin diye yıktırılır.',
      modern: 'İnternetten alınan ürün kusurlu gelirse alıcının iade/değişim hakkı ve trafik kazasında kusurlu sürücünün hasarı karşılaması bu kâidenin doğrudan uygulamasıdır.'
    },
    exception: 'Zararı giderirken aynı derecede veya daha büyük yeni bir zarar oluşturulamaz (Madde 25).',
    related: [7, 19, 25, 26, 27, 28, 29, 30, 31]
  },
  {
    no: 21,
    category: 'mesakkat',
    arabic: 'الضَّرُورَاتُ تُبِيحُ الْمَحْظُورَاتِ',
    translit: 'ed-Darûrâtü tübîhu’l-mahzûrât',
    ottoman: 'Zarûretler memnû olan şeyleri mubâh kılar.',
    turkish: 'Hayatî ve kaçınılmaz zorunluluklar (zarûretler), normalde yasak olan şeyleri geçici olarak helâl/câiz kılar.',
    evidence: 'Bakara 2/173 ("Kim mecbur kalırsa, başkasının hakkına saldırmadan ve sınırı aşmadan yemesinde günah yoktur"); En’âm 6/119.',
    commentary:
      'Zarûret; canın, uzvun veya temel varlığın helâk olma tehlikesiyle karşı karşıya kalmasıdır. Bu durumda normal şartlarda haram olan fiiller geçici olarak mubâh hâline gelir. Ancak başkasının canına kıymak gibi mutlak haramlar zarûretle dahi helâl olmaz.',
    examples: {
      classic: 'Açlıktan ölme tehlikesiyle karşılaşan kişinin, helâl yiyecek bulamaması hâlinde hayatını kurtaracak kadar haram yiyecekten (ör. leş) yemesi câizdir.',
      modern: 'Acil ameliyat veya hayat kurtaran ilaçta başka alternatif yoksa normalde haram madde içeren tedavinin kullanılması bu kâideye girer.'
    },
    exception: 'Zarûret başkasının hakkını iptal etmez (Madde 33): Açlıktan başkasının ekmeğini yiyen günaha girmez ama sonra bedelini öder. Ayrıca cana kıymak zarûretle mubâh olmaz.',
    related: [17, 18, 22, 23, 24, 32, 33]
  },
  {
    no: 22,
    category: 'mesakkat',
    arabic: 'مَا أُبِيحَ لِلضَّرُورَةِ يُقَدَّرُ بِقَدَرِهَا',
    translit: 'Mâ ubîha li’d-darûreti yukadderu bi-kaderihâ',
    ottoman: 'Zarûretler kendi miktarlarınca takdir olunur.',
    turkish: 'Zarûret sebebiyle izin verilen şey, yalnızca o zorunluluğu giderecek ölçüde kullanılabilir; fazlası yasaktır.',
    evidence: 'Bakara 2/173 ("...gayra bâğin velâ âdin — sınırı aşmaksızın").',
    commentary:
      'Madde 21’in emniyet supabıdır. Zarûret sınırsız bir özgürlük değil, dar bir koridordur. Tehlikeyi ortadan kaldıracak asgari miktar aşıldığı anda haramlık geri döner.',
    examples: {
      classic: 'Açlıktan ölmek üzere olan kişi haram yiyecekten sadece hayatını kurtaracak kadar (sedd-i ramak) yiyebilir; tıka basa doyuncaya kadar yiyemez.',
      modern: 'Tıbbî zorunlulukla yapılan muayenede doktor yalnızca tedavinin gerektirdiği bölgeye bakar; gereksiz müdahale yapamaz.'
    },
    exception: 'Zarûret ortadan kalktığı an ruhsat tamamen biter (Madde 23).',
    related: [21, 23, 24, 31]
  },
  {
    no: 23,
    category: 'mesakkat',
    arabic: 'مَا جَازَ لِعُذْرٍ بَطَلَ بِزَوَالِهِ',
    translit: 'Mâ câze li-uzrin betale bi-zevâlihî',
    ottoman: 'Bir özür için câiz olan şey ol özrün zevâliyle bâtıl olur.',
    turkish: 'Belirli bir mazeret sebebiyle geçici olarak câiz kılınan durum, o mazeret ortadan kalkınca sona erer.',
    evidence: 'İllet-hüküm ilişkisi: Sebep (özür) kalktığında ona bağlı ruhsat da kalkar.',
    commentary:
      'Ruhsatların kalıcı kurala dönüşmesini engeller. Geçici bir özre bağlı olarak verilen her izin, özrün bittiği anda otomatik olarak hükümsüz kalır.',
    examples: {
      classic: 'Su bulamadığı için teyemmüm yapan kimse, namaza başlamadan önce su bulursa teyemmümü bozulur ve abdest alması gerekir.',
      modern: 'Hastalık sebebiyle verilen geçici izin veya vekâlet, sağlık tamamen düzelip özür kalktığında sona erer.'
    },
    exception: 'Özür devam ederken tamamlanmış hukukî işlemler (ör. teyemmümle kılınıp bitirilmiş namaz) özür sonradan kalkınca iptal edilmez.',
    related: [21, 22, 24]
  },
  {
    no: 24,
    category: 'mesakkat',
    arabic: 'إِذَا زَالَ الْمَانِعُ عَادَ الْمَمْنُوعُ',
    translit: 'İzâ zâle’l-mâni’u âde’l-memnû’',
    ottoman: 'Mâni’ zâil oldukta memnû’ avdet eder.',
    turkish: 'Bir hakkın kullanılmasını geçici olarak durduran engel kalktığında, o hak yeniden yürürlüğe girer.',
    evidence: 'Hukukî mantık: Engel sebebiyle askıya alınan hak yok olmaz, engel kalkınca geri döner.',
    commentary:
      'Madde 23’ün simetriğidir. Madde 23 "özür kalkınca ruhsat biter" der; Madde 24 ise "engel kalkınca durdurulmuş hak geri gelir" der.',
    examples: {
      classic: 'Alıcı, ayıplı malı satıcıya iade etmek isterken malda yeni bir kusur çıkıp iadeyi engellese, sonra bu yeni kusur giderilse iade hakkı geri döner.',
      modern: 'Haciz veya tedbir kararı sebebiyle satılamayan bir taşınmaz, tedbir kaldırıldığında malikin serbestçe tasarruf hakkına geri döner.'
    },
    exception: 'Engel sırasında hak kesin olarak düşmüşse (sâkıt olan şey geri dönmez, Madde 51) artık geri gelmez.',
    related: [23, 51]
  },
  {
    no: 25,
    category: 'zarar',
    arabic: 'الضَّرَرُ لَا يُزَالُ بِمِثْلِهِ',
    translit: 'ed-Dararu lâ yüzâlü bi-mislihî',
    ottoman: 'Bir zarar kendi misliyle izâle olunamaz.',
    turkish: 'Bir zarar, ona eşit veya daha büyük başka bir zarar meydana getirilerek giderilemez.',
    evidence: 'Madde 19 ("Lâ darara velâ dırâr") ve Madde 20’nin dengeleyici sınırıdır.',
    commentary:
      'Zararı gidermek esastır (Madde 20), ancak bir kişinin zararını kaldırırken başka bir kişiye aynı ağırlıkta zarar vermek adalet değil, zararı sadece yer değiştirmektir.',
    examples: {
      classic: 'Açlıktan ölmek üzere olan kimse, kendisi gibi açlıktan ölmek üzere olan başka birinin tek ekmeğini zorla alamaz.',
      modern: 'Kendi tarlasını selden kurtarmak için suyu komşusunun ekili tarlasına yönlendirmek bu kâideye aykırıdır ve tazminat gerektirir.'
    },
    exception: 'Eğer giderilecek zarar çok daha ağır veya kamuyu ilgilendiriyorsa daha hafif zarar tercih edilir (Madde 26 ve 27).',
    related: [19, 20, 26, 27, 28, 29]
  }
]
