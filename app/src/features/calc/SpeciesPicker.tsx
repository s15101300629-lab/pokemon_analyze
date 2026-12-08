import { useMemo, useState } from 'react'
import { species, speciesById, typesJa, type Species } from '../../data'
import { searchSpecies } from './search'
import { PokeImage } from '../PokeImage'

interface Props {
  value: string // species id
  onPick: (s: Species) => void
}

/** 使用可能な全ポケモン(メガ含む)から検索して選ぶ */
export function SpeciesPicker({ value, onPick }: Props) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const hits = useMemo(() => searchSpecies(q), [q])
  const current = speciesById.get(value)

  return (
    <div className="picker">
      <button type="button" className="picker-current" onClick={() => setOpen(!open)}>
        <span className="picker-name">
          {current && <PokeImage speciesId={current.id} size={40} />}
          {current?.nameJa ?? '選ぶ'}
        </span>
        <span className="sub">▼ 変更</span>
      </button>
      {open && (
        <div className="picker-panel">
          <input
            autoFocus
            placeholder={`名前で検索(全${species.length}体・ひらがな可)`}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <ul className="picker-list">
            {hits.slice(0, 60).map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => {
                    onPick(s)
                    setOpen(false)
                    setQ('')
                  }}
                >
                  <span className="picker-name">
                    <PokeImage speciesId={s.id} size={32} />
                    {s.nameJa}
                  </span>
                  <span className="sub">{s.types.map((t) => typesJa[t]).join('/')}</span>
                </button>
              </li>
            ))}
            {hits.length > 60 && <li className="sub">ほか {hits.length - 60} 体。名前を入力して絞り込み</li>}
            {hits.length === 0 && <li className="sub">該当なし(チャンピオンズで使えないポケモンは出ません)</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
