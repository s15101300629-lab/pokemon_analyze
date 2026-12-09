import { useState } from 'react'
import { CalcPage } from './features/calc/CalcPage'
import { PartyPage } from './features/party/PartyPage'
import { AnalysisPage } from './features/analysis/AnalysisPage'
import { BuildsPage } from './features/builds/BuildsPage'

type Tab = 'calc' | 'party' | 'builds' | 'analysis'

export default function App() {
  const [tab, setTab] = useState<Tab>(() => (localStorage.getItem('tab') as Tab) ?? 'calc')
  const go = (t: Tab) => {
    localStorage.setItem('tab', t)
    setTab(t)
    window.scrollTo(0, 0)
  }
  return (
    <main>
      <nav className="tabs">
        <button type="button" className={tab === 'calc' ? 'active' : ''} onClick={() => go('calc')}>
          ダメ計
        </button>
        <button type="button" className={tab === 'party' ? 'active' : ''} onClick={() => go('party')}>
          パーティ
        </button>
        <button type="button" className={tab === 'builds' ? 'active' : ''} onClick={() => go('builds')}>
          構築
        </button>
        <button type="button" className={tab === 'analysis' ? 'active' : ''} onClick={() => go('analysis')}>
          分析
        </button>
      </nav>
      {tab === 'calc' && <CalcPage />}
      {tab === 'party' && <PartyPage onOpenCalc={() => go('calc')} />}
      {tab === 'builds' && <BuildsPage onOpenCalc={() => go('calc')} />}
      {tab === 'analysis' && <AnalysisPage />}
    </main>
  )
}
