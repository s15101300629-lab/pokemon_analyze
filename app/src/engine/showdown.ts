/**
 * Showdown 形式のテキスト入出力(Champions では EVs 欄 = 能力P)
 * 例:
 *   Charizard-Mega-Y @ Charizardite Y
 *   Ability: Drought
 *   Level: 50
 *   EVs: 12 HP / 32 SpA / 22 Spe
 *   Modest Nature
 *   - Flamethrower
 * 英名・日本語名のどちらでも読める。
 */
import { abilities, items, moves, natures, species } from '../data'
import type { Preset } from '../presets'
import type { StatKey } from './stats'

const toId = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const STAT_NAMES: [StatKey, string][] = [['hp', 'HP'], ['atk', 'Atk'], ['def', 'Def'], ['spa', 'SpA'], ['spd', 'SpD'], ['spe', 'Spe']]

const speciesByName = new Map<string, string>()
for (const s of species) {
  speciesByName.set(toId(s.name), s.id)
  speciesByName.set(s.nameJa, s.id)
}
const itemByName = new Map<string, string>()
for (const [id, it] of Object.entries(items)) {
  itemByName.set(toId(it.name), id)
  itemByName.set(it.nameJa, id)
}
const moveByName = new Map<string, string>()
for (const [id, m] of Object.entries(moves)) {
  moveByName.set(toId(m.name), id)
  moveByName.set(m.nameJa, id)
}
const abilityByName = new Map<string, string>()
for (const a of Object.values(abilities)) {
  abilityByName.set(toId(a.name), a.name)
  abilityByName.set(a.nameJa, a.name)
}
const natureByName = new Map<string, string>()
for (const n of natures) {
  natureByName.set(n.id, n.id)
  natureByName.set(n.nameJa, n.id)
}
const look = (m: Map<string, string>, s: string) => m.get(s.trim()) ?? m.get(toId(s))

export function exportSet(p: Preset): string {
  const s = species.find((x) => x.id === p.speciesId)
  // メガは Showdown の慣例どおり進化前の名前+メガストーンで書く
  const stone = p.item ? items[p.item]?.megaStone : null
  const preMega = s?.isMega && stone && typeof stone === 'object' ? Object.keys(stone).find((k) => stone[k] === s.name) : undefined
  const pre = preMega ? species.find((x) => x.name === preMega) : undefined
  const name = pre?.name ?? s?.name ?? p.speciesId
  const ability = pre ? pre.abilities[0] : p.ability
  const lines = [`${name}${p.item ? ` @ ${items[p.item]?.name ?? p.item}` : ''}`]
  if (ability) lines.push(`Ability: ${ability}`)
  lines.push('Level: 50')
  const evs = STAT_NAMES.filter(([k]) => (p.sp[k] ?? 0) > 0).map(([k, n]) => `${p.sp[k]} ${n}`)
  if (evs.length) lines.push(`EVs: ${evs.join(' / ')}`)
  const n = natures.find((x) => x.id === p.nature)
  if (n) lines.push(`${n.name} Nature`)
  for (const m of p.moves) if (m) lines.push(`- ${moves[m]?.name ?? m}`)
  return lines.join('\n')
}

export function exportParty(party: (Preset | null)[]): string {
  return party.filter((p): p is Preset => !!p).map(exportSet).join('\n\n')
}

export interface ImportResult {
  sets: Preset[]
  errors: string[]
}

export function importParty(text: string): ImportResult {
  const sets: Preset[] = []
  const errors: string[] = []
  const blocks = text.replace(/\r/g, '').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean)
  for (const block of blocks) {
    const [head, ...rest] = block.split('\n').map((l) => l.trim())
    const [namePart, itemPart] = head.split('@').map((x) => x.trim())
    // "Nickname (Species) (M)" 形式にも対応
    const nameCandidates = [namePart.replace(/\((M|F)\)$/, '').trim(), ...(namePart.match(/\(([^)]+)\)/g) ?? []).map((x) => x.slice(1, -1))]
    const speciesId = nameCandidates.map((n) => look(speciesByName, n)).find(Boolean)
    if (!speciesId) {
      errors.push(`不明なポケモン: ${namePart}`)
      continue
    }
    const set: Preset = { label: '', speciesId, nature: 'hardy', sp: {}, moves: [] }
    if (itemPart) {
      const item = look(itemByName, itemPart)
      if (item) set.item = item
      else errors.push(`不明な持ち物: ${itemPart}`)
    }
    for (const line of rest) {
      if (line.startsWith('Ability:') || line.startsWith('特性:')) {
        const v = line.split(':')[1]
        const a = look(abilityByName, v)
        if (a) set.ability = a
        else errors.push(`不明な特性: ${v.trim()}`)
      } else if (/^(EVs|SPs):/.test(line)) {
        for (const part of line.split(':')[1].split('/')) {
          const m = part.trim().match(/^(\d+)\s+(\w+)$/)
          const key = m && STAT_NAMES.find(([, n]) => n.toLowerCase() === m[2].toLowerCase())?.[0]
          if (m && key) set.sp[key] = Number(m[1])
        }
      } else if (/Nature$/.test(line)) {
        const n = look(natureByName, line.replace(/Nature$/, ''))
        if (n) set.nature = n
      } else if (line.startsWith('-')) {
        const mv = look(moveByName, line.slice(1).replace(/\[.*\]/, ''))
        if (mv) set.moves.push(mv)
        else errors.push(`不明な技: ${line.slice(1).trim()}`)
      }
    }
    // 進化前+メガストーン → メガの姿で保持
    const stone = set.item ? items[set.item]?.megaStone : null
    const base = species.find((x) => x.id === set.speciesId)
    if (base && stone && typeof stone === 'object' && stone[base.name]) {
      const mega = species.find((x) => x.name === stone[base.name])
      if (mega) {
        set.speciesId = mega.id
        set.ability = mega.abilities[0]
      }
    }
    set.label = species.find((x) => x.id === set.speciesId)?.nameJa ?? set.speciesId
    sets.push(set)
  }
  return { sets, errors }
}
