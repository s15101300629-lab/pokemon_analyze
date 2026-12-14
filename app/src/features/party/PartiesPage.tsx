import { useEffect, useState } from 'react'
import { builds } from '../../builds'
import { importParty } from '../../engine/showdown'
import { navigate } from '../../router'
import { PokeImage } from '../PokeImage'
import { emptyMembers as empty, loadParties, saveParties, type PartyStore } from './storage'

/** トップ: パーティ一覧(構築資料もここに入る)。押すとそのパーティのカード一覧へ */
export function PartiesPage() {
  const [store, setStore] = useState<PartyStore>(loadParties)
  const [text, setText] = useState<string | null>(null)
  const [importMsg, setImportMsg] = useState<string[]>([])
  useEffect(() => saveParties(store), [store])

  const open = (i: number) => {
    // 遷移先が読むので先に保存してから移動
    const next = { ...store, current: i }
    saveParties(next)
    setStore(next)
    navigate('/party/view')
  }
  const addNew = () => {
    const next = { ...store, parties: [...store.parties, { name: `パーティ${store.parties.length + 1}`, members: empty() }] }
    saveParties(next)
    setStore(next)
    open(next.parties.length - 1)
  }

  return (
    <>
      <div className="page-head">
        <h1>パーティ</h1>
        <button type="button" className="small" onClick={addNew}>
          ＋ 新規
        </button>
      </div>
      <ul className="party-list">
        {store.parties.map((p, i) => {
          const b = p.buildId ? builds.find((x) => x.id === p.buildId) : undefined
          const n = p.members.filter(Boolean).length
          return (
            <li key={i}>
              <button type="button" className={i === store.current ? 'current' : ''} onClick={() => open(i)}>
                <span className="party-list-head">
                  {b && <span className={`style-tag s-${b.style}`}>{b.style}</span>}
                  <span className="party-list-name">{b ? p.name.replace(/^.+?: /, '') : p.name}</span>
                  <span className="party-list-count">{n}/6 ›</span>
                </span>
                <span className="party-list-icons">
                  {p.members.map((m, j) =>
                    m ? <PokeImage key={j} speciesId={m.speciesId} size={40} /> : <span key={j} className="party-list-empty" />,
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <section className="card">
        <h2>テキスト読み込み(Showdown 形式)</h2>
        <div className="row buttons">
          <button type="button" onClick={() => setText(text === null ? '' : null)}>
            {text === null ? '読み込み欄を開く' : '閉じる'}
          </button>
        </div>
        {text !== null && (
          <>
            <textarea rows={12} value={text} onChange={(e) => setText(e.target.value)} placeholder="Showdown 形式のテキストを貼り付け" />
            <button
              type="button"
              onClick={() => {
                const r = importParty(text)
                setImportMsg(r.errors)
                if (r.sets.length) {
                  const members = empty().map((_, i) => r.sets[i] ?? null)
                  setStore((s) => ({ ...s, parties: [...s.parties, { name: `読み込み${s.parties.length + 1}`, members }] }))
                  setText(null)
                }
              }}
            >
              新しいパーティとして読み込む
            </button>
            {importMsg.map((m) => (
              <p key={m} className="error">
                {m}
              </p>
            ))}
          </>
        )}
      </section>
    </>
  )
}
