import type { Ayah, TafsirEntry } from '../../../main/db/queries'

// ============================================================================
// 1. ZERO-REDUNDANCY TAFSIR LADDER (5 Ekol Penceresi + İkiz Birleştirme)
// ============================================================================

export interface TafsirTwinPair {
  key: string
  label: string
  author: string
  trId?: string
  arId?: string
  altTrId?: string // e.g., Elmalılı Orijinal vs Sade
  altTrLabel?: string
  note: string
}

export interface TafsirLadderWindow {
  id: 'oz' | 'rivayet' | 'belagat' | 'ahkam' | 'hikmet'
  step: number
  title: string
  subtitle: string
  badge: string
  sources: TafsirTwinPair[]
}

export const TAFSIR_LADDER_WINDOWS: TafsirLadderWindow[] = [
  {
    id: 'oz',
    step: 1,
    title: 'Öz & İskelet (Muhtasar)',
    subtitle: 'Âyetin temel manasını 1 dakikada berraklaştıran özlü izah',
    badge: '1. Adım',
    sources: [
      {
        key: 'celaleyn',
        label: 'Tefsîru’l-Celâleyn',
        author: 'Celâleddin el-Mahallî & es-Süyûtî',
        trId: 'tr-tefsir-celaleyn',
        arId: 'ar-tafsir-al-jalalayn',
        note: 'Kelime kelime veciz tefsir'
      },
      {
        key: 'muyassar',
        label: 'et-Tefsîru’l-Müyesser',
        author: 'Medine Kur’an Heyeti',
        arId: 'ar-tafsir-muyassar',
        note: 'Sade ve doğrudan Arapça açıklama'
      }
    ]
  },
  {
    id: 'rivayet',
    step: 2,
    title: 'Rivâyet & Selef Nakli',
    subtitle: 'Âyeti âyetle, sahîh hadislerle ve sahâbe-tâbiîn sözleriyle tefsir',
    badge: '2. Adım',
    sources: [
      {
        key: 'taberi',
        label: 'Câmiu’l-Beyân (Taberî)',
        author: 'İmam İbn Cerîr et-Taberî',
        trId: 'tr-tefsir-taberi',
        arId: 'ar-tafsir-al-tabari',
        note: 'Rivâyet tefsirinin kurucu ana kaynağı'
      },
      {
        key: 'ibn-kesir',
        label: 'Tefsîru’l-Kur’âni’l-Azîm (İbn Kesîr)',
        author: 'İbn Kesîr',
        trId: 'tr-tefsir-ibn-kesir',
        arId: 'ar-tafsir-ibn-kathir',
        note: 'Sahîh hadis ve âyet bağlantıları'
      },
      {
        key: 'durrul-mensur',
        label: 'ed-Dürrü’l-Mensûr',
        author: 'İmam es-Süyûtî',
        trId: 'tr-tefsir-durrul-mensur',
        arId: 'al-durr-al-manthur',
        note: 'Geniş me’sûr rivayet arşivi'
      }
    ]
  },
  {
    id: 'belagat',
    step: 3,
    title: 'Dil, Belâgat & İ’râb',
    subtitle: 'Neden bu kelime seçildi, edebî mucize ve nahiv incelikleri',
    badge: '3. Adım',
    sources: [
      {
        key: 'kessaf',
        label: 'el-Keşşâf',
        author: 'Zemahşerî',
        trId: 'tr-tefsir-kessaf',
        arId: 'al-kashshaf-al-zamakhshari',
        note: 'Kur’an belâgati ve edebî tahlil'
      },
      {
        key: 'ibn-asur',
        label: 'et-Tahrîr ve’t-Tenvîr',
        author: 'İbn Âşûr',
        arId: 'ar-tafsir-ibn-ashur',
        note: 'Sûre bütünlüğü, maksat ve belâgat'
      },
      {
        key: 'ebussuud',
        label: 'İrşâdü’l-Akli’s-Selîm',
        author: 'Şeyhülislâm Ebüssuûd Efendi',
        trId: 'tr-tefsir-ebussuud',
        arId: 'tafsir-abi-al-su-ood',
        note: 'Osmanlı belâgat ve tefsir zirvesi'
      },
      {
        key: 'nesefi',
        label: 'Medârikü’t-Tenzîl',
        author: 'İmam en-Nesefî',
        trId: 'tr-tefsir-nesefi',
        arId: 'tafsir-al-nasafi',
        note: 'Ehl-i Sünnet / Hanefî dil ve veciz izah'
      }
    ]
  },
  {
    id: 'ahkam',
    step: 4,
    title: 'Ahkâm, Fıkıh & İtikad',
    subtitle: 'Âyetten çıkarılan şer’î hükümler, Hanefî/Mâtürîdî ve kelâmî tahlil',
    badge: '4. Adım',
    sources: [
      {
        key: 'kurtubi',
        label: 'el-Câmi’ li-Ahkâmi’l-Kur’ân (Kurtubî)',
        author: 'İmam Kurtubî',
        trId: 'tr-tefsir-kurtubi',
        arId: 'ar-tafseer-al-qurtubi',
        note: 'Fıkhî ahkâm ve mesele tahlili'
      },
      {
        key: 'maturidi',
        label: 'Te’vîlâtü’l-Kur’ân',
        author: 'İmam Ebû Mansûr el-Mâtürîdî',
        arId: 'ar-tafsir-maturidi',
        note: 'Hanefî-Mâtürîdî itikad ve fıkıh bakışı'
      },
      {
        key: 'razi',
        label: 'Mefâtîhu’l-Gayb (Tefsîr-i Kebîr)',
        author: 'Fahreddin er-Râzî',
        trId: 'tr-tefsir-fahreddin-razi',
        arId: 'tafsir-al-razi',
        note: 'Derin aklî, kelâmî ve münâsebet tahlili'
      }
    ]
  },
  {
    id: 'hikmet',
    step: 5,
    title: 'Türkçe Derin İzah & İşârî Hikmet',
    subtitle: 'Türkçe klasik şerh, manevî/tasavvufî incelikler ve çağdaş tefekkür',
    badge: '5. Adım',
    sources: [
      {
        key: 'elmalili',
        label: 'Hak Dîni Kur’an Dili (Elmalılı)',
        author: 'Elmalılı Muhammed Hamdi Yazır',
        trId: 'tr-tefsir-elmalili-sade',
        altTrId: 'tr-tefsir-elmalili-orijinal',
        altTrLabel: 'Orijinal Dil',
        note: 'Türkçe tefsir külliyatının şaheseri'
      },
      {
        key: 'ruhul-beyan',
        label: 'Rûhu’l-Beyân',
        author: 'İsmâil Hakkı Bursevî',
        trId: 'tr-tefsir-ruhul-beyan',
        note: 'İşârî, tasavvufî ve hikmetli izah'
      },
      {
        key: 'besair',
        label: 'Besâiru’l-Kur’ân',
        author: 'Ali Küçük',
        trId: 'tr-tefsir-besair',
        note: 'Akıcı, hayata dönük Türkçe ders'
      },
      {
        key: 'tefhim',
        label: 'Tefhîmu’l-Kur’ân',
        author: 'Mevdûdî',
        trId: 'tr-tefsir-tefhim',
        note: 'Tarihsel bağlam ve sûre teması'
      }
    ]
  }
]

// ============================================================================
// 2. PARAGRAPH-LEVEL NOVELTY DIFF (Tefsirlerdeki Benzer Nakilleri Katlama)
// ============================================================================

export interface NoveltyParagraph {
  text: string
  repeatedFrom: string | null
  overlapRatio: number
}

export function cleanTafsirText(raw: string): string {
  return raw
    .replace(/\[\[[^\]]*\]\]/g, '')
    .replace(/PageV\d+P\d+/gi, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function normalizeForShingle(text: string): string[] {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2)
}

function makeShingles(words: string[], n = 4): Set<string> {
  const out = new Set<string>()
  if (words.length < n) {
    if (words.length >= 2) out.add(words.join(' '))
    return out
  }
  for (let i = 0; i <= words.length - n; i++) {
    out.add(words.slice(i, i + n).join(' '))
  }
  return out
}

export function computeNoveltyParagraphs(
  orderedEntries: { label: string; entry: TafsirEntry }[],
  threshold = 0.38
): Map<string, NoveltyParagraph[]> {
  const result = new Map<string, NoveltyParagraph[]>()
  const seenShingles = new Map<string, string>() // shingle -> first source label

  for (const { label, entry } of orderedEntries) {
    const cleaned = cleanTafsirText(entry.text)
    const rawParas = cleaned
      .split(/\n+/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0)

    const outParas: NoveltyParagraph[] = []
    const newShinglesForThisSource: string[] = []

    for (const para of rawParas) {
      const words = normalizeForShingle(para)
      const shingles = makeShingles(words, 4)

      if (shingles.size >= 4 && seenShingles.size > 0) {
        const hitCounts = new Map<string, number>()
        let totalHits = 0
        for (const sh of shingles) {
          const owner = seenShingles.get(sh)
          if (owner && owner !== label) {
            totalHits++
            hitCounts.set(owner, (hitCounts.get(owner) ?? 0) + 1)
          }
        }
        const ratio = totalHits / shingles.size
        if (ratio >= threshold) {
          let topOwner = ''
          let topCount = 0
          for (const [owner, c] of hitCounts) {
            if (c > topCount) {
              topCount = c
              topOwner = owner
            }
          }
          outParas.push({ text: para, repeatedFrom: topOwner || 'önceki tefsir', overlapRatio: ratio })
          continue
        }
      }

      outParas.push({ text: para, repeatedFrom: null, overlapRatio: 0 })
      for (const sh of shingles) {
        newShinglesForThisSource.push(sh)
      }
    }

    for (const sh of newShinglesForThisSource) {
      if (!seenShingles.has(sh)) {
        seenShingles.set(sh, label)
      }
    }

    result.set(entry.source_id, outParas)
  }

  return result
}

// ============================================================================
// 3. MORPHOLOGY / GRAMMAR TURKISH HUMANIZER (Sarf & Nahiv)
// ============================================================================

const POS_TR: Record<string, string> = {
  N: 'İsim',
  PN: 'Özel İsim',
  V: 'Fiil',
  P: 'Harf / Edat',
  ADJ: 'Sıfat',
  PRON: 'Zamir',
  DEM: 'İşaret İsmi',
  REL: 'İsm-i Mevsûl',
  CONJ: 'Atıf Harfi',
  NEG: 'Nefiy Harfi',
  INTG: 'İstifham (Soru)',
  COND: 'Şart Edatı',
  T: 'Zaman Zarfı',
  LOC: 'Mekân Zarfı',
  DET: 'Harf-i Ta‘rîf (El)',
  PREP: 'Harf-i Cer',
  ACC: 'Nasb Edatı'
}

const ROMAN_FORM: Record<string, string> = {
  '1': 'I. Bab (Sülâsî Mücerred)',
  '2': 'II. Bab (Tef‘îl)',
  '3': 'III. Bab (Mufâale)',
  '4': 'IV. Bab (İf‘âl)',
  '5': 'V. Bab (Tefa‘‘ul)',
  '6': 'VI. Bab (Tefâul)',
  '7': 'VII. Bab (İnfiâl)',
  '8': 'VIII. Bab (İftiâl)',
  '9': 'IX. Bab (İf‘ilâl)',
  '10': 'X. Bab (İstif‘âl)'
}

export function formatMorphologyTr(pos?: string | null, features?: string | null): string {
  const parts: string[] = []
  if (pos && POS_TR[pos]) parts.push(POS_TR[pos])
  else if (pos) parts.push(pos)

  if (features) {
    const tokens = features.split('|')
    for (const tok of tokens) {
      if (tok === 'PERF') parts.push('Mâzî (Geçmiş)')
      else if (tok === 'IMPF') parts.push('Muzâri (Şimdiki/Geniş)')
      else if (tok === 'IMPV') parts.push('Emir')
      else if (tok === 'PASS') parts.push('Meçhûl (Edilgen)')
      else if (tok === 'ACT_PCPL') parts.push('İsm-i Fâil')
      else if (tok === 'PASS_PCPL') parts.push('İsm-i Mef‘ûl')
      else if (tok === 'NOM') parts.push('Merfû‘ (Ötre)')
      else if (tok === 'ACC') parts.push('Mansûb (Üstün)')
      else if (tok === 'GEN') parts.push('Mecrûr (Esre)')
      else if (tok === 'JUS') parts.push('Meczûm')
      else if (tok === 'SUBJ') parts.push('Mansûb (Muzâri)')
      else if (tok === 'INDEF') parts.push('Nekre (Belirsiz)')
      else if (tok === 'F') parts.push('Müennes')
      else if (tok === 'M') parts.push('Müzekker')
      else if (tok === 'P') parts.push('Çoğul')
      else if (tok === 'D') parts.push('Tesniye (İkil)')
      else if (tok.startsWith('VF:')) {
        const form = tok.slice(3)
        if (ROMAN_FORM[form]) parts.push(ROMAN_FORM[form])
      } else if (/^[123][MF]?[SPD]$/.test(tok)) {
        const person = tok[0] === '1' ? 'Mütekellim (1. şahıs)' : tok[0] === '2' ? 'Muhâtab (2. şahıs)' : 'Gâib (3. şahıs)'
        const num = tok.endsWith('P') ? 'Çoğul' : tok.endsWith('D') ? 'İkil' : 'Tekil'
        parts.push(`${person} ${num}`)
      }
    }
  }

  return Array.from(new Set(parts)).join(' · ') || 'Genel'
}

// ============================================================================
// 4. SURAH LETTER FREQUENCY & RHYTHM (Harf & Fâsıla Analizi)
// ============================================================================

const ARABIC_ALPHABET = [
  'ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص',
  'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي'
]

export interface SurahLetterStats {
  totalAyahs: number
  totalWords: number
  totalLetters: number
  avgWordsPerAyah: number
  shortestAyah: { ayah: number; words: number } | null
  longestAyah: { ayah: number; words: number } | null
  letters: { letter: string; count: number; percent: number }[]
  topFasila: { letter: string; count: number }[]
}

function normalizeLetter(ch: string): string | null {
  if ('أإآٱ'.includes(ch)) return 'ا'
  if (ch === 'ة') return 'ه'
  if (ch === 'ى' || ch === 'ئ') return 'ي'
  if (ch === 'ؤ') return 'و'
  if (ARABIC_ALPHABET.includes(ch)) return ch
  return null
}

export function computeSurahLetterStats(ayahs: Ayah[]): SurahLetterStats {
  const counts = new Map<string, number>()
  for (const l of ARABIC_ALPHABET) counts.set(l, 0)

  const fasilaCounts = new Map<string, number>()
  let totalWords = 0
  let totalLetters = 0
  let shortestAyah: { ayah: number; words: number } | null = null
  let longestAyah: { ayah: number; words: number } | null = null

  for (const a of ayahs) {
    const raw = a.text_simple || a.text_uthmani || ''
    const words = raw.trim().split(/\s+/).filter(Boolean)
    const wc = words.length
    totalWords += wc
    if (!shortestAyah || wc < shortestAyah.words) shortestAyah = { ayah: a.ayah, words: wc }
    if (!longestAyah || wc > longestAyah.words) longestAyah = { ayah: a.ayah, words: wc }

    let lastLetter: string | null = null
    for (const ch of raw) {
      const norm = normalizeLetter(ch)
      if (norm) {
        counts.set(norm, (counts.get(norm) ?? 0) + 1)
        totalLetters++
        lastLetter = norm
      }
    }
    if (lastLetter) {
      fasilaCounts.set(lastLetter, (fasilaCounts.get(lastLetter) ?? 0) + 1)
    }
  }

  const letters = ARABIC_ALPHABET.map((letter) => {
    const count = counts.get(letter) ?? 0
    return {
      letter,
      count,
      percent: totalLetters > 0 ? Math.round((count / totalLetters) * 1000) / 10 : 0
    }
  }).sort((a, b) => b.count - a.count)

  const topFasila = Array.from(fasilaCounts.entries())
    .map(([letter, count]) => ({ letter, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)

  return {
    totalAyahs: ayahs.length,
    totalWords,
    totalLetters,
    avgWordsPerAyah: ayahs.length > 0 ? Math.round((totalWords / ayahs.length) * 10) / 10 : 0,
    shortestAyah,
    longestAyah,
    letters,
    topFasila
  }
}

// ============================================================================
// 5. SURAH STUDY CAMP PERSISTENCE (1 Hafta / 1 Ay / Serbest Tempo Takibi)
// ============================================================================

export type CampPlanDays = 0 | 7 | 14 | 30

export interface SurahCampRecord {
  surah: number
  planDays: CampPlanDays
  startedAt: string
  completedAyahs: number[]
  completedHadiths: string[]
  completedWords: string[]
  completedWindows: string[]
  notes: string
  finishedAt?: string
}

export interface SurahCampsStore {
  activeSurah: number | null
  camps: Record<string, SurahCampRecord>
}

export const SURAH_CAMPS_SETTING_KEY = 'sure_calis:camps_v1'

export function parseSurahCamps(raw: string | null): SurahCampsStore {
  if (!raw) return { activeSurah: null, camps: {} }
  try {
    const parsed = JSON.parse(raw) as Partial<SurahCampsStore>
    return {
      activeSurah: typeof parsed.activeSurah === 'number' ? parsed.activeSurah : null,
      camps: parsed.camps && typeof parsed.camps === 'object' ? parsed.camps : {}
    }
  } catch {
    return { activeSurah: null, camps: {} }
  }
}

export function createDefaultCamp(surah: number, planDays: CampPlanDays = 30): SurahCampRecord {
  return {
    surah,
    planDays,
    startedAt: new Date().toISOString(),
    completedAyahs: [],
    completedHadiths: [],
    completedWords: [],
    completedWindows: [],
    notes: ''
  }
}

export function computeTodayTargetRange(
  camp: SurahCampRecord,
  totalAyahs: number,
  now = new Date()
): { dayIndex: number; fromAyah: number; toAyah: number } | null {
  if (!camp.planDays || camp.planDays <= 0 || totalAyahs <= 0) return null
  const start = new Date(camp.startedAt)
  const diffMs = Math.max(0, now.getTime() - start.getTime())
  const dayIndex = Math.min(camp.planDays, Math.floor(diffMs / 86400000) + 1)
  const perDay = Math.ceil(totalAyahs / camp.planDays)
  const fromAyah = Math.min(totalAyahs, (dayIndex - 1) * perDay + 1)
  const toAyah = Math.min(totalAyahs, dayIndex * perDay)
  return { dayIndex, fromAyah, toAyah }
}
