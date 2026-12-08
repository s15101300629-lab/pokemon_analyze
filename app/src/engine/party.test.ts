import { describe, expect, it } from 'vitest'
import { v3Team } from '../presets'
import { checkParty } from './rules'
import { exportParty, importParty } from './showdown'

describe('ルール検査', () => {
  it('v3 構築はエラーなし(メガ2個は警告のみ)', () => {
    const issues = checkParty(v3Team)
    expect(issues.filter((i) => i.level === 'error')).toEqual([])
    expect(issues.some((i) => i.message.includes('メガストーン 2個'))).toBe(true)
  })

  it('同じポケモン・同じ持ち物・覚えない技・能力P超過を検出', () => {
    const party = structuredClone(v3Team)
    party[1] = { ...party[0] } // リザY 2体 + リザナイトY 2個
    party[2] = { ...party[2], moves: ['flowertrick', 'surf'], sp: { atk: 32, spe: 32, hp: 3 } }
    const msgs = checkParty(party).map((i) => i.message)
    expect(msgs.some((m) => m.startsWith('同じポケモン'))).toBe(true)
    expect(msgs.some((m) => m.startsWith('同じ持ち物'))).toBe(true)
    expect(msgs.some((m) => m.includes('なみのり を覚えない'))).toBe(true)
    expect(msgs.some((m) => m.includes('能力P合計 67'))).toBe(true)
  })

  it('メガにストーンがないとエラー', () => {
    const party = structuredClone(v3Team)
    party[0] = { ...party[0], item: 'leftovers' }
    expect(checkParty(party).some((i) => i.level === 'error' && i.message.includes('Charizardite Y が必要'))).toBe(true)
  })
})

describe('テキスト入出力', () => {
  it('v3 構築が往復で一致', () => {
    const text = exportParty(v3Team)
    expect(text).toContain('EVs: 12 HP / 32 SpA / 22 Spe')
    expect(text).toContain('Charizard @ Charizardite Y\nAbility: Blaze')
    const { sets, errors } = importParty(text)
    expect(errors).toEqual([])
    expect(sets.map(({ label: _l, ...s }) => s)).toEqual(v3Team.map(({ label: _l, ...s }) => s))
  })

  it('日本語名でも読める', () => {
    const { sets, errors } = importParty(`ガブリアス @ きあいのタスキ
特性: さめはだ
EVs: 2 HP / 32 Atk / 32 Spe
ようき Nature
- じしん
- げきりん`)
    expect(errors).toEqual([])
    expect(sets[0]).toMatchObject({ speciesId: 'garchomp', item: 'focussash', ability: 'Rough Skin', nature: 'jolly', moves: ['earthquake', 'outrage'] })
  })
})
