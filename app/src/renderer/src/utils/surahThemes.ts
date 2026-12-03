export interface SurahThemeBlock {
  from: number
  to: number
  title: string
  summary: string
}

const CURATED_SURAH_THEMES: Record<number, SurahThemeBlock[]> = {
  1: [
    { from: 1, to: 4, title: 'Hamd, Rahmet ve Din Gününün Mâliki', summary: 'Allah’ın rubûbiyet ve rahmet sıfatlarıyla övülmesi.' },
    { from: 5, to: 5, title: 'Kulluk ve İstiane Ahdi', summary: 'Yalnızca Allah’a ibadet ve yalnızca O’ndan yardım dileme.' },
    { from: 6, to: 7, title: 'Sırât-ı Müstakîm Duası', summary: 'Nimet verilenlerin yoluna hidâyet talebi.' }
  ],
  2: [
    { from: 1, to: 39, title: 'Kur’an’ın Hidâyeti, Üç İnsan Tipi ve Hz. Âdem', summary: 'Müttakîler, kâfirler, münafıklar ve insanın yeryüzünde halifeliği.' },
    { from: 40, to: 141, title: 'İsrâiloğulları Tarihi ve Hz. İbrâhim’in Ümmeti', summary: 'Nimetler, imtihanlar, kıbleye hazırlık ve İbrâhimî miras.' },
    { from: 142, to: 207, title: 'Kıble Değişimi ve Temel İbadet Ahkâmı', summary: 'Orta ümmet, kısas, oruç, hac ve infak ilkeleri.' },
    { from: 208, to: 254, title: 'Aile Hukuku, Toplumsal Düzen ve Sebat', summary: 'Nikâh, talâk, iddet, Tâlût-Câlût kıssası.' },
    { from: 255, to: 286, title: 'Âyetü’l-Kürsî, İnfak-Ribâ ve Âmenerrasûlü', summary: 'Tevhidin zirvesi, faizin haramlığı, borç hukuku ve büyük dua.' }
  ],
  3: [
    { from: 1, to: 63, title: 'Muhkem-Müteşâbih, Hz. Meryem ve Hz. Îsâ', summary: 'Ehl-i Kitap ile tevhid diyaloğu ve peygamberlik silsilesi.' },
    { from: 64, to: 120, title: 'Ortak Kelime Çağrısı ve Ümmetin Birliği', summary: 'Allah’ın ipine sımsıkı sarılma ve iyiliği emretme.' },
    { from: 121, to: 180, title: 'Uhud İmtihanı ve Sabır Dersleri', summary: 'Yenilgiden çıkarılan ilâhî hikmetler ve şehitlik.' },
    { from: 181, to: 200, title: 'Tefekkür Sahipleri (Ülü’l-Elbâb) ve Kapanış', summary: 'Göklerin ve yerin yaratılışı üzerine tefekkür ve sabır tavsiyesi.' }
  ],
  17: [
    { from: 1, to: 22, title: 'İsrâ Mucizesi ve İki Fesat Yasası', summary: 'Mescid-i Harâm’dan Mescid-i Aksâ’ya gece yürüyüşü.' },
    { from: 23, to: 39, title: 'İslâm Ahlâkının 12 Temel İlkesi', summary: 'Tevhid, anne-babaya iyilik, israf yasağı, can ve mal emniyeti.' },
    { from: 40, to: 85, title: 'Kâinatın Tesbihi, Namaz Vakitleri ve Kur’an Şifası', summary: 'Beş vakit namaz, teheccüd ve ruh hakkındaki soru.' },
    { from: 86, to: 111, title: 'Kur’an’ın İ’câzı ve Esmâü’l-Hüsnâ', summary: 'İns ve cinnin benzerini getirememesi ve hamd ile kapanış.' }
  ],
  24: [
    { from: 1, to: 26, title: 'İffet Hukuku ve İfk Hâdisesi', summary: 'İftira cezası, hüsn-i zan ve aile şerefinin korunması.' },
    { from: 27, to: 34, title: 'Mahremiyet, İzin İsteme ve Hicâb', summary: 'Evlere giriş âdâbı, gözleri sakınma ve iffetli evlilik.' },
    { from: 35, to: 46, title: 'Nûr Âyeti ve Kâinat Delilleri', summary: 'Allah göklerin ve yerin nûrudur; mescitlerin ihyâsı.' },
    { from: 47, to: 64, title: 'İtaat, İstihlâf Vâdi ve Toplumsal Edep', summary: 'Mü’minlere yeryüzünde iktidar müjdesi ve Peygamber’e hürmet.' }
  ],
  31: [
    { from: 1, to: 11, title: 'Hikmetli Kitap ve Yaratılış Delilleri', summary: 'Muhsinlerin vasıfları ve göklerin direksiz yükseltilişi.' },
    { from: 12, to: 19, title: 'Hz. Lokmân’ın Oğluna Altın Öğütleri', summary: 'Şirkten sakınma, anne-baba hakkı, namaz, tevazu ve yumuşak ses.' },
    { from: 20, to: 34, title: 'Nimetler, Denizlerin Mürekkebi ve Beş Gayb', summary: 'Kıyamet bilgisinin yalnız Allah katında oluşu.' }
  ],
  48: [
    { from: 1, to: 10, title: 'Feth-i Mübîn ve Rıdvân Bey’ati', summary: 'Hudeybiye’nin apaçık fetih oluşu ve sekînetin inmesi.' },
    { from: 11, to: 17, title: 'Geride Kalanların Özürleri ve Samimiyet', summary: 'Bedevîlerin bahaneleri ve gerçek itaatin ölçüsü.' },
    { from: 18, to: 29, title: 'Ağaç Altındaki Bey’at ve Sahâbenin Vasıfları', summary: 'Mescid-i Harâm rüyasının tasdiki ve sahâbenin Tevrat-İncil’deki misali.' }
  ],
  50: [
    { from: 1, to: 15, title: 'Diriliş İnkarına Kâinattan Cevap', summary: 'Göklerin kusursuzluğu, yağmur ve ölü toprağın canlanışı.' },
    { from: 16, to: 35, title: 'Şah Damarından Yakın Rab ve Kirâmen Kâtibîn', summary: 'İki melek, ölüm sarhoşluğu, hesap ve cennet ehlinin kalb-i münîbi.' },
    { from: 36, to: 45, title: 'Tesbih Vakitleri ve Kur’an ile Öğüt', summary: 'Güneşin doğuşundan ve batışından önce hamd ve tesbih.' }
  ],
  57: [
    { from: 1, to: 11, title: 'Esmâü’l-Hüsnâ ve İnfaka Çağrı', summary: 'Evvel, Âhir, Zâhir, Bâtın; Allah yolunda güzel borç (karz-ı hasen).' },
    { from: 12, to: 19, title: 'Mü’minlerin Nûru ve Kalplerin Huşûu', summary: 'Sıratta nûr, münafıklarla ayrım ve kalplerin yumuşama vakti.' },
    { from: 20, to: 29, title: 'Dünya Hayatının Hakikati ve Demir Nimeti', summary: 'Kader bilinci, adalet terazisi ve ilâhî lütuf.' }
  ],
  75: [
    { from: 1, to: 15, title: 'Kıyamet ve Levvâme Nefse Yemin', summary: 'Parmak uçlarına kadar yeniden düzenlenme mucizesi.' },
    { from: 16, to: 25, title: 'Vahyin Korunması ve Rabbe Bakan Yüzler', summary: 'Kur’an’ın toplanması ve kıyamette parlayan mü’min yüzleri.' },
    { from: 26, to: 40, title: 'Can Boğaza Geldiğinde ve Yaratılış Delili', summary: 'İnsanın başıboş bırakılmadığı gerçeği.' }
  ],
  93: [
    { from: 1, to: 5, title: 'Kuşluk Vaktine Yemin ve İlâhî Teselli', summary: 'Rabbin seni terk etmedi ve darılmadı; âhiret daha hayırlıdır.' },
    { from: 6, to: 11, title: 'Üç Büyük Nimet ve Üç Ahlâkî Görev', summary: 'Yetimi koru, isteyeni azarlama ve Rabbinin nimetini anlat.' }
  ],
  94: [
    { from: 1, to: 8, title: 'İnşirâh, Her Zorlukla İki Kolaylık ve Yöneliş', summary: 'Göğsün genişletilmesi, yükün hafifletilmesi ve yalnız Rabbe yönelme.' }
  ],
  113: [
    { from: 1, to: 5, title: 'Sabahın Rabbine Sığınma (Felak)', summary: 'Gece karanlığı, düğümlere üfleyenler ve hasetçinin şerrinden istiaze.' }
  ],
  114: [
    { from: 1, to: 6, title: 'İnsanların Rabbine Sığınma (Nâs)', summary: 'Sinsi vesvesecinin (hannâs) şerrinden Allah’a sığınma.' }
  ],
  12: [
    { from: 1, to: 20, title: 'Rüya, Kardeşlerin Hasedi ve Kuyu', summary: 'Hz. Yûsuf’un çocukluğu ve Mısır’a uzanan imtihanın başlangıcı.' },
    { from: 21, to: 57, title: 'İffet İmtihanı, Zindan ve Mısır’da Yetki', summary: 'Sabır, tevhid daveti, rüya tabiri ve hazine eminliği.' },
    { from: 58, to: 101, title: 'Kardeşlerle Buluşma ve Büyük Kavuşma', summary: 'Affetme ahlâkı, Hz. Ya’kûb’un gözlerinin açılması ve rüyanın tahakkuku.' },
    { from: 102, to: 111, title: 'Kıssadan Alınacak İbretler', summary: 'Akıl sahipleri için tevhid ve ilâhî hikmet dersleri.' }
  ],
  18: [
    { from: 1, to: 26, title: 'Ashâb-ı Kehf Kıssası (İman İmtihanı)', summary: 'İnançları uğruna mağaraya sığınan gençlerin mucizevî korunması.' },
    { from: 27, to: 49, title: 'İki Bahçe Sahibi (Mal İmtihanı)', summary: 'Şükür ile kibrin karşılaştırılması ve dünya hayatının fâniliği.' },
    { from: 60, to: 82, title: 'Hz. Mûsâ ve Hızır Kıssası (İlim İmtihanı)', summary: 'Zâhirî bilgi ile ledünnî hikmet arasındaki fark.' },
    { from: 83, to: 110, title: 'Zülkarneyn Kıssası (İktidar İmtihanı) ve Sonuç', summary: 'Adaletli güç kullanımı, Ye’cûc-Me’cûc seddi ve ihlâs çağrısı.' }
  ],
  36: [
    { from: 1, to: 12, title: 'Kur’an’a Yemin ve Risâletin İspatı', summary: 'Hz. Peygamber’in hak elçi oluşu ve amel defterlerinin yazılması.' },
    { from: 13, to: 32, title: 'Ashâb-ı Karye ve Habîb-i Neccâr', summary: 'Üç elçiyi yalanlayan şehir halkı ve şehrin öte ucundan koşan mü’min.' },
    { from: 33, to: 50, title: 'Kevnî Âyetler ve Kudret Delilleri', summary: 'Ölü toprağın dirilişi, gece-gündüz, güneş-ay yörüngeleri.' },
    { from: 51, to: 68, title: 'Sûra Üfürülüş, Cennet ve Hesap', summary: 'Cennet ehlinin selâmı, mücrimlerin ayrılması ve uzuvların şahitliği.' },
    { from: 69, to: 83, title: 'Vahyin Şiir Olmadığı ve Kün Fe Yekûn', summary: 'Çürümüş kemikleri ilk yaratanın yeniden diriltmeye kadir oluşu.' }
  ],
  49: [
    { from: 1, to: 5, title: 'Hz. Peygamber’e Edep ve Hürmet', summary: 'Allah ve Resûlü’nün önüne geçmemek, sesleri alçaltmak.' },
    { from: 6, to: 10, title: 'Haber Tahkîki ve Mü’minlerin Kardeşliği', summary: 'Fâsığın haberini araştırma, mü’minler arasını ıslah etme.' },
    { from: 11, to: 13, title: 'Toplumsal Ahlâk ve Takvâ Üstünlüğü', summary: 'Alay, lakap, sû-i zan, tecessüs ve gıybetin yasaklanması.' },
    { from: 14, to: 18, title: 'İslâm ile İman Farkı', summary: 'Kalbe yerleşen hakiki imanın ölçüsü.' }
  ],
  55: [
    { from: 1, to: 13, title: 'Rahmân’ın Kur’an’ı Öğretmesi ve Mîzan', summary: 'Kâinattaki ölçü ve denge nimetleri.' },
    { from: 14, to: 30, title: 'İnsan, Cin ve Denizlerin Yaratılışı', summary: 'İki denizin birbirine karışmaması ve her şeyin fâniliği.' },
    { from: 31, to: 45, title: 'Hesap ve Mücrimlerin Hâli', summary: 'Göklerin ve yerin sınırlarını aşma meydan okuması.' },
    { from: 46, to: 78, title: 'Rabbinin Makamından Korkanlara İki + İki Cennet', summary: 'Cennet bahçeleri, pınarlar, meyveler ve cemâl nimetleri.' }
  ],
  56: [
    { from: 1, to: 14, title: 'Vâkıa’nın Kopuşu ve Üç Zümre', summary: 'Kıyamet sarsıntısı ve insanların Sâbikûn, Ashâb-ı Yemîn ve Ashâb-ı Şimâl olarak ayrılması.' },
    { from: 15, to: 40, title: 'Öncüler (Mukarrebûn) ve Sağ Ehlinin Nimetleri', summary: 'Cennetteki selâm, ebedî huzur ve ikram tasvirleri.' },
    { from: 41, to: 56, title: 'Sol Ehlinin (Ashâb-ı Şimâl) Akıbeti', summary: 'Dünyadaki nimet şımarıklığı ve inkârın sonucu.' },
    { from: 57, to: 74, title: 'Dört Aklî Delil (İnsan, Ekin, Su, Ateş)', summary: 'Yaratılış ve rızık zincirinden yeniden dirilişin ispatı.' },
    { from: 75, to: 96, title: 'Kur’an’a Büyük Yemin ve Ölüm Anı', summary: 'Can boğaza geldiğinde ilâhî hakikatin tecellisi ve üç zümrenin özeti.' }
  ],
  67: [
    { from: 1, to: 5, title: 'Mülkün Sahibi ve Yedi Gök Uyumu', summary: 'Hayat ve ölümün amel imtihanı için yaratılışı, gökte kusursuzluk.' },
    { from: 6, to: 14, title: 'İnkârcıların Pişmanlığı ve Gizliyi Bilen Rab', summary: 'Akıl ve işitmeyi kullanmayanların itirafı.' },
    { from: 15, to: 24, title: 'Yeryüzünün İnsana Boyun Eğdirilmesi', summary: 'Rızık arayışı, kuşların uçuşu ve şükür azlığı.' },
    { from: 25, to: 30, title: 'Vâdin Yakınlığı ve Suyun Çekilmesi', summary: 'Sular çekilse onu kim getirebilir? Tevekkül çağrısı.' }
  ],
  78: [
    { from: 1, to: 16, title: 'Büyük Haber ve Kâinat Delilleri', summary: 'Yeryüzü, dağlar, uyku, gece-gündüz ve yağmur nimetleri.' },
    { from: 17, to: 30, title: 'Fasıl Günü ve Azgınların Karşılığı', summary: 'Sûra üfürülüş, dağların serap oluşu ve cehennem.' },
    { from: 31, to: 40, title: 'Müttakîlerin Kurtuluşu ve Rahmân’ın Huzuru', summary: 'Cennet mükâfatı ve toprak olmayı temenni eden kâfir.' }
  ],
  103: [
    { from: 1, to: 3, title: 'Zamana Yemin ve Kurtuluşun Dört Şartı', summary: 'İman, salih amel, hakkı tavsiye ve sabrı tavsiye.' }
  ],
  112: [
    { from: 1, to: 4, title: 'Hâlis Tevhid (Ehad · Samed · Lem Yelid)', summary: 'Allah’ın birliği, her şeyin O’na muhtaç oluşu ve benzersizliği.' }
  ]
}

export function getSurahThemeMap(surahNumber: number, totalAyahs: number): SurahThemeBlock[] {
  if (CURATED_SURAH_THEMES[surahNumber]) {
    return CURATED_SURAH_THEMES[surahNumber]
  }
  if (totalAyahs <= 10) {
    return [
      {
        from: 1,
        to: Math.max(1, totalAyahs),
        title: 'Bütünleşik Sûre Akışı',
        summary: `Sûre ${totalAyahs} âyetten oluşan tek bir tematik bütünlük içinde okunur.`
      }
    ]
  }
  const blockCount = totalAyahs <= 30 ? 3 : totalAyahs <= 80 ? 4 : 5
  const step = Math.ceil(totalAyahs / blockCount)
  const labels = [
    'Giriş ve Temel Çağrı',
    'Deliller ve Kıssa / Örnekler',
    'Uyarı, Müjde ve Ahkâm',
    'Derinleştirme ve Teselli',
    'Kapanış ve Hülâsa'
  ]
  const blocks: SurahThemeBlock[] = []
  for (let i = 0; i < blockCount; i++) {
    const from = i * step + 1
    if (from > totalAyahs) break
    const to = Math.min(totalAyahs, (i + 1) * step)
    blocks.push({
      from,
      to,
      title: `${i + 1}. Bölüm · ${labels[i] ?? 'Münâsebât'}`,
      summary: `${from}–${to}. âyetler arası yapısal çalışma dilimi.`
    })
  }
  return blocks
}

const MASTERY_STORAGE_PREFIX = 'kutuphanem_surah_mastery_v1_'

export type AyahMasteryStatus = 'done' | 'review'

export function loadSurahMastery(surahNumber: number): Record<number, AyahMasteryStatus> {
  try {
    const raw = localStorage.getItem(`${MASTERY_STORAGE_PREFIX}${surahNumber}`)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Record<number, AyahMasteryStatus>) : {}
  } catch {
    return {}
  }
}

export function saveSurahMastery(surahNumber: number, map: Record<number, AyahMasteryStatus>): void {
  try {
    localStorage.setItem(`${MASTERY_STORAGE_PREFIX}${surahNumber}`, JSON.stringify(map))
  } catch {
    // ignore
  }
}
