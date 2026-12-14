import { navigate, type Route } from '../../router'

const TABS: { path: string; label: string; match: Route['name'][]; icon: React.ReactNode }[] = [
  {
    path: '/party',
    label: 'パーティ',
    match: ['parties', 'party', 'member'],
    icon: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h6M15 12h6" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
  {
    path: '/calc',
    label: 'ダメ計',
    match: ['calc'],
    icon: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <rect x="4" y="2.5" width="16" height="19" rx="3" />
        <path d="M8 7h8M8 12h2M14 12h2M8 16.5h2M14 16.5h2" />
      </svg>
    ),
  },
]

/** フッターのタブ: パーティ / ダメ計 */
export function TabBar({ route }: { route: Route }) {
  return (
    <nav className="tabbar" aria-label="画面切替">
      {TABS.map((t) => {
        const on = t.match.includes(route.name)
        return (
          <button key={t.path} type="button" className={on ? 'on' : ''} aria-current={on ? 'page' : undefined} onClick={() => navigate(t.path)}>
            {t.icon}
            <span>{t.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
