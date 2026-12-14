import { useEffect, useMemo, useState } from 'react'
import { abilities, items, learnsets, moves, speciesById, typesJa, type Species } from '../../data'
import { autoConditions, calcDamage, type CalcResult } from '../../engine/calc'
import { top20, type Preset } from '../../presets'
import { navigate } from '../../router'
import { builds, spText } from '../../builds'
import { PokemonEditor } from '../calc/PokemonEditor'
import { Result } from '../calc/CalcPage'
import { SpeciesPicker } from '../calc/SpeciesPicker'
import { saveCalc, loadCalc } from '../calc/storage'
import { PokeImage } from '../PokeImage'
import { ItemIcon } from '../party/PartyCard'
import { loadParties, saveParties, type PartyStore } from '../party/storage'
import { TypeIcon } from '../party/TypeIcon'
import { TYPE_COLOR } from '../party/typeStyle'
import { applyItem, isUsableItem } from './itemRules'

type Section = 'sp' | 'moves' | 'item' | 'calc'
const SECTIONS: [Section, string][] = [['sp', '能力P'], ['moves', '技'], ['item', '持ち物'], ['calc', 'ダメ計']]
const toId = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const catJa = { Physical: '物理', Special: '特殊', Status: '変化' } as const

/** 個別ポケモンのページ: 能力P・技・持ち物・ダメ計 */
export function MemberPage({ index }: { index: number }) {
  const [store, setStore] = useState<PartyStore>(loadParties)
  const [section, setSection] = useState<Section>(() => (localStorage.getItem('member-section') as Section) || 'sp')
  useEffect(() => saveParties(store), [store])
  useEffect(() => localStorage.setItem('member-section', section), [section])

  const party = store.parties[store.current] ?? store.parties[0]
  const member = party.members[index]
  const s = member ? speciesById.get(member.speciesId) : undefined
  const set = (m: Preset) =>
    setStore((st) => ({
      ...st,
      parties: st.parties.map((p, i) => (i === st.current ? { ...p, members: p.members.map((x, j) => (j === index ? m : x)) } : p)),
    }))

  if (!member || !s) {
    return (
      <section className="card">
        <p>このスロットにポケモンがいない。</p>
        <button type="button" onClick={() => navigate('/party/view')}>
          パーティへ戻る
        </button>
      </section>
    )
  }

  // 構築資料の能力P意図(配分と性格が資料どおりの時だけ出す)
  const bm = party.buildId ? builds.find((b) => b.id === party.buildId)?.members.find((x) => x.speciesId === member.speciesId) : undefined
  const why = bm?.spWhy && bm.nature === member.nature && spText(bm.sp) === spText(member.sp) ? bm.spWhy : undefined
  const ability = member.ability ? (abilities[toId(member.ability)]?.nameJa ?? member.ability) : ''
  return (
    <div className="member">
      <div className="member-nav">
        <button type="button" className="back" onClick={() => navigate('/party/view')}>
          ‹ パーティ
        </button>
        <div className="member-switch" role="group" aria-label="メンバー切替">
          {party.members.map((m, i) =>
            m ? (
              <button
                key={i}
                type="button"
                className={i === index ? 'on' : ''}
                aria-label={`${i + 1}. ${speciesById.get(m.speciesId)?.nameJa ?? ''}`}
                aria-current={i === index ? 'page' : undefined}
                onClick={() => navigate(`/party/${i}`)}
              >
                <PokeImage speciesId={m.speciesId} size={30} />
              </button>
            ) : null,
          )}
        </div>
      </div>

      <section className={`member-hero${s.isMega ? ' mega' : ''}`} style={{ ['--tc' as string]: TYPE_COLOR[s.types[0]] }}>
        <PokeImage speciesId={s.id} size={132} />
        <div className="member-hero-body">
          <h1>
            {index + 1}. {s.nameJa}
          </h1>
          <div className="pcard-types">
            {s.types.map((t) => (
              <TypeIcon key={t} type={t} size={24} />
            ))}
            {s.isMega && <span className="mega-tag">MEGA</span>}
          </div>
          <div className="pcard-ability">{ability}</div>
          <div className="member-item">
            {member.item ? (
              <>
                <ItemIcon itemId={member.item} size={30} />
                <span>{items[member.item]?.nameJa}</span>
              </>
            ) : (
              <span className="sub">持ち物なし</span>
            )}
          </div>
          <ul className="member-moves">
            {[0, 1, 2, 3].map((i) => {
              const mv = member.moves[i] ? moves[member.moves[i]] : undefined
              return (
                <li key={i}>
                  {mv ? <TypeIcon type={mv.type} size={18} /> : <span className="type-icon-empty" style={{ width: 18, height: 18 }} />}
                  <span>{mv?.nameJa ?? '—'}</span>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <nav className="seg" role="tablist">
        {SECTIONS.map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={section === k} className={section === k ? 'on' : ''} onClick={() => setSection(k)}>
            {label}
          </button>
        ))}
      </nav>

      {section === 'sp' && why && (
        <section className="card">
          <h2>能力Pの振り方</h2>
          <ul className="spwhy">
            {why.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </section>
      )}
      {section === 'sp' && <PokemonEditor title="ポケモン・性格・特性・能力P" value={member} showBoost="none" hideItem onChange={set} />}
      {section === 'moves' && <MovePicker value={member} onChange={set} />}
      {section === 'item' && (
        <ItemPicker
          value={member}
          species={s}
          onChange={set}
          usedBy={Object.fromEntries(
            party.members.flatMap((m, i) => (m?.item && i !== index ? [[m.item, speciesById.get(m.speciesId)?.nameJa ?? '']] : [])),
          )}
        />
      )}
      {section === 'calc' && <MemberCalc me={member} />}
    </div>
  )
}

/** 技4枠。枠を押して覚える技から選ぶ */
function MovePicker({ value, onChange }: { value: Preset; onChange: (p: Preset) => void }) {
  const [slot, setSlot] = useState(() => Math.min(value.moves.length, 3))
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<'all' | 'Physical' | 'Special' | 'Status'>('all')
  const list = useMemo(
    () =>
      (learnsets[value.speciesId] ?? [])
        .filter((m) => moves[m])
        .sort((a, b) => moves[b].basePower - moves[a].basePower || moves[a].nameJa.localeCompare(moves[b].nameJa, 'ja')),
    [value.speciesId],
  )
  const slots = [0, 1, 2, 3].map((i) => value.moves[i] ?? '')
  const shown = list.filter((m) => (cat === 'all' || moves[m].category === cat) && (!q || moves[m].nameJa.includes(q) || typesJa[moves[m].type]?.includes(q)))
  const pick = (id: string) => {
    const next = [...slots]
    const dup = next.indexOf(id)
    if (dup >= 0 && dup !== slot) next[dup] = next[slot] // 既に別枠にある技は入れ替え
    next[slot] = next[slot] === id ? '' : id
    onChange({ ...value, moves: next.filter(Boolean) })
    const empty = next.findIndex((x) => !x)
    if (empty >= 0) setSlot(Math.min(empty, next.filter(Boolean).length))
  }
  return (
    <section className="card">
      <h2>技(枠を選んでから下の一覧で決める)</h2>
      <div className="move-slots">
        {slots.map((id, i) => {
          const mv = id ? moves[id] : undefined
          const learn = !id || list.includes(id)
          return (
            <button key={i} type="button" className={`move-slot${slot === i ? ' on' : ''}`} onClick={() => setSlot(i)}>
              {mv ? <TypeIcon type={mv.type} size={20} /> : <span className="type-icon-empty" />}
              <span className="move-slot-name">
                {mv?.nameJa ?? `技${i + 1}`}
                {!learn && <small className="error">(覚えない)</small>}
              </span>
              {mv && <small className="sub">{mv.basePower || '-'}</small>}
            </button>
          )
        })}
      </div>
      <div className="move-filter">
        <input placeholder="技名・タイプで絞り込み" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={cat} onChange={(e) => setCat(e.target.value as typeof cat)} aria-label="分類">
          <option value="all">全分類</option>
          <option value="Physical">物理</option>
          <option value="Special">特殊</option>
          <option value="Status">変化</option>
        </select>
      </div>
      <ul className="move-list">
        {shown.map((id) => {
          const mv = moves[id]
          const at = slots.indexOf(id)
          return (
            <li key={id}>
              <button type="button" className={at >= 0 ? 'on' : ''} onClick={() => pick(id)}>
                <TypeIcon type={mv.type} size={20} />
                <span className="move-name">{mv.nameJa}</span>
                <span className={`cat cat-${mv.category}`}>{catJa[mv.category]}</span>
                <span className="num">{mv.basePower || '-'}</span>
                <span className="num">{mv.accuracy === true ? '-' : mv.accuracy}</span>
                <span className="slot-no">{at >= 0 ? at + 1 : ''}</span>
              </button>
            </li>
          )
        })}
        {shown.length === 0 && <li className="sub">該当なし</li>}
      </ul>
      <p className="sub">右の数字: 威力・命中・入っている枠。同じ技を押すと外す。</p>
    </section>
  )
}

/** 持ち物: アイコン付き一覧。メガストーンはこのポケモン用のみ */
function ItemPicker({ value, species: s, onChange, usedBy }: { value: Preset; species: Species; onChange: (p: Preset) => void; usedBy: Record<string, string> }) {
  const [q, setQ] = useState('')
  const list = useMemo(
    () =>
      Object.keys(items)
        .filter((id) => isUsableItem(id, s))
        .sort((a, b) => Number(!!items[b].megaStone) - Number(!!items[a].megaStone) || items[a].nameJa.localeCompare(items[b].nameJa, 'ja')),
    [s],
  )
  const shown = list.filter((id) => !q || items[id].nameJa.includes(q))
  return (
    <section className="card">
      <h2>持ち物</h2>
      <input placeholder="持ち物名で絞り込み" value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="item-grid">
        <li>
          <button type="button" className={!value.item ? 'on' : ''} onClick={() => onChange(applyItem(value, undefined))}>
            <span className="item-none">×</span>
            <span>なし</span>
          </button>
        </li>
        {shown.map((id) => (
          <li key={id}>
            <button type="button" className={value.item === id ? 'on' : ''} onClick={() => onChange(applyItem(value, id))}>
              <ItemIcon itemId={id} size={30} />
              <span>
                {items[id].nameJa}
                {usedBy[id] && <small className="used">{usedBy[id]}が使用中</small>}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="sub">メガストーンを持たせるとメガ後の姿に切り替わる(1戦1回)。同じ持ち物はパーティで1つまで。</p>
    </section>
  )
}

const OPP_KEY = 'member-opp-v1'
const loadOpp = (): Preset => {
  try {
    const raw = localStorage.getItem(OPP_KEY)
    return raw ? JSON.parse(raw) : structuredClone(top20[0])
  } catch {
    return structuredClone(top20[0])
  }
}

/** このポケモン視点のダメ計: 自分の技 → 相手 / 相手の技 → 自分 */
function MemberCalc({ me }: { me: Preset }) {
  const [opp, setOpp] = useState<Preset>(loadOpp)
  const [mode, setMode] = useState<'atk' | 'def'>('atk')
  const [crit, setCrit] = useState(false)
  useEffect(() => localStorage.setItem(OPP_KEY, JSON.stringify(opp)), [opp])

  const [atk, def] = mode === 'atk' ? [me, opp] : [opp, me]
  const cond = autoConditions(atk, def, { crit })
  const dmgMoves = atk.moves.filter((m) => moves[m] && moves[m].category !== 'Status')
  const rows = dmgMoves.map((id) => {
    try {
      return { id, result: calcDamage(atk, def, id, cond) as CalcResult | undefined, error: undefined as string | undefined }
    } catch (e) {
      return { id, result: undefined, error: (e as Error).message }
    }
  })
  const oppName = speciesById.get(opp.speciesId)?.nameJa ?? ''

  const pickSpecies = (hit: Species) => {
    const preset = top20.find((p) => p.speciesId === hit.id)
    const megaItem = hit.requiredItem ? Object.keys(items).find((k) => items[k].name === hit.requiredItem) : undefined
    setOpp(preset ? structuredClone(preset) : { label: hit.nameJa, speciesId: hit.id, nature: 'serious', sp: {}, ability: hit.abilities[0], item: megaItem, moves: [] })
  }

  return (
    <>
      <section className="card">
        <h2>相手</h2>
        <div className="opp-chips">
          {top20.map((p) => (
            <button key={p.label} type="button" className={opp.speciesId === p.speciesId ? 'on' : ''} onClick={() => setOpp(structuredClone(p))}>
              <PokeImage speciesId={p.speciesId} size={24} />
              <span>{speciesById.get(p.speciesId)?.nameJa}</span>
            </button>
          ))}
        </div>
        <div className="field">
          <span className="field-label">ほかのポケモン</span>
          <SpeciesPicker value={opp.speciesId} onPick={pickSpecies} />
        </div>
        <p className="sub">上位20体は使用率上位の型(能力Pは推測)。ほかは無振り・技なし → 被ダメは技が入らない。細かい調整はダメ計画面で。</p>
      </section>

      <nav className="seg" role="tablist" aria-label="計算の向き">
        <button type="button" role="tab" aria-selected={mode === 'atk'} className={mode === 'atk' ? 'on' : ''} onClick={() => setMode('atk')}>
          与ダメ(→{oppName})
        </button>
        <button type="button" role="tab" aria-selected={mode === 'def'} className={mode === 'def' ? 'on' : ''} onClick={() => setMode('def')}>
          被ダメ(←{oppName})
        </button>
      </nav>

      <section className="card">
        <label className="inline-check">
          <input type="checkbox" checked={crit} onChange={(e) => setCrit(e.target.checked)} /> 急所
        </label>
        {cond.auto.length > 0 && <p className="sub">特性で天候/フィールドを自動適用</p>}
        {rows.length === 0 && <p className="sub">{mode === 'atk' ? '攻撃技が登録されていない(「技」で選ぶ)' : '相手に攻撃技がない'}</p>}
        <div className="results">
          {rows.map((r) => (
            <Result key={r.id} moveId={r.id} result={r.result} error={r.error} />
          ))}
        </div>
        <button
          type="button"
          className="ghost"
          onClick={() => {
            saveCalc({ ...loadCalc(), attacker: structuredClone(atk), defender: structuredClone(def), moveId: dmgMoves[0] })
            navigate('/calc')
          }}
        >
          ダメ計画面で詳しく(ランク・場・HP など)
        </button>
      </section>
    </>
  )
}
