import type { Preset } from '../../presets'

/** v1 → v2 で登録パーティを全クリア(12/10 ユーザー依頼) */
export const PARTY_KEY = 'parties-v2'
const OLD_KEYS = ['parties-v1']

export interface Party {
  name: string
  members: (Preset | null)[]
}

export interface PartyStore {
  parties: Party[]
  current: number
}

export const emptyMembers = (): (Preset | null)[] => [null, null, null, null, null, null]
const initial = (): PartyStore => ({ parties: [{ name: 'パーティ1', members: emptyMembers() }], current: 0 })

export function loadParties(): PartyStore {
  try {
    for (const k of OLD_KEYS) localStorage.removeItem(k)
    const raw = localStorage.getItem(PARTY_KEY)
    return raw ? JSON.parse(raw) : initial()
  } catch {
    return initial()
  }
}

export function saveParties(s: PartyStore) {
  localStorage.setItem(PARTY_KEY, JSON.stringify(s))
}
