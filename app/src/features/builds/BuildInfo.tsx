import type { Build } from '../../builds'
import { speciesById } from '../../data'
import { PokeImage } from '../PokeImage'
import { AceFinder } from './AceFinder'

/** 構築資料の見出し(戦略・軸・要点)。パーティのカード一覧の上に出す */
export function BuildHead({ build: b }: { build: Build }) {
  return (
    <section className="card build-head">
      <div className="build-meta">
        <span className={`style-tag s-${b.style}`}>{b.style}</span>
        <span className="sub">
          {b.date} ・ {b.status}
        </span>
      </div>
      <p className="build-axis">軸: {b.axis}</p>
      <ul className="build-summary">
        {b.summary.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <p className="sub">資料: analysis/{b.source}</p>
    </section>
  )
}

/** 構築資料の本文(相手に合わせる・動かし方・選出・苦手)。カード一覧の下に出す */
export function BuildDetails({ build: b }: { build: Build }) {
  return (
    <>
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
