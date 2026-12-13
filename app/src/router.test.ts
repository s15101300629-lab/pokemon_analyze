import { describe, expect, it } from 'vitest'
import { parseRoute } from './router'

describe('parseRoute', () => {
  it('ハッシュから画面を決める', () => {
    expect(parseRoute('')).toEqual({ name: 'home' })
    expect(parseRoute('#/')).toEqual({ name: 'home' })
    expect(parseRoute('#/calc')).toEqual({ name: 'calc' })
    expect(parseRoute('#/party')).toEqual({ name: 'party' })
    expect(parseRoute('#/party/0')).toEqual({ name: 'member', index: 0 })
    expect(parseRoute('#/party/5')).toEqual({ name: 'member', index: 5 })
    expect(parseRoute('#/party/6')).toEqual({ name: 'party' })
    expect(parseRoute('#/party/x')).toEqual({ name: 'party' })
    expect(parseRoute('#/unknown')).toEqual({ name: 'home' })
  })
})
