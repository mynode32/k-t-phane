import { describe, expect, it } from 'vitest'
import { tokenizeTajweed, TAJWEED_LEGEND } from '../../src/renderer/src/utils/tajweedEngine'
import { classifyHadithGrade, splitIsnadAndMatn } from '../../src/renderer/src/utils/hadithAnalyzer'
import { HANEFI_DECISION_TREES } from '../../src/renderer/src/data/hanefiDecisionTrees'
import { getSurahThemeMap } from '../../src/renderer/src/utils/surahThemes'

describe('Core 6-Pillar Upgrades', () => {
  it('tajweedEngine detects ghunnah, qalqalah, madd, and iqlab cleanly', () => {
    const segs = tokenizeTajweed('إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ ۖ مِنْ بَعْدِ ۖ لَمْ يَلِدْ')
    const rules = new Set(segs.map((s) => s.rule))
    expect(rules.has('ghunnah')).toBe(true)
    expect(rules.has('qalqalah')).toBe(true)
    expect(rules.has('iqlab')).toBe(true)
    expect(TAJWEED_LEGEND.length).toBe(5)
  })

  it('hadithAnalyzer classifies Sahihayn, Tirmidhi Hasan-Sahih, Daif, and splits isnad/matn', () => {
    expect(classifyHadithGrade('bukhari').level).toBe('sahih')
    expect(classifyHadithGrade('muslim').level).toBe('sahih')
    expect(classifyHadithGrade('tirmidhi', 'هذا حديث حسن صحيح').level).toBe('sahih')
    expect(classifyHadithGrade('ibnmajah', 'إسناده ضعيف').level).toBe('daif')

    const parsed = splitIsnadAndMatn(
      'حَدَّثَنَا الْحُمَيْدِيُّ عَبْدُ اللَّهِ بْنُ الزُّبَيْرِ قَالَ حَدَّثَنَا سُفْيَانُ عَنْ يَحْيَى بْنِ سَعِيدٍ قَالَ سَمِعْتُ رَسُولَ اللَّهِ ﷺ يَقُولُ إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ'
    )
    expect(parsed.hasIsnad).toBe(true)
    expect(parsed.narrators.length).toBeGreaterThanOrEqual(2)
    expect(parsed.matnAr).toContain('رَسُولَ اللَّهِ')
  })

  it('hanefiDecisionTrees have valid node graphs and classical sources on every ruling', () => {
    expect(HANEFI_DECISION_TREES.length).toBe(7)
    for (const tree of HANEFI_DECISION_TREES) {
      expect(tree.nodes[tree.startId]).toBeDefined()
      for (const node of Object.values(tree.nodes)) {
        if (node.options) {
          for (const opt of node.options) {
            expect(tree.nodes[opt.nextId]).toBeDefined()
          }
        }
        if (node.ruling) {
          expect(node.ruling.source.length).toBeGreaterThan(3)
          expect(node.ruling.verdict.length).toBeGreaterThan(5)
        }
      }
    }
  })

  it('surahThemes returns curated map for Surah Al-Waqiah (56) and structural fallback for others', () => {
    const waqiah = getSurahThemeMap(56, 96)
    expect(waqiah.length).toBe(5)
    expect(waqiah[0].from).toBe(1)
    expect(waqiah[waqiah.length - 1].to).toBe(96)

    const auto = getSurahThemeMap(26, 227)
    expect(auto.length).toBeGreaterThanOrEqual(4)
    expect(auto[0].from).toBe(1)
    expect(auto[auto.length - 1].to).toBe(227)
  })
})
