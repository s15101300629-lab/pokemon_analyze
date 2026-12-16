import { useEffect, useState } from 'react'
import { builds } from '../../builds'
import { speciesById } from '../../data'
import { exportParty } from '../../engine/showdown'
import type { Preset } from '../../presets'
import { navigate } from '../../router'
import { BuildDetails } from '../builds/BuildInfo'
import { sendToCalc } from '../calc/storage'
import { PartyCard } from './PartyCard'
import { loadParties as load, nextDefaultName, saveParties, type Party, type PartyStore as Store } from './storage'

const blank: Preset = { label: 'ガブリアス', speciesId: 'garchomp', nature: 'jolly', sp: {}, moves: [], ability: 'Rough Skin' }

/** 選択中パーティのカード一覧(構築資料から来たパーティは資料も表示) */
export function PartyPage({ onOpenCalc }: { onOpenCalc: () => void }) {
  const [store, setStore] = useState<Store>(load)
  const [text, setText] = useState<string | null>(null)
  useEffect(() => saveParties(store), [store])

  const party = store.parties[store.current] ?? store.parties[0]
  const build = party.buildId ? builds.find((b) => b.id === party.buildId) : undefined
  const setParty = (p: Party) => setStore((s) => ({ ...s, parties: s.parties.map((x, i) => (i === s.current ? p : x)) }))
  const setMember = (i: number, m: Preset | null) => setParty({ ...party, members: party.members.map((x, j) => (j === i ? m : x)) })
  const roleOf = (m: Preset) => build?.members.find((x) => x.speciesId === m.speciesId)?.role

  const send = (p: Preset, side: 'attacker' | 'defender') => {
    sendToCalc(p, side)
    onOpenCalc()
  }

  return (
    <>
      <div className="member-nav">
        <button type="button" className="back" onClick={() => navigate('/party')}>
          ‹ パーティ一覧
        </button>
        <button
          type="button"
          className="small copy"
          onClick={() =>
            setStore((s) => ({
              ...s,
              parties: [
                ...s.parties,
                party.nameSet
                  ? { name: `${party.name} のコピー`, nameSet: true, members: structuredClone(party.members) }
                  : { name: nextDefaultName(s.parties), members: structuredClone(party.members) },
              ],
              current: s.parties.length,
            }))
          }
        >
          複製
        </button>
      </div>

      <div className="party-name-row">
        <input
          aria-label="パーティ名"
          value={party.name}
          placeholder={nextDefaultName(store.parties.filter((x) => x !== party))}
          enterKeyHint="done"
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          onChange={(e) => setParty({ ...party, name: e.target.value, nameSet: true })}
          onBlur={() => {
            const name = party.name.trim()
            const others = store.parties.filter((x) => x !== party)
            // 空にしたら「パーティX」に戻す。「パーティX」と打った場合も未設定扱い
            if (!name || /^パーティ\d+$/.test(name)) setParty({ ...party, name: name || nextDefaultName(others), nameSet: false })
            else if (name !== party.name) setParty({ ...party, name })
          }}
        />
      </div>

      <p className="sub">カードを押すと個別ページ(能力P・技・持ち物・ダメ計)へ</p>
      <ul className="party-grid">
        {party.members.map((m, i) => (
          <li key={i} className="party-slot">
            {m && speciesById.get(m.speciesId) ? (
              <>
                {build && <div className="role-tag">{roleOf(m) ?? ' '}</div>}
                <PartyCard
                  member={m}
                  index={i}
                  onOpen={() => navigate(`/party/${i}`)}
                  onSend={(side) => send(m, side)}
                  onRemove={() => setMember(i, null)}
                />
              </>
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

      {build && <BuildDetails build={build} />}

      <section className="card">
        <h2>テキスト書き出し(Showdown 形式)</h2>
        <div className="row buttons">
          <button type="button" onClick={() => setText(text === null ? exportParty(party.members) : null)}>
            {text === null ? '書き出し' : '閉じる'}
          </button>
          {text !== null && (
            <button type="button" onClick={() => navigator.clipboard?.writeText(text)}>
              コピー
            </button>
          )}
        </div>
        {text !== null && <textarea rows={12} value={text} readOnly />}
      </section>
      {store.parties.length > 1 && (
        <button
          type="button"
          className="ghost danger"
          onClick={() => {
            if (window.confirm("このパーティを削除しますか?")) {
              const next = { ...store, parties: store.parties.filter((_, i) => i !== store.current), current: 0 }
              saveParties(next)
              setStore(next)
              navigate('/party')
            }
          }}
        >
          このパーティを削除
        </button>
      )}
    </>
  )
}
