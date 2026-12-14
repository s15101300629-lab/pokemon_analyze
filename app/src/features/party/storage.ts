import { builds as allBuilds, type Build } from '../../builds'
import type { Preset } from '../../presets'

/** v1 → v2 で登録パーティを全クリア(12/10 ユーザー依頼) */
export const PARTY_KEY = 'parties-v2'
const OLD_KEYS = ['parties-v1']

export interface Party {
  name: string
  members: (Preset | null)[]
  /** 構築資料から取り込んだパーティ: 資料(戦略・選出・苦手)を表示する */
  buildId?: string
}

export interface PartyStore {
  parties: Party[]
  current: number
  /** 取り込み済みの構築資料 id(消したパーティを再追加しないため) */
  syncedBuilds?: string[]
}

export const emptyMembers = (): (Preset | null)[] => [null, null, null, null, null, null]
const initial = (): PartyStore => ({ parties: [{ name: 'パーティ1', members: emptyMembers() }], current: 0 })

export const buildPartyName = (b: Build) => `${b.style}: ${b.name}`

export function buildToParty(b: Build): Party {
  return { name: buildPartyName(b), buildId: b.id, members: b.members.map(({ role: _role, spWhy: _why, ...m }) => structuredClone(m)) }
}

/**
 * 構築資料(app/src/builds)をパーティ一覧に統合する。未取り込みの資料だけ先頭側に追加。
 * 一度取り込んだ資料は、ユーザーが削除しても再追加しない。
 */
export function syncBuilds(s: PartyStore, list: Build[] = allBuilds): PartyStore {
  const synced = new Set(s.syncedBuilds ?? [])
  // 以前「パーティに取り込む」で入れたもの(名前一致)は取り込み済み扱いにして資料を紐づける
  let parties = s.parties.map((p) => {
    if (p.buildId) return p
    const b = list.find((x) => buildPartyName(x) === p.name)
    if (!b) return p
    synced.add(b.id)
    return { ...p, buildId: b.id }
  })
  const add = list.filter((b) => !synced.has(b.id) && !parties.some((p) => p.buildId === b.id))
  if (!add.length && synced.size === (s.syncedBuilds ?? []).length && parties.every((p, i) => p === s.parties[i])) return s
  // 空の初期パーティしかない場合は置き換える
  const onlyBlank = parties.length === 1 && parties[0].name === 'パーティ1' && !parties[0].buildId && parties[0].members.every((m) => m === null)
  if (onlyBlank && add.length) parties = []
  const added = add.map(buildToParty)
  const curName = s.parties[s.current]?.name
  const next = [...added, ...parties]
  const cur = Math.max(0, next.findIndex((p) => p.name === curName))
  for (const b of add) synced.add(b.id)
  return { parties: next.length ? next : initial().parties, current: cur, syncedBuilds: [...synced] }
}

export function loadParties(): PartyStore {
  try {
    for (const k of OLD_KEYS) localStorage.removeItem(k)
    const raw = localStorage.getItem(PARTY_KEY)
    const s: PartyStore = raw ? JSON.parse(raw) : initial()
    if (!s.parties?.length) return syncBuilds(initial())
    return syncBuilds(s)
  } catch {
    return syncBuilds(initial())
  }
}

export function saveParties(s: PartyStore) {
  localStorage.setItem(PARTY_KEY, JSON.stringify(s))
}
