import { useEffect, useState } from 'react'

/**
 * ハッシュルーティング(GitHub Pages で 404 にならない)
 * #/ トップ=パーティ一覧, #/party 同じ, #/party/view 選択中パーティのカード一覧,
 * #/party/3(3番目=0始まりのメンバー), #/calc, #/analysis。#/builds は旧リンク→パーティ一覧
 */
export type Route =
  | { name: 'parties' }
  | { name: 'party' }
  | { name: 'member'; index: number }
  | { name: 'calc' }
  | { name: 'analysis' }

export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  switch (parts[0]) {
    case 'calc':
      return { name: 'calc' }
    case 'party': {
      if (parts[1] === 'view') return { name: 'party' }
      const i = Number(parts[1])
      return parts[1] !== undefined && Number.isInteger(i) && i >= 0 && i < 6 ? { name: 'member', index: i } : { name: 'parties' }
    }
    case 'analysis':
      return { name: 'analysis' }
    default:
      return { name: 'parties' }
  }
}

export function navigate(path: string) {
  window.location.hash = path
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash))
  useEffect(() => {
    const on = () => {
      setRoute(parseRoute(window.location.hash))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}
