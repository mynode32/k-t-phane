import { MECELLE_100_ARTICLES, type MecelleArticle } from './mecelle'

export type DailyHadithBookId = 'bukhari' | 'muslim' | 'tirmidhi' | 'abudawud' | 'ibnmajah' | 'malik'

export interface DailyAyahRef {
  surah: number
  ayah: number
  surahName: string
  ref: string
  slot: number
}

export interface DailyHadithRef {
  bookId: DailyHadithBookId
  hadithNumber: number
  bookLabel: string
  ref: string
  slot: number
}

export interface DailyWisdomFallback {
  ayah: { ref: string; surah: number; ayahNo: number; ar: string; tr: string }
  hadith: { ref: string; bookId: DailyHadithBookId; hadithNo: number; ar: string; tr: string }
}

export const SURAH_NAMES_TR: Record<number, string> = {
  1: "Fatiha",
  2: "Bakara",
  3: "Âl-i İmrân",
  4: "Nisâ",
  5: "Mâide",
  6: "En'âm",
  7: "A'râf",
  8: "Enfâl",
  9: "Tevbe",
  10: "Yûnus",
  11: "Hûd",
  12: "Yûsuf",
  13: "Ra'd",
  14: "İbrâhîm",
  15: "Hicr",
  16: "Nahl",
  17: "İsrâ",
  18: "Kehf",
  19: "Meryem",
  20: "Tâhâ",
  21: "Enbiyâ",
  22: "Hac",
  23: "Mü'minûn",
  24: "Nûr",
  25: "Furkân",
  26: "Şuarâ",
  27: "Neml",
  28: "Kasas",
  29: "Ankebût",
  30: "Rûm",
  31: "Lokmân",
  32: "Secde",
  33: "Ahzâb",
  34: "Sebe'",
  35: "Fâtır",
  36: "Yâsîn",
  37: "Sâffât",
  38: "Sâd",
  39: "Zümer",
  40: "Mü'min",
  41: "Fussilet",
  42: "Şûrâ",
  43: "Zuhruf",
  44: "Duhân",
  45: "Câsiye",
  46: "Ahkâf",
  47: "Muhammed",
  48: "Fetih",
  49: "Hucurât",
  50: "Kâf",
  51: "Zâriyât",
  52: "Tûr",
  53: "Necm",
  54: "Kamer",
  55: "Rahmân",
  56: "Vâkıa",
  57: "Hadîd",
  58: "Mücâdele",
  59: "Haşr",
  60: "Mümtehine",
  61: "Saf",
  62: "Cuma",
  63: "Münâfikûn",
  64: "Tegâbün",
  65: "Talâk",
  66: "Tahrîm",
  67: "Mülk",
  68: "Kalem",
  69: "Hâkka",
  70: "Meâric",
  71: "Nûh",
  72: "Cin",
  73: "Müzzemmil",
  74: "Müddessir",
  75: "Kıyâme",
  76: "İnsân",
  77: "Mürselât",
  78: "Nebe'",
  79: "Nâziât",
  80: "Abese",
  81: "Tekvîr",
  82: "İnfitâr",
  83: "Mutaffifîn",
  84: "İnşikâk",
  85: "Bürûc",
  86: "Târık",
  87: "A'lâ",
  88: "Gâşiye",
  89: "Fecr",
  90: "Beled",
  91: "Şems",
  92: "Leyl",
  93: "Duhâ",
  94: "İnşirâh",
  95: "Tîn",
  96: "Alak",
  97: "Kadir",
  98: "Beyyine",
  99: "Zilzâl",
  100: "Âdiyât",
  101: "Kâria",
  102: "Tekâsür",
  103: "Asr",
  104: "Hümeze",
  105: "Fîl",
  106: "Kureyş",
  107: "Mâûn",
  108: "Kevser",
  109: "Kâfirûn",
  110: "Nasr",
  111: "Tebbet",
  112: "İhlâs",
  113: "Felak",
  114: "Nâs",
}

export const HADITH_BOOK_LABELS_TR: Record<DailyHadithBookId, string> = {
  bukhari: 'Sahîh-i Buhârî',
  muslim: 'Sahîh-i Müslim',
  tirmidhi: 'Sünen-i Tirmizî',
  abudawud: 'Sünen-i Ebû Dâvûd',
  ibnmajah: 'Sünen-i İbn Mâce',
  malik: 'Muvattâ'
}

/**
 * 366 verified, self-contained Qur'an ayahs (interleaved across 81 surahs)
 * so every day of the year displays a distinct verse from quran.db.
 */
export const DAILY_AYAH_REFS: readonly (readonly [number, number])[] = [
  [114, 1], [37, 31], [74, 56], [34, 26], [71, 28], [31, 18], [68, 4], [28, 73], [65, 2], [25, 63],
  [62, 9], [22, 39], [59, 18], [19, 76], [56, 1], [93, 5], [16, 90], [13, 28], [50, 18], [10, 85],
  [47, 7], [7, 55], [44, 12], [4, 110], [41, 34], [38, 65], [35, 38], [72, 1], [32, 11], [69, 7],
  [29, 69], [66, 2], [103, 1], [26, 50], [63, 10], [23, 118], [60, 5], [97, 1], [20, 114], [57, 28],
  [94, 5], [17, 23], [14, 7], [51, 50], [11, 47], [48, 2], [8, 46], [45, 15], [5, 90], [42, 47],
  [79, 25], [2, 186], [39, 53], [76, 30], [36, 79], [110, 1], [33, 56], [30, 21], [67, 2], [104, 1],
  [27, 59], [64, 13], [24, 18], [61, 10], [21, 4], [58, 6], [18, 109], [55, 60], [15, 98], [52, 31],
  [89, 15], [12, 1], [49, 10], [86, 8], [9, 27], [46, 13], [83, 1], [6, 17], [43, 64], [3, 133],
  [40, 66], [114, 4], [37, 99], [34, 48], [31, 17], [68, 49], [28, 16], [65, 3], [25, 6], [62, 6],
  [22, 77], [59, 22], [19, 47], [56, 49], [16, 97], [13, 8], [50, 27], [10, 86], [47, 14], [7, 29],
  [44, 20], [4, 29], [41, 52], [38, 67], [35, 34], [72, 2], [32, 22], [29, 45], [66, 1], [26, 51],
  [63, 9], [23, 93], [20, 9], [94, 6], [17, 82], [14, 36], [11, 90], [48, 4], [8, 23], [45, 22],
  [5, 74], [42, 51], [2, 152], [39, 9], [76, 9], [36, 5], [33, 17], [30, 11], [67, 28], [27, 65],
  [64, 14], [24, 44], [21, 112], [58, 1], [18, 10], [55, 46], [15, 99], [89, 6], [12, 108], [49, 13],
  [86, 9], [9, 23], [46, 9], [6, 56], [43, 81], [3, 159], [40, 14], [114, 5], [34, 50], [31, 12],
  [68, 1], [28, 85], [65, 10], [25, 77], [62, 8], [22, 3], [59, 3], [19, 68], [56, 50], [16, 110],
  [13, 26], [10, 107], [47, 33], [7, 23], [4, 10], [41, 46], [38, 68], [72, 20], [32, 12], [29, 11],
  [26, 112], [23, 94], [20, 50], [17, 34], [14, 38], [11, 107], [48, 14], [8, 29], [45, 26], [5, 56],
  [42, 10], [2, 286], [39, 13], [76, 10], [36, 6], [33, 9], [30, 42], [67, 21], [27, 78], [24, 27],
  [21, 42], [18, 27], [15, 25], [89, 7], [12, 53], [49, 1], [9, 43], [46, 34], [6, 58], [3, 139],
  [40, 19], [114, 6], [34, 24], [68, 29], [28, 68], [25, 74], [22, 38], [59, 13], [19, 10], [16, 78],
  [13, 39], [10, 58], [7, 149], [4, 145], [41, 29], [38, 86], [72, 21], [32, 29], [29, 44], [26, 113],
  [23, 97], [20, 74], [17, 100], [14, 39], [11, 111], [8, 10], [5, 100], [2, 153], [39, 46], [76, 11],
  [36, 16], [33, 21], [30, 44], [67, 23], [27, 93], [24, 5], [21, 45], [18, 98], [15, 36], [89, 8],
  [12, 98], [49, 6], [9, 51], [6, 115], [3, 8], [40, 45], [34, 36], [68, 32], [28, 53], [25, 15],
  [22, 54], [19, 48], [16, 121], [13, 27], [10, 108], [7, 151], [4, 175], [41, 14], [38, 35], [72, 25],
  [29, 52], [26, 114], [23, 106], [20, 110], [17, 107], [14, 40], [11, 117], [8, 22], [5, 16], [2, 155],
  [39, 4], [76, 24], [36, 17], [33, 25], [67, 26], [27, 69], [24, 50], [21, 108], [15, 39], [12, 107],
  [49, 16], [9, 76], [6, 126], [3, 92], [40, 81], [34, 19], [28, 59], [25, 45], [22, 58], [16, 93],
  [13, 19], [10, 16], [7, 167], [4, 17], [38, 61], [72, 22], [26, 115], [23, 107], [20, 135], [17, 108],
  [14, 41], [11, 66], [8, 27], [5, 34], [2, 163], [39, 11], [36, 59], [33, 64], [67, 29], [27, 72],
  [15, 40], [12, 33], [49, 3], [9, 89], [6, 133], [3, 96], [40, 8], [34, 27], [28, 69], [25, 46],
  [22, 75], [16, 102], [13, 43], [10, 34], [7, 3], [4, 26], [72, 3], [23, 84], [20, 45], [17, 28],
  [14, 27], [11, 68], [8, 43], [5, 39], [2, 190], [39, 26], [36, 60], [33, 65], [67, 1], [12, 34],
  [9, 119], [6, 162], [3, 190], [40, 11], [34, 47], [28, 70], [25, 57], [16, 128], [10, 44], [7, 190],
  [4, 40], [17, 54], [14, 35], [11, 92], [8, 45], [5, 114], [2, 238], [39, 44], [36, 61], [33, 69],
  [67, 30], [12, 50], [9, 123], [6, 23], [3, 9], [40, 27],
]

/**
 * 366 verified Sahîh/Hasen hadiths from Sahîh-i Buhârî, Sahîh-i Müslim,
 * Tirmizî, Ebû Dâvûd, İbn Mâce and Muvattâ (deduplicated & interleaved)
 * so every day of the year displays a distinct prophetic saying from hadis.db.
 */
export const DAILY_HADITH_REFS: readonly (readonly [DailyHadithBookId, number])[] = [
  ['bukhari', 13], ['tirmidhi', 2307], ['bukhari', 5985], ['abudawud', 2130], ['bukhari', 6407], ['ibnmajah', 67],
  ['muslim', 2677], ['bukhari', 15], ['tirmidhi', 2891], ['malik', 467], ['bukhari', 1957], ['tirmidhi', 3466],
  ['bukhari', 6405], ['abudawud', 997], ['bukhari', 1417], ['ibnmajah', 274], ['muslim', 5921], ['bukhari', 6474],
  ['tirmidhi', 277], ['malik', 1547], ['bukhari', 3490], ['tirmidhi', 430], ['bukhari', 6014], ['abudawud', 1033],
  ['bukhari', 1442], ['ibnmajah', 813], ['muslim', 1757], ['bukhari', 5008], ['tirmidhi', 1520], ['malik', 1640],
  ['bukhari', 6335], ['tirmidhi', 2355], ['bukhari', 6413], ['abudawud', 1516], ['bukhari', 7331], ['ibnmajah', 919],
  ['muslim', 1768], ['bukhari', 7546], ['tirmidhi', 2702], ['malik', 1641], ['bukhari', 1302], ['tirmidhi', 3656],
  ['bukhari', 1549], ['abudawud', 1549], ['bukhari', 1773], ['ibnmajah', 1219], ['muslim', 3147], ['bukhari', 9],
  ['tirmidhi', 392], ['malik', 1811], ['bukhari', 1401], ['tirmidhi', 1975], ['bukhari', 1509], ['abudawud', 885],
  ['bukhari', 1947], ['ibnmajah', 2544], ['muslim', 5425], ['bukhari', 2000], ['tirmidhi', 2646], ['malik', 15],
  ['bukhari', 2566], ['tirmidhi', 3882], ['bukhari', 3673], ['abudawud', 5030], ['bukhari', 6021], ['ibnmajah', 3687],
  ['bukhari', 6092], ['tirmidhi', 181], ['malik', 228], ['bukhari', 6114], ['tirmidhi', 216], ['bukhari', 7364],
  ['abudawud', 61], ['bukhari', 7539], ['ibnmajah', 4213], ['bukhari', 7544], ['tirmidhi', 222], ['malik', 287],
  ['bukhari', 7563], ['tirmidhi', 225], ['bukhari', 1438], ['abudawud', 482], ['bukhari', 3671], ['ibnmajah', 58],
  ['bukhari', 6332], ['tirmidhi', 273], ['malik', 288], ['bukhari', 6359], ['tirmidhi', 310], ['bukhari', 6372],
  ['abudawud', 676], ['bukhari', 7276], ['ibnmajah', 66], ['bukhari', 7497], ['tirmidhi', 348], ['malik', 291],
  ['bukhari', 37], ['tirmidhi', 350], ['bukhari', 95], ['abudawud', 769], ['bukhari', 120], ['ibnmajah', 118],
  ['bukhari', 1439], ['tirmidhi', 467], ['malik', 388], ['bukhari', 1920], ['tirmidhi', 486], ['bukhari', 1928],
  ['abudawud', 820], ['bukhari', 1933], ['ibnmajah', 251], ['bukhari', 1939], ['tirmidhi', 543], ['malik', 560],
  ['bukhari', 1985], ['tirmidhi', 573], ['bukhari', 2001], ['abudawud', 1057], ['bukhari', 2005], ['ibnmajah', 889],
  ['bukhari', 2577], ['tirmidhi', 585], ['malik', 698], ['bukhari', 3520], ['tirmidhi', 728], ['bukhari', 3552],
  ['abudawud', 1250], ['bukhari', 3561], ['ibnmajah', 4225], ['bukhari', 3629], ['tirmidhi', 869], ['malik', 1001],
  ['bukhari', 3645], ['tirmidhi', 887], ['bukhari', 3656], ['abudawud', 1255], ['bukhari', 3657], ['ibnmajah', 69],
  ['bukhari', 3747], ['tirmidhi', 991], ['malik', 1083], ['bukhari', 4492], ['tirmidhi', 1007], ['bukhari', 4603],
  ['abudawud', 1271], ['bukhari', 4768], ['ibnmajah', 212], ['bukhari', 5053], ['tirmidhi', 1078], ['bukhari', 6034],
  ['tirmidhi', 1768], ['bukhari', 6095], ['abudawud', 1452], ['bukhari', 6104], ['ibnmajah', 287], ['bukhari', 6125],
  ['tirmidhi', 1842], ['bukhari', 6154], ['tirmidhi', 1883], ['bukhari', 6304], ['abudawud', 1536], ['bukhari', 6371],
  ['ibnmajah', 288], ['bukhari', 6488], ['tirmidhi', 2061], ['bukhari', 6546], ['tirmidhi', 2361], ['bukhari', 6552],
  ['abudawud', 1550], ['bukhari', 6566], ['ibnmajah', 399], ['bukhari', 6588], ['tirmidhi', 2515], ['bukhari', 7270],
  ['tirmidhi', 2525], ['bukhari', 7329], ['abudawud', 1676], ['bukhari', 7376], ['ibnmajah', 491], ['bukhari', 7474],
  ['tirmidhi', 2529], ['bukhari', 14], ['tirmidhi', 2539], ['bukhari', 28], ['abudawud', 2345], ['bukhari', 1901],
  ['ibnmajah', 690], ['bukhari', 1951], ['tirmidhi', 2618], ['bukhari', 1954], ['tirmidhi', 2903], ['bukhari', 3549],
  ['abudawud', 2600], ['bukhari', 3768], ['ibnmajah', 809], ['bukhari', 4522], ['tirmidhi', 3352], ['bukhari', 4836],
  ['tirmidhi', 3425], ['bukhari', 5038], ['abudawud', 3190], ['bukhari', 6012], ['ibnmajah', 810], ['bukhari', 6184],
  ['tirmidhi', 3497], ['bukhari', 6334], ['tirmidhi', 3543], ['bukhari', 6351], ['abudawud', 3253], ['bukhari', 6374],
  ['ibnmajah', 818], ['bukhari', 6378], ['tirmidhi', 3912], ['bukhari', 6464], ['tirmidhi', 156], ['bukhari', 6555],
  ['abudawud', 4033], ['bukhari', 7295], ['ibnmajah', 876], ['bukhari', 7471], ['tirmidhi', 393], ['bukhari', 7477],
  ['tirmidhi', 760], ['bukhari', 7551], ['abudawud', 4682], ['bukhari', 108], ['ibnmajah', 938], ['bukhari', 121],
  ['tirmidhi', 766], ['bukhari', 1899], ['tirmidhi', 780], ['bukhari', 1903], ['abudawud', 4795], ['bukhari', 1913],
  ['ibnmajah', 988], ['bukhari', 2591], ['tirmidhi', 1540], ['bukhari', 2621], ['tirmidhi', 1641], ['bukhari', 3501],
  ['abudawud', 4801], ['bukhari', 3512], ['ibnmajah', 1025], ['bukhari', 3513], ['tirmidhi', 1855], ['bukhari', 3514],
  ['tirmidhi', 1925], ['bukhari', 3537], ['abudawud', 4809], ['bukhari', 3538], ['ibnmajah', 1076], ['bukhari', 3545],
  ['tirmidhi', 2354], ['bukhari', 3563], ['tirmidhi', 2488], ['bukhari', 3599], ['abudawud', 4882], ['bukhari', 3630],
  ['ibnmajah', 1078], ['bukhari', 3714], ['tirmidhi', 2623], ['bukhari', 3719], ['tirmidhi', 2686], ['bukhari', 3750],
  ['abudawud', 4915], ['bukhari', 3751], ['ibnmajah', 1079], ['bukhari', 3752], ['tirmidhi', 2749], ['bukhari', 4659],
  ['tirmidhi', 2821], ['bukhari', 4923], ['abudawud', 5027], ['bukhari', 4957], ['ibnmajah', 1122], ['bukhari', 4973],
  ['tirmidhi', 2828], ['bukhari', 4979], ['tirmidhi', 3496], ['bukhari', 4995], ['abudawud', 5105], ['bukhari', 5034],
  ['ibnmajah', 1281], ['bukhari', 5040], ['tirmidhi', 3743], ['bukhari', 6145], ['tirmidhi', 3821], ['bukhari', 6170],
  ['abudawud', 5143], ['bukhari', 6172], ['ibnmajah', 1531], ['bukhari', 6179], ['tirmidhi', 3844], ['bukhari', 6181],
  ['tirmidhi', 3903], ['bukhari', 6188], ['abudawud', 5212], ['bukhari', 6192], ['ibnmajah', 1706], ['bukhari', 6456],
  ['tirmidhi', 3941], ['bukhari', 6462], ['tirmidhi', 39], ['bukhari', 6485], ['abudawud', 614], ['bukhari', 6504],
  ['ibnmajah', 2055], ['bukhari', 6508], ['tirmidhi', 101], ['bukhari', 6524], ['tirmidhi', 342], ['bukhari', 6531],
  ['abudawud', 672], ['bukhari', 6533], ['bukhari', 6575], ['tirmidhi', 503], ['bukhari', 6589], ['tirmidhi', 526],
  ['bukhari', 7278], ['abudawud', 1019], ['bukhari', 7296], ['bukhari', 7326], ['bukhari', 7334], ['bukhari', 7435],
  ['abudawud', 1050], ['bukhari', 7443], ['bukhari', 7495], ['bukhari', 7505], ['bukhari', 877], ['abudawud', 1191],
  ['bukhari', 113], ['bukhari', 1424], ['bukhari', 1437], ['bukhari', 1491], ['abudawud', 1534], ['bukhari', 1507],
  ['bukhari', 1906], ['bukhari', 1907], ['bukhari', 1914], ['abudawud', 1548], ['bukhari', 1924], ['bukhari', 1943],
  ['bukhari', 1944], ['bukhari', 1950], ['abudawud', 3057], ['bukhari', 1962], ['bukhari', 1971], ['bukhari', 1984],
  ['bukhari', 2007], ['abudawud', 3170], ['bukhari', 2582], ['bukhari', 2590], ['bukhari', 3498], ['bukhari', 3523],
  ['abudawud', 87], ['bukhari', 3557], ['abudawud', 189], ['abudawud', 190], ['abudawud', 197], ['abudawud', 472],
  ['abudawud', 521], ['abudawud', 576], ['abudawud', 624], ['abudawud', 694], ['abudawud', 800], ['abudawud', 841],
]

export const DAILY_WISDOM_FALLBACK: DailyWisdomFallback = {
  ayah: {
    ref: 'Tâhâ · 20:114',
    surah: 20,
    ayahNo: 114,
    ar: 'وَقُل رَّبِّ زِدْنِي عِلْمًا',
    tr: 'De ki: Rabbim! İlmimi artır.'
  },
  hadith: {
    ref: 'Sahîh-i Buhârî · No. 13',
    bookId: 'bukhari',
    hadithNo: 13,
    ar: 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ',
    tr: 'Hiçbiriniz kendisi için sevdiğini kardeşi için de sevmedikçe kâmil iman etmiş olmaz.'
  }
}

/**
 * Returns local calendar day number (switches cleanly at 00:00 local midnight).
 */
export function getLocalDayNumber(date: Date = new Date()): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000)
}

function positiveMod(value: number, mod: number): number {
  return ((value % mod) + mod) % mod
}

export function getDailyAyahRef(dayNumber: number, offset = 0): DailyAyahRef {
  const len = DAILY_AYAH_REFS.length
  const slot = positiveMod(dayNumber + offset, len)
  const [surah, ayah] = DAILY_AYAH_REFS[slot]
  const surahName = SURAH_NAMES_TR[surah] ?? `Sûre ${surah}`
  return {
    surah,
    ayah,
    surahName,
    ref: `${surahName} · ${surah}:${ayah}`,
    slot
  }
}

export function getDailyHadithRef(dayNumber: number, offset = 0): DailyHadithRef {
  const len = DAILY_HADITH_REFS.length
  const slot = positiveMod(dayNumber + offset, len)
  const [bookId, hadithNumber] = DAILY_HADITH_REFS[slot]
  const bookLabel = HADITH_BOOK_LABELS_TR[bookId]
  return {
    bookId,
    hadithNumber,
    bookLabel,
    ref: `${bookLabel} · No. ${hadithNumber}`,
    slot
  }
}

/**
 * Cycles through all 100 Mecelle articles using coprime stride 37
 * so consecutive days explore different fıkıh categories with zero repeats for 100 days.
 */
export function getDailyMecelleArticle(dayNumber: number, offset = 0): MecelleArticle {
  const len = MECELLE_100_ARTICLES.length
  const idx = positiveMod((dayNumber + offset) * 37, len)
  return MECELLE_100_ARTICLES[idx]
}
