import { describe, expect, it } from 'vitest'
import { calcStat, spToEv, validateSp } from './stats'

// 旧式(Lv50, 個体値31)の実数値
const oldStat = (base: number, ev: number, hp = false) =>
  Math.floor(((2 * base + 31 + Math.floor(ev / 4)) * 50) / 100) + (hp ? 60 : 5)

describe('calcStat', () => {
  it('v3 ガブリアス S: 種族102 P32 ようき → 169', () => {
    expect(calcStat('spe', 102, 32, 1.1)).toBe(169)
  })
  it('v3 ガブリアス H: 種族108 P2 → 185', () => {
    expect(calcStat('hp', 108, 2)).toBe(185)
  })
  it('v3 アーマーガア H: 種族98 P32 → 205', () => {
    expect(calcStat('hp', 98, 32)).toBe(205)
  })
})

describe('spToEv', () => {
  it('全種族値・全Pで旧式と一致', () => {
    for (let base = 1; base <= 255; base++) {
      for (let sp = 0; sp <= 32; sp++) {
        expect(oldStat(base, spToEv(sp))).toBe(calcStat('atk', base, sp))
        expect(oldStat(base, spToEv(sp), true)).toBe(calcStat('hp', base, sp))
      }
    }
  })
})

describe('validateSp', () => {
  it('66以内・32以内はOK', () => {
    expect(validateSp({ hp: 2, atk: 32, spe: 32 })).toEqual([])
  })
  it('超過を検出', () => {
    expect(validateSp({ hp: 33, atk: 32, spe: 32 })).toHaveLength(2)
  })
})
