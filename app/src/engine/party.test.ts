import { describe, expect, it } from 'vitest'
import { v3Team } from '../presets'
import { exportParty, importParty } from './showdown'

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
