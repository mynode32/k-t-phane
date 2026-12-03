export type MecelleCategoryId =
  | 'mukaddime'
  | 'niyet'
  | 'yakin'
  | 'mesakkat'
  | 'zarar'
  | 'orf'
  | 'akit_beyan'
  | 'mulkiyet_tazmin'
  | 'ispat_yargi'

export interface MecelleArticle {
  no: number
  category: MecelleCategoryId
  arabic: string
  translit: string
  ottoman: string
  turkish: string
  evidence: string
  commentary: string
  examples: {
    classic: string
    modern: string
  }
  exception: string
  related: number[]
}

export interface MecelleCategoryMeta {
  id: MecelleCategoryId
  title: string
  subtitle: string
  rangeLabel: string
  badgeClass: string
}

export const MECELLE_CATEGORIES: MecelleCategoryMeta[] = [
  {
    id: 'mukaddime',
    title: 'Mukaddime (Fıkhın Tarifi)',
    subtitle: 'İlm-i fıkhın tanımı ve taksimi',
    rangeLabel: 'Md. 1',
    badgeClass: 'border-stone-400 bg-stone-100 text-stone-800'
  },
  {
    id: 'niyet',
    title: '1. Ana Kâide: Niyet & Maksat',
    subtitle: 'el-Umûru bi-makâsıdihâ — İşlerde maksat esastır',
    rangeLabel: 'Md. 2–3',
    badgeClass: 'border-emerald-500/40 bg-emerald-50 text-emerald-800'
  },
  {
    id: 'yakin',
    title: '2. Ana Kâide: Şek & Yakîn',
    subtitle: 'el-Yakînu lâ yezûlü bi’ş-şekk — Kesin bilgi şüpheyle bozulmaz',
    rangeLabel: 'Md. 4–16',
    badgeClass: 'border-sky-500/40 bg-sky-50 text-sky-800'
  },
  {
    id: 'mesakkat',
    title: '3. Ana Kâide: Meşakkat & Teysîr',
    subtitle: 'el-Meşakkatü teclibü’t-teysîr — Zorluk kolaylığı getirir',
    rangeLabel: 'Md. 17–18, 21–24',
    badgeClass: 'border-amber-500/40 bg-amber-50 text-amber-900'
  },
  {
    id: 'zarar',
    title: '4. Ana Kâide: Zararın Giderilmesi',
    subtitle: 'ed-Dararu yüzâl — Zarar giderilir',
    rangeLabel: 'Md. 19–20, 25–34',
    badgeClass: 'border-rose-500/40 bg-rose-50 text-rose-800'
  },
  {
    id: 'orf',
    title: '5. Ana Kâide: Örf & Âdet',
    subtitle: 'el-Âdetü muhakkemetün — Âdet hakem kılınır',
    rangeLabel: 'Md. 36–45',
    badgeClass: 'border-violet-500/40 bg-violet-50 text-violet-800'
  },
  {
    id: 'akit_beyan',
    title: 'Akit, Tâbiyet & İrade Beyanı',
    subtitle: 'Sözlerin yorumu, teb’iyet ve hukukî tasarruf ilkeleri',
    rangeLabel: 'Md. 35, 46–72',
    badgeClass: 'border-teal-500/40 bg-teal-50 text-teal-800'
  },
  {
    id: 'ispat_yargi',
    title: 'İspat, Beyyine, İkrar & Yargı',
    subtitle: 'İspat yükü, yemin, ikrar, tenâkuz ve hâkim hükmü',
    rangeLabel: 'Md. 73–82',
    badgeClass: 'border-indigo-500/40 bg-indigo-50 text-indigo-800'
  },
  {
    id: 'mulkiyet_tazmin',
    title: 'Mülkiyet, Külfet-Nimet & Tazminat',
    subtitle: 'Hukukî sorumluluk, mübâşir-mütesebbib ve tazmin esasları',
    rangeLabel: 'Md. 83–100',
    badgeClass: 'border-orange-500/40 bg-orange-50 text-orange-900'
  }
]
