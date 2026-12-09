import { describe, expect, it } from 'vitest'
import { autoConditions, calcDamage, calcStats, type PokemonSet } from './calc'

// v3 構築(analysis/M9_最終構築v3_2026-12-06.md)
const v3: Record<string, PokemonSet> = {
  charizardY: { speciesId: 'charizardmegay', nature: 'modest', sp: { hp: 12, spa: 32, spe: 22 }, item: 'Charizardite Y' },
  gengar: { speciesId: 'gengarmega', nature: 'timid', sp: { hp: 8, spa: 32, spe: 26 }, item: 'Gengarite' },
  meowscarada: { speciesId: 'meowscarada', nature: 'jolly', sp: { hp: 2, atk: 32, spe: 32 }, item: 'Choice Scarf' },
  garchomp: { speciesId: 'garchomp', nature: 'jolly', sp: { hp: 2, atk: 32, spe: 32 }, item: 'Focus Sash' },
  primarina: { speciesId: 'primarina', nature: 'modest', sp: { hp: 25, def: 22, spa: 19 }, item: 'Assault Vest' },
  corviknight: { speciesId: 'corviknight', nature: 'impish', sp: { hp: 32, def: 31, spd: 3 }, item: 'Rocky Helmet', ability: 'Mirror Armor' },
}
const row = (s: ReturnType<typeof calcStats>) => [s.hp, s.atk, s.def, s.spa, s.spd, s.spe]

describe('実数値(v3 構築表と一致)', () => {
  it.each([
    ['charizardY', [165, null, 98, 232, 135, 142]],
    ['gengar', [143, null, 100, 222, 115, 193]],
    ['meowscarada', [153, 162, 90, null, 90, 192]],
    ['garchomp', [185, 182, 115, null, 105, 169]],
    ['primarina', [180, null, 116, 181, 136, 80]],
    ['corviknight', [205, 107, 171, null, 108, 87]],
  ])('%s', (key, expected) => {
    // 表で x(使わない攻撃/特攻)は null にして比較しない
    const s = row(calcStats(v3[key])).map((v, i) => (expected[i] === null ? null : v))
    expect(s).toEqual(expected)
  })
})

describe('ダメ計', () => {
  it('アシレーヌ ムーンフォース → ガブ 確1(v3 調整意図)', () => {
    const r = calcDamage(v3.primarina, v3.garchomp, 'moonblast')
    expect(r.ko).toBe('確定1発')
    expect(r.rolls).toHaveLength(16)
  })

  it('M-D 追加(calc 未収録)のメガヒードランも計算できる', () => {
    const heatran: PokemonSet = { speciesId: 'heatranmega', nature: 'modest', sp: { hp: 32, spa: 32 } }
    const s = calcStats(heatran)
    expect(s.hp).toBe(91 + 75 + 32)
    expect(s.spa).toBe(Math.floor((175 + 20 + 32) * 1.1))
    const r = calcDamage(v3.charizardY, heatran, 'scorchingsands')
    expect(r.max).toBeGreaterThan(0)
  })

  it('無効は「無効」', () => {
    const r = calcDamage(v3.garchomp, v3.corviknight, 'earthquake')
    expect(r.immune).toBe(true)
    expect(r.ko).toBe('無効')
  })

  it('晴れでソーラービームなし・炎技が強化', () => {
    const sun = calcDamage(v3.charizardY, v3.corviknight, 'flamethrower', { weather: 'Sun' })
    const none = calcDamage(v3.charizardY, v3.corviknight, 'flamethrower')
    expect(sun.max).toBeGreaterThan(none.max)
  })

  it('チャンピオンズ技調整: であいがしら 威力100', () => {
    const golisopod: PokemonSet = { speciesId: 'golisopod', nature: 'adamant', sp: { atk: 32 } }
    const r = calcDamage(golisopod, v3.meowscarada, 'firstimpression')
    expect(r.max).toBeGreaterThan(0)
  })
})

describe('確定数表記', () => {
  it('5発以上は幅で表示(アクアジェット → ガブ)', () => {
    const r = calcDamage(v3.primarina, v3.garchomp, 'aquajet')
    expect(r.ko).toMatch(/^(確定\d+発|乱数\d+発〜確定\d+発)$/)
  })
  it('乱数はパーセント付き(アリア → ガブ)', () => {
    expect(calcDamage(v3.primarina, v3.garchomp, 'sparklingaria').ko).toBe('乱数2発(85.2%)')
  })
})

describe('特性による天候の自動適用', () => {
  it('ひでり: 天候未指定ならはれ扱い', () => {
    const c = autoConditions(v3.charizardY, v3.corviknight, {})
    expect(c.weather).toBe('Sun')
    expect(calcDamage(v3.charizardY, v3.corviknight, 'flamethrower', c).max).toBeGreaterThan(
      calcDamage(v3.charizardY, v3.corviknight, 'flamethrower', {}).max,
    )
  })
  it('明示した天候は上書きしない', () => {
    expect(autoConditions(v3.charizardY, v3.corviknight, { weather: 'Rain' }).weather).toBe('Rain')
  })
})

describe('M-D 追加の持ち物(calc 未対応分を補正)', () => {
  const prima: PokemonSet = { speciesId: 'primarina', nature: 'modest', sp: { hp: 32, spa: 27 } }
  const latios: PokemonSet = { speciesId: 'latios', nature: 'timid', sp: { spa: 32, spe: 32 } }
  const chomp: PokemonSet = { speciesId: 'garchomp', nature: 'jolly', sp: { atk: 32, spe: 32 } }
  it('こだわりメガネで特殊技が約1.5倍', () => {
    const n = calcDamage(prima, chomp, 'moonblast').max
    const s = calcDamage({ ...prima, item: 'choicespecs' }, chomp, 'moonblast').max
    expect(s / n).toBeGreaterThan(1.45)
    expect(s / n).toBeLessThan(1.55)
  })
  it('こだわりハチマキで物理技が約1.5倍', () => {
    const n = calcDamage(chomp, prima, 'earthquake').max
    const b = calcDamage({ ...chomp, item: 'choiceband' }, prima, 'earthquake').max
    expect(b / n).toBeGreaterThan(1.45)
  })
  it('とつげきチョッキで特殊技の被ダメが約2/3、物理は変わらない', () => {
    const n = calcDamage(latios, prima, 'thunderbolt').max
    const v = calcDamage(latios, { ...prima, item: 'assaultvest' }, 'thunderbolt').max
    expect(v / n).toBeLessThan(0.7)
    expect(calcDamage(chomp, { ...prima, item: 'assaultvest' }, 'earthquake').max).toBe(calcDamage(chomp, prima, 'earthquake').max)
  })
})

