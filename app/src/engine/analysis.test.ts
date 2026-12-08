import { describe, expect, it } from 'vitest'
import { top20, v3Team } from '../presets'
import { coverageTable, defensiveTable, guessSet, matchup, speedTable, suggestPicks, typeMultiplier } from './analysis'

describe('タイプ相性', () => {
  it('基本', () => {
    expect(typeMultiplier('Ice', ['Dragon', 'Ground'])).toBe(4)
    expect(typeMultiplier('Ground', ['Fire', 'Steel'])).toBe(4)
    expect(typeMultiplier('Normal', ['Ghost'])).toBe(0)
  })
  it('特性: ふゆう・もらいび', () => {
    expect(typeMultiplier('Ground', ['Psychic'], 'Levitate')).toBe(0)
    expect(typeMultiplier('Fire', ['Fire', 'Steel'], 'Flash Fire')).toBe(0)
  })
})

describe('v3 の分析', () => {
  it('相性表: 地面はアーマーガア・リザY(飛行)で無効、メガゲンガー(かげふみ)は抜群', () => {
    const ground = defensiveTable(v3Team).find((r) => r.type === 'Ground')!
    expect(ground.mults[0]).toBe(0) // リザY
    expect(ground.mults[5]).toBe(0) // アーマーガア
    expect(ground.mults[1]).toBe(2) // メガゲンガー
  })
  it('技範囲: 電気打点なし→水/飛行に電気は無い(上位弱点分析と一致)', () => {
    const cov = coverageTable(v3Team)
    expect(cov.find((c) => c.type === 'Dragon')!.best).toBe(2) // げきりん・ムンフォ・トリアク
    expect(cov.find((c) => c.type === 'Ground')!.best).toBe(2)
  })
  it('素早さ表: スカーフマスカ 288 が最上位、レジエレキ 277 より上', () => {
    const rows = speedTable(v3Team, top20)
    const masc = rows.find((r) => r.mine && r.speciesId === 'meowscarada')!
    expect(masc.speed).toBe(288)
    const ele = rows.find((r) => r.speciesId === 'regieleki')!
    expect(ele.speed).toBe(277)
    expect(rows.indexOf(masc)).toBeLessThan(rows.indexOf(ele))
  })
})

describe('対面・選出', () => {
  it('アシレーヌ vs ガブ: 有利(確1・先手は取れないが被ダメ小)', () => {
    const m = matchup(v3Team[4], top20[2])
    expect(m.dealt?.result.ko).toBe('確定1発')
    expect(m.score).toBeGreaterThan(0)
  })
  it('選出候補は3体・重複なし', () => {
    const opps = top20.slice(0, 6)
    const table = v3Team.map((me) => opps.map((o) => matchup(me, o)))
    const picks = suggestPicks(v3Team, opps, table)
    expect(picks).toHaveLength(3)
    expect(new Set(picks[0].idx).size).toBe(3)
    // リザY(0) とメガゲンガー(1) を同時に選ばない
    for (const c of picks) expect(c.idx.includes(0) && c.idx.includes(1)).toBe(false)
  })
  it('仮の型: 上位20にいればその型、いなければ能力に合わせた仮型', () => {
    expect(guessSet('garchomp', top20).item).toBe('focussash')
    const g = guessSet('regidrago', top20)
    expect(g.sp.atk).toBe(32)
    expect(g.label).toContain('(仮)')
  })
})
