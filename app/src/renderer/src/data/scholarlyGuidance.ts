export type ScholarlyTier = 'sunni_classic' | 'caution_contemporary' | 'non_sunni'

export interface ScholarlyGuidanceNote {
  sourceId: string
  tier: ScholarlyTier
  badgeLabel: string
  shortTag: string
  school: string
  summary: string
  commonGround: string[]
  divergences: string[]
  readingAdvice: string
}

const KESSAF_NOTE: Omit<ScholarlyGuidanceNote, 'sourceId'> = {
  tier: 'non_sunni',
  badgeLabel: "Ehl-i Sünnet Dışı · Mu'tezile",
  shortTag: "Mu'tezile · Dikkat",
  school: "Mu'tezile (Fıkıhta Hanefî, İtikatta Mu'tezilî)",
  summary:
    "Zemahşerî'nin el-Keşşâf tefsiri Arap dili ve belâgat bakımından çok güçlüdür; ancak müellif itikadî konularda Mu'tezile mezhebine mensuptur.",
  commonGround: [
    'Arap dili, nahiv, meânî ve beyân (belâgat) tahlillerinde klasik İslâm literatürünün en güçlü kaynaklarından biridir.',
    'Beyzâvî, Nesefî ve Ebüssuûd gibi büyük Ehl-i Sünnet müfessirleri onun belâgat birikiminden itikadî kısımlarını ayıklayarak istifade etmişlerdir.'
  ],
  divergences: [
    'Kader ve insan fiilleri: Kulun fiillerini Allah’ın değil kulun bizzat yarattığını savunur (Ehl-i Sünnet’te halk/yaratma yalnızca Allah’a aittir).',
    'Rü’yetullah: Âhirette müminlerin Allah’ı göreceğini inkâr eder (Ehl-i Sünnet’e göre rü’yetullah hak ve sabittir).',
    'Halku’l-Kur’ân: Kur’an’ın mahlûk (yaratılmış) olduğu görüşünü benimser (Ehl-i Sünnet’te Kelâm sıfatı ezelîdir).',
    'Büyük günah ve şefaat: Büyük günah işleyip tevbesiz ölenin ebedî cehennemde kalacağını savunur ve şefaati daraltır.'
  ],
  readingAdvice:
    'Dil ve belâgat incelikleri için okunabilir; itikadî ve kelâmî âyetlerde mutlaka Taberî, Mâtürîdî, Râzî, Beyzâvî veya Ebüssuûd ile karşılaştırılarak okunmalıdır.'
}

const DURRUL_MENSUR_NOTE: Omit<ScholarlyGuidanceNote, 'sourceId'> = {
  tier: 'sunni_classic',
  badgeLabel: 'Klasik Ehl-i Sünnet · Rivâyet Notu',
  shortTag: 'Ehl-i Sünnet · Rivâyet',
  school: 'Ehl-i Sünnet (Şâfiî / Eş’arî)',
  summary:
    'İmam Suyûtî’nin kapsamlı rivayet tefsiridir; müellif tamamen Ehl-i Sünnet’tir ancak eserde sened tenkidi yapmadan tüm rivayetleri bir araya getirmiştir.',
  commonGround: [
    'Sahâbe ve tâbiîn dönemine ait en geniş tefsir rivayet arşivini tek eserde toplar.'
  ],
  divergences: [
    'Eser bir rivayet derlemesi olduğu için sahih hadislerin yanında zayıf rivayetler ve İsrâiliyyât nakilleri de yer alabilir.'
  ],
  readingAdvice:
    'Rivayetlerin sıhhat derecesi için İbn Kesîr veya tahkikli hadis kaynaklarıyla birlikte değerlendirilmesi tavsiye edilir.'
}

export const SCHOLARLY_GUIDANCE_BY_ID: Record<string, ScholarlyGuidanceNote> = {
  // === 1. EHL-İ SÜNNET DIŞI EKOL / FIRKA (4 kaynak · 3 müellif) ===
  'tafsir-al-qummi': {
    sourceId: 'tafsir-al-qummi',
    tier: 'non_sunni',
    badgeLabel: 'Ehl-i Sünnet Dışı · Şîa (İmâmiyye)',
    shortTag: 'Şîa · Dikkat',
    school: 'Şîa — İmâmiyye (İsnâaşeriyye)',
    summary:
      'Ali b. İbrâhim el-Kummî’ye nispet edilen erken dönem Şîa (İmâmiyye) rivayet tefsiridir; itikadî ve tarihî bakımdan Ehl-i Sünnet’ten esaslı biçimde ayrılır.',
    commonGround: [
      'Erken dönem tarihî bağlam ve mukayeseli mezhepler/tefsir tarihi araştırmaları için kaynak değeri taşır.'
    ],
    divergences: [
      'İmâmet inancı: On iki imam ve masumiyet akîdesini doğrudan Kur’an âyetlerinin tefsirine taşır.',
      'Sahâbe yaklaşımı: Bazı büyük sahâbîler hakkında Ehl-i Sünnet’in sahâbe adâleti ilkesine aykırı ağır tenkitler ve te’viller barındırır.',
      'Rivayet ve tahrif iddiaları: Eserdeki kimi rivayetler Kur’an metni ve nüzûl tertibi hakkında Ehl-i Sünnet’in icmâına aykırı nakiller içerir.'
    ],
    readingAdvice:
      'Genel okuma için değil, yalnızca ilmî ve mukayeseli inceleme amacıyla; Ehl-i Sünnet tefsirlerinin farkını görmek için dikkatle okunmalıdır.'
  },

  'al-kashshaf-al-zamakhshari': {
    sourceId: 'al-kashshaf-al-zamakhshari',
    ...KESSAF_NOTE
  },
  'tr-tefsir-kessaf': {
    sourceId: 'tr-tefsir-kessaf',
    ...KESSAF_NOTE
  },

  'ar-tafsir-shawkani': {
    sourceId: 'ar-tafsir-shawkani',
    tier: 'non_sunni',
    badgeLabel: 'Dikkat · Zeydî / Lâ-Mezhebî',
    shortTag: 'Zeydî / Lâ-mezhebî',
    school: 'Zeydiyye kökenli · Müstakil Müctehid / Lâ-mezhebî',
    summary:
      'Muhammed eş-Şevkânî Zeydî ortamda yetişmiş, sonradan mezhep taklidini reddeden hadisçi/müstakil bir çizgiye yönelmiştir.',
    commonGround: [
      'Rivâyet ve dirâyet yöntemlerini güçlü biçimde birleştirir; sahâbe konusunda İmâmiyye Şîası gibi aşırılıklardan uzaktır.'
    ],
    divergences: [
      'Mezhep karşıtlığı (Lâ-mezhebîlik): Dört Ehl-i Sünnet fıkıh mezhebine (Hanefî, Şâfiî, Mâlikî, Hanbelî) bağlılığı ve taklidi sert biçimde reddeder.',
      'Kelâmî sıfat yorumları: Eş’arî ve Mâtürîdî te’vil usûlüne muhalif sıfat yaklaşımları içerir.',
      'Fıkhî tercihler: Bazı ahkâm âyetlerinde dört mezhebin cumhurundan ayrılan şâz/münferit görüşleri savunur.'
    ],
    readingAdvice:
      'Fıkhî ve itikadî hükümlerde dört mezhep çizgisindeki klasik tefsirlerle (Kurtubî, Cessâs, Nesefî, Ebüssuûd) birlikte kontrol edilerek okunmalıdır.'
  },

  // === 2. ÇAĞDAŞ / SELEFÎ / TARTIŞMALI GÖRÜŞ BARINDIRAN ESERLER (7 kaynak) ===
  'kuran-yolu': {
    sourceId: 'kuran-yolu',
    tier: 'caution_contemporary',
    badgeLabel: 'Dikkatle Okunmalı · Çağdaş Heyet',
    shortTag: 'Çağdaş · Not',
    school: 'Çağdaş Komisyon (Hayreddin Karaman, Mustafa Çağrıcı, İ. Kâfi Dönmez, S. Gümüş)',
    summary:
      'Genel çerçevesi Ehl-i Sünnet olmakla birlikte, bazı güncel fıkhî ve kelâmî konularda klasik dört mezhep cumhurundan farklılaşan çağdaş tercihler içerir.',
    commonGround: [
      'Güncel ve anlaşılır Türkçesi ile âyet bütünlüğüne önem veren anlatımı yaygın olarak okunur.',
      'Temel iman esaslarında İslâm ana akımı içindedir.'
    ],
    divergences: [
      'Klasik dört mezhepten ayrılan çağdaş/telfikçi fıkıh ve ictihad tercihleri (bazı muâmelât ve güncel fıkıh meselelerinde Hanefî/cumhur görüşünden farklı yorumlar).',
      'Komisyon üyelerinin (özellikle Hayreddin Karaman vd.) bazı güncel fetva, nesih, mucize ve dinlerarası yaklaşımlarına yönelik Ehl-i Sünnet ulemâsı tarafından dile getirilen ilmî tenkitler.'
    ],
    readingAdvice:
      'Hüküm ve hassas âyetlerde mutlaka Elmalılı Muhammed Hamdi Yazır veya Ömer Nasuhi Bilmen mealleriyle karşılaştırılarak okunması tavsiye edilir.'
  },

  'tr-tefsir-tefhim': {
    sourceId: 'tr-tefsir-tefhim',
    tier: 'caution_contemporary',
    badgeLabel: 'Dikkatle Okunmalı · Çağdaş Islahatçı',
    shortTag: 'Çağdaş · Dikkat',
    school: 'Çağdaş Islahatçı / İslâmî Hareket (Ebü’l-A’lâ el-Mevdûdî)',
    summary:
      'Ehl-i Sünnet dışı bir fırka değildir; ancak sahâbe tarihi, hadis değerlendirmesi ve mezhep mirası konularında klasik Ehl-i Sünnet âlimlerinin ciddi tenkit ettiği görüşler içerir.',
    commonGround: [
      'Sûre mukaddimeleri, Kur’an’ın ana temalarını güncel hayata taşıyan akıcı anlatımı ve tevhid vurgusu takdir görür.'
    ],
    divergences: [
      'Sahâbe ve hilâfet tarihi: Hz. Osman, Hz. Muâviye ve bazı sahâbîler hakkında klasik Ehl-i Sünnet edep ve adâlet ölçüsünü aşan sert tarihî tenkitler içerir.',
      'Hadis ve sünnet yaklaşımı: Kimi sahih hadisleri akılcı/metin odaklı ölçütlerle zayıflatma veya reddetme eğilimi gösterebilir.',
      'Geleneksel mezhep ve tasavvuf mirasına mesafeli, yer yer çağdaş akılcı yorumlar barındırır.'
    ],
    readingAdvice:
      'Genel kültür ve sûre girişleri için istifade edilirken itikadî, fıkhî ve tarihî konularda mutlaka klasik Ehl-i Sünnet tefsirleriyle dengelenmelidir.'
  },

  'tr-tefsir-fizilal': {
    sourceId: 'tr-tefsir-fizilal',
    tier: 'caution_contemporary',
    badgeLabel: 'Dikkatle Okunmalı · Çağdaş Edebî/Harekî',
    shortTag: 'Çağdaş · Dikkat',
    school: 'Çağdaş Edebî / Harekî Tefsir (Seyyid Kutub)',
    summary:
      'Klasik medrese tefsiri değil edebî-harekî bir yorumdur; bazı kelâmî, tarihî ve toplumsal kavramlarda Ehl-i Sünnet âlimlerince tenkit edilen sert ifadeler içerir.',
    commonGround: [
      'Güçlü edebî tasvirleri ve Kur’an’ın iman/tevhid vurgusunu canlı bir üslupla işlemesiyle tanınır.'
    ],
    divergences: [
      'Usûl eksikliği: Klasik tefsir, hadis, fıkıh ve kelâm metodolojisi yerine şahsî edebî ve harekî yorumlar öne çıkar.',
      'Câhiliye ve tekfir riski: "Câhiliye toplumu" ve "hâkimiyet" kavramlarındaki sert ve mutlak ifadeler bazı çevrelerce Müslüman toplumları tekfire zemin yapıldığı için ulemâca uyarılmıştır.',
      'Bazı peygamber kıssaları, sahâbe değerlendirmeleri ve ilâhî sıfat ifadelerinde klasik Ehl-i Sünnet edep ve kelâm hassasiyetine uymayan satırlar bulunur.'
    ],
    readingAdvice:
      'İtikadî ve fıkhî hüküm kaynağı olarak değil, yalnızca edebî bir okuma olarak ve klasik Ehl-i Sünnet tefsirleriyle birlikte dikkatle okunmalıdır.'
  },

  'ar-tafsir-as-saadi': {
    sourceId: 'ar-tafsir-as-saadi',
    tier: 'caution_contemporary',
    badgeLabel: 'Dikkat · Çağdaş Selefî Çizgi',
    shortTag: 'Selefî · Not',
    school: 'Çağdaş Selefî / Hanbelî (Abdurrahman es-Sa’dî)',
    summary:
      'Sade ve özlü bir tefsirdir; ancak itikadî sıfat âyetleri ve kelâm usûlünde Eş’arî–Mâtürîdî çizgisinden ayrılan çağdaş Selefî yaklaşımı benimser.',
    commonGround: [
      'Âyetlerin genel manasını sade, akıcı ve kolay anlaşılır biçimde özetler.'
    ],
    divergences: [
      'İtikadî metodoloji: İstivâ, yed, vech, nüzûl gibi müteşâbih sıfatlarda Eş’arî–Mâtürîdî te’vil/tefvîz geleneğini reddeden çağdaş Selefî/zâhirî yaklaşımı esas alır.',
      'Tevessül, şefaat ve tasavvuf konularında klasik Ehl-i Sünnet (Eş’arî–Mâtürîdî) cumhurundan ayrılan değerlendirmeler içerir.'
    ],
    readingAdvice:
      'Eş’arî–Mâtürîdî itikadı açısından müteşâbih sıfat âyetlerinde Mâtürîdî, Râzî, Nesefî veya Elmalılı ile birlikte okunması uygundur.'
  },

  'ar-tafsir-muyassar': {
    sourceId: 'ar-tafsir-muyassar',
    tier: 'caution_contemporary',
    badgeLabel: 'Dikkat · Çağdaş Selefî Heyet',
    shortTag: 'Selefî · Not',
    school: 'Çağdaş Selefî Heyet (Suudi Arabistan Din İşleri Bakanlığı)',
    summary:
      'Kısa ve pratik bir özet tefsirdir; sıfat âyetleri ve itikadî tercihlerde çağdaş Selefî/Hanbelî yaklaşımı yansıtır.',
    commonGround: [
      'Âyetlerin temel anlamını çok kısa ve sade Arapça ile hızlıca verir.'
    ],
    divergences: [
      'Müteşâbih sıfat âyetlerinde Eş’arî ve Mâtürîdî kelâm metodundan ayrılan çağdaş Selefî/zâhirî yorumları tercih eder.'
    ],
    readingAdvice:
      'Hızlı Arapça özet için pratiktir; itikadî hassasiyet taşıyan âyetlerde klasik Eş’arî–Mâtürîdî tefsirlerle teyit edilmelidir.'
  },

  'tr-tefsir-besair': {
    sourceId: 'tr-tefsir-besair',
    tier: 'caution_contemporary',
    badgeLabel: 'Dikkat · Çağdaş Sohbet Tefsiri',
    shortTag: 'Çağdaş · Not',
    school: 'Çağdaş Vaaz / Sohbet Tefsiri (Ali Küçük)',
    summary:
      'Klasik medrese/akademik tefsir değil, güncel hayata dönük sohbet ve tebliğ üslubuyla kaleme alınmış çağdaş bir çalışmadır.',
    commonGround: [
      'Kur’an’ı günlük hayatla ilişkilendiren sıcak, anlaşılır ve teşvik edici bir vaaz dili vardır.'
    ],
    divergences: [
      'Klasik fıkıh mezheplerinin sistematik usûlü yerine yer yer mezhep üstü/harekî çağdaş vurgular içerir.',
      'Bazı nakillerde klasik hadis ve rivayet tahkîki bulunmayabilir.'
    ],
    readingAdvice:
      'Sohbet/tefekkür okuması olarak değerlendirilmeli; ilmî ve fıkhî delil için klasik Ehl-i Sünnet tefsirlerine başvurulmalıdır.'
  },

  'ar-tafsir-ibn-ashur': {
    sourceId: 'ar-tafsir-ibn-ashur',
    tier: 'caution_contemporary',
    badgeLabel: 'Çağdaş Ehl-i Sünnet · Makâsıdî Not',
    shortTag: 'Çağdaş · Makâsıdî',
    school: 'Çağdaş Mâlikî / Eş’arî · Makâsıdî (Muhammed et-Tâhir İbn Âşûr)',
    summary:
      'Tunus Zeytûne şeyhülislâmı İbn Âşûr’un dil, belâgat ve makâsıd bakımından 20. yüzyılın en güçlü ilmî tefsirlerinden biridir.',
    commonGround: [
      'Ana itikadî ve fıkhî çizgisi Ehl-i Sünnet (Mâlikî–Eş’arî) dairesindedir; Arap dili ve makâsıdü’ş-şerîa tahlilleri eşsizdir.'
    ],
    divergences: [
      'Modern dönem şartları içinde bazı makâsıdî ve aklî tercihlerde klasik cumhur yorumlarından ayrılan münferit görüşler barındırabilir.'
    ],
    readingAdvice:
      'İlmî derinliği yüksek bir eserdir; münferit çağdaş tercihlerde klasik tefsirlerle karşılaştırılarak okunması faydalıdır.'
  },

  // === 3. KLASİK EHL-İ SÜNNET OLUP KISA USÛL NOTU TAŞIYANLAR ===
  'tr-tefsir-durrul-mensur': {
    sourceId: 'tr-tefsir-durrul-mensur',
    ...DURRUL_MENSUR_NOTE
  },
  'al-durr-al-manthur': {
    sourceId: 'al-durr-al-manthur',
    ...DURRUL_MENSUR_NOTE
  },
  'tr-tefsir-ruhul-beyan': {
    sourceId: 'tr-tefsir-ruhul-beyan',
    tier: 'sunni_classic',
    badgeLabel: 'Klasik Ehl-i Sünnet · İşârî/Sûfî',
    shortTag: 'Ehl-i Sünnet · İşârî',
    school: 'Ehl-i Sünnet (Hanefî / Mâtürîdî · Tasavvufî)',
    summary:
      'İsmâil Hakkı Bursevî’nin Osmanlı dönemi meşhur işârî/tasavvufî Ehl-i Sünnet tefsirinin muhtasarıdır.',
    commonGround: [
      'İtikatta ve amelde tamamen Ehl-i Sünnet (Hanefî–Mâtürîdî) çizgisindedir; ahlâkî ve manevi derinliği çok zengindir.'
    ],
    divergences: [
      'İşârî/tasavvufî bir tefsir olduğu için zâhirî mananın yanında derunî işaretlere ve yer yer zayıf/kıssa türü rivayetlere yer verebilir.'
    ],
    readingAdvice:
      'Manevî tefekkür için çok kıymetlidir; fıkhî hüküm ve hadis sıhhatinde zâhirî klasik tefsirlerle birlikte okunması usûle uygundur.'
  }
}

export function getScholarlyGuidance(sourceId: string): ScholarlyGuidanceNote | null {
  return SCHOLARLY_GUIDANCE_BY_ID[sourceId] ?? null
}

/**
 * Returns true if the source belongs to classical mainstream Ehl-i Sünnet
 * (excludes non-Sunni sects and contemporary/Salafi cautionary works).
 */
export function isClassicalSunniSource(sourceId: string): boolean {
  const note = SCHOLARLY_GUIDANCE_BY_ID[sourceId]
  if (!note) return true
  return note.tier === 'sunni_classic'
}
