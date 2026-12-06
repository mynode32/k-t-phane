// Faz 3 — Telif ve Lisans Netliği (Geniş Dağıtım Öncesi Açık Çekirdek / Kişisel Paket Ayrımı)
// Kütüphanem içindeki her kaynağın lisans statüsünü, atıf metnini ve dağıtım kapsamını şeffaf biçimde sınıflandırır.

export type LicenseTier = 'open_core' | 'personal_pack'

export interface SourceLicenseRecord {
  id: string
  name: string
  category: "Kur'an" | 'Meâl' | 'Tefsir' | 'Hadis' | 'Fıkıh & Mecelle' | 'Lügat & Siyer'
  tier: LicenseTier
  licenseLabel: string
  attribution: string
  distributionNote: string
}

export const OPEN_CORE_ONLY_SETTING_KEY = 'license:open_core_only_v1'

export const SOURCE_LICENSES: SourceLicenseRecord[] = [
  {
    id: 'quran-uthmani-tanzil',
    name: "Kur'an-ı Kerim (Osmânî Hat · Tanzil 1.1)",
    category: "Kur'an",
    tier: 'open_core',
    licenseLabel: 'CC BY 3.0',
    attribution: 'Tanzil Project (tanzil.net), Uthmani 1.1 (2007–2021)',
    distributionNote: 'Açık lisanslı; mağaza ve genel dağıtımda doğrudan yer alabilir.'
  },
  {
    id: 'quran-morphology-qac',
    name: 'Kelime Kök & Sarf Verisi (Quranic Arabic Corpus)',
    category: 'Lügat & Siyer',
    tier: 'open_core',
    licenseLabel: 'GNU GPL / Açık Akademik',
    attribution: 'University of Leeds — Quranic Arabic Corpus (corpus.quran.com)',
    distributionNote: 'Açık akademik veri; atıfla dağıtılabilir.'
  },
  {
    id: 'tafsir-classical-arabic',
    name: 'Klasik Arapça Tefsirler (Taberî, İbn Kesîr, Kurtubî, Râzî, Celâleyn, Zemahşerî, Begavî vb.)',
    category: 'Tefsir',
    tier: 'open_core',
    licenseLabel: 'Kamu Malı (Klasik Eser)',
    attribution: 'Klasik İslâm mirası (müellif vefat tarihleri H. 310–1270) · açık dijital metin derlemeleri',
    distributionNote: 'Telif süresi dolmuş klasik metinlerdir; açık çekirdekte güvenle dağıtılabilir.'
  },
  {
    id: 'hadith-kutub-tisaa',
    name: 'Kütüb-i Tis‘a Arapça Hadis Külliyatı & HadeethEnc Türkçe Çevirileri',
    category: 'Hadis',
    tier: 'open_core',
    licenseLabel: 'Kamu Malı + Açık API (HadeethEnc)',
    attribution: 'Klasik hadis mecmuaları + HadeethEnc.com açık çeviri projesi',
    distributionNote: 'Arapça asıl metinler kamu malıdır; HadeethEnc çevirileri atıfla açık kullanıma uygundur.'
  },
  {
    id: 'fiqh-classical-mecelle',
    name: 'Klasik Hanefî Fıkhı Metinleri (Hidâye, Kudûrî, Mültekâ) & Mecelle-i Ahkâm-ı Adliyye',
    category: 'Fıkıh & Mecelle',
    tier: 'open_core',
    licenseLabel: 'Kamu Malı (Klasik & Kanun Metni)',
    attribution: 'Klasik Hanefî fıkıh metinleri ve 1876 tarihli Mecelle-i Ahkâm-ı Adliyye',
    distributionNote: 'Kamu malı statüsündedir; genel dağıtımda doğrudan yer alabilir.'
  },
  {
    id: 'meal-modern-turkish',
    name: 'Modern Türkçe Meâller (Diyanet, Elmalılı Sade, Ömer Nasuhi Bilmen, Suat Yıldırım)',
    category: 'Meâl',
    tier: 'personal_pack',
    licenseLabel: 'Kişisel Kullanım / Yayıncı İzni Gerekli',
    attribution: 'Diyanet İşleri Başkanlığı & ilgili müellif/yayınevi telif hakları saklıdır',
    distributionNote: 'Genel mağaza dağıtımı öncesi resmî izin alınmalı veya kullanıcı tarafından harici paket olarak eklenmelidir.'
  },
  {
    id: 'tefsir-modern-turkish',
    name: 'Modern Türkçe Tefsir Çevirileri (Taberî TR, İbn Kesîr TR, Kurtubî TR, Elmalılı Sade)',
    category: 'Tefsir',
    tier: 'personal_pack',
    licenseLabel: 'Kişisel Çalışma Paketi',
    attribution: 'İlgili mütercim ve yayınevlerinin tercüme telif hakları saklıdır',
    distributionNote: 'Yalnızca kişisel/akademik çalışma paketinde yer alır; açık çekirdek modunda ayrıştırılır.'
  }
]

export function getLicenseStats(): {
  total: number
  openCoreCount: number
  personalPackCount: number
} {
  const openCoreCount = SOURCE_LICENSES.filter((s) => s.tier === 'open_core').length
  const personalPackCount = SOURCE_LICENSES.filter((s) => s.tier === 'personal_pack').length
  return {
    total: SOURCE_LICENSES.length,
    openCoreCount,
    personalPackCount
  }
}

export function isOpenCoreTafsirId(sourceId: string): boolean {
  return sourceId.startsWith('ar-') || sourceId === 'tr-tefsir-elmalili-orijinal'
}
