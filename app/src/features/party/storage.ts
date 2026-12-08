import { v3Team, type Preset } from '../../presets'

export const PARTY_KEY = 'parties-v1'

export interface Party {
  name: string
  members: (Preset | null)[]
}

export interface PartyStore {
  parties: Party[]
  current: number
}

export const emptyMembers = (): (Preset | null)[] => [null, null, null, null, null, null]
const initial: PartyStore = { parties: [{ name: 'M-9 v3', members: structuredClone(v3Team) }], current: 0 }

export function loadParties(): PartyStore {
  try {
    const raw = localStorage.getItem(PARTY_KEY)
    return raw ? JSON.parse(raw) : initial
  } catch {
    return initial
  }
}

export function saveParties(s: PartyStore) {
  localStorage.setItem(PARTY_KEY, JSON.stringify(s))
}
