import { abilities, items, moves, natures, speciesById, typesJa } from '../../data'
import type { StatKey } from '../../engine/stats'
import type { Preset } from '../../presets'
import { PokeImage } from '../PokeImage'
import { useState } from 'react'
import { TYPE_CHAR, TYPE_COLOR } from './typeStyle'

const toId = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

export function TypeBadge({ type, size = 22 }: { type: string; size?: number }) {
  return (
    <span
      className="type-badge"
      title={typesJa[type]}
      style={{ background: TYPE_COLOR[type] ?? '#888', width: size, height: size, fontSize: size * 0.58 }}
    >
      {TYPE_CHAR[type] ?? '?'}
    </span>
  )
}

const ITEM_BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items'

export function ItemIcon({ itemId, size = 36 }: { itemId?: string; size?: number }) {
  const [bad, setBad] = useState<string | null>(null)
  const it = itemId ? items[itemId] : undefined
  if (!it?.sprite || bad === itemId) return null
  return (
    <img
      className="item-icon"
      src={`${ITEM_BASE}/${it.sprite}.png`}
      alt={it.nameJa}
      width={size}
      height={size}
      loading="lazy"
      onError={() => setBad(itemId ?? null)}
    />
  )
}

const STATS: [StatKey, string][] = [['hp', 'H'], ['atk', 'A'], ['def', 'B'], ['spa', 'C'], ['spd', 'D'], ['spe', 'S']]

interface Props {
  member: Preset
  index: number
  editing: boolean
  onEdit: () => void
  onSend: (side: 'attacker' | 'defender') => void
  onRemove: () => void
}

/** パーティのカード(名前・タイプ・特性・技・持ち物・能力P。背景にポケモン画像) */
export function PartyCard({ member: m, index, editing, onEdit, onSend, onRemove }: Props) {
  const s = speciesById.get(m.speciesId)
  if (!s) return null
  const nature = natures.find((n) => n.id === m.nature)
  const ability = m.ability ? (abilities[toId(m.ability)]?.nameJa ?? m.ability) : ''
  return (
    <div className={`pcard${s.isMega ? ' mega' : ''}`} style={{ ['--tc' as string]: TYPE_COLOR[s.types[0]] }}>
      <PokeImage speciesId={s.id} size={120} />
      <div className="pcard-item">
        {m.item ? <ItemIcon itemId={m.item} size={34} /> : null}
        {m.item && !items[m.item]?.sprite && <span className="sub">{items[m.item]?.nameJa}</span>}
      </div>
      <div className="pcard-body">
        <h3>
          {index + 1}. {s.nameJa}
        </h3>
        <div className="pcard-types">
          {s.types.map((t) => (
            <TypeBadge key={t} type={t} />
          ))}
          {s.isMega && <span className="mega-tag">MEGA</span>}
        </div>
        <div className="pcard-ability">{ability}</div>
        <ul className="pcard-moves">
          {[0, 1, 2, 3].map((i) => {
            const mv = m.moves[i] ? moves[m.moves[i]] : undefined
            return (
              <li key={i}>
                {mv ? <TypeBadge type={mv.type} size={20} /> : <span className="type-badge empty" />}
                <span>{mv?.nameJa ?? '—'}</span>
              </li>
            )
          })}
        </ul>
        <div className="pcard-sp">
          {STATS.map(([k, label]) => (
            <div key={k} className="sp-cell">
              <span className={`sp-label${nature?.plus === k ? ' up' : nature?.minus === k ? ' down' : ''}`}>
                {label}
                {nature?.plus === k && <i className="arrow">↑</i>}
                {nature?.minus === k && <i className="arrow">↓</i>}
              </span>
              <span className="sp-val">{m.sp[k] ? m.sp[k] : '-'}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="pcard-actions">
        <button type="button" onClick={onEdit}>
          {editing ? '閉じる' : '編集'}
        </button>
        <button type="button" onClick={() => onSend('attacker')} aria-label="攻撃側でダメ計">
          攻
        </button>
        <button type="button" onClick={() => onSend('defender')} aria-label="防御側でダメ計">
          防
        </button>
        <button type="button" className="ghost" onClick={onRemove}>
          外す
        </button>
      </div>
    </div>
  )
}
