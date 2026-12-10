import { useState } from 'react'
import { builds, type Build } from '../../builds'
import { speciesById } from '../../data'
import { PartyCard } from '../party/PartyCard'
import { loadParties, saveParties } from '../party/storage'
import { sendToCalc } from '../calc/storage'
import { PokeImage } from '../PokeImage'
import { AceFinder } from './AceFinder'

/** 構築資料の閲覧(展開・対面など)。パーティへの取り込みとダメ計送りもできる */
export function BuildsPage({ onOpenCalc }: { onOpenCalc: () => void }) {
  const [id, setId] = useState(() => localStorage.getItem('build') ?? builds[0]?.id ?? '')
  const [msg, setMsg] = useState('')
  const b: Build | undefined = builds.find((x) => x.id === id) ?? builds[0]
  const pick = (x: string) => {
    localStorage.setItem('build', x)
    setId(x)
    setMsg('')
  }
  if (!b)
    return (
      <section className="card">
        <p className="sub">登録されている構築はありません。</p>
      </section>
    )
  const importToParty = () => {
    const s = loadParties()
    const name = `${b.style}: ${b.name}`
    const members = b.members.map(({ role: _role, ...m }) => structuredClone(m))
    saveParties({ parties: [...s.parties, { name, members }], current: s.parties.length })
    setMsg(`パーティ「${name}」を追加しました`)
  }
  return (
    <>
      <div className="build-tabs">
        {builds.map((x) => (
          <button key={x.id} type="button" className={x.id === b.id ? 'active' : ''} onClick={() => pick(x.id)}>
            <span className={`style-tag s-${x.style}`}>{x.style}</span>
            <span className="build-tab-icons">
              {x.members.map((m) => (
                <PokeImage key={m.speciesId} speciesId={m.speciesId} size={24} />
              ))}
            </span>
          </button>
        ))}
      </div>

      <section className="card build-head">
        <div className="build-meta">
          <span className={`style-tag s-${b.style}`}>{b.style}</span>
          <span className="sub">{b.date} ・ {b.status}</span>
        </div>
        <h2>{b.name}</h2>
        <p className="build-axis">軸: {b.axis}</p>
        <ul className="build-summary">
          {b.summary.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div className="row buttons">
          <button type="button" onClick={importToParty}>パーティに取り込む</button>
        </div>
        {msg && <p className="sub">{msg}</p>}
        <p className="sub">資料: analysis/{b.source}</p>
      </section>

      <ul className="party-grid">
        {b.members.map((m, i) => (
          <li key={m.speciesId} className="party-slot">
            <div className="role-tag">{m.role}</div>
            <PartyCard
              member={m}
              index={i}
              onSend={(side) => {
                sendToCalc(m, side)
                onOpenCalc()
              }}
            />
          </li>
        ))}
      </ul>

      <AceFinder key={b.id} build={b} />

      {b.howTo && (
        <section className="card">
          <h2>動かし方</h2>
          <ol className="build-steps">
            {b.howTo.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </section>
      )}

      <section className="card">
        <h2>選出</h2>
        <div className="scroll">
          <table className="grid wide build-table">
            <thead>
              <tr>
                <th>相手</th>
                <th>先発</th>
                <th>後ろ</th>
                <th>メガ</th>
              </tr>
            </thead>
            <tbody>
              {b.picks.map((p) => (
                <tr key={p.vs}>
                  <td>{p.vs}</td>
                  <td>
                    <Lead name={p.lead} build={b} />
                  </td>
                  <td>{p.back}</td>
                  <td>{p.mega}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>苦手と対策</h2>
        <dl className="build-weak">
          {b.weak.map((w) => (
            <div key={w.vs}>
              <dt>{w.vs}</dt>
              <dd>{w.plan}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  )
}

function Lead({ name, build }: { name: string; build: Build }) {
  const m = build.members.find((x) => name.includes(x.label.replace(/^メガ/, '')) || x.label.includes(name))
  const s = m && speciesById.get(m.speciesId)
  return (
    <span className="lead">
      {s && <PokeImage speciesId={s.id} size={28} />}
      {name}
    </span>
  )
}
