import { useMemo, useState } from 'react'
import { aceCell, MARK_POINT, type Cell } from '../../builds/ace'
import type { Build } from '../../builds'
import { moves } from '../../data'
import { top20 } from '../../presets'
import { PokeImage } from '../PokeImage'

const short = (label: string) => label.replace(/^\d+ /, '').replace(/^メガ/, 'M')

/** 相手の並びを選ぶ → エースごとの相性(◎○△×)とおすすめ選出 */
export function AceFinder({ build }: { build: Build }) {
  const [sel, setSel] = useState<string[]>([])
  const spec = build.aces
  const aces = useMemo(
    () => (spec ? spec.list.map((a) => ({ idx: a.member, m: { ...build.members[a.member], boosts: a.boosts } })) : []),
    [build, spec],
  )
  const opps = useMemo(() => top20.filter((o) => sel.includes(o.label)), [sel])
  const screens = spec?.screens ?? false
  const grid: Cell[][] = useMemo(() => opps.map((o) => aces.map((a) => aceCell(a.m, o, screens))), [opps, aces, screens])
  if (!spec) return null
  const total = aces.map((_, j) => grid.reduce((s, row) => s + MARK_POINT[row[j].mark], 0))
  const order = aces.map((a, j) => ({ a, j, p: total[j] })).sort((x, y) => y.p - x.p)
  const nPick = build.leads ? 2 : 3
  const lead = build.leads
    ? (build.leads.rules.find((r) => r.ids.some((id) => opps.some((o) => o.speciesId === id))) ?? null)
    : null
  const toggle = (l: string) => setSel((s) => (s.includes(l) ? s.filter((x) => x !== l) : s.length >= 6 ? s : [...s, l]))
  const boosted = aces.some((a) => a.m.boosts)

  return (
    <section className="card">
      <h2>相手に合わせる</h2>
      <p className="sub">相手の6体(上位20)をタップ → エースごとの相性とおすすめ選出。{boosted ? '与ダメは1回積んだ後、' : ''}被ダメは{spec.screens ? '両壁あり' : '壁なし'}。相手はDB最多型。</p>
      <div className="opp-chips">
        {top20.map((o) => (
          <button key={o.label} type="button" className={sel.includes(o.label) ? 'on' : ''} onClick={() => toggle(o.label)}>
            <PokeImage speciesId={o.speciesId} size={28} />
            <span>{short(o.label)}</span>
          </button>
        ))}
      </div>
      {sel.length > 0 && (
        <>
          <div className="ace-reco">
            おすすめ:{' '}
            {build.leads && (
              <>
                先発 <b>{lead?.lead ?? build.leads.default}</b>
                {lead && <span className="sub">({lead.why})</span>} →{' '}
              </>
            )}
            {order.slice(0, nPick).map((x, i) => (
              <b key={x.j}>
                {i > 0 && ' + '}
                {x.a.m.label}
              </b>
            ))}
            <button type="button" className="ghost reset" onClick={() => setSel([])}>
              クリア
            </button>
          </div>
          <div className="scroll">
            <table className="grid ace-table">
              <thead>
                <tr>
                  <th>相手</th>
                  {aces.map((a) => (
                    <th key={a.idx}>
                      <PokeImage speciesId={a.m.speciesId} size={30} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {opps.map((o, i) => (
                  <tr key={o.label}>
                    <td className="opp">
                      <PokeImage speciesId={o.speciesId} size={26} />
                      {short(o.label)}
                    </td>
                    {grid[i].map((c, j) => (
                      <td key={j} className={`mk mk${MARK_POINT[c.mark]}`} title={`${moves[c.give.move]?.nameJa ?? ''} / 被 ${moves[c.take.move]?.nameJa ?? ''}`}>
                        <b>{c.mark}</b>
                        <small>
                          与{c.give.min.toFixed(0)}
                          <br />被{c.take.max.toFixed(0)}
                        </small>
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="total">
                  <td>合計</td>
                  {total.map((p, j) => (
                    <td key={j}>{p}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="sub">◎=確1・被弾50%未満 ○=確1か、2発で倒せて被弾50%未満 △=片方だけ ×=不利。素早さ・先制技・特性(皮・タスキ)は未反映。</p>
        </>
      )}
      {Object.keys(spec.why).length > 0 && (
        <>
          <h3>エースの選択理由</h3>
          <ul className="build-summary">
            {aces.map((a) => (spec.why[a.idx] ? <li key={a.idx}><b>{a.m.label}</b>: {spec.why[a.idx]}</li> : null))}
          </ul>
        </>
      )}
    </section>
  )
}
