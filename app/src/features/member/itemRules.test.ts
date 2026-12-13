import { describe, expect, it } from 'vitest'
import { speciesById } from '../../data'
import { applyItem, isUsableItem } from './itemRules'

const zard = { label: 'リザードン', speciesId: 'charizard', nature: 'modest', sp: {}, moves: [] }

describe('itemRules', () => {
  it('他のポケモンのメガストーンは持てない', () => {
    const s = speciesById.get('charizard')!
    expect(isUsableItem('charizarditey', s)).toBe(true)
    expect(isUsableItem('gengarite', s)).toBe(false)
    expect(isUsableItem('leftovers', s)).toBe(true)
    expect(isUsableItem('charizarditex', speciesById.get('charizardmegay')!)).toBe(true)
  })
  it('メガストーンでメガ後の姿になり、外すと元に戻る', () => {
    const y = applyItem(zard, 'charizarditey')
    expect(y.speciesId).toBe('charizardmegay')
    expect(y.ability).toBe('Drought')
    const back = applyItem(y, 'leftovers')
    expect(back.speciesId).toBe('charizard')
    expect(back.item).toBe('leftovers')
    expect(applyItem(y, 'charizarditex').speciesId).toBe('charizardmegax')
  })
})
