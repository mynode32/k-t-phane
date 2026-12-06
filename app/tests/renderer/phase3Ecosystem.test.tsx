// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expandSemanticQuery } from '../../src/main/db/islamicConceptIndex'
import { GlobalSearch } from '../../src/renderer/src/components/GlobalSearch'
import {
  buildWifiSyncQrUrl,
  collectSyncBundle,
  mergeSyncBundle,
  parseSyncBundle
} from '../../src/renderer/src/utils/syncBundle'
import { getLicenseStats, isOpenCoreTafsirId } from '../../src/renderer/src/utils/sourceLicenses'
import { Settings } from '../../src/renderer/src/components/Settings'

describe('Faz 3 — Semantik Hibrit Arama, .kutuphanem / Wi-Fi QR Senkron & Lisans Ayrımı', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    localStorage.clear()
  })

  it('İslâmî kavram motoru günlük Türkçe soruları temel âyet ve klasik terimlere eşler', () => {
    const komsu = expandSemanticQuery('Komşu hakkı hakkında ayet, hadis ve Hanefî hükmü nedir?')
    expect(komsu.matchedConcepts[0]?.id).toBe('komsu-hakki')
    expect(komsu.anchorAyahs).toContainEqual({ surah: 4, ayah: 36 })
    expect(komsu.expandedTerms).toContain('komşu')

    const borc = expandSemanticQuery('Borçluya mühlet vermenin tefsirlerdeki yeri nedir?')
    expect(borc.matchedConcepts[0]?.id).toBe('borc-muhlet')
    expect(borc.anchorAyahs).toContainEqual({ surah: 2, ayah: 280 })

    const unknown = expandSemanticQuery('xyzqwerty anlamsiz ifade')
    expect(unknown.matchedConcepts).toHaveLength(0)
    expect(unknown.anchorAyahs).toHaveLength(0)
  })

  it('GlobalSearch kavram eşleşmesi bandını ve tıklanabilir âyet delillerini gösterir', async () => {
    const onGoToAyah = vi.fn()
    const globalSearch = vi.fn().mockResolvedValue({
      ayahs: [],
      tafsirs: [],
      hadiths: [],
      bookSections: [],
      totals: { ayahs: 0, tafsirs: 0, hadiths: 0, bookSections: 0 }
    })
    ;(window as unknown as { api: unknown }).api = { globalSearch }

    render(
      <GlobalSearch
        initialQuery="komşu hakkı"
        onGoToAyah={onGoToAyah}
        onGoToHadith={vi.fn()}
        onGoToBookSection={vi.fn()}
      />
    )

    await waitFor(() => {
      expect(screen.getByRole('region', { name: 'Kavram Eşleşmesi' })).toBeInTheDocument()
      expect(screen.getByText(/Komşu Hakkı/)).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: '4:36 →' }))
    expect(onGoToAyah).toHaveBeenCalledWith(4, 36)
  })

  it('.kutuphanem senkron paketi toplar ve ikinci cihazda duplike etmeden birleştirir', async () => {
    const store = new Map<string, string>()
    const addBookmark = vi.fn().mockResolvedValue(undefined)
    const addNote = vi.fn().mockResolvedValue(undefined)
    const setHatimJuz = vi.fn().mockResolvedValue(undefined)
    const setReadingProgress = vi.fn().mockResolvedValue(undefined)
    const setSetting = vi.fn().mockImplementation(async (k: string, v: string) => {
      store.set(k, v)
    })

    ;(window as unknown as { api: unknown }).api = {
      listBookmarks: vi.fn().mockResolvedValue([{ target_type: 'ayah', target_id: '2:255' }]),
      listAllNotes: vi.fn().mockResolvedValue([{ target_type: 'ayah', target_id: '2:255', text: 'Âyetel Kürsî notu' }]),
      getHatimTracker: vi.fn().mockResolvedValue([
        { juz_number: 1, is_completed: true, completed_at: '2026-12-06' },
        { juz_number: 2, is_completed: false, completed_at: null }
      ]),
      getReadingProgress: vi.fn().mockResolvedValue({ surah: 2, ayah: 280 }),
      getSetting: vi.fn().mockImplementation(async (k: string) => store.get(k) ?? null),
      setSetting,
      addBookmark,
      addNote,
      setHatimJuz,
      setReadingProgress
    }

    const exported = await collectSyncBundle()
    expect(exported.format).toBe('kutuphanem-sync-v2')
    expect(exported.bookmarks).toHaveLength(1)
    expect(exported.notes).toHaveLength(1)
    expect(exported.hatimCompletedJuzs).toEqual([1])

    // İkinci cihaz simülasyonu: yerelde 1. cüz var, remote pakette 1 ve 3. cüz + yeni not ve yer imi olsun
    const remote = parseSyncBundle(
      JSON.stringify({
        ...exported,
        bookmarks: [
          { target_type: 'ayah', target_id: '2:255' }, // zaten var -> eklenmemeli
          { target_type: 'ayah', target_id: '4:36' } // yeni -> eklenmeli
        ],
        notes: [
          { target_type: 'ayah', target_id: '2:255', text: 'Âyetel Kürsî notu' }, // zaten var
          { target_type: 'ayah', target_id: '4:36', text: 'Komşu hakkı notu' } // yeni
        ],
        hatimCompletedJuzs: [1, 3]
      })
    )

    const merged = await mergeSyncBundle(remote)
    expect(merged.bookmarksAdded).toBe(1)
    expect(merged.notesAdded).toBe(1)
    expect(merged.hatimJuzsMerged).toBe(1)
    expect(addBookmark).toHaveBeenCalledWith('ayah', '4:36')
    expect(addNote).toHaveBeenCalledWith('ayah', '4:36', 'Komşu hakkı notu')
    expect(setHatimJuz).toHaveBeenCalledWith(3, true)
    expect(buildWifiSyncQrUrl('http://192.168.1.5:8765/')).toContain('section=ayarlar&sync=')
  })

  it('Açık Çekirdek / Kişisel Paket lisans sınıflandırması ve Ayarlar QR + Lisans UI çalışır', async () => {
    const stats = getLicenseStats()
    expect(stats.openCoreCount).toBeGreaterThanOrEqual(5)
    expect(stats.personalPackCount).toBeGreaterThanOrEqual(2)
    expect(isOpenCoreTafsirId('ar-tafsir-al-tabari')).toBe(true)
    expect(isOpenCoreTafsirId('tr-tefsir-taberi')).toBe(false)

    const setSetting = vi.fn().mockResolvedValue(undefined)
    ;(window as unknown as { api: unknown }).api = {
      getDataDir: vi.fn().mockResolvedValue('C:\\kutuphanem'),
      getAppVersion: vi.fn().mockResolvedValue('0.2.0'),
      getSetting: vi.fn().mockResolvedValue(null),
      setSetting,
      listAiModels: vi.fn().mockResolvedValue([])
    }

    render(<Settings />)

    expect(screen.getByText(/\.kutuphanem & Wi-Fi QR/i)).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Telif ve Kaynak Lisansları' })).toBeInTheDocument()

    // Wi-Fi QR kodunu aç
    fireEvent.click(screen.getByRole('button', { name: /Wi-Fi QR Kodu Göster/i }))
    await waitFor(() => {
      expect(screen.getByLabelText('Wi-Fi eşitleme QR kodu')).toBeInTheDocument()
    })

    // Açık Çekirdek modunu aç
    fireEvent.click(screen.getByLabelText(/Yalnızca Açık Lisanslı Çekirdek Modu/i))
    await waitFor(() => {
      expect(setSetting).toHaveBeenCalledWith('license:open_core_only_v1', 'true')
    })
  })
})
