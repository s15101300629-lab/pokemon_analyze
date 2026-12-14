import { spText, type Build } from '../../builds'
import { speciesById } from '../../data'
import { PokeImage } from '../PokeImage'
import { AceFinder } from './AceFinder'

/** 能力Pの振り方の意図(各ポケモン)。カード一覧の下に出す */
export function SpWhyList({ build: b }: { build: Build }) {
  if (!b.members.some((m) => m.spWhy?.length)) return null
  return (
    <section className="card">
      <h2>能力Pの振り方</h2>
      <ul className="spwhy-list">
        {b.members.map((m) =>
          m.spWhy?.length ? (
            <li key={m.speciesId}>
              <div className="spwhy-head">
                <PokeImage speciesId={m.speciesId} size={32} />
                <b>{m.label}</b>
                <span className="sub">{spText(m.sp)}</span>
              </div>
              <ul className="spwhy">
                {m.spWhy.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </li>
          ) : null,
        )}
      </ul>
    </section>
  )
}

/** 構築資料の本文(相手に合わせる・動かし方・選出・苦手)。カード一覧の下に出す */
export function BuildDetails({ build: b }: { build: Build }) {
  return (
    <>
      <SpWhyList build={b} />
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
