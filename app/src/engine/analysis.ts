/**
 * パーティ分析: 相性表・技範囲・素早さ・一括ダメ計・選出補助
 */
import { Generations } from '@smogon/calc'
import { items, moves, speciesById } from '../data'
import type { Preset } from '../presets'
import { autoConditions, calcDamage, calcStats, type CalcResult } from './calc'

const gen = Generations.get(0 as Parameters<typeof Generations.get>[0])

export const TYPES = ['Normal', 'Fire', 'Water', 'Electric', 'Grass', 'Ice', 'Fighting', 'Poison', 'Ground',
  'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'] as const

// 被ダメに効く特性(無効・半減)
const ABILITY_MOD: Record<string, Partial<Record<string, number>>> = {
  Levitate: { Ground: 0 },
  'Earth Eater': { Ground: 0 },
  'Flash Fire': { Fire: 0 },
  'Well-Baked Body': { Fire: 0 },
  'Water Absorb': { Water: 0 },
  'Storm Drain': { Water: 0 },
  'Dry Skin': { Water: 0 },
  'Volt Absorb': { Electric: 0 },
  'Lightning Rod': { Electric: 0 },
  'Motor Drive': { Electric: 0 },
  'Sap Sipper': { Grass: 0 },
  'Thick Fat': { Fire: 0.5, Ice: 0.5 },
  Heatproof: { Fire: 0.5 },
  'Water Bubble': { Fire: 0.5 },
  'Purifying Salt': { Ghost: 0.5 },
}

export function typeMultiplier(atkType: string, defTypes: string[], ability?: string): number {
  const t = gen.types.get(atkType.toLowerCase() as Parameters<typeof gen.types.get>[0])
  let m = 1
  for (const d of defTypes) m *= (t?.effectiveness as Record<string, number> | undefined)?.[d] ?? 1
  const mod = ability ? ABILITY_MOD[ability]?.[atkType] : undefined
  if (mod !== undefined) m *= mod
  return m
}

const abilityOf = (p: Preset) => p.ability ?? speciesById.get(p.speciesId)?.abilities[0]
const typesOf = (p: Preset) => speciesById.get(p.speciesId)?.types ?? []

/** 相性表: [攻撃タイプ][メンバー] = 被ダメ倍率 */
export function defensiveTable(party: Preset[]) {
  return TYPES.map((t) => {
    const mults = party.map((p) => typeMultiplier(t, typesOf(p), abilityOf(p)))
    return { type: t, mults, weak: mults.filter((m) => m > 1).length, resist: mults.filter((m) => m < 1).length }
  })
}

const damagingTypes = (p: Preset) =>
  [...new Set(p.moves.filter((m) => moves[m] && moves[m].category !== 'Status').map((m) => moves[m].type))]

/** 技範囲: 各タイプ(単タイプ相手)に対するパーティ最大倍率 */
export function coverageTable(party: Preset[]) {
  return TYPES.map((t) => {
    let best = 0
    const by: string[] = []
    for (const p of party) {
      for (const mt of damagingTypes(p)) {
        const m = typeMultiplier(mt, [t])
        if (m > best) {
          best = m
          by.length = 0
        }
        if (m === best && m > 1) by.push(p.speciesId)
      }
    }
    return { type: t, best, by: [...new Set(by)] }
  })
}

export interface SpeedRow {
  speciesId: string
  label: string
  speed: number
  scarf: boolean
  mine: boolean
}

/** 素早さ表(スカーフは×1.5、メガはメガ後の値) */
export function speedTable(mine: Preset[], others: Preset[]): SpeedRow[] {
  const row = (p: Preset, isMine: boolean): SpeedRow => {
    const base = calcStats(p).spe
    const scarf = p.item === 'choicescarf'
    return { speciesId: p.speciesId, label: p.label || speciesById.get(p.speciesId)?.nameJa || p.speciesId, speed: scarf ? Math.floor(base * 1.5) : base, scarf, mine: isMine }
  }
  return [...mine.map((p) => row(p, true)), ...others.map((p) => row(p, false))].sort((a, b) => b.speed - a.speed || Number(b.mine) - Number(a.mine))
}

export interface BestHit {
  moveId: string
  result: CalcResult
}

/** a の技のうち b に最もダメージが大きいもの */
export function bestHit(a: Preset, b: Preset): BestHit | null {
  let best: BestHit | null = null
  const cond = autoConditions(a, b, {})
  for (const m of a.moves) {
    if (!moves[m] || moves[m].category === 'Status') continue
    try {
      const r = calcDamage(a, b, m, cond)
      if (!best || r.maxPct > best.result.maxPct) best = { moveId: m, result: r }
    } catch {
      // calc 不可の技は飛ばす
    }
  }
  return best
}

export interface Matchup {
  dealt: BestHit | null
  taken: BestHit | null
  faster: boolean | null // null = 同速
  score: number
}

const speedOf = (p: Preset) => {
  const s = calcStats(p).spe
  return p.item === 'choicescarf' ? Math.floor(s * 1.5) : s
}

/** 対面評価(推測の目安): 与ダメ% − 被ダメ%×0.8 + 先手 0.2 */
export function matchup(me: Preset, opp: Preset): Matchup {
  const dealt = bestHit(me, opp)
  const taken = opp.moves.length ? bestHit(opp, me) : null
  const sa = speedOf(me)
  const sb = speedOf(opp)
  const faster = sa === sb ? null : sa > sb
  const d = Math.min(1, (dealt?.result.maxPct ?? 0) / 100)
  const t = Math.min(1, (taken?.result.maxPct ?? 0) / 100)
  const score = d - t * 0.8 + (faster ? 0.2 : faster === false ? -0.2 : 0)
  return { dealt, taken, faster, score: Math.round(score * 100) / 100 }
}

/** 選出候補: 3体の組で「各相手に対する最良スコア」の合計が大きい順(メガ2体の組は除外) */
export function suggestPicks(mine: Preset[], opps: Preset[], table: Matchup[][], top = 3) {
  const combos: { idx: number[]; total: number }[] = []
  const n = mine.length
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++)
      for (let c = b + 1; c < n; c++) {
        const idx = [a, b, c]
        // メガシンカは1戦1回: メガの姿で登録した2体以上の組は除外
        if (idx.filter((i) => speciesById.get(mine[i].speciesId)?.isMega).length > 1) continue
        const total = opps.reduce((sum, _, j) => sum + Math.max(...idx.map((i) => table[i][j].score)), 0)
        combos.push({ idx, total: Math.round(total * 100) / 100 })
      }
  return combos.sort((x, y) => y.total - x.total).slice(0, top)
}

/** 相手のポケモンだけ分かるときの仮の型(使用率上位の型があればそれ) */
export function guessSet(speciesId: string, known: Preset[]): Preset {
  const hit = known.find((p) => p.speciesId === speciesId)
  if (hit) return structuredClone(hit)
  const s = speciesById.get(speciesId)!
  const physical = s.baseStats.atk >= s.baseStats.spa
  const megaItem = s.requiredItem ? Object.keys(items).find((k) => items[k].name === s.requiredItem) : undefined
  return {
    label: `${s.nameJa}(仮)`,
    speciesId,
    nature: physical ? 'jolly' : 'timid',
    sp: physical ? { hp: 2, atk: 32, spe: 32 } : { hp: 2, spa: 32, spe: 32 },
    ability: s.abilities[0],
    item: megaItem,
    moves: [],
  }
}
