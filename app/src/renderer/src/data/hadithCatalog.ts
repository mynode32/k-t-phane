import type { HadithSection } from '../../../main/db/queries'

export type HadithGroupId =
  | 'iman'
  | 'ilim'
  | 'namaz'
  | 'ibadet'
  | 'aile'
  | 'muamelat'
  | 'ahlak'
  | 'kuran'
  | 'siyer'
  | 'ahkam'

export interface HadithSectionGroupMeta {
  id: HadithGroupId
  title: string
  subtitle: string
}

export const HADITH_SECTION_GROUPS: HadithSectionGroupMeta[] = [
  { id: 'iman', title: 'İman, Tevhid & Kader', subtitle: 'Akîde, iman esasları, tevhid ve kader' },
  { id: 'ilim', title: 'Vahiy, İlim & Sünnet', subtitle: 'Vahyin başlangıcı, ilim talebi ve sünnete sarılma' },
  { id: 'namaz', title: 'Tahâret, Namaz & Cenâiz', subtitle: 'Abdest, namaz vakitleri, cuma, korku, vitir, teheccüd ve cenaze' },
  { id: 'ibadet', title: 'Zekât, Oruç & Hac', subtitle: 'Zekât, sadaka, oruç, terâvih, i‘tikâf, hac ve umre' },
  { id: 'ahlak', title: 'Ahlâk, Edeb, Zühd & Dualar', subtitle: 'Güzel ahlak, selâm, dua, zikir, tevbe, rikâk ve rüya' },
  { id: 'aile', title: 'Aile, Nikâh & Günlük Hayat', subtitle: 'Evlilik, talâk, yiyecek-içecek, kurban, giyim ve tıbb-ı nebevî' },
  { id: 'muamelat', title: 'Ticaret, Miras & Muâmelât', subtitle: 'Alışveriş, borçlar, vekâlet, ziraat, hibe, vasiyet ve ferâiz' },
  { id: 'kuran', title: 'Kur’an, Tefsir & Enbiyâ', subtitle: 'Kur’an faziletleri, nebevî tefsir, yaratılış ve peygamberler' },
  { id: 'siyer', title: 'Siyer, Cihad & Sahabe', subtitle: 'Gazveler, cihad, peygamber ve ashâbın faziletleri' },
  { id: 'ahkam', title: 'Ahkâm, Yargı, Fiten & Âhiret', subtitle: 'Yargı, yeminler, hudûd, fiten, kıyamet, cennet ve cehennem' }
]

export interface HadithBookMetaInfo {
  hasTurkish: boolean
  turkishCoverageLabel: string
  shortBadge: string
}

export const HADITH_BOOK_META: Record<string, HadithBookMetaInfo> = {
  bukhari: { hasTurkish: true, turkishCoverageLabel: 'Tam Türkçe Hazır', shortBadge: 'Sahîhayn' },
  muslim: { hasTurkish: true, turkishCoverageLabel: 'Tam Türkçe Hazır', shortBadge: 'Sahîhayn' },
  abudawud: { hasTurkish: true, turkishCoverageLabel: 'Tam Türkçe Hazır', shortBadge: 'Sünen' },
  tirmidhi: { hasTurkish: true, turkishCoverageLabel: 'Tam Türkçe Hazır', shortBadge: 'Sünen' },
  ibnmajah: { hasTurkish: true, turkishCoverageLabel: 'Tam Türkçe Hazır', shortBadge: 'Sünen' },
  malik: { hasTurkish: true, turkishCoverageLabel: 'Türkçe Hazır', shortBadge: 'Muvattâ' },
  nasai: { hasTurkish: true, turkishCoverageLabel: 'Kısmi Türkçe + AI', shortBadge: 'Sünen' },
  'musnad-ahmad': { hasTurkish: false, turkishCoverageLabel: 'Arapça Asıl · AI Çeviri', shortBadge: 'Müsned' },
  'mishkat-al-masabih': { hasTurkish: false, turkishCoverageLabel: 'Arapça Asıl · AI Çeviri', shortBadge: 'Mişkât' },
  'sunan-al-darimi': { hasTurkish: false, turkishCoverageLabel: 'Arapça Asıl · AI Çeviri', shortBadge: 'Sünen' },
  'riyad-al-salihin': { hasTurkish: false, turkishCoverageLabel: 'Arapça Tam Metin · AI Çeviri', shortBadge: 'Riyâz' }
}

export function isBookTurkishReady(bookId: string): boolean {
  return HADITH_BOOK_META[bookId]?.hasTurkish ?? true
}

/**
 * Exhaustive Turkish section title map covering Buhârî, Müslim, Tirmizî,
 * Ebû Dâvûd, İbn Mâce, Nesâî, and Muvattâ.
 */
const SECTION_EXACT_TR: Record<string, string> = {
  '': 'Giriş ve Genel Rivayetler',
  'introduction': 'Mukaddime (Giriş)',
  'revelation': "Vahyin Başlangıcı (Bed'ü'l-Vahy)",
  'belief': 'İman Kitabı',
  'faith': 'İman Kitabı',
  'the book of faith': 'İman Kitabı',
  'the book on faith': 'İman Kitabı',
  'the book of faith and its signs': 'İman ve Alâmetleri Kitabı',
  'knowledge': 'İlim Kitabı',
  'knowledge (kitab al-ilm)': 'İlim Kitabı',
  'the book of knowledge': 'İlim Kitabı',
  'chapters on knowledge': 'İlim Bölümleri',
  'the book of the sunnah': 'Sünnet Kitabı',
  "model behavior of the prophet (kitab al-sunnah)": 'Sünnet Kitabı',
  "holding fast to the qur'an and sunnah": "Kur'an ve Sünnete Sarılma",
  'accepting information given by a truthful person': 'Haber-i Vâhid (Doğru Haber)',
  'oneness, uniqueness of allah (tawheed)': 'Tevhîd Kitabı',
  'divine will (al-qadar)': 'Kader Kitabı',
  'the book of destiny': 'Kader Kitabı',
  'chapters on al-qadar': 'Kader Bölümleri',
  'the decree': 'Kader Kitabı',

  // Tahâret & Namaz & Cenâiz
  "ablutions (wudu')": 'Abdest Kitabı',
  'purification': 'Tahâret (Temizlik) Kitabı',
  'purity': 'Tahâret (Temizlik) Kitabı',
  'the book of purification': 'Tahâret (Temizlik) Kitabı',
  'the book on purification': 'Tahâret (Temizlik) Kitabı',
  'purification (kitab al-taharah)': 'Tahâret (Temizlik) Kitabı',
  'the book of purification and its sunnah': 'Tahâret ve Sünnetleri',
  'the book of water': 'Sular Kitabı',
  'bathing (ghusl)': 'Gusül Kitabı',
  'the book of ghusl and tayammum': 'Gusül ve Teyemmüm',
  'menstrual periods': 'Hayız Kitabı',
  'the book of menstruation': 'Hayız Kitabı',
  'the book of menstruation and istihadah': 'Hayız ve İstihâze',
  'rubbing hands and feet with dust (tayammum)': 'Teyemmüm Kitabı',
  'hot baths (kitab al-hammam)': 'Hamam ve Temizlik Âdâbı',
  'prayers (salat)': 'Namaz Kitabı',
  'prayer': 'Namaz Kitabı',
  'the book of prayers': 'Namaz Kitabı',
  'the book of the prayer': 'Namaz Kitabı',
  'the book of salah': 'Namaz Kitabı',
  'the book on salat (prayer)': 'Namaz Kitabı',
  'prayer (kitab al-salat)': 'Namaz Kitabı',
  'establishing the prayer and the sunnah regarding them': 'Namazı İkâme ve Sünnetleri',
  'the book of the commencement of the prayer': 'Namaza Başlama (İftitah)',
  "the book of the at-tatbiq (clasping one's hands together)": 'Namazda Rükû ve Secde',
  'the book of leading the prayer (al-imamah)': 'İmâmet Kitabı',
  'prayer in congregation': 'Cemaatle Namaz',
  'the book of mosques and places of prayer': 'Mescidler ve Namaz Kılınan Yerler',
  'the book of the masjids': 'Mescidler Kitabı',
  'the book on the mosques and the congregations': 'Mescidler ve Cemaat',
  'the qibla': 'Kıble Kitabı',
  'the book of the qiblah': 'Kıble Kitabı',
  'times of the prayers': 'Namaz Vakitleri',
  'the times of prayer': 'Namaz Vakitleri',
  'the book of the times (of prayer)': 'Namaz Vakitleri',
  'call to prayers (adhaan)': 'Ezan ve Kâmet Kitabı',
  'call to prayers (adhan)': 'Ezan ve Kâmet Kitabı',
  'the book of the adhan (the call to prayer)': 'Ezan Kitabı',
  'the book of the adhan and the sunnah regarding it': 'Ezan ve Sünnetleri',
  'friday prayer': 'Cuma Namazı',
  "jumu'a": 'Cuma Namazı',
  'the book of prayer - friday': 'Cuma Namazı',
  'the book on the day of friday': 'Cuma Günü ve Namazı',
  "the book of jumu'ah (friday prayer)": 'Cuma Namazı',
  'fear prayer': 'Korku Namazı (Salâtü’l-Havf)',
  'the fear prayer': 'Korku Namazı (Salâtü’l-Havf)',
  'the book of the fear prayer': 'Korku Namazı (Salâtü’l-Havf)',
  'the two festivals (eids)': 'Bayram Namazları',
  "the two 'ids": 'Bayram Namazları',
  'the book of prayer - two eids': 'Bayram Namazları',
  'the book on the two eids': 'Bayram Namazları',
  "the book of the prayer for the two 'eids": 'Bayram Namazları',
  'witr prayer': 'Vitir Namazı',
  'the book on al-witr': 'Vitir Namazı',
  'prayer (kitab al-salat): detailed injunctions about witr': 'Vitir Namazı Hükümleri',
  'invoking allah for rain (istisqaa)': 'Yağmur Duası (İstiskâ)',
  'asking for rain': 'Yağmur Duası (İstiskâ)',
  'the book of prayer - rain': 'Yağmur Duası (İstiskâ)',
  "the book of the prayer for rain (kitab al-istisqa')": 'Yağmur Duası (İstiskâ)',
  "the book of praying for rain (al-istisqa')": 'Yağmur Duası (İstiskâ)',
  'eclipses': 'Güneş ve Ay Tutulması (Küsûf) Namazı',
  'the eclipse prayer': 'Küsûf Namazı',
  'the book of prayer - eclipses': 'Küsûf Namazı',
  'the book of eclipses': 'Küsûf Namazı',
  "prostration during recital of qur'an": 'Tilâvet Secdesi',
  "prayer (kitab al-salat): prostration while reciting the qur'an": 'Tilâvet Secdesi',
  'shortening the prayers (at-taqseer)': 'Seferî Namaz (Kasr-ı Salât)',
  'shortening the prayer': 'Seferî Namaz (Kasr-ı Salât)',
  'the book of prayer - travellers': 'Yolcu (Seferî) Namazı',
  'the book on traveling': 'Sefer ve Yolculuk Namazı',
  'the book of shortening the prayer when traveling': 'Yolculukta Namazı Kısaltma',
  'prayer (kitab al-salat): detailed rules of law about the prayer during journey': 'Yolculuk Namazı Hükümleri',
  'prayer at night (tahajjud)': 'Teheccüd (Gece Namazı)',
  'tahajjud': 'Teheccüd (Gece Namazı)',
  'the book of qiyam al-lail (the night prayer) and voluntary prayers during the day': 'Gece Namazı ve Nâfileler',
  'prayer (kitab al-salat): voluntary prayers': 'Nâfile Namazlar',
  'prayer in ramadan': 'Ramazan Geceleri ve Terâvih',
  'praying at night in ramadaan (taraweeh)': 'Terâvih Namazı',
  'praying at night in ramadan (taraweeh)': 'Terâvih Namazı',
  'prayer (kitab al-salat): detailed injunctions about ramadan': 'Ramazan Namazı Hükümleri',
  'virtues of prayer at masjid makkah and madinah': 'Mescid-i Harâm ve Mescid-i Nebevî’de Namaz',
  'actions while praying': 'Namazda Hareket ve Âdâb',
  'forgetfulness in prayer': 'Sehiv Secdesi (Namazda Yanılma)',
  'the book of forgetfulness (in prayer)': 'Sehiv Secdesi (Namazda Yanılma)',
  "funerals (al-janaa'iz)": 'Cenâiz (Cenaze Hükümleri)',
  "funerals (kitab al-jana'iz)": 'Cenâiz (Cenaze Hükümleri)',
  'the book of prayer - funerals': 'Cenaze Namazı ve Hükümleri',
  "the book on jana''iz (funerals)": 'Cenâiz (Cenaze Hükümleri)',
  'chapters regarding funerals': 'Cenaze Bölümleri',
  'the book of funerals': 'Cenâiz Kitabı',
  'burials': 'Cenâiz ve Defin Hükümleri',

  // Zekât, Oruç, Hac
  'obligatory charity tax (zakat)': 'Zekât Kitabı',
  'zakat': 'Zekât Kitabı',
  'zakat (kitab al-zakat)': 'Zekât Kitabı',
  'the book of zakat': 'Zekât Kitabı',
  'the book on zakat': 'Zekât Kitabı',
  'the book of zakah': 'Zekât Kitabı',
  'the chapters regarding zakat': 'Zekât Bölümleri',
  'the chapters on charity': 'Sadaka ve İnfak Bölümleri',
  'sadaqa': 'Sadaka ve İnfak',
  'fasting': 'Oruç Kitabı',
  'fasting (kitab al-siyam)': 'Oruç Kitabı',
  'the book of fasting': 'Oruç Kitabı',
  'the book on fasting': 'Oruç Kitabı',
  'virtues of the night of qadr': 'Kadir Gecesinin Fazileti',
  "retiring to a mosque for remembrance of allah (i'tikaf)": 'İ‘tikâf Kitabı',
  "the book of i'tikaf": 'İ‘tikâf Kitabı',
  "i'tikaf in ramadan": 'Ramazan’da İ‘tikâf',
  'hajj (pilgrimage)': 'Hac Kitabı',
  'hajj': 'Hac Kitabı',
  'the book of pilgrimage': 'Hac Kitabı',
  'the book on hajj': 'Hac Kitabı',
  'the book of hajj': 'Hac Kitabı',
  "the rites of hajj (kitab al-manasik wa'l-hajj)": 'Hac Menâsiki Kitabı',
  'chapters on hajj rituals': 'Hac Menâsiki Bölümleri',
  "`umrah (minor pilgrimage)": 'Umre Kitabı',
  'pilgrims prevented from completing the pilgrimage': 'İhsâr (Hacdan Alıkonulma)',
  'penalty of hunting while on pilgrimage': 'İhramlıyken Avlanma Cezası',
  'virtues of madinah': 'Medîne-i Münevvere’nin Faziletleri',
  'madina': 'Medîne-i Münevvere’nin Faziletleri',

  // Aile, Nikâh & Günlük Hayat
  'wedlock, marriage (nikaah)': 'Nikâh Kitabı',
  'marriage': 'Nikâh Kitabı',
  'marriage (kitab al-nikah)': 'Nikâh Kitabı',
  'the book of marriage': 'Nikâh Kitabı',
  'the book on marriage': 'Nikâh Kitabı',
  'the chapters on marriage': 'Nikâh Bölümleri',
  'the book of the kind treatment of women': 'Kadınlarla İyi Geçinme (İşretü’n-Nisâ)',
  'suckling': 'Radâ (Süt Akrabalığı)',
  'the book of suckling': 'Radâ (Süt Akrabalığı)',
  'the book on suckling': 'Radâ (Süt Akrabalığı)',
  'divorce': 'Talâk (Boşanma) Kitabı',
  'divorce (kitab al-talaq)': 'Talâk (Boşanma) Kitabı',
  'the book of divorce': 'Talâk (Boşanma) Kitabı',
  'the chapters on divorce': 'Talâk Bölümleri',
  "the book on divorce and li'an": 'Talâk ve Liân Kitabı',
  'the book of invoking curses': 'Liân Kitabı',
  'supporting the family': 'Nafaka ve Aile Geçimi',
  'food, meals': 'Yiyecekler (Et‘ime) Kitabı',
  'foods (kitab al-at\'imah)': 'Yiyecekler (Et‘ime) Kitabı',
  'the book on food': 'Yiyecekler (Et‘ime) Kitabı',
  'chapters on food': 'Yiyecekler Bölümleri',
  'drinks': 'İçecekler (Eşribe) Kitabı',
  'drinks (kitab al-ashribah)': 'İçecekler (Eşribe) Kitabı',
  'the book of drinks': 'İçecekler (Eşribe) Kitabı',
  'the book on drinks': 'İçecekler (Eşribe) Kitabı',
  'chapters on drinks': 'İçecekler Bölümleri',
  "sacrifice on occasion of birth (`aqiqa)": 'Akîka Kurbanı',
  "the 'aqiqa": 'Akîka Kurbanı',
  "the book of al-'aqiqah": 'Akîka Kurbanı',
  "the book of al-fara' and al-'atirah": 'Fera‘ ve Atîre (Câhiliye Kurbanları)',
  'hunting, slaughtering': 'Av ve Kesim (Zebâih ve Sayd)',
  'the book of hunting, slaughter, and what may be eaten': 'Av, Kesim ve Helal Yiyecekler',
  'the book of hunting and slaughtering': 'Av ve Kesim Kitabı',
  'the book on hunting': 'Avcılık (Sayd) Kitabı',
  'chapters on hunting': 'Avcılık Bölümleri',
  'game': 'Avcılık (Sayd)',
  'game (kitab al-said)': 'Avcılık (Sayd) Kitabı',
  'slaughtering animals': 'Hayvan Kesimi (Zebâih)',
  'chapters on slaughtering': 'Kesim (Zebâih) Bölümleri',
  'al-adha festival sacrifice (adaahi)': 'Kurban (Edâhî) Kitabı',
  'the book of sacrifices': 'Kurban (Edâhî) Kitabı',
  'the book on sacrifices': 'Kurban (Edâhî) Kitabı',
  'the book of ad-dahaya (sacrifices)': 'Kurban (Edâhî) Kitabı',
  'sacrifice (kitab al-dahaya)': 'Kurban (Edâhî) Kitabı',
  'sacrificial animals': 'Kurbanlık Hayvanlar',
  'chapters on sacrifices': 'Kurban Bölümleri',
  'patients': 'Hastalar ve Hasta Ziyareti',
  'medicine': 'Tıbb-ı Nebevî Kitabı',
  'medicine (kitab al-tibb)': 'Tıbb-ı Nebevî Kitabı',
  'chapters on medicine': 'Tıbb-ı Nebevî Bölümleri',
  'the evil eye': 'Nazar ve Rukye',
  'dress': 'Giyim Kuşam (Libâs) Kitabı',
  'clothing (kitab al-libas)': 'Giyim Kuşam (Libâs) Kitabı',
  'the book on clothing': 'Giyim Kuşam (Libâs) Kitabı',
  'chapters on dress': 'Giyim Kuşam Bölümleri',
  'the book of clothes and adornment': 'Giyim ve Ziynet Kitabı',
  'the book of adornment': 'Ziynet ve Süs Kitabı',
  'hair': 'Saç ve Bakım Âdâbı',
  'combing the hair (kitab al-tarajjul)': 'Saç ve Bakım Âdâbı',
  'signet-rings (kitab al-khatam)': 'Yüzük ve Mühür Kitabı',

  // Ticaret, Miras & Muâmelât
  'sales and trade': 'Alışveriş ve Ticaret (Büyû‘)',
  'the book of transactions': 'Alışveriş ve Muâmelât (Büyû‘)',
  'the book on business': 'Ticaret ve Alışveriş (Büyû‘)',
  'business transactions': 'Ticaret ve Alışveriş (Büyû‘)',
  'commercial transactions (kitab al-buyu)': 'Ticaret ve Alışveriş (Büyû‘)',
  'the book of financial transactions': 'Alışveriş ve Mali Muâmelât',
  'the chapters on business transactions': 'Ticaret Bölümleri',
  'sales in which a price is paid for goods to be delivered later (as-salam)': 'Selem Akdi',
  "shuf'a": 'Şuf‘a (Önalım Hakkı)',
  'pre-emption in property': 'Şuf‘a (Önalım Hakkı)',
  'the chapters on pre-emption': 'Şuf‘a Bölümleri',
  'hiring': 'İcâre (Kiralama ve İşçilik)',
  'wages (kitab al-ijarah)': 'İcâre ve Ücretler',
  'renting land': 'Arazi Kiralama',
  'qirad': 'Mudârebe (Kırâd Ortaklığı)',
  'transferance of a debt from one person to another (al-hawaala)': 'Havâle (Borç Nakli)',
  'kafalah': 'Kefâlet Kitabı',
  'representation, authorization, business by proxy': 'Vekâlet Kitabı',
  'agriculture': 'Ziraat ve Müzâraa',
  'the book of agriculture': 'Ziraat ve Müzâraa',
  'sharecropping': 'Müzâraa (Ortakçılık)',
  'distribution of water': 'Müsâkât ve Su Paylaşımı',
  'the book of musaqah': 'Müsâkât ve Ziraat Ortaklığı',
  'loans, payment of loans, freezing of property, bankruptcy': 'Borçlar, Ödeme ve İflas',
  'khusoomaat': 'Husûmetler ve Anlaşmazlıklar',
  'lost things picked up by someone (luqatah)': 'Lukata (Buluntu Eşya)',
  'the book of lost property': 'Lukata (Buluntu Eşya)',
  'the book of lost and found items': 'Lukata (Buluntu Eşya)',
  'the chapters on lost property': 'Lukata Bölümleri',
  'oppressions': 'Mezâlim ve Gasp',
  'partnership': 'Şirket (Ortaklık)',
  'mortgaging': 'Rehin Kitabı',
  'the chapters on pawning': 'Rehin Bölümleri',
  'manumission of slaves': 'Köle Azadı (Itk)',
  'the book of emancipating slaves': 'Köle Azadı (Itk)',
  'the book of manumission of slaves': 'Köle Azadı (Itk)',
  'the chapters on manumission (of slaves)': 'Köle Azadı Bölümleri',
  "setting free and wala'": 'Köle Azadı ve Velâ',
  'makaatib': 'Mükâtebe (Sözleşmeli Azad)',
  'the mukatab': 'Mükâteb',
  'the mudabbar': 'Müdebber',
  'gifts': 'Hibe ve Hediyeler',
  'the book of gifts': 'Hibe ve Hediyeler',
  'the book of presents': 'Hediyeler (Nuhl)',
  'the chapters on gifts': 'Hibe ve Hediyeler',
  "chapters on wala' and gifts": 'Velâ ve Hibe Bölümleri',
  'the book of endowments': 'Vakıf (Hubûs) Kitabı',
  'the book of ar-ruqba': 'Rukbâ (Şartlı Hibe)',
  "the book of 'umra": 'Umrâ (Ömür Boyu Hibe)',
  'wills and testaments (wasaayaa)': 'Vasiyetler Kitabı',
  'wills and testaments': 'Vasiyetler Kitabı',
  'the book of wills': 'Vasiyetler Kitabı',
  'wills (kitab al-wasaya)': 'Vasiyetler Kitabı',
  'the chapters on wills': 'Vasiyetler Bölümleri',
  'chapters on wasaya (wills and testament)': 'Vasiyetler Bölümleri',
  "laws of inheritance (al-faraa'id)": 'Ferâiz (Miras Hukuku)',
  "fara'id": 'Ferâiz (Miras Hukuku)',
  'the book of the rules of inheritance': 'Ferâiz (Miras Hukuku)',
  "shares of inheritance (kitab al-fara'id)": 'Ferâiz (Miras Hukuku)',
  'chapters on inheritance': 'Ferâiz (Miras) Bölümleri',
  'chapters on shares of inheritance': 'Ferâiz Bölümleri',
  'peacemaking': 'Sulh ve Uzlaşma',
  'conditions': 'Şartlar Kitabı',

  // Ahlâk, Edeb, Zühd & Dualar
  'good manners and form (al-adab)': 'Edeb ve Güzel Ahlâk',
  'the book of manners and etiquette': 'Edeb ve Nezaket Kitabı',
  'general behavior (kitab al-adab)': 'Edeb ve Güzel Ahlâk',
  'chapters on manners': 'Edeb Bölümleri',
  'etiquette': 'Edeb ve Ahlâk',
  'good character': 'Güzel Ahlâk (Hüsn-i Hulk)',
  'the book of virtue, enjoining good manners, and joining of the ties of kinship': 'İyilik, Sıla-i Rahim ve Edeb',
  'chapters on righteousness and maintaining good relations with relatives': 'Birr (İyilik) ve Sıla-i Rahim',
  'asking permission': 'İsti‘zân (İzin İsteme) ve Selâm',
  'chapters on seeking permission': 'İsti‘zân ve Selâm Bölümleri',
  'the book of greetings': 'Selâm ve Ziyaret Âdâbı',
  'greetings': 'Selâm Âdâbı',
  'the book concerning the use of correct words': 'Söz ve Hitap Âdâbı (Elfâz)',
  'speech': 'Söz ve Dil Âdâbı',
  'the book of poetry': 'Şiir ve Edebî Sözler',
  'invocations': 'Dualar ve Zikirler (Deavât)',
  'supplication': 'Dua ve İlticâ',
  'chapters on supplication': 'Dualar (Deavât) Bölümleri',
  'the book pertaining to the remembrance of allah, supplication, repentance and seeking forgiveness': 'Zikir, Dua, Tevbe ve İstiğfar',
  'the book of seeking refuge with allah': 'Allah’a Sığınma (İstiâze) Duaları',
  'the supplication of the unjustly wronged': 'Mazlumun Duası',
  'the book of repentance': 'Tevbe ve Mağfiret Kitabı',
  'to make the heart tender (ar-riqaq)': 'Rikâk (Kalbi İncelten Hadisler)',
  'the book of heart-melting traditions': 'Rikâk (Kalbi İncelten Hadisler)',
  'the book of zuhd and softening of hearts': 'Zühd ve Rikâk Kitabı',
  'chapters on zuhd': 'Zühd Bölümleri',
  'zuhd': 'Zühd ve Takvâ',
  'interpretation of dreams': 'Rüya Tabirleri',
  'the book of dreams': 'Rüya Tabirleri',
  'chapters on dreams': 'Rüya Tabirleri',
  'visions': 'Rüya ve Mübeşşirât',
  'wishes': 'Temennî Kitabı',
  'general subjects': 'Çeşitli Ahlâk ve İlim Meseleleri',

  // Kur'an, Tefsir & Enbiyâ
  "prophetic commentary on the qur'an (tafseer of the prophet (pbuh))": 'Tefsir Kitabı',
  "the book of commentary on the qur'an": 'Tefsir Kitabı',
  'chapters on tafsir': 'Tefsir Bölümleri',
  "virtues of the qur'an": "Kur'an'ın Faziletleri",
  "chapters on the virtues of the qur'an": "Kur'an'ın Faziletleri",
  "the qur'an": "Kur'an-ı Kerim Kitabı",
  'chapters on recitation': 'Kıraat ve Tilâvet Bölümleri',
  "dialects and readings of the qur'an (kitab al-huruf wa al-qira'at)": 'Hurûf ve Kıraat Kitabı',
  'chapters on parables': 'Emsâl (Nebevî Meseller)',
  'beginning of creation': 'Yaratılışın Başlangıcı (Bed’ü’l-Halk)',
  'prophets': 'Peygamberler Tarihi (Enbiyâ)',

  // Siyer, Cihad & Sahabe
  'fighting for the cause of allah (jihaad)': 'Cihad ve Siyer Kitabı',
  'jihad': 'Cihad ve Siyer Kitabı',
  'jihad (kitab al-jihad)': 'Cihad ve Siyer Kitabı',
  'the book of jihad': 'Cihad Kitabı',
  'the book on jihad': 'Cihad Kitabı',
  'the book on virtues of jihad': 'Cihadın Faziletleri',
  'the chapters on jihad': 'Cihad Bölümleri',
  'the book of jihad and expeditions': 'Cihad ve Siyer Kitabı',
  'military expeditions led by the prophet (pbuh) (al-maghaazi)': 'Megâzî (Gazveler) Kitabı',
  'the book on military expeditions': 'Siyer ve Seriyyeler',
  'one-fifth of booty to the cause of allah (khumus)': 'Humus ve Ganimetler',
  "jizyah and mawaada'ah": 'Cizye ve Mütareke',
  'jizyah and stoppage of war': 'Cizye ve Mütareke',
  "the book of distribution of al-fay'": 'Fey’in Taksimi',
  "tribute, spoils, and rulership (kitab al-kharaj, wal-fai' wal-imarah)": 'Harâc, Fey ve İmâret',
  'the book of horses, races and shooting': 'Atçılık ve Okçuluk',
  'virtues and merits of the prophet (pbuh) and his companions': 'Menâkıb (Peygamberimiz ve Ashâbı)',
  'the book of virtues': 'Fezâil (Peygamberimizin Faziletleri)',
  'chapters on virtues': 'Menâkıb ve Faziletler',
  'companions of the prophet': 'Ashâb-ı Kirâm’ın Faziletleri',
  'the book of the merits of the companions': 'Ashâb-ı Kirâm’ın Faziletleri',
  'merits of the helpers in madinah (ansaar)': 'Ensâr’ın Menkıbeleri',
  'the description of the prophet, may allah bless him and grant him peace': 'Şemâil-i Şerîf',
  'the names of the prophet, may allah bless him and grant him peace': 'Peygamberimizin Mübarek İsimleri',

  // Ahkâm, Yargı, Fiten & Âhiret
  'judgments (ahkaam)': 'Ahkâm ve Yargı Kitabı',
  'judgements': 'Ahkâm ve Yargı Kitabı',
  'the book of judicial decisions': 'Yargı ve Kazâ Kitabı',
  'the office of the judge (kitab al-aqdiyah)': 'Yargı ve Hâkimlik (Akdıye)',
  'the book of the etiquette of judges': 'Kadıların (Hâkimlerin) Âdâbı',
  'the chapters on rulings': 'Ahkâm Bölümleri',
  'the chapters on judgements from the messenger of allah': 'Ahkâm ve Yargı Bölümleri',
  'the book on government': 'İmâret ve Yönetim Kitabı',
  "the book of al-bay'ah": 'Bîat Kitabı',
  'the oath of allegiance': 'Bîat Kitabı',
  'witnesses': 'Şahitlik (Şehâdât) Kitabı',
  'chapters on witnesses': 'Şahitlik Bölümleri',
  'oaths and vows': 'Yeminler ve Adaklar',
  'vows and oaths': 'Yeminler ve Adaklar',
  'the book on vows and oaths': 'Yeminler ve Adaklar',
  'oaths and vows (kitab al-aiman wa al-nudhur)': 'Yeminler ve Adaklar',
  'the book of vows': 'Adaklar (Nüzûr) Kitabı',
  'the book of oaths': 'Yeminler (Eymân) Kitabı',
  'expiation for unfulfilled oaths': 'Yemin Kefâretleri',
  'the chapters on expiation': 'Kefâretler Bölümü',
  'the oath of qasama': 'Kasâme Yemini',
  'limits and punishments set by allah (hudood)': 'Hudûd (Şer‘î Cezalar)',
  'hudud': 'Hudûd (Şer‘î Cezalar)',
  'the book of legal punishments': 'Hudûd (Şer‘î Cezalar)',
  'the book on legal punishments (al-hudud)': 'Hudûd (Şer‘î Cezalar)',
  'prescribed punishments (kitab al-hudud)': 'Hudûd (Şer‘î Cezalar)',
  'the chapters on legal punishments': 'Hudûd Bölümleri',
  'the book of cutting off the hand of the thief': 'Hırsızlık Cezası (Kat‘u’s-Sârık)',
  'blood money (ad-diyat)': 'Diyetler ve Kısas',
  'blood-money': 'Diyetler ve Kısas',
  'the book on blood money': 'Diyetler Kitabı',
  'the chapters on blood money': 'Diyetler Bölümleri',
  'types of blood-wit (kitab al-diyat)': 'Diyetler Kitabı',
  'the book of oaths, muharibin, qasas (retaliation), and diyat (blood money)': 'Kasâme, Kısas ve Diyetler',
  'the book of oaths (qasamah), retaliation and blood money': 'Kasâme, Kısas ve Diyetler',
  'the book of fighting [the prohibition of bloodshed]': 'Kan Dökmenin Haramlığı (Tahrîmü’d-Dem)',
  'apostates': 'İrtidad ve Mürtedlerin Hükmü',
  'dealing with apostates': 'İrtidad ve Mürtedlerin Hükmü',
  '(statements made under) coercion': 'İkrâh (Zorlama) Hükümleri',
  'tricks': 'Hiyel (Hukukî Çıkış Yolları)',
  'divination and omens (kitab al-kahanah wa al-tatayyur)': 'Kehânet ve Uğursuzluk Yasağı',
  'afflictions and the end of the world': 'Fiten ve Kıyamet Alâmetleri',
  'the book of tribulations and portents of the last hour': 'Fiten ve Kıyamet Alâmetleri',
  'trials and fierce battles (kitab al-fitan wa al-malahim)': 'Fiten ve Melâhim Kitabı',
  'battles (kitab al-malahim)': 'Melâhim (Âhir Zaman Hadiseleri)',
  'the promised deliverer (kitab al-mahdi)': 'Mehdî ve Âhir Zaman',
  'chapters on al-fitan': 'Fiten Bölümleri',
  'tribulations': 'Fiten ve İmtihanlar',
  'characteristics of the hypocrites and rulings concerning them': 'Münafıkların Sıfatları',
  'characteristics of the day of judgment, paradise, and hell': 'Kıyamet, Cennet ve Cehennem',
  "chapters on the description of the day of judgement, ar-riqaq, and al-wara'": 'Kıyamet, Rikâk ve Verâ',
  'the book of paradise, its description, its bounties and its inhabitants': 'Cennet ve Nimetleri',
  'chapters on the description of paradise': 'Cennetin Sıfatları',
  'the book on the description of hellfire': 'Cehennemin Sıfatları',
  'jahannam': 'Cehennem Hakkında Rivayetler'
}

export function formatHadithSectionTitle(name?: string | null, nameTr?: string | null): string {
  if (nameTr && nameTr.trim()) {
    return nameTr.trim()
  }
  const raw = (name ?? '').trim()
  if (!raw) return 'Giriş ve Genel Rivayetler'
  const normalized = raw.toLowerCase().replace(/\s+/g, ' ').trim()
  const exact = SECTION_EXACT_TR[normalized]
  if (exact) return exact
  // Strip trailing punctuation / spaces and retry
  const stripped = normalized.replace(/[.:\s]+$/, '')
  if (SECTION_EXACT_TR[stripped]) return SECTION_EXACT_TR[stripped]
  return raw
}

export function classifySectionGroup(section: HadithSection): HadithGroupId {
  const tr = formatHadithSectionTitle(section.name, section.name_tr).toLocaleLowerCase('tr')
  const raw = (section.name ?? '').toLowerCase()
  const s = `${tr} ${raw}`

  if (/(iman|îmân|tevhîd|tevhid|kader|faith|belief|tawheed|qadar|destiny|decree|الإيمان|التوحيد|القدر)/.test(s)) {
    return 'iman'
  }
  if (/(vahiy|ilim|sünnet|haber-i vâhid|mukaddime|giriş ve genel|revelation|knowledge|sunnah|introduction|العلم|الوحي|السنة)/.test(s)) {
    return 'ilim'
  }
  if (/(abdest|tahâret|temizlik|gusül|hayız|teyemmüm|namaz|ezan|mescid|kıble|cuma|korku namaz|bayram|vitir|yağmur dua|küsûf|tilâvet secd|seferî|teheccüd|terâvih|sehiv|cenâiz|cenaze|defin|sular|imâmet|hamam|wudu|purification|salat|salah|prayer|adhan|mosque|masjid|friday|witr|eclipse|funeral|jana|burial|الطهارة|الوضوء|الصلاة|الأذان|الجمعة|الجنائز)/.test(s)) {
    return 'namaz'
  }
  if (/(zekât|sadaka|oruç|kadir gecesi|i‘tikâf|itikaf|hac|umre|ihsâr|ihram|medîne|zakat|zakah|fasting|siyam|hajj|pilgrimage|umrah|itikaf|charity|الزكاة|الصيام|الصوم|الحج|الاعتكاف)/.test(s)) {
    return 'ibadet'
  }
  if (/(edeb|ahlâk|ahlak|sıla-i rahim|isti‘zân|selâm|dua|zikir|tevbe|istiğfar|rikâk|zühd|rüya|temennî|söz|şiir|mazlum|istiâze|manners|etiquette|adab|greeting|supplication|invocation|repentance|riqaq|zuhd|dream|vision|poetry|الأدب|البر|الصلة|الدعاء|الذكر|التوبة|الرقاق|الزهد|الرؤيا)/.test(s)) {
    return 'ahlak'
  }
  if (/(nikâh|evlilik|kadınlarla|radâ|süt|talâk|boşanma|liân|nafaka|yiyecek|et‘ime|içecek|eşribe|akîka|av |avcılık|kesim|zebâih|kurban|edâhî|hasta|tıp|tıbb|nazar|giyim|libâs|ziynet|saç|yüzük|marriage|nikah|divorce|talaq|suckling|food|drink|sacrifice|hunting|slaughter|medicine|dress|clothing|adornment|hair|ring|النكاح|الطلاق|الأطعمة|الأشربة|الأضاحي|الطب|اللباس)/.test(s)) {
    return 'aile'
  }
  if (/(alışveriş|ticaret|büyû|muâmelât|selem|şuf‘a|icâre|kiralama|ücret|mudârebe|havâle|kefâlet|vekâlet|ziraat|müzâraa|müsâkât|borç|iflas|husûmet|lukata|buluntu|mezâlim|gasp|şirket|rehin|köle|azad|mükâteb|müdebber|hibe|hediye|vakıf|rukbâ|umrâ|vasiyet|ferâiz|miras|sulh|şartlar|sales|trade|transaction|business|hiring|wages|agriculture|loan|lost|gift|will|wasaya|inheritance|faraid|mortgage|pawn|slave|manumission|البيوع|التجارة|الإجارة|المساقاة|الهبة|الوصايا|الفرائض)/.test(s)) {
    return 'muamelat'
  }
  if (/(tefsir|kur'an|kur’an|kıraat|hurûf|emsâl|yaratılış|peygamberler|enbiyâ|tafsir|tafseer|qur'an|recitation|prophets|creation|parable|التفسير|فضائل القرآن|الأنبياء|بدء الخلق)/.test(s)) {
    return 'kuran'
  }
  if (/(cihad|siyer|megâzî|gazve|seriyye|humus|ganimet|cizye|mütareke|fey|harâc|atçılık|menâkıb|fezâil|ashâb|sahabe|ensâr|şemâil|isimleri|jihad|jihaad|maghaazi|expedition|booty|khumus|jizyah|companion|ansaar|virtues|الجهاد|السير|المغازي|المناقب|الفضائل|الصحابة)/.test(s)) {
    return 'siyer'
  }
  return 'ahkam'
}

export interface GroupedHadithSections {
  group: HadithSectionGroupMeta
  sections: HadithSection[]
}

export function groupHadithSections(sections: HadithSection[]): GroupedHadithSections[] {
  const buckets = new Map<HadithGroupId, HadithSection[]>()
  for (const g of HADITH_SECTION_GROUPS) {
    buckets.set(g.id, [])
  }
  for (const sec of sections) {
    const gid = classifySectionGroup(sec)
    buckets.get(gid)?.push(sec)
  }
  return HADITH_SECTION_GROUPS.map((group) => ({
    group,
    sections: buckets.get(group.id) ?? []
  })).filter((entry) => entry.sections.length > 0)
}

export interface HadithStudyTopicMeta {
  id: string
  title: string
  category: string
  summary: string
  searchKeywords: string[]
}

export const HADITH_STUDY_TOPICS: HadithStudyTopicMeta[] = [
  {
    id: 'iman',
    title: 'İman, Tevhid ve İhlas',
    category: 'Akîde',
    summary: 'Niyet, ihlas, tevhid ve imanın şubeleri üzerine temel hadisler.',
    searchKeywords: ['iman', 'niyet', 'ihlas']
  },
  {
    id: 'ilim',
    title: 'İlim, Hikmet ve Âlimlerin Fazileti',
    category: 'İlim',
    summary: 'İlim öğrenmenin fazileti, öğretmenin sorumluluğu ve hikmet.',
    searchKeywords: ['ilim', 'âlim', 'öğren']
  },
  {
    id: 'namaz',
    title: 'Namaz, Ezan ve Cemaat',
    category: 'İbadet',
    summary: 'Beş vakit namaz, huşû, cemaat, cuma ve gece namazı rivayetleri.',
    searchKeywords: ['namaz', 'secde', 'cemaat']
  },
  {
    id: 'oruc',
    title: 'Oruç ve Ramazan-ı Şerîf',
    category: 'İbadet',
    summary: 'Ramazan orucu, sahur, iftar, Kadir Gecesi ve nâfile oruçlar.',
    searchKeywords: ['oruç', 'ramazan', 'sahur']
  },
  {
    id: 'zekat',
    title: 'Zekât, Sadaka ve İnfak',
    category: 'İbadet',
    summary: 'Malın arınması, gizli sadaka ve infakın bereketi.',
    searchKeywords: ['sadaka', 'zekat', 'infak']
  },
  {
    id: 'hac',
    title: 'Hac ve Umre',
    category: 'İbadet',
    summary: 'Mebrûr hac, umre ve Beytullah ziyaretinin faziletleri.',
    searchKeywords: ['hac', 'umre', 'kabe']
  },
  {
    id: 'ahlak',
    title: 'Güzel Ahlak ve Edeb',
    category: 'Ahlâk',
    summary: 'Hüsn-i hulk, hayâ, tevazu, güler yüz ve yumuşak huyluluk.',
    searchKeywords: ['ahlak', 'hayâ', 'edeb']
  },
  {
    id: 'ana-baba',
    title: 'Anne-Baba Hakkı ve Sıla-i Rahim',
    category: 'Aile',
    summary: 'Ebeveyne iyilik, akraba ziyareti ve ömrün bereketi.',
    searchKeywords: ['anne', 'baba', 'sıla-i rahim']
  },
  {
    id: 'aile',
    title: 'Aile, Nikâh ve Çocuk Terbiyesi',
    category: 'Aile',
    summary: 'Aile huzuru, eşler arası merhamet ve evlat yetiştirme âdâbı.',
    searchKeywords: ['nikah', 'aile', 'çocuk']
  },
  {
    id: 'sabir',
    title: 'Sabır, Şükür ve Tevekkül',
    category: 'Tezkiye',
    summary: 'Musibet anında sabır, nimete şükür ve Allah’a güven.',
    searchKeywords: ['sabır', 'şükür', 'tevekkül']
  },
  {
    id: 'dua-zikir',
    title: 'Dua, Zikir ve İstiğfar',
    category: 'Tezkiye',
    summary: 'Tesbih, tahmid, istiğfar ve nebevî dua örnekleri.',
    searchKeywords: ['zikir', 'tesbih', 'dua']
  },
  {
    id: 'tevbe',
    title: 'Tevbe ve Mağfiret',
    category: 'Tezkiye',
    summary: 'Allah’ın rahmeti, günahlardan dönüş ve bağışlanma ümidi.',
    searchKeywords: ['tevbe', 'bağışla', 'istiğfar']
  },
  {
    id: 'dil-koruma',
    title: 'Dilin Korunması ve Gıybet Yasağı',
    category: 'Ahlâk',
    summary: 'Güzel söz, susmanın hikmeti, gıybet ve yalandan sakınma.',
    searchKeywords: ['gıybet', 'dilini', 'yalan']
  },
  {
    id: 'dogruluk',
    title: 'Doğruluk, Emanet ve Ahde Vefa',
    category: 'Ahlâk',
    summary: 'Sıdk, emaneti koruma ve verilen sözde durma.',
    searchKeywords: ['emanet', 'doğruluk', 'sıdk']
  },
  {
    id: 'merhamet',
    title: 'Merhamet, Şefkat ve Yardımlaşma',
    category: 'Ahlâk',
    summary: 'Mümin kardeşliği, komşu hakkı, yetim ve yoksula şefkat.',
    searchKeywords: ['merhamet', 'komşu', 'yetim']
  },
  {
    id: 'ticaret',
    title: 'Ticaret, Helal Kazanç ve Faiz Yasağı',
    category: 'Muâmelât',
    summary: 'Alın teri, dürüst ticaret, ölçü-tartı ve faizden sakınma.',
    searchKeywords: ['alışveriş', 'faiz', 'ticaret']
  },
  {
    id: 'yeme-icme',
    title: 'Yeme, İçme ve Sofra Âdâbı',
    category: 'Günlük Hayat',
    summary: 'Besmele, ikram, israftan kaçınma ve şükür âdâbı.',
    searchKeywords: ['yemek', 'sofra', 'ikram']
  },
  {
    id: 'sifa-tip',
    title: 'Şifâ, Tıp ve Sağlık Âdâbı',
    category: 'Günlük Hayat',
    summary: 'Hasta ziyareti, tedavi ve nebevî sağlık tavsiyeleri.',
    searchKeywords: ['şifa', 'hasta', 'tedavi']
  },
  {
    id: 'salavat',
    title: 'Peygamber Sevgisi ve Salavât',
    category: 'Siyer',
    summary: 'Rasûlullah’a muhabbet, sünnete ittibâ ve salavât fazileti.',
    searchKeywords: ['salavat', 'sevgisi', 'sünnetim']
  },
  {
    id: 'cihad',
    title: 'Cihad, Sebat ve Fedakârlık',
    category: 'Siyer',
    summary: 'Hak yolda sebat, cesaret ve nefis mücadelesi.',
    searchKeywords: ['cihad', 'sebat', 'şehid']
  },
  {
    id: 'cenaze-ahiret',
    title: 'Cenaze, Kabir ve Âhiret Ahvali',
    category: 'Âhiret',
    summary: 'Ölümü hatırlama, cenaze âdâbı ve salih amelin kalıcılığı.',
    searchKeywords: ['cenaze', 'kabir', 'ölüm']
  },
  {
    id: 'cennet-cehennem',
    title: 'Cennet, Cehennem ve Kıyamet',
    category: 'Âhiret',
    summary: 'Hesap günü, cennet nimetleri ve ateşten korunma yolları.',
    searchKeywords: ['cennet', 'kıyamet', 'cehennem']
  }
]
