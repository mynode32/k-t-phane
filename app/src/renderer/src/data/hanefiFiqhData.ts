export type HanefiLevelKey = 'kolay' | 'orta' | 'zor'

export interface HanefiTierContent {
  sourceTitle: string
  author: string
  bookId: string
  detailLabel: string
  textAr: string
  textTr: string
  dalilNote?: string
}

export interface HanefiKeyTerm {
  termAr: string
  termTr: string
  meaning: string
}

export interface HanefiFiqhIssue {
  id: string
  subtopic: string
  title: string
  muftaBihSummary: string
  imamNote: string
  keyTerms: HanefiKeyTerm[]
  kolay: HanefiTierContent
  orta: HanefiTierContent
  zor: HanefiTierContent
}

export interface HanefiTopicData {
  id: string
  title: string
  arabicTitle: string
  summary: string
  subtopics: string[]
  usulPrinciple: string
  zahiruRivayeNote: string
  issues: HanefiFiqhIssue[]
}

export const HANEFI_LEVEL_CONFIG: Record<
  HanefiLevelKey,
  {
    key: HanefiLevelKey
    name: string
    shortTitle: string
    title: string
    detailBadge: string
    description: string
    books: { id: string; title: string; author: string; century: string; role: string }[]
    bgClass: string
    borderClass: string
    headerBgClass: string
    badgeClass: string
    accentTextClass: string
  }
> = {
  kolay: {
    key: 'kolay',
    name: 'Kolay Kaynak (Az Ayrıntılı)',
    shortTitle: 'Kolay • Az Ayrıntılı',
    title: '1. Kademe: Kolay Kaynak — Az Ayrıntılı (Muhtasar & İlmihal Metinleri)',
    detailBadge: 'Müftâ-bih Öz Hüküm • Başlangıç',
    description:
      'Delil tartışmalarına ve mezhep içi uzun ihtilaflara girmeden doğrudan amel edilecek sahih ve müftâ-bih hükümleri sade, berrak bir dille sunan muhtasar metinler.',
    books: [
      {
        id: 'nur-al-idah',
        title: "Nûru'l-Îzâh ve Necâtü'l-Ervâh",
        author: 'Hasan b. Ammâr eş-Şurunbulâlî',
        century: 'v. 1069/1659',
        role: 'İbadet fıkhının en meşhur başlangıç metni'
      },
      {
        id: 'mukhtasar-al-quduri',
        title: "Muhtasaru'l-Kudûrî (el-Kitâb)",
        author: "Ebü'l-Hüseyn Ahmed el-Kudûrî",
        century: 'v. 428/1037',
        role: 'Hanefî mezhebinde «el-Kitâb» unvanlı temel muhtasar'
      },
      {
        id: 'multaqa-al-abhur',
        title: "Mülteka'l-Ebhur",
        author: 'İbrâhim el-Halebî',
        century: 'v. 956/1549',
        role: 'Osmanlı medrese ve mahkemelerinin resmî el kitabı'
      }
    ],
    bgClass: 'bg-emerald-50/40 dark:bg-emerald-950/25',
    borderClass: 'border-emerald-600/40 dark:border-emerald-700/60',
    headerBgClass: 'bg-emerald-100/80 dark:bg-emerald-950/70',
    badgeClass: 'bg-emerald-700 text-white',
    accentTextClass: 'text-emerald-950 dark:text-emerald-200'
  },
  orta: {
    key: 'orta',
    name: 'Orta Kaynak (Ayrıntılı & Delilli)',
    shortTitle: 'Orta • Ayrıntılı (Delilli)',
    title: "2. Kademe: Orta Kaynak — Ayrıntılı (Zâhirü'r-Rivâye, Ta'lîl & Delilli Şerhler)",
    detailBadge: 'Hükmün İlleti • İmâmeyn Görüşleri',
    description:
      'Hükümlerin illet ve hikmetlerini, âyet ve hadis delillerini, İmâm-ı Âzam Ebû Hanîfe ile İmam Ebû Yûsuf ve İmam Muhammed (İmâmeyn) arasındaki görüş farklarını dengeli bir ayrıntıyla açıklayan eserler.',
    books: [
      {
        id: 'al-ikhtiyar-mawsili',
        title: "el-İhtiyâr li-Ta'lîli'l-Muhtâr",
        author: 'Abdullah b. Mahmûd el-Mevsılî',
        century: 'v. 683/1284',
        role: 'Hükümlerin illetlerini ve delillerini en berrak açıklayan şerh'
      },
      {
        id: 'al-jami-al-saghir-shaybani',
        title: "el-Câmiu's-Sağîr",
        author: 'İmam Muhammed b. Hasan eş-Şeybânî',
        century: 'v. 189/805',
        role: "Zâhirü'r-Rivâye'nin 1532 meselelik temel kaynağı"
      },
      {
        id: 'al-hidaya-marghinani',
        title: "el-Hidâye fî Şerhi Bidâyeti'l-Mübtedî",
        author: 'Burhâneddin el-Merğînânî',
        century: 'v. 593/1197',
        role: 'Hanefî fıkhının en muteber delilli orta-ileri şerhi'
      }
    ],
    bgClass: 'bg-amber-50/45 dark:bg-amber-950/25',
    borderClass: 'border-amber-600/45 dark:border-amber-700/60',
    headerBgClass: 'bg-amber-100/80 dark:bg-amber-950/70',
    badgeClass: 'bg-amber-700 text-white',
    accentTextClass: 'text-amber-950 dark:text-amber-200'
  },
  zor: {
    key: 'zor',
    name: 'Zor Kaynak (Çok Ayrıntılı Tahkik)',
    shortTitle: 'Zor • Çok Ayrıntılı',
    title: '3. Kademe: Zor Kaynak — Çok Ayrıntılı (Mebsût, İstinbat & Tahkikli Büyük Şerhler)',
    detailBadge: 'Usûlî İstinbat • Fürû & Hadis Tahrici',
    description:
      'Meselenin usûl-i fıkıh kaideleriyle istinbatını, hadis sened ve tahriçlerini, nadir meseleleri (nevâdir), kıyas ve istihsan inceliklerini en geniş teferruatıyla ele alan ansiklopedik şerhler.',
    books: [
      {
        id: 'al-mabsut-sarakhsi',
        title: 'el-Mebsût',
        author: "Şemsü'l-Eimme es-Serahsî",
        century: 'v. 483/1090',
        role: '30 ciltlik en büyük Hanefî delil ve istinbat külliyatı'
      },
      {
        id: 'al-binaya-sharh-hidaya',
        title: "el-Binâye fî Şerhi'l-Hidâye",
        author: 'Bedrüddin el-Aynî',
        century: 'v. 855/1451',
        role: 'el-Hidâye üzerine hadis ve lügat tahkikli muazzam şerh'
      }
    ],
    bgClass: 'bg-purple-50/35 dark:bg-purple-950/25',
    borderClass: 'border-purple-600/40 dark:border-purple-700/60',
    headerBgClass: 'bg-purple-100/80 dark:bg-purple-950/70',
    badgeClass: 'bg-purple-800 text-white',
    accentTextClass: 'text-purple-950 dark:text-purple-200'
  }
}

export const HANEFI_FIQH_TOPICS: HanefiTopicData[] = [
  {
    id: 'taharet',
    title: 'Tahâret (Abdest, Gusül, Sular ve Mesh)',
    arabicTitle: 'كِتَابُ الطَّهَارَةِ',
    summary:
      'Hanefî mezhebinde abdestin rükünleri, sünnetleri, abdesti bozan haller, guslün farzları, mest üzerine mesh ve temizleyici suların ahkâmı.',
    subtopics: ['Tümü', 'Abdestin Farzları', 'Abdesti Bozanlar', 'Gusül', 'Sular & Teyemmüm', 'Mest Üzerine Mesh'],
    usulPrinciple:
      'Hanefî usûlünde Kur’ân’ın kat‘î nassına (Mâide 5/6) haber-i vâhid ile ziyade (nesih mahiyetinde şart) yapılamaz; bu sebeple abdestte niyet ve tertip farz değil, müekked sünnettir.',
    zahiruRivayeNote:
      'Zâhirü’r-Rivâye’de (el-Asl ve el-Câmiu’s-Sağîr) abdestin farzları dört, guslün farzları ise mazmaza ve istinşak dahil üç olarak sabittir.',
    issues: [
      {
        id: 'taharet-abdest-farz',
        subtopic: 'Abdestin Farzları',
        title: 'Abdestin Farzları (Rükünleri) ve Niyetin Hükmü',
        muftaBihSummary:
          'Abdestin farzı dörttür: Yüzü yıkamak, kolları dirseklerle beraber yıkamak, başın dörtte birini meshetmek ve ayakları topuklarla beraber yıkamak. Niyet, besmele ve tertip müekked sünnettir.',
        imamNote:
          'İmâm-ı Âzam Ebû Hanîfe, İmam Ebû Yûsuf ve İmam Muhammed bu dört farzda ve niyetin sünnet olduğunda ittifak etmiştir; başın meshi miktarında üç parmak / dörtte bir ölçü esas alınmıştır.',
        keyTerms: [
          { termAr: 'الْفَرْضُ', termTr: 'Farz', meaning: 'Kat‘î delille sabit olan, terkinde ibadetin sahih olmadığı rükün.' },
          { termAr: 'الْغَسْلُ', termTr: 'Gasl (Yıkamak)', meaning: 'Suyun uzuv üzerinden en az bir iki damla akacak şekilde isâle edilmesi.' },
          { termAr: 'الْمَسْحُ', termTr: 'Mesh', meaning: 'Islak eli uzva dokundurmak (isâbet ettirmek).' },
          { termAr: 'النَّاصِيَةُ', termTr: 'Nâsiye', meaning: 'Başın ön kısmı (yaklaşık dörtte birlik miktar).' }
        ],
        kolay: {
          sourceTitle: "Muhtasaru'l-Kudûrî & Nûru'l-Îzâh",
          author: 'İmam Kudûrî & Şurunbulâlî',
          bookId: 'mukhtasar-al-quduri',
          detailLabel: 'Az Ayrıntılı • Öz Metin',
          textAr:
            'فَرْضُ الطَّهَارَةِ غَسْلُ الأَعْضَاءِ الثَّلَاثَةِ وَمَسْحُ الرَّأْسِ، وَالْمِرْفَقَانِ وَالْكَعْبَانِ يَدْخُلَانِ فِي الْغَسْلِ، وَالْمَفْرُوضُ فِي مَسْحِ الرَّأْسِ مِقْدَارُ النَّاصِيَةِ وَهُوَ رُبْعُ الرَّأْسِ. وَسُنَنُ الطَّهَارَةِ: النِّيَّةُ وَالتَّسْمِيَةُ وَغَسْلُ الْيَدَيْنِ قَبْلَ إِدْخَالِهِمَا الإِنَاءَ وَالتَّرْتِيبُ وَالْمُوَالَاةُ.',
          textTr:
            'Abdestin farzı; üç uzvu (yüzü, kolları ve ayakları) yıkamak ve başı meshetmektir. Dirsekler ve topuklar yıkama hükmüne dahildir. Başın meshinde farz olan miktar nâsiye (perçem) kadardır ki bu da başın dörtte biridir. Abdestin sünnetleri ise; niyet etmek, besmele çekmek, elleri kaba sokmadan önce yıkamak, sıraya (tertibe) uymak ve uzuvları ara vermeden (muvâlât ile) yıkamaktır.'
        },
        orta: {
          sourceTitle: "el-İhtiyâr li-Ta'lîli'l-Muhtâr & el-Hidâye",
          author: 'İmam Mevsılî & Merğînânî',
          bookId: 'al-hidaya-marghinani',
          detailLabel: 'Orta Ayrıntılı • Delil ve İllet İzahı',
          textAr:
            'قَالَ اللَّهُ تَعَالَى: ﴿يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا قُمْتُمْ إِلَى الصَّلَاةِ فَاغْسِلُوا وُجُوهَكُمْ وَأَيْدِيَكُمْ إِلَى الْمَرَافِقِ وَامْسَحُوا بِرُءُوسِكُمْ وَأَرْجُلَكُمْ إِلَى الْكَعْبَيْنِ﴾. فَفَرْضُ الطَّهَارَةِ غَسْلُ الأَعْضَاءِ الثَّلَاثَةِ وَمَسْحُ الرَّأْسِ بِهَذَا النَّصِّ؛ وَالْغَسْلُ هُوَ الإِسَالَةُ، وَالْمَسْحُ هُوَ الإِصَابَةُ، وَحَدُّ الْوَجْهِ مِنْ قُصَاصِ الشَّعْرِ إِلَى أَسْفَلِ الذَّقَنِ وَمِنَ الأُذُنِ إِلَى الأُذُنِ. وَلَيْسَ النِّيَّةُ بِفَرْضٍ فِي الْوُضُوءِ لأَنَّهُ طَهَارَةٌ بِالْمَاءِ فَأَشْبَهَ غَسْلَ الثَّوْبِ عَنِ النَّجَاسَةِ.',
          textTr:
            'Yüce Allah Mâide Sûresi 6. âyette şöyle buyurmuştur: «Ey iman edenler! Namaza kalkacağınız zaman yüzlerinizi, dirseklere kadar ellerinizi yıkayın; başlarınızı meshedin ve topuklara kadar ayaklarınızı yıkayın.» İşte bu kat‘î nass ile abdestin farzı üç uzvu yıkamak ve başı meshetmektir. Yıkamak (gasl), suyun uzuv üzerinden akıtılmasıdır; mesh ise ıslaklığın uzva değdirilmesidir. Yüzün sınırı saç bitiminden çene altına ve kulak yumuşağından diğer kulak yumuşağına kadardır. Abdestte niyet farz değildir; çünkü su ile yapılan tahâret bizzat temizleyici olup elbiseden necâseti yıkamaya benzer; namazın sıhhati için şart oluşu niyet olmaksızın da gerçekleşir.',
          dalilNote: 'Mâide 5/6 âyetinin zâhiri ve المغيرة بن شعبة (r.a.) rivayetindeki nâsiye meshi hadisi.'
        },
        zor: {
          sourceTitle: "el-Mebsût & el-Binâye fî Şerhi'l-Hidâye",
          author: "Şemsü'l-Eimme es-Serahsî & Bedrüddin el-Aynî",
          bookId: 'al-binaya-sharh-hidaya',
          detailLabel: 'Çok Ayrıntılı • Usûlî İstinbat ve Münazara',
          textAr:
            'اعْلَمْ أَنَّ الأَصْلَ عِنْدَ أَصْحَابِنَا أَنَّ الزِّيَادَةَ عَلَى النَّصِّ نَسْخٌ، فَلَا يَجُوزُ إِثْبَاتُ فَرْضِيَّةِ النِّيَّةِ وَالتَّرْتِيبِ وَالْمُوَالَاةِ بِخَبَرِ الْوَاحِدِ عَلَى كِتَابِ اللَّهِ تَعَالَى؛ لأَنَّ اللَّهَ تَعَالَى عَلَّقَ حُصُولَ الطَّهَارَةِ بِالأَفْعَالِ الأَرْبَعَةِ الْمَذْكُورَةِ فِي الآيَةِ بِلَا شَرْطِ نِيَّةٍ، وَحَرْفُ الْوَاوِ فِي لُغَةِ الْعَرَبِ لِمُطْلَقِ الْجَمْعِ لَا لِلتَّرْتِيبِ. وَأَمَّا الْبَاءُ فِي قَوْلِهِ تَعَالَى ﴿بِرُءُوسِكُمْ﴾ فَلِلإِلْصَاقِ؛ فَيَقْتَضِي اسْتِيعَابَ آلَةِ الْمَسْحِ وَهِيَ الْيَدُ أَوْ ثَلَاثُ أَصَابِعَ، وَقَدْ بَيَّنَهُ النَّبِيُّ ﷺ بِفِعْلِهِ حِينَ مَسَحَ بِنَاصِيَتِهِ فَلَحِقَ الْبَيَانُ بِالْمُجْمَلِ وَصَارَ رُبْعُ الرَّأْسِ فَرْضًا مَقْطُوعًا بِهِ عَمَلًا.',
          textTr:
            'Bil ki Hanefî ashâbımıza göre usûl kaidesi şudur: Kat‘î nass üzerine şart eklemek (ziyâde ale’n-nass) nesih hükmündedir. Dolayısıyla Kur’ân-ı Kerîm’in kat‘î âyeti üzerine haber-i vâhid ile niyet, tertip ve muvâlâtın farziyeti sabit olamaz. Zira Allah Teâlâ âyette tahâretin meydana gelmesini niyet şartı koşmaksızın doğrudan dört fiile bağlamış; âyetteki «vâv» atıf harfi de Arap dilinde tertip (sıra) için değil, mutlak cem‘ (birliktelik) için vaz‘ olunmuştur. «Başlarınızı meshedin (bi-ruûsiküm)» buyruğundaki «bâ» harf-i cerri ise ilsâk (bitiştirme) içindir; bu da mesh aleti olan elin (en az üç parmağın) başa bitiştirilmesini gerektirir. Hz. Peygamber (s.a.v.) nâsiyesini (başının ön dörtte birini) meshederek bu mücmel lafzı fiiliyle beyan buyurmuş; böylece mücmel âyete bitişen bu nebevî beyan ile başın dörtte birinin meshi amel bakımından farz olmuştur.'
        }
      },
      {
        id: 'taharet-abdest-bozanlar',
        subtopic: 'Abdesti Bozanlar',
        title: 'Kan, İrin Akması, Kusmak ve Namazda Kahkaha ile Gülmek',
        muftaBihSummary:
          'Vücuttan çıkan kan veya irin yaranın dışına taşarsa, ağız dolusu kusulursa veya rükû ve secdeli namazda kahkaha ile gülünürse abdest bozulur.',
        imamNote:
          'İmâm-ı Âzam ve İmâmeyn’e göre yaranın başından etrafa akan (sâil) kan abdesti bozar; yerinde beliren fakat akmayan kan bozmaz. İmam Züfer’e göre ise az da olsa bozar; fetva cumhurun (akma şartının) görüşü üzerinedir.',
        keyTerms: [
          { termAr: 'الدَّمُ السَّائِلُ', termTr: 'Dem-i Sâil', meaning: 'Yara ağzından dışarıya taşan ve akıcı olan kan.' },
          { termAr: 'الْقَيْءُ مِلْءَ الْفَمِ', termTr: 'Ağız Dolusu Kusmuk', meaning: 'Zorlanmadan ağzı kapalı tutamayacak miktarda gelen kusmuk.' },
          { termAr: 'الْقَهْقَهَةُ', termTr: 'Kahkaha', meaning: 'Kişinin kendisinin ve yanındakilerin işiteceği derecede sesli gülmesi.' }
        ],
        kolay: {
          sourceTitle: "Nûru'l-Îzâh & Muhtasaru'l-Kudûrî",
          author: 'Şurunbulâlî & İmam Kudûrî',
          bookId: 'nur-al-idah',
          detailLabel: 'Az Ayrıntılı • Öz Metin',
          textAr:
            'وَالْمَعَانِي النَّاقِضَةُ لِلْوُضُوءِ: كُلُّ مَا خَرَجَ مِنَ السَّبِيلَيْنِ، وَالدَّمُ وَالْقَيْحُ إِذَا خَرَجَا مِنَ الْبَدَنِ فَتَجَاوَزَا إِلَى مَوْضِعٍ يَلْحَقُهُ حُكْمُ التَّطْهِيرِ، وَالْقَيْءُ مِلْءَ الْفَمِ، وَالنَّوْمُ مُضْطَجِعًا أَوْ مُتَّكِئًا، وَالْقَهْقَهَةُ فِي كُلِّ صَلَاةٍ ذَاتِ رُكُوعٍ وَسُجُودٍ.',
          textTr:
            'Abdesti bozan haller şunlardır: Ön ve arkadan çıkan her şey; bedenden çıkıp yıkanması gereken sağlam deriye doğru taşan (akan) kan ve irin; ağız dolusu kusmak; yan yatarak veya bir şeye yaslanarak uyumak; rükû ve secdesi bulunan her namazın içinde kahkaha ile gülmek.'
        },
        orta: {
          sourceTitle: "el-İhtiyâr & el-Câmiu's-Sağîr",
          author: 'İmam Mevsılî & İmam Muhammed',
          bookId: 'al-jami-al-saghir-shaybani',
          detailLabel: 'Orta Ayrıntılı • Delil ve İllet İzahı',
          textAr:
            'وَإِذَا سَالَ الدَّمُ أَوِ الْقَيْحُ أَوِ الصَّدِيدُ عَنْ رَأْسِ الْجُرْحِ نَقَضَ الْوُضُوءَ؛ لِقَوْلِهِ ﷺ: «الْوُضُوءُ مِنْ كُلِّ دَمٍ سَائِلٍ»، وَلأَنَّ النَّجَاسَةَ إِذَا ظَهَرَتْ مِنْ بَاطِنِ الْبَدَنِ إِلَى ظَاهِرِهِ أَوجَبَتْ حُكْمَ الْحَدَثِ. وَإِنْ لَمْ يَسِلْ لَمْ يَنْقُضْ لأَنَّهُ فِي مَعْدِنِهِ كَمَا فِي الْعُرُوقِ. وَالْقَهْقَهَةُ تَنْقُضُ الْوُضُوءَ إِذَا كَانَتْ فِي صَلَاةٍ كَامِلَةٍ زَجْرًا وَعُقُوبَةً لِمُنَافَاتِهَا حَالَةَ الْمُنَاجَاةِ.',
          textTr:
            'Kan, irin veya sarı su yaranın başından dışarıya akarsa abdesti bozar; çünkü Peygamber Efendimiz (s.a.v.) «Her akan kandan dolayı abdest gerekir» buyurmuştur. Ayrıca bedenin içinden dışına necâsetin çıkıp yayılması hades (abdestsizlik) hükmünü doğurur. Eğer kan yaranın dışına taşmazsa abdesti bozmaz; çünkü damar içinde duran kan gibi henüz kendi mahallindedir. Tam (rükû ve secdeli) namaz içindeki kahkaha ise münâcât makamına aykırı düştüğü için zecrî (caydırıcı) bir hüküm olarak hem namazı hem abdesti bozar.',
          dalilNote: 'Dârekutnî’nin rivayet ettiği «Her akan kandan abdest vardır» ve «Kim namazda kahkaha atarsa abdestini ve namazını iade etsin» hadisleri.'
        },
        zor: {
          sourceTitle: 'el-Mebsût & el-Binâye',
          author: "Şemsü'l-Eimme es-Serahsî & Bedrüddin el-Aynî",
          bookId: 'al-binaya-sharh-hidaya',
          detailLabel: 'Çok Ayrıntılı • İstihsan ve Fürû Tahlili',
          textAr:
            'وَالْفَرْقُ بَيْنَ الْقَلِيلِ وَالْكَثِيرِ فِي النَّجَسِ الْخَارِجِ مِنْ غَيْرِ السَّبِيلَيْنِ مَبْنِيٌّ عَلَى أَنَّ السَّبِيلَيْنِ مَوْضِعُ الْخُرُوجِ عَادَةً فَيَكْتَفِي فِيهِمَا بِمُجَرَّدِ الظُّهُورِ، وَأَمَّا سَائِرُ الْجَسَدِ فَلَيْسَ بِمَسْلَكٍ لِلْخُرُوجِ فَاشْتُرِطَ التَّحَقُّقُ بِالسَّيَلَانِ. وَفِي الْقَيْءِ: قَالَ أَبُو حَنِيفَةَ وَأَبُو يُوسُفَ: إِذَا قَاءَ مُتَفَرِّقًا فِي مَجْلِسٍ وَاحِدٍ وَاتَّحَدَ السَّبَبُ يُجْمَعُ عِنْدَ أَبِي يُوسُفَ بِاتِّحَادِ الْمَجْلِسِ، وَعِنْدَ مُحَمَّدٍ بِاتِّحَادِ السَّبَبِ وَإِنِ اخْتَلَفَ الْمَجْلِسُ؛ فَمَتَى بَلَغَ الْمَجْمُوعُ مِلْءَ الْفَمِ انْتَقَضَ وُضُوءُهُ.',
          textTr:
            'Ön ve arka dışındaki yerlerden çıkan necâsette az ile çoğun (akıp akmamanın) ayırt edilmesi şu usûlî esasa dayanır: Ön ve arka mahaller fıtrî çıkış yolu olduğundan orada necâsetin sadece belirmesi yeterlidir; bedenin diğer kısımları ise çıkış kanalı olmadığından çıkışın gerçekleşmiş sayılması için akma (seyelân) şart koşulmuştur. Kusma meselesindeki fürû teferruatına gelince: Kişi azar azar kusarsa ve bunların toplamı ağız dolusuna ulaşırsa; İmam Ebû Yûsuf’a göre meclis (bulunulan yer/hal) bir ise toplanır, İmam Muhammed’e göre ise meclis değişse bile mide bulantısı sebebi bir ise toplanır ve toplamı ağız dolusuna ulaştığında abdest bozulur.'
        }
      },
      {
        id: 'taharet-gusul-farz',
        subtopic: 'Gusül',
        title: 'Guslün (Boy Abdestinin) Farzları: Mazmaza ve İstinşak',
        muftaBihSummary:
          'Hanefî mezhebinde guslün farzı üçtür: Ağza su alıp çalkalamak (mazmaza), burna su çekmek (istinşak) ve bütün bedeni kuru yer kalmayacak şekilde yıkamak.',
        imamNote:
          'İmâm-ı Âzam, Ebû Yûsuf ve Muhammed ittifakla mazmaza ve istinşakı gusülde farz, abdestte ise sünnet kabul etmiştir.',
        keyTerms: [
          { termAr: 'الْمَضْمَضَةُ', termTr: 'Mazmaza', meaning: 'Ağzın her tarafına su ulaştırıp çalkalamak.' },
          { termAr: 'الِاسْتِنْشَاقُ', termTr: 'İstinşak', meaning: 'Burnun yumuşak geniz kısmına kadar su çekmek.' }
        ],
        kolay: {
          sourceTitle: "Nûru'l-Îzâh & Mülteka'l-Ebhur",
          author: 'Şurunbulâlî & İbrâhim el-Halebî',
          bookId: 'nur-al-idah',
          detailLabel: 'Az Ayrıntılı • Öz Metin',
          textAr:
            'فَرْضُ الْغُسْلِ ثَلَاثَةُ أَشْيَاءَ: الْمَضْمَضَةُ، وَالِاسْتِنْشَاقُ، وَغَسْلُ جَمِيعِ الْبَدَنِ حَتَّى مَا يَظْهَرُ مِنَ الفَمِ وَالأَنْفِ بِلَا حَرَجٍ.',
          textTr:
            'Guslün farzı üç şeydir: Ağza su alıp çalkalamak (mazmaza), burna su çekmek (istinşak) ve zorluk olmaksızın suyun ulaşabileceği bütün bedeni kuru yer kalmayacak şekilde yıkamak.'
        },
        orta: {
          sourceTitle: "el-Hidâye & el-İhtiyâr",
          author: 'Merğînânî & Mevsılî',
          bookId: 'al-hidaya-marghinani',
          detailLabel: 'Orta Ayrıntılı • Delil ve İllet İzahı',
          textAr:
            'وَالْفَرْضُ فِي الْغُسْلِ الْمَضْمَضَةُ وَالِاسْتِنْشَاقُ وَغَسْلُ سَائِرِ الْبَدَنِ؛ لِقَوْلِهِ تَعَالَى: ﴿وَإِنْ كُنْتُمْ جُنُبًا فَاطَّهَّرُوا﴾ أَمَرَ بِتَطْهِيرِ جَمِيعِ الْبَدَنِ مِمَّا لَا حَرَجَ فِي إِيصَالِ الْمَاءِ إِلَيْهِ، وَالْفَمُ وَالأَنْفُ فِي حُكْمِ الظَّاهِرِ فِي الْغُسْلِ دُونَ الْوُضُوءِ لأَنَّ الْوُضُوءَ مَقْصُورٌ عَلَى الأَعْضَاءِ الأَرْبَعَةِ.',
          textTr:
            'Gusülde farz olan; mazmaza, istinşak ve bedenin tamamını yıkamaktır. Çünkü Yüce Allah «Eğer cünüp iseniz iyice temizlenin (fettahherû)» (Mâide 5/6) buyurarak su ulaştırılmasında güçlük bulunmayan bütün bedenin temizlenmesini emretmiştir. Ağız ve burun içi, su ulaştırılması kolay olduğu için gusülde dış beden hükmündedir; abdest ise yalnızca âyette sayılan dört uzva mahsus olduğundan abdestte ağız ve burun yıkamak sünnettir.'
        },
        zor: {
          sourceTitle: 'el-Mebsût & el-Binâye',
          author: "Serahsî & Bedrüddin el-Aynî",
          bookId: 'al-binaya-sharh-hidaya',
          detailLabel: 'Çok Ayrıntılı • Sarf, Lügat ve Fürû Tahkiki',
          textAr:
            'صِيغَةُ التَّفَعُّلِ فِي قَوْلِهِ تَعَالَى ﴿فَاطَّهَّرُوا﴾ لِلْمُبَالَغَةِ فِي تَحْصِيلِ الطَّهَارَةِ، وَلَا تَتَحَقَّقُ الْمُبَالَغَةُ إِلَّا بِإِيصَالِ الْمَاءِ إِلَى دَاخِلِ الْفَمِ وَالأَنْفِ، وَيُؤَيِّدُهُ حَدِيثُ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ أَنَّ النَّبِيَّ ﷺ قَالَ: «تَحْتَ كُلِّ شَعْرَةٍ جَنَابَةٌ فَبُلُّوا الشَّعْرَ وَأَنْقُوا الْبَشَرَةَ». وَأَمَّا ضَفِيرَةُ الْمَرْأَةِ فَإِذَا بَلَغَ الْمَاءُ أَصْلَهَا أَجْزَأَهَا وَلَا يَجِبُ نَقْضُهَا دَفْعًا لِلْحَرَجِ بِحَدِيثِ أُمِّ سَلَمَةَ رَضِيَ اللَّهُ عَنْهَا.',
          textTr:
            'Mâide 6. âyetteki «fettahherû» (تَفَعَّلَ babı) sîgası, Arap belâgatında temizliği en ileri derecede (mübâlağa ile) gerçekleştirmeyi ifade eder. Bu mübâlağa ise suyun ağız ve burun boşluğuna ulaştırılmasıyla tamam olur. Nitekim Ebû Hüreyre (r.a.) hadisinde Hz. Peygamber (s.a.v.): «Her kılın altında cünüplük vardır; saçları ıslatın ve deriyi tertemiz yıkayın» buyurmuştur. Kadının örülü saçına gelince; Ümmü Seleme (r.a.) hadisi uyarınca güçlüğü (haracı) kaldırmak için su saç diplerine ulaştığında örgüleri çözmesi farz olmaz.'
        }
      },
      {
        id: 'taharet-mest-mesh',
        subtopic: 'Mest Üzerine Mesh',
        title: 'Mest Üzerine Meshin Şartları, Miktarı ve Süresi',
        muftaBihSummary:
          'Tam bir abdestle giyilen mestler üzerine mukîm için 1 gün 1 gece (24 saat), yolcu (müsâfir) için 3 gün 3 gece (72 saat) mesh caizdir. Farz olan miktar her ayağın üst kısmına elin üç parmağı kadar meshetmektir.',
        imamNote:
          'Mesh süresi abdestin bozulduğu andan itibaren başlar. Mestteki yırtık üç küçük ayak parmağı miktarına ulaşırsa mesh caiz olmaz.',
        keyTerms: [
          { termAr: 'الْخُفَّانِ', termTr: 'Huffân (Mestler)', meaning: 'Topukları örten, kendisiyle yürünebilen dayanıklı mest.' },
          { termAr: 'ثَلَاثُ أَصَابِعَ', termTr: 'Üç Parmak Miktarı', meaning: 'El parmaklarının en küçüğüyle üç parmak uzunluğu ve genişliği.' }
        ],
        kolay: {
          sourceTitle: "Muhtasaru'l-Kudûrî",
          author: 'İmam Kudûrî',
          bookId: 'mukhtasar-al-quduri',
          detailLabel: 'Az Ayrıntılı • Öz Metin',
          textAr:
            'الْمَسْحُ عَلَى الْخُفَّيْنِ جَائِزٌ بِالسُّنَّةِ مِنْ كُلِّ حَدَثٍ يُوجِبُ الْوُضُوءَ إِذَا لُبِسَا عَلَى طَهَارَةٍ كَامِلَةٍ. فَيَمْسَحُ الْمُقِيمُ يَوْمًا وَلَيْلَةً، وَالْمُسَافِرُ ثَلَاثَةَ أَيَّامٍ وَلَيَالِيهَا، وَابْتِدَاؤُهَا عَقِيبَ الْحَدَثِ. وَمَسْحُهُمَا عَلَى ظَاهِرِهِمَا خُطُوطًا بِالأَصَابِعِ، وَالْفَرْضُ مِنْ ذَلِكَ مِقْدَارُ ثَلَاثِ أَصَابِعَ مِنْ أَصْغَرِ أَصَابِعِ الْيَدِ.',
          textTr:
            'Tam bir tahâret (abdest) üzerine giyildiklerinde, abdest gerektiren her hadesten dolayı mestler üzerine mesh etmek Sünnet ile caizdir. Mukîm bir gün bir gece (24 saat), yolcu ise üç gün üç gece (72 saat) mesheder. Bu süre abdestin bozulduğu andan itibaren başlar. Mesh, mestlerin üst yüzeyine parmaklarla çizgiler halinde yapılır; farz olan miktar ise elin en küçük parmaklarıyla üç parmak kadardır.'
        },
        orta: {
          sourceTitle: "el-Hidâye & el-Câmiu's-Sağîr",
          author: 'Merğînânî & İmam Muhammed',
          bookId: 'al-hidaya-marghinani',
          detailLabel: 'Orta Ayrıntılı • Delil ve İllet İzahı',
          textAr:
            'وَلَا يَجُوزُ الْمَسْحُ عَلَى خُفٍّ فِيهِ خَرْقٌ كَبِيرٌ يَبْدُو مِنْهُ قَدْرُ ثَلَاثِ أَصَابِعَ مِنْ أَصْغَرِ أَصَابِعِ الرِّجْلِ، وَإِنْ كَانَ أَقَلَّ مِنْ ذَلِكَ جَازَ؛ لأَنَّ الأَصْلَ فِي الْقَدَمِ ثَلَاثُ أَصَابِعَ حَتَّى يَتَعَلَّقَ بِهَا رُكْنُ السُّجُودِ. وَإِذَا انْقَضَتِ الْمُدَّةُ أَوْ نَزَعَ خُفَّيْهِ وَهُوَ عَلَى طَهَارَةٍ غَسَلَ قَدَمَيْهِ فَقَطْ وَلَا يُعِيدُ بَقِيَّةَ الْوُضُوءِ.',
          textTr:
            'Üzerinde ayak parmaklarının en küçüğüyle üç parmak görünecek kadar büyük yırtık bulunan meste mesh caiz olmaz; bundan az ise caizdir. Çünkü ayakta asıl itibar edilen miktar üç parmaktır; nitekim secdede de ayak parmaklarının yere konmasında bu miktar esas alınır. Abdestli iken mesh süresi biter veya kişi mestlerini çıkarırsa sadece ayaklarını yıkar, abdestin geri kalanını yeniden almaz.'
        },
        zor: {
          sourceTitle: 'el-Mebsût & el-Binâye',
          author: 'Serahsî & Bedrüddin el-Aynî',
          bookId: 'al-binaya-sharh-hidaya',
          detailLabel: 'Çok Ayrıntılı • Mezhep İçi Farklar ve Hadis Tahrici',
          textAr:
            'ثَبَتَ الْمَسْحُ عَلَى الْخُفَّيْنِ بِالسُّنَّةِ الْمَشْهُورَةِ الْقَرِيبَةِ مِنَ التَّوَاتُرِ حَتَّى قَالَ أَبُو حَنِيفَةَ رَحِمَهُ اللَّهُ: مَا قُلْتُ بِالْمَسْحِ حَتَّى جَاءَنِي فِيهِ مِثْلُ ضَوْءِ النَّهَارِ. وَفِي جَمْعِ الْخُرُوقِ: إِذَا كَانَ فِي أَحَدِ الْخُفَّيْنِ خَرْقُ إِصْبَعٍ وَفِي الآخَرِ خَرْقُ إِصْبَعَيْنِ لَا يُجْمَعَانِ، وَأَمَّا الْخُرُوقُ فِي الْخُفِّ الْوَاحِدِ فَتُجْمَعُ؛ لأَنَّ كُلَّ خُفٍّ مُعْتَبَرٌ بِنَفْسِهِ فِي السَّتْرِ وَمَنْعِ سَرَايَةِ الْحَدَثِ.',
          textTr:
            'Mest üzerine mesh, tevâtüre yakın meşhur sünnetle sabittir. Nitekim İmâm-ı Âzam Ebû Hanîfe (r.a.): «Bana gündüzün aydınlığı gibi apaçık deliller gelmedikçe mest üzerine meshe fetva vermedim» demiştir. Yırtıkların toplanması meselesinde: Mestlerin birinde bir parmak, diğerinde iki parmak yırtık varsa bunlar toplanmaz ve mesh caiz olur; ancak tek bir mest içindeki küçük yırtıklar toplanır ve üç parmağa ulaşırsa o mestte mesh caiz olmaz. Çünkü her mest, hadesin ayağa sirayetini önleme ve örtme hususunda müstakil olarak değerlendirilir.'
        }
      }
    ]
  },
  {
    id: 'salat',
    title: 'Namaz (Şartları, Rükünleri, Vâcipleri ve Sehiv Secdesi)',
    arabicTitle: 'كِتَابُ الصَّلَاةِ',
    summary:
      'Hanefî mezhebinde namazın dışındaki şartlar, içindeki rükünler, Fâtiha okumanın vâcipliği, cemaatle namazda imama uyanın kıraati ve sehiv secdesi hükümleri.',
    subtopics: ['Tümü', 'Şartlar & Rükünler', 'Kıraat & Fâtiha', 'Vâcipler & Sehiv', 'Cemaat & İmamet', 'Vitir & Cuma'],
    usulPrinciple:
      'Hanefî usûlünde farz (kat‘î delille sabit) ile vâcip (zannî delille sabit) birbirinden ayrılır: Mutlak kıraat Kur’ân nassıyla farz, Fâtiha tayini ise haber-i vâhid ile vâciptir.',
    zahiruRivayeNote:
      'Zâhirü’r-Rivâye’ye göre imama uyan (muktedî) gizli ve açıktan okunan hiçbir namazda kıraat yapmaz; imamın kıraati cemaatin de kıraatidir.',
    issues: [
      {
        id: 'salat-kiraat-fatiha',
        subtopic: 'Kıraat & Fâtiha',
        title: 'Namazda Kıraatin Farziyeti ve Fâtiha Sûresinin Vâcipliği',
        muftaBihSummary:
          'Namazda Kur’ân’dan en az üç kısa âyet veya bir uzun âyet okumak farzdır. Fâtiha Sûresini okumak ve ardından zamm-ı sûre eklemek ise vâciptir; unutularak terk edilirse sehiv secdesi gerekir.',
        imamNote:
          'İmâm-ı Âzam’a göre farz olan mutlak kıraat en az bir âyettir; İmâmeyn’e göre ise üç kısa âyet veya üç kısa âyet uzunluğunda bir âyettir. İhtiyaten İmâmeyn’in ölçüsü esas alınır.',
        keyTerms: [
          { termAr: 'مُطْلَقُ الْقِرَاءَةِ', termTr: 'Mutlak Kıraat', meaning: 'Kur’ân’dan herhangi bir âyet okumak (Rükün/Farz).' },
          { termAr: 'تَعْيِينُ الْفَاتِحَةِ', termTr: 'Fâtiha Tayini', meaning: 'Özellikle Fâtiha Sûresini okumak (Vâcip).' },
          { termAr: 'ضَمُّ السُّورَةِ', termTr: 'Zamm-ı Sûre', meaning: 'Fâtiha’dan sonra bir sûre veya üç âyet eklemek (Vâcip).' }
        ],
        kolay: {
          sourceTitle: "Nûru'l-Îzâh & Muhtasaru'l-Kudûrî",
          author: 'Şurunbulâlî & İmam Kudûrî',
          bookId: 'nur-al-idah',
          detailLabel: 'Az Ayrıntılı • Öz Metin',
          textAr:
            'فَرْضُ الْقِرَاءَةِ فِي الصَّلَاةِ آيَةٌ فِي الرَّكْعَتَيْنِ الأُولَيَيْنِ مِنَ الْفَرْضِ وَفِي جَمِيعِ رَكَعَاتِ الْوِتْرِ وَالنَّفْلِ. وَيَجِبُ قِرَاءَةُ الْفَاتِحَةِ وَضَمُّ سُورَةٍ أَوْ ثَلَاثِ آيَاتٍ قِصَارٍ إِلَيْهَا، فَلَوْ تَرَكَ الْفَاتِحَةَ سَهْوًا وَقَرَأَ غَيْرَهَا صَحَّتْ صَلَاتُهُ وَوَجَبَ عَلَيْهِ سُجُودُ السَّهْوِ.',
          textTr:
            'Farz namazların ilk iki rekâtında, vitir ve nâfile namazların ise bütün rekâtlarında Kur’ân okumak (mutlak kıraat) farzdır. Fâtiha Sûresini okumak ve ona bir sûre veya üç kısa âyet eklemek (zamm-ı sûre) ise vâciptir. Kişi yanılarak Fâtiha’yı terk edip başka bir âyet okursa namazı sahih olur ve üzerine sehiv secdesi vâcip olur.'
        },
        orta: {
          sourceTitle: "el-Hidâye & el-İhtiyâr",
          author: 'Merğînânî & Mevsılî',
          bookId: 'al-hidaya-marghinani',
          detailLabel: 'Orta Ayrıntılı • Delil ve İllet İzahı',
          textAr:
            'الْمَفْرُوضُ هُوَ مُطْلَقُ الْقِرَاءَةِ لِقَوْلِهِ تَعَالَى: ﴿فَاقْرَءُوا مَا تَيَسَّرَ مِنَ الْقُرْآنِ﴾ وَهَذَا نَصٌّ قَطْعِيٌّ يُفِيدُ التَّخْيِيرَ. وَأَمَّا قَوْلُهُ ﷺ: «لَا صَلَاةَ لِمَنْ لَمْ يَقْرَأْ بِفَاتِحَةِ الْكِتَابِ» فَخَبَرُ وَاحِدٍ لَا يَنْسَخُ إِطْلَاقَ الْكِتَابِ، فَعَمِلْنَا بِالْكِتَابِ فِي إِثْبَاتِ الْفَرْضِيَّةِ لِمُطْلَقِ الْقِرَاءَةِ، وَبِالْخَبَرِ فِي إِيجَابِ الْفَاتِحَةِ حَتَّى يَكُونَ الْمُرَادُ: لَا صَلَاةَ كَامِلَةً.',
          textTr:
            'Namazda farz olan mutlak kıraattir; çünkü Allah Teâlâ «Kur’ân’dan kolayınıza geleni okuyun» (Müzzemmil 73/20) buyurmuştur ki bu âyet kat‘î bir nass olup muhayyerlik ifade eder. Peygamberimiz’in (s.a.v.) «Fâtiha’yı okumayanın namazı yoktur» hadisi ise haber-i vâhiddir; Kur’ân’ın mutlak hükmünü neshedemez. Bu yüzden her iki delille birden amel ederek mutlak kıraati Kur’ân nassıyla farz, Fâtiha’yı ise hadisle vâcip saydık ve hadisteki ifadeyi «kemâl üzere tam namaz yoktur» manasına hamlettik.',
          dalilNote: 'Müzzemmil 73/20 âyeti ve Buhârî/Müslim’deki «Namazını kıl; Kur’ân’dan yanında bulunan kolay geleni oku» (Müsîü salâtih) hadisi.'
        },
        zor: {
          sourceTitle: 'el-Mebsût & el-Binâye',
          author: 'Serahsî & Bedrüddin el-Aynî',
          bookId: 'al-binaya-sharh-hidaya',
          detailLabel: 'Çok Ayrıntılı • Farz-Vâcip Ayrımı ve İmâmeyn Münazarası',
          textAr:
            'وَجْهُ هَذَا التَّأْصِيلِ أَنَّ الْفَرْضَ مَا ثَبَتَ بِدَلِيلٍ مَقْطُوعٍ بِهِ لَا شُبْهَةَ فِيهِ، وَالْوَاجِبُ مَا ثَبَتَ بِدَلِيلٍ فِيهِ شُبْهَةُ الْعَدَمِ كَخَبَرِ الْوَاحِدِ؛ فَلَوْ جَعَلْنَا الْفَاتِحَةَ فَرْضًا لَكَانَ تَقْيِيدًا لِمُطْلَقِ النَّصِّ الْقُرْآنِيِّ بِالْظَّنِّيِّ وَهُوَ نَسْخٌ غَيْرُ جَائِزٍ. وَفِي مِقْدَارِ الْفَرْضِ: قَالَ أَبُو حَنِيفَةَ: تَتَأَدَّى الْفَرْضِيَّةُ بِآيَةٍ وَاحِدَةٍ وَإِنْ كَانَتْ قَصِيرَةً إِذَا كَانَتْ جُمْلَةً مُفِيدَةً نَحْوَ ﴿ثُمَّ نَظَرَ﴾، وَقَالَ أَبُو يُوسُفَ وَمُحَمَّدٌ: لَا بُدَّ مِنْ ثَلَاثِ آيَاتٍ قِصَارٍ أَوْ آيَةٍ طَوِيلَةٍ تَعْدِلُهَا لأَنَّ أَقْصَرَ سُورَةٍ فِي الْقُرْآنِ ثَلَاثُ آيَاتٍ.',
          textTr:
            'Bu usûlî temellendirmenin izahı şudur: Farz, kendisinde hiçbir şüphe bulunmayan kat‘î delille sabit olan hükümdür; vâcip ise haber-i vâhid gibi sübûtunda zannîlik bulunan delille sabit olandır. Şayet Fâtiha’yı rükün (farz) saysaydık, Kur’ân’ın mutlak nassını zannî delille kayıtlamış (neshetmiş) olurduk ki bu caiz değildir. Farz olan kıraatin miktarına gelince: İmâm-ı Âzam’a göre «Sümme nazara» gibi anlamlı bir cümle teşkil eden tek bir âyetle farz yerine gelir; İmam Ebû Yûsuf ve İmam Muhammed’e göre ise Kur’ân’daki en kısa sûre (Kevser Sûresi) üç âyet olduğundan en az üç kısa âyet veya ona denk bir uzun âyet okunması şarttır.'
        }
      },
      {
        id: 'salat-cemaat-kiraat',
        subtopic: 'Cemaat & İmamet',
        title: 'İmama Uyan Kişinin (Muktedînin) Kıraati ve Sübhâneke',
        muftaBihSummary:
          'İmama uyan kimse iftitah tekbirinden sonra sadece gizlice Sübhâneke okur; gizli veya açıktan okunan hiçbir namazda Fâtiha ve sûre okumaz, susup imamı dinler.',
        imamNote:
          'İmâm-ı Âzam, Ebû Yûsuf ve İmam Muhammed Zâhirü’r-Rivâye’de muktedînin kıraat yapmayacağında müttefiktir.',
        keyTerms: [
          { termAr: 'الْمُقْتَدِي', termTr: 'Muktedî', meaning: 'Cemaatle namazda imama uyan kimse.' },
          { termAr: 'الْإِنْصَاتُ', termTr: 'İnsât', meaning: 'Susup huşû ile dinlemek.' }
        ],
        kolay: {
          sourceTitle: "Muhtasaru'l-Kudûrî",
          author: 'İmam Kudûrî',
          bookId: 'mukhtasar-al-quduri',
          detailLabel: 'Az Ayrıntılı • Öz Metin',
          textAr:
            'وَالْمُؤْتَمُّ لَا يَقْرَأُ خَلْفَ الإِمَامِ فِي صَلَاةٍ جَهْرِيَّةٍ وَلَا سِرِّيَّةٍ، بَلْ يَسْتَمِعُ وَيُنْصِتُ، وَيَأْتِي بِالثَّنَاءِ (سُبْحَانَكَ اللَّهُمَّ) فِي ابْتِدَاءِ الصَّلَاةِ.',
          textTr:
            'İmama uyan kimse (muktedî), ne sesli (cehrî) ne de sessiz (sırrî) namazlarda imamın arkasında Kur’ân okur; bilakis susar ve dinler. Yalnızca namaza başlarken Sübhâneke duasını okur.'
        },
        orta: {
          sourceTitle: "el-Hidâye & el-Câmiu's-Sağîr",
          author: 'Merğînânî & İmam Muhammed',
          bookId: 'al-hidaya-marghinani',
          detailLabel: 'Orta Ayrıntılı • Delil ve İllet İzahı',
          textAr:
            'وَلَا يَقْرَأُ الْمُؤْتَمُّ خَلْفَ الإِمَامِ إِطْلَاقًا لِقَوْلِهِ تَعَالَى: ﴿وَإِذَا قُرِئَ الْقُرْآنُ فَاسْتَمِعُوا لَهُ وَأَنْصِتُوا لَعَلَّكُمْ تُرْحَمُونَ﴾، وَلِقَوْلِهِ ﷺ: «مَنْ كَانَ لَهُ إِمَامٌ فَقِرَاءَةُ الإِمَامِ لَهُ قِرَاءَةٌ». فَنَابَتْ قِرَاءَةُ الإِمَامِ مَنَابَ قِرَاءَةِ الْمُقْتَدِي فِي الْجَهْرِيَّةِ وَالسِّرِّيَّةِ جَمِيعًا.',
          textTr:
            'İmama uyan kimse hiçbir namazda imamın arkasında kıraat yapmaz. Bunun delili Yüce Allah’ın «Kur’ân okunduğu zaman onu dinleyin ve susun ki merhamet olunasınız» (A‘râf 7/204) âyeti ile Peygamber Efendimiz’in (s.a.v.) «Kimin imamı varsa, imamın okuması onun için de okumadır» hadis-i şerîfidir. Böylece hem sesli hem sessiz namazlarda imamın kıraati cemaatin kıraati yerine geçmiştir.'
        },
        zor: {
          sourceTitle: 'el-Mebsût & el-Binâye',
          author: 'Serahsî & Bedrüddin el-Aynî',
          bookId: 'al-binaya-sharh-hidaya',
          detailLabel: 'Çok Ayrıntılı • İجmâ-ı Sahâbe ve Tahkik',
          textAr:
            'قَالَ الإِمَامُ أَحْمَدُ وَأَبُو حَنِيفَةَ: أَجْمَعَ النَّاسُ عَلَى أَنَّ هَذِهِ الآيَةَ ﴿وَإِذَا قُرِئَ الْقُرْآنُ فَاسْتَمِعُوا لَهُ وَأَنْصِتُوا﴾ نَزَلَتْ فِي الصَّلَاةِ. وَالْإِنْصَاتُ هُوَ السُّكُوتُ مَعَ تَدَبُّرِ الْمَعْنَى وَهُوَ فَرْضٌ فِي السِّرِّيَّةِ وَالْجَهْرِيَّةِ، وَالِاسْتِمَاعُ يَخْتَصُّ بِالْجَهْرِيَّةِ. فَلَوْ قَرَأَ الْمُقْتَدِي خَلْفَ الإِمَامِ كُرِهَ لَهُ كَرَاهَةَ تَحْرِيمٍ عِنْدَ أَصْحَابِنَا وَصَحَّتْ صَلَاتُهُ.',
          textTr:
            'İmâm-ı Âzam ve İmam Ahmed’in de belirttiği üzere sahâbe ve tâbiîn, A‘râf 204. âyetinin namazdaki kıraat hakkında nazil olduğunda icmâ etmiştir. Âyetteki «insât» (susup tefekkür etmek) hem gizli hem açıktan okunan namazlarda geçerlidir; «istimâ» (işitip dinlemek) ise sesli namazlara mahsustur. Bu sebeple Hanefî mezhebinde imama uyan kişinin imam arkasında kıraat yapması tahrîmen mekruhtur; ancak okursa namazı bozulmaz.'
        }
      },
      {
        id: 'salat-vitir',
        subtopic: 'Vitir & Cuma',
        title: 'Vitir Namazının Vâcipliği, Rekât Sayısı ve Kunut Duası',
        muftaBihSummary:
          'Vitir namazı Hanefî mezhebinde vâciptir; akşam namazı gibi tek selamla 3 rekât olarak kılınır. Her rekâtında Fâtiha ve sûre okunur; 3. rekâtta rükûdan önce tekbir alınarak Kunut duası okunur.',
        imamNote:
          'İmâm-ı Âzam’a göre vitir namazı vâciptir; İmâmeyn’e göre ise müekked sünnettir. Ancak üç imam da vitrin 3 rekât ve tek selamla kılınacağında ve 3. rekâtta rükûdan önce Kunut okunacağında müttefiktir.',
        keyTerms: [
          { termAr: 'الْوِتْرُ', termTr: 'Vitir Namazı', meaning: 'Yatsı namazından sonra kılınan 3 rekâtlık vâcip namaz.' },
          { termAr: 'الْقُنُوتُ', termTr: 'Kunut', meaning: 'Vitrin 3. rekâtında rükûdan önce okunan dua.' }
        ],
        kolay: {
          sourceTitle: "Nûru'l-Îzâh & Muhtasaru'l-Kudûrî",
          author: 'Şurunbulâlî & İmam Kudûrî',
          bookId: 'mukhtasar-al-quduri',
          detailLabel: 'Az Ayrıntılı • Öz Metin',
          textAr:
            'وَالْوِتْرُ وَاجِبٌ عِنْدَ أَبِي حَنِيفَةَ، وَهُوَ ثَلَاثُ رَكَعَاتٍ بِتَسْلِيمَةٍ وَاحِدَةٍ كَصَلَاةِ الْمَغْرِبِ، يَقْرَأُ فِي جَمِيعِهَا الْفَاتِحَةَ وَسُورَةً، وَيُكَبِّرُ فِي الثَّالِثَةِ قَبْلَ الرُّكُوعِ فَيَرْفَعُ يَدَيْهِ وَيَقْنُتُ.',
          textTr:
            'Vitir namazı İmâm-ı Âzam Ebû Hanîfe’ye göre vâciptir. Akşam namazı gibi tek selamla üç rekâttır. Üç rekâtın tamamında Fâtiha ve zamm-ı sûre okunur; üçüncü rekâtta kıraatten sonra rükûya gitmeden önce eller kaldırılarak tekbir alınır ve Kunut duası okunur.'
        },
        orta: {
          sourceTitle: "el-Hidâye & el-İhtiyâr",
          author: 'Merğînânî & Mevsılî',
          bookId: 'al-hidaya-marghinani',
          detailLabel: 'Orta Ayrıntılı • Delil ve İllet İzahı',
          textAr:
            'دَلِيلُ وُجُوبِ الْوِتْرِ قَوْلُهُ ﷺ: «إِنَّ اللَّهَ زَادَكُمْ صَلَاةً إِلَى صَلَاتِكُمْ أَلَا وَهِيَ الْوِتْرُ فَصَلُّوهَا فِيمَا بَيْنَ العِشَاءِ إِلَى طُلُوعِ الْفَجْرِ»، وَقَوْلُهُ ﷺ: «الْوِتْرُ حَقٌّ فَمَنْ لَمْ يُوتِرْ فَلَيْسَ مِنَّا». فَأَفَادَ الْوُجُوبَ الْعَمَلِيَّ، وَمَنْ فَاتَهُ الْوِتْرُ قَضَاهُ.',
          textTr:
            'Vitir namazının vâcip oluşunun delili, Peygamber Efendimiz’in (s.a.v.) «Şüphesiz Allah namazlarınıza bir namaz daha ilave etti; dikkat edin o vitirdir, onu yatsı ile fecrin doğuşu arasında kılın» ve «Vitir haktır; kim vitir kılmazsa bizden değildir» hadisleridir. Bu kuvvetli emir ve tehdit amelî vücûb (vâciplik) ifade eder; bu sebeple vitir namazını kaçıran kimsenin onu kaza etmesi gerekir.'
        },
        zor: {
          sourceTitle: 'el-Mebsût & el-Binâye',
          author: 'Serahsî & Bedrüddin el-Aynî',
          bookId: 'al-binaya-sharh-hidaya',
          detailLabel: 'Çok Ayrıntılı • Usûlî Tahkik',
          textAr:
            'وَوَجْهُ كَوْنِهِ ثَلَاثًا بِتَسْلِيمَةٍ وَاحِدَةٍ مَا رَوَتْ عَائِشَةُ وَابْنُ عَبَّاسٍ رَضِيَ اللَّهُ عَنْهُمْ أَنَّ النَّبِيَّ ﷺ كَانَ يُوتِرُ بِثَلَاثٍ لَا يَفْصِلُ بَيْنَهُنَّ بِسَلَامٍ؛ وَلأَنَّهُ وِتْرُ اللَّيْلِ فَأَشْبَهَ وِتْرَ النَّهَارِ وَهُوَ صَلَاةُ الْمَغْرِبِ، وَالْقُنُوتُ فِيهِ وَاجِبٌ فِي السَّنَةِ كُلِّهَا قَبْلَ الرُّكُوعِ لِحَدِيثِ أُبَيِّ بْنِ كَعْبٍ وَعَبْدِ اللَّهِ بْنِ مَسْعُودٍ رَضِيَ اللَّهُ عَنْهُمَا.',
          textTr:
            'Vitir namazının aralarında selam vermeksizin tek selamla üç rekât oluşunun delili, Hz. Âişe ve İbn Abbâs’ın (r.a.) «Hz. Peygamber (s.a.v.) vitri üç rekât kılar, aralarını selamla ayırmazdı» rivayetleridir. Ayrıca vitir gecenin tek rekâtlı namazı olduğundan gündüzün vitri olan akşam namazına benzer. Übey b. Ka‘b ve Abdullah b. Mes‘ûd (r.a.) rivayetleri uyarınca yılın tamamında vitrin üçüncü rekâtında rükûdan önce Kunut okumak vâciptir.'
        }
      }
    ]
  },
  {
    id: 'sawm',
    title: 'Oruç (Niyet, Bozan ve Bozmayan Haller, Kefâret)',
    arabicTitle: 'كِتَابُ الصَّوْمِ',
    summary:
      'Hanefî mezhebinde Ramazan orucuna niyet vakti, orucu bozup sadece kaza veya hem kaza hem kefâret gerektiren haller, unutarak yeme-içme ve fidye hükümleri.',
    subtopics: ['Tümü', 'Niyet & Vakit', 'Kaza & Kefâret', 'Orucu Bozmayanlar', 'Fidye & İtikâf'],
    usulPrinciple:
      'Hanefîlerde kefâret, gıdalanma veya cinsel tatmin maksadıyla orucun kasten ve tam bir cinayetle bozulması halinde vâcip olur; şüphe varsa kefâret düşer, sadece kaza gerekir.',
    zahiruRivayeNote:
      'Ramazan orucuna, adak-ı muayyen ve nâfile oruçlara kuşluk (dahve-i kübrâ) vaktine kadar niyet etmek caizdir.',
    issues: [
      {
        id: 'sawm-niyet-vakti',
        subtopic: 'Niyet & Vakit',
        title: 'Ramazan Orucunda Niyetin Vakti ve Dahve-i Kübrâ',
        muftaBihSummary:
          'Ramazan orucuna geceden niyet etmek faziletlidir; ancak imsaktan sonra hiçbir şey yememiş olmak şartıyla kuşluk vaktine (dahve-i kübrâya / öğleden yaklaşık 1 saat öncesine) kadar niyet etmek de sahihtir. Sahura kalkmak da niyet yerine geçer.',
        imamNote:
          'İmâm-ı Âzam, Ebû Yûsuf ve Muhammed; Ramazan edası, vakti belirlenmiş adak ve nâfile oruçlarda kuşluk vaktine kadar niyetin sahih olduğunda müttefiktir. Kaza ve kefâret oruçlarında ise geceden niyet şarttır.',
        keyTerms: [
          { termAr: 'الضَّحْوَةُ الْكُبْرَى', termTr: 'Dahve-i Kübrâ', meaning: 'İmsak ile akşam arasındaki şer‘î gündüzün tam yarısı.' },
          { termAr: 'تَبْيِيتُ النِّيَّةِ', termTr: 'Tebyît-i Niyet', meaning: 'Oruca geceden (imsaktan önce) niyet etmek.' }
        ],
        kolay: {
          sourceTitle: "Nûru'l-Îzâh & Muhtasaru'l-Kudûrî",
          author: 'Şurunbulâlî & İmam Kudûrî',
          bookId: 'nur-al-idah',
          detailLabel: 'Az Ayrıntılı • Öz Metin',
          textAr:
            'يَجُوزُ صَوْمُ رَمَضَانَ وَالنَّذْرِ الْمُعَيَّنِ وَالنَّفْلِ بِنِيَّةٍ مِنَ اللَّيْلِ إِلَى مَا قَبْلَ نِصْفِ النَّهَارِ الشَّرْعِيِّ (الضَّحْوَةِ الْكُبْرَى). وَأَمَّا قَضَاءُ رَمَضَانَ وَالْكَفَّارَاتُ فَلَا يَجُوزُ إِلَّا بِنِيَّةٍ مِنَ اللَّيْلِ.',
          textTr:
            'Ramazan orucu, günü belirlenmiş adak orucu ve nâfile oruçlar; geceden başlayarak şer‘î gündüzün yarısından (dahve-i kübrâdan) öncesine kadar yapılan niyetle sahih olur. Ramazan kazası ve kefâret oruçları ise ancak geceden (imsaktan önce) niyet edilerek tutulabilir.'
        },
        orta: {
          sourceTitle: "el-Hidâye & el-İhtiyâr",
          author: 'Merğînânî & Mevsılî',
          bookId: 'al-hidaya-marghinani',
          detailLabel: 'Orta Ayrıntılı • Delil ve İllet İzahı',
          textAr:
            'لأَنَّ رَمَضَانَ زَمَانٌ مُتَعَيِّنٌ لِلصَّوْمِ شَرْعًا فَاغْتُفِرَ فِيهِ تَأْخِيرُ النِّيَّةِ إِلَى مَا قَبْلَ الضَّحْوَةِ الْكُبْرَى حَتَّى يَبْقَى أَكْثَرُ النَّهَارِ مَصُومًا بِالنِّيَّةِ، وَلِلأَكْثَرِ حُكْمُ الْكُلِّ. وَالأَصْلُ فِيهِ أَنَّ النَّبِيَّ ﷺ أَمَرَ النَّاسَ يَوْمَ عَاشُورَاءَ نَهَارًا أَنْ يُمْسِكُوا وَيَنْوُوا.',
          textTr:
            'Çünkü Ramazan ayı şer‘an oruç için belirlenmiş (müteayyin) bir vakittir; bu sebeple gündüzün çoğunluğu niyetli olarak geçirilsin diye dahve-i kübrâdan öncesine kadar niyetin geciktirilmesi caiz görülmüştür. Zira fıkıhta çoğunluğun hükmü bütünün hükmü gibidir (el-ekseru lehû hükmü’l-küll). Bunun delili, Hz. Peygamber’in (s.a.v.) Âşûrâ günü gündüz vakti sahâbeye niyet edip oruç tutmalarını emretmesidir.'
        },
        zor: {
          sourceTitle: 'el-Mebsût & el-Binâye',
          author: 'Serahsî & Bedrüddin el-Aynî',
          bookId: 'al-binaya-sharh-hidaya',
          detailLabel: 'Çok Ayrıntılı • Zarf-ı Mi‘yârî Usûlü',
          textAr:
            'الْمِعْيَارُ عِنْدَ أَصْحَابِنَا أَنَّ شَهْرَ رَمَضَانَ ظَرْفٌ مِعْيَارِيٌّ لَا يَسَعُ غَيْرَ الْمَفْرُوضِ فِيهِ، فَيَتَعَيَّنُ لِفَرْضِ رَمَضَانَ بِمُطْلَقِ نِيَّةِ الصَّوْمِ. وَالنَّهَارُ الشَّرْعِيُّ مِنْ طُلُوعِ الْفَجْرِ الصَّادِقِ إِلَى غُرُوبِ الشَّمْسِ؛ فَيُشْتَرَطُ وُجُودُ النِّيَّةِ قَبْلَ انْتِصَافِ هَذَا الْمِقْدَارِ لِتَتَحَقَّقَ النِّيَّةُ فِي أَكْثَرِ الْعِبَادَةِ فَيَنْسَحِبُ حُكْمُهَا عَلَى أَوَّلِ النَّهَارِ اسْتِحْسَانًا.',
          textTr:
            'Hanefî usûlcülerine göre Ramazan ayı «zarf-ı mi‘yârî»dir (başka bir oruç almaz, kendi farzıyla birebir örtüşür). Bu yüzden mutlak oruç niyetiyle bile doğrudan Ramazan farzı eda edilmiş olur. Şer‘î gündüz, fecr-i sâdıkın (imsakın) doğuşundan güneşin batışına kadar olan süredir; niyetin bu sürenin tam yarısından önce bulunması şarttır ki ibadetin çoğunluğunda niyet tahakkuk etsin ve istihsânen gündüzün ilk kısmına da şâmil olsun.'
        }
      },
      {
        id: 'sawm-kefaret',
        subtopic: 'Kaza & Kefâret',
        title: 'Orucu Kasten Bozmanın Hükmü: Kaza ve Kefâret Ayrımı',
        muftaBihSummary:
          'Ramazan orucunu mazeretsiz olarak kasten yemek, içmek veya cinsel ilişkiyle bozan kimseye hem 1 gün kaza hem 60 gün aralıksız kefâret orucu gerekir. Unutarak yemek-içmek ise orucu hiç bozmaz.',
        imamNote:
          'İmâm-ı Âzam ve İmâmeyn’e göre gıda veya ilaç niteliği taşımayan şeyleri (taş, toprak vb.) yutmak veya hataen (abdest alırken boğaza su kaçması gibi) orucu bozmak kefâret değil, yalnız kaza gerektirir.',
        keyTerms: [
          { termAr: 'الْكَفَّارَةُ', termTr: 'Kefâret', meaning: 'Köle azadı, buna gücü yetmezse 60 gün peş peşe oruç, buna da gücü yetmezse 60 fakiri doyurmak.' },
          { termAr: 'الْغِذَاءُ وَالدَّوَاءُ', termTr: 'Gıda ve İlaç', meaning: 'Bedeni besleyen veya tedavi eden, tabiatın meylettiği maddeler.' }
        ],
        kolay: {
          sourceTitle: "Muhtasaru'l-Kudûrî",
          author: 'İmam Kudûrî',
          bookId: 'mukhtasar-al-quduri',
          detailLabel: 'Az Ayrıntılı • Öz Metin',
          textAr:
            'مَنْ أَكَلَ أَوْ شَرِبَ أَوْ جَامَعَ نَاسِيًا لَمْ يُفْطِرْ. وَمَنْ أَفْطَرَ فِي رَمَضَانَ عَمْدًا بِأَكْلِ غِذَاءٍ أَوْ دَوَاءٍ أَوْ بِجِمَاعٍ فَعَلَيْهِ الْقَضَاءُ وَالْكَفَّارَةُ، وَهِيَ صِيَامُ شَهْرَيْنِ مُتَتَابِعَيْنِ فَإِنْ لَمْ يَسْتَطِعْ أَطْعَمَ سِتِّينَ مِسْكِينًا.',
          textTr:
            'Oruçlu olduğunu unutarak yiyen, içen veya cinsel ilişkide bulunan kimsenin orucu bozulmaz. Ramazan’da kasten gıda veya ilaç yiyip içerek yahut cinsel ilişkiyle orucunu bozan kimseye ise hem kaza hem kefâret gerekir. Kefâret, peş peşe iki ay (60 gün) oruç tutmak; buna gücü yetmezse altmış fakiri doyurmaktır.'
        },
        orta: {
          sourceTitle: "el-Hidâye & el-İhtiyâr",
          author: 'Merğînânî & Mevsılî',
          bookId: 'al-hidaya-marghinani',
          detailLabel: 'Orta Ayrıntılı • Delil ve İllet İzahı',
          textAr:
            'إِنَّمَا تَجِبُ الْكَفَّارَةُ إِذَا أَفْطَرَ بِمَا يُتَغَذَّى بِهِ أَوْ يُتَدَاوَى بِهِ عَمْدًا؛ لأَنَّ الْكَفَّارَةَ جَزَاءُ الْجِنَايَةِ الْكَامِلَةِ، وَالْجِنَايَةُ تَتَكَامَلُ بِقَضَاءِ الشَّهْوَةِ وَإِصْلَاحِ الْبَدَنِ. وَأَمَّا إِذَا ابْتَلَعَ حَصَاةً أَوْ تَمَضْمَضَ فَسَبَقَهُ الْمَاءُ إِلَى حَلْقِهِ ذَاكِرًا لِصَوْمِهِ فَعَلَيْهِ الْقَضَاءُ دُونَ الْكَفَّارَةِ لِقُصُورِ الْجِنَايَةِ.',
          textTr:
            'Kefâret ancak kasten gıdalanılan veya tedavi olunan bir şeyin yenilip içilmesiyle vâcip olur; çünkü kefâret tam bir cinayetin (ihlalin) cezasıdır. İhlalin tam olması ise nefsin arzusunu tatmin ve bedeni ıslah ile gerçekleşir. Buna karşılık kişi çakıl taşı yutarsa veya oruçlu olduğunu hatırladığı halde ağzını çalkalarken hataen boğazına su kaçarsa cinayet eksik kaldığından kefâret gerekmez, yalnızca bir gün kaza gerekir.'
        },
        zor: {
          sourceTitle: 'el-Mebsût & el-Binâye',
          author: 'Serahsî & Bedrüddin el-Aynî',
          bookId: 'al-binaya-sharh-hidaya',
          detailLabel: 'Çok Ayrıntılı • Kıyas ve İstihsan Tahlili',
          textAr:
            'وَرَدَ النَّصُّ بِالْكَفَّارَةِ فِي الأَعْرَابِيِّ الْمُجَامِعِ فِي نَهَارِ رَمَضَانَ، وَأَلْحَقَ أَصْحَابُنَا الأَكْلَ وَالشُّرْبَ بِالْجِمَاعِ دَلَالَةً؛ لأَنَّ الْمَعْنَى الْمُؤَثِّرَ هُوَ هَتْكُ حُرْمَةِ صَوْمِ رَمَضَانَ بِقَضَاءِ أَحَدِ الشَّهْوَتَيْنِ اللَّتَيْنِ بُنِيَ الصَّوْمُ عَلَى الكَفِّ عَنْهُمَا. وَفِي النَّاسِي: الْقِيَاسُ أَنْ يَفْسُدَ صَوْمُهُ لِفَوَاتِ الرُّكْنِ وَهُوَ الإِمْسَاكُ، لَكِنَّنَا تَرَكْنَا الْقِيَاسَ بِالأَثَرِ الصَّحِيحِ: «تِلْكَ طُعْمَةٌ أَطْعَمَكَهَا اللَّهُ وَسَقَاكَهُ».',
          textTr:
            'Kefâret hakkındaki hadis Ramazan gündüzünde ailesiyle birlikte olan bedevî hakkında varid olmuş; Hanefî imamlarımız yeme ve içmeyi delâlet yoluyla cimâya ilhak etmiştir. Çünkü müessir illet, orucun kendilerinden sakınmak üzerine bina edildiği iki temel şehvetten (mide ve tenasül arzusundan) birini tatmin ederek Ramazan’ın hürmetini kasten çiğnemektir. Unutarak yiyen kimsede ise kıyas, orucun rüknü olan «imsâk» (tutma) bozulduğu için orucun bozulmasını gerektirirdi; ancak biz kıyası sahih hadisle («O, Allah’ın sana yedirdiği ve içirdiği bir rızıktır, orucunu tamamla») terk edip istihsan yaptık.'
        }
      }
    ]
  },
  {
    id: 'zakat',
    title: 'Zekât ve Fıtır Sadakası (Nisap, Ticaret Malları ve Kıymet)',
    arabicTitle: 'كِتَابُ الزَّكَاةِ',
    summary:
      'Hanefî mezhebinde zekâtın farziyet şartları, altın-gümüş ve ticaret mallarında nisap, zekâtta nakit/kıymet ödeme cevazı ve sadaka-i fıtrın vâcipliği.',
    subtopics: ['Tümü', 'Nisap & Şartlar', 'Kıymet Ödeme', 'Sadaka-i Fıtır'],
    usulPrinciple:
      'Hanefîlerde zekât ve فıtır sadakasında asıl maksat fakirin ihtiyacını (hâcetini) gidermektir; bu sebeple aynî mal yerine onun kıymetini (nakit parasını) vermek caiz, hatta fakir için daha faydalıysa efdaldir.',
    zahiruRivayeNote:
      'Altının nisabı 20 miskal (yaklaşık 80.18 gr), gümüşün nisabı 200 dirhemdir; üzerinden bir kamerî yıl (havelân-ı havl) geçmesi şarttır.',
    issues: [
      {
        id: 'zakat-kiymet',
        subtopic: 'Kıymet Ödeme',
        title: 'Zekât ve Fıtır Sadakasında Kıymet (Nakit Para) Ödemenin Cevazı',
        muftaBihSummary:
          'Hanefî mezhebinde ticaret mallarının, hayvanların, öşrün ve fıtır sadakasının bizzat kendisi verilebileceği gibi, bunların nakit karşılığı (kıymeti) da fakire verilebilir.',
        imamNote:
          'İmâm-ı Âzam, Ebû Yûsuf ve Muhammed zekât ve fıtır sadakasında kıymet (nakit) ödemenin caiz olduğunda müttefiktir.',
        keyTerms: [
          { termAr: 'دَفْعُ الْقِيمَةِ', termTr: 'Def‘u’l-Kîme', meaning: 'Malın kendisi yerine nakit değerini (parasını) ödemek.' },
          { termAr: 'حَوَلَانُ الْحَوْلِ', termTr: 'Havelân-ı Havl', meaning: 'Nisap miktarı malın üzerinden tam bir kamerî yıl geçmesi.' }
        ],
        kolay: {
          sourceTitle: "Muhtasaru'l-Kudûrî",
          author: 'İmam Kudûrî',
          bookId: 'mukhtasar-al-quduri',
          detailLabel: 'Az Ayrıntılı • Öz Metin',
          textAr:
            'يَجُوزُ دَفْعُ الْقِيمَةِ فِي الزَّكَاةِ وَصَدَقَةِ الْفِطْرِ وَالْعُشْرِ وَالْكَفَّارَاتِ وَالنُّذُورِ، وَنِصَابُ الذَّهَبِ عِشْرُونَ مِثْقَالًا وَفِيهِ رُبْعُ الْعُشْرِ، وَنِصَابُ الْفِضَّةِ مِائَتَا دِرْهَمٍ وَفِيهَا رُبْعُ الْعُشْرِ.',
          textTr:
            'Zekâtta, fıtır sadakasında, öşürde, kefâretlerde ve adaklarda malın kendisi yerine kıymetini (nakit değerini) ödemek caizdir. Altının nisabı yirmi miskal (80.18 gr), gümüşün nisabı ise iki yüz dirhemdir; her ikisinde de kırkta bir (%2,5) zekât farzdır.'
        },
        orta: {
          sourceTitle: "el-Hidâye & el-İhtiyâr",
          author: 'Merğînânî & Mevsılî',
          bookId: 'al-hidaya-marghinani',
          detailLabel: 'Orta Ayrıntılı • Delil ve İllet İzahı',
          textAr:
            'وَجْهُ جَوَازِ دَفْعِ الْقِيمَةِ أَنَّ الْوَاجِبَ حَقُّ اللَّهِ تَعَالَى وَصَرْفُهُ إِلَى الْفُقَرَاءِ لِسَدِّ خَلَّتِهِمْ، لِقَوْلِهِ ﷺ: «أَغْنُوهُمْ عَنِ الْمَسْأَلَةِ فِي هَذَا الْيَوْمِ»، وَالإِغْنَاءُ يَحْصُلُ بِالْقِيمَةِ كَمَا يَحْصُلُ بِالْعَيْنِ، بَلْ هُوَ بِالنُّقُودِ أَتَمُّ وَأَنْفَعُ لِلْفَقِيرِ.',
          textTr:
            'Kıymet (nakit) ödemenin caiz oluşunun delili şudur: Vâcip olan zekât ve fıtır sadakası, fakirlerin ihtiyacını kapatmak üzere onlara sarf edilen bir haktır. Nitekim Hz. Peygamber (s.a.v.) «Bu bayram gününde onları dilenmekten müstağni kılın (ihtiyaçlarını giderin)» buyurmuştur. İhtiyacı gidermek malın bizzat kendisiyle gerçekleştiği gibi nakit kıymetiyle de gerçekleşir; hatta nakit para fakirin her türlü ihtiyacını karşılamada daha tam ve daha faydalıdır.'
        },
        zor: {
          sourceTitle: 'el-Mebsût & el-Binâye',
          author: 'Serahsî & Bedrüddin el-Aynî',
          bookId: 'al-binaya-sharh-hidaya',
          detailLabel: 'Çok Ayrıntılı • Ma‘kûlü’n-Nass ve Sahâbe Ameli',
          textAr:
            'النَّصُّ فِي الزَّكَاةِ مَعْلُولٌ بِمَعْنًى مَعْقُولٍ وَهُوَ دَفْعُ حَاجَةِ الْفَقِيرِ وَإِيصَالُ الْمَالِيَّةِ إِلَيْهِ، وَالْمَالِيَّةُ مُتَقَوِّمَةٌ بِالدَّرَاهِمِ وَالدَّنَانِيرِ. وَقَدْ ثَبَتَ أَنَّ مُعَاذَ بْنَ جَبَلٍ رَضِيَ اللَّهُ عَنْهُ قَالَ لأَهْلِ الْيَمَنِ: «ائْتُونِي بِعَرْضِ ثِيَابٍ خَمِيصٍ أَوْ لَبِيسٍ فِي الصَّدَقَةِ مَكَانَ الشَّعِيرِ وَالذُّرَةِ أَهْوَنُ عَلَيْكُمْ وَخَيْرٌ لأَصْحَابِ النَّبِيِّ ﷺ بِالْمَدِينَةِ».',
          textTr:
            'Zekât nassları hikmeti akılla kavranabilen (ma‘kûlü’l-ma‘nâ) bir illete dayanır ki o da fakirin ihtiyacını gidermek ve ona malî değeri ulaştırmaktır; malî değerin ölçüsü ise nakittir. Nitekim Muâz b. Cebel’in (r.a.) Yemen halkına: «Zekât/öşür olarak arpa ve mısır yerine bana kumaş ve elbise getirin; bu sizin için daha kolay, Medine’deki Peygamber ashâbı için de daha hayırlıdır» dediği Buhârî’de sabittir.'
        }
      }
    ]
  },
  {
    id: 'hajj',
    title: 'Hac, Umre ve Kurban (Farzlar, Vâcipler ve Udhiyye)',
    arabicTitle: 'كِتَابُ الْحَجِّ وَالأُضْحِيَّةِ',
    summary:
      'Hanefî mezhebinde haccın rükünleri (Arafat vakfesi ve ziyaret tavafı), vâcipleri ve kurban (udhiyye) ibadetinin vâcipliği.',
    subtopics: ['Tümü', 'Haccın Farzları & Vâcipleri', 'Kurban (Udhiyye)'],
    usulPrinciple:
      'Hanefîlerde kurban kesmek, nisap miktarı mala sahip mukîm her Müslümana vâciptir; haccın rüknü ise sadece Arafat vakfesi ve ziyaret tavafıdır, sa‘y ve Müzdelife vakfesi vâciptir.',
    zahiruRivayeNote:
      'Kurban bayramının ilk üç gününde (10, 11 ve 12. Zilhicce güneş batana kadar) kurban kesilir.',
    issues: [
      {
        id: 'hajj-kurban-vacip',
        subtopic: 'Kurban (Udhiyye)',
        title: 'Kurban (Udhiyye) İbadetinin Vâcipliği ve Şartları',
        muftaBihSummary:
          'Akıllı, bâliğ, hür, mukîm ve temel ihtiyaçları dışında 80.18 gr altın (veya 200 dirhem gümüş) değerinde mala sahip her Müslümanın Kurban Bayramı’nda kurban kesmesi vâciptir.',
        imamNote:
          'İmâm-ı Âzam ve İmam Ebû Yûsuf ile İmam Muhammed’in Zâhirü’r-Rivâye’deki tercih edilen görüşüne göre kurban vâciptir. Malın üzerinden bir yıl geçmesi (havelân-ı havl) şart değildir.',
        keyTerms: [
          { termAr: 'الأُضْحِيَّةُ', termTr: 'Udhiyye (Kurban)', meaning: 'Kurban Bayramı günlerinde Allah’a yakınlık için kesilen kurban.' },
          { termAr: 'نِصَابُ الْغِنَى', termTr: 'Gınâ Nisabı', meaning: 'Aslî ihtiyaçlar dışında fıtır sadakası ve kurbanı vâcip kılan zenginlik ölçüsü.' }
        ],
        kolay: {
          sourceTitle: "Muhtasaru'l-Kudûrî & Nûru'l-Îzâh",
          author: 'İmam Kudûrî & Şurunbulâlî',
          bookId: 'mukhtasar-al-quduri',
          detailLabel: 'Az Ayrıntılı • Öz Metin',
          textAr:
            'الأُضْحِيَّةُ وَاجِبَةٌ عَلَى كُلِّ حُرٍّ مُسْلِمٍ مُقِيمٍ مُوسِرٍ فِي يَوْمِ الأَضْحَى عَنْ نَفْسِهِ، يَذْبَحُ شَاةً عَنْ وَاحِدٍ أَوْ بَدَنَةً أَوْ بَقَرَةً عَنْ سَبْعَةٍ.',
          textTr:
            'Kurban (udhiyye), Kurban Bayramı günlerinde hür, Müslüman, mukîm (yolcu olmayan) ve zengin (nisap miktarı mala sahip) her kimseye kendi adına vâciptir. Tek kişi adına bir koyun/keçi veya yedi kişi adına bir deve ya da sığır kesilir.'
        },
        orta: {
          sourceTitle: "el-Hidâye & el-İhtiyâr",
          author: 'Merğînânî & Mevsılî',
          bookId: 'al-hidaya-marghinani',
          detailLabel: 'Orta Ayrıntılı • Delil ve İllet İzahı',
          textAr:
            'دَلِيلُ الْوُجُوبِ قَوْلُهُ تَعَالَى: ﴿فَصَلِّ لِرَبِّكَ وَانْحَرْ﴾، وَقَوْلُهُ ﷺ: «مَنْ وَجَدَ سَعَةً فَلَمْ يُضَحِّ فَلَا يَقْرَبَنَّ مُصَلَّانَا»؛ وَمِثْلُ هَذَا الْوَعِيدِ لَا يَلْحَقُ بِتَرْكِ غَيْرِ الْوَاجِبِ. وَتَجِبُ فِي ثَلَاثَةِ أَيَّامٍ: يَوْمِ النَّحْرِ وَيَوْمَيْنِ بَعْدَهُ.',
          textTr:
            'Kurbanın vâcip oluşunun delili Yüce Allah’ın «Rabbin için namaz kıl ve kurban kes» (Kevser 108/2) emri ile Hz. Peygamber’in (s.a.v.) «İmkân bulup da kurban kesmeyen kimse bizim namazgâhımıza yaklaşmasın» hadisidir. Böyle ağır bir uyarı ancak vâcip olan bir ibadetin terk edilmesi halinde söz konusu olur. Kurban kesme vakti bayramın birinci, ikinci ve üçüncü günü güneş batıncaya kadardır.'
        },
        zor: {
          sourceTitle: 'el-Mebsût & el-Binâye',
          author: 'Serahsî & Bedrüddin el-Aynî',
          bookId: 'al-binaya-sharh-hidaya',
          detailLabel: 'Çok Ayrıntılı • Nisab-ı Gınâ ve Ortaklık Şartları',
          textAr:
            'الْغِنَى الْمُوجِبُ لِلأُضْحِيَّةِ وَصَدَقَةِ الْفِطْرِ هُوَ مِلْكُ مِائَتَيْ دِرْهَمٍ فِضَّةً أَوْ عِشْرِينَ مِثْقَالًا ذَهَبًا أَوْ مَتَاعٍ يَبْلُغُ قِيمَتُهُ ذَلِكَ فَاضِلًا عَنْ حَوَائِجِهِ الأَصْلِيَّةِ وَلَا يُشْتَرَطُ فِيهِ النَّمَاءُ وَلَا حَوَلَانُ الْحَوْلِ. وَفِي اشْتِرَاكِ السَّبْعَةِ فِي الْبَقَرَةِ: يُشْتَرَطُ أَنْ يَكُونَ قَصْدُ الْكُلِّ القُرْبَةَ، فَلَوْ أَرَادَ أَحَدُهُمُ اللَّحْمَ لَمْ يُجْزِئْ عَنِ الْبَاقِينَ عِنْدَ أَصْحَابِنَا لأَنَّ إِرَاقَةَ الدَّمِ فِعْلٌ وَاحِدٌ لَا يَتَجَزَّأُ.',
          textTr:
            'Kurbanı ve fıtır sadakasını vâcip kılan zenginlik (nisâb-ı gınâ); kişinin aslî ihtiyaçları (evi, biniti, ev eşyası, borçları) dışında 200 dirhem gümüş veya 20 miskal altın ya da bu değerde mala sahip olmasıdır; bu malın ticaret malı (nâmî) olması ve üzerinden bir yıl geçmesi şart değildir. Sığır veya devede yedi kişinin ortaklığında ise ortakların tamamının ibadet (kurbet) niyeti taşıması şarttır; içlerinden biri sadece et edinmek niyetiyle katılırsa kan akıtma (zebh) fiili bölünemez tek bir fiil olduğundan diğerlerinin kurbanı da sahih olmaz.'
        }
      }
    ]
  },
  {
    id: 'nikah',
    title: 'Nikâh ve Aile Hukuku (Akid, Şahitler, Mehir ve Velâyet)',
    arabicTitle: 'كِتَابُ النِّكَاحِ',
    summary:
      'Hanefî mezhebinde nikâhın rüknü (îcap ve kabul), şahitlik şartı, âkıl ve bâliğ kadının nikâh ehliyeti ve mehir ahkâmı.',
    subtopics: ['Tümü', 'Nikâhın Şartları', 'Velâyet & Küfüv', 'Mehir & Nafaka'],
    usulPrinciple:
      'Hanefîlerde tam ehliyetli (âkıl ve bâliğ) kadın kendi malında tasarruf edebildiği gibi kendi nikâh akdini de bizzat kurabilir; ancak dengi (küfüv) olmayan biriyle evlenirse velîsinin itiraz hakkı vardır.',
    zahiruRivayeNote:
      'Şahitsiz kıyılan nikâh sahih değildir; en az iki erkek veya bir erkek iki kadın şahidin îcap ve kabulü aynı mecliste işitmesi şarttır.',
    issues: [
      {
        id: 'nikah-sartlar-velayet',
        subtopic: 'Nikâhın Şartları',
        title: 'Nikâh Akdinde Şahitlik Şartı ve Bâliğ Kadının Nikâh Ehliyeti',
        muftaBihSummary:
          'Nikâh îcap ve kabul ile kurulur; akdin sıhhati için iki erkek veya bir erkek iki kadın şahit şarttır. Âkıl ve bâliğ kadın kendi nikâhını kıyabilir; fakat aile onuru ve maslahatı için velînin izni ve küfüv (denklik) gözetilir.',
        imamNote:
          'Zâhirü’r-Rivâye’de İmâm-ı Âzam ve İmam Ebû Yûsuf’a göre bâliğ kadının kendi nikâhını kıyması sahihtir; ancak dengi (küfüv) olmayan biriyle evlenirse İmam Ebû Hanîfe’den gelen ve müteahhirîn ulemânın fetvaya esas aldığı (Hasan b. Ziyâd) rivayetine göre velî rızası olmadan dengi olmayanla yapılan nikâh sahih olmaz.',
        keyTerms: [
          { termAr: 'الإِيجَابُ وَالْقَبُولُ', termTr: 'Îcap ve Kabul', meaning: 'Nikâh meclisinde tarafların birbirini işiterek yaptığı evlenme beyanları.' },
          { termAr: 'الْكَفَاءَةُ', termTr: 'Kefâet (Denklik)', meaning: 'Din, ahlâk, meslek ve sosyal durum bakımından eşler arasındaki denklik.' }
        ],
        kolay: {
          sourceTitle: "Muhtasaru'l-Kudûrî & Mülteka'l-Ebhur",
          author: 'İmam Kudûrî & İbrâhim el-Halebî',
          bookId: 'mukhtasar-al-quduri',
          detailLabel: 'Az Ayrıntılı • Öz Metin',
          textAr:
            'يَنْعَقِدُ النِّكَاحُ بِالإِيجَابِ وَالْقَبُولِ بِلَفْظَيْنِ يُعَبَّرُ بِهِمَا عَنِ الْمَاضِي، وَلَا يَنْعَقِدُ نِكَاحُ الْمُسْلِمِينَ إِلَّا بِحُضُورِ شَاهِدَيْنِ حُرَّيْنِ عَاقِلَيْنِ بَالِغَيْنِ مُسْلِمَيْنِ رَجُلَيْنِ أَوْ رَجُلٍ وَامْرَأَتَيْنِ. وَيَنْعَقِدُ نِكَاحُ الْحُرَّةِ الْبَالِغَةِ الْعَاقِلَةِ بِرِضَاهَا، وَالْمُفْتَى بِهِ أَنَّهَا إِذَا زَوَّجَتْ نَفْسَهَا مِنْ غَيْرِ كُفْءٍ بِغَيْرِ رِضَا الْوَلِيِّ لَا يَصِحُّ.',
          textTr:
            'Nikâh, geçmiş zaman kipiyle ifade edilen îcap ve kabul lafızlarıyla kurulur. Müslümanların nikâhı; hür, akıllı, bâliğ ve Müslüman iki erkek veya bir erkek ile iki kadın şahit hazır bulunmadıkça sahih olmaz. Akıllı ve bâliğ kadının nikâhı kendi rızasıyla kurulur; fetvaya esas olan (müftâ-bih) görüşe göre velîsinin rızası olmaksızın dengi (küfüv) olmayan biriyle yaptığı nikâh sahih olmaz.'
        },
        orta: {
          sourceTitle: "el-Hidâye & el-İhtiyâr",
          author: 'Merğînânî & Mevsılî',
          bookId: 'al-hidaya-marghinani',
          detailLabel: 'Orta Ayrıntılı • Delil ve İllet İzahı',
          textAr:
            'قَالَ ﷺ: «لَا نِكَاحَ إِلَّا بِشُهُودٍ»، وَالشَّهَادَةُ شَرْطٌ فِي النِّكَاحِ لِخَطَرِ أَمْرِهِ وَصِيَانَتِهِ عَنْ تُهْمَةِ السِّفَاحِ. وَأَمَّا الْبَالِغَةُ الْعَاقِلَةُ فَلَهَا وِلَايَةٌ عَلَى نَفْسِهَا لِقَوْلِهِ ﷺ: «الأَيِّمُ أَحَقُّ بِنَفْسِهَا مِنْ وَلِيِّهَا، وَالْبِكْرُ تُسْتَأْذَنُ فِي نَفْسِهَا»، وَيُسْتَحَبُّ أَنْ تُفَوِّضَ الأَمْرَ إِلَى وَلِيِّهَا صِيَانَةً لِلْحَيَاءِ.',
          textTr:
            'Hz. Peygamber (s.a.v.) «Şahitler olmadan nikâh olmaz» buyurmuştur; nikâh akdinin ehemmiyeti ve gayrimeşru ilişkiden (sifâhtan) ayırt edilmesi için şahitlik şarttır. Akıllı ve bâliğ kadının kendi nefsi üzerinde velâyeti vardır; çünkü Efendimiz (s.a.v.) «Kendisiyle evlenilecek kadın kendi nefsi hakkında velîsinden daha hak sahibidir; bâkireden de izin alınır» buyurmuştur. Bununla birlikte hayâ ve edeb gereği akdi velîsine تفويض (havale) etmesi müstehaptır.'
        },
        zor: {
          sourceTitle: 'el-Mebsût & el-Binâye',
          author: 'Serahsî & Bedrüddin el-Aynî',
          bookId: 'al-binaya-sharh-hidaya',
          detailLabel: 'Çok Ayrıntılı • Zâhirü’r-Rivâye ve Hasan b. Ziyâd Rivayeti',
          textAr:
            'الأَصْلُ فِي ظَاهِرِ الرِّوَايَةِ أَنَّ الْعَاقِلَةَ الْبَالِغَةَ كَامِلَةُ الأَهْلِيَّةِ فَتَمْلِكُ التَّصَرُّفَ فِي حَقِّ نَفْسِهَا كَمَا تَمْلِكُ التَّصَرُّفَ فِي مَالِهَا، غَيْرَ أَنَّ لِلأَوْلِيَاءِ حَقَّ الْكَفَاءَةِ دَفْعًا لِلْعَارِ، وَرَوَى الْحَسَنُ بْنُ زِيَادٍ عَنْ أَبِي حَنِيفَةَ أَنَّهَا إِذَا زَوَّجَتْ نَفْسَهَا مِنْ غَيْرِ كُفْءٍ لَمْ يَنْعَقِدْ أَصْلًا مَا لَمْ يَرْضَ الْوَلِيُّ؛ وَعَلَيْهِ الْفَتْوَى عِنْدَ الْمُتَأَخِّرِينَ لِفَسَادِ الزَّمَانِ وَصِيَانَةً لِمَصَالِحِ الأُسَرِ.',
          textTr:
            'Zâhirü’r-Rivâye’deki asıl kaideye göre akıllı ve bâliğ kadın tam ehliyet sahibidir; malında tasarruf edebildiği gibi kendi nefsi üzerindeki nikâh hakkını da kullanabilir. Ancak aileye gelebilecek mağduriyeti önlemek için velîlerin «kefâet» (denklik) hakkı vardır. Hasan b. Ziyâd’ın İmâm-ı Âzam Ebû Hanîfe’den naklettiği rivayete göre ise kadın velîsinin rızası olmadan dengi olmayan biriyle evlenirse nikâh baştan kurulmaz; müteahhirîn Hanefî ulemâsı aileleri ve kadınları korumak maksadıyla bu rivayetle fetva vermiştir.'
        }
      }
    ]
  },
  {
    id: 'buyu',
    title: 'Muâmelât ve Alım-Satım (Büyû‘, Selem, İstısnâ‘ ve Ribâ)',
    arabicTitle: 'كِتَابُ الْبُيُوعِ',
    summary:
      'Hanefî mezhebinde alım-satım akdinin kuruluşu, meclis muhayyerliği, fâsid ve bâtıl akit ayrımı, istısnâ‘ (sipariş) akdi ve faiz (ribâ) hükümleri.',
    subtopics: ['Tümü', 'Akid & Muhayyerlik', 'Bâtıl & Fâsid Ayrımı', 'Selem & İstısnâ‘', 'Ribâ (Faiz)'],
    usulPrinciple:
      'Hanefîlerin muâmelât fıkhına kazandırdığı en özgün ayrım «bâtıl» (aslı ve vasfı gayrimeşru) ile «fâsid» (aslı meşru, vasfı arızalı) akit ayrımıdır.',
    zahiruRivayeNote:
      'Alım-satımda îcap ve kabul tamamlandığı anda akit bağlayıcı (lâzım) olur; ancak taraflar şart muhayyerliği (hıyâr-ı şart) koyabilir.',
    issues: [
      {
        id: 'buyu-batil-fasid',
        subtopic: 'Bâtıl & Fâsid Ayrımı',
        title: 'Alım-Satımda Bâtıl ve Fâsid Akit Ayrımı ile İstısnâ‘ (Sipariş) Akdi',
        muftaBihSummary:
          'Hanefî mezhebinde alım-satım; sahih, fâsid ve bâtıl olmak üzere üç kısımdır. İnsanların teâmülü (örfü) sebebiyle istihsânen «istısnâ‘» (sanatkâra mal sipariş etme) akdi caiz ve sahihtir.',
        imamNote:
          'İmâm-ı Âzam ve İmâmeyn, bâtıl-fâsid ayrımında ve istısnâ‘ akdinin istihsânen cevazında ittifak etmiştir.',
        keyTerms: [
          { termAr: 'الْبَيْعُ الْبَاطِلُ', termTr: 'Bâtıl Satış', meaning: 'Aslı (rüknü veya konusu) meşru olmayan, hiçbir mülkiyet doğurmayan satış.' },
          { termAr: 'الْبَيْعُ الْفَاسِدُ', termTr: 'Fâsid Satış', meaning: 'Aslı meşru olup ayrılmaz bir vasfında (örn. bedelde belirsizlik) kusur bulunan satış.' },
          { termAr: 'الِاسْتِصْنَاعُ', termTr: 'İstısnâ‘', meaning: 'Bir sanatkâra/üreticiye nitelikleri belli bir malı üretmesi için verilen sipariş akdi.' }
        ],
        kolay: {
          sourceTitle: "Muhtasaru'l-Kudûrî & Mecelle",
          author: 'İmam Kudûrî & Ahmed Cevdet Paşa',
          bookId: 'mukhtasar-al-quduri',
          detailLabel: 'Az Ayrıntılı • Öz Metin',
          textAr:
            'الْبَيْعُ يَنْعَقِدُ بِالإِيجَابِ وَالْقَبُولِ وَيَلْزَمُ بِنَفْسِ الْعَقْدِ. وَالْبَيْعُ الْبَاطِلُ لَا يُفِيدُ الْمِلْكَ أَصْلًا، وَالْبَيْعُ الْفَاسِدُ يُفِيدُ الْمِلْكَ عِنْدَ الْقَبْضِ مَعَ وُجُوبِ رَفْعِ الْفَسَادِ أَوِ الْفَسْخِ. وَعَقْدُ الِاسْتِصْنَاعِ جَائِزٌ اسْتِحْسَانًا لِتَعَامُلِ النَّاسِ.',
          textTr:
            'Alım-satım akdi îcap ve kabul ile kurulur ve akdin yapılmasıyla bağlayıcı (lâzım) olur. Bâtıl satış hiçbir şekilde mülkiyet ifade etmez; fâsid satış ise fesadın giderilmesi veya akdin feshedilmesi vâcip olmakla birlikte mal teslim alındığında (kabz ile) mülkiyet doğurur. İstısnâ‘ (sipariş) akdi ise insanların asırlardır süregelen teâmülü sebebiyle istihsânen caizdir.'
        },
        orta: {
          sourceTitle: "el-Hidâye & el-İhtiyâr",
          author: 'Merğînânî & Mevsılî',
          bookId: 'al-hidaya-marghinani',
          detailLabel: 'Orta Ayrıntılı • Delil ve İllet İzahı',
          textAr:
            'أَمَّا الْبَاطِلُ فَهُوَ مَا لَا يَكُونُ مَشْرُوعًا بِأَصْلِهِ وَلَا بِوَصْفِهِ كَبَيْعِ الْمَيْتَةِ وَالدَّمِ. وَأَمَّا الْفَاسِدُ فَهُوَ مَا كَانَ مَشْرُوعًا بِأَصْلِهِ دُونَ وَصْفِهِ كَالْبَيْعِ بِثَمَنٍ مَجْهُولٍ أَوْ بِشَرْطٍ مُفْسِدٍ؛ فَإِذَا حَذَفَا الشَّرْطَ الْمُفْسِدَ انْقَلَبَ الْعَقْدُ صَحِيحًا.',
          textTr:
            'Bâtıl satış, leş ve kan satışı gibi ne aslı ne de vasfı meşru olan akittir. Fâsid satış ise malın ve tarafların ehliyetinin meşru olduğu (aslının sahih olduğu), ancak bedelin belirsizliği veya bozucu bir şart gibi vasfında kusur bulunan akittir. Bu sebeple taraflar bozucu şartı ortadan kaldırırlarsa fâsid akit yeniden sahih akde dönüşür.'
        },
        zor: {
          sourceTitle: 'el-Mebsût & el-Binâye',
          author: 'Serahsî & Bedrüddin el-Aynî',
          bookId: 'al-binaya-sharh-hidaya',
          detailLabel: 'Çok Ayrıntılı • İstihsan bi’l-İcmâ ve Muâmelât Felsefesi',
          textAr:
            'الأَصْلُ فِي الِاسْتِصْنَاعِ أَنَّ الْقِيَاسَ يَأْبَاهُ لأَنَّهُ بَيْعُ مَا لَيْسَ عِنْدَ الإِنْسَانِ عَلَى غَيْرِ وَجْهِ السَّلَمِ، لَكِنَّ أَصْحَابَنَا تَرَكُوا الْقِيَاسَ بِالإِجْمَاعِ الْعَمَلِيِّ؛ فَإِنَّ النَّبِيَّ ﷺ اسْتَصْنَعَ خَاتَمًا وَمِنْبَرًا، وَتَعَامَلَ النَّاسُ بِذَلِكَ فِي جَمِيعِ الأَعْصَارِ مِنْ غَيْرِ نَكِيرٍ، وَالتَّعَامُلُ بِهَذِهِ الصِّفَةِ حُجَّةٌ يُتْرَكُ بِهَا الْقِيَاسُ.',
          textTr:
            'İstısnâ‘ (sipariş) akdinde zâhirî kıyas, selem şartları olmaksızın henüz mevcut olmayan (ma‘dûm) bir şeyin satışı olduğu gerekçesiyle buna engel görünür. Ancak Hanefî imamlarımız amelî icmâ ve örf sebebiyle kıyası terk edip istihsan yapmıştır. Zira Hz. Peygamber (s.a.v.) yüzük ve minber sipariş etmiş (istısnâ‘ yaptırmış), Müslümanlar da her asırda hiçbir âlimin itirazı olmaksızın bunu uygulamıştır; bu nitelikteki genel teâmül, kıyasın terk edildiği kuvvetli bir şer‘î delildir.'
        }
      }
    ]
  },
  {
    id: 'ayman',
    title: 'Yeminler, Vakıf ve Miras (Eymân, Vakıf Ahkâmı ve Ferâiz)',
    arabicTitle: 'كِتَابُ الأَيْمَانِ وَالْوَقْفِ وَالْفَرَائِضِ',
    summary:
      'Hanefî mezhebinde yemin çeşitleri, yemin kefâreti, vakıfların bağlayıcılığı (lüzumu), para ve menkul vakfı ile vasiyet ve miras hükümleri.',
    subtopics: ['Tümü', 'Yemin & Kefâreti', 'Vakıf Ahkâmı', 'Vasiyet & Miras'],
    usulPrinciple:
      'Yeminlerde lafızların örfteki kullanımına ve niyete itibar edilir; vakıf hukukunda ise İmâmeyn’in (Ebû Yûsuf ve Muhammed) vakfın bağlayıcı ve ebedî olduğu yönündeki görüşü fetvaya esas alınmıştır.',
    zahiruRivayeNote:
      'Yemin kefâreti; on fakiri sabah-akşam doyurmak veya giydirmek, buna gücü yetmezse 3 gün peş peşe oruç tutmaktır.',
    issues: [
      {
        id: 'ayman-vakif-kefaret',
        subtopic: 'Vakıf Ahkâmı',
        title: 'Vakfın Bağlayıcılığı (Lüzumu) ve Yemin Kefâreti',
        muftaBihSummary:
          'Fetvaya esas olan İmâmeyn görüşüne göre vakıf, «Vakfettim» sözüyle bağlayıcı (lâzım) olur; bir daha geri alınamaz, satılamaz ve miras bırakılamaz. Yeminini bozan kimse ise 10 fakiri doyurur/giydirir; gücü yetmezse 3 gün peş peşe oruç tutar.',
        imamNote:
          'Vakıf meselesinde bütün Hanefî ulemâsı, İslâm coğrafyasındaki vakıf müesseselerini korumak üzere İmam Ebû Yûsuf ve İmam Muhammed’in görüşüyle fetva vermiştir.',
        keyTerms: [
          { termAr: 'الْوَقْفُ اللازِمُ', termTr: 'Lâzım Vakıf', meaning: 'Mülkiyeti Allah hükmüne geçen, satılamayan ve geri dönülemeyen vakıf.' },
          { termAr: 'الْيَمِينُ الْمُنْعَقِدَةُ', termTr: 'Yemîn-i Mün‘akide', meaning: 'Gelecekte bir işi yapmak veya yapmamak üzere edilen ve bozulduğunda kefâret gerektiren yemin.' }
        ],
        kolay: {
          sourceTitle: "Muhtasaru'l-Kudûrî & Mülteka'l-Ebhur",
          author: 'İmam Kudûrî & İbrâhim el-Halebî',
          bookId: 'mukhtasar-al-quduri',
          detailLabel: 'Az Ayrıntılı • Öz Metin',
          textAr:
            'الْوَقْفُ هُوَ حَبْسُ الْعَيْنِ عَلَى حُكْمِ مِلْكِ اللَّهِ تَعَالَى وَالتَّصَدُّقُ بِالْمَنْفَعَةِ، وَهُوَ لَازِمٌ لَا يَجُوزُ بَيْعُهُ وَلَا هِبَتُهُ وَلَا إِرْثُهُ. وَكَفَّارَةُ الْيَمِينِ إِطْعَامُ عَشَرَةِ مَسَاكِينَ أَوْ كِسْوَتُهُمْ أَوْ تَحْرِيرُ رَقَبَةٍ، فَإِنْ عَجَزَ صَامَ ثَلَاثَةَ أَيَّامٍ مُتَتَابِعَاتٍ.',
          textTr:
            'Vakıf, malın aslını Allah Teâlâ’nın mülkü hükmünde alıkoyup menfaatini (gelirini) tasadduk etmektir. Vakıf bağlayıcıdır (lâzımdır); satılması, hibe edilmesi ve miras bırakılması caiz değildir. Yemin kefâreti ise on fakiri doyurmak veya giydirmek yahut bir köle azat etmektir; bunlara gücü yetmeyen kimse üç gün aralıksız oruç tutar.'
        },
        orta: {
          sourceTitle: "el-Hidâye & el-İhtiyâr",
          author: 'Merğînânî & Mevsılî',
          bookId: 'al-hidaya-marghinani',
          detailLabel: 'Orta Ayrıntılı • Delil ve İllet İzahı',
          textAr:
            'الأَصْلُ فِي الْوَقْفِ حَدِيثُ عُمَرَ رَضِيَ اللَّهُ عَنْهُ حِينَ أَصَابَ أَرْضًا بِخَيْبَرَ فَقَالَ لَهُ النَّبِيُّ ﷺ: «إِنْ شِئْتَ حَبَّسْتَ أَصْلَهَا وَتَصَدَّقْتَ بِهَا، غَيْرَ أَنَّهُ لَا يُبَاعُ أَصْلُهَا وَلَا يُوهَبُ وَلَا يُورَثُ». وَعِنْدَ أَبِي يُوسُفَ يَزُولُ الْمِلْكُ بِمُجَرَّدِ الْقَوْلِ كَالْعِتْقِ، وَعَلَيْهِ الْفَتْوَى.',
          textTr:
            'Vakfın delili, Hz. Ömer (r.a.) Hayber’de bir arazi edindiğinde Peygamber Efendimiz’in (s.a.v.) ona: «Dilersen aslını vakfet ve gelirini tasadduk et; şu şartla ki aslı satılmaz, hibe edilmez ve miras kalmaz» buyurmasıdır. İmam Ebû Yûsuf’a göre tıpkı köle azadında olduğu gibi sadece «Vakfettim» sözüyle mülkiyet vakfedenden çıkar ve vakıf bağlayıcı olur; fetva da bunun üzerinedir.'
        },
        zor: {
          sourceTitle: 'el-Mebsût & el-Binâye',
          author: 'Serahsî & Bedrüddin el-Aynî',
          bookId: 'al-binaya-sharh-hidaya',
          detailLabel: 'Çok Ayrıntılı • Menkul ve النقود (Para) Vakfı Tahkiki',
          textAr:
            'جَوَّزَ مُحَمَّدُ بْنُ الْحَسَنِ وَقْفَ الْمَنْقُولِ تَبَعًا لِلْعَقَارِ أَوْ إِذَا جَرَى فِيهِ التَّعَامُلُ كَوَقْفِ الْمَصَاحِفِ وَالْكُتُبِ وَالسِّلَاحِ، وَبَنَى عَلَيْهِ أَئِمَّةُ الْحَنَفِيَّةِ الْمُتَأَخِّرُونَ جَوَازَ وَقْفِ النُّقُودِ وَالدَّرَاهِمِ عَمَلًا بِقَوْلِ زُفَرَ وَمُحَمَّدٍ حَيْثُ يُتَعَامَلُ بِهِ؛ فَتُدْفَعُ النُّقُودُ مُضَارَبَةً أَوْ قَرْضًا وَيُصْرَفُ الرِّبْحُ فِي جِهَةِ الْوَقْفِ مَعَ بَقَاءِ أَصْلِ الْمَالِ.',
          textTr:
            'İmam Muhammed eş-Şeybânî, gayrimenkule tâbi olarak veya hakkında örf/teâmül bulunan Mushaf, ilim kitapları ve aletler gibi menkul malların vakfedilmesini caiz görmüştür. Müteahhirîn Hanefî âlimleri (özellikle Osmanlı ulemâsı İbn Kemal ve Ebüssuûd Efendi), İmam Muhammed’in teâmül kaidesi ve İmam Züfer’in kavli üzerine bina ederek para (nakit) vakıflarının cevazına fetva vermiştir; böylece ana sermaye korunarak işletilir ve geliri vakıf şartına sarf edilir.'
        }
      }
    ]
  }
]
