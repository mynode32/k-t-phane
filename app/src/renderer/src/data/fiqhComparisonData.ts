export interface FiqhIssue {
  id?: string
  subtopic?: string
  issue: string
  hanefi: string
  safii: string
  maliki: string
  hanbeli: string
  dalilSummary?: string
  usulNote?: string
}

export interface MadhhabDetail {
  verdictTitle: string
  description: string
  evidence: string
  keySource: string
  scholar: string
}

export interface FiqhTopicMatrix {
  topicId: string
  title: string
  summary: string
  consensus: string[]
  ikhtilafCause: string
  subtopics?: string[]
  issues: FiqhIssue[]
  madhhabs: {
    hanefi: MadhhabDetail
    safii: MadhhabDetail
    maliki: MadhhabDetail
    hanbeli: MadhhabDetail
  }
}

export const FIQH_COMPARISON_DATA: Record<string, FiqhTopicMatrix> = {
  taharet: {
    topicId: 'taharet',
    title: 'Tahâret / Abdest, Gusül ve Necâset Temizliği',
    summary: 'Maddî ve manevî kirlerden arınma, abdestin rükünleri, abdesti bozan haller, mestler, suların hükümleri ve necasetten taharet.',
    consensus: [
      'Namaz kılmak için hadesten taharetin (abdest veya gusül) farz oluşunda kesin icmâ vardır.',
      'Yüzü ve kolları yıkamak, başa meshetmek ve ayakları yıkamak Mâide 6 ile sabittir.',
      'İdrar, dışkı, necaset ve akan kanın pis olduğunda bütün müctehidler ittifak etmiştir.'
    ],
    ikhtilafCause: 'Âyetlerdeki müşterek lafızlar (örneğin "lâmestüm" lafzının cinsel münasebet mi sadece ten teması mı olduğu), "vemsahû bi-ruûsiküm"deki "bâ" harf-i cerinin delaleti ve ahad hadislerin farz vaz edip edemeyeceği.',
    subtopics: [
      'Tümü',
      'Abdestin Rükünleri & Sünnetleri',
      'Abdesti Bozan Haller',
      'Mestler & Sargı',
      'Gusül & Teyemmüm',
      'Sular & Necaset',
      'Kadın Halleri & Özür'
    ],
    issues: [
      {
        id: 'tah_bas_mesh',
        subtopic: 'Abdestin Rükünleri & Sünnetleri',
        issue: 'Başa Meshetmenin Asgari Miktarı',
        hanefi: 'Başın en az dörtte biri (alın miktarı) meshedilmelidir.',
        safii: 'Başın veya baş sınırındaki saçın tek bir teline bile dokunmak farzı yerine getirir.',
        maliki: 'Başın tamamını önden enseye kadar meshetmek farzdır.',
        hanbeli: 'Başın tamamı kulaklarla birlikte meshedilmelidir.',
        dalilSummary: 'Mâide 6 ayetindeki "bi-ruûsiküm" lafzının tefsiri ve Nebevî uygulama rivayetleri.',
        usulNote: 'Hanefîler "bâ" harfini ba\'ziyet (parça), Şâfiîler ilsak (dokunma), Mâlikîler ve Hanbelîler ise te\'kid kabul etmiştir.'
      },
      {
        id: 'tah_ayak_yikama',
        subtopic: 'Abdestin Rükünleri & Sünnetleri',
        issue: 'Ayakları Yıkamanın Hükmü (Çıplak Ayak)',
        hanefi: 'Topuklarla birlikte yıkamak farzdır; çıplak ayağa mesh batıldır.',
        safii: 'Topuklarla birlikte tam yıkamak farzdır.',
        maliki: 'Ayakları topuklar ve parmak aralarıyla birlikte yıkamak farzdır.',
        hanbeli: 'Topuklar dahil ayakları yıkamak farzdır.',
        dalilSummary: '"Veylün li\'l-a\'kâbi mine\'n-nâr" (Ateşte yanacak topukların vay haline!) hadis-i şerifi.',
        usulNote: 'Dört Ehl-i Sünnet mezhebi de kıraat vecihlerini sünnet-i mütevâtire ile tefsir ederek yıkamanın farziyetinde icmâ etmiştir.'
      },
      {
        id: 'tah_kan_akmasi',
        subtopic: 'Abdesti Bozan Haller',
        issue: 'Vücuttan Kan veya İrin Çıkması',
        hanefi: 'Yaradan kan veya cerahat çıkıp yara kenarından taşacak şekilde akarsa abdest bozulur.',
        safii: 'Ön ve arka yoldan çıkmadıkça vücuttan kan, irin veya kusmuk çıkması abdesti asla bozmaz.',
        maliki: 'Vücudun herhangi bir yerinden kan veya cerahat çıkması abdesti bozmaz.',
        hanbeli: 'Aşırı ve çok miktarda kan çıkarsa bozar; az miktarda sızıntı bozmaz.',
        dalilSummary: '"Akan her kandan dolayı abdest gerekir" rivayeti vs Hz. Cabir\'in namazda oklanan sahabi rivayeti.',
        usulNote: 'Hanefîler necis maddenin bedenden çıkışını (hurûc) hades sebebi sayarken; Şâfiîler mahreçlerin (iki yol) sınırını esas almıştır.'
      },
      {
        id: 'tah_ten_temasi',
        subtopic: 'Abdesti Bozan Haller',
        issue: 'Mahrem Olmayan Kadına Temas (Ten Teması)',
        hanefi: 'Şehvetle olsun veya olmasın kadının tenine sadece dokunmakla abdest bozulmaz (fâhiş mübaşeret hariç).',
        safii: 'Araya engel olmaksızın yabancı kadının tenine dokunmak (isteyerek/istemeyerek) kesinlikle abdesti bozar.',
        maliki: 'Sadece lezzet almak kastıyla dokunulur veya temas anında şehvet hissedilirse bozar; aksi halde bozmaz.',
        hanbeli: 'Şehvet hissiyle temas edilirse abdest bozulur; şehevi duygu yoksa bozmaz.',
        dalilSummary: 'Mâide 6\'daki "ev lâmestümü\'n-nisâ" ayeti ve Hz. Aişe\'nin Efendimiz secdedeyken ayaklarına dokunması rivayeti.',
        usulNote: 'Lafzın hakikat ve mecazı: Hanefîler İbn Abbas tefsiriyle "lems"i cimâ (mecaz) kabul ederken, Şâfiîler lafzın zahirî hakikatini almıştır.'
      },
      {
        id: 'tah_uyku',
        subtopic: 'Abdesti Bozan Haller',
        issue: 'Yatarak veya Dayanarak Uyumak',
        hanefi: 'Yan yatarak veya dayanarak uyursa bozar; makadı yere tam yerleşmiş halde oturarak uyursa bozmaz.',
        safii: 'Makadı yere sağlamca oturmuş kimse hariç her türlü uyku abdesti bozar.',
        maliki: 'Ağır ve derin uyku bozar; hafif dalgınlık (sesleri duyabilme) bozmaz.',
        hanbeli: 'Yatarak veya rükû/secde halinde uyumak bozar; az oturarak veya ayakta hafif uyku bozmaz.',
        dalilSummary: '"Gözler makatın bağıdır; gözler uyuyunca bağ çözülür" hadis-i şerifi.',
        usulNote: 'Uykunun kendisi hades midir yoksa hadesin meydana gelmesine sebep (mazinne) midir usûl tartışması.'
      },
      {
        id: 'tah_kahkaha',
        subtopic: 'Abdesti Bozan Haller',
        issue: 'Rükûlu ve Secdeli Namazda Sesli Gülmek (Kahkaha)',
        hanefi: 'Hem namazı hem de abdesti bozar (başkalarının işiteceği kahkaha).',
        safii: 'Yalnızca namazı bozar; abdesti bozmaz (namaz dışındaki gülme gibidir).',
        maliki: 'Yalnızca namazı bozar; abdesti bozmaz.',
        hanbeli: 'Yalnızca namazı bozar; abdest baki kalır.',
        dalilSummary: 'Ebû\'l-Âliye mürsel hadisi vs kıyas usûlü.',
        usulNote: 'Hanefîler mürsel nassı kıyasa takdim etmiştir (İstihsân); Cumhur ise "Namaz dışındaki kahkaha abdesti bozmuyorsa namaz içi de bozmaz" kıyasını esas almıştır.'
      },
      {
        id: 'tah_deve_eti',
        subtopic: 'Abdesti Bozan Haller',
        issue: 'Pişmiş Deve Eti Yemek',
        hanefi: 'Bozmaz; pişmiş et yemek abdesti gerektirmez.',
        safii: 'Bozmaz; eski kavilde müstehap görülmüştür.',
        maliki: 'Bozmaz; abdest gerektiren bir illet yoktur.',
        hanbeli: 'Kesinlikle abdesti bozar (Bilmeyerek yense dahi abdesti iptal eder).',
        dalilSummary: '"Deve eti yemekten dolayı abdest alınız" (Müslim) nassı.',
        usulNote: 'Hanbelîler sarih emri mensuh saymamış ve lafza doğrudan tabi olmuştur; Cumhur ise bu hadisi "elleri yıkamak" (lügat abdesti) olarak tevil etmiştir.'
      },
      {
        id: 'tah_niyet_tertip',
        subtopic: 'Abdestin Rükünleri & Sünnetleri',
        issue: 'Abdestte Niyet ve Tertip (Sıra)',
        hanefi: 'Niyet ve sıra sünnettir. Sırayı şaşırarak veya niyetsiz serinlemek için yıkansa abdest sahihtir.',
        safii: 'Niyet ve tertip (âyetteki sıra) farzdır / rükündür; ters sırayla yıkamak abdesti geçersiz kılar.',
        maliki: 'Niyet farzdır; tertip sünnettir ancak peş peşe yıkamak (muvâlât) farzdır.',
        hanbeli: 'Niyet ve tertip farzdır; sırayı gözetmeyen kimsenin abdesti sahih olmaz.',
        dalilSummary: '"Ameller niyetlere göredir" hadisi ve Mâide 6\'daki tertip lafzı.',
        usulNote: 'Hanefî fıkhında abdest "gayr-i maksud" (namaza vesile olan) bir temizlik kabul edildiğinden mutlak suyun temizleyiciliği niyet olmadan da hasıl olur.'
      },
      {
        id: 'tah_mest_mesh',
        subtopic: 'Mestler & Sargı',
        issue: 'Mestler Üzerine Meshin Şartları ve Müddeti',
        hanefi: 'Mukim için 1 gün 1 gece (24 saat), seferî için 3 gün 3 gece (72 saat); mestin topukları örtmesi şarttır.',
        safii: 'Mukim 24 saat, seferî 72 saat; mestin su geçirmemesi ve yürümeye dayanıklı olması şarttır.',
        maliki: 'Zaman sınırı yoktur; cünüp olmadıkça ve mest çıkarılmadıkça haftalarca meshedilebilir.',
        hanbeli: 'Mukim 1 gün, seferî 3 gün; mestin sağlam deriden veya kalın kumaştan olması şarttır.',
        dalilSummary: 'Hz. Ali ve Safvan b. Assal rivayetleri vs Übey b. Ka\'b rivayeti.',
        usulNote: 'Medine ameli süre tayin etmeyen rivayeti esas alırken, Kûfe ve Bağdat mektebi Safvan hadisindeki vakit sınırlamasını esas almıştır.'
      },
      {
        id: 'tah_corap_mesh',
        subtopic: 'Mestler & Sargı',
        issue: 'Çorap Üzerine Mesh Caiz mi?',
        hanefi: 'Altı deri kaplı veya kendi başına ayakta durabilen kalın keçeleşmiş çoraba caizdir; ince pamuklu çoraba caiz değildir.',
        safii: 'Su geçirmeyecek ve yürümeye muktedir kalınlıkta olmadıkça çoraba mesh caiz olmaz.',
        maliki: 'Altı ve üstü deri kaplanmadıkça hiçbir çoraba mesh caiz değildir.',
        hanbeli: 'İçini göstermeyecek ve ayakta düşmeden durabilecek kalın çorap üzerine mesh caizdir.',
        dalilSummary: 'Muğîre b. Şu\'be\'nin Efendimiz\'in çoraplarına meshettiğine dair rivayeti.',
        usulNote: 'Hadisin sıhhati ve mest vasfına kıyas edilebilirlik şartları.'
      },
      {
        id: 'tah_gusul_mazmaza',
        subtopic: 'Gusül & Teyemmüm',
        issue: 'Gusülde Ağza ve Burna Su Vermek (Mazmaza & İstinşâk)',
        hanefi: 'Farzdır. Ağız veya burundan bir iğne ucu yer kuru kalsa gusül geçerli olmaz.',
        safii: 'Sünnettir. Gusülde sadece bedenin dışını yıkamak farzdır.',
        maliki: 'Sünnettir. Yalnızca bedenin zâhirini yıkamak ve ovalamak (delk) farzdır.',
        hanbeli: 'Farzdır. Ağız ve burun içi yüzün hükmüne dahildir.',
        dalilSummary: '"Eğer cünüp iseniz iyice temizlenin (fettahharû)" ayeti ve gusül hadisleri.',
        usulNote: '"Mübalağa" emrinin lafızdan çıkarılması: Hanefîler ve Hanbelîler ağız ve burnun içini bedenin içi değil, yıkanması mümkün açık azası saymıştır.'
      },
      {
        id: 'tah_kadın_orgu',
        subtopic: 'Gusül & Teyemmüm',
        issue: 'Kadının Gusülde Saç Örgüsünü Çözmesi Şart mı?',
        hanefi: 'Örgüyü çözmesi gerekmez; suyun saç diplerine ulaşması kafidir.',
        safii: 'Örgüyü çözüp her saç telini ıslatması farzdır.',
        maliki: 'Örgüyü çözmek gerekmez, su diplerine ulaşıp hafifçe sıkılması yeterlidir.',
        hanbeli: 'Hayız guslünde örgüyü çözmek farzdır; cünüplük guslünde gerekmez.',
        dalilSummary: 'Ümmü Seleme validemizin Resûlullah\'a saç örgüsü hakkında sorduğu sahih hadis.',
        usulNote: 'Meşakkat illeti ve hayız ile cünüplük arasındaki tekerrür farkı.'
      },
      {
        id: 'tah_teyemmum_toprak',
        subtopic: 'Gusül & Teyemmüm',
        issue: 'Teyemmümde Toprak Cinsi Maddeler ve Vuruş Sayısı',
        hanefi: 'Toprak, kum, kireç, taş, tuğla gibi yer cinsinden her temiz maddeyle caizdir; 2 vuruş yapılır.',
        safii: 'Yalnızca tozu olan saf toprak ile caizdir; taş veya tuğlayla teyemmüm sahih olmaz.',
        maliki: 'Yeryüzü cinsinden olan taş, çakıl, toprak, hatta temiz kar ile dahi caizdir.',
        hanbeli: 'Yalnızca tozu bulunan temiz toprakla caizdir.',
        dalilSummary: '"Saîden tayyiben" (temiz yer yüzeyi / toprak) ayet-i kerimesi.',
        usulNote: '"Saîd" lafzının lügat anlamı: Hanefîler yer yüzünde yükselen her şeyi saîd sayarken, Şâfiîler tozu olan toprağa hasretmiştir.'
      },
      {
        id: 'tah_sular_necaset',
        subtopic: 'Sular & Necaset',
        issue: 'Durgun Suya Necaset Düşmesi',
        hanefi: 'Büyük havuz (10x10 zira\') olmadıkça az suya necaset düşerse eser gözükmese bile pislenir.',
        safii: 'İki kulle (yaklaşık 200 litre) miktarına ulaşan su, rengi/kokusu/tadı değişmedikçe pis olmaz.',
        maliki: 'Su az da olsa rengi, tadı veya kokusu değişmedikçe pis sayılmaz (temizdir).',
        hanbeli: 'İki kulleden az suya necaset düşerse vasfı değişmese dahi pislenir.',
        dalilSummary: '"Su iki kulleye ulaşırsa pislik tutmaz" hadisi vs "Su temizdir, hiçbir şey onu pisletmez" hadisi.',
        usulNote: 'Kulle hadisinin sıhhati ve suyun mutlak temizlik vasfının genel nasslarla teyidi.'
      },
      {
        id: 'tah_kedi_artigi',
        subtopic: 'Sular & Necaset',
        issue: 'Evcil Kedi ve Yırtıcı Kuşların Artık Suları (Su\'r)',
        hanefi: 'Kedinin artığı temizdir ancak onunla abdest almak tenzihen mekruhtur; yırtıcı kuş artığı mekruhtur.',
        safii: 'Kedinin ve yırtıcı kuşların artığı tamamen temiz ve kerahetsizdir.',
        maliki: 'Kedinin artığı tertemizdir, kerahetsiz kullanılır.',
        hanbeli: 'Kedi artığı temizdir; yırtıcı hayvanların artığı necistir.',
        dalilSummary: '"Kedi necis değildir, o sizin etrafınızda çokça dolaşanlardandır" hadisi.',
        usulNote: 'Zaruret ve umûm-ı belvâ kaidesi ile asıl necislik kuralının tearuzu.'
      },
      {
        id: 'tah_istinca_istibra',
        subtopic: 'Sular & Necaset',
        issue: 'İstibrâ ve İstincânın Hükmü',
        hanefi: 'İstibrâ (idrar kalıntısını kurutma) vaciptir; istincâ sünnet-i müekkededir.',
        safii: 'İstincâ farzdır; necaset bulaşmasa bile necaset mahallini yıkamak şarttır.',
        maliki: 'İstincâ farzdır; su veya taşla temizlenmek şarttır.',
        hanbeli: 'İstincâ farzdır; su veya üç taşla necaseti gidermek emredilmiştir.',
        dalilSummary: '"Kabir azabının çoğu idrardan sakınmamaktandır" hadis-i şerifi.',
        usulNote: 'Necasetin izalesinin namaz sıhhatine şart kılınması ve ibadet öncesi bedeni tebrie etme usûlü.'
      },
      {
        id: 'tah_hayiz_muddeti',
        subtopic: 'Kadın Halleri & Özür',
        issue: 'Hayızın Asgari ve Azami Süresi',
        hanefi: 'En azı 3 gün 3 gece (72 saat), en fazlası 10 gün 10 gecedir; aradaki fark istihâzedir.',
        safii: 'En azı 1 gün 1 gece (24 saat), en fazlası 15 gün 15 gecedir.',
        maliki: 'En azı bir anlık kan akmasıdır, azamisi yeni başlayan için 15 gündür.',
        hanbeli: 'En azı 1 gün 1 gece, azamisi 15 gündür.',
        dalilSummary: 'Kûfe kadınlarının örfü vs Medine kadınlarının tecrübe ve istikrası.',
        usulNote: 'Nassın sınır çizmediği meselelerde örfe ve istikrâ (bütüncül araştırma) metoduna müracaat.'
      }
    ],
    madhhabs: {
      hanefi: {
        verdictTitle: 'Kan Akması Bozar, Dokunmak Bozmaz, Tertip Sünnet',
        description: 'Hanefî fıkhında necasetin bedenden dışarı taşması hades kabul edilir. Bu sebeple kan akması abdesti bozar. Kur\'an\'daki "kadınlara dokunursanız" ayeti cinsel ilişki (cima) olarak tefsir edilmiştir.',
        evidence: '"Akan her kandan dolayı abdest gerekir" hadisi ve İbn Abbas tefsiri.',
        keySource: 'Nûru\'l-Îzâh (eş-Şürünbülâlî) & el-Binâye Şerhu\'l-Hidâye',
        scholar: 'İmâm-ı Âzam Ebû Hanîfe, İmam Züfer'
      },
      safii: {
        verdictTitle: 'Ten Teması Bozar, Kan Bozmaz, Niyet & Tertip Şart',
        description: 'Şâfiî mezhebine göre Mâide 6 ayetindeki "lâmestüm" lafzı zâhirî anlamına hamletmiştir; kadın tenine temas abdesti bozar. Ancak bedenden çıkan kan iki yoldan çıkmadığı için abdesti iptal etmez.',
        evidence: 'Mâide 6 ayetinin lafzî manası ve Hz. Aişe\'nin Efendimiz\'in alnındaki kanı silip namaza devam etmesi rivayeti.',
        keySource: 'el-Ümm (İmam Şâfiî) & Minhâcü\'t-Tâlibîn (İmam Nevevî)',
        scholar: 'İmam Muhammed b. İdrîs eş-Şâfiî'
      },
      maliki: {
        verdictTitle: 'Muvâlât Farz, Sedl Müstehap, Başın Tamamı Meshedilir',
        description: 'Mâlikî mezhebinde abdest bir ibadetler zinciridir; organlar kurumadan peş peşe yıkanması farzdır. Başın tamamı iki elle önden arkaya meshedilmelidir.',
        evidence: 'Efendimiz\'in abdest alırken başının tamamını meshettiğine dair sahih Medine ameli.',
        keySource: 'er-Risâle (İbn Ebî Zeyd el-Kayrevânî) & el-Müdevvene',
        scholar: 'İmam Mâlik b. Enes'
      },
      hanbeli: {
        verdictTitle: 'Besmele Farz, Deve Eti Bozar, Baş Tamamen Meshedilir',
        description: 'Hanbelî fıkhında abdeste başlarken besmele çekmek hatırlayan için farzdır. Pişmiş deve eti yemek nass ile sabit olduğu üzere abdesti bozar.',
        evidence: '"Deve eti yemekten dolayı abdest alınız" (Müslim) hadis-i şerifi.',
        keySource: 'el-Kâfî (İbn Kudâme) & Zâdü\'l-Müstaknî',
        scholar: 'İmam Ahmed b. Hanbel'
      }
    }
  },

  namaz: {
    topicId: 'namaz',
    title: 'Namaz (Salât) — Vakitler, Şartlar, Rükünler ve Cemaat',
    summary: 'İslam\'ın beş şartından ikincisi olan namazın rükünleri, kıraat hükümleri, cemaat adabı, tadil-i erkan, sehiv secdesi ve seferilik içtihatları.',
    consensus: [
      'Günde beş vakit namazın farziyeti ve rükû, secde, kıbleye yönelme gibi temel şartların farz oluşunda icmâ vardır.',
      'Namazın ancak abdest veya teyemmüm ile sahih olacağı konusunda ittifak edilmiştir.',
      'Namaz vakitlerinin başlangıç ve bitişlerinin Cebrail (a.s.) tarafından Efendimiz\'e (s.a.v.) bildirilmiş olduğunda ihtilaf yoktur.'
    ],
    ikhtilafCause: 'Âyetlerdeki mutlak lafızların ("Kur\'an\'dan kolayınıza geleni okuyun") ahad hadislerle tahsisi, imama uyanın kıraati, rükûya inip kalkarken elleri kaldırma sünneti ve Medine ehlinin sedl ameli.',
    subtopics: [
      'Tümü',
      'Kıraat & Fâtiha Hükümleri',
      'Kıyam & Rükû & Secde Şekli',
      'Teşehhüd & Oturuşlar',
      'Sehiv Secdesi & Vitir',
      'Vakitler & Seferîlik & Cemaat'
    ],
    issues: [
      {
        id: 'nam_fatiha_hukmu',
        subtopic: 'Kıraat & Fâtiha Hükümleri',
        issue: 'Fâtiha Suresi Okumanın Hükmü',
        hanefi: 'Vâcip (Farz değil). Namazda mutlak kıraat farzdır (Müzzemmil 20); Fâtiha tayini ise vâciptir.',
        safii: 'Farz / Rükn. İmama uyan dahil her rekatta okunması namazın sıhhat şartıdır.',
        maliki: 'Farz / Rükn. İmam ve münferit için farzdır; cehri namazda cemaat susup dinler.',
        hanbeli: 'Farz / Rükn. İmam ve tek başına kılan için rükündür.',
        dalilSummary: '"Fâtihatu\'l-Kitâb\'ı okumayanın namazı yoktur" (Buhârî, Müslim) hadisi vs Müzzemmil 20.',
        usulNote: 'Hanefî usûlünde zannî sübutlu ahad hadis, kat\'î sübutlu âyetin mutlak lafzına ziyade farz koyamaz (Farz-Vacip ayrımı).'
      },
      {
        id: 'nam_cemaat_fatiha',
        subtopic: 'Kıraat & Fâtiha Hükümleri',
        issue: 'İmama Uyan Cemaatin (Muktedî) Fâtiha Okuması',
        hanefi: 'Tahrîmen Mekruhtur. Cemaat hem sesli hem gizli namazda susup dinler; imamın kıraati cemaatin kıraatidir.',
        safii: 'Farzdır. Cemaat hem sesli hem sessiz namazlarda Fâtiha\'yı mutlaka kendi içinde okumalıdır.',
        maliki: 'Gizli namazda (öğle/ikindi) müstehaptır; sesli namazda kesinlikle susulur, okunmaz.',
        hanbeli: 'Gizli namazda okumak sünnettir; sesli namazda imamın sesini duymuyorsa okur, duyuyorsa susar.',
        dalilSummary: '"Kimin imamı varsa imamın kıraati onun kıraatidir" vs "İmamın arkasında Fâtiha\'dan başka bir şey okumayın".',
        usulNote: 'A\'râf 204 "Kur\'an okunduğunda onu dinleyin ve susun" nassının umumiyeti ve hadislerin te\'vili.'
      },
      {
        id: 'nam_besmele',
        subtopic: 'Kıraat & Fâtiha Hükümleri',
        issue: 'Fâtiha Başında Besmele Çekmenin Hükmü',
        hanefi: 'Sünnettir. Her rekatta Fâtiha\'dan önce gizlice (içinden) Besmele çekilir.',
        safii: 'Farzdır. Besmele Fâtiha\'nın birinci âyetidir; sesli namazda sesli, gizlide gizli okunur.',
        maliki: 'Farz namazlarda Besmele çekilmez (ne sesli ne gizli); doğrudan "el-Hamdü lillâh" ile başlanır.',
        hanbeli: 'Sünnettir. Gizlice okunur; Fâtiha\'dan bir âyet sayılmaz.',
        dalilSummary: 'Hz. Enes: "Resûlullah, Ebû Bekir ve Ömer kıraate el-Hamdü lillâhi Rabbi\'l-âlemîn ile başlarlardı".',
        usulNote: 'Besmelenin Kur\'an\'dan bir âyet olup olmadığı hakkındaki usûlî ihtilaf.'
      },
      {
        id: 'nam_amin',
        subtopic: 'Kıraat & Fâtiha Hükümleri',
        issue: 'Fâtiha\'dan Sonra Âmin Demek (Açık mı Gizli mi?)',
        hanefi: 'Gizlice (içinden) Âmin denir. Âmin bir duadır, dualarda gizlilik esastır (A\'râf 55).',
        safii: 'Sesli namazlarda imam da cemaat de açıktan ve yüksek sesle "Âmîn" der.',
        maliki: 'İmam sesli namazda gizlice söyler veya terk eder; cemaat gizlice söyler.',
        hanbeli: 'İmam ve cemaat sesli namazda açıktan sesli olarak "Âmîn" der.',
        dalilSummary: '"İmam âmin dediğinde siz de âmin deyiniz" hadis-i şerifi.',
        usulNote: 'Duanın zâtında gizlilik (ihfâ) ilkesi ile Nebevî sünnetin tatbikat biçimi.'
      },
      {
        id: 'nam_el_baglama',
        subtopic: 'Kıyam & Rükû & Secde Şekli',
        issue: 'Kıyamda Elleri Bağlama Şekli ve Yeri',
        hanefi: 'Erkekler göbek altına, sağ el sol bileği kavrayarak bağlar; kadınlar göğüs üstüne koyar.',
        safii: 'Göğüs ile göbek arasına, kalbin sol hizasına doğru sağ el solun üstüne konur.',
        maliki: 'Farz namazlarda elleri yana salmak (sedl) müstehaptır; nafilelerde bağlamak caizdir.',
        hanbeli: 'Göbek altına veya göbeğin üstüne bağlanır (iki muteber rivayet vardır).',
        dalilSummary: 'Hz. Ali rivayeti "Göbek altına koymak sünnettendir" vs Vâil b. Hucr rivayeti.',
        usulNote: 'Medine ehlinin fiilî ameli (sedl) ile Kûfe ve Basra hadis rivayetlerinin tearuzu.'
      },
      {
        id: 'nam_ref_yedeyn',
        subtopic: 'Kıyam & Rükû & Secde Şekli',
        issue: 'Rükûya İnerken ve Kalkarken Elleri Kaldırmak (Ref-i Yedeyn)',
        hanefi: 'Yalnızca ilk iftitah tekbirinde eller kaldırılır; rükûya inerken ve kalkarken kaldırılmaz.',
        safii: 'İftitah tekbirinde, rükûya inerken, rükûdan doğrulurken ve üçüncü rekata kalkarken sünnettir.',
        maliki: 'Yalnızca ilk iftitah tekbirinde kaldırılır; rükû iniş-kalkışında kaldırılmaz.',
        hanbeli: 'İftitah tekbirinde, rükûya inerken ve kalkarken elleri kaldırmak sünnettir.',
        dalilSummary: 'İbn Ömer rivayeti (kaldırırdı) vs İbn Mes\'ûd rivayeti (yalnız ilk tekbirde kaldırdı).',
        usulNote: 'İbn Mes\'ûd ve Kûfe fukahasının tatbikatı ile İbn Ömer\'in Hicaz rivayetinin tercih usûlü.'
      },
      {
        id: 'nam_tadil_erkan',
        subtopic: 'Kıyam & Rükû & Secde Şekli',
        issue: 'Namazda Tadil-i Erkân (Rükû ve Secdede Duraklama)',
        hanefi: 'Vâciptir (İmam Ebû Yûsuf ve İmam Muhammed\'e göre ise farzdır; terkinde namaz iade edilir).',
        safii: 'Farz / Rükn. Azalar tam olarak sükûnet bulmadıkça (tuma\'nîne) namaz batıldır.',
        maliki: 'Farz / Rükn. Bütün organların duraklaması namazın sıhhat şartıdır.',
        hanbeli: 'Farz / Rükn. Tadil-i erkânı terk edenin namazı kesinlikle sahih olmaz.',
        dalilSummary: '"Namazı bozuk kılan adama" Efendimiz\'in "Dön ve kıl, çünkü sen namaz kılmadın" uyarısı.',
        usulNote: 'Âyetin mutlak rükû ve secde emrine Nebevî ikazın tefsiri ve farz/vacip ayrımı.'
      },
      {
        id: 'nam_kade_ula',
        subtopic: 'Teşehhüd & Oturuşlar',
        issue: 'İlk Oturuş (Ka\'de-i Ûlâ) ve Teşehhüdün Hükmü',
        hanefi: 'Vâciptir. Unutulursa sehiv secdesiyle telafi edilir; kasten terk edilirse tahrimen mekruhtur.',
        safii: 'Sünnet-i Müekkededir (Eb\'âz sünnet). Terk edilirse sehiv secdesi yapılır.',
        maliki: 'Sünnettir. Terk eden kimse sehiv secdesi yapar.',
        hanbeli: 'Vâciptir. Unutan sehiv secdesi yapar, kasten terk edenin namazı bozulur.',
        dalilSummary: 'Efendimiz\'in ilk oturuşu unutup ayağa kalktığında sehiv secdesi yapması.',
        usulNote: 'Farzın sehiv secdesiyle telafi edilemeyeceği kuralından hareketle vacip/sünnet nitelemesi.'
      },
      {
        id: 'nam_parmak_kaldirma',
        subtopic: 'Teşehhüd & Oturuşlar',
        issue: 'Teşehhüdde Şehadet Parmağını Kaldırmak',
        hanefi: '"Lâ ilâhe" derken kaldırılır, "illallâh" derken indirilir; sürekli sallanmaz.',
        safii: '"İllallâh" derken kaldırılır ve selam verene kadar sabit tutulur.',
        maliki: 'Teşehhüdün başından sonuna kadar sağa sola hafifçe ve devamlı hareket ettirilir.',
        hanbeli: 'Allah lafzı her zikredildiğinde parmak kaldırılıp indirilir, sallanmaz.',
        dalilSummary: 'Vâil b. Hucr ve Abdullah b. Zübeyr\'in teşehhüd rivayetleri.',
        usulNote: 'Hadisteki "hareket ettirirdi" (yuharrikuhâ) lafzının tahric ve sened sıhhati tahlili.'
      },
      {
        id: 'nam_oturus_sekli',
        subtopic: 'Teşehhüd & Oturuşlar',
        issue: 'Oturuş Şekli: İftirâş vs Teverrük',
        hanefi: 'Bütün oturuşlarda erkekler sol ayağını yayıp üstüne oturur (iftirâş); kadınlar teverrük yapar.',
        safii: 'İlk oturuşta iftirâş, son oturuşta kalçayı yere koyup ayakları sağa çıkarma (teverrük) sünnettir.',
        maliki: 'Hem ilk hem son oturuşta teverrük sünnettir; sol kalça doğrudan yere konur.',
        hanbeli: 'İki rekatlı namazda iftirâş; dört rekatlı namazın son oturuşunda teverrük sünnettir.',
        dalilSummary: 'Ebû Humeyd es-Sâidî\'nin on sahabi huzurunda tarif ettiği Nebevî namaz oturuşu.',
        usulNote: 'Sahabe rivayetlerinin çokluğu ve Medine tatbikatının tercihi.'
      },
      {
        id: 'nam_sehiv_yeri',
        subtopic: 'Sehiv Secdesi & Vitir',
        issue: 'Sehiv Secdesinin Yeri (Selamdan Önce mi Sonra mı?)',
        hanefi: 'Her halükarda sağ tarafa selam verdikten sonra yapılır.',
        safii: 'Her halükarda selam vermeden hemen önce yapılır.',
        maliki: 'Namazda fazlalık yapılmışsa selamdan sonra; eksiklik yapılmışsa selamdan önce yapılır.',
        hanbeli: 'Eksiklikte selamdan önce; fazlalıkta veya şüphe zann-ı galiple çözülmüşse selamdan sonra yapılır.',
        dalilSummary: 'Zü\'l-Yedeyn hadisi (selamdan sonra) vs İbn Buhayne hadisi (selamdan önce).',
        usulNote: 'Farklı Nebevî uygulamaların cem\'i: Mâlikî ve Hanbelîler ziyade/noksan ayrımıyla hadisleri cem etmiştir.'
      },
      {
        id: 'nam_vitir_hukmu',
        subtopic: 'Sehiv Secdesi & Vitir',
        issue: 'Vitir Namazının Hükmü ve Kunut Duaları',
        hanefi: 'Vâciptir (Müekked ibadet). Üç rekat tek selamla kılınır, 3. rekatta tekbir alınıp Kunut okunur.',
        safii: 'Sünnet-i Müekkededir. En azı 1, efdali 11 rekattır; Kunut sadece Ramazan\'ın son yarısında okunur.',
        maliki: 'Sünnet-i Müekkededir. İki rekat şef\' kılınıp selam verilir, sonra 1 rekat vitir kılınır.',
        hanbeli: 'Sünnet-i Müekkededir. Yılın her gününde rükûdan sonra Kunut okunması sünnettir.',
        dalilSummary: '"Allah tektir, teki sever; ey Kur\'an ehli vitri kılın" hadisi.',
        usulNote: 'Emir lafzının vücup mu istihbap mı ifade ettiği usûlî ayrımı.'
      },
      {
        id: 'nam_vakit_ikindi',
        subtopic: 'Vakitler & Seferîlik & Cemaat',
        issue: 'İkindi Vaktinin Girişi (Asr-ı Evvel vs Asr-ı Sânî)',
        hanefi: 'Ebû Hanîfe\'ye göre bir şeyin gölgesi zeval hariç iki katına çıkınca girer (Asr-ı Sânî). İmameyn Cumhur gibidir.',
        safii: 'Gölge zeval hariç bir misline ulaştığı an ikindi vakti girer (Asr-ı Evvel).',
        maliki: 'Gölge bir misline ulaşınca girer; ihtiyari ve zaruri vakit ayrımı vardır.',
        hanbeli: 'Gölge bir misline çıkınca öğle çıkar, ikindi başlar.',
        dalilSummary: 'Cebrail (a.s.) hadisi ve Nebevî gölge tarifleri.',
        usulNote: 'Cebrail hadisindeki ikinci gün öğle namazı vakti ile ikindi başlangıcının tespiti.'
      },
      {
        id: 'nam_seferi_kasr',
        subtopic: 'Vakitler & Seferîlik & Cemaat',
        issue: 'Seferîlikte Namazları Kısaltmak (Kasr: Ruhsat mı Azimet mi?)',
        hanefi: 'Vâciptir / Azimettir. 4 rekatlı namazları 2 kılmak zorunludur; bilerek 4 kılmak mekruhtur.',
        safii: 'Ruhsattır / Caizdir. Kısaltmak da 4 rekat tamamlamak da caizdir (kısaltmak daha efdaldir).',
        maliki: 'Sünnet-i Müekkededir. Terk edilip 4 kılınması mekruhtur.',
        hanbeli: 'Müstehaptır. 4 kılmak caiz olmakla birlikte sünnete aykırıdır.',
        dalilSummary: '"Bu Allah\'ın size verdiği bir sadakadır, sadakasını kabul ediniz" hadisi vs Nisâ 101.',
        usulNote: 'Nisâ 101\'deki "feleyse aleyküm cünâhun" ifadesinin vücup mu ibâha mı ifade ettiği tartışması.'
      },
      {
        id: 'nam_seferi_cem',
        subtopic: 'Vakitler & Seferîlik & Cemaat',
        issue: 'Seferde İki Namazı Birleştirmek (Cem-i Takdîm ve Te\'hîr)',
        hanefi: 'Hacda Arafat ve Müzdelife hariç hiçbir seferde cem caiz değildir (Yalnızca sûri cem yapılabilir).',
        safii: 'Sefer mesafesinde öğle ile ikindi, akşam ile yatsı cem-i takdim veya tehirle birleştirilebilir.',
        maliki: 'Yolculuk fiilen devam ediyorsa cem-i takdim ve tehir caizdir.',
        hanbeli: 'Seferde, şiddetli yağmurda ve hastalıkta iki namazı cem etmek caizdir.',
        dalilSummary: '"Namaz müminler üzerine vakitleri belirli olarak farz kılınmıştır" (Nisâ 103) nassı vs Tebük cem rivayetleri.',
        usulNote: 'Kat\'î vakit nassının ahad cem hadisleriyle neshedilip edilemeyeceği usûl prensibi.'
      },
      {
        id: 'nam_cemaat_hukmu',
        subtopic: 'Vakitler & Seferîlik & Cemaat',
        issue: 'Beş Vakit Namazı Cemaatle Kılmanın Hükmü',
        hanefi: 'Sünnet-i Müekkededir (Vacip derecesinde mühim bir sünnettir).',
        safii: 'Farz-ı Kifâyedir (Bir beldede cemaat terk edilirse belde halkı günahkar olur).',
        maliki: 'Sünnet-i Müekkededir.',
        hanbeli: 'Mazeretsiz her mükellef erkek için Farz-ı Ayndır (Münferit kılan günahkar olur).',
        dalilSummary: '"Evlerini yakmayı arzu ettim" hadisi vs cemaat fazileti hadisleri.',
        usulNote: 'Tehdit lafızlarının vücup mu te\'kid-i sünnet mi bildirdiği usûlî münazarası.'
      },
      {
        id: 'nam_cenaze_fatiha',
        subtopic: 'Vakitler & Seferîlik & Cemaat',
        issue: 'Cenaze Namazında Fâtiha Suresi Okunması',
        hanefi: 'Kıraat kastıyla okunmaz; dua ve sena kastıyla okunabilir.',
        safii: 'Farzdır / Rükündür. Birinci tekbirden sonra Fâtiha okunmaksızın cenaze namazı sahih olmaz.',
        maliki: 'Mekruhtur. Cenaze namazı sırf dua ibadetidir, kıraat yeri değildir.',
        hanbeli: 'Farzdır / Rükündür. Birinci tekbirden sonra sessizce okunmalıdır.',
        dalilSummary: 'İbn Abbas\'ın cenaze namazında Fâtiha okuyup "Bunun sünnet olduğunu bilesiniz diye yaptım" demesi.',
        usulNote: 'Sahabi sözündeki "sünnet" kelimesinin şer\'î ıstılah mı lügat manası mı olduğu tartışması.'
      }
    ],
    madhhabs: {
      hanefi: {
        verdictTitle: 'Kıraat Vâcip, İftitah Tekbiri Şart, Cemaat Sünnet-i Müekkede',
        description: 'Hanefî mezhebinde namazın farzları ile vâcipleri titizlikle ayrılmıştır. İmama uyan cemaatin namazda Fâtiha veya zamm-ı sûre okuması tahrimen mekruhtur; imamın kıraati cemaat için kafidir. Vitir namazı ve secdedeki tadil vaciptir.',
        evidence: '"Namaz kılan kimseye imamın kıraati kıraattir" hadisi ve A\'râf 204 ayeti.',
        keySource: 'el-Hidâye (el-Mergînânî) & Muhtasaru\'l-Kudûrî',
        scholar: 'İmâm-ı Âzam Ebû Hanîfe, Ebû Yûsuf, İmam Muhammed'
      },
      safii: {
        verdictTitle: 'Her Rekatta Fâtiha Farz, İmama Uyan da Okur, Ref-i Yedeyn Sünnet',
        description: 'Şâfiî mezhebine göre Fâtiha okunmaksızın hiçbir namaz geçerli olmaz. İster gizli, ister sesli namaz olsun cemaat Fâtiha\'yı okur. Rükûya iniş ve kalkışta eller kaldırılır.',
        evidence: '"Fâtihatu\'l-Kitâb\'ı okumayanın namazı yoktur" (Buhârî, Müslim).',
        keySource: 'Minhâcü\'t-Tâlibîn (İmam Nevevî) & Kitâbü\'l-Ümm (İmam Şâfiî)',
        scholar: 'İmam Muhammed b. İdrîs eş-Şâfiî, İmam Nevevî'
      },
      maliki: {
        verdictTitle: 'Sedl (Elleri Salma) Müstehap, Cehri Namazda Dinlemek Esas',
        description: 'Mâlikî mezhebinde Medine ehlinin ameli temel alınmıştır. Farz namazlarda elleri yana salmak (sedl) müstehap kabul edilir. Sesli namazlarda cemaatin susup imamı huşû ile dinlemesi emredilmiştir.',
        evidence: 'Medine fukahasının ameli ve "Kur\'an okunduğu zaman onu dinleyin ve susun" (A\'râf 204).',
        keySource: 'el-Müdevvenetü\'l-Kübrâ (Sahnûn) & el-Muvatta (İmam Mâlik)',
        scholar: 'İmâm Dâri\'l-Hicre Mâlik b. Enes, İbn Rüşd'
      },
      hanbeli: {
        verdictTitle: 'Tadil-i Erkân ve Cemaatle Namaz Farz-ı Ayn',
        description: 'Hanbelî mezhebinde namazı cemaatle kılmak mazeretsiz erkekler için farz-ı ayndır. Rükûdan doğrulmada, secdede azaların tam yerleşmesi (tumanine) rükündür, eksikliği namazı bozar.',
        evidence: '"Namazı nasıl kıldığımı gördüyseniz öyle kılın" hadisi ve cemaat tehdit rivayetleri.',
        keySource: 'el-Muğnî (İbn Kudâme) & Muhtasaru\'l-Hırakî',
        scholar: 'İmam Ahmed b. Hanbel, İbn Kudâme'
      }
    }
  },

  oruc: {
    topicId: 'oruc',
    title: 'Oruç (Savm) ve İtikâf',
    summary: 'Ramazan orucu, niyet vakti, orucu bozan ve bozmayan şeyler, kaza ve kefaret hükümleri, itikâf şartları.',
    consensus: [
      'Ramazan ayı orucunun farziyeti ve fecr-i sadıktan gün batımına kadar imsak gerektiğinde ittifak vardır.',
      'Yeme, içme ve cinsi münasebetin orucu bozduğunda icmâ vardır.',
      'Unutarak yiyip içenin orucunun bozulmayacağı Nebevî müjde ile sabittir.'
    ],
    ikhtilafCause: 'Kefaretin (60 gün ceza) sadece cinsi münasebete mi yoksa bilerek yiyip içmeye de mi uygulanacağı; ve derman/gıda vasfı taşımayan maddelerin mideye ulaşması.',
    subtopics: [
      'Tümü',
      'Niyet & İmsak Vakti',
      'Orucu Bozanlar & Bozmayanlar',
      'Kaza & Kefaret Hükümleri',
      'Özürler & İtikâf'
    ],
    issues: [
      {
        id: 'orc_kefaret',
        subtopic: 'Kaza & Kefaret Hükümleri',
        issue: 'Bilerek Yiyip İçmede Kefaret (60 Gün)',
        hanefi: 'Gıda veya ilaç vasfındaki bir şeyi kasten yemek hem kaza hem 60 gün kefaret gerektirir.',
        safii: 'Kefaret sadece Ramazan\'da cinsi münasebetle gerekir. Yiyip içmeye yalnız 1 gün kaza düşer.',
        maliki: 'Kasten ve bilerek orucu bozan her fiil için (yeme-içme dahil) hem kaza hem kefaret gerekir.',
        hanbeli: 'Yalnızca cinsel ilişki kefaret gerektirir; kasten yeme-içmeye yalnız kaza gerekir.',
        dalilSummary: 'A\'râbî hadisi (Resûlullah\'ın cima edene kefaret emretmesi).',
        usulNote: 'Hanefî ve Mâlikîler illeti "Ramazan hürmetini kasten çiğnemek" olarak genişletirken; Şâfiî ve Hanbelîler hükmü nassın zikrettiği özel fiille sınırlı tutmuştur.'
      },
      {
        id: 'orc_niyet_vakti',
        subtopic: 'Niyet & İmsak Vakti',
        issue: 'Gündüz Niyet Etmenin Hükmü',
        hanefi: 'Ramazan orucu için zeval vaktine (öğle öncesi) kadar niyet geçerlidir.',
        safii: 'Farz oruçta mutlaka geceden (imsaktan önce) niyet etmek şarttır; gündüz niyet geçersizdir.',
        maliki: 'Ramazan başında bütün ay için bir defa niyet etmek kafidir.',
        hanbeli: 'Farz oruçta geceden niyet şarttır; nafilede gündüz niyet caizdir.',
        dalilSummary: '"Fecirden önce niyet etmeyenin orucu yoktur" hadisi vs Aşure günü niyet rivayeti.',
        usulNote: 'Ahad hadisin farz oruçtaki tahsis derecesi.'
      },
      {
        id: 'orc_tek_niyet',
        subtopic: 'Niyet & İmsak Vakti',
        issue: 'Bütün Ramazan İçin Tek Bir Niyet Yeter mi?',
        hanefi: 'Yetmez; Ramazan\'ın her günü bağımsız bir ibadettir, her gece/sabah ayrı niyet gerekir.',
        safii: 'Yetmez; her gece imsaktan önce müstakil niyet getirilmelidir.',
        maliki: 'Yeterlidir; Ramazan araya hastalık/yolculuk girip kesilmedikçe tek bir ibadet bütünüdür.',
        hanbeli: 'Yetmez; her gün için ayrı niyet gereklidir.',
        dalilSummary: 'Ramazan\'ın birleşik tek ibadet mi bağımsız günler mi olduğu kıyası.',
        usulNote: 'İbadetin cüzlerinin müstakillik ve irtibat usûlü.'
      },
      {
        id: 'orc_hacamat',
        subtopic: 'Orucu Bozanlar & Bozmayanlar',
        issue: 'Kan Aldırmak (Hacamat) Orucu Bozar mı?',
        hanefi: 'Bozmaz; ancak kişiyi bitkin düşürecekse mekruhtur.',
        safii: 'Bozmaz; mekruh olmakla birlikte oruç sahihtir.',
        maliki: 'Bozmaz; zayıf düşürecekse mekruhtur.',
        hanbeli: 'Hacamat yapanın da yaptıranın da orucu bozulur (kaza gerekir).',
        dalilSummary: '"Hacamat yapanın ve yaptıranın orucu bozulmuştur" hadisi vs Efendimiz\'in ihramlı ve oruçlu hacamat olması.',
        usulNote: 'Nâsih ve mensûh hadis tartışması: Cumhur sonraki uygulamanın yasağı neshettiğini savunur.'
      },
      {
        id: 'orc_serum_igne',
        subtopic: 'Orucu Bozanlar & Bozmayanlar',
        issue: 'İğne, Aşı ve Damardan Besleyici Serum Almak',
        hanefi: 'Gıda ve kuvvet veren serum orucu bozar; tedavi amaçlı ağrıkesici iğne bozmaz (çağdaş fetva).',
        safii: 'Açık bir menfezden (damar dahil) vücudun içine sıvı girmesi orucu bozar.',
        maliki: 'Boğaza veya mideye ulaşmayan kas içi enjeksiyonlar orucu bozmaz.',
        hanbeli: 'Mideye gıda vasfında sıvı intikal ettiren her şey orucu bozar.',
        dalilSummary: '"Cevf" (iç boşluk) ve gıda mefhumu üzerine fıkhî kıyaslar.',
        usulNote: 'Hadesin bedenden çıkış, orucun ise bedene giriş (duhûl) ile bozulması kuralı.'
      },
      {
        id: 'orc_unutarak_yeme',
        subtopic: 'Orucu Bozanlar & Bozmayanlar',
        issue: 'Unutarak Yiyip İçeni Görenin Hatırlatması',
        hanefi: 'Eğer yiyen kişi güçsüz/ihtiyar ise hatırlatmamak evladır; genç ve kuvvetli ise derhal hatırlatmak vaciptir.',
        safii: 'Her halükarda derhal hatırlatmak emr-i bi\'l-ma\'ruf gereği vaciptir.',
        maliki: 'Unutarak yiyenin orucu Mâlikî mezhebinde bozulur ve kaza gerekir; bu yüzden derhal ikaz edilir.',
        hanbeli: 'Hemen hatırlatmak vaciptir.',
        dalilSummary: '"Onu Allah yedirmiş ve içirmiştir" hadis-i şerifi.',
        usulNote: 'Unutmanın af kapsamında oluşu ile münkeri nehyetme emrinin ilişkisi.'
      },
      {
        id: 'orc_hamile_emziren',
        subtopic: 'Özürler & İtikâf',
        issue: 'Hamile ve Emziren Kadının Oruç Tutamaması',
        hanefi: 'Yalnızca kaza ederler; ayrıca fidye ödemezler.',
        safii: 'Çocukları için korkmuşlarsa hem kaza ederler hem her gün için fidye verirler.',
        maliki: 'Hamile yalnız kaza eder; emziren kadın hem kaza eder hem fidye verir.',
        hanbeli: 'Çocuktan endişe ederlerse kaza ve fidye gerekir; kendilerinden korkarlarsa yalnız kaza ederler.',
        dalilSummary: 'Bakara 184 ayetinin tefsiri ve İbn Abbas ile İbn Ömer\'in fetvaları.',
        usulNote: 'Hastalık illetine kıyas ile fidye nassının kapsamı.'
      }
    ],
    madhhabs: {
      hanefi: {
        verdictTitle: 'Kasıtlı Yiyene Kefaret Gerekir, Zevale Kadar Niyet Caiz',
        description: 'Ramazan\'ın hürmetini kasten çiğneyen, mazeretsiz gıda alan kimse 60 gün kefaret tutmalıdır. İğne ve damardan sıvı alma bedene gıda/kuvvet verdiği için orucu bozar.',
        evidence: 'Ramazan hürmetinin kasten ihlal edilmesindeki müşterek illet.',
        keySource: 'el-İhtiyâr li-Ta\'lîli\'l-Muhtâr & el-Hidâye',
        scholar: 'İmâm-ı Âzam Ebû Hanîfe'
      },
      safii: {
        verdictTitle: 'Kefaret Yalnız Münasebetedir, Geceden Niyet Şart',
        description: 'Şâfiî mezhebine göre kefaret nassın doğrudan zikrettiği cinsel birleşmeyle sınırlıdır. Kasten yiyip içen kimse büyük günah işlemiştir ancak ona sadece 1 gün kaza gerekir.',
        evidence: 'A\'râbî hadisinde Resûlullah\'ın sadece cima yapan şahsa kefaret emretmesi.',
        keySource: 'Minhâcü\'t-Tâlibîn & Ravdatü\'t-Tâlibîn',
        scholar: 'İmam Şâfiî, İmam Nevevî'
      },
      maliki: {
        verdictTitle: 'Bir Niyet Ay Boyunca Yeter, Kasıtlı Yiyene Kefaret',
        description: 'Ramazan orucu tek bir bütün ibadettir; ayın başında niyet eden kimse araya hastalık veya yolculuk girip orucu kesmedikçe her gün ayrı niyet etmese de orucu sahihtir.',
        evidence: 'Ramazan ayının tek bir ibadet bütünü olması kuralı.',
        keySource: 'el-Müdevvene & Bidayetü\'l-Müctehid',
        scholar: 'İmam Mâlik b. Enes'
      },
      hanbeli: {
        verdictTitle: 'Hacamat Orucu Bozar, Geceden Niyet Farzdır',
        description: 'Hanbelî mezhebinde zahir hadislere sıkı bağlılık esastır. Hacamat yaptıranın orucu bozulur ve kaza etmesi gerekir.',
        evidence: '"Hacamat yapanın da yaptıranın da orucu bozulmuştur" (Ebû Dâvûd) hadisi.',
        keySource: 'el-Muğnî & Keşşâfü\'l-Kınâ',
        scholar: 'İmam Ahmed b. Hanbel'
      }
    }
  },

  zekat: {
    topicId: 'zekat',
    title: 'Zekât, Sadaka ve Fıtır',
    summary: 'Nisab miktarları, zinet eşyalarının zekatı, para olarak ödeme, tarım ürünlerinde öşür ve zekat sarf yerleri.',
    consensus: [
      'Nisab miktarı mala sahip olan müslümanın yılda bir kez %2.5 (kırkta bir) zekat vermesi farzdır.',
      'Zekat Tevbe 60 ayetinde belirtilen sekiz sınıfa verilir.',
      'Ana, baba, eş ve çocuklara zekat verilemeyeceğinde icmâ vardır.'
    ],
    ikhtilafCause: 'Kadınların kullandığı altın/gümüş takıların ticaret malı sayılıp sayılmayacağı ve toprak mahsullerinde masraf düşülüp düşülmeyeceği.',
    subtopics: [
      'Tümü',
      'Altın & Zinet Eşyası',
      'Ödeme Şekli & Para',
      'Toprak Mahsulleri (Öşür)',
      'Borç & Sarf Yerleri'
    ],
    issues: [
      {
        id: 'zek_zinet',
        subtopic: 'Altın & Zinet Eşyası',
        issue: 'Kadının Şahsî Zinet Eşyasının (Altın) Zekâtı',
        hanefi: 'Farzdır. Nisaba (80.18 gr) ulaşan her altının (kullanım takısı dahil) zekâtı verilir.',
        safii: 'Farz değildir. Mubah ölçüdeki şahsi kullanım zinetine zekat düşmez.',
        maliki: 'Farz değildir. Kullanılan zinet ticaret malı hükmünde değildir.',
        hanbeli: 'Farz değildir (Mubah kullanım takısı zekattan muaftır).',
        dalilSummary: 'Efendimiz\'in kolunda kalın altın bilezik gören kadına "Bunun zekatını veriyor musun?" uyarısı.',
        usulNote: 'Altın ve gümüşün zatında nemâ (artıcı potansiyel) bulunması vs kullanım eşyası sayılması.'
      },
      {
        id: 'zek_kiymet',
        subtopic: 'Ödeme Şekli & Para',
        issue: 'Zekâtı Değer/Para (Kıymet) Olarak Vermek',
        hanefi: 'Caizdir ve fakirin ihtiyacını gidermede çoğu zaman daha efdaldir.',
        safii: 'Caiz değildir. Malın kendi cinsinden (ör. buğdaysa buğday, koyunsa koyun) verilmelidir.',
        maliki: 'Zaruret olmadıkça mekruhtur; aynî verilmesi asıldır.',
        hanbeli: 'Zaruret veya açık maslahat olmadıkça caiz değildir.',
        dalilSummary: 'Muâz b. Cebel\'in Yemen halkından zekatı kumaş ve elbise olarak alması.',
        usulNote: 'İbadetin taabbudî lafzına riayet vs illet ve maksadın (fakirin ihtiyacını görme) gözetilmesi.'
      },
      {
        id: 'zek_borc',
        subtopic: 'Borç & Sarf Yerleri',
        issue: 'Borcun Zekât Matrahından Düşülmesi',
        hanefi: 'Vadesi gelmiş veya gelecek borçlar eldeki zekata tabi mallardan düşülür.',
        safii: 'Borç zekat yükümlülüğünü düşürmez; elde nisap miktarı mal varsa zekatı verilir.',
        maliki: 'Yalnızca altın ve gümüşte borç düşülür; tarım ürünü ve hayvanda borç düşülmez.',
        hanbeli: 'Bütün mallarda borç nisap miktarından tenzil edilir.',
        dalilSummary: 'Hz. Osman\'ın "Bu sizin zekat ayınızdır, borcu olan borcunu ödesin" hutbesi.',
        usulNote: 'Zekatın mala mı (ayn) yoksa şahsın zimmetine mi taalluk ettiği usûlî ihtilafı.'
      },
      {
        id: 'zek_cocuk_mal',
        subtopic: 'Borç & Sarf Yerleri',
        issue: 'Çocuğun ve Akıl Hastasının Malından Zekât',
        hanefi: 'Farz değildir; zekat mükellefiyet ibadetidir, velisi onların malından zekat vermez.',
        safii: 'Farzdır; zekat mala bağlı haktır, velisi çocuk adına zekatı ödemek zorundadır.',
        maliki: 'Farzdır; veli çocuk ve delinin malının zekatını verir.',
        hanbeli: 'Farzdır; mal nisaba ulaşmışsa veli tarafından zekatı ödenir.',
        dalilSummary: '"Yetimlerin mallarını ticarete koyun ki zekat onu eritmesin" hadisi.',
        usulNote: 'Zekatın sırf ibadet mi yoksa mali bir vergi/hak mı olduğu usûlî ayrımı.'
      }
    ],
    madhhabs: {
      hanefi: {
        verdictTitle: 'Altın Takıdan Zekat Verilir, Para Olarak Ödemek Caiz',
        description: 'Hanefî mezhebinde altının zatında nemâ potansiyeli vardır. Kadının kolundaki bilezik de olsa nisabı aşarsa zekatı verilir.',
        evidence: 'Efendimiz\'in kolunda altın bilezik gören kadını uyarması.',
        keySource: 'el-Binâye & el-Mebsût',
        scholar: 'İmâm-ı Âzam Ebû Hanîfe'
      },
      safii: {
        verdictTitle: 'Zinet Eşyası Tüketim Eşyasıdır, Zekatı Yoktur',
        description: 'Şâfiîlere göre kadının meşru ölçüde taktığı altın binek veya giysi gibidir, ticaret için tutulmadığından zekattan muaftır.',
        evidence: 'Hz. Cabir ve İbn Ömer\'den gelen zinet rivayetleri.',
        keySource: 'Minhâcü\'t-Tâlibîn & el-Ümm',
        scholar: 'İmam Şâfiî'
      },
      maliki: {
        verdictTitle: 'Kullanım Takısı Muaf, Tarım Ürünlerinde Depolanabilirlik Şart',
        description: 'Mâlikî mezhebinde zinetten zekat alınmaz. Toprak mahsullerinde bozulmadan saklanabilen ürünler zekata tabidir.',
        evidence: 'Medine halkının zinetlerinden zekat vermeme tatbikatı.',
        keySource: 'el-Müdevvene',
        scholar: 'İmam Mâlik'
      },
      hanbeli: {
        verdictTitle: 'Zinet Muaf, Borç Zekat Nisabını Düşürür',
        description: 'Hanbelî fıkhında borçlar zekat matrahından düşülür. Zinet eşyası kiraya verilmek için tutulmadıkça zekatsızdır.',
        evidence: 'İbn Kudâme\'nin el-Muğnî\'deki cemleri.',
        keySource: 'el-Muğnî',
        scholar: 'İmam Ahmed b. Hanbel'
      }
    }
  },

  hac: {
    topicId: 'hac',
    title: 'Hac ve Umre Menâsiki',
    summary: 'İhram, tavaf, Arafat vakfesi, Müzdelife ve Mina menasiki, haccın farz ve vacipleri.',
    consensus: [
      'Gücü yetene ömründe bir defa haccetmenin farz oluşunda kesin icmâ vardır.',
      'Arafat vakfesi olmadan haccın sahih olmayacağı kesin Nebevî nassla sabittir.',
      'Kâbe\'yi tavafın farz olduğu Hac 29 ile sabittir.'
    ],
    ikhtilafCause: 'Menasikteki vaciplerin terkinin kurban (dem) ile telafi edilip edilemeyeceği ve tavafın abdestsiz yapılması hali.',
    subtopics: ['Tümü', 'İhram & Yasaklar', 'Vakfe & Müzdelife', 'Tavaf & Sa\'y'],
    issues: [
      {
        id: 'hac_tavaf_abdest',
        subtopic: 'Tavaf & Sa\'y',
        issue: 'Ziyaret Tavafında Abdestli Olmanın Hükmü',
        hanefi: 'Vâciptir. Abdestsiz tavaf geçerlidir ancak dem (kurban) cezası gerekir.',
        safii: 'Farz / Şarttır. Abdestsiz yapılan tavaf batıldır, namaz gibi hükümsüzdür.',
        maliki: 'Farz / Şarttır. Temizlik olmadan tavaf sahih olmaz.',
        hanbeli: 'Farz / Şarttır. Hadesten taharet tavafın sıhhat şartıdır.',
        dalilSummary: '"Beytullah\'ı tavaf etmek namaz kılmak gibidir" hadis-i şerifi.',
        usulNote: 'Hadisteki teşbihin rükün seviyesinde mi yoksa fazilet seviyesinde mi olduğu usûlî tartışması.'
      },
      {
        id: 'hac_kadin_mahrem',
        subtopic: 'İhram & Yasaklar',
        issue: 'Kadının Mahremsiz Farz Hacca Gitmesi',
        hanefi: 'Caiz değildir. Kadının yanında kocası veya ebedi mahremi bulunması vücup şartıdır.',
        safii: 'Güvenilir kadınlar cemaati (sikât nisve) eşliğinde mahremsiz gitmesi caizdir.',
        maliki: 'Güvenilir bir kafile ve yol emniyeti varsa mahremsiz gitmesi caizdir.',
        hanbeli: 'Mahremi bulunmadıkça hacca gitmesi caiz değildir, hac ona farz olmaz.',
        dalilSummary: '"Bir kadın yanında mahremi olmaksızın sefere çıkmasın" hadisi vs Medine ameli.',
        usulNote: 'Yol emniyeti illetinin mevcudiyeti halinde nehyin tahsisi.'
      }
    ],
    madhhabs: {
      hanefi: {
        verdictTitle: 'Hac Üç Türlüdür: İfrad, Kıran ve Temettu\'; Kıran En Efdaldir',
        description: 'Hanefîlerde hacda tavafın abdestli yapılması vaciptir; abdestsiz yapan kurban keserek telafi eder.',
        evidence: 'Hac menasikine dair Nebevî uygulamalar.',
        keySource: 'el-Hidâye & Muhtasaru\'l-Kudûrî',
        scholar: 'İmâm-ı Âzam Ebû Hanîfe'
      },
      safii: {
        verdictTitle: 'Tavafta Taharet Şarttır, İfrad Haccı Efdaldir',
        description: 'Şâfiî mezhebinde tavaf namaz gibidir; hadesle tavaf batıldır.',
        evidence: '"Tavaf namazdır" hadisi.',
        keySource: 'Minhâcü\'t-Tâlibîn',
        scholar: 'İmam Şâfiî'
      },
      maliki: {
        verdictTitle: 'İfrad Haccı Efdaldir, Müzdelife\'de Gecelemek Sünnettir',
        description: 'Mâlikîlerde ihram yasaklarında mazeret olsa dahi fidye gerekir.',
        evidence: 'Medine ameli.',
        keySource: 'el-Müdevvene',
        scholar: 'İmam Mâlik'
      },
      hanbeli: {
        verdictTitle: 'Temettu\' Haccı En Efdaldir',
        description: 'Hanbelî mezhebinde sahabenin çoğunun yaptığı gibi Temettu\' haccı tercih edilir.',
        evidence: 'Veda Haccı rivayetleri.',
        keySource: 'el-Muğnî',
        scholar: 'İmam Ahmed'
      }
    }
  },

  kurban: {
    topicId: 'kurban',
    title: 'Kurban, Akîka ve Nezîr (Adak)',
    summary: 'Udhiyye kurbanının hükmü, ortaklık şartları, hayvanın kusurları ve akîka.',
    consensus: [
      'Kurban ibadetinin meşruiyetinde ve bayram günlerinde edasında ittifak vardır.',
      'Koyun, keçi, sığır ve deveden başka hayvandan kurban olmayacağında icmâ vardır.',
      'Kurban etinden yoksullara pay verilmesinin müstehap oluşunda ittifak edilmiştir.'
    ],
    ikhtilafCause: 'Zengin kimse için kurban kesmenin vücubiyeti ve ortak kesimde niyet birliği şartı.',
    subtopics: ['Tümü', 'Hüküm & Vücup', 'Ortaklık & Kesim', 'Akîka & Kusurlar'],
    issues: [
      {
        id: 'krb_hukum',
        subtopic: 'Hüküm & Vücup',
        issue: 'Kurban Kesmenin Şer\'î Hükmü',
        hanefi: 'Maddi gücü yeten (nisap sahibi) mukim müslümana Vâciptir.',
        safii: 'Sünnet-i Müekkededir (Kifâî sünnettir; ev halkından biri kesince yeter).',
        maliki: 'Sünnet-i Müekkededir; borçlanarak kurban kesmek gerekmez.',
        hanbeli: 'Sünnet-i Müekkededir; imkanı olanın terk etmesi mekruhtur.',
        dalilSummary: '"Gücü yetip de kurban kesmeyen bizim namazgâhımıza yaklaşmasın" hadisi vs "Üç şey bana farz, size sünnettir".',
        usulNote: 'Tehdit içeren hadislerin Hanefîlerde vücup, Cumhurda ise te\'kid ifade etmesi.'
      },
      {
        id: 'krb_ortaklik',
        subtopic: 'Ortaklık & Kesim',
        issue: 'Büyükbaş Kurbanda Ortakların Niyet Birliği',
        hanefi: 'Bütün ortakların ibadet (kurban, akika, adak) kastı taşıması şarttır; biri et kastederse hiçbirininki olmaz.',
        safii: 'Ortaklardan birinin sadece et niyeti taşıması diğer ortakların kurbanına zarar vermez.',
        maliki: 'Büyükbaşta en baştan mülkiyet ortaklığıyla kesim mekruhtur; bir kişi alıp sevabına ortak eder.',
        hanbeli: 'Ortakların bir kısmı et niyeti taşısa da ibadet niyetiyle girenlerin kurbanı sahihtir.',
        dalilSummary: '"Ameller niyetlere göredir" hadisi ve Câbir b. Abdullah ortaklık rivayetleri.',
        usulNote: 'Büyükbaş kurbanın parçalara bölünebilir (tecezzi) bir ibadet olup olmadığı tartışması.'
      }
    ],
    madhhabs: {
      hanefi: {
        verdictTitle: 'Zengine Vâciptir, Ortakların Tamamı İbadet Kastı Taşımalıdır',
        description: 'Hanefî mezhebinde kurban mali bir ibadettir ve imkanı olana vaciptir.',
        evidence: '"Kim imkan bulur da kurban kesmezse..." hadisi.',
        keySource: 'el-İhtiyâr & Bedâiu\'s-Sanâî',
        scholar: 'İmâm-ı Âzam Ebû Hanîfe'
      },
      safii: {
        verdictTitle: 'Sünnet-i Müekkededir, Et Niyetli Ortak Kurbana Mani Değildir',
        description: 'Şâfiîlerde kurban sünnettir; terk eden günaha girmez.',
        evidence: 'Hz. Ebû Bekir ve Ömer\'in farz zannedilmesin diye bazen kurban kesmemesi.',
        keySource: 'Minhâcü\'t-Tâlibîn',
        scholar: 'İmam Şâfiî'
      },
      maliki: {
        verdictTitle: 'Müekked Sünnettir, Sevaba Ortak Etmek Esastır',
        description: 'Mâlikîlerde kurban mühim bir sünnettir.',
        evidence: 'Medine ameli.',
        keySource: 'er-Risâle',
        scholar: 'İmam Mâlik'
      },
      hanbeli: {
        verdictTitle: 'İmkanı Olana Müekked Sünnettir',
        description: 'Hanbelî mezhebinde borç alarak kurban kesmek tavsiye edilmez.',
        evidence: 'İbn Kudâme nakilleri.',
        keySource: 'el-Muğnî',
        scholar: 'İmam Ahmed'
      }
    }
  },

  nikah: {
    topicId: 'nikah',
    title: 'Nikâh, Mehir, Talâk ve Aile Hukuku',
    summary: 'Evlilik akdi, velinin izni, şahitler, talak sayıları, iddet ve nafaka hükümleri.',
    consensus: [
      'Nikâh akdinde icap ve kabulün şart olduğunda ittifak vardır.',
      'Şahitsiz gizli nikâhın bâtıl olduğunda icmâ vardır.',
      'Mehrin kadının hakkı olduğunda ve Nisâ 4 ile farz kılındığında şüphe yoktur.'
    ],
    ikhtilafCause: 'Bâliğa ve reşide olan kadının velisiz nikâh kıyıp kıyamayacağı ve bir mecliste verilen üç talakın hükmü.',
    subtopics: ['Tümü', 'Velî & Şahitlik', 'Mehir & Haklar', 'Talâk & İddet'],
    issues: [
      {
        id: 'nik_veli',
        subtopic: 'Velî & Şahitlik',
        issue: 'Aklı Başında ve Bâliğa Kadının Velisiz Nikâhı',
        hanefi: 'Geçerlidir. Kendi dengiyle (küfüv) ve mehir-i misille evlenirse velisiz nikâhı sahihtir.',
        safii: 'Bâtıldır. Velînin izni ve icabı olmaksızın hiçbir kadının nikâhı geçerli olmaz.',
        maliki: 'Bâtıldır. Velî nikâhın rüknüdür, velisiz nikâh feshedilir.',
        hanbeli: 'Bâtıldır. "Velisiz nikâh bâtıldır, bâtıldır, bâtıldır" nassı mutlaktır.',
        dalilSummary: '"Velisiz nikâh yoktur" hadisi vs "Dul/bâliğa kadın kendisi üzerinde velisinden daha çok hak sahibidir" hadisi.',
        usulNote: 'Hür ve reşit kadının mülkiyet tasarrufu hakkının nikâha kıyası vs veli şartı hadisinin umumiyeti.'
      },
      {
        id: 'nik_uc_talak',
        subtopic: 'Talâk & İddet',
        issue: 'Bir Mecliste Söylenen "Üç Talâk" Kaç Sayılır?',
        hanefi: 'Üç talâk sayılır; bâin talâk meydana gelir, hülle olmaksızın evlenemezler.',
        safii: 'Üç talâk sayılır; haram bir bid\'at talak olmakla birlikte üçü de geçerlidir.',
        maliki: 'Üç talâk sayılır; kesin ayrılık hasıl olur.',
        hanbeli: 'Dört mezhep cumhuru üç sayar (İbn Teymiyye ise bir talâk saymıştır).',
        dalilSummary: 'Hz. Ömer\'in üç talakı infaz etmesi vs İbn Abbas\'ın Asr-ı Saadet rivayeti.',
        usulNote: 'Hz. Ömer\'in maslahat ve caydırıcılık içtihadının bağlayıcılığı.'
      }
    ],
    madhhabs: {
      hanefi: {
        verdictTitle: 'Reşit Kadın Kendi Nikâhını Kıyabilir, İki Erkek Şahit Şarttır',
        description: 'Hanefî mezhebinde kadın kendi tasarrufunda hürdür; velinin rızası olmasa da dengiyle kıyılan nikâh geçerlidir.',
        evidence: 'Bakara 232 ayeti ve "el-eyyimu ehakku bi-nefsihâ" hadisi.',
        keySource: 'el-Mebsût & el-Hidâye',
        scholar: 'İmâm-ı Âzam Ebû Hanîfe'
      },
      safii: {
        verdictTitle: 'Velisiz Nikâh Bâtıldır, İki Âdil Şahit Şarttır',
        description: 'Şâfiî mezhebinde velî nikâhın kurucu rüknüdür.',
        evidence: '"Velisiz ve iki adil şahitsiz nikâh olmaz" hadisi.',
        keySource: 'Minhâcü\'t-Tâlibîn',
        scholar: 'İmam Şâfiî'
      },
      maliki: {
        verdictTitle: 'Velî Farzdır, Nikâhın İlân Edilmesi Esastır',
        description: 'Mâlikîlerde nikâhın gizli kalmaması ve ilân edilmesi şarttır.',
        evidence: 'Medine ameli.',
        keySource: 'el-Müdevvene',
        scholar: 'İmam Mâlik'
      },
      hanbeli: {
        verdictTitle: 'Velî Şarttır, Şart Koşulan Hususlara Riayet Farzdır',
        description: 'Hanbelî fıkhında nikâh akdinde kadının koyduğu meşru şartlar bağlayıcıdır.',
        evidence: '"Müslümanlar şartlarına bağlıdırlar" hadisi.',
        keySource: 'el-Muğnî',
        scholar: 'İmam Ahmed'
      }
    }
  },

  ticaret: {
    topicId: 'ticaret',
    title: 'Büyû\', Alışveriş, Faiz ve Muâmelât',
    summary: 'Alışveriş şartları, riba ve faiz çeşitleri, kabz, selem, şirketler ve muhayyerlik hakları.',
    consensus: [
      'Alışverişin helal, ribanın (faiz) kesin haram oluşunda icmâ vardır.',
      'Karşılıklı rıza olmadan ticaretin caiz olmayacağı Nisâ 29 ile sabittir.',
      'Gara ve belirsizlik içeren aldatıcı satışların haram olduğunda ittifak vardır.'
    ],
    ikhtilafCause: 'Altı ribevî maddede illetin tartı/ölçü mü yoksa gıda/para vasfı mı olduğu.',
    subtopics: ['Tümü', 'Faiz & Riba', 'Kabz & Teslimat', 'Muhayyerlik'],
    issues: [
      {
        id: 'tic_riba_illet',
        subtopic: 'Faiz & Riba',
        issue: 'Ribâ-i Fadl\'da (Fazlalık Faizi) İllet Nedir?',
        hanefi: 'Vezn (tartı) ve Keyl (ölçek) ile satılan cins birliğidir.',
        safii: 'Altın ve gümüşte semeniyet (para oluş); diğer dört maddede ise gıda (mat\'ûm) oluşudur.',
        maliki: 'Gıda olmakla birlikte depolanabilir ve temel besin maddesi (iddihar ve iktitaf) olmasıdır.',
        hanbeli: 'Tartılan ve ölçülen maddeler ile gıdalar olmasıdır.',
        dalilSummary: 'Altı madde hadisi: "Altın altınla, gümüş gümüşle, buğday buğdayla...".',
        usulNote: 'Kıyasın rüknü olan illetin istinbatı (tahricü\'l-menat) usûlî ihtilafı.'
      },
      {
        id: 'tic_kabz_once_satis',
        subtopic: 'Kabz & Teslimat',
        issue: 'Teslim Alınmadan (Kabz Edilmeden) Önce Malın Satışı',
        hanefi: 'Taşınır mallarda kabz şarttır; gayrimenkulde (ev, arsa) helak tehlikesi az olduğu için kabzdan önce satış caizdir.',
        safii: 'İster taşınır ister gayrimenkul olsun kabzedilmedikçe hiçbir mal satılamaz.',
        maliki: 'Yalnızca yiyecek maddelerinde kabz şarttır; diğer mallarda kabzdan önce satılabilir.',
        hanbeli: 'Ölçü ve tartıyla alınan mallarda kabz şarttır; diğerlerinde caizdir.',
        dalilSummary: '"Kabzetmediğin bir yiyeceği satma" hadisi.',
        usulNote: 'Nassın yiyeceğe has oluşu ile bütün mallara kıyas edilip edilemeyeceği.'
      }
    ],
    madhhabs: {
      hanefi: {
        verdictTitle: 'Cins ve Tartı Faizin İlletidir, Gayrimenkul Kabzdan Önce Satılabilir',
        description: 'Hanefî muâmelâtında akitlerin sıhhati ve tarafların rızası esastır.',
        evidence: 'Alışveriş hadisleri ve Kûfe fıkıh kaideleri.',
        keySource: 'el-Mebsût (es-Serahsî) & el-Hidâye',
        scholar: 'İmâm-ı Âzam Ebû Hanîfe, İmam Muhammed'
      },
      safii: {
        verdictTitle: 'Her Malda Kabz Şarttır, Semeniyet Altın ve Gümüşe Hastır',
        description: 'Şâfiî mezhebinde belirsizlikten uzaklık kat\'î şarttır.',
        evidence: 'Nebevî nehiyler.',
        keySource: 'el-Ümm',
        scholar: 'İmam Şâfiî'
      },
      maliki: {
        verdictTitle: 'Yiyecekte İddihar Şarttır, Maslahat-ı Mürsele Gözetilir',
        description: 'Mâlikî mezhebinde piyasa maslahatı ve istihsan geniş uygulanır.',
        evidence: 'Medine çarşısı ameli.',
        keySource: 'el-Müdevvene',
        scholar: 'İmam Mâlik'
      },
      hanbeli: {
        verdictTitle: 'Akit Serbestisi Esastır, Faiz Şüphesinden Kaçınılır',
        description: 'Hanbelî mezhebinde nassa aykırı olmayan her şart akitte geçerlidir.',
        evidence: '"Müslümanlar şartlarına bağlıdır" hadisi.',
        keySource: 'el-Muğnî',
        scholar: 'İmam Ahmed'
      }
    }
  },

  'helal-haram': {
    topicId: 'helal-haram',
    title: 'Helâller, Harâmlar, Yiyecek ve İçecekler',
    summary: 'Yiyecekler, deniz ürünleri, ehlî hayvanlar, giyim ve ziynet hükümleri.',
    consensus: [
      'Leş, akıtılmış kan, domuz eti ve Allah\'tan başkası adına kesilenlerin haram olduğunda icmâ vardır.',
      'Sarhoşluk veren her içkinin haram olduğunda ittifak vardır.',
      'Zaruret halinde haramdan ölmeyecek kadar yemenin caiz oluşunda icmâ vardır.'
    ],
    ikhtilafCause: 'Denizden çıkan balık dışındaki canlıların (midye, kalamar, yengeç) helal olup olmadığı.',
    subtopics: ['Tümü', 'Deniz Canlıları', 'Kara Hayvanları', 'Giyim & Ziynet'],
    issues: [
      {
        id: 'hel_deniz_canlilari',
        subtopic: 'Deniz Canlıları',
        issue: 'Deniz Canlılarından Balık Dışındakilerin Yenmesi (Midye, Karides, Istakoz)',
        hanefi: 'Tahrîmen Mekruhtur / Caiz değildir. Deniz canlılarından yalnızca balık suretinde olanlar helaldir.',
        safii: 'Helaldir. Denizde yaşayan ve sadece suda barınabilen her canlı helaldir.',
        maliki: 'Helaldir. Denizden çıkan her şey istisnasız helaldir.',
        hanbeli: 'Helaldir (Yalnızca zehirli olanlar veya timsah/kurbağa gibi karada da yaşayanlar hariç).',
        dalilSummary: '"Denizin suyu temiz, ölüsü helaldir" hadisi vs A\'râf 157 "Habâis (pis şeyler) haram kılınmıştır".',
        usulNote: 'Hanefîler balık dışındaki böcek ve kabukluları "habâis" kapsamında değerlendirirken; Cumhur hadisin umumiyetini esas almıştır.'
      },
      {
        id: 'hel_at_eti',
        subtopic: 'Kara Hayvanları',
        issue: 'At Etinin Yenmesinin Hükmü',
        hanefi: 'Tenzihen Mekruhtur (İmâm-ı Âzam). İmam Ebû Yûsuf ve İmam Muhammed\'e göre ise helaldir.',
        safii: 'Helaldir ve caizdir.',
        maliki: 'Haramdır / Mekruhtur.',
        hanbeli: 'Mubahtır ve helaldir.',
        dalilSummary: 'Hayber günü ehli eşeklerin haram kılınıp at etine ruhsat verilmesi rivayeti.',
        usulNote: 'Atın cihat vasıtası olması sebebiyle korunması illeti ve nassın delaleti.'
      }
    ],
    madhhabs: {
      hanefi: {
        verdictTitle: 'Yalnız Balık Helaldir, Habâis Olan Her Şey Haramdır',
        description: 'Hanefî mezhebinde temiz fıtratın tiksindiği kabuklular ve haşerat helal görülmez.',
        evidence: 'A\'râf 157 âyet-i kerimesi.',
        keySource: 'el-Hidâye',
        scholar: 'İmâm-ı Âzam Ebû Hanîfe'
      },
      safii: {
        verdictTitle: 'Deniz Canlılarının Tamamı Helaldir',
        description: 'Şâfiîlere göre denizin ölüsü mutlaktır, balık dışı su canlıları da helaldir.',
        evidence: '"Denizin suyu temiz, ölüsü helaldir" hadisi.',
        keySource: 'Minhâcü\'t-Tâlibîn',
        scholar: 'İmam Şâfiî'
      },
      maliki: {
        verdictTitle: 'Deniz Avı İstisnasız Helaldir',
        description: 'Mâlikî mezhebinde deniz hayvanlarının hepsi yenebilir.',
        evidence: 'Mâide 96 ayeti.',
        keySource: 'el-Müdevvene',
        scholar: 'İmam Mâlik'
      },
      hanbeli: {
        verdictTitle: 'Zararlı Olmayan Deniz Canlıları Helaldir',
        description: 'Hanbelîlerde suda yaşayan ve karada yaşayamayan canlılar helaldir.',
        evidence: 'Hadis-i şerifin umum lafzı.',
        keySource: 'el-Muğnî',
        scholar: 'İmam Ahmed'
      }
    }
  },

  ferais: {
    topicId: 'ferais',
    title: 'Ferâiz ve Vasiyet (İslam Miras Hukuku)',
    summary: 'Miras payları, asabe, vasiyet sınırları ve mirastan mahrumiyet sebepleri.',
    consensus: [
      'Nisâ suresinde belirtilen miras paylarının (1/2, 1/4, 1/8, 2/3, 1/3, 1/6) farz oluşunda icmâ vardır.',
      'Vasiyetin mirasın en fazla üçte birinden yapılabileceğinde ittifak vardır.',
      'Katilin maktule mirasçı olamayacağı kesin nebevî hükümle sabittir.'
    ],
    ikhtilafCause: 'Dede ile kardeşlerin birlikte bulunması halinde dedenin kardeşleri düşürüp düşürmeyeceği (hacb) meselesi.',
    subtopics: ['Tümü', 'Dede & Kardeşler', 'Vasiyet Sınırları', 'Mahrumiyet'],
    issues: [
      {
        id: 'fer_dede_kardes',
        subtopic: 'Dede & Kardeşler',
        issue: 'Dede ile Kardeşlerin Birlikte Mirasçılığı',
        hanefi: 'Dede baba gibidir; kardeşlerin tamamını mirastan düşürür (İmâm Ebû Hanîfe görüşü).',
        safii: 'Dede kardeşlerle birlikte miras alır (mukāseme); onları tamamen düşürmez.',
        maliki: 'Dede kardeşleri düşürmez, payı en hayırlı şekilde taksim edilir.',
        hanbeli: 'Dede kardeşlerle birlikte mirasa iştirak eder (İmameyn görüşü gibi).',
        dalilSummary: 'Hz. Ebû Bekir\'in dedeyi baba sayması vs Hz. Ali ve Zeyd b. Sâbit\'in mukāseme içtihadı.',
        usulNote: 'Asabe-i akraba hiyerarşisinde babalık cüz\'ünün üstünlüğü.'
      },
      {
        id: 'fer_mirasciya_vasiyet',
        subtopic: 'Vasiyet Sınırları',
        issue: 'Vasiyetin Mirasçıya Yapılması',
        hanefi: 'Mirasçılardan birine yapılan vasiyet diğer mirasçılar izin vermedikçe batıldır.',
        safii: 'Diğer mirasçıların rızası olmadıkça mirasçıya vasiyet geçersizdir.',
        maliki: 'Bütün mirasçıların icazeti olmadıkça caiz değildir.',
        hanbeli: 'Mirasçılar onaylarsa geçerlidir, onaylamazsa batıldır.',
        dalilSummary: '"Mirasçı için vasiyet yoktur, meğer ki diğer vârisler izin versin" hadisi.',
        usulNote: 'Nass ile tayin edilen ferâiz hisselerinin vasiyetle değiştirilemeyeceği ilkesi.'
      }
    ],
    madhhabs: {
      hanefi: {
        verdictTitle: 'Dede Baba Hükmündedir, Vasiyet 1/3 İle Sınırlıdır',
        description: 'İmâm-ı Âzam\'a göre dede, babanın yokluğunda bütün asabe haklarına sahiptir ve kardeşleri mirastan men eder.',
        evidence: 'Hz. Ebû Bekir (r.a.) ve İbn Abbas\'ın fetvaları.',
        keySource: 'es-Sirâciyye fi\'l-Ferâiz & el-Hidâye',
        scholar: 'İmâm-ı Âzam Ebû Hanîfe'
      },
      safii: {
        verdictTitle: 'Dede Kardeşlerle Paylaşır (Mukāseme)',
        description: 'Şâfiî mezhebinde dede kardeşleri düşürmez; kardeşler gibi taksimata girer.',
        evidence: 'Hz. Zeyd b. Sâbit ve Hz. Ali\'nin feraiz içtihatları.',
        keySource: 'Minhâcü\'t-Tâlibîn',
        scholar: 'İmam Şâfiî'
      },
      maliki: {
        verdictTitle: 'Zeyd b. Sabit Usûlü Esastır',
        description: 'Mâlikî mezhebi miras taksimatında Medine\'nin feraiz üstadı Zeyd b. Sâbit\'in kurallarını tatbik eder.',
        evidence: 'Medine ameli.',
        keySource: 'el-Müdevvene',
        scholar: 'İmam Mâlik'
      },
      hanbeli: {
        verdictTitle: 'Katil Mirastan Kesinlikle Mahrûmdur',
        description: 'Hanbelîlerde kasten veya hataen öldüren kimse mirastan pay alamaz.',
        evidence: '"Katil için mirastan bir pay yoktur" hadis-i şerifi.',
        keySource: 'el-Muğnî',
        scholar: 'İmam Ahmed'
      }
    }
  }
}
