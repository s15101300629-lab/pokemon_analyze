import type { ReactNode } from 'react'
import { abilities, items, learnsets, natures, speciesById, typesJa, type Species } from '../../data'
import { SpeciesPicker } from './SpeciesPicker'
import { calcStats } from '../../engine/calc'
import { SP_STAT_MAX, SP_TOTAL_MAX, type StatKey } from '../../engine/stats'
import type { Preset } from '../../presets'

const STAT_LABEL: Record<StatKey, string> = { hp: 'H', atk: 'A', def: 'B', spa: 'C', spd: 'D', spe: 'S' }
const STAT_KEYS: StatKey[] = ['hp', 'atk', 'def', 'spa', 'spd', 'spe']
const toId = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const itemList = Object.entries(items).sort((a, b) => a[1].nameJa.localeCompare(b[1].nameJa, 'ja'))

const natureLabel = (id: string) => {
  const n = natures.find((x) => x.id === id)
  if (!n) return id
  if (!n.plus) return `${n.nameJa}(補正なし)`
  const k = (s: string | null) => STAT_LABEL[s as StatKey]
  return `${n.nameJa}(${k(n.plus)}↑${k(n.minus)}↓)`
}

interface Props {
  title: string
  value: Preset
  onChange: (v: Preset) => void
  showBoost: 'atk' | 'def' | 'none'
  /** ポケモン欄の直下に差し込む(攻撃側の技選択など) */
  children?: ReactNode
  /** 持ち物欄を出さない(個別ページは専用の持ち物選択を使う) */
  hideItem?: boolean
}

export function PokemonEditor({ title, value, onChange, showBoost, children, hideItem }: Props) {
  const s = speciesById.get(value.speciesId)
  const set = (patch: Partial<Preset>) => onChange({ ...value, ...patch })
  const spTotal = Object.values(value.sp).reduce((a, b) => a + (b ?? 0), 0)
  let stats: ReturnType<typeof calcStats> | null = null
  try {
    stats = calcStats(value)
  } catch {
    stats = null
  }

  const pickSpecies = (hit: Species) => {
    const megaItem = hit.requiredItem ? Object.keys(items).find((k) => items[k].name === hit.requiredItem) : undefined
    set({
      speciesId: hit.id,
      label: hit.nameJa,
      ability: hit.abilities[0],
      moves: value.moves.filter((m) => learnsets[hit.id]?.includes(m)),
      item: megaItem ?? (value.item && items[value.item]?.megaStone ? undefined : value.item),
    })
  }

  const boostKeys = showBoost === 'atk' ? (['atk', 'spa'] as const) : (['def', 'spd'] as const)

  return (
    <section className="card">
      <h2>{title}</h2>
      <div className="field">
        <span className="field-label">ポケモン</span>
        <SpeciesPicker value={value.speciesId} onPick={pickSpecies} />
      </div>
      {s && (
        <p className="sub">
          {s.types.map((t) => typesJa[t]).join('/')} ・ 種族値 {STAT_KEYS.map((k) => s.baseStats[k]).join('-')}
        </p>
      )}
      {children}
      <div className="row">
        <label>
          性格
          <select value={value.nature} onChange={(e) => set({ nature: e.target.value })}>
            {natures.map((n) => (
              <option key={n.id} value={n.id}>
                {natureLabel(n.id)}
              </option>
            ))}
          </select>
        </label>
        <label>
          特性
          <select value={value.ability} onChange={(e) => set({ ability: e.target.value })}>
            {s?.abilities.map((a) => (
              <option key={a} value={a}>
                {abilities[toId(a)]?.nameJa ?? a}
              </option>
            ))}
          </select>
        </label>
      </div>
      {!hideItem && (
      <label>
        持ち物
        <select value={value.item ?? ''} onChange={(e) => set({ item: e.target.value || undefined })}>
          <option value="">なし</option>
          {itemList.map(([id, it]) => (
            <option key={id} value={id}>
              {it.nameJa}
            </option>
          ))}
        </select>
      </label>
      )}
      <div className="sp">
        {STAT_KEYS.map((k) => {
          const cur = value.sp[k] ?? 0
          const setSp = (v: number) => set({ sp: { ...value.sp, [k]: Math.max(0, Math.min(SP_STAT_MAX, v)) } })
          return (
            <div key={k} className="sp-col">
              <span className="sp-name">{STAT_LABEL[k]}</span>
              <button
                type="button"
                className="step"
                aria-label={`${STAT_LABEL[k]}の能力Pを増やす`}
                disabled={cur >= SP_STAT_MAX || spTotal >= SP_TOTAL_MAX}
                onClick={() => setSp(cur + 1)}
              >
                ＋
              </button>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={SP_STAT_MAX}
                value={cur}
                aria-label={`${STAT_LABEL[k]}の能力P`}
                onChange={(e) => setSp(Number(e.target.value) || 0)}
              />
              <button
                type="button"
                className="step"
                aria-label={`${STAT_LABEL[k]}の能力Pを減らす`}
                disabled={cur <= 0}
                onClick={() => setSp(cur - 1)}
              >
                −
              </button>
              <span className="stat">{stats?.[k] ?? '-'}</span>
            </div>
          )
        })}
      </div>
      <p className={spTotal > SP_TOTAL_MAX ? 'sub error' : 'sub'}>
        能力P {spTotal}/{SP_TOTAL_MAX}
        {spTotal > SP_TOTAL_MAX && '(超過)'}
      </p>
      {showBoost !== 'none' && (
      <div className="row">
        {boostKeys.map((k) => (
          <label key={k}>
            {STAT_LABEL[k]}ランク
            <select
              value={value.boosts?.[k] ?? 0}
              onChange={(e) => set({ boosts: { ...value.boosts, [k]: Number(e.target.value) } })}
            >
              {[6, 5, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5, -6].map((n) => (
                <option key={n} value={n}>
                  {n > 0 ? `+${n}` : n}
                </option>
              ))}
            </select>
          </label>
        ))}
        {showBoost === 'def' && (
          <label>
            残りHP%
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={100}
              value={value.hpPercent ?? 100}
              onChange={(e) => set({ hpPercent: Math.max(1, Math.min(100, Number(e.target.value) || 100)) })}
            />
          </label>
        )}
        {showBoost === 'atk' && (
          <label>
            状態
            <select value={value.status ?? ''} onChange={(e) => set({ status: (e.target.value || undefined) as Preset['status'] })}>
              <option value="">なし</option>
              <option value="brn">やけど</option>
            </select>
          </label>
        )}
      </div>
      )}
    </section>
  )
}
