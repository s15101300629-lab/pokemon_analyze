import { species, type Species } from '../../data'

/** ひらがな→カタカナ、全角英数→半角、小文字化 */
export function norm(s: string): string {
  return s
    .replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60))
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .toLowerCase()
}

const index = species.map((s) => ({ s, key: norm(`${s.nameJa} ${s.name}`) }))

export function searchSpecies(q: string): Species[] {
  const n = norm(q.trim())
  if (!n) return species
  const starts = index.filter((x) => x.key.startsWith(n)).map((x) => x.s)
  const rest = index.filter((x) => !x.key.startsWith(n) && x.key.includes(n)).map((x) => x.s)
  return [...starts, ...rest]
}

