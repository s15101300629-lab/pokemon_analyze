import { describe, expect, it } from 'vitest'
import { parseRoute } from './router'

describe('parseRoute', () => {
  it('ハッシュから画面を決める(トップ=パーティ一覧)', () => {
    expect(parseRoute('')).toEqual({ name: 'parties' })
    expect(parseRoute('#/')).toEqual({ name: 'parties' })
    expect(parseRoute('#/party')).toEqual({ name: 'parties' })
    expect(parseRoute('#/party/view')).toEqual({ name: 'party' })
    expect(parseRoute('#/calc')).toEqual({ name: 'calc' })
    expect(parseRoute('#/party/0')).toEqual({ name: 'member', index: 0 })
    expect(parseRoute('#/party/5')).toEqual({ name: 'member', index: 5 })
    expect(parseRoute('#/party/6')).toEqual({ name: 'parties' })
    expect(parseRoute('#/party/x')).toEqual({ name: 'parties' })
    expect(parseRoute('#/builds')).toEqual({ name: 'parties' })
    expect(parseRoute('#/unknown')).toEqual({ name: 'parties' })
  })
})
