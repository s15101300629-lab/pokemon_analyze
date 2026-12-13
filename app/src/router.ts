import { useEffect, useState } from 'react'

/**
 * ハッシュルーティング(GitHub Pages で 404 にならない)
 * #/ トップ, #/calc, #/party, #/party/3(3番目=0始まりのメンバー), #/builds, #/analysis
 */
export type Route =
  | { name: 'home' }
  | { name: 'calc' }
  | { name: 'party' }
  | { name: 'member'; index: number }
  | { name: 'builds' }
  | { name: 'analysis' }

export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  switch (parts[0]) {
    case 'calc':
      return { name: 'calc' }
    case 'party': {
      const i = Number(parts[1])
      return parts[1] !== undefined && Number.isInteger(i) && i >= 0 && i < 6 ? { name: 'member', index: i } : { name: 'party' }
    }
    case 'builds':
      return { name: 'builds' }
    case 'analysis':
      return { name: 'analysis' }
    default:
      return { name: 'home' }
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
