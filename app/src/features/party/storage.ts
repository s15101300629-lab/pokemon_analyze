import { builds as allBuilds, type Build } from '../../builds'
import type { Preset } from '../../presets'

/** v1 → v2 で登録パーティを全クリア(12/10 ユーザー依頼) */
export const PARTY_KEY = 'parties-v2'
const OLD_KEYS = ['parties-v1']

export interface Party {
  name: string
  /** ユーザーが名前を設定したら true。未設定のパーティは「パーティX」(X=番号) */
  nameSet?: boolean
  members: (Preset | null)[]
  /** 構築資料から取り込んだパーティ: 資料(戦略・選出・苦手)を表示する */
  buildId?: string
}

export interface PartyStore {
  parties: Party[]
  current: number
  /** 取り込み済みの構築資料 id(消したパーティを再追加しないため) */
  syncedBuilds?: string[]
  /** 未設定のパーティ名を「パーティX」に揃えた(旧データの移行済み) */
  defaultNames?: boolean
}

const DEFAULT_RE = /^パーティ(\d+)$/

/** 未使用の最小番号で「パーティX」を作る */
export function nextDefaultName(parties: Pick<Party, 'name'>[]): string {
  const used = new Set(parties.map((p) => DEFAULT_RE.exec(p.name.trim())?.[1]).filter(Boolean).map(Number))
  let n = 1
  while (used.has(n)) n++
  return `パーティ${n}`
}

/**
 * パーティ名の補正。
 * - 旧データ(移行前): 名前を設定していないパーティは並び順で「パーティ1, 2, …」に振り直す
 * - 空の名前は「パーティX」に戻す
 */
export function normalizeNames(s: PartyStore): PartyStore {
  let parties = s.parties
  if (!s.defaultNames) {
    let n = 0
    parties = parties.map((p) => (p.nameSet ? p : { ...p, name: `パーティ${++n}` }))
  }
  if (parties.some((p) => !p.name?.trim())) {
    const out: Party[] = []
    for (const p of parties) out.push(p.name?.trim() ? p : { ...p, name: nextDefaultName([...out, ...parties]), nameSet: false })
    parties = out
  }
  if (s.defaultNames && parties === s.parties) return s
  return { ...s, parties, defaultNames: true }
}

export const emptyMembers = (): (Preset | null)[] => [null, null, null, null, null, null]
const initial = (): PartyStore => ({ parties: [{ name: 'パーティ1', members: emptyMembers() }], current: 0, defaultNames: true })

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
  const onlyBlank = parties.length === 1 && parties[0].name === 'パーティ1' && !parties[0].nameSet && !parties[0].buildId && parties[0].members.every((m) => m === null)
  if (onlyBlank && add.length) parties = []
  // 取り込んだパーティの名前は「パーティX」(移行前の旧データは normalizeNames でまとめて振る)
  const taken: Pick<Party, 'name'>[] = [...parties]
  const added = add.map((b) => {
    const p = buildToParty(b)
    if (s.defaultNames) {
      p.name = nextDefaultName(taken)
      taken.push(p)
    }
    return p
  })
  const next = [...added, ...parties]
  // 先頭に追加した分だけ選択位置をずらす(名前で探すと同名パーティで外れるので位置で)
  const cur = !onlyBlank && s.current >= 0 && s.current < parties.length ? added.length + s.current : 0
  for (const b of add) synced.add(b.id)
  return { ...s, parties: next.length ? next : initial().parties, current: cur, syncedBuilds: [...synced] }
}

export function loadParties(): PartyStore {
  try {
    for (const k of OLD_KEYS) localStorage.removeItem(k)
    const raw = localStorage.getItem(PARTY_KEY)
    const s: PartyStore = raw ? JSON.parse(raw) : initial()
    if (!s.parties?.length) return normalizeNames(syncBuilds(initial()))
    return normalizeNames(syncBuilds(s))
  } catch {
    return normalizeNames(syncBuilds(initial()))
  }
}

export function saveParties(s: PartyStore) {
  localStorage.setItem(PARTY_KEY, JSON.stringify(s))
}
