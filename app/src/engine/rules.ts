/**
 * パーティのルール検査(ランクバトル シングル、CLAUDE.md 5章)
 * - 6匹 / 同じポケモン不可 / 同じ持ち物不可 / メガは1戦1回 / 能力P 合計66・各32
 * - 覚えない技・持てない特性・技の重複
 */
import { items, learnsets, moves, speciesById } from '../data'
import type { Preset } from '../presets'
import { validateSp } from './stats'

export interface Issue {
  level: 'error' | 'warn'
  slot?: number // 0始まり
  message: string
}

export function checkParty(party: (Preset | null)[]): Issue[] {
  const issues: Issue[] = []
  const members = party.map((p, i) => ({ p, i })).filter((x): x is { p: Preset; i: number } => !!x.p)
  if (members.length < 6) issues.push({ level: 'warn', message: `${members.length}/6匹` })

  const byBase = new Map<string, number[]>()
  const byItem = new Map<string, number[]>()
  const megaSlots: number[] = []
  for (const { p, i } of members) {
    const s = speciesById.get(p.speciesId)
    if (!s) {
      issues.push({ level: 'error', slot: i, message: `不明なポケモン ${p.speciesId}` })
      continue
    }
    const name = s.nameJa
    byBase.set(s.baseSpecies, [...(byBase.get(s.baseSpecies) ?? []), i])
    if (p.item) byItem.set(p.item, [...(byItem.get(p.item) ?? []), i])
    const it = p.item ? items[p.item] : undefined
    if (it?.megaStone) megaSlots.push(i)
    if (s.requiredItem && it?.name !== s.requiredItem) {
      issues.push({ level: 'error', slot: i, message: `${name}: ${s.requiredItem} が必要` })
    }
    if (it?.megaStone && !s.isMega) {
      issues.push({ level: 'warn', slot: i, message: `${name}: ${it.nameJa} を持っているがメガの姿で登録されていない` })
    }
    if (p.ability && !s.abilities.includes(p.ability)) {
      issues.push({ level: 'error', slot: i, message: `${name}: 特性 ${p.ability} を持てない` })
    }
    for (const e of validateSp(p.sp)) issues.push({ level: 'error', slot: i, message: `${name}: ${e}` })
    const ms = p.moves.filter(Boolean)
    if (ms.length === 0) issues.push({ level: 'warn', slot: i, message: `${name}: 技なし` })
    if (new Set(ms).size !== ms.length) issues.push({ level: 'error', slot: i, message: `${name}: 技が重複` })
    const learn = learnsets[p.speciesId] ?? []
    for (const m of ms) {
      if (!learn.includes(m)) issues.push({ level: 'error', slot: i, message: `${name}: ${moves[m]?.nameJa ?? m} を覚えない` })
    }
  }
  for (const [base, slots] of byBase) {
    if (slots.length > 1) issues.push({ level: 'error', message: `同じポケモン: ${speciesById.get(party[slots[0]]!.speciesId)?.nameJa ?? base} ほか(${slots.length}匹)` })
  }
  for (const [item, slots] of byItem) {
    if (slots.length > 1) issues.push({ level: 'error', message: `同じ持ち物: ${items[item]?.nameJa ?? item}(${slots.length}匹)` })
  }
  if (megaSlots.length > 1) {
    issues.push({ level: 'warn', message: `メガストーン ${megaSlots.length}個: メガシンカは1戦1回(選出で調整)` })
  }
  return issues
}
