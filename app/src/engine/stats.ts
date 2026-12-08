// チャンピオンズ Lv50 実数値計算(能力P制)
// HP = 種族 + 75 + P / 他 = floor((種族 + 20 + P) × 性格補正)
export type StatKey = 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe'
export type Stats = Record<StatKey, number>

export const SP_TOTAL_MAX = 66
export const SP_STAT_MAX = 32

export function calcStat(key: StatKey, base: number, sp: number, nature: 1.1 | 1 | 0.9 = 1): number {
  if (key === 'hp') return base + 75 + sp
  return Math.floor((base + 20 + sp) * nature)
}

/** 能力P → 旧努力値(Lv50で同じ実数値になる値)。@smogon/calc 連携用 */
export function spToEv(sp: number): number {
  return sp <= 0 ? 0 : sp * 8 - 4
}

export function validateSp(sp: Partial<Stats>): string[] {
  const errors: string[] = []
  const values = Object.values(sp) as number[]
  const total = values.reduce((a, b) => a + b, 0)
  if (total > SP_TOTAL_MAX) errors.push(`能力P合計 ${total} > ${SP_TOTAL_MAX}`)
  for (const [k, v] of Object.entries(sp)) {
    if (v > SP_STAT_MAX) errors.push(`${k} ${v} > ${SP_STAT_MAX}`)
    if (v < 0 || !Number.isInteger(v)) errors.push(`${k} は0以上の整数`)
  }
  return errors
}
