import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  ArabicPhraseTranslation,
  AyahHadithCrossLink,
  DictionaryMatch,
  Hadith,
  HadithBook,
  HadithNarrator,
  HadithPage,
  HadithSection,
  HadithTakhrij,
  HadithTakhrijMatch,
  MufredatEntry,
  NawawiHadith,
  RiyadusSalihinHadith
} from '../../../main/db/queries'
import { normalizeArabic } from '../../../main/db/arabicNormalize'
import { stripArabicAffixes } from './BookReader'
import { NotesBookmark } from './NotesBookmark'
import { HadithCommentary } from './HadithCommentary'
import { AyahHadithMatrix } from './AyahHadithMatrix'
import { formatIsnadHadith } from '../utils/isnadCitation'
import { ShareCardModal, type ShareCardData } from './ShareCardModal'
import { classifyHadithGrade } from '../utils/hadithAnalyzer'

function InteractiveHadithArabicText({
  text,
  contextTr,
  onSelect
}: {
  text: string
  contextTr?: string | null
  onSelect: (selectedText: string, contextText?: string) => void
}): React.JSX.Element {
  const hasArabic = /[\u0600-\u06FF]/.test(text)
  const tokens = useMemo(() => {
    if (!hasArabic) return [text]
    return text.split(/(\s+|[،.؛:!؟()«»""]+)/)
  }, [text, hasArabic])

  const contextPayload = contextTr ? `${text}|||${contextTr}` : undefined

  if (!hasArabic) {
    return <span>{text}</span>
  }

  return (
    <span
      onMouseUp={() => {
        if (typeof window === 'undefined' || !window.getSelection) return
        const sel = window.getSelection()?.toString().trim() ?? ''
        if (sel.length >= 3 && /[\u0600-\u06FF]/.test(sel) && /\s/.test(sel)) {
          onSelect(sel, contextPayload)
        }
      }}
    >
      {tokens.map((token, i) => {
        const isWord = /[\u0600-\u06FF]/.test(token) && token.trim().length > 0
        if (!isWord) return token
        return (
          <span
            key={i}
            onClick={() => {
              const sel =
                typeof window !== 'undefined' && window.getSelection
                  ? window.getSelection()?.toString().trim() ?? ''
                  : ''
              if (sel.length >= 3 && /\s/.test(sel)) return
              onSelect(token, contextPayload)
            }}
            className="cursor-pointer rounded-xs px-0.5 transition hover:bg-amber-400/30 dark:hover:bg-amber-500/25 hover:text-rubric-800 dark:hover:text-amber-200 selection:bg-amber-300/70 dark:selection:bg-amber-700/60"
            title="Kelime manası için tıkla veya cümle meali için fareyle seç"
          >
            {token}
          </span>
        )
      })}
    </span>
  )
}

const HADITH_TRANSLATION_PROMPT =
  'Sen Arapça-Türkçe hadis metni çevirmenisin. Verilen Arapça hadisi anlamı koruyarak akıcı Türkçeye çevir. ' +
  'Sadece Türkçe çeviriyi ver; açıklama, hüküm, kaynak veya yeni bilgi ekleme.'

export interface HadithGoTo {
  bookId: string
  hadithNumber: number
}

interface HadithReaderProps {
  goTo?: HadithGoTo | null
  onGoToAyah?: (surah: number, ayah: number) => void
}

const HADITH_SECTION_TR_MAP: Record<string, string> = {
  'revelation': "Vahyin Başlangıcı (Kitâbü Bed'i'l-Vahy)",
  'belief': "İman Kitabı (Kitâbü'l-Îmân)",
  'faith': "İman Kitabı (Kitâbü'l-Îmân)",
  'the book of faith': "İman Kitabı (Kitâbü'l-Îmân)",
  'knowledge': "İlim Kitabı (Kitâbü'l-İlim)",
  'the book of knowledge': "İlim Kitabı (Kitâbü'l-İlim)",
  "ablutions (wudu')": "Abdest Kitabı (Kitâbü'l-Vudû)",
  'purification': "Tahâret Kitabı (Kitâbü't-Tahâre)",
  'the book of purification': "Tahâret Kitabı (Kitâbü't-Tahâre)",
  'bathing (ghusl)': "Gusül Kitabı (Kitâbü'l-Gusl)",
  'menstrual periods': "Hayız Kitabı (Kitâbü'l-Hayz)",
  'rubbing hands and feet with dust (tayammum)': "Teyemmüm Kitabı (Kitâbü't-Teyemmüm)",
  'prayers (salat)': "Namaz Kitabı (Kitâbü's-Salât)",
  'the book of prayers': "Namaz Kitabı (Kitâbü's-Salât)",
  'prayer': "Namaz Kitabı (Kitâbü's-Salât)",
  'times of the prayers': "Namaz Vakitleri (Kitâbü Mevâkîti's-Salât)",
  'call to prayers (adhan)': "Ezan Kitabı (Kitâbü'l-Ezân)",
  'friday prayer': "Cuma Namazı (Kitâbü'l-Cum'a)",
  'fear prayer': "Korku Namazı (Kitâbü Salâti'l-Havf)",
  'the two festivals (eids)': "Bayram Namazları (Kitâbü'l-Îdeyn)",
  'witr prayer': "Vitir Namazı (Kitâbü'l-Vitr)",
  'invoking allah for rain (istisqaa)': "Yağmur Duası (Kitâbü'l-İstiskâ)",
  'eclipses': "Küsûf ve Hüsûf Namazı (Kitâbü'l-Küsûf)",
  'prostration during recital of qur\'an': "Tilâvet Secdesi (Kitâbü Sücûdi'l-Kur'ân)",
  'shortening the prayers (at-taqseer)': "Seferî Namaz / Kasr-ı Salât (Kitâbü Taksîri's-Salât)",
  'prayer at night (tahajjud)': "Teheccüd / Gece Namazı (Kitâbü't-Teheccüd)",
  "funerals (al-janaa'iz)": "Cenâiz Kitabı (Kitâbü'l-Cenâiz)",
  'obligatory charity tax (zakat)': "Zekât Kitabı (Kitâbü'z-Zekât)",
  'zakat': "Zekât Kitabı (Kitâbü'z-Zekât)",
  'the book of zakat': "Zekât Kitabı (Kitâbü'z-Zekât)",
  'hajj (pilgrimage)': "Hac Kitabı (Kitâbü'l-Hac)",
  'the book of pilgrimage': "Hac Kitabı (Kitâbü'l-Hac)",
  '`umrah (minor pilgrimage)': "Umre Kitabı (Kitâbü'l-Umre)",
  'fasting': "Oruç Kitabı (Kitâbü's-Savm)",
  'the book of fasting': "Oruç Kitabı (Kitâbü's-Sıyâm)",
  'praying at night in ramadan (taraweeh)': "Terâvih Namazı (Kitâbü Salâti't-Terâvîh)",
  "retiring to a mosque for remembrance of allah (i'tikaf)": "İ'tikâf Kitabı (Kitâbü'l-İ'tikâf)",
  'sales and trade': "Büyû' / Alışveriş Kitabı (Kitâbü'l-Büyû')",
  'the book of transactions': "Muâmelât ve Alışveriş Kitabı (Kitâbü'l-Büyû')",
  'partnership': "Şirket / Ortaklık Kitabı (Kitâbü'ş-Şerike)",
  'mortgaging': "Rehin Kitabı (Kitâbü'r-Rehn)",
  'representation, authorization, business by proxy': "Vekâlet Kitabı (Kitâbü'l-Vekâle)",
  'agriculture': "Ziraat ve Müzâraa Kitabı (Kitâbü'l-Hars ve'l-Müzâraa)",
  'distribution of water': "Müsâkât ve Su Paylaşımı (Kitâbü'l-Müsâkât)",
  'loans, payment of loans, freezing of property, bankruptcy': "İstikrâz, Borçlar ve İflas (Kitâbü'l-İstikrâz)",
  'lost things picked up by someone (luqatah)': "Lukata / Buluntu Eşya (Kitâbü'l-Lukata)",
  'oppressions': "Mezâlim ve Gasp Kitabı (Kitâbü'l-Mezâlim)",
  'gifts': "Hibe ve Hediyeler Kitabı (Kitâbü'l-Hibe)",
  'witnesses': "Şehâdât / Şahitlik Kitabı (Kitâbü'ş-Şehâdât)",
  'peacemaking': "Sulh Kitabı (Kitâbü's-Sulh)",
  'conditions': "Şartlar Kitabı (Kitâbü'ş-Şurût)",
  'wills and testaments (wasaayaa)': "Vasiyetler Kitabı (Kitâbü'l-Vesâyâ)",
  'fighting for the cause of allah (jihaad)': "Cihad ve Siyer Kitabı (Kitâbü'l-Cihâd ve's-Siyer)",
  'one-fifth of booty to the cause of allah (khumus)': "Humus ve Ganimetler (Kitâbü Farzi'l-Humus)",
  'jizyah and stoppage of war': "Cizye ve Mütareke (Kitâbü'l-Cizye)",
  'beginning of creation': "Yaratılışın Başlangıcı (Kitâbü Bed'i'l-Halk)",
  'prophets': "Enbiyâ / Peygamberler Tarihi (Kitâbü Ehâdîsi'l-Enbiyâ)",
  'virtues and merits of the prophet (pbuh) and his companions': "Menâkıb / Peygamberimiz ve Ashâbının Faziletleri",
  'companions of the prophet': "Fedâilü's-Sahâbe / Sahâbenin Faziletleri",
  'merits of the helpers in madinah (ansaar)': "Ensâr'ın Menkıbeleri (Menâkıbü'l-Ensâr)",
  'military expeditions led by the prophet (pbuh) (al-maghaazi)': "Megâzî ve Gazveler Kitabı (Kitâbü'l-Megâzî)",
  'prophetic commentary on the qur\'an (tafseer of the prophet (pbuh))': "Tefsir Kitabı (Kitâbü't-Tefsîr)",
  'virtues of the qur\'an': "Kur'ân'ın Faziletleri (Kitâbü Fedâili'l-Kur'ân)",
  'wedlock, marriage (nikaah)': "Nikâh Kitabı (Kitâbü'n-Nikâh)",
  'the book of marriage': "Nikâh Kitabı (Kitâbü'n-Nikâh)",
  'divorce': "Talâk / Boşanma Kitabı (Kitâbü't-Talâk)",
  'the book of divorce': "Talâk / Boşanma Kitabı (Kitâbü't-Talâk)",
  'supporting the family': "Nafakalar Kitabı (Kitâbü'n-Nefakât)",
  'food, meals': "Et'ime / Yiyecekler Kitabı (Kitâbü'l-Et'ime)",
  'sacrifice on occasion of birth (`aqiqa)': "Akîka Kitabı (Kitâbü'l-Akîka)",
  'hunting, slaughtering': "Av ve Zebâih Kitabı (Kitâbü'z-Zebâih ve's-Sayd)",
  'al-adha festival sacrifice (adaahi)': "Kurban Kitabı (Kitâbü'l-Edâhî)",
  'drinks': "Eşribe / İçecekler Kitabı (Kitâbü'l-Eşribe)",
  'patients': "Hastalar ve Ziyareti Kitabı (Kitâbü'l-Merdâ)",
  'medicine': "Tıbb-ı Nebevî Kitabı (Kitâbü't-Tıb)",
  'dress': "Libâs / Giyim Kuşam Kitabı (Kitâbü'l-Libâs)",
  'good manners and form (al-adab)': "Edeb ve Ahlâk Kitabı (Kitâbü'l-Edeb)",
  'asking permission': "İsti'zân ve Selâm Kitabı (Kitâbü'l-İsti'zân)",
  'invocations': "Dualar ve Zikirler Kitabı (Kitâbü'd-Deavât)",
  'to make the heart tender (ar-riqaq)': "Rikâk ve Zühd Kitabı (Kitâbü'r-Rikâk)",
  'divine will (al-qadar)': "Kader Kitabı (Kitâbü'l-Kader)",
  'oaths and vows': "Yeminler ve Adaklar (Kitâbü'l-Eymân ve'n-Nüzûr)",
  'expiation for unfulfilled oaths': "Yemin Kefâretleri (Kitâbü Keffârâti'l-Eymân)",
  "laws of inheritance (al-faraa'id)": "Ferâiz / Miras Hukuku (Kitâbü'l-Ferâiz)",
  'limits and punishments set by allah (hudood)': "Hudûd ve Cezalar (Kitâbü'l-Hudûd)",
  'blood money (ad-diyat)': "Diyetler Kitabı (Kitâbü'd-Diyât)",
  'dealing with apostates': "İrtidad ve Mürtedlerin Hükmü (Kitâbü İstitâbeti'l-Mürteddîn)",
  'interpretation of dreams': "Rüya Tabirleri Kitabı (Kitâbü't-Ta'bîr)",
  'afflictions and the end of the world': "Fiten ve Kıyamet Alametleri (Kitâbü'l-Fiten)",
  'judgments (ahkaam)': "Ahkâm ve Yargı Kitabı (Kitâbü'l-Ahkâm)",
  'wishes': "Temennî Kitabı (Kitâbü't-Temennî)",
  'accepting information given by a truthful person': "Haber-i Vâhid (Kitâbü Ahbâri'l-Âhâd)",
  "holding fast to the qur'an and sunnah": "Kur'ân ve Sünnete Sarılmak (Kitâbü'l-İ'tisâm bi'l-Kitâb ve's-Sünne)",
  'oneness, uniqueness of allah (tawheed)': "Tevhîd Kitabı (Kitâbü't-Tevhîd)"
}

export function formatHadithSectionTitle(name?: string | null, nameTr?: string | null): string {
  if (nameTr && nameTr.trim()) {
    return nameTr.trim()
  }
  const raw = (name ?? '').trim()
  if (!raw) return ''
  const lookup = HADITH_SECTION_TR_MAP[raw.toLowerCase()]
  return lookup ?? raw
}

interface SegmentedHadith {
  sanad: string | null
  matn: string
}

function segmentArabicHadith(text: string): SegmentedHadith {
  if (!text || text.length < 35) return { sanad: null, matn: text }

  // 1. Quoted Prophet speech in chevrons « ... »
  const chevronStart = text.indexOf('«')
  const chevronEnd = text.lastIndexOf('»')
  if (chevronStart > 15 && chevronEnd > chevronStart) {
    const sanad = text.substring(0, chevronStart).trim()
    const matn = text.substring(chevronStart + 1, chevronEnd).trim()
    const trailing = text.substring(chevronEnd + 1).trim()
    return {
      sanad,
      matn: trailing ? `${matn} (${trailing})` : matn
    }
  }

  // 2. Attribution pivot phrases (normalized check)
  const normalized = text.replace(/[\u064B-\u065F\u0670]/g, '')
  const pivotPhrases = [
    'قال رسول الله صلى الله عليه وسلم :',
    'قال رسول الله صلى الله عليه وسلم:',
    'قال رسول الله صلى الله عليه وسلم',
    'سمعت رسول الله صلى الله عليه وسلم يقول :',
    'سمعت رسول الله صلى الله عليه وسلم يقول:',
    'سمعت رسول الله صلى الله عليه وسلم يقول',
    'عن النبي صلى الله عليه وسلم قال :',
    'عن النبي صلى الله عليه وسلم قال:',
    'عن النبي صلى الله عليه وسلم قال',
    'أن رسول الله صلى الله عليه وسلم قال :',
    'أن رسول الله صلى الله عليه وسلم قال:',
    'أن رسول الله صلى الله عليه وسلم قال'
  ]

  for (const phrase of pivotPhrases) {
    const pNorm = phrase.replace(/[\u064B-\u065F\u0670]/g, '')
    const idx = normalized.indexOf(pNorm)
    if (idx > 15) {
      let origIdx = 0
      let normCount = 0
      const targetNormEnd = idx + pNorm.length
      while (origIdx < text.length && normCount < targetNormEnd) {
        if (!/[\u064B-\u065F\u0670]/.test(text[origIdx])) {
          normCount++
        }
        origIdx++
      }
      if (origIdx > 0 && origIdx < text.length - 10) {
        return {
          sanad: text.substring(0, origIdx).trim(),
          matn: text.substring(origIdx).trim()
        }
      }
    }
  }

  return { sanad: null, matn: text }
}

interface ParsedNarratorNode {
  name: string
  nameAr?: string
  generation?: string
  reliability?: string
  deathYear?: string | null
  matchedNarrator?: HadithNarrator | null
}

function parseIsnadChain(
  sanadText: string,
  bookTitle: string | null,
  knownNarrators: HadithNarrator[]
): ParsedNarratorNode[] {
  const nodes: ParsedNarratorNode[] = [
    {
      name: bookTitle || 'Musannif (İmam)',
      generation: 'Musannif',
      reliability: 'İmam & Muhaddis'
    }
  ]

  const cleaned = sanadText.replace(/[«»"'\d]/g, '').trim()
  const rawSegments = cleaned
    .split(/(?:حَدَّثَنَا|حَدَّثَنِي|أَخْبَرَنَا|أَخْبَرَنِي|أَنْبَأَنَا|عَنْ|عَنِ|سَمِعْتُ|سَمِعَ|قَالَ|أَنَّ|أَنَّهُ)\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3 && !s.match(/^(رسول|النبي|النَّبِيِّ|رَسُولَ|رَسُولُ|صلى|عليه|وسلم)/))

  for (const seg of rawSegments) {
    const normSeg = seg.replace(/[\u064B-\u065F\u0670]/g, '').trim()
    let matched: HadithNarrator | null = null
    for (const n of knownNarrators) {
      const normNAr = n.name_ar.replace(/[\u064B-\u065F\u0670]/g, '').trim()
      if (normSeg.includes(normNAr) || normNAr.includes(normSeg)) {
        matched = n
        break
      }
    }

    nodes.push({
      name: matched ? matched.name_tr : seg,
      nameAr: seg,
      generation: matched ? matched.generation : undefined,
      reliability: matched ? matched.reliability_grade : undefined,
      deathYear: matched ? matched.death_year_ah : undefined,
      matchedNarrator: matched
    })
  }

  nodes.push({
    name: 'Hz. Muhammed (s.a.v.) ﷺ',
    nameAr: 'رَسُولُ اللَّهِ ﷺ',
    generation: 'Nübüvvet',
    reliability: 'Masûm & Vahiy Kaynağı'
  })

  return nodes
}

export function HadithReader({ goTo, onGoToAyah }: HadithReaderProps = {}): React.JSX.Element {
  const [books, setBooks] = useState<HadithBook[]>([])
  const [view, setView] = useState<'browse' | 'nawawi' | 'riyad' | 'narrators' | 'flashcard' | 'cross_matrix' | 'search'>('browse')
  const [searchBookId, setSearchBookId] = useState('')
  const [bookId, setBookId] = useState<string | null>(null)
  const [sections, setSections] = useState<HadithSection[]>([])
  const [sectionQuery, setSectionQuery] = useState('')
  const [sectionNumber, setSectionNumber] = useState<number | null>(null)
  const [hadiths, setHadiths] = useState<HadithPage | null>(null)
  const [browsePage, setBrowsePage] = useState(0)
  const [jumpNumber, setJumpNumber] = useState('')
  const [selectedHadith, setSelectedHadith] = useState<Hadith | null>(null)
  const [jumpError, setJumpError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<HadithPage | null>(null)
  const [searchPage, setSearchPage] = useState(0)
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [separateSanadMatn, setSeparateSanadMatn] = useState(true)
  const [showIsnadTree, setShowIsnadTree] = useState(false)
  const [onlyTurkish, setOnlyTurkish] = useState(false)
  const [onlySahihHasan, setOnlySahihHasan] = useState(false)

  // Cross-reference (Tahrîc) & Memorization & Linked Ayahs state
  const [crossRef, setCrossRef] = useState<HadithTakhrij | null>(null)
  const [comparingMatch, setComparingMatch] = useState<HadithTakhrijMatch | null>(null)
  const [memorizeStatus, setMemorizeStatus] = useState<string | null>(null)
  const [linkedAyahs, setLinkedAyahs] = useState<AyahHadithCrossLink[]>([])
  const [copiedHadith, setCopiedHadith] = useState<number | null>(null)

  // Interactive Arabic Word & Sentence Translation Popup state
  const [activeWord, setActiveWord] = useState<{
    word: string
    cleaned: string
    isPhrase: boolean
    phraseTranslation?: ArabicPhraseTranslation | null
    meanings: DictionaryMatch[]
    mufredat?: MufredatEntry
    loading: boolean
  } | null>(null)

  async function handleArabicSelection(rawWord: string, contextText?: string): Promise<void> {
    const trimmed = rawWord.trim()
    if (!trimmed || !/[\u0600-\u06FF]/.test(trimmed)) return
    const isPhrase = /\s/.test(trimmed)
    const cleaned = isPhrase
      ? normalizeArabic(trimmed).trim()
      : normalizeArabic(trimmed).replace(/[^\u0621-\u064A]/g, '').trim()
    if (!cleaned) return

    setActiveWord({
      word: trimmed,
      cleaned,
      isPhrase,
      phraseTranslation: null,
      meanings: [],
      loading: true
    })

    try {
      const phrasePromise =
        typeof window.api.translateArabicText === 'function'
          ? window.api.translateArabicText(trimmed, contextText).catch(() => null)
          : Promise.resolve(null)

      let matches: DictionaryMatch[] = []
      let mufredatMatch: MufredatEntry | undefined

      if (isPhrase) {
        if (typeof window.api.searchDictionary === 'function') {
          const res = await window.api.searchDictionary(trimmed)
          if (res && res.length > 0) {
            matches = res.filter((m) => !m.meaning_tr.includes('•'))
          }
        }
      } else {
        const candidates = stripArabicAffixes(trimmed)
        if (typeof window.api.searchDictionary === 'function') {
          for (const cand of candidates) {
            if (!cand) continue
            const res = await window.api.searchDictionary(cand)
            if (res && res.length > 0) {
              matches = res
              break
            }
          }
        }
        if (typeof window.api.searchMufredat === 'function') {
          for (const cand of candidates) {
            if (!cand) continue
            const mres = await window.api.searchMufredat(cand)
            if (mres && mres.length > 0) {
              mufredatMatch = mres[0]
              break
            }
          }
        }
      }

      const phraseRes = await phrasePromise

      setActiveWord({
        word: trimmed,
        cleaned,
        isPhrase,
        phraseTranslation: phraseRes,
        meanings: matches,
        mufredat: mufredatMatch,
        loading: false
      })
    } catch {
      setActiveWord((cur) => (cur ? { ...cur, loading: false } : null))
    }
  }

  // Nawawi Forty state
  const [nawawiList, setNawawiList] = useState<NawawiHadith[]>([])
  const [selectedNawawi, setSelectedNawawi] = useState<NawawiHadith | null>(null)
  const [nawawiFilter, setNawawiFilter] = useState('')

  // Riyadus Salihin state
  const [riyadList, setRiyadList] = useState<RiyadusSalihinHadith[]>([])
  const [riyadChapterFilter, setRiyadChapterFilter] = useState<number>(0)
  const [riyadSearch, setRiyadSearch] = useState('')

  // Narrators (Rical) state
  const [narratorsList, setNarratorsList] = useState<HadithNarrator[]>([])
  const [narratorFilter, setNarratorFilter] = useState('')
  const [narratorGenFilter, setNarratorGenFilter] = useState<string>('all')
  const [selectedNarrator, setSelectedNarrator] = useState<HadithNarrator | null>(null)

  // Daily Hadith & Flashcard state
  const [dailyHadith, setDailyHadith] = useState<Hadith | null>(null)
  const [dailySeedOffset, setDailySeedOffset] = useState(0)
  const [flashcardRevealed, setFlashcardRevealed] = useState(false)
  const [memorizedList, setMemorizedList] = useState<
    { book_id: string; hadith_number: number; status: string; updated_at: string; text_tr: string | null; book_title: string }[]
  >([])
  const [memorizeFilter, setMemorizeFilter] = useState<'all' | 'memorized' | 'reviewing' | 'to_memorize'>('all')

  const [aiTranslations, setAiTranslations] = useState<Record<string, string>>({})
  const [translatingId, setTranslatingId] = useState<string | null>(null)
  const [translationErrors, setTranslationErrors] = useState<Record<string, string>>({})
  const [cloudConfig, setCloudConfig] = useState<{ baseUrl: string; apiKey: string; model: string } | null>(null)
  const searchSequence = useRef(0)
  const readerRef = useRef<HTMLDivElement>(null)
  const resultScrollTop = useRef(0)
  const cloudConfigured = Boolean(cloudConfig?.baseUrl.trim() && cloudConfig.apiKey.trim() && cloudConfig.model.trim())

  useEffect(() => {
    window.api.listHadithBooks().then((b) => {
      setBooks(b)
      if (b.length > 0) {
        const preferred =
          b.find((book) => /bukhari|buhari|buhârî/i.test(`${book.id} ${book.title}`)) ??
          b.find((book) => /muslim|müslim/i.test(`${book.id} ${book.title}`)) ??
          b[0]
        setBookId((current) => current ?? goTo?.bookId ?? preferred.id)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (typeof window.api.getSetting !== 'function') return
    Promise.all([
      window.api.getSetting('ai:cloud-base-url'),
      window.api.getSetting('ai:cloud-api-key'),
      window.api.getSetting('ai:cloud-model')
    ]).then(([baseUrl, apiKey, model]) => setCloudConfig({ baseUrl: baseUrl ?? '', apiKey: apiKey ?? '', model: model ?? '' }))
  }, [])

  useEffect(() => {
    if (!goTo) return
    setBookId(goTo.bookId)
    setJumpNumber(String(goTo.hadithNumber))
    setView('search')
    setExpanded(false)
    window.api.getHadithByNumber(goTo.bookId, goTo.hadithNumber).then(setSelectedHadith)
  }, [goTo])

  useEffect(() => {
    if (!bookId) return
    let active = true
    setSections([])
    setSectionNumber(null)
    setHadiths(null)
    setBrowsePage(0)
    window.api.getHadithSections(bookId).then((s) => {
      if (!active) return
      setSections(s)
      setSectionNumber(s.length > 0 ? s[0].section_number : null)
    })
    return () => { active = false }
  }, [bookId])

  useEffect(() => {
    const query = searchQuery.trim()
    const sequence = ++searchSequence.current
    setSearchError(null)
    if (!query) {
      setSearchResults(null)
      setSearching(false)
      return
    }
    setSearching(true)
    setSearchResults(null)
    const timer = window.setTimeout(() => {
      window.api.searchHadithsPage(query, searchBookId || undefined, searchPage).then((results) => {
        if (sequence === searchSequence.current) {
          setSearchResults(results)
          setSearching(false)
        }
      }).catch((error: unknown) => {
        if (sequence === searchSequence.current) {
          setSearchResults({ items: [], total: 0, page: searchPage, pageSize: 20 })
          setSearching(false)
          setSearchError(error instanceof Error ? error.message : String(error))
        }
      })
    }, 250)
    return () => window.clearTimeout(timer)
  }, [searchQuery, searchBookId, searchPage])

  useEffect(() => {
    if (view !== 'browse' || !bookId || sectionNumber === null) {
      setHadiths(null)
      return
    }
    let active = true
    const fetcher = window.api.getHadithsPage
      ? window.api.getHadithsPage(bookId, sectionNumber, browsePage)
      : window.api.getHadiths
      ? window.api.getHadiths(bookId, sectionNumber).then((items) => ({
          items,
          page: 0,
          pageSize: items.length,
          total: items.length
        }))
      : Promise.resolve({ items: [], page: 0, pageSize: 0, total: 0 })
    fetcher.then((results) => {
      if (active) setHadiths(results)
    })
    return () => { active = false }
  }, [view, bookId, sectionNumber, browsePage])

  // Load Nawawi list when switching to nawawi tab
  useEffect(() => {
    if (view === 'nawawi' && nawawiList.length === 0 && window.api.listNawawiForty) {
      window.api.listNawawiForty().then(setNawawiList)
    }
  }, [view, nawawiList.length])

  // Load Riyadus Salihin when switching to riyad tab
  useEffect(() => {
    if (view === 'riyad' && riyadList.length === 0 && window.api.listRiyadusSalihin) {
      window.api.listRiyadusSalihin().then(setRiyadList)
    }
  }, [view, riyadList.length])

  // Load Narrators for isnad tree matching & narrators tab
  useEffect(() => {
    if (narratorsList.length === 0 && window.api?.listHadithNarrators) {
      window.api.listHadithNarrators().then(setNarratorsList)
    }
  }, [narratorsList.length])

  // Load Daily Hadith & memorized list when switching to flashcard tab
  useEffect(() => {
    if (view === 'flashcard') {
      if (window.api.getDailyHadith) {
        const d = new Date()
        d.setDate(d.getDate() + dailySeedOffset)
        const dateSeed = d.toISOString().slice(0, 10)
        window.api.getDailyHadith(dateSeed).then(setDailyHadith)
      }
      if (window.api.listMemorizedHadiths) {
        window.api.listMemorizedHadiths().then(setMemorizedList)
      }
    }
  }, [view, dailySeedOffset])

  // Load Cross-references, memorization status, and linked Ayahs for selected hadith
  useEffect(() => {
    if (!selectedHadith) {
      setCrossRef(null)
      setComparingMatch(null)
      setMemorizeStatus(null)
      setLinkedAyahs([])
      return
    }
    if (window.api.getHadithCrossReferences) {
      window.api.getHadithCrossReferences(selectedHadith.book_id, selectedHadith.hadith_number).then(setCrossRef)
    }
    if (window.api.getHadithMemorization) {
      window.api.getHadithMemorization(selectedHadith.book_id, selectedHadith.hadith_number).then(setMemorizeStatus)
    }
    if (window.api.getAyahsForHadith) {
      window.api.getAyahsForHadith(selectedHadith.book_id, selectedHadith.hadith_number).then((links) => setLinkedAyahs(links || []))
    }
  }, [selectedHadith])

  function handleJump(): void {
    const n = Number(jumpNumber)
    setJumpError(null)
    if (!bookId || !Number.isInteger(n) || n <= 0) {
      setJumpError('Hadis numarasını pozitif tam sayı olarak gir.')
      return
    }
    window.api.getHadithByNumber(bookId, n).then((hadith) => {
      if (hadith) {
        setSelectedHadith(hadith)
        setExpanded(false)
      } else {
        setJumpError('Bu numarayla hadis bulunamadı. Numara edisyona göre değişebilir.')
      }
    }).catch((error: unknown) => setJumpError(error instanceof Error ? error.message : String(error)))
  }

  function hadithKey(hadith: Hadith): string {
    return `${hadith.book_id}:${hadith.hadith_number}`
  }

  async function updateMemorization(hadith: Hadith, newStatus: string | null): Promise<void> {
    if (!window.api.setHadithMemorization) return
    await window.api.setHadithMemorization(hadith.book_id, hadith.hadith_number, newStatus)
    setMemorizeStatus(newStatus)
    if (window.api.listMemorizedHadiths) {
      const list = await window.api.listMemorizedHadiths()
      setMemorizedList(list)
    }
  }

  async function translateWithAi(hadith: Hadith): Promise<void> {
    const key = hadithKey(hadith)
    setTranslatingId(key)
    setTranslationErrors((current) => ({ ...current, [key]: '' }))
    setAiTranslations((current) => ({ ...current, [key]: '' }))
    let unsubscribe: (() => void) | null = null
    try {
      unsubscribe = window.api.onAiChatChunk((delta) => {
        setAiTranslations((current) => ({ ...current, [key]: (current[key] ?? '') + delta }))
      })
      const messages: { role: 'system' | 'user'; content: string }[] = [
        { role: 'system', content: HADITH_TRANSLATION_PROMPT },
        { role: 'user', content: hadith.text_ar }
      ]
      if (cloudConfigured) {
        await window.api.aiChatStream(cloudConfig!.model, messages, 'cloud', {
          baseUrl: cloudConfig!.baseUrl,
          apiKey: cloudConfig!.apiKey
        })
      } else {
        const models = await window.api.listAiModels()
        const model = models.find((candidate) => candidate.capabilities.includes('completion'))
        if (!model) throw new Error('Evren ayarları eksik ve kullanılabilir yerel model bulunamadı.')
        await window.api.aiChatStream(model.name, messages)
      }
    } catch (error) {
      setTranslationErrors((current) => ({ ...current, [key]: error instanceof Error ? error.message : String(error) }))
    } finally {
      unsubscribe?.()
      setTranslatingId((current) => (current === key ? null : current))
    }
  }

  function renderActiveWordCard(): React.JSX.Element | null {
    if (!activeWord) return null
    return (
      <div className="sticky top-2 z-20 mb-5 rounded-2xl border-2 border-amber-400/90 dark:border-amber-700/80 bg-amber-50/95 dark:bg-stone-900/95 p-4 shadow-xl backdrop-blur-md font-sans">
        <div className="flex items-start justify-between gap-3 border-b border-amber-200 dark:border-stone-700 pb-2.5 mb-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span dir="rtl" lang="ar" className="font-arabic text-2xl font-bold text-stone-950 dark:text-stone-100 leading-relaxed">
              {activeWord.word.length > 140 ? activeWord.word.slice(0, 140) + '…' : activeWord.word}
            </span>
            {!activeWord.isPhrase && activeWord.cleaned && activeWord.cleaned !== activeWord.word ? (
              <span className="text-xs text-stone-500 font-arabic">({activeWord.cleaned})</span>
            ) : null}
            <span className="rounded-md bg-amber-200 dark:bg-amber-950 text-amber-950 dark:text-amber-200 text-[10px] font-bold px-2.5 py-0.5 border border-amber-400/60">
              {activeWord.isPhrase ? 'Cümle / İfade Meali & Kelime Lügati' : 'Kelime Manası & Istılah Lügati'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveWord(null)}
            className="shrink-0 rounded-lg border border-amber-300 dark:border-stone-700 bg-white/80 dark:bg-stone-800 px-2.5 py-1 text-stone-600 dark:text-stone-300 hover:text-stone-950 text-xs font-bold transition"
          >
            Kapat
          </button>
        </div>

        {activeWord.loading ? (
          <p className="text-xs text-stone-600 dark:text-stone-400 py-2 font-medium">
            ⏳ Arapça ifade ve kelime lügati çözümleniyor…
          </p>
        ) : (
          <div className="space-y-3 text-xs">
            {activeWord.phraseTranslation?.translation_tr ? (
              <div className="rounded-xl border border-emerald-400/80 dark:border-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/50 p-3.5 shadow-2xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-emerald-950 dark:text-emerald-300 text-[11px] uppercase tracking-wider">
                    {activeWord.isPhrase ? 'Seçilen Cümlenin / İfadenin Meali:' : 'Türkçe Manası:'}
                  </span>
                  <span className="text-[10px] text-emerald-800 dark:text-emerald-400 font-medium">
                    {activeWord.phraseTranslation.source}
                  </span>
                </div>
                <p className="text-stone-900 dark:text-stone-100 text-sm sm:text-base font-semibold leading-relaxed">
                  {activeWord.phraseTranslation.translation_tr}
                </p>
              </div>
            ) : null}

            {activeWord.phraseTranslation && activeWord.phraseTranslation.word_by_word.length > 1 ? (
              <div className="space-y-1.5">
                <p className="font-bold text-stone-700 dark:text-stone-300 text-[11px] uppercase tracking-wide">
                  Kelime Kelime Manaları ({activeWord.phraseTranslation.word_by_word.length} kelime):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
                  {activeWord.phraseTranslation.word_by_word.map((wb, wIdx) => (
                    <button
                      key={wIdx}
                      type="button"
                      onClick={() => void handleArabicSelection(wb.word_ar)}
                      className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white/90 dark:bg-stone-800 px-3 py-2 text-left hover:border-amber-400 transition shadow-2xs"
                    >
                      <span dir="rtl" lang="ar" className="font-arabic text-lg font-bold text-rubric-800 dark:text-amber-300 shrink-0">
                        {wb.word_ar}
                      </span>
                      <span className="text-stone-800 dark:text-stone-200 text-xs font-medium line-clamp-2 text-right">
                        {wb.meaning_tr}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {activeWord.meanings.length > 0 ? (
              <div className="space-y-1.5">
                <p className="font-bold text-stone-700 dark:text-stone-300 text-[11px] uppercase tracking-wide">
                  Lügat & Istılah Kayıtları:
                </p>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {activeWord.meanings.slice(0, 4).map((m, mIdx) => (
                    <div key={mIdx} className="rounded-lg bg-white/90 dark:bg-stone-800 p-2.5 border border-stone-200 dark:border-stone-700 shadow-2xs">
                      <span className="font-arabic text-base font-bold text-rubric-800 dark:text-amber-300 mr-2">{m.headword_ar}:</span>
                      <span className="font-semibold text-stone-850 dark:text-stone-100">{m.meaning_tr}</span>
                      <span className="ml-2 text-[10px] text-stone-400 font-sans">({m.source})</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : !activeWord.phraseTranslation?.translation_tr ? (
              <p className="text-stone-500 text-xs">Bu ifade için doğrudan sözlük kaydı bulunamadı.</p>
            ) : null}

            {(activeWord.mufredat || (activeWord.phraseTranslation?.mufredat_notes && activeWord.phraseTranslation.mufredat_notes.length > 0)) && (
              <div className="rounded-xl border border-amber-300/80 bg-white dark:bg-stone-950 p-3 shadow-2xs space-y-2">
                <p className="font-bold text-amber-950 dark:text-amber-300 text-[11px]">
                  Râgıb el-İsfahânî — Müfredâtü Elfâzi'l-Kur'ân:
                </p>
                {activeWord.mufredat ? (
                  <p className="text-stone-800 dark:text-stone-200 leading-relaxed text-xs">
                    {activeWord.mufredat.definition_tr}
                  </p>
                ) : (
                  activeWord.phraseTranslation?.mufredat_notes.slice(0, 2).map((mn, idx) => (
                    <p key={idx} className="text-stone-800 dark:text-stone-200 leading-relaxed text-xs">
                      <strong className="font-arabic text-sm">{mn.word_ar} ({mn.root})</strong> — {mn.title_tr}: {mn.definition_tr}
                    </p>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  function renderTranslation(hadith: Hadith): React.JSX.Element {
    const key = hadithKey(hadith)
    if (hadith.text_tr) {
      return (
        <div className="reader-translation mt-5 border-l-2 border-gold-600/70 pl-4">
          <div className="flex items-center gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-rubric-700">Türkçe çeviri</p>
            <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-800 border border-emerald-200">
              ✓ Hazır Tercüme (Çevrimdışı)
            </span>
          </div>
          <p className="mt-2 max-w-4xl whitespace-pre-line text-base leading-7 text-stone-800">{hadith.text_tr}</p>
          <p className="mt-2 text-[11px] text-stone-500">Kaynak: {hadith.translation_source ?? 'Kaynak bilgisi henüz eklenmedi'}</p>
        </div>
      )
    }
    return (
      <div className="reader-translation reader-translation--missing mt-5 border-l-2 border-stone-300 pl-4">
        {aiTranslations[key] !== undefined ? (
          <>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-rubric-700">Yapay zekâ çevirisi</p>
            <p className="mt-2 max-w-4xl whitespace-pre-line text-base leading-7 text-stone-800">{aiTranslations[key] || 'Çevriliyor…'}</p>
            <p className="mt-2 text-[11px] text-red-700">Bu çeviri kaynak metin değildir; doğrulamadan kullanmayın.</p>
          </>
        ) : null}
        {translationErrors[key] ? <p className="mb-2 text-xs text-red-700">Hata: {translationErrors[key]}</p> : null}
        <button
          type="button"
          onClick={() => void translateWithAi(hadith)}
          disabled={translatingId !== null}
          className="text-xs text-rubric-700 hover:underline disabled:opacity-40"
        >
          {translatingId === key
            ? 'Türkçeye çevriliyor…'
            : cloudConfigured
              ? 'Türkçe kaynak yok — EVREN ile çevir'
              : 'Türkçe kaynak yok — yapay zekâyla çevir'}
        </button>
      </div>
    )
  }

  const currentBook = books.find((b) => b.id === bookId)
  const selectedBook = books.find((b) => b.id === selectedHadith?.book_id)
  const visibleSections = sections.filter((section) =>
    `${section.section_number} ${formatHadithSectionTitle(section.name, section.name_tr)}`.toLocaleLowerCase('tr').includes(sectionQuery.toLocaleLowerCase('tr'))
  )

  function filterSections(query: string): void {
    setSectionQuery(query)
    setBrowsePage(0)
    const first = sections.find((section) =>
      `${section.section_number} ${formatHadithSectionTitle(section.name, section.name_tr)}`.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr'))
    )
    setSectionNumber(first?.section_number ?? null)
    setSelectedHadith(null)
  }

  function selectHadith(hadith: Hadith): void {
    resultScrollTop.current = readerRef.current?.parentElement?.scrollTop ?? 0
    setSelectedHadith(hadith)
    setExpanded(false)
    window.requestAnimationFrame(() => readerRef.current?.parentElement?.scrollTo({ top: 0, behavior: 'smooth' }))
  }

  function returnToResults(): void {
    setSelectedHadith(null)
    setExpanded(false)
    window.requestAnimationFrame(() => readerRef.current?.parentElement?.scrollTo({ top: resultScrollTop.current }))
  }

  function renderPageControls(data: HadithPage | null, changePage: (page: number) => void): React.JSX.Element | null {
    if (!data || data.total <= data.pageSize) return null
    const pages = Math.ceil(data.total / data.pageSize)
    return (
      <nav aria-label="Hadis sonuç sayfaları" className="mt-5 flex items-center justify-center gap-3 text-sm text-stone-700">
        <button type="button" disabled={data.page === 0} onClick={() => changePage(data.page - 1)} className="rounded border border-stone-300 px-3 py-2 text-rubric-700 disabled:opacity-40">← Önceki</button>
        <span>Sayfa {data.page + 1} / {pages} · {data.total} hadis</span>
        <button type="button" disabled={data.page >= pages - 1} onClick={() => changePage(data.page + 1)} className="rounded border border-stone-300 px-3 py-2 text-rubric-700 disabled:opacity-40">Sonraki →</button>
      </nav>
    )
  }

  function renderResult(hadith: Hadith): React.JSX.Element {
    const selected = selectedHadith?.book_id === hadith.book_id && selectedHadith.hadith_number === hadith.hadith_number
    return (
      <li key={hadithKey(hadith)}>
        <button type="button" onClick={() => selectHadith(hadith)} aria-pressed={selected}
          className={`w-full rounded-sm border px-4 py-3 text-left hover:border-rubric-600 hover:bg-stone-50 transition-colors ${selected ? 'border-rubric-600 bg-rubric-50' : 'border-stone-300 bg-white'}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="block text-xs font-semibold text-rubric-700">{books.find((b) => b.id === hadith.book_id)?.title ?? hadith.book_title ?? hadith.book_id} · Hadis {hadith.hadith_number}</span>
            {hadith.text_tr ? (
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800 border border-emerald-200">Türkçe</span>
            ) : null}
          </div>
          {hadith.section_name ? <span className="mt-1 block truncate text-xs text-stone-500">{formatHadithSectionTitle(hadith.section_name)}</span> : null}
          {hadith.text_ar ? (
            <span dir="rtl" lang="ar" className="mt-2 block line-clamp-3 text-right font-arabic text-base text-stone-900">
              {hadith.text_ar}
            </span>
          ) : null}
          {hadith.text_tr ? (
            <span dir="ltr" className="mt-1.5 block line-clamp-3 text-sm leading-6 text-stone-700">
              {hadith.text_tr}
            </span>
          ) : null}
          {hadith.translation_source ? (
            <span className="mt-1 block text-xs text-stone-500">
              Kaynak: {hadith.translation_source}
            </span>
          ) : null}
          <span className="mt-2 block text-xs text-rubric-700">Hadisi oku →</span>
        </button>
      </li>
    )
  }

  const [copiedIsnadHadith, setCopiedIsnadHadith] = useState<number | null>(null)
  const [shareCardData, setShareCardData] = useState<ShareCardData | null>(null)

  async function copyHadithToClipboard(hadith: Hadith): Promise<void> {
    const bookName = selectedBook?.title ?? hadith.book_title ?? hadith.book_id
    const content = `${hadith.text_ar}\n\n${hadith.text_tr ? `"${hadith.text_tr}"\n\n` : ''}(${bookName}, Hadis No: ${hadith.hadith_number}${hadith.section_name ? ` · ${formatHadithSectionTitle(hadith.section_name)}` : ''})`
    try {
      await navigator.clipboard.writeText(content)
      setCopiedHadith(hadith.hadith_number)
      setTimeout(() => setCopiedHadith(null), 2000)
    } catch {
      // ignore
    }
  }

  async function copyHadithIsnad(hadith: Hadith): Promise<void> {
    const citation = formatIsnadHadith({
      bookId: hadith.book_id,
      bookTitle: selectedBook?.title ?? hadith.book_title,
      sectionName: hadith.section_name ? formatHadithSectionTitle(hadith.section_name) : null,
      hadithNumber: hadith.hadith_number
    })
    try {
      await navigator.clipboard.writeText(citation)
      setCopiedIsnadHadith(hadith.hadith_number)
      setTimeout(() => setCopiedIsnadHadith(null), 2000)
    } catch {
      // ignore
    }
  }

  function renderHadithCard(hadith: Hadith): React.JSX.Element {
    const segmented = segmentArabicHadith(hadith.text_ar)
    const hasSanad = Boolean(segmented.sanad)

    return (
      <article key={`${hadith.book_id}:${hadith.hadith_number}`} className="reader-hadith">
        {/* Top bar with meta, Müttefekun Aleyh, typography split toggle */}
        <div className="reader-hadith__meta mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
          <div className="flex flex-wrap items-center gap-2 text-sm text-stone-600">
            <span className="font-semibold">{selectedBook?.title ?? hadith.book_title ?? hadith.book_id} · Hadis No. {hadith.hadith_number}</span>
            {hadith.section_name ? <span> · {formatHadithSectionTitle(hadith.section_name)}</span> : null}
            {hadith.reference_book !== null && hadith.reference_hadith !== null ? (
              <span> · Kaynak ref. {hadith.reference_book}:{hadith.reference_hadith}</span>
            ) : null}
            {hadith.book_id === 'bukhari' || hadith.book_id === 'muslim' ? (
              <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                ✓ Sahîh (Sahîhayn)
              </span>
            ) : hadith.grades && hadith.grades.length > 0 ? (
              <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                {hadith.grades[0].grade}
              </span>
            ) : (() => {
              const g = classifyHadithGrade(hadith.book_id, hadith.text_ar, hadith.text_tr)
              return (
                <span
                  title={g.detail}
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${g.badgeClass}`}
                >
                  {g.label}
                </span>
              )
            })()}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void copyHadithToClipboard(hadith)}
              className="rounded-sm border border-stone-300 bg-white px-2.5 py-1 text-xs text-stone-700 hover:bg-stone-100 transition-colors"
              title="Hadis Arapça metni ve Türkçe tercümesini panoya kopyala"
            >
              {copiedHadith === hadith.hadith_number ? '✓ Kopyalandı' : 'Kopyala'}
            </button>
            <button
              type="button"
              onClick={() => void copyHadithIsnad(hadith)}
              className="rounded-sm border border-stone-300 bg-white px-2.5 py-1 text-xs text-rubric-800 hover:bg-rubric-50 transition-colors cursor-pointer"
              title="İSNAD 2 akademik dipnot künyesini kopyala"
            >
              {copiedIsnadHadith === hadith.hadith_number ? '✓ İSNAD Kopyalandı' : 'İSNAD Künye'}
            </button>
            <button
              type="button"
              onClick={() => {
                const turkishText =
                  hadith.text_tr?.trim() ||
                  aiTranslations[`${hadith.book_id}:${hadith.hadith_number}`]?.trim() ||
                  ''
                setShareCardData({
                  kind: 'hadith',
                  badge: 'Hadîs-i Şerîf',
                  reference: `${selectedBook?.title ?? hadith.book_title ?? hadith.book_id} · Hadis No. ${hadith.hadith_number}`,
                  arabic: hadith.text_ar,
                  turkish: turkishText || 'Hadis metni',
                  filenameSlug: `hadis-${hadith.book_id}-${hadith.hadith_number}`
                })
              }}
              className="rounded-sm border border-emerald-500/50 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 transition-colors cursor-pointer"
              title="Bu hadisten PNG görsel paylaşım kartı oluştur"
            >
              Kart Paylaş
            </button>
            {hasSanad ? (
              <button
                type="button"
                onClick={() => setSeparateSanadMatn((v) => !v)}
                className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                  separateSanadMatn ? 'border-amber-400 bg-amber-50 text-amber-900' : 'border-stone-300 bg-white text-stone-600'
                }`}
                title="Sened (Râvî zinciri) ile Peygamber Efendimiz'in sözünü görsel olarak ayır"
              >
                {separateSanadMatn ? 'Sened/Metin Ayrımı: Açık' : 'Sened/Metin Ayrımı: Kapalı'}
              </button>
            ) : null}
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((current) => !current)}
              className="rounded-sm border border-stone-300 px-3 py-1 text-xs text-rubric-700 hover:bg-stone-200"
            >
              {expanded ? 'Kaynakları Gizle' : 'Kaynak ve Değerlendirme'}
            </button>
          </div>
        </div>

        {/* Tahrîc & Müttefekun Aleyh (Cross-collection correlation) */}
        {crossRef ? (
          <div className="mb-4 rounded-sm border border-amber-300 bg-amber-50/70 p-3.5 text-sm text-amber-950">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {crossRef.is_muttafaq_alayh ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                    Müttefekun Aleyh (Buhârî & Müslim İttifakı)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-stone-200 px-2.5 py-0.5 text-xs font-semibold text-stone-800">
                    Çapraz Tahrîc Rivayeti
                  </span>
                )}
                <span className="font-medium text-xs">{crossRef.title_tr}</span>
              </div>
            </div>
            {crossRef.matches.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="text-xs text-amber-800">Diğer Kütüb-i Sitte Rivayetleri:</span>
                {crossRef.matches.map((m) => {
                  const isCurrent = m.book_id === hadith.book_id && m.hadith_number === hadith.hadith_number
                  if (isCurrent) return null
                  return (
                    <button
                      key={`${m.book_id}:${m.hadith_number}`}
                      type="button"
                      onClick={() => setComparingMatch(m)}
                      className="rounded border border-amber-400 bg-white px-2 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100 transition-colors"
                    >
                      {m.book_title} No. {m.hadith_number} ile Karşılaştır </button>
                  )
                })}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Memorization / Tefekkür quick actions */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded bg-stone-100 px-3 py-2 text-xs">
          <span className="font-medium text-stone-700">Ezber & Tefekkür Durumu:</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void updateMemorization(hadith, memorizeStatus === 'memorized' ? null : 'memorized')}
              className={`rounded px-2 py-1 font-semibold transition-colors ${
                memorizeStatus === 'memorized' ? 'bg-emerald-700 text-white' : 'bg-white border border-stone-300 text-emerald-800 hover:bg-emerald-50'
              }`}
            >
              ✓ Ezberledim
            </button>
            <button
              type="button"
              onClick={() => void updateMemorization(hadith, memorizeStatus === 'reviewing' ? null : 'reviewing')}
              className={`rounded px-2 py-1 font-semibold transition-colors ${
                memorizeStatus === 'reviewing' ? 'bg-amber-700 text-white' : 'bg-white border border-stone-300 text-amber-800 hover:bg-amber-50'
              }`}
            >
              Tekrar Ediliyor
            </button>
            <button
              type="button"
              onClick={() => void updateMemorization(hadith, memorizeStatus === 'to_memorize' ? null : 'to_memorize')}
              className={`rounded px-2 py-1 font-semibold transition-colors ${
                memorizeStatus === 'to_memorize' ? 'bg-blue-700 text-white' : 'bg-white border border-stone-300 text-blue-800 hover:bg-blue-50'
              }`}
            >
              Ezber Listesine Ekle
            </button>
          </div>
        </div>

        {renderActiveWordCard()}

        {/* Arabic text with Sanad & Matn typographic distinction */}
        {separateSanadMatn && segmented.sanad ? (
          <div className="my-4 rounded-sm border border-stone-200 bg-mushaf-50 p-6 sm:p-8" dir="rtl" lang="ar">
            <div className="mb-4 rounded bg-stone-100/70 p-4 border border-stone-200/60">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="block text-[11px] font-sans font-semibold uppercase tracking-wider text-stone-500">
                  Râvî Zinciri (İsnad / Sened)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowIsnadTree((v) => !v)}
                    className="rounded border border-amber-300 bg-white/90 hover:bg-amber-100 px-2.5 py-0.5 text-xs font-sans font-semibold text-amber-900 transition shadow-2xs cursor-pointer"
                  >
                    {showIsnadTree ? 'İsnad Şemasını Kapat' : 'Görsel Râvî Silsilesi / Ricâl Şeması'}
                  </button>
                  <span className="text-[10px] font-sans text-stone-400">Kelimeye tıkla veya cümle seç</span>
                </div>
              </div>
              <p className="font-arabic text-lg italic text-stone-600 leading-[2.1]">
                <InteractiveHadithArabicText
                  text={segmented.sanad}
                  contextTr={hadith.text_tr}
                  onSelect={handleArabicSelection}
                />
              </p>

              {/* Visual Isnad Flowchart / Ricâl Ağacı */}
              {showIsnadTree && (
                <div className="mt-4 pt-3 border-t border-stone-200/80 bg-white/80 dark:bg-stone-900/80 p-3 rounded-xl border border-stone-200 dark:border-stone-700" dir="ltr">
                  <p className="text-xs font-bold text-amber-900 dark:text-amber-300 mb-2.5 flex items-center gap-1.5">
                    <span>Râvî İsnad Silsilesi &amp; Rivayet Akışı (Ricâl Haritası)</span>
                    <span className="text-[10px] text-stone-400 font-normal">(Râvîlerin üzerine tıklayarak tercüme-i hallerini açabilirsiniz)</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2 overflow-x-auto pb-2">
                    {parseIsnadChain(segmented.sanad, currentBook?.title ?? null, narratorsList).map((node, i, arr) => (
                      <div key={i} className="flex items-center gap-2">
                        <div
                          onClick={() => {
                            if (node.matchedNarrator) {
                              setSelectedNarrator(node.matchedNarrator)
                            }
                          }}
                          className={`rounded-xl border p-2.5 text-left transition-all shadow-2xs ${
                            node.matchedNarrator
                              ? 'cursor-pointer hover:border-amber-500 hover:shadow-md bg-stone-50 dark:bg-stone-800 border-amber-300/80'
                              : node.generation === 'Nübüvvet'
                              ? 'bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 border-emerald-400 text-emerald-950 dark:text-emerald-100 font-bold'
                              : 'bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[10px] font-bold text-rubric-700 dark:text-rubric-400">
                              #{i + 1}
                            </span>
                            {node.generation && (
                              <span className="rounded bg-amber-100 dark:bg-amber-900/50 px-1.5 py-0.5 text-[9px] font-semibold text-amber-900 dark:text-amber-200">
                                {node.generation}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate max-w-[150px]" title={node.name}>
                            {node.name}
                          </p>
                          {node.nameAr && (
                            <p className="font-arabic text-sm text-stone-600 dark:text-stone-400 truncate max-w-[150px]" dir="rtl" title={node.nameAr}>
                              {node.nameAr}
                            </p>
                          )}
                          <div className="mt-1 flex flex-wrap gap-1 text-[9px]">
                            {node.reliability && (
                              <span className="rounded bg-emerald-50 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 px-1 py-0.5 font-medium">
                                {node.reliability}
                              </span>
                            )}
                            {node.deathYear && (
                              <span className="rounded bg-stone-100 dark:bg-stone-700 text-stone-600 dark:text-stone-300 px-1 py-0.5 font-mono">
                                v. H. {node.deathYear}
                              </span>
                            )}
                          </div>
                        </div>
                        {i < arr.length - 1 && (
                          <span className="text-stone-400 dark:text-stone-500 font-bold text-sm select-none" aria-hidden="true">
                            →
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="rounded-xl bg-amber-50/50 p-3.5 sm:p-5 border border-amber-200/60 shadow-inner">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="block text-[11px] font-sans font-semibold uppercase tracking-wider text-rubric-700">
                  Kavl-i Şerîf (Hadis Metni)
                </span>
                <button
                  type="button"
                  onClick={() => void handleArabicSelection(segmented.matn, hadith.text_tr ? `${segmented.matn}|||${hadith.text_tr}` : undefined)}
                  className="inline-flex h-7 items-center rounded-lg border border-amber-300 bg-white/80 hover:bg-amber-100 px-2.5 text-[10px] font-sans font-semibold text-amber-900 transition"
                >
                  Metni Kelime Kelime Çözümle
                </button>
              </div>
              <p
                className="font-arabic font-bold text-stone-950 leading-[2.4] text-center"
                style={{ fontSize: 'var(--arabic-ayat)' }}
              >
                <InteractiveHadithArabicText
                  text={segmented.matn}
                  contextTr={hadith.text_tr}
                  onSelect={handleArabicSelection}
                />
              </p>
            </div>
          </div>
        ) : (
          <div className="my-3 bg-mushaf-50 px-3.5 py-5 sm:px-10 sm:py-8 rounded-xl border border-stone-200/80">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5" dir="ltr">
              <span className="text-[10px] font-sans text-stone-500">
                İpucu: Arapça kelimenin üzerine dokunarak manasını görebilirsiniz.
              </span>
              <button
                type="button"
                onClick={() => void handleArabicSelection(hadith.text_ar, hadith.text_tr ? `${hadith.text_ar}|||${hadith.text_tr}` : undefined)}
                className="inline-flex h-7 items-center rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-2.5 text-[10px] font-sans font-semibold text-amber-900 transition"
              >
                Hadisi Kelime Kelime Çözümle
              </button>
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="reader-arabic text-center font-arabic leading-[2.35] text-stone-950"
              style={{ fontSize: 'var(--arabic-ayat)' }}
            >
              <InteractiveHadithArabicText
                text={hadith.text_ar}
                contextTr={hadith.text_tr}
                onSelect={handleArabicSelection}
              />
            </p>
          </div>
        )}

        {renderTranslation(hadith)}

        {/* Side-by-side Cross-reference Comparison Modal / Drawer */}
        {comparingMatch ? (
          <div className="my-5 rounded-xl border-2 border-amber-400 bg-stone-50 p-3.5 sm:p-5 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 pb-3">
              <div>
                <h3 className="font-bold text-base text-stone-900">Çapraz Rivayet ve Lafız Karşılaştırması</h3>
                <p className="text-xs text-stone-600">
                  {selectedBook?.title ?? hadith.book_title} Hadis No. {hadith.hadith_number} ⟷ {comparingMatch.book_title} Hadis No. {comparingMatch.hadith_number}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setComparingMatch(null)}
                className="rounded border border-stone-300 bg-white px-3 py-1 text-xs text-stone-700 hover:bg-stone-200"
              >
                Kapat </button>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded border border-stone-300 bg-white p-3.5">
                <span className="block text-xs font-bold text-rubric-700">{selectedBook?.title ?? hadith.book_title} (Bu Hadis)</span>
                <p dir="rtl" lang="ar" className="mt-2 text-right font-arabic text-base leading-relaxed text-stone-900">{hadith.text_ar}</p>
                {hadith.text_tr ? <p className="mt-2 text-xs leading-5 text-stone-700 border-t pt-2">{hadith.text_tr}</p> : null}
              </div>
              <div className="rounded border border-amber-300 bg-amber-50/50 p-3.5">
                <span className="block text-xs font-bold text-amber-900">{comparingMatch.book_title} (No. {comparingMatch.hadith_number})</span>
                {comparingMatch.text_tr ? (
                  <p className="mt-2 text-xs leading-5 text-stone-800">{comparingMatch.text_tr}</p>
                ) : (
                  <p className="mt-2 text-xs italic text-stone-500">Tercüme kaydı bu rivayette ayrıca belirtilmedi.</p>
                )}
                {comparingMatch.notes_tr ? (
                  <div className="mt-3 rounded bg-white p-2.5 border border-amber-200 text-xs text-amber-950">
                    <span className="font-bold block mb-1">Rivayet & Lafız Farkı Notu:</span>
                    {comparingMatch.notes_tr}
                  </div>
                ) : null}
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      window.api.getHadithByNumber(comparingMatch.book_id, comparingMatch.hadith_number).then((h) => {
                        if (h) {
                          setComparingMatch(null)
                          selectHadith(h)
                        }
                      })
                    }}
                    className="rounded bg-amber-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-900 transition-colors"
                  >
                    Bu Rivayete Git →
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Ayet-Hadis Çapraz Bağlantıları (Kur'an Âyetleri) */}
        {linkedAyahs.length > 0 ? (
          <div className="my-4 rounded-sm border border-emerald-300 bg-emerald-50/70 p-4 text-emerald-950">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-bold text-sm text-emerald-900">Bu Hadis-i Şerif ile İlgili Kur'ân-ı Kerîm Ayetleri</span>
              <span className="rounded bg-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-900">{linkedAyahs.length} Âyet</span>
            </div>
            <div className="space-y-2.5">
              {linkedAyahs.map((link) => (
                <div key={link.id} className="rounded border border-emerald-200 bg-white p-3 text-xs">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-emerald-900">{link.surah}. Sûre, {link.ayah}. Âyet</span>
                    {link.relationship_type ? (
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] uppercase font-semibold text-emerald-800">
                        {link.relationship_type === 'tefsir' ? 'Tefsir/Açıklama' : link.relationship_type === 'hukum' ? 'Ahkâm' : link.relationship_type === 'fazilet' ? 'Fazilet' : 'Nüzul Sebebi'}
                      </span>
                    ) : null}
                  </div>
                  {link.ayah_text_uthmani ? (
                    <p dir="rtl" lang="ar" className="font-arabic text-base text-stone-900 my-1 leading-relaxed text-right">{link.ayah_text_uthmani}</p>
                  ) : null}
                  {link.note_tr ? (
                    <p className="text-stone-700 leading-normal mt-1 text-[11px]"><strong className="text-stone-900">İrtibat:</strong> {link.note_tr}</p>
                  ) : null}
                  {onGoToAyah ? (
                    <div className="mt-2 pt-1 border-t border-emerald-100 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onGoToAyah(link.surah, link.ayah)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline"
                      >
                        Mushaf'ta Âyeti Aç ({link.surah}:{link.ayah}) →
                      </button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {expanded ? (
          <div className="reader-source-details mt-4 rounded-sm border border-stone-300 bg-stone-50 px-4 py-4 text-sm text-stone-700">
            <p className="font-semibold">Kaynak: {selectedBook?.title ?? hadith.book_title ?? hadith.book_id}</p>
            {selectedBook?.author ? <p>Müellif: {selectedBook.author}{selectedBook.death_year_hijri ? ` (ö. ${selectedBook.death_year_hijri} H)` : ''}</p> : null}
            <p>Metin dili: Arapça. {hadith.text_tr ? `Türkçe tercüme kaydı: ${hadith.translation_source ?? 'kaynağı belirtilmemiş'}.` : 'Kayıtlı Türkçe tercüme yok.'}</p>
            {hadith.section_name ? <p>Bölüm başlığı (kaynak dilinde): {hadith.section_name}</p> : null}
            {hadith.reference_book !== null && hadith.reference_hadith !== null ? (
              <p>Kaynak numaralandırması: kitap {hadith.reference_book}, hadis {hadith.reference_hadith}</p>
            ) : <p>Bu kayıtta ayrı bir kaynak içi referans sağlanmamış.</p>}
            {hadith.grades && hadith.grades.length > 0 ? (
              <div className="mt-2">
                <p className="font-semibold">Kaynak verideki değerlendirmeler</p>
                <ul className="list-inside list-disc">
                  {hadith.grades.map((grade, index) => <li key={`${grade.grader}:${grade.grade}:${index}`}>{grade.grade} - {grade.grader}{grade.source_url ? <> | <a className="text-rubric-700 underline" href={grade.source_url}>kaynak</a></> : null}</li>)}
                </ul>
                <p className="mt-1 text-xs text-stone-500">Bu notlar kaynakta belirtilen âlimlere aittir; uygulamanın kendi hükmü değildir.</p>
              </div>
            ) : hadith.book_id === 'bukhari' || hadith.book_id === 'muslim' ? (
              <p className="mt-2 text-sm font-medium text-emerald-800">
                Sıhhat Derecesi: Sahîh — Sahîhayn (Buhârî ve Müslim) müsned rivayetleri İslâm ulemâsının telakkî bi'l-kabûlü ile sahîh kabul edilmiştir.
              </p>
            ) : <p className="mt-2 text-sm text-stone-600">Kaynak veride bu hadis için ayrı bir tahric veya sıhhat notu yok.</p>}
            <p className="mt-2">Edisyon / numaralandırma: {selectedBook?.edition_label || 'Kaynak veride doğrulanmış baskı bilgisi yok'}</p>
            <p className="mt-1">Dijital veri kökeni: {selectedBook?.source_url ? <a className="text-rubric-700 underline" href={selectedBook.source_url}>{selectedBook.source_name ?? selectedBook.source_url}</a> : 'Kaynak veride belirtilmemiş'}</p>
            {selectedBook?.license_note ? <p className="mt-1 text-xs text-stone-500">{selectedBook.license_note}</p> : null}
          </div>
        ) : null}

        <HadithCommentary bookId={hadith.book_id} hadithNumber={hadith.hadith_number} />
        <div className="mt-5 border-t border-stone-200 pt-3">
          <NotesBookmark
            targetType="hadith"
            targetId={`${hadith.book_id}:${hadith.hadith_number}`}
            snippet={{
              arabicText: hadith.text_ar || undefined,
              turkishText: hadith.text_tr || undefined,
              sourceTitle: `${selectedBook?.title ?? hadith.book_id} — No. ${hadith.hadith_number}`
            }}
          />
        </div>
      </article>
    )
  }

  // --- VIEW: Detail Single Hadith ---
  if (selectedHadith) {
    return (
      <div ref={readerRef} className="reader-screen reader-screen--hadith mx-auto max-w-4xl">
        <button type="button" onClick={returnToResults}
          className="reader-back mb-6 inline-flex items-center gap-2 rounded-sm border border-stone-300 bg-stone-50 px-4 py-2 text-sm font-medium text-rubric-700 hover:bg-stone-200">
          <span aria-hidden="true">←</span>
          {view === 'search' ? (searchResults ? `Arama sonuçlarına dön (${searchResults.total})` : 'Hadis aramaya dön') : 'Listeye dön'}
        </button>
        <header className="reader-heading mb-6">
          <p className="reader-heading__eyebrow text-xs font-semibold tracking-widest text-rubric-700">HADİS OKUMA</p>
          <h1 className="mt-1 text-2xl font-semibold text-stone-900">{selectedBook?.title ?? selectedHadith.book_title ?? selectedHadith.book_id}</h1>
          <p className="mt-2 text-sm text-stone-600">Hadis {selectedHadith.hadith_number}{selectedHadith.section_name ? ` · ${selectedHadith.section_name}` : ''}</p>
        </header>
        <section aria-label="Seçilen hadis" className="reader-paper reader-paper--hadith rounded-sm border border-stone-300 bg-stone-50 p-5 sm:p-9">
          {renderHadithCard(selectedHadith)}
        </section>
      </div>
    )
  }

  // Filter items in browse tab by Turkish translation and Sahih/Hasan grade
  const displayedHadiths = hadiths?.items.filter((h) => {
    if (onlyTurkish && !h.text_tr) return false
    if (onlySahihHasan) {
      const g = classifyHadithGrade(h.book_id, h.text_ar, h.text_tr)
      if (g.level === 'daif') return false
    }
    return true
  })

  const displayedSearchItems = searchResults?.items.filter((h) => {
    if (!onlySahihHasan) return true
    const g = classifyHadithGrade(h.book_id, h.text_ar, h.text_tr)
    return g.level !== 'daif'
  })

  // Filter Nawawi Forty hadiths
  const filteredNawawi = nawawiList.filter((n) => {
    if (!nawawiFilter.trim()) return true
    const q = nawawiFilter.toLocaleLowerCase('tr')
    return (
      String(n.hadith_no).includes(q) ||
      n.title_tr.toLocaleLowerCase('tr').includes(q) ||
      (n.narrator && n.narrator.toLocaleLowerCase('tr').includes(q)) ||
      n.text_tr.toLocaleLowerCase('tr').includes(q)
    )
  })

  // Filter memorized list
  const filteredMemorized = memorizedList.filter((m) => {
    if (memorizeFilter === 'all') return true
    return m.status === memorizeFilter
  })

  const totalHadithCount = books.reduce((sum, item) => sum + (item.total_hadiths ?? 0), 0)

  return (
    <div ref={readerRef} className="mx-auto max-w-7xl">
      <header className="mb-6 border-b border-stone-300 pb-5">
        <p className="text-xs font-semibold tracking-widest text-rubric-700">HADİS KÜTÜPHANESİ</p>
        <h1 className="mt-1 text-2xl font-semibold text-stone-900">Kütüb-i Sitte, Riyâzü's-Sâlihîn ve Kırk Hadis</h1>
        <p className="mt-2 text-sm text-stone-600">
          {totalHadithCount > 0 ? `${totalHadithCount.toLocaleString('tr-TR')} hadis` : 'Kütüb-i Sitte hadis mecmuası'}, İmam Nevevî'nin 42 Hadisi, Riyâzü's-Sâlihîn ve kelime kelime hadis tahlili.
        </p>
      </header>

      {/* Main Mode Tabs - Symmetrical 2-col grid on mobile, sleek pill row on desktop */}
      <div className="mb-6 grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-stone-100/80 dark:bg-stone-900/70 p-1.5 shadow-2xs backdrop-blur-xs" role="tablist" aria-label="Hadis gezinme">
        <button
          type="button"
          role="tab"
          aria-selected={view === 'browse'}
          onClick={() => { setView('browse'); setSelectedHadith(null) }}
          className={`flex min-h-[42px] items-center justify-center text-center leading-tight rounded-xl px-3 py-1.5 text-xs sm:min-h-0 sm:text-sm font-semibold transition ${
            view === 'browse' ? 'bg-rubric-700 text-white shadow-xs' : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 hover:bg-white/70 dark:hover:bg-stone-800'
          }`}
        >
          Kitapta Gezin
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'nawawi'}
          onClick={() => { setView('nawawi'); setSelectedHadith(null) }}
          className={`flex min-h-[42px] items-center justify-center text-center leading-tight rounded-xl px-3 py-1.5 text-xs sm:min-h-0 sm:text-sm font-semibold transition ${
            view === 'nawawi' ? 'bg-rubric-700 text-white shadow-xs' : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 hover:bg-white/70 dark:hover:bg-stone-800'
          }`}
        >
          İmam Nevevî'nin Kırk Hadis'i
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'riyad'}
          onClick={() => { setView('riyad'); setSelectedHadith(null) }}
          className={`flex min-h-[42px] items-center justify-center text-center leading-tight rounded-xl px-3 py-1.5 text-xs sm:min-h-0 sm:text-sm font-semibold transition ${
            view === 'riyad' ? 'bg-rubric-700 text-white shadow-xs' : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 hover:bg-white/70 dark:hover:bg-stone-800'
          }`}
        >
          Riyâzü's-Sâlihîn
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'flashcard'}
          onClick={() => { setView('flashcard'); setSelectedHadith(null) }}
          className={`flex min-h-[42px] items-center justify-center text-center leading-tight rounded-xl px-3 py-1.5 text-xs sm:min-h-0 sm:text-sm font-semibold transition ${
            view === 'flashcard' ? 'bg-rubric-700 text-white shadow-xs' : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 hover:bg-white/70 dark:hover:bg-stone-800'
          }`}
        >
          Günün Hadisi & Ezber
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'cross_matrix'}
          onClick={() => { setView('cross_matrix'); setSelectedHadith(null) }}
          className={`flex min-h-[42px] items-center justify-center text-center leading-tight rounded-xl px-3 py-1.5 text-xs sm:min-h-0 sm:text-sm font-semibold transition ${
            view === 'cross_matrix' ? 'bg-rubric-700 text-white shadow-xs' : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 hover:bg-white/70 dark:hover:bg-stone-800'
          }`}
        >
          Âyet ↔ Hadis Çapraz Matrisi
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'search'}
          onClick={() => { setView('search'); setSelectedHadith(null) }}
          className={`flex min-h-[42px] items-center justify-center text-center leading-tight rounded-xl px-3 py-1.5 text-xs sm:min-h-0 sm:text-sm font-semibold transition ${
            view === 'search' ? 'bg-rubric-700 text-white shadow-xs' : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 hover:bg-white/70 dark:hover:bg-stone-800'
          }`}
        >
          Hadis Ara
        </button>
      </div>

      {renderActiveWordCard()}

      {/* --- TAB: AYET-HADİS ÇAPRAZ REFERANS MATRİSİ --- */}
      {view === 'cross_matrix' && (
        <div role="tabpanel" className="mb-6">
          <AyahHadithMatrix
            onGoToAyah={onGoToAyah}
            onGoToHadith={(bId, num) => {
              window.api.getHadithByNumber(bId, num).then((h) => {
                if (h) {
                  setBookId(bId)
                  setSelectedHadith(h)
                  setExpanded(false)
                }
              })
            }}
          />
        </div>
      )}

      {/* --- TAB 1: SEARCH --- */}
      {view === 'search' && (
        <div role="tabpanel" className="mb-6 rounded-sm border border-stone-300 bg-stone-50 p-4 sm:p-5">
          <label htmlFor="hadith-search" className="block text-xs font-semibold uppercase tracking-wide text-stone-600">Hadis metninde ara</label>
          <div className="mt-2 flex gap-2">
            <input id="hadith-search" type="search" autoFocus value={searchQuery} onChange={(e) => { setSearchPage(0); setSearchQuery(e.target.value) }}
              placeholder="Bir kelime veya ifade yaz…" className="min-w-0 flex-1 rounded-sm border border-stone-300 bg-white px-4 py-3 text-base outline-none focus:border-rubric-600" />
            {searchQuery ? <button type="button" onClick={() => { setSearchPage(0); setSearchQuery('') }} className="rounded-sm border border-stone-300 px-3 text-sm text-stone-600 hover:bg-stone-200">Temizle</button> : null}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <label className="block text-xs font-semibold text-stone-600">Arama kapsamı
              <select aria-label="Arama kapsamı" value={searchBookId} onChange={(e) => { setSearchPage(0); setSearchBookId(e.target.value) }}
                className="mt-1 block w-full max-w-md rounded-sm border border-stone-300 bg-white px-3 py-2 text-sm font-normal">
                <option value="">Tüm hadis kitapları</option>
                {books.map((book) => <option key={book.id} value={book.id}>{book.title}</option>)}
              </select>
            </label>
            <label className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlySahihHasan}
                onChange={(e) => setOnlySahihHasan(e.target.checked)}
                className="rounded text-emerald-700"
              />
              Sadece Sahîh &amp; Hasen rivâyetleri göster
            </label>
          </div>
        </div>
      )}

      {/* --- TAB 2: BROWSE --- */}
      {view === 'browse' && (
        <div role="tabpanel" className="mb-6 rounded-sm border border-stone-300 bg-stone-50 p-4 sm:p-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <label className="block min-w-0 text-xs font-semibold text-stone-600">Hadis kitabı
              <select aria-label="Hadis kitabı seç" value={bookId ?? ''} onChange={(e) => { setBookId(e.target.value); setBrowsePage(0); setSectionQuery(''); setSelectedHadith(null) }}
                className="mt-1 h-10 w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-normal">
                {books.map((book) => <option key={book.id} value={book.id}>{book.title}</option>)}
              </select>
              {currentBook?.author ? <span className="mt-1 block font-normal text-stone-500">{currentBook.author}</span> : null}
            </label>
            <div className="flex items-end gap-2">
              <label className="min-w-0 flex-1 text-xs font-semibold text-stone-600">Hadis numarasıyla git
                <input type="number" min="1" placeholder="Hadis no" value={jumpNumber} onChange={(e) => setJumpNumber(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleJump() }}
                  className="mt-1 block h-10 w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-normal" />
              </label>
              <button type="button" onClick={handleJump} className="h-10 rounded-lg border border-stone-300 px-4 text-sm font-medium text-rubric-700 hover:bg-stone-200">Git</button>
            </div>
            <label className="block min-w-0 text-xs font-semibold text-stone-600">Bölüm bul
              <input type="search" value={sectionQuery} onChange={(e) => filterSections(e.target.value)} placeholder="Bölüm adı veya numarası…"
                className="mt-1 block h-10 w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-normal" />
            </label>
            <label className="block min-w-0 text-xs font-semibold text-stone-600">Bölüm seç
              <select aria-label="Bölüm seç" value={sectionNumber ?? ''} onChange={(e) => { setSectionNumber(Number(e.target.value)); setBrowsePage(0); setSelectedHadith(null) }}
                className="mt-1 h-10 w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-normal">
                {visibleSections.map((section) => (
                  <option key={section.section_number} value={section.section_number}>
                    {section.section_number}. {formatHadithSectionTitle(section.name, section.name_tr) || 'Giriş / Genel'}
                  </option>
                ))}
              </select>
              {sectionQuery && visibleSections.length === 0 ? <span className="mt-1 block font-normal text-stone-500">Eşleşen bölüm yok.</span> : null}
            </label>
          </div>
          {/* Offline Turkish & Sahih/Hasan filter toggles */}
          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-stone-200 pt-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyTurkish}
                onChange={(e) => setOnlyTurkish(e.target.checked)}
                className="rounded text-rubric-700"
              />
              Yalnızca Türkçe tercümesi hazır olan hadisleri listele (Çevrimdışı hazır meal)
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlySahihHasan}
                onChange={(e) => setOnlySahihHasan(e.target.checked)}
                className="rounded text-emerald-700"
              />
              Sadece Sahîh &amp; Hasen
            </label>
          </div>
        </div>
      )}

      {/* --- TAB 4: NAWAWI FORTY (İmam Nevevî'nin Kırk Hadis'i) --- */}
      {view === 'nawawi' && (
        <div role="tabpanel" className="mb-6">
          {!selectedNawawi ? (
            <div>
              <div className="mb-4 rounded bg-stone-100 p-4 border border-stone-200">
                <h2 className="text-base font-bold text-stone-900">İmam Nevevî'nin Kırk Hadis'i (el-Erba'în en-Neveviyye)</h2>
                <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                  İslam dünyasının en çok okunan başucu hadis mecmuası. 42 hadis-i şerifin Arapça metni, sahih tercümesi, tahrîci ve fıkhî faydaları.
                </p>
                <div className="mt-3">
                  <input
                    type="search"
                    placeholder="Hadis no, sahabi râvî veya kelime ara…"
                    value={nawawiFilter}
                    onChange={(e) => setNawawiFilter(e.target.value)}
                    className="w-full max-w-md rounded-sm border border-stone-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {filteredNawawi.map((item) => (
                  <div
                    key={item.hadith_no}
                    className="flex flex-col justify-between rounded border border-stone-300 bg-white p-4 transition hover:border-rubric-600 hover:bg-stone-50"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="shrink-0 whitespace-nowrap rounded bg-rubric-100 px-2.5 py-0.5 text-xs font-bold text-rubric-800">
                          Hadis {item.hadith_no}
                        </span>
                        <span className="truncate text-xs text-stone-500">{item.takhrij}</span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-stone-900">{item.title_tr}</h3>
                      <p dir="rtl" lang="ar" className="mt-0.5 font-arabic text-xs text-stone-500">{item.title_ar}</p>
                      <p className="mt-1 text-xs font-medium text-stone-700">Râvî: {item.narrator}</p>
                      <p className="mt-2 text-xs leading-5 text-stone-600 line-clamp-3">{item.text_tr}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedNawawi(item)}
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-rubric-700 hover:underline"
                    >
                      Hadisi ve Fıkhî Faydalarını İncele →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-sm border border-stone-300 bg-white p-6 shadow-sm">
              <button
                type="button"
                onClick={() => setSelectedNawawi(null)}
                className="mb-4 inline-flex items-center gap-1.5 rounded border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-medium text-rubric-700 hover:bg-stone-200"
              >
                ← Kırk Hadis Listesine Dön
              </button>
              <div className="border-b border-stone-200 pb-4">
                <span className="rounded bg-rubric-100 px-2.5 py-0.5 text-xs font-bold text-rubric-800">
                  Kırk Hadis — No. {selectedNawawi.hadith_no}
                </span>
                <h2 className="mt-2 text-xl font-bold text-stone-900">{selectedNawawi.title_tr}</h2>
                <p dir="rtl" lang="ar" className="mt-1 font-arabic text-base text-stone-600">{selectedNawawi.title_ar}</p>
                <p className="mt-2 text-xs text-stone-600 font-medium">Rivayet Eden: {selectedNawawi.narrator}</p>
              </div>

              {/* Arabic */}
              <div className="my-6 rounded bg-mushaf-50 p-6 border border-stone-200 text-center" dir="rtl" lang="ar">
                <p className="font-arabic text-xl leading-[2.4] text-stone-950 font-bold">
                  <InteractiveHadithArabicText
                    text={selectedNawawi.text_ar}
                    contextTr={selectedNawawi.text_tr}
                    onSelect={handleArabicSelection}
                  />
                </p>
              </div>

              {/* Turkish */}
              <div className="border-l-2 border-gold-600 pl-4 py-1">
                <p className="text-xs font-bold uppercase tracking-wider text-rubric-700">Türkçe Meali</p>
                <p className="mt-2 text-base leading-7 text-stone-800 whitespace-pre-line">{selectedNawawi.text_tr}</p>
              </div>

              {/* Fıkhî Faydaları */}
              {selectedNawawi.benefits_tr ? (
                <div className="mt-5 rounded bg-amber-50/70 p-4 border border-amber-200 text-sm text-amber-950">
                  <h4 className="font-bold text-xs uppercase tracking-wide text-amber-900 mb-1">
                    Fıkhî & Ahlâkî Faydaları (Dersler ve Hükümler)
                  </h4>
                  <p className="text-xs leading-relaxed">{selectedNawawi.benefits_tr}</p>
                </div>
              ) : null}

              {/* Tahrîc & Collection Jump */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-3 text-xs text-stone-600">
                <span>Tahrîc Kaynağı: {selectedNawawi.takhrij}</span>
                {selectedNawawi.book_ref_id && selectedNawawi.book_ref_num ? (
                  <button
                    type="button"
                    onClick={() => {
                      window.api.getHadithByNumber(selectedNawawi.book_ref_id!, selectedNawawi.book_ref_num!).then((h) => {
                        if (h) selectHadith(h)
                      })
                    }}
                    className="rounded border border-rubric-700 bg-rubric-50 px-3 py-1 font-semibold text-rubric-700 hover:bg-rubric-100"
                  >
                    Külliyatta Oku ({selectedNawawi.book_ref_id} No: {selectedNawawi.book_ref_num}) →
                  </button>
                ) : null}
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- TAB: RIYADUS-SALIHIN (İmam Nevevî Seçkisi) --- */}
      {view === 'riyad' && (
        <div role="tabpanel" className="mb-6 space-y-4">
          <div className="rounded-sm border border-emerald-300 bg-emerald-50/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200 pb-3">
              <div>
                <h2 className="text-base font-bold text-emerald-950">Riyâzü's-Sâlihîn (Sâlihlerin Bahçesi)</h2>
                <p className="text-xs text-stone-600">İmam Nevevî'nin başucu ahlâk, zühd ve amel hadisleri mecmuası</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  placeholder="Riyâz'da hadis ara..."
                  value={riyadSearch}
                  onChange={(e) => setRiyadSearch(e.target.value)}
                  className="rounded border border-stone-300 bg-white px-3 py-1 text-xs text-stone-800 placeholder-stone-400"
                />
                <select
                  value={riyadChapterFilter}
                  onChange={(e) => setRiyadChapterFilter(Number(e.target.value))}
                  className="rounded border border-stone-300 bg-white px-2.5 py-1 text-xs text-stone-700"
                >
                  <option value={0}>Tüm Bölümler ({riyadList.length} Hadis)</option>
                  {Array.from(new Set(riyadList.map((r) => r.chapter_no))).map((cNo) => {
                    const chapter = riyadList.find((r) => r.chapter_no === cNo)
                    return (
                      <option key={cNo} value={cNo}>
                        {cNo}. {chapter?.chapter_title_tr}
                      </option>
                    )
                  })}
                </select>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {riyadList
                .filter((r) => {
                  if (riyadChapterFilter !== 0 && r.chapter_no !== riyadChapterFilter) return false
                  if (!riyadSearch.trim()) return true
                  const q = riyadSearch.toLocaleLowerCase('tr')
                  return (
                    r.chapter_title_tr.toLocaleLowerCase('tr').includes(q) ||
                    r.text_tr.toLocaleLowerCase('tr').includes(q) ||
                    (r.narrator && r.narrator.toLocaleLowerCase('tr').includes(q))
                  )
                })
                .map((item) => (
                  <div key={item.id} className="rounded border border-stone-300 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-2 mb-2">
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-900">
                          Bölüm {item.chapter_no}: {item.chapter_title_tr}
                        </span>
                        {item.chapter_title_ar ? (
                          <span dir="rtl" className="font-arabic text-xs text-stone-500">
                            {item.chapter_title_ar}
                          </span>
                        ) : null}
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-stone-500">Hadis #{item.hadith_no}</span>
                    </div>

                    {item.narrator ? (
                      <p className="text-xs font-semibold text-rubric-700 mb-2">Râvî: {item.narrator}</p>
                    ) : null}

                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-right text-lg text-stone-950 leading-[2.2] bg-mushaf-50/60 p-3 rounded"
                    >
                      <InteractiveHadithArabicText
                        text={item.text_ar}
                        contextTr={item.text_tr}
                        onSelect={handleArabicSelection}
                      />
                    </p>

                    <div className="mt-3 border-l-2 border-emerald-600/70 pl-3">
                      <p className="text-xs text-stone-800 leading-relaxed font-sans">{item.text_tr}</p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2 text-[11px] text-stone-500">
                      <span>Kaynak: {item.source_book_id ? item.source_book_id.toUpperCase() : 'Kütüb-i Sitte'} (No: {item.source_hadith_no})</span>
                      {item.source_book_id && item.source_hadith_no ? (
                        <button
                          type="button"
                          onClick={() => {
                            window.api.getHadithByNumber(item.source_book_id!, item.source_hadith_no!).then((h) => {
                              if (h) selectHadith(h)
                            })
                          }}
                          className="rounded border border-stone-300 bg-stone-50 px-2 py-0.5 text-xs font-medium text-rubric-700 hover:bg-stone-200"
                        >
                          Külliyatta Gör →
                        </button>
                      ) : null}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB: FLASHCARD & MEMORIZATION (Günün Hadisi & Ezber Modu) --- */}
      {view === 'flashcard' && (
        <div role="tabpanel" className="mb-6 space-y-6">
          {/* Daily Hadith / Flashcard View */}
          <div className="rounded-sm border border-amber-300 bg-amber-50/40 p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-200 px-3 py-0.5 text-xs font-bold text-amber-900">
                  Günün Hadis Kartı (Tefekkür & Ezber)
                </span>
                <span className="text-xs text-stone-600">
                  {new Date(Date.now() + dailySeedOffset * 86400000).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDailySeedOffset((offset) => offset + 1)}
                  className="rounded border border-stone-300 bg-white px-2.5 py-1 text-xs text-stone-700 hover:bg-stone-100"
                >
                  Sonraki Hadis Kartı ⏭️
                </button>
                <button
                  type="button"
                  onClick={() => setDailySeedOffset(Math.floor(Math.random() * 50))}
                  className="rounded border border-stone-300 bg-white px-2.5 py-1 text-xs text-stone-700 hover:bg-stone-100"
                >
                  Rastgele Hadis </button>
              </div>
            </div>

            {dailyHadith ? (
              <div className="mt-4">
                <div className="text-xs text-stone-600 mb-2">
                  <span className="font-semibold">{dailyHadith.book_title ?? dailyHadith.book_id} · Hadis No. {dailyHadith.hadith_number}</span>
                  {dailyHadith.section_name ? <span> · {dailyHadith.section_name}</span> : null}
                </div>

                {/* Card Arabic */}
                <div className="rounded bg-mushaf-50 p-6 border border-amber-200 text-center my-3" dir="rtl" lang="ar">
                  <p className="font-arabic text-2xl font-bold leading-[2.4] text-stone-950">{dailyHadith.text_ar}</p>
                </div>

                {/* Reveal Translation Toggle */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setFlashcardRevealed((v) => !v)}
                    className="rounded bg-amber-800 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-900 transition"
                  >
                    {flashcardRevealed ? 'Türkçe Tercümeyi Gizle ' : 'Türkçe Tercümeyi Göster (Kendini Sına)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => selectHadith(dailyHadith)}
                    className="text-xs font-semibold text-rubric-700 hover:underline"
                  >
                    Külliyatta Detaylı Oku →
                  </button>
                </div>

                {flashcardRevealed && dailyHadith.text_tr ? (
                  <div className="mt-4 rounded bg-white p-4 border border-stone-200">
                    <p className="text-xs font-bold text-rubric-700 uppercase">Türkçe Tercüme</p>
                    <p className="mt-1.5 text-base leading-7 text-stone-800">{dailyHadith.text_tr}</p>
                  </div>
                ) : null}

                {/* Status action buttons */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-amber-200 pt-3">
                  <span className="text-xs font-semibold text-stone-700">Ezber Durumu:</span>
                  <button
                    type="button"
                    onClick={() => void updateMemorization(dailyHadith, 'memorized')}
                    className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    ✓ Ezberledim
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateMemorization(dailyHadith, 'reviewing')}
                    className="rounded bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                  >
                    Tekrar Ediliyor
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateMemorization(dailyHadith, 'to_memorize')}
                    className="rounded bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    Ezberlenecek Listeme Ekle
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-stone-600">Günün hadisi yükleniyor…</p>
            )}
          </div>

          {/* User's Memorization Tracker List */}
          <div className="rounded-sm border border-stone-300 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-stone-900">Ezber Takip Defteri</h3>
                <p className="text-xs text-stone-500">
                  Kişisel hadis ezber listeniz ({memorizedList.length} kayıtlı hadis)
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setMemorizeFilter('all')}
                  className={`rounded px-2.5 py-1 font-medium ${memorizeFilter === 'all' ? 'bg-rubric-700 text-white' : 'bg-stone-100 text-stone-700'}`}
                >
                  Tümü ({memorizedList.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMemorizeFilter('memorized')}
                  className={`rounded px-2.5 py-1 font-medium ${memorizeFilter === 'memorized' ? 'bg-emerald-700 text-white' : 'bg-stone-100 text-stone-700'}`}
                >
                  Ezberlenen ({memorizedList.filter((m) => m.status === 'memorized').length})
                </button>
                <button
                  type="button"
                  onClick={() => setMemorizeFilter('reviewing')}
                  className={`rounded px-2.5 py-1 font-medium ${memorizeFilter === 'reviewing' ? 'bg-amber-700 text-white' : 'bg-stone-100 text-stone-700'}`}
                >
                  Tekrar Edilen ({memorizedList.filter((m) => m.status === 'reviewing').length})
                </button>
              </div>
            </div>

            {filteredMemorized.length === 0 ? (
              <p className="mt-4 text-xs text-stone-500">
                Henüz bu filtrede hadis bulunmuyor. Hadis okurken "Ezberledim" veya "Ezber Listesine Ekle" butonlarını kullanarak listenizi oluşturabilirsiniz.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-stone-200">
                {filteredMemorized.map((item) => (
                  <li key={`${item.book_id}:${item.hadith_number}`} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-rubric-700">{item.book_title} No. {item.hadith_number}</span>
                        <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          item.status === 'memorized' ? 'bg-emerald-100 text-emerald-800' : item.status === 'reviewing' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {item.status === 'memorized' ? 'Ezberlendi' : item.status === 'reviewing' ? 'Tekrar Ediliyor' : 'Ezberlenecek'}
                        </span>
                      </div>
                      {item.text_tr ? <p className="mt-1 text-xs text-stone-700 line-clamp-2">{item.text_tr}</p> : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          window.api.getHadithByNumber(item.book_id, item.hadith_number).then((h) => {
                            if (h) selectHadith(h)
                          })
                        }}
                        className="rounded border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-rubric-700 hover:bg-stone-200"
                      >
                        Oku →
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateMemorization({ book_id: item.book_id, hadith_number: item.hadith_number } as Hadith, null)}
                        className="rounded border border-red-200 bg-red-50 px-2 py-1 text-[11px] text-red-700 hover:bg-red-100"
                        title="Listeden Çıkar"
                      >
                        </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {jumpError ? <p role="status" className="mb-4 text-sm text-red-700">{jumpError}</p> : null}
      {searchError && view === 'search' ? <p role="status" className="mb-4 text-sm text-red-700">Arama yapılamadı: {searchError}</p> : null}

      {/* Results for Browse & Search */}
      {(view === 'search' || view === 'browse') && (
        <div className="max-w-5xl">
          <section aria-label={view === 'search' ? 'Arama sonuçları' : 'Bölümdeki hadisler'}>
            {view === 'search' ? (
              <>
                <h2 className="mb-3 text-sm font-semibold text-stone-800">{searching ? 'Aranıyor…' : searchResults ? `${searchResults.total} sonuç` : 'Tüm kitaplarda arama'}</h2>
                {searchResults === null && !searching ? <p className="rounded-sm border border-stone-300 bg-white p-4 text-sm leading-6 text-stone-600">Arama kutusuna Arapça veya Türkçe bir kelime yaz. Bir kitaba göre daraltmak istersen arama kapsamını seç.</p> : null}
                {searchResults?.total === 0 ? <p className="text-sm text-stone-600">Eşleşen hadis bulunamadı. Başka bir kelime deneyebilir veya arama kapsamını genişletebilirsin.</p> : null}
                <ul className="grid gap-3 md:grid-cols-2">{displayedSearchItems?.map(renderResult)}</ul>
                {renderPageControls(searchResults, setSearchPage)}
              </>
            ) : (
              <>
                <h2 className="mb-3 text-sm font-semibold text-stone-800">
                  {(() => {
                    const sec = sections.find((section) => section.section_number === sectionNumber)
                    return sec ? formatHadithSectionTitle(sec.name, sec.name_tr) : 'Bölümdeki hadisler'
                  })()}
                </h2>
                <ul className="grid gap-3 md:grid-cols-2">{displayedHadiths?.map(renderResult)}</ul>
                {renderPageControls(hadiths, setBrowsePage)}
                {sections.length === 0 ? <p className="text-sm text-stone-600">Bu kitapta bölüm bulunamadı.</p> : null}
              </>
            )}
          </section>
        </div>
      )}
      {shareCardData && (
        <ShareCardModal data={shareCardData} onClose={() => setShareCardData(null)} />
      )}
    </div>
  )
}
