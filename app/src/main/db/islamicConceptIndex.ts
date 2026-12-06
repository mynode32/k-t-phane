// Faz 3 — Kavram / Semantik Hibrit Arama Motoru
// Günlük Türkçe sorular ("komşu hakkı", "borçluya mühlet", "kul hakkı" vb.) ile
// klasik Kur'an, tefsir, hadis, Hanefî fıkhı ve Mecelle terminolojisi arasında
// halüsinasyonsuz, deterministik kavram köprüsü kurar.

export interface ConceptAyahAnchor {
  surah: number
  ayah: number
}

export interface IslamicConcept {
  id: string
  title: string
  triggers: string[]
  searchTerms: string[]
  anchorAyahs: ConceptAyahAnchor[]
  fiqhTopicHint?: 'taharet' | 'namaz' | 'zekat' | 'oruc' | 'hac'
}

export interface SemanticExpansion {
  matchedConcepts: IslamicConcept[]
  expandedTerms: string[]
  anchorAyahs: ConceptAyahAnchor[]
  fiqhTopicHint: IslamicConcept['fiqhTopicHint']
}

export function foldConceptText(text: string): string {
  return text
    .toLocaleLowerCase('tr')
    .replace(/[âÂ]/g, 'a')
    .replace(/[îÎ]/g, 'i')
    .replace(/[ûÛ]/g, 'u')
    .replace(/['’ʼ`´-]/g, ' ')
    .replace(/ü/g, 'u')
    .replace(/ö/g, 'o')
    .replace(/ı/g, 'i')
    .replace(/ş/g, 's')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/\s+/g, ' ')
    .trim()
}

export const ISLAMIC_CONCEPTS: IslamicConcept[] = [
  {
    id: 'komsu-hakki',
    title: 'Komşu Hakkı (Hukûku’l-Câr)',
    triggers: ['komsu', 'komsuluk', 'komsu hakki', 'komsular', 'car'],
    searchTerms: ['komşu', 'komşuluk', 'eziyet', 'iyilik'],
    anchorAyahs: [
      { surah: 4, ayah: 36 }
    ]
  },
  {
    id: 'borc-muhlet',
    title: 'Borç, Karz ve Borçluya Mühlet',
    triggers: ['borc', 'borclu', 'borcluya', 'muhlet', 'alacakli', 'karz', 'deyn', 'odunc'],
    searchTerms: ['borç', 'borçlu', 'mühlet', 'karz', 'alacak'],
    anchorAyahs: [
      { surah: 2, ayah: 280 },
      { surah: 2, ayah: 282 }
    ]
  },
  {
    id: 'faiz-riba',
    title: 'Faiz ve Ribâ Yasağı',
    triggers: ['faiz', 'riba', 'tefecilik', 'vade farki'],
    searchTerms: ['faiz', 'ribâ', 'alışveriş', 'haram'],
    anchorAyahs: [
      { surah: 2, ayah: 275 },
      { surah: 2, ayah: 278 },
      { surah: 3, ayah: 130 }
    ]
  },
  {
    id: 'anne-baba-hakki',
    title: 'Anne-Baba Hakkı (Birru’l-Vâlideyn)',
    triggers: ['anne baba', 'ana baba', 'ebeveyn', 'anne hakki', 'baba hakki', 'valideyn', 'of bile'],
    searchTerms: ['anne', 'baba', 'ana-baba', 'itaat', 'iyilik'],
    anchorAyahs: [
      { surah: 17, ayah: 23 },
      { surah: 17, ayah: 24 },
      { surah: 31, ayah: 14 }
    ]
  },
  {
    id: 'sabir-tevekkul',
    title: 'Sabır, Metânet ve Tevekkül',
    triggers: ['sabir', 'sabretmek', 'tevekkul', 'musibet', 'imtihan', 'bela'],
    searchTerms: ['sabır', 'tevekkül', 'musibet', 'imtihan'],
    anchorAyahs: [
      { surah: 2, ayah: 153 },
      { surah: 2, ayah: 155 },
      { surah: 65, ayah: 3 }
    ]
  },
  {
    id: 'giybet-iftira',
    title: 'Gıybet, Sû-i Zan ve İftira',
    triggers: ['giybet', 'dedikodu', 'iftira', 'suizan', 'su i zan', 'tecessus', 'nemime', 'koguculuk'],
    searchTerms: ['gıybet', 'zan', 'iftira', 'kardeş'],
    anchorAyahs: [
      { surah: 49, ayah: 12 },
      { surah: 24, ayah: 19 }
    ]
  },
  {
    id: 'emanet-adalet',
    title: 'Emanet, Adalet ve Ehliyet',
    triggers: ['emanet', 'adalet', 'liyakat', 'ehliyet', 'zulm', 'zulum', 'haksizlik'],
    searchTerms: ['emanet', 'adalet', 'zulüm', 'hüküm'],
    anchorAyahs: [
      { surah: 4, ayah: 58 },
      { surah: 16, ayah: 90 },
      { surah: 5, ayah: 8 }
    ]
  },
  {
    id: 'kul-hakki',
    title: 'Kul Hakkı ve Helâlleşme',
    triggers: ['kul hakki', 'helallesme', 'helallik', 'gasp', 'haksiz kazanc'],
    searchTerms: ['hak', 'zulüm', 'helâl', 'mal'],
    anchorAyahs: [
      { surah: 2, ayah: 188 },
      { surah: 4, ayah: 29 }
    ]
  },
  {
    id: 'zekat-sadaka',
    title: 'Zekât, Sadaka ve İnfak',
    triggers: ['zekat', 'sadaka', 'infak', 'fitre', 'sadaka i cariye', 'nisap', 'nisab'],
    searchTerms: ['zekât', 'sadaka', 'infak', 'fakir'],
    anchorAyahs: [
      { surah: 9, ayah: 60 },
      { surah: 2, ayah: 261 },
      { surah: 2, ayah: 267 }
    ],
    fiqhTopicHint: 'zekat'
  },
  {
    id: 'namaz-husu',
    title: 'Namaz, Huşû ve Vakitler',
    triggers: ['namaz', 'husu', 'cemaat', 'secde', 'ruku', 'kaza namazi', 'vitir', 'teheccud'],
    searchTerms: ['namaz', 'huşû', 'secde', 'cemaat'],
    anchorAyahs: [
      { surah: 23, ayah: 1 },
      { surah: 23, ayah: 2 },
      { surah: 29, ayah: 45 },
      { surah: 4, ayah: 103 }
    ],
    fiqhTopicHint: 'namaz'
  },
  {
    id: 'oruc-ramazan',
    title: 'Oruç, Ramazan ve Kadir Gecesi',
    triggers: ['oruc', 'ramazan', 'sahur', 'iftar', 'fidye', 'keffaret', 'kefaret', 'itikaf'],
    searchTerms: ['oruç', 'ramazan', 'fidye', 'iftar'],
    anchorAyahs: [
      { surah: 2, ayah: 183 },
      { surah: 2, ayah: 184 },
      { surah: 2, ayah: 185 }
    ],
    fiqhTopicHint: 'oruc'
  },
  {
    id: 'abdest-taharet',
    title: 'Abdest, Gusül, Teyemmüm ve Tahâret',
    triggers: ['abdest', 'gusul', 'teyemmum', 'taharet', 'necaset', 'mesh', 'mest'],
    searchTerms: ['abdest', 'gusül', 'teyemmüm', 'temizlik'],
    anchorAyahs: [
      { surah: 5, ayah: 6 },
      { surah: 2, ayah: 222 }
    ],
    fiqhTopicHint: 'taharet'
  },
  {
    id: 'hac-umre',
    title: 'Hac, Umre ve İhram',
    triggers: ['hac', 'umre', 'ihram', 'tavaf', 'arafat', 'kabe', 'sa y'],
    searchTerms: ['hac', 'umre', 'Kâbe', 'ihram'],
    anchorAyahs: [
      { surah: 3, ayah: 97 },
      { surah: 2, ayah: 196 }
    ],
    fiqhTopicHint: 'hac'
  },
  {
    id: 'ticaret-alisveris',
    title: 'Ticaret, Alışveriş ve Akidler (Bey’)',
    triggers: ['ticaret', 'alisveris', 'akit', 'akid', 'sozlesme', 'pazarlik', 'olcu tarti', 'eksik olcmek'],
    searchTerms: ['alışveriş', 'ticaret', 'ölçü', 'tartı', 'bey'],
    anchorAyahs: [
      { surah: 4, ayah: 29 },
      { surah: 83, ayah: 1 },
      { surah: 83, ayah: 3 }
    ]
  },
  {
    id: 'evlilik-aile',
    title: 'Nikâh, Evlilik ve Aile Hukuku',
    triggers: ['evlilik', 'nikah', 'mehir', 'mehr', 'nafaka', 'esler', 'aile hukuku', 'karı koca', 'kari koca'],
    searchTerms: ['nikâh', 'evlilik', 'mehir', 'nafaka', 'eş'],
    anchorAyahs: [
      { surah: 30, ayah: 21 },
      { surah: 4, ayah: 4 },
      { surah: 4, ayah: 19 }
    ]
  },
  {
    id: 'talak-bosanma',
    title: 'Talâk, Boşanma ve İddet',
    triggers: ['talak', 'bosanma', 'iddet', 'hul', 'muhalaa'],
    searchTerms: ['boşanma', 'talâk', 'iddet'],
    anchorAyahs: [
      { surah: 2, ayah: 229 },
      { surah: 65, ayah: 1 }
    ]
  },
  {
    id: 'miras-feraiz',
    title: 'Miras, Ferâiz ve Vasiyet',
    triggers: ['miras', 'feraiz', 'tereke', 'vasiyet', 'varis'],
    searchTerms: ['miras', 'vasiyet', 'tereke', 'pay'],
    anchorAyahs: [
      { surah: 4, ayah: 11 },
      { surah: 4, ayah: 12 }
    ]
  },
  {
    id: 'tovbe-istigfar',
    title: 'Tövbe, İstiğfar ve Mağfiret',
    triggers: ['tovbe', 'tevbe', 'istigfar', 'gunah', 'bagislanma', 'magfiret', 'umitsizlik'],
    searchTerms: ['tövbe', 'istiğfar', 'bağışlama', 'mağfiret'],
    anchorAyahs: [
      { surah: 39, ayah: 53 },
      { surah: 66, ayah: 8 },
      { surah: 4, ayah: 110 }
    ]
  },
  {
    id: 'ilim-hikmet',
    title: 'İlim Talebi, Alimler ve Hikmet',
    triggers: ['ilim', 'alimler', 'hikmet', 'tefekkur', 'ogrenmek', 'bilgi'],
    searchTerms: ['ilim', 'hikmet', 'âlim', 'öğren'],
    anchorAyahs: [
      { surah: 20, ayah: 114 },
      { surah: 39, ayah: 9 },
      { surah: 58, ayah: 11 }
    ]
  },
  {
    id: 'yetim-yoksul',
    title: 'Yetim, Yoksul ve İhtiyaç Sahipleri',
    triggers: ['yetim', 'oksuz', 'yoksul', 'miskin', 'fakir'],
    searchTerms: ['yetim', 'yoksul', 'miskin', 'mal'],
    anchorAyahs: [
      { surah: 4, ayah: 10 },
      { surah: 93, ayah: 9 },
      { surah: 107, ayah: 2 }
    ]
  },
  {
    id: 'ofke-affetmek',
    title: 'Öfkeyi Yutmak, Hilim ve Affetmek',
    triggers: ['ofke', 'kizginlik', 'affetmek', 'bagislamak', 'hilim', 'hosgoru'],
    searchTerms: ['öfke', 'affet', 'bağışla', 'yumuşak'],
    anchorAyahs: [
      { surah: 3, ayah: 134 },
      { surah: 42, ayah: 40 },
      { surah: 41, ayah: 34 }
    ]
  },
  {
    id: 'sila-i-rahim',
    title: 'Sıla-i Rahim ve Akraba Hukuku',
    triggers: ['sila i rahim', 'silai rahim', 'akraba', 'akrabalik', 'hism'],
    searchTerms: ['akraba', 'sıla', 'rahim', 'yakın'],
    anchorAyahs: [
      { surah: 4, ayah: 1 },
      { surah: 16, ayah: 90 },
      { surah: 47, ayah: 22 }
    ]
  },
  {
    id: 'dua-zikir',
    title: 'Dua, Zikir ve Kalp Huzuru',
    triggers: ['dua', 'zikir', 'tesbih', 'kalp huzuru', 'ic huzur', 'ic sikintisi', 'vesvese'],
    searchTerms: ['dua', 'zikir', 'kalp', 'huzur'],
    anchorAyahs: [
      { surah: 2, ayah: 186 },
      { surah: 13, ayah: 28 },
      { surah: 40, ayah: 60 }
    ]
  },
  {
    id: 'dogruluk-yalan',
    title: 'Doğruluk (Sıdk), Yalan ve Şahitlik',
    triggers: ['dogruluk', 'sidk', 'yalan', 'sahitlik', 'yalanci sahit', 'sozunde durmak', 'ahde vefa'],
    searchTerms: ['doğru', 'yalan', 'şahit', 'söz', 'ahid'],
    anchorAyahs: [
      { surah: 9, ayah: 119 },
      { surah: 33, ayah: 70 },
      { surah: 17, ayah: 34 }
    ]
  },
  {
    id: 'sukur-israf',
    title: 'Şükür, Nimet ve İsraftan Sakınmak',
    triggers: ['sukur', 'sukretmek', 'nimet', 'israf', 'savurganlik', 'kanaat', 'iktisat'],
    searchTerms: ['şükür', 'nimet', 'israf', 'kanaat'],
    anchorAyahs: [
      { surah: 14, ayah: 7 },
      { surah: 7, ayah: 31 },
      { surah: 17, ayah: 27 }
    ]
  },
  {
    id: 'helal-rizik',
    title: 'Helâl Rızık, Haram ve Şüphelilerden Sakınma',
    triggers: ['helal rizik', 'helal lokma', 'haram kazanc', 'rizik', 'bereket', 'supheli'],
    searchTerms: ['helâl', 'haram', 'rızık', 'temiz', 'kazanç'],
    anchorAyahs: [
      { surah: 2, ayah: 168 },
      { surah: 2, ayah: 172 },
      { surah: 5, ayah: 88 }
    ]
  },
  {
    id: 'yemin-adak',
    title: 'Yemin, Keffâret ve Adak (Nezir)',
    triggers: ['yemin', 'adak', 'nezir', 'yemin kefareti', 'yemin keffareti'],
    searchTerms: ['yemin', 'adak', 'kefaret', 'nezir'],
    anchorAyahs: [
      { surah: 5, ayah: 89 },
      { surah: 76, ayah: 7 }
    ]
  },
  {
    id: 'kurban',
    title: 'Kurban İbadeti ve Takvâ',
    triggers: ['kurban', 'udhiye', 'kurban bayrami'],
    searchTerms: ['kurban', 'takvâ', 'kes'],
    anchorAyahs: [
      { surah: 22, ayah: 37 },
      { surah: 108, ayah: 2 }
    ]
  },
  {
    id: 'selam-kardeslik',
    title: 'Selâm, Kardeşlik ve Birlik',
    triggers: ['selam', 'selamlasma', 'kardeslik', 'uhuvvet', 'baris', 'arayi duzeltmek'],
    searchTerms: ['selâm', 'kardeş', 'barış'],
    anchorAyahs: [
      { surah: 49, ayah: 10 },
      { surah: 4, ayah: 86 }
    ]
  },
  {
    id: 'tevazu-kibir',
    title: 'Tevazu, Kibir ve Gösteriş (Riyâ)',
    triggers: ['tevazu', 'kibir', 'buyuklenmek', 'riya', 'gosteris', 'ihlas'],
    searchTerms: ['kibir', 'tevazu', 'riyâ', 'ihlâs'],
    anchorAyahs: [
      { surah: 31, ayah: 18 },
      { surah: 25, ayah: 63 },
      { surah: 17, ayah: 37 }
    ]
  }
]

function matchesTrigger(foldedQuery: string, queryWords: string[], trigger: string): boolean {
  const ft = foldConceptText(trigger)
  if (!ft) return false
  if (ft.includes(' ')) {
    return foldedQuery.includes(ft)
  }
  return queryWords.some((w) => w === ft || (ft.length >= 4 && w.startsWith(ft) && w.length - ft.length <= 5))
}

export function expandSemanticQuery(query: string): SemanticExpansion {
  const folded = foldConceptText(query)
  if (!folded || folded.length < 3) {
    return { matchedConcepts: [], expandedTerms: [], anchorAyahs: [], fiqhTopicHint: undefined }
  }

  const queryWords = folded.split(/[^a-z0-9]+/).filter((w) => w.length >= 2)
  const scored: { concept: IslamicConcept; score: number }[] = []

  for (const concept of ISLAMIC_CONCEPTS) {
    let score = 0
    for (const trig of concept.triggers) {
      if (matchesTrigger(folded, queryWords, trig)) {
        score += trig.includes(' ') ? 3 : 2
      }
    }
    if (score > 0) {
      scored.push({ concept, score })
    }
  }

  scored.sort((a, b) => b.score - a.score)
  const matchedConcepts = scored.slice(0, 3).map((s) => s.concept)

  const termSet = new Set<string>()
  const ayahSeen = new Set<string>()
  const anchorAyahs: ConceptAyahAnchor[] = []
  let fiqhTopicHint: IslamicConcept['fiqhTopicHint']

  for (const c of matchedConcepts) {
    if (!fiqhTopicHint && c.fiqhTopicHint) fiqhTopicHint = c.fiqhTopicHint
    for (const t of c.searchTerms) termSet.add(t)
    for (const a of c.anchorAyahs) {
      const k = `${a.surah}:${a.ayah}`
      if (!ayahSeen.has(k)) {
        ayahSeen.add(k)
        anchorAyahs.push(a)
      }
    }
  }

  return {
    matchedConcepts,
    expandedTerms: Array.from(termSet).slice(0, 6),
    anchorAyahs: anchorAyahs.slice(0, 6),
    fiqhTopicHint
  }
}
