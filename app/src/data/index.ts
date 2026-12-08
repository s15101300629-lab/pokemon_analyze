// 生成データ(npm run build-data)の型付きアクセス
import abilitiesJson from './abilities.json'
import itemsJson from './items.json'
import learnsetsJson from './learnsets.json'
import movesJson from './moves.json'
import naturesJson from './natures.json'
import speciesJson from './species.json'
import typesJson from './types.json'
import type { Stats } from '../engine/stats'

export interface Species {
  id: string
  name: string
  nameJa: string
  num: number
  baseSpecies: string
  forme: string | null
  isMega: boolean
  requiredItem: string | null
  types: string[]
  baseStats: Stats
  abilities: string[]
  weightkg: number
  spriteId: number // PokeAPI pokemon id(画像用)
}
export interface Move {
  name: string
  nameJa: string
  type: string
  category: 'Physical' | 'Special' | 'Status'
  basePower: number
  accuracy: number | true
  pp: number
  priority: number
  target: string
  flags: string[]
  multihit: number | number[] | null
  recoil: number[] | null
  drain: number[] | null
  secondaryChance: number | null
}
export interface Item { name: string; nameJa: string; megaStone: string | Record<string, string> | null; megaEvolves: string | null; sprite: string | null }
export interface Nature { id: string; name: string; nameJa: string; plus: string | null; minus: string | null }

export const species = speciesJson as Species[]
export const speciesById = new Map(species.map((s) => [s.id, s]))
export const moves = movesJson as unknown as Record<string, Move>
export const items = itemsJson as Record<string, Item>
export const abilities = abilitiesJson as Record<string, { name: string; nameJa: string }>
export const learnsets = learnsetsJson as Record<string, string[]>
export const natures = naturesJson as Nature[]
export const typesJa = typesJson as Record<string, string>

/** 日本語名で検索(部分一致) */
export function findSpecies(q: string): Species[] {
  return species.filter((s) => s.nameJa.includes(q))
}
