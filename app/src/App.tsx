import { useEffect } from 'react'
import { CalcPage } from './features/calc/CalcPage'
import { PartyPage } from './features/party/PartyPage'
import { AnalysisPage } from './features/analysis/AnalysisPage'
import { BuildsPage } from './features/builds/BuildsPage'
import { HomePage } from './features/home/HomePage'
import { Header } from './features/layout/Header'
import { MemberPage } from './features/member/MemberPage'
import { navigate, useRoute } from './router'

export default function App() {
  const route = useRoute()
  // 旧タブ保存値は不要(ハッシュで画面を管理)
  useEffect(() => localStorage.removeItem('tab'), [])
  const openCalc = () => navigate('/calc')
  return (
    <>
      <Header route={route} />
      <main>
        {route.name === 'home' && <HomePage />}
        {route.name === 'calc' && <CalcPage />}
        {route.name === 'party' && <PartyPage onOpenCalc={openCalc} />}
        {route.name === 'member' && <MemberPage index={route.index} />}
        {route.name === 'builds' && <BuildsPage onOpenCalc={openCalc} />}
        {route.name === 'analysis' && <AnalysisPage />}
      </main>
    </>
  )
}
