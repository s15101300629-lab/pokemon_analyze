import { describe, expect, test } from 'vitest'
import { builds } from '.'
import { items, learnsets, moves, speciesById } from '../data'

const base = (id: string) => {
  const s = speciesById.get(id)!
  return s.isMega ? [...speciesById.values()].find((x) => x.name === s.baseSpecies)!.id : id
}

describe.each(builds.map((b) => [b.name, b] as const))('%s', (_name, b) => {
  test('6体・ポケモン/持ち物の重複なし', () => {
    expect(b.members).toHaveLength(6)
    expect(new Set(b.members.map((m) => base(m.speciesId))).size).toBe(6)
    expect(new Set(b.members.map((m) => m.item)).size).toBe(6)
  })
  test.each(b.members.map((m) => [m.label, m] as const))('%s: 技・持ち物・能力P', (_l, m) => {
    expect(speciesById.has(m.speciesId)).toBe(true)
    expect(items[m.item!]).toBeTruthy()
    expect(m.moves).toHaveLength(4)
    const ls = learnsets[base(m.speciesId)] ?? learnsets[m.speciesId]
    for (const mv of m.moves) {
      expect(moves[mv], mv).toBeTruthy()
      expect(ls, `${m.label} ${mv}`).toContain(mv)
    }
    const sp = Object.values(m.sp) as number[]
    expect(sp.reduce((a, x) => a + x, 0)).toBeLessThanOrEqual(66)
    expect(Math.max(...sp)).toBeLessThanOrEqual(32)
  })
})
