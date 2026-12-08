import { describe, expect, it } from 'vitest'
import { abilities, items, learnsets, moves, speciesById } from '../data'
import { validateSp } from '../engine/stats'
import { top20, v3Team } from '.'

const toId = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

describe.each([['v3', v3Team], ['top20', top20]] as const)('%s プリセット', (_, list) => {
  it.each(list.map((p) => [p.label, p]))('%s: 覚える技・持てる特性・持ち物・能力P', (_, p) => {
    const s = speciesById.get(p.speciesId)!
    expect(s).toBeDefined()
    expect(p.moves.filter((m) => !learnsets[p.speciesId].includes(m) || !moves[m])).toEqual([])
    expect(s.abilities).toContain(p.ability)
    expect(abilities[toId(p.ability!)]).toBeDefined()
    expect(items[p.item!]).toBeDefined()
    if (s.requiredItem) expect(items[p.item!].name).toBe(s.requiredItem)
    expect(validateSp(p.sp)).toEqual([])
  })
  it('持ち物の重複なし', () => {
    if (list === top20) return
    expect(new Set(list.map((p) => p.item)).size).toBe(list.length)
  })
})
