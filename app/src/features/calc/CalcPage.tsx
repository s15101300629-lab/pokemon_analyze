import { useEffect, useMemo, useState } from 'react'
import { learnsets, moves, speciesById, typesJa } from '../../data'
import { autoConditions, calcDamage, type CalcResult, type Conditions } from '../../engine/calc'
import { loadCalc, saveCalc, type CalcState as State } from './storage'
import { top20, v3Team, type Preset } from '../../presets'
import { PokemonEditor } from './PokemonEditor'

const presetGroups = [
  { label: 'v3 構築', list: v3Team },
  { label: '使用率上位(型は推測含む)', list: top20 },
]

function PresetSelect({ onPick }: { onPick: (p: Preset) => void }) {
  return (
    <select
      value=""
      onChange={(e) => {
        const [g, i] = e.target.value.split(':').map(Number)
        const p = presetGroups[g]?.list[i]
        if (p) onPick(structuredClone(p))
      }}
    >
      <option value="">プリセットから選ぶ</option>
      {presetGroups.map((g, gi) => (
        <optgroup key={g.label} label={g.label}>
          {g.list.map((p, i) => (
            <option key={p.label} value={`${gi}:${i}`}>
              {p.label}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  )
}

function Result({ moveId, result, error }: { moveId: string; result?: CalcResult; error?: string }) {
  const m = moves[moveId]
  if (!m) return null
  const pct = Math.min(100, result?.maxPct ?? 0)
  const minPct = Math.min(100, result?.minPct ?? 0)
  return (
    <div className="result">
      <div className="result-head">
        <strong>{m.nameJa}</strong>
        <span className="sub">
          {typesJa[m.type]} {m.category === 'Physical' ? '物理' : '特殊'} {m.basePower}
        </span>
      </div>
      {error && <p className="error">{error}</p>}
      {result && (
        <>
          <div className="bar" aria-hidden>
            <div className="bar-max" style={{ width: `${pct}%` }} />
            <div className="bar-min" style={{ width: `${minPct}%` }} />
          </div>
          <p>
            {result.immune ? (
              '無効'
            ) : (
              <>
                {result.minPct}%〜{result.maxPct}%({result.min}〜{result.max}/{result.defenderHp}) <b>{result.ko}</b>
              </>
            )}
          </p>
        </>
      )}
    </div>
  )
}

export function CalcPage() {
  const [state, setState] = useState<State>(loadCalc)
  const { attacker, defender, cond } = state
  useEffect(() => saveCalc(state), [state])

  const update = (patch: Partial<State>) => setState((s) => ({ ...s, ...patch }))
  const setCond = (patch: Partial<Conditions>) => update({ cond: { ...cond, ...patch } })

  const damaging = useMemo(
    () =>
      (learnsets[attacker.speciesId] ?? [])
        .filter((id) => moves[id] && moves[id].category !== 'Status')
        .sort((a, b) => moves[a].nameJa.localeCompare(moves[b].nameJa, 'ja')),
    [attacker.speciesId],
  )
  const isDamaging = (id: string) => !!moves[id] && moves[id].category !== 'Status'
  // 登録技(プリセット/パーティの技4つ)のうち攻撃技 → ワンタップ選択用
  const registered = attacker.moves.filter(isDamaging)
  const moveId =
    state.moveId && isDamaging(state.moveId) && (damaging.includes(state.moveId) || registered.includes(state.moveId))
      ? state.moveId
      : (registered[0] ?? '')
  const pickMove = (id: string) => update({ moveId: id })

  const eff = autoConditions(attacker, defender, cond)
  const WEATHER_JA: Record<string, string> = { Sun: 'はれ', Rain: 'あめ', Sand: 'すなあらし', Snow: 'ゆき' }
  const TERRAIN_JA: Record<string, string> = { Electric: 'エレキ', Grassy: 'グラス', Psychic: 'サイコ', Misty: 'ミスト' }
  const autoNote = [
    eff.auto.includes('weather') && `天候「${WEATHER_JA[eff.weather!]}」`,
    eff.auto.includes('terrain') && `${TERRAIN_JA[eff.terrain!]}フィールド`,
  ].filter(Boolean)
  let result: CalcResult | undefined
  let error: string | undefined
  if (moveId) {
    try {
      result = calcDamage(attacker, defender, moveId, eff)
    } catch (e) {
      error = (e as Error).message
    }
  }

  return (
    <>
      <div className="presets">
        <label>
          攻撃側 <PresetSelect onPick={(p) => update({ attacker: p, moveId: undefined })} />
        </label>
        <label>
          防御側 <PresetSelect onPick={(p) => update({ defender: p })} />
        </label>
        <button type="button" onClick={() => update({ attacker: defender, defender: attacker, moveId: undefined })}>
          攻守入れ替え
        </button>
      </div>

      <section className="card">
        <h2>
          {speciesById.get(attacker.speciesId)?.nameJa} → {speciesById.get(defender.speciesId)?.nameJa}
        </h2>
        {autoNote.length > 0 && <p className="sub">特性で自動: {autoNote.join('・')}(場の設定で上書き可)</p>}
      </section>

      <PokemonEditor title="攻撃側" value={attacker} showBoost="atk" onChange={(v) => update({ attacker: v })}>
        <div className="field">
          <span className="field-label">技</span>
          <select value={moveId} onChange={(e) => pickMove(e.target.value)} aria-label="攻撃側の技">
            <option value="">技を選ぶ</option>
            {registered.length > 0 && (
              <optgroup label="登録技">
                {registered.map((m) => (
                  <option key={m} value={m}>
                    {moves[m].nameJa}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="覚える攻撃技">
              {damaging
                .filter((m) => !registered.includes(m))
                .map((m) => (
                  <option key={m} value={m}>
                    {moves[m].nameJa}
                  </option>
                ))}
            </optgroup>
          </select>
        </div>
        {registered.length > 0 && (
          <div className="move-chips" role="group" aria-label="登録技から選ぶ">
            {registered.map((m) => (
              <button key={m} type="button" className={m === moveId ? 'on' : ''} aria-pressed={m === moveId} onClick={() => pickMove(m)}>
                {moves[m].nameJa}
              </button>
            ))}
          </div>
        )}
      </PokemonEditor>
      <PokemonEditor title="防御側" value={defender} showBoost="def" onChange={(v) => update({ defender: v })} />

      <section className="card">
        <h2>場</h2>
        <div className="row">
          <label>
            天候
            <select value={cond.weather ?? ''} onChange={(e) => setCond({ weather: (e.target.value || undefined) as Conditions['weather'] })}>
              <option value="">なし</option>
              <option value="Sun">はれ</option>
              <option value="Rain">あめ</option>
              <option value="Sand">すなあらし</option>
              <option value="Snow">ゆき</option>
            </select>
          </label>
          <label>
            フィールド
            <select value={cond.terrain ?? ''} onChange={(e) => setCond({ terrain: (e.target.value || undefined) as Conditions['terrain'] })}>
              <option value="">なし</option>
              <option value="Electric">エレキ</option>
              <option value="Grassy">グラス</option>
              <option value="Psychic">サイコ</option>
              <option value="Misty">ミスト</option>
            </select>
          </label>
        </div>
        <div className="checks">
          <label>
            <input type="checkbox" checked={!!cond.crit} onChange={(e) => setCond({ crit: e.target.checked })} /> 急所
          </label>
          <label>
            <input
              type="checkbox"
              checked={!!cond.defenderSide?.reflect}
              onChange={(e) => setCond({ defenderSide: { ...cond.defenderSide, reflect: e.target.checked } })}
            />{' '}
            リフレクター
          </label>
          <label>
            <input
              type="checkbox"
              checked={!!cond.defenderSide?.lightScreen}
              onChange={(e) => setCond({ defenderSide: { ...cond.defenderSide, lightScreen: e.target.checked } })}
            />{' '}
            ひかりのかべ
          </label>
          <label>
            <input
              type="checkbox"
              checked={!!cond.defenderSide?.stealthRock}
              onChange={(e) => setCond({ defenderSide: { ...cond.defenderSide, stealthRock: e.target.checked } })}
            />{' '}
            ステロ込み確定数
          </label>
        </div>
      </section>
      <p className="sub">計算: @smogon/calc(Champions)/データ: Showdown・PokeAPI。使用率上位の型は推測を含む。きあいのタスキ・ばけのかわ等の耐え判定は確定数に含まない。</p>
      <div className="result-spacer" aria-hidden />
      <aside className="result-bar" aria-label="ダメージ結果">
        <div className="results">
          {moveId ? <Result moveId={moveId} result={result} error={error} /> : <p className="sub">攻撃側の技を選ぶと結果が出る</p>}
        </div>
      </aside>
    </>
  )
}
