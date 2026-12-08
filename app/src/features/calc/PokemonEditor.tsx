import { useId } from 'react'
import { abilities, items, natures, species, speciesById, typesJa } from '../../data'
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
}

export function PokemonEditor({ title, value, onChange, showBoost }: Props) {
  const listId = useId()
  const s = speciesById.get(value.speciesId)
  const set = (patch: Partial<Preset>) => onChange({ ...value, ...patch })
  const spTotal = Object.values(value.sp).reduce((a, b) => a + (b ?? 0), 0)
  let stats: ReturnType<typeof calcStats> | null = null
  try {
    stats = calcStats(value)
  } catch {
    stats = null
  }

  const pickSpecies = (name: string) => {
    const hit = species.find((x) => x.nameJa === name)
    if (!hit) return
    const megaItem = hit.requiredItem ? Object.keys(items).find((k) => items[k].name === hit.requiredItem) : undefined
    set({
      speciesId: hit.id,
      label: hit.nameJa,
      ability: hit.abilities[0],
      item: megaItem ?? (value.item && items[value.item]?.megaStone ? undefined : value.item),
    })
  }

  const boostKeys = showBoost === 'atk' ? (['atk', 'spa'] as const) : (['def', 'spd'] as const)

  return (
    <section className="card">
      <h2>{title}</h2>
      <label>
        ポケモン
        <input
          list={listId}
          defaultValue={s?.nameJa}
          key={value.speciesId}
          placeholder="名前で検索"
          onChange={(e) => pickSpecies(e.target.value)}
        />
        <datalist id={listId}>
          {species.map((x) => (
            <option key={x.id} value={x.nameJa} />
          ))}
        </datalist>
      </label>
      {s && (
        <p className="sub">
          {s.types.map((t) => typesJa[t]).join('/')} ・ 種族値 {STAT_KEYS.map((k) => s.baseStats[k]).join('-')}
        </p>
      )}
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
      <div className="sp">
        {STAT_KEYS.map((k) => (
          <label key={k}>
            {STAT_LABEL[k]}
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={SP_STAT_MAX}
              value={value.sp[k] ?? 0}
              onChange={(e) => {
                const v = Math.max(0, Math.min(SP_STAT_MAX, Number(e.target.value) || 0))
                set({ sp: { ...value.sp, [k]: v } })
              }}
            />
            <span className="stat">{stats?.[k] ?? '-'}</span>
          </label>
        ))}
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
