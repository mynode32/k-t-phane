import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { app } from 'electron'
import * as yaml from 'js-yaml'

// Hazır ekran tipleri (CLAUDE.md §7.3). Yeni bir bölüm bu tiplerden birini seçer.
export type SectionScreen =
  | 'ayet_karsilastirma'
  | 'konu_karsilastirma'
  | 'genel_okuyucu'
  | 'sozluk'
  | 'sohbet'

export interface SectionConfig {
  id: string
  title: string
  icon: string
  screen: SectionScreen
}

const VALID_SCREENS: ReadonlySet<string> = new Set<SectionScreen>([
  'ayet_karsilastirma',
  'konu_karsilastirma',
  'genel_okuyucu',
  'sozluk',
  'sohbet'
])

const DEFAULT_ICON = 'book'

/**
 * sections.yaml metnini doğrulanmış SectionConfig listesine çevirir.
 * Geçersiz/eksik alanlı kayıtlar sessizce atlanır (menü bozulmasın diye).
 */
export function parseSections(text: string): SectionConfig[] {
  let parsed: unknown
  try {
    parsed = yaml.load(text)
  } catch {
    return []
  }
  if (!Array.isArray(parsed)) return []

  const out: SectionConfig[] = []
  for (const raw of parsed) {
    if (!raw || typeof raw !== 'object') continue
    const r = raw as Record<string, unknown>
    const id = typeof r.id === 'string' ? r.id.trim() : ''
    const title = typeof r.title === 'string' ? r.title.trim() : ''
    const icon = typeof r.icon === 'string' && r.icon.trim() ? r.icon.trim() : DEFAULT_ICON
    const screen = typeof r.screen === 'string' ? r.screen.trim() : ''
    if (!id || !title) continue
    if (!VALID_SCREENS.has(screen)) continue
    out.push({ id, title, icon, screen: screen as SectionScreen })
  }
  return out
}

function candidatePaths(): string[] {
  if (app.isPackaged) {
    return [
      join(process.resourcesPath, 'sections.yaml'),
      join(process.cwd(), 'sections.yaml')
    ]
  }
  // Geliştirme: out/main -> app -> proje kökü
  return [
    join(__dirname, '..', '..', '..', 'sections.yaml'),
    join(process.cwd(), '..', 'sections.yaml'),
    join(process.cwd(), 'sections.yaml')
  ]
}

/**
 * sections.yaml'ı diskten okur. Dosya bulunamaz/parse edilemezse boş dizi döner;
 * çağıran taraf (renderer) kendi varsayılan listesine düşer, uygulama bozulmaz.
 */
export function readSectionsConfig(): SectionConfig[] {
  for (const path of candidatePaths()) {
    if (!existsSync(path)) continue
    try {
      const sections = parseSections(readFileSync(path, 'utf-8'))
      if (sections.length > 0) return sections
    } catch {
      // sıradaki adayı dene
    }
  }
  return []
}
