import { describe, expect, it } from 'vitest'
import { species } from '../../data'
import { searchSpecies } from './search'

describe('ポケモン検索', () => {
  it('空なら全員', () => expect(searchSpecies('')).toHaveLength(species.length))
  it('ひらがなでカタカナ名に当たる', () => expect(searchSpecies('がぶ')[0].id).toBe('garchomp'))
  it('メガ・英名・全角', () => {
    expect(searchSpecies('メガリザードンY').map((s) => s.id)).toContain('charizardmegay')
    expect(searchSpecies('heatran').map((s) => s.id)).toContain('heatranmega')
  })
})
