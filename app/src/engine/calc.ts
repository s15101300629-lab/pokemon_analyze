/**
 * ダメージ計算: @smogon/calc の Champions 世代(gen 0)を使う。
 * - 能力P はそのまま evs として渡す(calc 側が Champions 式で実数値化)
 * - calc に無いポケモン/技(M-D 追加分など)は生成データから overrides で補う
 */
import { calculate, Field, Generations, Move, Pokemon } from '@smogon/calc'
import type { StatID } from '@smogon/calc'
import { items, moves, natures, speciesById } from '../data'
import type { Stats } from './stats'

const gen = Generations.get(0 as Parameters<typeof Generations.get>[0])

export type Weather = 'Sun' | 'Rain' | 'Sand' | 'Snow'
export type Terrain = 'Electric' | 'Grassy' | 'Psychic' | 'Misty'
export type Status = 'brn' | 'par' | 'psn' | 'tox' | 'slp' | 'frz'

export interface PokemonSet {
  speciesId: string
  nature: string // natures.json の id(例 modest)
  sp: Partial<Stats>
  ability?: string // 英名
  item?: string // items.json の id(英名も可)
  boosts?: Partial<Record<Exclude<StatID, 'hp'>, number>>
  status?: Status
  hpPercent?: number // 現在HP%(既定100)
}

export interface Side {
  reflect?: boolean
  lightScreen?: boolean
  auroraVeil?: boolean
  stealthRock?: boolean
}

export interface Conditions {
  weather?: Weather
  terrain?: Terrain
  attackerSide?: Side
  defenderSide?: Side
  crit?: boolean
}

export interface CalcResult {
  rolls: number[] // 16段階
  min: number
  max: number
  minPct: number
  maxPct: number
  defenderHp: number
  ko: string // 確定数(日本語)
  immune: boolean
}

function toPokemon(set: PokemonSet): Pokemon {
  const s = speciesById.get(set.speciesId)
  if (!s) throw new Error(`不明なポケモン: ${set.speciesId}`)
  const known = gen.species.get(set.speciesId as Parameters<typeof gen.species.get>[0])
  const nature = natures.find((n) => n.id === set.nature)?.name ?? 'Hardy'
  const p = new Pokemon(gen, s.name, {
    nature,
    evs: set.sp,
    ability: set.ability ?? s.abilities[0],
    item: set.item ? (items[set.item]?.name ?? set.item) : undefined,
    boosts: set.boosts,
    status: set.status,
    overrides: known
      ? undefined
      : {
          name: s.name,
          types: s.types as [never],
          baseStats: s.baseStats,
          weightkg: s.weightkg,
          abilities: { 0: s.abilities[0] },
        } as never,
  })
  if (set.hpPercent !== undefined && set.hpPercent < 100) {
    p.originalCurHP = Math.max(1, Math.floor((p.maxHP() * set.hpPercent) / 100))
  }
  return p
}

function toMove(moveId: string, crit: boolean): Move {
  const m = moves[moveId]
  if (!m) throw new Error(`不明な技: ${moveId}`)
  const known = gen.moves.get(moveId as Parameters<typeof gen.moves.get>[0])
  const sameAsData = known && known.basePower === m.basePower && known.type === m.type && known.category === m.category
  return new Move(gen, m.name, {
    isCrit: crit,
    overrides: sameAsData
      ? undefined
      : ({ name: m.name, basePower: m.basePower, type: m.type, category: m.category, flags: Object.fromEntries(m.flags.map((f) => [f, 1])), target: m.target } as never),
  })
}

function toSide(s: Side = {}) {
  return { isReflect: s.reflect, isLightScreen: s.lightScreen, isAuroraVeil: s.auroraVeil, isSR: s.stealthRock }
}

const WEATHER_ABILITY: Record<string, Weather> = { Drought: 'Sun', Drizzle: 'Rain', 'Sand Stream': 'Sand', 'Snow Warning': 'Snow', 'Orichalcum Pulse': 'Sun' }
const TERRAIN_ABILITY: Record<string, Terrain> = { 'Electric Surge': 'Electric', 'Grassy Surge': 'Grassy', 'Psychic Surge': 'Psychic', 'Misty Surge': 'Misty', 'Hadron Engine': 'Electric' }

/** 天候・フィールド未指定のとき、特性から自動で決める(攻撃側を優先=後出し想定) */
export function autoConditions(attacker: PokemonSet, defender: PokemonSet, cond: Conditions): Conditions & { auto: string[] } {
  const auto: string[] = []
  const out: Conditions = { ...cond }
  const abil = (p: PokemonSet) => p.ability ?? speciesById.get(p.speciesId)?.abilities[0] ?? ''
  if (!cond.weather) {
    const w = WEATHER_ABILITY[abil(attacker)] ?? WEATHER_ABILITY[abil(defender)]
    if (w) { out.weather = w; auto.push('weather') }
  }
  if (!cond.terrain) {
    const t = TERRAIN_ABILITY[abil(attacker)] ?? TERRAIN_ABILITY[abil(defender)]
    if (t) { out.terrain = t; auto.push('terrain') }
  }
  return { ...out, auto }
}

/** 確定数の日本語表記 */
export function koText(chance: number, n: number): string {
  if (!n) return ''
  if (chance >= 1) return `確定${n}発`
  return `乱数${n}発(${(chance * 100).toFixed(1)}%)`
}

/** calc が確率を出さない多発数(5発以上など)の表記 */
function roughKo(hp: number, min: number, max: number): string {
  const best = Math.ceil(hp / max)
  const worst = Math.ceil(hp / min)
  return best === worst ? `確定${best}発` : `乱数${best}発〜確定${worst}発`
}

const pokeRound = (x: number) => (x % 1 > 0.5 ? Math.ceil(x) : Math.floor(x))
/**
 * @smogon/calc 0.12 の Champions 計算は M-D 追加の持ち物(こだわりハチマキ/メガネ・とつげきチョッキ)を
 * 反映しないので、実数値に ×1.5 を掛けて補う(SV と同じ補正値)。
 * calculate() 内で clone() されると実数値が計算し直されるため、clone 後にも掛け直す。
 */
function withMdItem(p: Pokemon, role: 'atk' | 'def'): Pokemon {
  const stat = role === 'atk' ? (p.item === 'Choice Band' ? 'atk' : p.item === 'Choice Specs' ? 'spa' : null) : p.item === 'Assault Vest' ? 'spd' : null
  if (!stat) return p
  const orig = p.clone.bind(p)
  p.clone = () => {
    const c = orig()
    c.rawStats[stat] = pokeRound(c.rawStats[stat] * 1.5)
    c.stats[stat] = c.rawStats[stat]
    c.clone = p.clone
    return c
  }
  return p
}

export function calcDamage(attacker: PokemonSet, defender: PokemonSet, moveId: string, cond: Conditions = {}): CalcResult {
  const a = withMdItem(toPokemon(attacker), 'atk')
  const d = withMdItem(toPokemon(defender), 'def')
  const field = new Field({
    gameType: 'Singles',
    weather: cond.weather,
    terrain: cond.terrain,
    attackerSide: toSide(cond.attackerSide),
    defenderSide: toSide(cond.defenderSide),
  })
  const r = calculate(gen, a, d, toMove(moveId, cond.crit ?? false), field)
  const dmg = r.damage
  const rolls = (Array.isArray(dmg) ? (dmg as number[]).flat() : [dmg as number]) as number[]
  const hp = d.maxHP()
  const min = Math.min(...rolls)
  const max = Math.max(...rolls)
  const immune = max === 0
  const ko = immune ? { chance: 0, n: 0 } : r.kochance(false)
  return {
    rolls,
    min,
    max,
    minPct: Math.round((min / hp) * 1000) / 10,
    maxPct: Math.round((max / hp) * 1000) / 10,
    defenderHp: hp,
    ko: immune ? '無効' : ko.chance === undefined ? roughKo(d.curHP(), min, max) : koText(ko.chance, ko.n),
    immune,
  }
}

/** 実数値(calc で計算。メガ・overrides 込み) */
export function calcStats(set: PokemonSet): Stats {
  return { ...toPokemon(set).stats } as Stats
}
