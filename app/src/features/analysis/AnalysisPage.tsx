import { useMemo, useState } from 'react'
import { moves, speciesById, typesJa } from '../../data'
import {
  coverageTable,
  defensiveTable,
  guessSet,
  matchup,
  speedTable,
  suggestPicks,
  type Matchup,
} from '../../engine/analysis'
import { top20, type Preset } from '../../presets'
import { SpeciesPicker } from '../calc/SpeciesPicker'
import { loadParties } from '../party/storage'
import { PokeImage } from '../PokeImage'

const OPP_KEY = 'analysis-opponents-v1'
const multLabel = (m: number) => (m === 0 ? '無' : m === 0.25 ? '¼' : m === 0.5 ? '½' : m === 1 ? '' : `${m}`)
const multClass = (m: number) => (m === 0 ? 'm0' : m < 1 ? 'mres' : m > 1 ? (m >= 4 ? 'm4' : 'm2') : '')
const nameOf = (p: Preset) => speciesById.get(p.speciesId)?.nameJa ?? p.speciesId
const short = (p: Preset) => nameOf(p).replace(/^メガ/, 'M').slice(0, 5)

function Section({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details className="card" open={defaultOpen}>
      <summary>
        <h2>{title}</h2>
      </summary>
      {children}
    </details>
  )
}

function HitCell({ m }: { m: Matchup }) {
  const d = m.dealt?.result
  const t = m.taken?.result
  return (
    <>
      <td className={d && d.maxPct >= 100 ? 'good' : ''}>
        {d ? `${moves[m.dealt!.moveId].nameJa} ${d.minPct}-${d.maxPct}% ${d.ko}` : '-'}
      </td>
      <td className={t && t.maxPct >= 100 ? 'bad' : ''}>
        {t ? `${moves[m.taken!.moveId].nameJa} ${t.minPct}-${t.maxPct}% ${t.ko}` : '-'}
      </td>
      <td>{m.faster === null ? '同速' : m.faster ? '先' : '後'}</td>
    </>
  )
}

export function AnalysisPage() {
  const [store] = useState(loadParties)
  const [partyIdx, setPartyIdx] = useState(store.current)
  const party = useMemo(
    () => (store.parties[partyIdx] ?? store.parties[0]).members.filter((p): p is Preset => !!p),
    [store, partyIdx],
  )
  const [focus, setFocus] = useState(0)
  const [oppIds, setOppIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(OPP_KEY) ?? '') as string[]
    } catch {
      return top20.slice(0, 6).map((p) => p.speciesId)
    }
  })
  const setOpp = (i: number, id: string) => {
    const next = oppIds.map((x, j) => (j === i ? id : x))
    setOppIds(next)
    localStorage.setItem(OPP_KEY, JSON.stringify(next))
  }

  const def = useMemo(() => defensiveTable(party), [party])
  const cov = useMemo(() => coverageTable(party), [party])
  const speeds = useMemo(() => speedTable(party, top20), [party])
  const me = party[Math.min(focus, party.length - 1)]
  const bulk = useMemo(() => (me ? top20.map((o) => ({ o, m: matchup(me, o) })) : []), [me])
  const opps = useMemo(() => oppIds.map((id) => guessSet(id, top20)), [oppIds])
  const table = useMemo(() => party.map((p) => opps.map((o) => matchup(p, o))), [party, opps])
  const picks = useMemo(() => (party.length >= 3 ? suggestPicks(party, opps, table) : []), [party, opps, table])

  if (party.length === 0) return <p className="card">パーティ画面でポケモンを登録してください。</p>

  return (
    <>
      <label>
        分析するパーティ
        <select value={partyIdx} onChange={(e) => setPartyIdx(Number(e.target.value))}>
          {store.parties.map((p, i) => (
            <option key={i} value={i}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      <Section title="選出補助(相手6体)" defaultOpen>
        <p className="sub">相手の見せ合い6体を選ぶ。型は使用率上位の型、いなければ仮の型(技不明=被ダメは計算しない)。評価は目安。</p>
        <div className="opp-grid">
          {oppIds.map((id, i) => (
            <SpeciesPicker key={i} value={id} onPick={(s) => setOpp(i, s.id)} />
          ))}
        </div>
        <h3>選出候補</h3>
        <ol className="picks">
          {picks.map((c) => (
            <li key={c.idx.join()}>
              {c.idx.map((i) => (
                <span key={i} className="pick">
                  <PokeImage speciesId={party[i].speciesId} size={32} />
                  {nameOf(party[i])}
                </span>
              ))}
              <span className="sub">評価 {c.total}</span>
            </li>
          ))}
        </ol>
        <div className="scroll">
          <table className="grid">
            <thead>
              <tr>
                <th />
                {opps.map((o, j) => (
                  <th key={j}>
                    <PokeImage speciesId={o.speciesId} size={28} />
                    <br />
                    {short(o)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {party.map((p, i) => (
                <tr key={i}>
                  <th>{short(p)}</th>
                  {table[i].map((m, j) => (
                    <td key={j} className={m.score >= 0.5 ? 'good' : m.score <= -0.3 ? 'bad' : ''}>
                      {m.score > 0 ? `+${m.score}` : m.score}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="sub">数値 = 与ダメ割合 − 被ダメ割合×0.8 ± 先手0.2。緑=有利、赤=不利。</p>
      </Section>

      <Section title="一括ダメ計(1体 vs 使用率上位20)">
        <select value={focus} onChange={(e) => setFocus(Number(e.target.value))}>
          {party.map((p, i) => (
            <option key={i} value={i}>
              {nameOf(p)}
            </option>
          ))}
        </select>
        <div className="scroll">
          <table className="grid wide">
            <thead>
              <tr>
                <th>相手</th>
                <th>与ダメ最大</th>
                <th>被ダメ最大</th>
                <th>S</th>
              </tr>
            </thead>
            <tbody>
              {bulk.map(({ o, m }) => (
                <tr key={o.label}>
                  <th>{o.label}</th>
                  <HitCell m={m} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="素早さ表(自パ vs 使用率上位)">
        <table className="grid wide">
          <tbody>
            {speeds.map((r, i) => (
              <tr key={i} className={r.mine ? 'mine' : ''}>
                <td>{r.speed}</td>
                <th>
                  {r.mine ? '★ ' : ''}
                  {r.mine ? speciesById.get(r.speciesId)?.nameJa : r.label}
                  {r.scarf ? '(スカーフ)' : ''}
                </th>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sub">相手は使用率上位の型(能力Pは推測)。メガはメガ後の値。</p>
      </Section>

      <Section title="相性表(受け)">
        <div className="scroll">
          <table className="grid">
            <thead>
              <tr>
                <th />
                {party.map((p, i) => (
                  <th key={i}>{short(p)}</th>
                ))}
                <th>弱</th>
                <th>耐</th>
              </tr>
            </thead>
            <tbody>
              {def.map((r) => (
                <tr key={r.type}>
                  <th>{typesJa[r.type]}</th>
                  {r.mults.map((m, i) => (
                    <td key={i} className={multClass(m)}>
                      {multLabel(m)}
                    </td>
                  ))}
                  <td className={r.weak >= 3 && r.resist === 0 ? 'bad' : ''}>{r.weak || ''}</td>
                  <td>{r.resist || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="sub">赤=弱点3体以上かつ受けなし。特性(ふゆう・もらいび等)込み。</p>
      </Section>

      <Section title="技範囲(攻め)">
        <table className="grid wide">
          <tbody>
            {cov.map((c) => (
              <tr key={c.type}>
                <th>{typesJa[c.type]}</th>
                <td className={c.best >= 2 ? 'good' : 'bad'}>{c.best >= 2 ? `×${c.best}` : `×${c.best}(抜群なし)`}</td>
                <td className="sub">{c.by.map((id) => speciesById.get(id)?.nameJa).join('・')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
    </>
  )
}
