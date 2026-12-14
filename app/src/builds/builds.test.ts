import { describe, expect, test } from 'vitest'
import { builds, spText } from '.'
import { items, learnsets, moves, speciesById } from '../data'

const base = (id: string) => {
  const s = speciesById.get(id)!
  return s.isMega ? [...speciesById.values()].find((x) => x.name === s.baseSpecies)!.id : id
}

describe.skipIf(builds.length === 0).each(builds.map((b) => [b.name, b] as const))('%s', (_name, b) => {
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
  test('全員に能力Pの意図がある', () => {
    for (const m of b.members) expect(m.spWhy?.length, m.label).toBeGreaterThan(0)
  })
})

describe('エース相性', () => {
  test('rate', async () => {
    const { rate } = await import('./ace')
    expect(rate(120, 30)).toBe('◎')
    expect(rate(120, 70)).toBe('○')
    expect(rate(60, 40)).toBe('○')
    expect(rate(60, 70)).toBe('△')
    expect(rate(30, 70)).toBe('×')
  })
  test('展開: オオニューラはアシレーヌに◎(確1)', async () => {
    const { aceCell } = await import('./ace')
    const { top20 } = await import('../presets')
    const sneasler = { label: 'オオニューラ', speciesId: 'sneasler', nature: 'jolly', sp: { hp: 32, atk: 30, def: 4 }, item: 'expertbelt', ability: 'Poison Touch', moves: ['closecombat', 'direclaw', 'rockslide', 'xscissor'] } as const
    expect(aceCell(structuredClone(sneasler) as never, top20[0], false).mark).toBe('◎')
  })
})

test('spText', () => {
  expect(spText({ hp: 12, spa: 32, spe: 22 })).toBe('H12 C32 S22')
})
