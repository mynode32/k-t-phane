import type { KutuphanemApi } from '../../../preload'

export type RuntimePlatform = 'electron' | 'mobile' | 'web'

export interface ContentPackageInfo {
  id: string
  name: string
  description: string
  estimatedSizeMb: number
  required: boolean
  mobileDefault: boolean
}

export const CONTENT_PACKAGES: ContentPackageInfo[] = [
  {
    id: 'core-quran',
    name: "Çekirdek Kur'an-ı Kerim & 4 Meal",
    description: 'Tam Mushaf (6.236 âyet), 4 Türkçe meal, kelime irabı ve Esbâb-ı Nüzûl.',
    estimatedSizeMb: 11.32,
    required: true,
    mobileDefault: true
  },
  {
    id: 'lugat-zikir',
    name: 'Lügat, Kök Sözlüğü & Zikir',
    description: "Kök sözlüğü, 40.000+ ıstılah, Delâilü'l-Hayrât, Hısnü'l-Müslim ve el-Ezkâr.",
    estimatedSizeMb: 20.94,
    required: false,
    mobileDefault: true
  },
  {
    id: 'hanefi-fikih',
    name: 'Hanefî Fıkıh Külliyatı',
    description: "Kudûrî, Hidâye, İhtiyâr, Mebsût, Bedâiu's-Sanâi', Reddü'l-Muhtâr, Binâye ve Mecelle.",
    estimatedSizeMb: 175.0,
    required: false,
    mobileDefault: true
  },
  {
    id: 'siyer-klasikler',
    name: 'Siyer-i Nebî, Usûl & Klasikler',
    description: 'Sîretü İbn Hişâm (49 olay bağlantılı), el-Fusûl, Şemâil, Fıkıh Usûlü ve Ahlâk eserleri.',
    estimatedSizeMb: 85.54,
    required: false,
    mobileDefault: false
  },
  {
    id: 'hadis-kutub-sitte',
    name: 'Kütüb-i Sitte Hadis Külliyatı',
    description: 'Buhârî, Müslim, Ebû Dâvûd, Tirmizî, Nesâî ve İbn Mâce tam metin + FTS5 arama.',
    estimatedSizeMb: 195.0,
    required: false,
    mobileDefault: true
  },
  {
    id: 'hadis-ek',
    name: 'Ek Klasik Hadis Mecmuaları',
    description: "Riyâzü's-Sâlihîn, Sünen-i Dârimî, Mişkâtü'l-Mesâbîh ve Muvatta.",
    estimatedSizeMb: 83.48,
    required: false,
    mobileDefault: false
  },
  {
    id: 'tefsir-tr',
    name: 'Türkçe Tefsir Paketi',
    description: "Elmalılı Hamdi Yazır, Kur'an Yolu, Celâleyn ve İbn Kesîr seçkileri.",
    estimatedSizeMb: 420.0,
    required: false,
    mobileDefault: true
  },
  {
    id: 'tefsir-ar',
    name: 'Klasik Arapça Büyük Tefsirler',
    description: 'Taberî, Râzî, Kurtubî, İbn Kesîr, Zemahşerî, Beyzâvî, Nesefî ve Âlûsî tam metin.',
    estimatedSizeMb: 2770.36,
    required: false,
    mobileDefault: false
  }
]

let mobileClientOverride: Partial<KutuphanemApi> | null = null

/**
 * Registers a native mobile SQLite bridge (e.g. Capacitor SQLite or Tauri Mobile)
 * so the React UI can run identically outside Electron without touching component code.
 */
export function registerMobileLibraryClient(client: Partial<KutuphanemApi>): void {
  mobileClientOverride = client
}

export function clearMobileLibraryClient(): void {
  mobileClientOverride = null
}

export function detectPlatform(): RuntimePlatform {
  if (mobileClientOverride) return 'mobile'
  if (typeof window === 'undefined') return 'web'
  const w = window as unknown as Record<string, unknown>
  const cap = w.Capacitor as { isNativePlatform?: () => boolean } | undefined
  if ((cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) || w.__TAURI_MOBILE__) {
    return 'mobile'
  }
  if (typeof w.api === 'object' && w.api !== null) {
    return 'electron'
  }
  return 'web'
}

export function getLibraryClient(): KutuphanemApi {
  if (mobileClientOverride) {
    return mobileClientOverride as KutuphanemApi
  }
  if (typeof window !== 'undefined' && window.api) {
    return window.api
  }
  throw new Error('Kütüphanem veri istemcisi (Electron IPC veya Mobil SQLite köprüsü) bulunamadı.')
}
