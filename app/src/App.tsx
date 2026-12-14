import { useEffect } from 'react'
import { CalcPage } from './features/calc/CalcPage'
import { PartiesPage } from './features/party/PartiesPage'
import { PartyPage } from './features/party/PartyPage'
import { AnalysisPage } from './features/analysis/AnalysisPage'
import { Header } from './features/layout/Header'
import { TabBar } from './features/layout/TabBar'
import { MemberPage } from './features/member/MemberPage'
import { navigate, useRoute } from './router'

export default function App() {
  const route = useRoute()
  // 旧タブ保存値は不要(ハッシュで画面を管理)
  useEffect(() => {
    localStorage.removeItem('tab')
    localStorage.removeItem('build')
  }, [])
  const openCalc = () => navigate('/calc')
  return (
    <>
      <Header route={route} />
      <main className="with-tabbar">
        {route.name === 'parties' && <PartiesPage />}
        {route.name === 'party' && <PartyPage onOpenCalc={openCalc} />}
        {route.name === 'member' && <MemberPage index={route.index} />}
        {route.name === 'calc' && <CalcPage />}
        {route.name === 'analysis' && <AnalysisPage />}
      </main>
      <TabBar route={route} />
    </>
  )
}
