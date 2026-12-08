import type { ReactNode } from 'react'
import { typesJa } from '../../data'
import { TYPE_COLOR } from './typeStyle'

/** タイプ別の絵柄(このアプリ用に描いたもの。公式の意匠ではない)。viewBox 24×24、白抜き */
const W = '#fff'
const glyph = (type: string, c: string): ReactNode => {
  const stroke = { stroke: W, strokeWidth: 2.2, strokeLinecap: 'round' as const, fill: 'none' }
  switch (type) {
    case 'Normal':
      return <circle cx="12" cy="12" r="6.5" {...stroke} strokeWidth={3} />
    case 'Fire':
      return <path fill={W} d="M12 2c1 3.5 4.5 5.5 4.5 10a4.5 4.5 0 0 1-9 0c0-2 1-3 2-4 .2 1.5.8 2.2 1.5 2.5C11 8 10.5 5 12 2z" />
    case 'Water':
      return <path fill={W} d="M12 2.5c3.5 4.5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 2.5-6.5 6-11z" />
    case 'Electric':
      return <path fill={W} d="M13.5 2L5.5 13.5h5L9.5 22l9-12.5h-5.2L13.5 2z" />
    case 'Grass':
      return (
        <>
          <path fill={W} d="M4.5 19.5C4.5 10 10 4.5 20 4c0 10-5 15.5-15.5 15.5z" />
          <path d="M5 19.5L14 10.5" stroke={c} strokeWidth={1.6} strokeLinecap="round" fill="none" />
        </>
      )
    case 'Ice':
      return <path {...stroke} d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5L4.2 16.5M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5" />
    case 'Fighting':
      return (
        <>
          <rect x="5.5" y="9" width="13" height="10" rx="3" fill={W} />
          {[8, 11.3, 14.6, 17.5].map((x) => (
            <circle key={x} cx={x} cy="8.5" r="2.1" fill={W} />
          ))}
          <path d="M9.6 10.5v4M13 10.5v4M16.3 10.5v4" stroke={c} strokeWidth={1.2} strokeLinecap="round" fill="none" />
        </>
      )
    case 'Poison':
      return (
        <>
          <circle cx="10.5" cy="14" r="6" fill={W} />
          <circle cx="17.5" cy="7.5" r="3" fill={W} />
          <circle cx="6.5" cy="6" r="2" fill={W} />
        </>
      )
    case 'Ground':
      return <path fill={W} d="M2 20l6-11 4 6 3-4 7 9z" />
    case 'Flying':
      return <path fill={W} d="M3 16c3 0 6-2 9-7 3 5 6 7 9 7-3 2-6 3-9 3s-6-1-9-3z" />
    case 'Psychic':
      return (
        <>
          <path fill={W} d="M2 12c3-5 7-7 10-7s7 2 10 7c-3 5-7 7-10 7s-7-2-10-7z" />
          <circle cx="12" cy="12" r="3.6" fill={c} />
          <circle cx="13.2" cy="10.8" r="1" fill={W} />
        </>
      )
    case 'Bug':
      return (
        <>
          <ellipse cx="12" cy="14.5" rx="5" ry="6.5" fill={W} />
          <circle cx="12" cy="6.5" r="2.6" fill={W} />
          <path {...stroke} strokeWidth={1.6} d="M10.5 4L9 2M13.5 4L15 2M7 11l-3-2M7 15H3.5M7.5 19L4.5 21M17 11l3-2M17 15h3.5M16.5 19l3 2" />
          <path d="M12 9v11" stroke={c} strokeWidth={1.2} fill="none" />
        </>
      )
    case 'Rock':
      return <path fill={W} d="M12 2l8 6-3 13H7L4 8z" />
    case 'Ghost':
      return (
        <>
          <path fill={W} d="M12 2a7 7 0 0 0-7 7v13l3-2.5 2 2.5 2-2.5 2 2.5 2-2.5 3 2.5V9a7 7 0 0 0-7-7z" />
          <circle cx="9.3" cy="10" r="1.7" fill={c} />
          <circle cx="14.7" cy="10" r="1.7" fill={c} />
        </>
      )
    case 'Dragon':
      return <path fill={W} d="M5 3c0 8 3 14 7 18 4-4 7-10 7-18-2 3-4.5 4.5-7 4.5S7 6 5 3z" />
    case 'Dark':
      return <path fill={W} d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />
    case 'Steel':
      return (
        <>
          <path fill={W} d="M12 2l8.5 5v10L12 22l-8.5-5V7z" />
          <circle cx="12" cy="12" r="3.4" fill={c} />
        </>
      )
    case 'Fairy':
      return <path fill={W} d="M12 2c1 5 3 8 10 10-7 2-9 5-10 10-1-5-3-8-10-10 7-2 9-5 10-10z" />
    default:
      return null
  }
}

export function TypeIcon({ type, size = 22 }: { type: string; size?: number }) {
  const c = TYPE_COLOR[type] ?? '#888'
  return (
    <svg
      className="type-icon"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role="img"
      aria-label={typesJa[type]}
    >
      <title>{typesJa[type]}</title>
      <circle cx="16" cy="16" r="16" fill={c} />
      <g transform="translate(5 5) scale(0.9167)">{glyph(type, c)}</g>
    </svg>
  )
}
