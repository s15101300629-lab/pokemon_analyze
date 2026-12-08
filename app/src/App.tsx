import { useState } from 'react'
import { CalcPage } from './features/calc/CalcPage'
import { PartyPage } from './features/party/PartyPage'
import { AnalysisPage } from './features/analysis/AnalysisPage'

type Tab = 'calc' | 'party' | 'analysis'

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
        <button type="button" className={tab === 'analysis' ? 'active' : ''} onClick={() => go('analysis')}>
          分析
        </button>
      </nav>
      {tab === 'calc' && <CalcPage />}
      {tab === 'party' && <PartyPage onOpenCalc={() => go('calc')} />}
      {tab === 'analysis' && <AnalysisPage />}
    </main>
  )
}
