import { describe, expect, it } from 'vitest'
import type { Build } from '../../builds'
import { buildPartyName, emptyMembers, nextDefaultName, normalizeNames, syncBuilds, type PartyStore } from './storage'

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

describe('パーティ名(デフォルト「パーティX」)', () => {
  const p = (name: string, nameSet?: boolean) => ({ name, nameSet, members: emptyMembers() })
  it('未使用の最小番号を使う', () => {
    expect(nextDefaultName([])).toBe('パーティ1')
    expect(nextDefaultName([p('パーティ1'), p('パーティ3'), p('マイパ')])).toBe('パーティ2')
  })
  it('旧データ: 未設定の名前を並び順で「パーティX」に振り直す', () => {
    const old: PartyStore = { parties: [p('展開: a'), p('読み込み2'), p('パーティ1 のコピー')], current: 1 }
    const r = normalizeNames(old)
    expect(r.parties.map((x) => x.name)).toEqual(['パーティ1', 'パーティ2', 'パーティ3'])
    expect(r.defaultNames).toBe(true)
    expect(r.current).toBe(1)
  })
  it('設定済みの名前は残す。移行済みなら何もしない', () => {
    const r = normalizeNames({ parties: [p('マイパ', true), p('展開: a')], current: 0 })
    expect(r.parties.map((x) => x.name)).toEqual(['マイパ', 'パーティ1'])
    expect(normalizeNames(r)).toBe(r)
  })
  it('空の名前は「パーティX」に戻す', () => {
    const r = normalizeNames({ parties: [p('パーティ1'), p('  ', true)], current: 0, defaultNames: true })
    expect(r.parties[1]).toMatchObject({ name: 'パーティ2', nameSet: false })
  })
  it('移行済みなら、新しく取り込む資料パーティも「パーティX」', () => {
    const r = syncBuilds({ parties: [p('パーティ1'), p('マイパ', true)], current: 1, defaultNames: true }, [b('a')])
    expect(r.parties.map((x) => x.name)).toEqual(['パーティ2', 'パーティ1', 'マイパ'])
    expect(r.current).toBe(2)
    expect(r.defaultNames).toBe(true)
  })
})
