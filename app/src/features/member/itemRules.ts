import { items, species, speciesById, type Species } from '../../data'
import type { Preset } from '../../presets'

const byName = new Map(species.map((s) => [s.name, s]))

/** メガ前の名前(メガなら元の姿) */
const baseName = (s: Species) => (s.isMega ? s.baseSpecies : s.name)

/** そのポケモンが持てるメガストーン(他のポケモンのストーンは除く) */
export function isUsableItem(itemId: string, s: Species): boolean {
  const it = items[itemId]
  if (!it) return false
  if (!it.megaStone || typeof it.megaStone === 'string') return !it.megaStone
  return baseName(s) in it.megaStone
}

/**
 * 持ち物を変える。メガストーンならメガ後の姿に、メガ中にストーン以外を持たせたら元の姿に戻す。
 */
export function applyItem(p: Preset, itemId: string | undefined): Preset {
  const s = speciesById.get(p.speciesId)
  if (!s) return { ...p, item: itemId }
  const it = itemId ? items[itemId] : undefined
  const stoneTarget = it?.megaStone && typeof it.megaStone === 'object' ? it.megaStone[baseName(s)] : undefined
  const target = stoneTarget ? byName.get(stoneTarget) : s.isMega ? byName.get(s.baseSpecies) : s
  if (!target || target.id === s.id) return { ...p, item: itemId }
  return { ...p, item: itemId, speciesId: target.id, label: target.nameJa, ability: target.abilities[0] }
}
