import type { Conditions } from '../../engine/calc'
import { top20, v3Team, type Preset } from '../../presets'

export const CALC_KEY = 'calc-state-v1'

export interface CalcState {
  attacker: Preset
  defender: Preset
  cond: Conditions
  /** 攻撃側が使う技(1つ)。未設定なら登録技の先頭 */
  moveId?: string
}

const initial: CalcState = { attacker: v3Team[0], defender: top20[0], cond: {} }

export function loadCalc(): CalcState {
  try {
    const raw = localStorage.getItem(CALC_KEY)
    return raw ? { ...initial, ...JSON.parse(raw) } : initial
  } catch {
    return initial
  }
}

export function saveCalc(s: CalcState) {
  localStorage.setItem(CALC_KEY, JSON.stringify(s))
}

/** パーティ画面からダメ計へ送る */
export function sendToCalc(p: Preset, side: 'attacker' | 'defender') {
  saveCalc({ ...loadCalc(), [side]: structuredClone(p) })
}
