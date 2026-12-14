import { describe, expect, it } from 'vitest'
import type { Build } from '../../builds'
import { buildPartyName, emptyMembers, syncBuilds, type PartyStore } from './storage'

const b = (id: string): Build =>
  ({
    id,
    name: id,
    style: '展開',
    date: '',
    status: '',
    source: '',
    axis: '',
    summary: [],
    picks: [],
    weak: [],
    members: [{ label: 'ガブリアス', role: '起点', speciesId: 'garchomp', nature: 'jolly', sp: {}, moves: [] }],
  }) as Build

describe('構築資料をパーティに統合', () => {
  it('空の初期パーティは資料パーティに置き換わる', () => {
    const s: PartyStore = { parties: [{ name: 'パーティ1', members: emptyMembers() }], current: 0 }
    const r = syncBuilds(s, [b('a'), b('b')])
    expect(r.parties.map((p) => p.buildId)).toEqual(['a', 'b'])
    expect(r.syncedBuilds).toEqual(['a', 'b'])
    expect(r.parties[0].members[0]).not.toHaveProperty('role')
  })
  it('既存パーティは残し、選択中を維持。消した資料は戻さない', () => {
    const mine = { name: 'マイパ', members: [null, null, null, null, null, null] }
    const r = syncBuilds({ parties: [mine], current: 0 }, [b('a')])
    expect(r.parties.map((p) => p.name)).toEqual(['展開: a', 'マイパ'])
    expect(r.current).toBe(1)
    const deleted = { ...r, parties: [mine], current: 0 }
    expect(syncBuilds(deleted, [b('a')])).toBe(deleted)
  })
  it('旧「パーティに取り込む」で入れたものは重複させず紐づける', () => {
    const old = { name: buildPartyName(b('a')), members: emptyMembers() }
    const r = syncBuilds({ parties: [old], current: 0 }, [b('a')])
    expect(r.parties).toHaveLength(1)
    expect(r.parties[0].buildId).toBe('a')
  })
})
