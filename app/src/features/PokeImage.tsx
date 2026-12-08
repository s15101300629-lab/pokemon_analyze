import { useState } from 'react'
import { speciesById } from '../data'

// 画像: PokeAPI sprites(GitHub)。公式アート → HOME の順に試し、両方だめなら名前の頭文字
const BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other'
const SOURCES = ['official-artwork', 'home']

export function PokeImage({ speciesId, size = 48 }: { speciesId: string; size?: number }) {
  const s = speciesById.get(speciesId)
  const [failed, setFailed] = useState<{ id: string; n: number }>({ id: speciesId, n: 0 })
  const n = failed.id === speciesId ? failed.n : 0
  const style = { width: size, height: size }
  if (!s || n >= SOURCES.length) {
    return (
      <span className="poke-img poke-img-fallback" style={{ ...style, fontSize: size * 0.45 }} aria-hidden>
        {s?.nameJa.replace(/^メガ/, '').slice(0, 1) ?? '?'}
      </span>
    )
  }
  return (
    <img
      className="poke-img"
      style={style}
      src={`${BASE}/${SOURCES[n]}/${s.spriteId}.png`}
      alt={s.nameJa}
      loading="lazy"
      onError={() => setFailed({ id: speciesId, n: n + 1 })}
    />
  )
}
