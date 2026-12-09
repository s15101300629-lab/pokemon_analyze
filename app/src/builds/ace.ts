/**
 * 相手に合わせたエース選び: 自分のエース × 相手(上位20プリセット)の相性を calc で求める。
 * - 与ダメ: エースが積んだ後(boosts)の最大打点(最低乱数)
 * - 被ダメ: 相手の最大打点。展開構築は両壁ありで計算
 */
import { calcDamage, calcStats, type PokemonSet } from '../engine/calc'
import type { Preset } from '../presets'

export interface AceSpec {
  member: number // Build.members の添字
  boosts?: PokemonSet['boosts']
}
export type Mark = '◎' | '○' | '△' | '×'
export const MARK_POINT: Record<Mark, number> = { '◎': 3, '○': 2, '△': 1, '×': 0 }

export interface Cell {
  mark: Mark
  give: { min: number; max: number; move: string }
  take: { min: number; max: number; move: string }
}

const SETUP = new Set(['dragondance', 'nastyplot', 'swordsdance', 'calmmind', 'bulkup', 'shellsmash', 'quiverdance'])

function best(a: PokemonSet, d: PokemonSet, moves: string[], cond: Parameters<typeof calcDamage>[3] = {}) {
  let r = { min: 0, max: 0, move: '' }
  for (const m of moves) {
    try {
      const x = calcDamage(a, d, m, cond)
      if (x.minPct > r.min || (x.minPct === r.min && x.maxPct > r.max)) r = { min: x.minPct, max: x.maxPct, move: m }
    } catch {
      // 計算できない技(変化技など)は無視
    }
  }
  return r
}

/** ◎=確1・被弾50%未満(2回耐えて積める) ○=確1 or 2発で倒せて被弾50%未満 △=どちらか片方 ×=不利 */
export function rate(giveMin: number, takeMax: number): Mark {
  const ko = giveMin >= 100
  const safe = takeMax < 50
  if (ko && safe) return '◎'
  if ((ko && takeMax < 100) || (giveMin >= 50 && safe)) return '○'
  if (giveMin >= 50 || safe) return '△'
  return '×'
}

const stageMult = (b = 0) => (b >= 0 ? (2 + b) / 2 : 2 / (2 - b))
/** 実効素早さ(積み段階・スカーフ込み) */
export function speedOf(p: PokemonSet & { item?: string }): number {
  return Math.floor(calcStats(p).spe * stageMult(p.boosts?.spe) * (p.item === 'choicescarf' ? 1.5 : 1))
}

/**
 * 素早さも考慮: 積んだ後に上から確1を取れる(積む1ターンは耐える)なら◎。
 * 下から殴る場合、被弾50%以上なら1段階下げる。
 */
export function aceCell(ace: Preset & { boosts?: PokemonSet['boosts'] }, opp: Preset, screens: boolean): Cell {
  const give = best(ace, opp, ace.moves.filter((m) => !SETUP.has(m)))
  const take = best(opp, { ...ace, boosts: undefined }, opp.moves, screens ? { defenderSide: { reflect: true, lightScreen: true } } : {})
  const faster = speedOf(ace) > speedOf(opp)
  let mark = faster && give.min >= 100 && take.max < 100 ? '◎' : rate(give.min, take.max)
  if (!faster && take.max >= 50) mark = mark === '◎' ? '○' : mark === '○' ? '△' : '×'
  return { mark, give, take }
}
