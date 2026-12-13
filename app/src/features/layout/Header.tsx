import { useEffect, useState } from 'react'
import { navigate, type Route } from '../../router'

const MENU: { path: string; label: string; match: Route['name'][] }[] = [
  { path: '/', label: 'トップ', match: ['home'] },
  { path: '/calc', label: 'ダメージ計算', match: ['calc'] },
  { path: '/party', label: 'パーティ構築', match: ['party', 'member'] },
  { path: '/builds', label: '構築資料', match: ['builds'] },
  { path: '/analysis', label: '分析', match: ['analysis'] },
]

/** ヘッダー: ロゴ+アプリ名(押すとトップ)、右にハンバーガーメニュー */
export function Header({ route }: { route: Route }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  const go = (path: string) => {
    setOpen(false)
    navigate(path)
  }
  return (
    <header className="app-header">
      <a
        className="brand"
        href="#/"
        onClick={(e) => {
          e.preventDefault()
          go('/')
        }}
      >
        <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="" width={36} height={36} />
        <span className="brand-name">
          POKE <b>ANALYTICS</b>
        </span>
      </a>
      <button
        type="button"
        className={`hamburger${open ? ' open' : ''}`}
        aria-label={open ? 'メニューを閉じる' : 'メニューを開く'}
        aria-expanded={open}
        aria-controls="app-menu"
        onClick={() => setOpen(!open)}
      >
        <span />
        <span />
        <span />
      </button>
      {open && <div className="menu-backdrop" onClick={() => setOpen(false)} aria-hidden />}
      <nav id="app-menu" className={`menu${open ? ' open' : ''}`} aria-hidden={!open}>
        <ul>
          {MENU.map((m) => (
            <li key={m.path}>
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                className={m.match.includes(route.name) ? 'active' : ''}
                onClick={() => go(m.path)}
              >
                {m.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
