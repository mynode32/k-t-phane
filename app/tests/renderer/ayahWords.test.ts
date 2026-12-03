import { describe, expect, it } from 'vitest'
import { tokenizeAyahWords } from '../../src/renderer/src/utils/ayahWords'

describe('tokenizeAyahWords', () => {
  it('assigns sequential 1-based positions for Fatiha 1:1', () => {
    const tokens = tokenizeAyahWords('بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ', 1, 1)
    expect(tokens.map((t) => t.position)).toEqual([1, 2, 3, 4])
    expect(tokens.every((t) => t.targetSurah === 1 && t.targetAyah === 1)).toBe(true)
  })

  it('skips Quranic pause marks without shifting subsequent word positions (2:2)', () => {
    const tokens = tokenizeAyahWords('ذَٰلِكَ ٱلْكِتَـٰبُ لَا رَيْبَ ۛ فِيهِ ۛ هُدًى لِّلْمُتَّقِينَ', 2, 2)
    const positions = tokens.map((t) => t.position)
    expect(positions).toEqual([1, 2, 3, 4, null, 5, null, 6, 7])
  })

  it('maps prepended Besmele on 2:1 to 1:1 and starts ayah words at position 1', () => {
    const tokens = tokenizeAyahWords('بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ الٓمٓ', 2, 1)
    expect(tokens).toHaveLength(5)
    expect(tokens.slice(0, 4).map((t) => [t.targetSurah, t.targetAyah, t.position])).toEqual([
      [1, 1, 1],
      [1, 1, 2],
      [1, 1, 3],
      [1, 1, 4]
    ])
    expect(tokens[4]).toMatchObject({ text: 'الٓمٓ', targetSurah: 2, targetAyah: 1, position: 1 })
  })
})
