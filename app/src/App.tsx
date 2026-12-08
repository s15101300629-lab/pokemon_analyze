import { useState } from 'react'
import { CalcPage } from './features/calc/CalcPage'
import { PartyPage } from './features/party/PartyPage'

type Tab = 'calc' | 'party'

export default function App() {
  const [tab, setTab] = useState<Tab>(() => (localStorage.getItem('tab') as Tab) ?? 'calc')
  const go = (t: Tab) => {
    localStorage.setItem('tab', t)
    setTab(t)
    window.scrollTo(0, 0)
  }
  return (
    <main>
      <header className="brand">
        <img src={`${import.meta.env.BASE_URL}logo.png`} alt="POKE ANALYTICS" />
      </header>
      <nav className="tabs">
        <button type="button" className={tab === 'calc' ? 'active' : ''} onClick={() => go('calc')}>
          ダメ計
        </button>
        <button type="button" className={tab === 'party' ? 'active' : ''} onClick={() => go('party')}>
          パーティ
        </button>
      </nav>
      {tab === 'calc' ? <CalcPage /> : <PartyPage onOpenCalc={() => go('calc')} />}
    </main>
  )
}
