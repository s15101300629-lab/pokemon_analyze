import { describe, expect, it } from 'vitest'
import { findSpecies, items, learnsets, moves, species, speciesById } from '.'
import meta from './meta.json'

describe('生成データ', () => {
  it('日本語名の欠けがない', () => {
    expect(meta.missingJa).toEqual([])
    expect(species.every((s) => /[ぁ-んァ-ヶー]/.test(s.nameJa))).toBe(true)
  })

  it('M-D 追加ポケモン(24)が全員使える', () => {
    const md = ['latias', 'latios', 'heatran', 'regirock', 'regice', 'registeel', 'regigigas', 'regieleki',
      'regidrago', 'cobalion', 'terrakion', 'virizion', 'flygon', 'seviper', 'zangoose', 'grumpig', 'kecleon',
      'cryogonal', 'porygonz', 'grafaiai', 'flamigo', 'dondozo', 'tatsugiri', 'greninjabond']
    expect(md.filter((id) => !speciesById.has(id))).toEqual([])
  })

  it('新メガと M-D 追加持ち物がある', () => {
    for (const id of ['latiasmega', 'latiosmega', 'heatranmega', 'tatsugiricurlymega']) expect(speciesById.has(id)).toBe(true)
    for (const id of ['choiceband', 'choicespecs', 'assaultvest', 'weaknesspolicy', 'flameorb', 'toxicorb',
      'adrenalineorb', 'mirrorherb', 'latiasite', 'latiosite', 'heatranite', 'tatsugirinite']) expect(items[id]).toBeDefined()
  })

  it('チャンピオンズの技調整(CLAUDE.md 7章)', () => {
    expect(moves.firstimpression.basePower).toBe(100)
    expect(moves.tropkick.basePower).toBe(85)
    expect(moves.mountaingale.basePower).toBe(120)
    expect(moves.rockslide.accuracy).toBe(95)
    expect(moves.rockslide.secondaryChance).toBe(20)
    expect(moves.moonblast.secondaryChance).toBe(10)
    expect(moves.freezedry.secondaryChance).toBeNull()
  })

  it('没収技・追加技(CLAUDE.md 7章)', () => {
    expect(learnsets.incineroar).not.toContain('uturn')
    expect(learnsets.incineroar).not.toContain('knockoff')
    expect(learnsets.gengar).not.toContain('encore')
    expect(learnsets.dragonite).not.toContain('encore')
    expect(learnsets.archaludon).not.toContain('bodypress')
    expect(learnsets.aegislash).toContain('poltergeist')
    expect(learnsets.aegislash).toContain('destinybond')
  })

  it('v3 構築の6体が引ける', () => {
    for (const q of ['メガリザードンＹ', 'メガゲンガー', 'マスカーニャ', 'ガブリアス', 'アシレーヌ', 'アーマーガア']) {
      expect(findSpecies(q).length).toBeGreaterThan(0)
    }
  })
})
