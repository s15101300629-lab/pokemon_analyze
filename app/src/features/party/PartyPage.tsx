import { useEffect, useState } from 'react'
import { speciesById } from '../../data'
import { exportParty, importParty } from '../../engine/showdown'
import type { Preset } from '../../presets'
import { emptyMembers as empty, loadParties as load, saveParties, type Party, type PartyStore as Store } from './storage'
import { PartyCard } from './PartyCard'
import { sendToCalc } from '../calc/storage'
import { navigate } from '../../router'

const blank: Preset = { label: 'ガブリアス', speciesId: 'garchomp', nature: 'jolly', sp: {}, moves: [], ability: 'Rough Skin' }

export function PartyPage({ onOpenCalc }: { onOpenCalc: () => void }) {
  const [store, setStore] = useState<Store>(load)
  const [text, setText] = useState<string | null>(null)
  const [importMsg, setImportMsg] = useState<string[]>([])
  useEffect(() => saveParties(store), [store])

  const party = store.parties[store.current] ?? store.parties[0]
  const setParty = (p: Party) =>
    setStore((s) => ({ ...s, parties: s.parties.map((x, i) => (i === s.current ? p : x)) }))
  const setMember = (i: number, m: Preset | null) =>
    setParty({ ...party, members: party.members.map((x, j) => (j === i ? m : x)) })

  const send = (p: Preset, side: 'attacker' | 'defender') => {
    sendToCalc(p, side)
    onOpenCalc()
  }

  return (
    <>
      <div className="presets">
        <label>
          パーティ
          <select value={store.current} onChange={(e) => setStore({ ...store, current: Number(e.target.value) })}>
            {store.parties.map((p, i) => (
              <option key={i} value={i}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          名前
          <input value={party.name} onChange={(e) => setParty({ ...party, name: e.target.value })} />
        </label>
        <button
          type="button"
          onClick={() =>
            setStore((s) => ({ parties: [...s.parties, { name: `パーティ${s.parties.length + 1}`, members: empty() }], current: s.parties.length }))
          }
        >
          新規
        </button>
        <button
          type="button"
          onClick={() =>
            setStore((s) => ({ parties: [...s.parties, { name: `${party.name} のコピー`, members: structuredClone(party.members) }], current: s.parties.length }))
          }
        >
          複製
        </button>
      </div>

      <p className="sub">カードを押すと個別ページ(能力P・技・持ち物・ダメ計)へ</p>
      <ul className="party-grid">
        {party.members.map((m, i) => (
          <li key={i} className="party-slot">
            {m && speciesById.get(m.speciesId) ? (
              <PartyCard
                member={m}
                index={i}
                onOpen={() => navigate(`/party/${i}`)}
                onSend={(side) => send(m, side)}
                onRemove={() => setMember(i, null)}
              />
            ) : (
              <button
                type="button"
                className="ghost add-slot"
                onClick={() => {
                  // 遷移先が読むので先に保存してから移動
                  const next = { ...store, parties: store.parties.map((x, j) => (j === store.current ? { ...party, members: party.members.map((y, k) => (k === i ? structuredClone(blank) : y)) } : x)) }
                  saveParties(next)
                  setStore(next)
                  navigate(`/party/${i}`)
                }}
              >
                {i + 1}. ＋ 追加
              </button>
            )}
          </li>
        ))}
      </ul>

      <section className="card">
        <h2>テキスト入出力(Showdown 形式)</h2>
        <div className="row buttons">
          <button type="button" onClick={() => setText(exportParty(party.members))}>
            書き出し
          </button>
          <button type="button" onClick={() => setText(text ?? '')}>
            読み込み欄を開く
          </button>
        </div>
        {text !== null && (
          <>
            <textarea rows={12} value={text} onChange={(e) => setText(e.target.value)} />
            <div className="row buttons">
              <button type="button" onClick={() => navigator.clipboard?.writeText(text)}>
                コピー
              </button>
              <button
                type="button"
                onClick={() => {
                  const r = importParty(text)
                  setImportMsg(r.errors)
                  if (r.sets.length) {
                    const members = empty().map((_, i) => r.sets[i] ?? null)
                    setStore((s) => ({ parties: [...s.parties, { name: `読み込み${s.parties.length + 1}`, members }], current: s.parties.length }))
                  }
                }}
              >
                新しいパーティとして読み込む
              </button>
            </div>
            {importMsg.map((m) => (
              <p key={m} className="error">
                {m}
              </p>
            ))}
          </>
        )}
      </section>
      {store.parties.length > 1 && (
        <button
          type="button"
          className="ghost danger"
          onClick={() => {
            if (window.confirm(`「${party.name}」を削除しますか?`)) {
              setStore((s) => ({ parties: s.parties.filter((_, i) => i !== s.current), current: 0 }))
            }
          }}
        >
          このパーティを削除
        </button>
      )}
    </>
  )
}
