import { useEffect, useMemo, useState } from 'react'
import { items, learnsets, moves, speciesById } from '../../data'
import { checkParty } from '../../engine/rules'
import { exportParty, importParty } from '../../engine/showdown'
import { v3Team, type Preset } from '../../presets'
import { PokemonEditor } from '../calc/PokemonEditor'
import { sendToCalc } from '../calc/storage'
import { PokeImage } from '../PokeImage'

const KEY = 'parties-v1'

interface Party {
  name: string
  members: (Preset | null)[]
}

interface Store {
  parties: Party[]
  current: number
}

const empty = (): (Preset | null)[] => [null, null, null, null, null, null]
const initial: Store = { parties: [{ name: 'M-9 v3', members: structuredClone(v3Team) }], current: 0 }

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : initial
  } catch {
    return initial
  }
}

const blank: Preset = { label: 'ガブリアス', speciesId: 'garchomp', nature: 'jolly', sp: {}, moves: [], ability: 'Rough Skin' }

function MoveSlots({ value, onChange }: { value: Preset; onChange: (v: Preset) => void }) {
  const list = useMemo(
    () => (learnsets[value.speciesId] ?? []).filter((m) => moves[m]).sort((a, b) => moves[a].nameJa.localeCompare(moves[b].nameJa, 'ja')),
    [value.speciesId],
  )
  const slots = [0, 1, 2, 3].map((i) => value.moves[i] ?? '')
  return (
    <section className="card">
      <h2>技</h2>
      <div className="row">
        {slots.map((id, i) => (
          <select
            key={i}
            value={id}
            onChange={(e) => {
              const next = [...slots]
              next[i] = e.target.value
              onChange({ ...value, moves: next.filter(Boolean) })
            }}
          >
            <option value="">技{i + 1}</option>
            {id && !list.includes(id) && <option value={id}>{moves[id]?.nameJa ?? id}(覚えない)</option>}
            {list.map((m) => (
              <option key={m} value={m}>
                {moves[m].nameJa}
              </option>
            ))}
          </select>
        ))}
      </div>
    </section>
  )
}

export function PartyPage({ onOpenCalc }: { onOpenCalc: () => void }) {
  const [store, setStore] = useState<Store>(load)
  const [editing, setEditing] = useState<number | null>(null)
  const [text, setText] = useState<string | null>(null)
  const [importMsg, setImportMsg] = useState<string[]>([])
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(store)), [store])

  const party = store.parties[store.current] ?? store.parties[0]
  const issues = checkParty(party.members)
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

      <section className="card">
        <h2>ルール検査</h2>
        {issues.length === 0 ? (
          <p>問題なし</p>
        ) : (
          <ul className="issues">
            {issues.map((x, i) => (
              <li key={i} className={x.level}>
                {x.level === 'error' ? '✕' : '△'} {x.message}
              </li>
            ))}
          </ul>
        )}
      </section>

      <ul className="party">
        {party.members.map((m, i) => {
          const s = m ? speciesById.get(m.speciesId) : undefined
          return (
            <li key={i} className="card member">
              {m && s ? (
                <>
                  <div className="result-head">
                    <span className="member-head">
                      <PokeImage speciesId={s.id} size={48} />
                      <strong>
                        {i + 1}. {s.nameJa}
                      </strong>
                    </span>
                    <span className="sub">{m.item ? items[m.item]?.nameJa : '持ち物なし'}</span>
                  </div>
                  <p className="sub">{m.moves.map((x) => moves[x]?.nameJa ?? x).join(' / ') || '技なし'}</p>
                  <div className="row buttons">
                    <button type="button" onClick={() => setEditing(editing === i ? null : i)}>
                      {editing === i ? '閉じる' : '編集'}
                    </button>
                    <button type="button" onClick={() => send(m, 'attacker')}>
                      攻撃側でダメ計
                    </button>
                    <button type="button" onClick={() => send(m, 'defender')}>
                      防御側でダメ計
                    </button>
                    <button type="button" className="ghost" onClick={() => setMember(i, null)}>
                      外す
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    setMember(i, structuredClone(blank))
                    setEditing(i)
                  }}
                >
                  {i + 1}. ＋ 追加
                </button>
              )}
              {editing === i && m && (
                <div className="nested">
                  <PokemonEditor title="個体" value={m} showBoost="none" onChange={(v) => setMember(i, v)} />
                  <MoveSlots value={m} onChange={(v) => setMember(i, v)} />
                </div>
              )}
            </li>
          )
        })}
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
